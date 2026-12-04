/* ==========================================================================
   Soulven Quest – a small gamification layer over the whole website
   (plain JavaScript, no libraries, no network requests)

   - Nothing is tracked or stored until the visitor clicks "Start quest".
   - Progress is kept in sessionStorage ("soulven_quest") so it survives a
     change of page, and it is gone when the browser tab is closed.
   - Texts come from content/site.json (shared.quest); the build embeds them
     in <script id="soulven-ui">.  Switch the feature off with
     site.features.quest = false.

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
    '<button type="button" class="quest__pill" aria-expanded="false" aria-controls="quest-panel">' +
      '<span class="quest__icon">' + ICON + '</span><span class="quest__label"><span class="quest__name"></span><span class="quest__count"></span></span>' +
    '</button>';
  var toast = root.querySelector('.quest__toast');
  var panel = root.querySelector('.quest__panel');
  var pill = root.querySelector('.quest__pill');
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

  function renderPanel() {
    if (!active) {
      panel.innerHTML =
        '<h2 class="quest__title">' + esc(UI.name) + '</h2>' +
        '<p>' + esc(UI.invitation) + '</p>' +
        '<div class="quest__actions">' +
          '<button type="button" class="quest__btn quest__btn--primary" data-quest="start">' + esc(UI.start) + '</button>' +
          '<button type="button" class="quest__btn" data-quest="dismiss">' + esc(UI.dismiss) + '</button>' +
        '</div>';
      return;
    }
    var n = doneCount(), total = ORDER.length, complete = n >= total;
    var html = '<h2 class="quest__title">' + esc(complete ? UI.complete.title : UI.name) + '</h2>';
    if (complete) {
      html += '<p>' + esc(UI.complete.text) + '</p>' +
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

  function openPanel(open) {
    renderPanel();
    panel.hidden = !open;
    pill.setAttribute('aria-expanded', open ? 'true' : 'false');
    pill.setAttribute('aria-label', (open ? UI.hide : UI.show) + ': ' + label.textContent);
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
      window.setTimeout(function () { openPanel(true); celebrate(); }, 900);
    }
  }

  function checkVisit() {
    if (!active || !branch) return;
    if (page === 'industrial' || page === 'games') {
      state.visited[page] = 1;
      write(state);
      complete('pickSide');
      if (state.visited.industrial && state.visited.games) window.setTimeout(function () { complete('bothWorlds'); }, 1500);
    }
  }
  function sectionSeen(id) {
    if (!active || (page !== 'industrial' && page !== 'games')) return;
    var wanted = Array.prototype.map.call(doc.querySelectorAll('.subnav__links a[href^="#"]'), function (a) { return a.getAttribute('href').slice(1); });
    if (wanted.indexOf(id) === -1) return;
    var seen = state.seen[page] || (state.seen[page] = []);
    if (seen.indexOf(id) === -1) { seen.push(id); write(state); }
    if (wanted.every(function (w) { return seen.indexOf(w) !== -1; })) complete(page === 'industrial' ? 'playbook' : 'gamesTour');
  }

  /* The little ghost only exists while the quest is running. */
  function placeGhost() {
    if (!active || state.done.ghost || doc.querySelector('.hidden-ghost')) return;
    var host = doc.querySelector('.site-footer__bottom') || doc.querySelector('.gateway-foot .wrap');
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
    var colors = ['#3ac1ac', '#f2b872', '#ffffff', '#0b6b60', '#fff1c4'], bits = [], start = 0;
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

  pill.addEventListener('click', function () { openPanel(panel.hidden); });
  panel.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-quest]');
    if (!btn) return;
    var action = btn.getAttribute('data-quest');
    if (action === 'start' || action === 'restart') startQuest();
    else if (action === 'dismiss' || action === 'end') {
      active = false; state = { off: true }; write('off');
      var g = doc.querySelector('.hidden-ghost'); if (g) g.remove();
      root.remove();
    }
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); pill.focus(); } });
  doc.addEventListener('soulven:model-rotated', function () { complete('spinIt'); });
  doc.addEventListener('soulven:section-seen', function (e) { if (e.detail && e.detail.id) sectionSeen(e.detail.id); });
  doc.addEventListener('toggle', function (e) {
    if (e.target && e.target.tagName === 'DETAILS' && e.target.open && e.target.closest('.faq')) complete('curious');
  }, true);
  doc.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-set-lang]');
    if (link && link.getAttribute('data-set-lang') !== lang) complete('bilingual');
  }, true);

  function init() {
    if (state && state.off) return;                 /* dismissed for this browser tab */
    if (!active && doc.body.getAttribute('data-quest') === 'quiet') return;   /* no invitation on legal pages */
    doc.body.appendChild(root);
    renderPill();
    openPanel(false);
    placeGhost();
    checkVisit();
    /* sections that are already on screen when the page opens */
    if (active && window.SoulvenSeenSections) window.SoulvenSeenSections.forEach(sectionSeen);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
