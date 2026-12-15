/* ==========================================================================
   Soulven Scrum Poker
   One leader browser holds the session state; participants connect to it
   directly (WebRTC via PeerJS). The public PeerJS server is only used to
   introduce the browsers to each other. Votes are sent to participants only
   after the leader reveals the cards.
   ========================================================================== */
(() => {
  'use strict';

  // ---------- Config ----------
  const DECKS = {
    fib:  { label: 'Fibonacci',     values: ['1', '2', '3', '5', '8', '13'] },
    time: { label: 'Time estimate', values: ['1 hour', '4 hours', '1 day', '3 days', '5 days', '12 days', '15 days'] }
  };
  const PING_MS = 4000;        // participant -> leader heartbeat
  const BROADCAST_MS = 5000;   // leader -> participants refresh (keeps timers in sync)
  const TIMEOUT_MS = 90000;    // drop silent connections (generous: background tabs are throttled)

  // Everyone on the same page URL shares one session. ?room=name opens a separate one.
  const params = new URLSearchParams(location.search);
  const roomName = (params.get('room') || 'default').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24) || 'default';
  const hash = s => { let h = 2166136261 >>> 0; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
  const ROOM_ID = 'soulven-scrumpoker-' + hash(location.host + location.pathname) + '-' + roomName;

  // ---------- Helpers ----------
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };
  const cleanName = n => String(n || '').trim().slice(0, 24) || 'Anonymous';
  const screens = ['role', 'lead', 'join', 'wait', 'table'];
  const show = name => {
    screens.forEach(n => { $('#screen-' + n).hidden = n !== name; });
    window.scrollTo({ top: 0 });
  };
  const setConn = (text, kind) => {
    const el = $('#conn');
    el.textContent = text;
    el.className = 'badge badge--status' + (kind ? ' badge--' + kind : '');
  };
  const setRolePill = text => { $('#role-pill').hidden = !text; $('#role-pill-text').textContent = text || ''; };
  const faceHTML = v => {
    const [n, ...u] = String(v).split(' ');
    return `<span class="num">${esc(n)}</span>${u.length ? `<span class="unit">${esc(u.join(' '))}</span>` : ''}`;
  };
  const fmt = sec => String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  const showError = (sel, text) => { const el = $(sel); el.textContent = text; el.hidden = !text; };

  // ---------- Client state ----------
  let role = null;            // 'leader' | 'participant'
  let peer = null;
  let myId = null;
  let myVote = null;
  let S = null;               // last state snapshot from the leader
  let offset = 0;             // leader clock minus local clock
  let lastSeatSig = '', lastHandSig = '';
  let votedBefore = new Set();
  const intervals = [];

  // ---------- Leader ----------
  const L = { deck: 'fib', timerSec: 0, phase: 'voting', round: 1, roundStartedAt: 0, revealedAt: 0,
              leaderName: '', leaderVotes: false, players: new Map(), conns: new Map() };

  function startLeader(name, deck, minutes, votes) {
    role = 'leader';
    Object.assign(L, { deck, timerSec: minutes * 60, phase: 'voting', round: 1, roundStartedAt: 0, revealedAt: 0,
                       leaderName: name, leaderVotes: votes });
    L.players.clear(); L.conns.clear();
    if (votes) L.players.set('leader', { name, vote: null, lastSeen: Infinity, isLeader: true });

    $('#wait-text').textContent = 'Starting the session…';
    show('wait');
    setConn('Connecting', 'warn');

    peer = new Peer(ROOM_ID);
    peer.on('open', () => {
      myId = 'leader';
      L.roundStartedAt = Date.now();
      setConn('Session live');
      setRolePill('Leader');
      $('#share-url').textContent = location.href.split('#')[0];
      broadcast();
      intervals.push(setInterval(leaderHousekeeping, BROADCAST_MS));
    });
    peer.on('connection', c => {
      c.on('data', msg => onLeaderMessage(c, msg));
      c.on('close', () => dropPlayer(c.peer));
      c.on('error', () => dropPlayer(c.peer));
    });
    peer.on('disconnected', () => { setConn('Reconnecting', 'warn'); if (peer && !peer.destroyed) peer.reconnect(); });
    peer.on('error', err => {
      if (err.type === 'unavailable-id') {
        teardown();
        show('lead');
        showError('#lead-error', 'This session already has a leader. If you just closed or reloaded the leader tab, wait a few seconds and try again.');
      } else if (err.type !== 'peer-unavailable') {
        setConn('Connection problem', 'error');
      }
    });
  }

  function onLeaderMessage(c, msg) {
    if (!msg || typeof msg !== 'object') return;
    const id = c.peer;
    if (msg.type === 'join') {
      L.conns.set(id, c);
      const existing = L.players.get(id);
      L.players.set(id, { name: cleanName(msg.name), vote: existing ? existing.vote : null, lastSeen: Date.now() });
      broadcast();
      return;
    }
    const p = L.players.get(id);
    if (!p) return;
    p.lastSeen = Date.now();
    if (msg.type === 'vote' && L.phase === 'voting') {
      p.vote = DECKS[L.deck].values.includes(msg.value) ? msg.value : null;
      broadcast();
    }
  }

  function dropPlayer(id) {
    const c = L.conns.get(id);
    L.conns.delete(id);
    if (L.players.delete(id)) broadcast();
    try { c && c.close(); } catch (e) { /* ignore */ }
  }

  function leaderHousekeeping() {
    const now = Date.now();
    for (const [id, p] of L.players) {
      if (!p.isLeader && now - p.lastSeen > TIMEOUT_MS) dropPlayer(id);
    }
    broadcast();
  }

  function snapshot() {
    return {
      type: 'state', now: Date.now(), deck: L.deck, timerSec: L.timerSec, phase: L.phase, round: L.round,
      roundStartedAt: L.roundStartedAt, revealedAt: L.revealedAt, leaderName: L.leaderName,
      players: [...L.players].map(([id, p]) => ({
        id, name: p.name, isLeader: !!p.isLeader, voted: p.vote !== null,
        vote: L.phase === 'revealed' ? p.vote : null     // hidden until revealed
      }))
    };
  }

  function broadcast() {
    const s = snapshot();
    for (const c of L.conns.values()) { if (c.open) { try { c.send(s); } catch (e) { /* ignore */ } } }
    applyState(s);
  }

  function allVoted() {
    const ps = [...L.players.values()];
    return ps.length > 0 && ps.every(p => p.vote !== null);
  }

  function reveal() {
    if (L.phase !== 'voting' || !allVoted()) return;
    L.phase = 'revealed';
    L.revealedAt = Date.now();
    broadcast();
  }

  function newRound() {
    if (L.phase !== 'revealed') return;
    L.phase = 'voting';
    L.round += 1;
    L.roundStartedAt = Date.now();
    L.revealedAt = 0;
    for (const p of L.players.values()) p.vote = null;
    myVote = null;
    broadcast();
  }

  // ---------- Participant ----------
  let conn = null, retryT = null, openT = null, lastHeard = 0, myName = '';

  function startParticipant(name) {
    role = 'participant';
    myName = name;
    $('#wait-text').textContent = 'Connecting…';
    show('wait');
    setConn('Connecting', 'warn');

    peer = new Peer();
    peer.on('open', id => { myId = id; connectToLeader(); });
    peer.on('disconnected', () => { if (peer && !peer.destroyed) peer.reconnect(); });
    peer.on('error', err => {
      waiting(err.type === 'peer-unavailable'
        ? 'Waiting for the leader to start the session…'
        : 'Connection problem. Retrying…');
      scheduleRetry();
    });
    intervals.push(setInterval(() => {
      if (conn && conn.open) { try { conn.send({ type: 'ping' }); } catch (e) { /* ignore */ } }
      if (S && conn && Date.now() - lastHeard > TIMEOUT_MS) {
        waiting('Lost the connection to the leader. Reconnecting…');
        connectToLeader();
      }
    }, PING_MS));
  }

  function waiting(text) {
    S = null; lastSeatSig = ''; lastHandSig = ''; votedBefore = new Set();
    $('#wait-text').textContent = text;
    if ($('#screen-wait').hidden) show('wait');
    setConn('Waiting', 'warn');
  }

  function connectToLeader() {
    clearTimeout(retryT); clearTimeout(openT);
    if (!peer || peer.destroyed) return;
    if (conn) { const old = conn; conn = null; try { old.close(); } catch (e) { /* ignore */ } }
    const c = peer.connect(ROOM_ID, { reliable: true });
    conn = c;
    openT = setTimeout(() => { if (conn === c && !c.open) scheduleRetry(0); }, 10000);
    c.on('open', () => {
      clearTimeout(openT);
      lastHeard = Date.now();
      c.send({ type: 'join', name: myName });
      setConn('Connected');
      setRolePill('Participant');
    });
    c.on('data', msg => {
      if (conn !== c || !msg || msg.type !== 'state') return;
      lastHeard = Date.now();
      if (!msg.players.some(p => p.id === myId)) c.send({ type: 'join', name: myName });   // dropped after sleep: join again
      applyState(msg);
    });
    c.on('close', () => {
      if (conn !== c) return;
      waiting('The leader has left. Waiting for the session to continue…');
      scheduleRetry();
    });
  }

  function scheduleRetry(delay = 3000) {
    clearTimeout(retryT);
    retryT = setTimeout(() => {
      if (!peer || peer.destroyed) return;
      if (peer.open) connectToLeader(); else scheduleRetry();
    }, delay);
  }

  // ---------- Voting ----------
  function vote(v) {
    if (!S || S.phase !== 'voting') return;
    myVote = v;
    if (role === 'leader') {
      const me = L.players.get('leader');
      if (me) { me.vote = v; broadcast(); }
    } else if (conn && conn.open) {
      conn.send({ type: 'vote', value: v });
      renderHand();
    }
  }

  // ---------- Rendering ----------
  function applyState(s) {
    const prev = S;
    offset = s.now - Date.now();
    S = s;
    if (role === 'participant' && (!prev || prev.round !== s.round)) myVote = null;   // new round or fresh join
    if ($('#screen-table').hidden) show('table');
    render(prev);
  }

  function render(prev) {
    $('#round-title').textContent = 'Round ' + S.round;
    $('#round-meta').textContent = DECKS[S.deck].label + ' · led by ' + S.leaderName;
    renderSeats(prev);
    renderStatus();
    renderSummary();
    renderHand();
    updateTimer();
  }

  function renderSeats(prev) {
    const sig = JSON.stringify([S.phase, S.round, S.players.map(p => [p.id, p.name, p.voted, p.vote])]);
    if (sig === lastSeatSig) return;
    lastSeatSig = sig;
    const wrap = $('#seats');
    if (prev && prev.round !== S.round) votedBefore = new Set();
    if (!S.players.length) {
      wrap.innerHTML = `<p class="table__empty">${role === 'leader' ? 'Waiting for the team. Share the link below.' : 'Waiting for players…'}</p>`;
      return;
    }
    const animateReveal = !!prev && prev.phase === 'voting' && S.phase === 'revealed';
    wrap.innerHTML = S.players.map((p, i) => {
      const cls = ['pcard'];
      if (S.phase === 'voting' && !p.voted) cls.push('is-empty');
      if (S.phase === 'voting' && p.voted && !votedBefore.has(p.id)) cls.push('is-placed');
      if (S.phase === 'revealed') {
        if (!p.vote) cls.push('is-novote');
        else if (!animateReveal) cls.push('is-flipped');
      }
      const me = p.id === myId;
      const tag = me ? 'you' : (p.isLeader ? 'leader' : '');
      return `<div class="seat${me ? ' is-me' : ''}">
        <div class="${cls.join(' ')}" style="--d:${i * 120}ms" aria-hidden="true">
          <div class="pcard__inner">
            <div class="pcard__face pcard__back"></div>
            <div class="pcard__face pcard__front">${p.vote ? faceHTML(p.vote) : ''}</div>
          </div>
        </div>
        <div class="seat__name" title="${esc(p.name)}">${esc(p.name)}${tag ? `<small>${tag}</small>` : ''}</div>
        <span class="sr-only">${S.phase === 'revealed' ? (p.vote ? 'estimated ' + esc(p.vote) : 'did not vote') : (p.voted ? 'has voted' : 'has not voted yet')}</span>
      </div>`;
    }).join('');
    votedBefore = new Set(S.players.filter(p => p.voted).map(p => p.id));
    if (animateReveal) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        wrap.querySelectorAll('.pcard:not(.is-novote)').forEach(el => el.classList.add('is-flipped'));
      }));
    }
  }

  function renderStatus() {
    const total = S.players.length;
    const voted = S.players.filter(p => p.voted).length;
    let text;
    if (S.phase === 'revealed') text = 'Cards revealed.' + (role === 'participant' ? ' Waiting for the leader to start the next round.' : '');
    else if (!total) text = '';
    else if (voted === total) text = role === 'leader' ? '<strong>Everyone has voted.</strong> You can reveal the cards.' : '<strong>Everyone has voted.</strong> Waiting for the leader to reveal…';
    else text = `<strong>${voted} of ${total}</strong> voted`;
    $('#status').innerHTML = text;

    const isLeader = role === 'leader';
    $('#leader-controls').hidden = !isLeader;
    if (isLeader) {
      $('#btn-reveal').disabled = !(S.phase === 'voting' && total > 0 && voted === total);
      $('#btn-new').disabled = S.phase !== 'revealed';
    }
  }

  function renderSummary() {
    const el = $('#summary');
    if (S.phase !== 'revealed') { el.innerHTML = ''; return; }
    const order = DECKS[S.deck].values;
    const votes = S.players.map(p => p.vote).filter(Boolean);
    if (!votes.length) { el.innerHTML = ''; return; }
    const counts = {};
    votes.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
    const distinct = Object.keys(counts).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const chips = [];
    if (distinct.length === 1) {
      chips.push(`Consensus <b>${esc(distinct[0])}</b>`);
    } else {
      const max = Math.max(...Object.values(counts));
      const top = distinct.filter(v => counts[v] === max);
      chips.push(`Range <b>${esc(distinct[0])} – ${esc(distinct[distinct.length - 1])}</b>`);
      if (top.length < distinct.length) chips.push(`Most votes <b>${top.map(esc).join(' / ')}</b> (${max}×)`);
      if (S.deck === 'fib') {
        const avg = votes.reduce((a, v) => a + Number(v), 0) / votes.length;
        chips.push(`Average <b>${avg.toFixed(1)}</b>`);
      }
    }
    el.innerHTML = chips.map(c => `<span class="badge">${c}</span>`).join('');
  }

  function renderHand() {
    const canVote = role === 'participant' || (role === 'leader' && L.leaderVotes);
    $('#hand-wrap').hidden = !canVote;
    if (!canVote || !S) return;
    const locked = S.phase !== 'voting';
    $('#hand-hint').textContent = locked
      ? 'Cards are revealed. Wait for the next round.'
      : (myVote ? 'Your card is on the table. You can change it until the cards are revealed.' : 'Pick a card. Nobody sees it until the leader reveals.');
    const sig = JSON.stringify([S.deck, locked, myVote]);
    if (sig === lastHandSig) return;
    lastHandSig = sig;
    $('#hand').innerHTML = DECKS[S.deck].values.map(v =>
      `<button type="button" class="pick${v === myVote ? ' is-selected' : ''}" data-v="${esc(v)}" ${locked ? 'disabled' : ''} aria-pressed="${v === myVote}" aria-label="${esc(v)}">${faceHTML(v)}</button>`
    ).join('');
  }

  function updateTimer() {
    const el = $('#timer');
    if (!S || !S.timerSec) { el.hidden = true; return; }
    el.hidden = false;
    const now = S.phase === 'revealed' ? S.revealedAt : Date.now() + offset;
    const remaining = Math.max(0, Math.ceil(S.timerSec - (now - S.roundStartedAt) / 1000));
    $('#timer-value').textContent = fmt(remaining);
    $('#timer-fill').style.width = (remaining / S.timerSec * 100) + '%';
    const over = remaining <= 0;
    $('#timer-label').textContent = over ? "Time's up" : (S.phase === 'revealed' ? 'Timebox · stopped' : 'Timebox');
    el.classList.toggle('is-over', over && S.phase === 'voting');
    el.classList.toggle('is-warn', !over && remaining <= Math.min(30, S.timerSec * 0.25));
  }

  // ---------- Lifecycle ----------
  function teardown() {
    intervals.splice(0).forEach(clearInterval);
    clearTimeout(retryT); clearTimeout(openT);
    try { conn && conn.close(); } catch (e) { /* ignore */ }
    try { peer && peer.destroy(); } catch (e) { /* ignore */ }
    peer = null; conn = null; role = null; myId = null; myVote = null; S = null;
    lastSeatSig = ''; lastHandSig = ''; votedBefore = new Set();
    setConn('Offline', 'idle');
    setRolePill('');
  }

  // ---------- Wiring ----------
  $('#choose-lead').addEventListener('click', () => {
    $('#lead-name').value = store.get('soulven-scrumpoker-name') || '';
    showError('#lead-error', '');
    show('lead');
    $('#lead-name').focus();
  });
  $('#choose-join').addEventListener('click', () => {
    $('#join-name').value = store.get('soulven-scrumpoker-name') || '';
    showError('#join-error', '');
    show('join');
    $('#join-name').focus();
  });
  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => show('role')));

  $('#lead-form').addEventListener('submit', e => {
    e.preventDefault();
    if (typeof Peer === 'undefined') return showError('#lead-error', 'The connection library could not be loaded. Please reload the page.');
    const name = $('#lead-name').value.trim();
    if (!name) { showError('#lead-error', 'Please enter your name.'); return $('#lead-name').focus(); }
    const minutes = Math.max(0, Math.min(180, Math.floor(Number($('#lead-timer').value) || 0)));
    const deck = document.querySelector('input[name=deck]:checked').value;
    store.set('soulven-scrumpoker-name', name);
    showError('#lead-error', '');
    startLeader(cleanName(name), deck, minutes, $('#lead-votes').checked);
  });

  $('#join-form').addEventListener('submit', e => {
    e.preventDefault();
    if (typeof Peer === 'undefined') return showError('#join-error', 'The connection library could not be loaded. Please reload the page.');
    const name = $('#join-name').value.trim();
    if (!name) { showError('#join-error', 'Please enter your name.'); return $('#join-name').focus(); }
    store.set('soulven-scrumpoker-name', name);
    showError('#join-error', '');
    startParticipant(cleanName(name));
  });

  $('#wait-cancel').addEventListener('click', () => { teardown(); show('role'); });
  $('#leave').addEventListener('click', () => {
    if (role === 'leader' && !confirm('Leaving ends the session for everyone. Continue?')) return;
    teardown(); show('role');
  });

  $('#hand').addEventListener('click', e => {
    const btn = e.target.closest('.pick');
    if (!btn || btn.disabled) return;
    const v = btn.dataset.v;
    vote(v === myVote ? null : v);
  });

  $('#btn-reveal').addEventListener('click', reveal);
  $('#btn-new').addEventListener('click', newRound);
  $('#copy-url').addEventListener('click', async () => {
    const label = $('#copy-url span');
    try { await navigator.clipboard.writeText($('#share-url').textContent); label.textContent = 'Copied'; }
    catch (e) { label.textContent = 'Copy failed'; }
    setTimeout(() => { label.textContent = 'Copy'; }, 1600);
  });

  $('#year').textContent = new Date().getFullYear();
  setInterval(() => { if (S) updateTimer(); }, 250);
  window.addEventListener('beforeunload', () => { try { peer && peer.destroy(); } catch (e) { /* ignore */ } });
  if (typeof Peer === 'undefined') setConn('Library missing', 'error');
})();
