/* ==========================================================================
   Soulven Quest – a small gamification layer over the whole website
   (plain JavaScript, no libraries, no network requests)

   - Nothing is tracked. Quest progress is only stored after the visitor clicks
     "Start quest".
   - If nobody touches the quest button, the ghost says hello in two speech
     bubbles (after 30 s and 60 s on a page, and only once the cookie question
     has been answered). That they were shown is remembered in sessionStorage
     ("soulven_quest_hello": "1" or "2"), and in localStorage as well only if the
     visitor accepted the cookie question, so that they do not come back on the
     next visit either. The entry holds no name, no time and is sent nowhere.
   - Progress is kept in sessionStorage ("soulven_quest") so it survives a
     change of page, and it is gone when the browser tab is closed.
   - Texts come from content/site.json (shared.quest); the build embeds them
     in <script id="soulven-ui">.  Switch the feature off with
     site.features.quest = false.
   - Once all missions are done, the quest button turns into Yobi, the Soulven
     ghost. Yobi tells ten facts per area (business / consumer) in speech bubbles.
     A tap mutes him, press-and-hold hides him until the next page. What he has
     already said is kept in sessionStorage ("soulven_yobi"), and in localStorage
     as well only if the visitor accepted the cookie question, so that it also
     survives closing the browser. Without that consent Yobi starts over with the
     next visit. The entry holds the ids of the facts, nothing about the visitor.

   Missions listen to events other scripts send:
     soulven:model-rotated   a 3D scene was dragged          (wireframe.js)
     soulven:section-seen    a page section came into view   (soulven.js)
   ========================================================================== */
(function () {
  'use strict';
  var doc = document;
  var UI = {};
  try { UI = JSON.parse(doc.getElementById('soulven-ui').textContent).quest || null; } catch (e) { UI = null; }
  if (!UI) return;

  var KEY = 'soulven_quest';
  var ORDER = ['pickSide', 'bothWorlds', 'spinIt', 'playbook', 'gamesTour', 'curious', 'bilingual', 'ghost'];
  var XP_PER_MISSION = 100;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = doc.body.getAttribute('data-page') || '';
  var branch = doc.body.getAttribute('data-branch') || '';
  var lang = (doc.documentElement.getAttribute('lang') || 'en').slice(0, 2);

  var GHOST = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a8 8 0 0 0-8 8v11.2l2.9-2 2.6 2 2.5-2 2.5 2 2.6-2 2.9 2V10a8 8 0 0 0-8-8Zm-3 9.4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"/></svg>';
  /* The official Soulven icon (images.questIcon in content/site.json); the drawn ghost is only a fallback. */
  var ICON = UI.icon ? '<img src="' + String(UI.icon).replace(/"/g, '&quot;') + '" alt="" width="24" height="24" decoding="async">' : GHOST;

  /* ---- state --------------------------------------------------------------- */
  function read() {
    try {
      var raw = window.sessionStorage.getItem(KEY);
      if (raw === 'off') return { off: true };
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage unavailable */ }
    return null;
  }
  function write(value) {
    try { window.sessionStorage.setItem(KEY, typeof value === 'string' ? value : JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }
  var state = read();
  var active = !!(state && state.on);
  function fresh() { return { on: true, done: {}, visited: {}, seen: {}, celebrated: false }; }
  function doneCount() { return ORDER.filter(function (id) { return state.done[id]; }).length; }
  /* ---- Yobi's memory ---------------------------------------------------------
     { unlocked, intro, muted, said: { business: [ids], consumer: [ids] }, gone: { area: 1 } } */
  var Y = UI.yobi || null;
  var YKEY = 'soulven_yobi';
  var AREAS = ['business', 'consumer'];
  function consentGranted() { try { return window.localStorage.getItem('cookie_consent') === 'granted'; } catch (e) { return false; } }
  function yRead() {
    var raw = null;
    /* the lasting copy only counts while the consent stands; once it is withdrawn, the copy is removed */
    try { if (consentGranted()) raw = window.localStorage.getItem(YKEY); else window.localStorage.removeItem(YKEY); } catch (e) { /* storage unavailable */ }
    if (!raw) { try { raw = window.sessionStorage.getItem(YKEY); } catch (e) { /* storage unavailable */ } }
    try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function yWrite() {
    var raw = JSON.stringify(y);
    try { window.sessionStorage.setItem(YKEY, raw); } catch (e) { /* storage unavailable */ }
    /* beyond this browser tab only with the visitor's consent */
    try { if (consentGranted()) window.localStorage.setItem(YKEY, raw); else window.localStorage.removeItem(YKEY); } catch (e) { /* storage unavailable */ }
  }
  function yClear() {
    y = null;
    try { window.sessionStorage.removeItem(YKEY); } catch (e) { /* storage unavailable */ }
    try { window.localStorage.removeItem(YKEY); } catch (e) { /* storage unavailable */ }
  }
  function yFresh() { return { unlocked: 1, intro: 0, muted: 0, said: { business: [], consumer: [] }, gone: {} }; }
  var y = Y ? yRead() : null;
  var yobiOn = false;

  function levelName() {
    var n = doneCount(), levels = UI.levels;
    var i = n >= ORDER.length ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0;
    return levels[Math.min(i, levels.length - 1)];
  }

  /* ---- elements ------------------------------------------------------------ */
  var root = doc.createElement('div');
  root.className = 'quest';
  root.innerHTML =
    '<div class="quest__toast" role="status" aria-live="polite"></div>' +
    '<div class="quest__panel" id="quest-panel" hidden></div>' +
    '<div class="quest__say" role="status" aria-live="polite"><button type="button" class="quest__bubble" hidden></button></div>' +
    '<button type="button" class="quest__pill" aria-expanded="false" aria-controls="quest-panel">' +
      '<span class="quest__icon">' + ICON + '</span><span class="quest__label"><span class="quest__name"></span><span class="quest__count"></span></span>' +
    '</button>';
  var toast = root.querySelector('.quest__toast');
  var panel = root.querySelector('.quest__panel');
  var pill = root.querySelector('.quest__pill');
  var bubble = root.querySelector('.quest__bubble');
  var label = root.querySelector('.quest__label');
  var nameEl = root.querySelector('.quest__name');
  var countEl = root.querySelector('.quest__count');
  nameEl.textContent = UI.name;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function renderPill() {
    if (active) {
      countEl.textContent = ' ' + doneCount() + '/' + ORDER.length;
      pill.style.setProperty('--quest-progress', (doneCount() / ORDER.length * 360) + 'deg');
      pill.classList.add('is-active');
    } else {
      countEl.textContent = '';
      pill.classList.remove('is-active');
    }
  }

  /* Every state of the panel starts with its title and a button that minimises it again. */
  function head(title) {
    return '<div class="quest__head"><h2 class="quest__title">' + esc(title) + '</h2>' +
      '<button type="button" class="quest__close" data-quest="close" aria-label="' + esc(UI.minimize || UI.hide) + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>';
  }
  function renderPanel() {
    if (!active) {
      panel.innerHTML =
        head(UI.name) +
        '<p>' + esc(UI.invitation) + '</p>' +
        '<div class="quest__actions">' +
          '<button type="button" class="quest__btn quest__btn--primary" data-quest="start">' + esc(UI.start) + '</button>' +
          '<button type="button" class="quest__btn" data-quest="dismiss">' + esc(UI.dismiss) + '</button>' +
        '</div>';
      return;
    }
    var n = doneCount(), total = ORDER.length, complete = n >= total;
    var html = head(complete ? UI.complete.title : UI.name);
    if (complete) {
      html += '<p>' + esc(UI.complete.text) + '</p>' +
        (Y ? '<p>' + esc(Y.unlocked) + '</p>' : '') +
        '<p><a class="quest__btn quest__btn--primary" href="' + esc(UI.complete.href) + '">' + esc(UI.complete.button) + '</a></p>';
    }
    html += '<p class="quest__meta"><span>' + esc(UI.levelLabel) + ': <strong>' + esc(levelName()) + '</strong></span><span>' + (n * XP_PER_MISSION) + ' XP</span></p>' +
      '<div class="quest__bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + n + '" aria-label="' +
      esc(UI.progress.replace('{done}', n).replace('{total}', total)) + '"><span style="width:' + (n / total * 100) + '%"></span></div>' +
      '<ul class="quest__missions">';
    ORDER.forEach(function (id) {
      var m = UI.missions[id];
      html += '<li class="' + (state.done[id] ? 'is-done' : '') + '"><span class="quest__check" aria-hidden="true"></span><span><strong>' + esc(m.title) + '</strong><br>' + esc(m.hint) + '</span></li>';
    });
    html += '</ul><div class="quest__actions">' +
      '<button type="button" class="quest__btn" data-quest="restart">' + esc(UI.restart) + '</button>' +
      '<button type="button" class="quest__btn" data-quest="end">' + esc(UI.end) + '</button></div>';
    panel.innerHTML = html;
  }

  var openedAt = 0;                                  /* page position when the panel was opened */
  function openPanel(open) {
    renderPanel();
    panel.hidden = !open;
    panel.scrollTop = 0;
    openedAt = window.pageYOffset;
    pill.setAttribute('aria-expanded', open ? 'true' : 'false');
    pill.setAttribute('aria-label', (open ? UI.hide : UI.show) + ': ' + label.textContent);
    /* all missions done: closing the panel sets Yobi free */
    if (!open && y && y.unlocked && !yobiOn && root.parentNode) startYobi(true);
  }

  var toastTimer = 0;
  function showToast(title) {
    toast.innerHTML = '<span class="quest__xp">+' + XP_PER_MISSION + ' XP</span> ' + esc(UI.missionComplete) + ': <strong>' + esc(title) + '</strong>';
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 3800);
  }

  /* ---- completing missions --------------------------------------------------- */
  function complete(id) {
    if (!active || state.done[id]) return;
    state.done[id] = 1;
    write(state);
    renderPill();
    if (!panel.hidden) renderPanel();
    showToast(UI.missions[id].title);
    if (doneCount() >= ORDER.length && !state.celebrated) {
      state.celebrated = true;
      write(state);
      if (Y && !(y && y.unlocked)) { y = yFresh(); yWrite(); }
      window.setTimeout(function () { if (!yobiOn) openPanel(true); celebrate(); }, 900);
    }
  }

  function checkVisit() {
    if (!active || !branch) return;
    if (page === 'business' || page === 'consumer') {
      state.visited[page] = 1;
      write(state);
      complete('pickSide');
      if (state.visited.business && state.visited.consumer) window.setTimeout(function () { complete('bothWorlds'); }, 1500);
    }
  }
  function sectionSeen(id) {
    if (!active || (page !== 'business' && page !== 'consumer')) return;
    var wanted = Array.prototype.map.call(doc.querySelectorAll('.subnav__links a[href^="#"]'), function (a) { return a.getAttribute('href').slice(1); });
    if (wanted.indexOf(id) === -1) return;
    var seen = state.seen[page] || (state.seen[page] = []);
    if (seen.indexOf(id) === -1) { seen.push(id); write(state); }
    if (wanted.every(function (w) { return seen.indexOf(w) !== -1; })) complete(page === 'business' ? 'playbook' : 'gamesTour');
  }

  /* The little ghost only exists while the quest is running. */
  function placeGhost() {
    if (!active || state.done.ghost || doc.querySelector('.hidden-ghost')) return;
    var host = doc.querySelector('.site-footer__bottom');
    if (!host) return;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'hidden-ghost';
    btn.setAttribute('aria-label', UI.ghostLabel);
    btn.innerHTML = ICON;
    btn.addEventListener('click', function () { btn.classList.add('is-found'); complete('ghost'); window.setTimeout(function () { btn.remove(); }, 900); });
    host.appendChild(btn);
  }

  /* A short burst of brand-coloured confetti (skipped with reduced motion). */
  function celebrate() {
    if (reduceMotion) return;
    var c = doc.createElement('canvas');
    c.className = 'quest__confetti';
    c.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(c);
    var ctx = c.getContext('2d'), w = c.width = window.innerWidth, h = c.height = window.innerHeight;
    var colors = ['#15a1a1', '#f2b872', '#ffffff', '#33f2f2', '#fff1c4'], bits = [], start = 0;
    for (var i = 0; i < 110; i++) bits.push({ x: w - 60 - Math.random() * 120, y: h - 80, vx: -(2 + Math.random() * 9), vy: -(9 + Math.random() * 12), s: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, col: colors[i % colors.length] });
    function frame(now) {
      if (!start) start = now;
      var age = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      bits.forEach(function (b) {
        b.vy += 0.32; b.vx *= 0.992; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.globalAlpha = Math.max(0, 1 - age / 3.2); ctx.fillStyle = b.col;
        ctx.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66); ctx.restore();
      });
      if (age < 3.2) window.requestAnimationFrame(frame); else c.remove();
    }
    window.requestAnimationFrame(frame);
  }

  /* ---- greeting ---------------------------------------------------------------
     Two speech bubbles for visitors who have not touched the quest button: the first after
     30 seconds on the page, the second 30 seconds later, then never again. Only time with
     the page in view counts. A click on the button or on a bubble ends the greeting. */
  var HELLO_KEY = 'soulven_quest_hello';
  var HELLO_AFTER = Number(window.soulvenQuestHelloDelay) || 30000;     /* ms until a bubble appears */
  var HELLO_STAYS = 9000;                                               /* ms a bubble stays */
  var helloClock = 0, helloHide = 0, helloWaited = 0;
  /* Kept for the browser tab; beyond it only with the visitor's consent (same rule as Yobi's memory). */
  function helloStage() {
    var raw = null;
    try {
      if (consentGranted()) raw = window.localStorage.getItem(HELLO_KEY); else window.localStorage.removeItem(HELLO_KEY);
      if (!raw) raw = window.sessionStorage.getItem(HELLO_KEY);
    } catch (e) { return 2; }
    return parseInt(raw, 10) || 0;
  }
  function helloRemember(stage) {
    try { window.sessionStorage.setItem(HELLO_KEY, String(stage)); } catch (e) { /* storage unavailable */ }
    try { if (consentGranted()) window.localStorage.setItem(HELLO_KEY, String(stage)); else window.localStorage.removeItem(HELLO_KEY); } catch (e) { /* storage unavailable */ }
  }
  /* While the cookie question is still open nothing is stored, so the greeting waits for the answer. */
  function cookieChoiceMade() { try { return !!window.localStorage.getItem('cookie_consent'); } catch (e) { return false; } }
  function hideBubble() {
    window.clearTimeout(helloHide);
    bubble.classList.remove('is-visible');
    window.setTimeout(function () { if (!bubble.classList.contains('is-visible')) bubble.hidden = true; }, 350);
  }
  function say(stage) {
    bubble.textContent = UI.greetings[stage];
    bubble.hidden = false;
    void bubble.offsetWidth;                                            /* lets the fade-in start from hidden */
    bubble.classList.add('is-visible');
    helloRemember(stage + 1);
    window.clearTimeout(helloHide);
    helloHide = window.setTimeout(hideBubble, HELLO_STAYS);
  }
  function endGreeting(remember) {
    window.clearInterval(helloClock); helloClock = 0;
    hideBubble();
    if (remember) helloRemember(2);
  }
  function startGreeting() {
    if (active || !UI.greetings || helloStage() >= 2) return;
    var step = Math.min(1000, HELLO_AFTER / 4);
    helloClock = window.setInterval(function () {
      if (doc.hidden || !panel.hidden || !cookieChoiceMade()) return;
      helloWaited += step;
      if (helloWaited < HELLO_AFTER) return;
      helloWaited = 0;
      var stage = helloStage();
      if (stage >= 2 || active) { endGreeting(false); return; }
      say(stage);
      if (stage >= 1) { window.clearInterval(helloClock); helloClock = 0; }
    }, step);
  }
  bubble.addEventListener('click', function () { endGreeting(true); openPanel(true); pill.focus(); });

  /* ---- wiring ---------------------------------------------------------------- */
  function startQuest() {
    state = fresh();
    active = true;
    write(state);
    renderPill();
    openPanel(true);
    placeGhost();
    checkVisit();
  }

  pill.addEventListener('click', function () { endGreeting(true); openPanel(panel.hidden); });
  panel.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-quest]');
    if (!btn) return;
    var action = btn.getAttribute('data-quest');
    if (action === 'close') { openPanel(false); pill.focus(); }
    else if (action === 'start' || action === 'restart') startQuest();
    else if (action === 'dismiss' || action === 'end') {
      active = false; state = { off: true }; write('off'); yClear();
      var g = doc.querySelector('.hidden-ghost'); if (g) g.remove();
      root.remove();
    }
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); pill.focus(); } });
  /* The panel never stands in the way: a click or tap beside it minimises it, and on a phone
     it also steps aside as soon as the page is scrolled. The quest itself keeps running. */
  doc.addEventListener('click', function (e) {
    if (panel.hidden || !doc.body.contains(e.target) || root.contains(e.target)) return;
    openPanel(false);
  });
  var phone = window.matchMedia('(max-width: 760px)');
  window.addEventListener('scroll', function () {
    if (!panel.hidden && phone.matches && Math.abs(window.pageYOffset - openedAt) > 60) openPanel(false);
  }, { passive: true });
  doc.addEventListener('soulven:model-rotated', function () { complete('spinIt'); });
  doc.addEventListener('soulven:section-seen', function (e) { if (e.detail && e.detail.id) sectionSeen(e.detail.id); });
  doc.addEventListener('toggle', function (e) {
    if (e.target && e.target.tagName === 'DETAILS' && e.target.open && e.target.closest('.faq')) complete('curious');
  }, true);
  doc.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-set-lang]');
    if (link && link.getAttribute('data-set-lang') !== lang) complete('bilingual');
  }, true);

  /* ---- Yobi -------------------------------------------------------------------
     The reward for finishing the quest: the ghost leaves the button and floats freely.
     In the business area and in the consumer area he tells ten facts each (UI.yobi.facts
     holds those of the area this page belongs to); elsewhere he keeps quiet.
       tap / Enter      mute or unmute; what is still unsaid waits
       press and hold   hide until the next page (also: Escape, or "Hide" in a bubble)
     After the tenth fact of an area he says goodbye and vanishes there for good. */
  var Y_GAP = Number(window.soulvenYobiGap) || 22000;       /* ms between two bubbles */
  var Y_STAYS = Number(window.soulvenYobiStays) || 12000;   /* ms a bubble stays */
  var Y_HOLD = 650;                                         /* ms of pressing that counts as "hold" */
  var MUTED_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20l1.3-4.6A8.4 8.4 0 1 1 21 11.5Z"/><path d="m4 4 16 16"/></svg>';

  function startYobi(justFreed) {
    if (yobiOn || !Y || !y) return;
    var area = AREAS.indexOf(branch) !== -1 ? branch : '';
    var facts = Y.facts || [];
    y.said = y.said || {}; y.gone = y.gone || {};
    AREAS.forEach(function (a) { if (!Array.isArray(y.said[a])) y.said[a] = []; });
    function pending() { return area ? facts.filter(function (f) { return y.said[area].indexOf(f.id) === -1; }) : []; }

    /* nothing left to say here (or anywhere): Yobi stays away */
    if ((area && y.gone[area]) || (!area && y.gone.business && y.gone.consumer)) { root.remove(); return; }
    yobiOn = true;
    window.clearInterval(helloClock);

    root.className = 'quest quest--yobi' + (justFreed ? ' is-arriving' : '');
    root.innerHTML =
      '<div class="yobi__say" role="status" aria-live="polite"><div class="yobi__bubble" hidden>' +
        '<p class="yobi__text"></p>' +
        '<p class="yobi__meta"><a class="yobi__source" target="_blank" rel="noopener" hidden>' + esc(Y.source) + '</a>' +
        '<button type="button" class="yobi__hide">' + esc(Y.hide) + '</button></p>' +
      '</div></div>' +
      '<button type="button" class="yobi" aria-pressed="false">' +
        '<span class="yobi__figure"><span class="yobi__ghost"></span></span><span class="yobi__muted">' + MUTED_ICON + '</span>' +
      '</button>';
    if (!root.parentNode) doc.body.appendChild(root);
    var ghost = root.querySelector('.yobi');
    var say = root.querySelector('.yobi__bubble');
    var textEl = root.querySelector('.yobi__text');
    var sourceEl = root.querySelector('.yobi__source');
    var showing = false, left = false, lastWords = false, hideTimer = 0, clock = 0;
    var step = Math.min(1000, Y_GAP / 8);
    /* the first bubble comes soon, right after being freed almost at once */
    var waited = Y_GAP - Math.min(Y_GAP, justFreed ? 1200 : 6000);

    function paint() {
      ghost.setAttribute('aria-pressed', y.muted ? 'true' : 'false');
      ghost.setAttribute('aria-label', y.muted ? Y.unmute : Y.mute);
      ghost.title = Y.hint;
    }
    function typing() { var a = doc.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
    function inView(id) {
      var el = doc.getElementById(id);
      if (!el) return false;
      var r = el.getBoundingClientRect(), h = window.innerHeight;
      return r.top < h * 0.7 && r.bottom > h * 0.3;
    }
    /* a fact that belongs to the section on screen comes first */
    function pick(list) {
      var here = list.filter(function (f) { return f.at && inView(f.at); });
      if (here.length) return here[0];
      var anywhere = list.filter(function (f) { return !f.at; });
      return anywhere[0] || list[0];
    }
    function hideSay() {
      window.clearTimeout(hideTimer);
      if (!showing) return;
      showing = false;
      say.classList.remove('is-visible');
      window.setTimeout(function () { if (!showing) say.hidden = true; }, 350);
      if (lastWords) { leave(true); return; }
      if (area && y.intro && !pending().length) waited = Y_GAP - Math.min(Y_GAP, 3000);   /* the goodbye follows quickly */
    }
    function show(text, source) {
      textEl.textContent = text;
      if (source) { sourceEl.href = source; sourceEl.hidden = false; } else { sourceEl.hidden = true; sourceEl.removeAttribute('href'); }
      say.hidden = false;
      void say.offsetWidth;
      say.classList.add('is-visible');
      showing = true;
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(hideSay, Y_STAYS);
    }
    function next() {
      if (!y.intro) { y.intro = 1; yWrite(); show(Y.intro); return; }
      if (!area) return;
      var list = pending();
      if (!list.length) { lastWords = true; show(Y.farewell || ''); return; }
      var fact = pick(list);
      y.said[area].push(fact.id);
      yWrite();
      show(fact.text, fact.source);
    }
    /* for good = everything is said in this area; otherwise only until the next page */
    function leave(forGood) {
      if (left) return;
      left = true;
      window.clearInterval(clock); window.clearTimeout(hideTimer);
      if (forGood && area) { y.gone[area] = 1; yWrite(); }
      say.classList.remove('is-visible');
      root.classList.add(forGood ? 'is-vanishing' : 'is-leaving');
      window.setTimeout(function () { root.remove(); }, reduceMotion ? 250 : (forGood ? 1000 : 300));
    }
    function toggleMute() {
      y.muted = y.muted ? 0 : 1;
      yWrite();
      paint();
      if (y.muted) { lastWords = false; hideSay(); }
      else waited = Y_GAP - Math.min(Y_GAP, 2500);
    }

    /* tap = mute, press and hold = hide */
    var holdTimer = 0, held = false;
    function pressEnd() { window.clearTimeout(holdTimer); }
    ghost.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      held = false;
      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(function () { held = true; leave(false); }, Y_HOLD);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (type) { ghost.addEventListener(type, pressEnd); });
    ghost.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    ghost.addEventListener('click', function () { if (held) { held = false; return; } toggleMute(); });
    ghost.addEventListener('keydown', function (e) { if (e.key === 'Escape') leave(false); });
    root.querySelector('.yobi__hide').addEventListener('click', function () { leave(false); });
    /* a bubble that is being read stays */
    say.addEventListener('mouseenter', function () { window.clearTimeout(hideTimer); });
    say.addEventListener('mouseleave', function () { if (showing) { window.clearTimeout(hideTimer); hideTimer = window.setTimeout(hideSay, 2500); } });
    say.addEventListener('focusin', function () { window.clearTimeout(hideTimer); });
    say.addEventListener('focusout', function () { if (showing) { window.clearTimeout(hideTimer); hideTimer = window.setTimeout(hideSay, 2500); } });

    /* Yobi takes the opposite colour of whatever is behind him: the page is looked at where he
       floats, and the first solid background colour found there decides (light or dark). */
    function backdrop() {
      var r = ghost.getBoundingClientRect();
      var stack = doc.elementsFromPoint ? doc.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2) : [];
      for (var i = 0; i < stack.length; i++) {
        if (root.contains(stack[i])) continue;
        for (var el = stack[i]; el && el.nodeType === 1; el = el.parentElement) {
          var m = /rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/.exec(window.getComputedStyle(el).backgroundColor || '');
          if (m && (m[4] === undefined || parseFloat(m[4]) > 0.5)) return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) < 128 ? 'dark' : 'light';
        }
        break;
      }
      return doc.body.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }
    var lookPending = false;
    function look() {
      if (lookPending || left) return;
      lookPending = true;
      window.requestAnimationFrame(function () { lookPending = false; if (!left) root.setAttribute('data-on', backdrop()); });
    }
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    root.setAttribute('data-on', backdrop());
    window.setTimeout(look, 600);

    paint();
    if (justFreed) window.setTimeout(function () { root.classList.remove('is-arriving'); }, 900);
    clock = window.setInterval(function () {
      /* quiet while the page is in the background, the cookie question is open, somebody is typing, or Yobi is muted */
      if (left || showing || y.muted || doc.hidden || !cookieChoiceMade() || typing()) return;
      waited += step;
      if (waited < Y_GAP) return;
      waited = 0;
      next();
    }, step);
  }

  function init() {
    if (y && y.unlocked && Y) {                     /* the quest is done: Yobi instead of the button */
      if (doc.body.getAttribute('data-quest') !== 'quiet') startYobi(false);
      return;
    }
    if (state && state.off) return;                 /* dismissed for this browser tab */
    if (!active && doc.body.getAttribute('data-quest') === 'quiet') return;   /* no invitation on legal pages */
    doc.body.appendChild(root);
    renderPill();
    openPanel(false);
    placeGhost();
    checkVisit();
    startGreeting();
    /* sections that are already on screen when the page opens */
    if (active && window.SoulvenSeenSections) window.SoulvenSeenSections.forEach(sectionSeen);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
