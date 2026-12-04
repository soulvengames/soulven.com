/* ==========================================================================
   Soulven – ambient motion (plain Canvas 2D / CSS transforms, no libraries)
     1. Seam      the living dividing line between Industrial and Games (start page)
     2. Fireflies slow drifting light motes on Games backgrounds
     3. Tilt      a slight 3D tilt of pictures that follows the pointer
   Everything is slow and decorative. With "prefers-reduced-motion" the seam
   is drawn once as a still curve and fireflies and tilt are switched off.
   ========================================================================== */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Seam
     The Games door overlaps the Industrial door by a few pixels. Its edge is
     cut into a slowly moving wave (CSS clip-path); a glowing line and a few
     particles follow the same wave on a small canvas.
     ------------------------------------------------------------------------ */
  function initSeam() {
    var gateway = document.querySelector('.gateway');
    var games = document.querySelector('.door--games');
    var canvas = document.querySelector('canvas.seam');
    if (!gateway || !games || !canvas) return;
    var ctx = canvas.getContext('2d');
    var stacked = window.matchMedia('(max-width: 860px)');
    var OVERLAP = 72;                 /* must match --seam in the stylesheet */
    var STRIP = 220;                  /* canvas thickness across the seam */
    var t = 0, last = 0, raf = 0, dpr = 1;
    var pointer = null;               /* {along, side} while the pointer is over the gateway */
    var bulge = 0;
    var particles = [];
    for (var i = 0; i < 18; i++) particles.push({ u: Math.random(), off: (Math.random() - 0.5) * 46, v: 0.012 + Math.random() * 0.02, r: 1 + Math.random() * 1.8, warm: i % 2 === 0, ph: Math.random() * TAU });

    /* Offset of the seam (in px, across) at position s (in px, along) */
    function wave(s, length) {
      var w = 15 * Math.sin(s / 83 + t * 0.21) + 9 * Math.sin(s / 49 - t * 0.16 + 1.3) + 5 * Math.sin(s / 27 + t * 0.33 + 4.1);
      var edge = Math.min(1, s / 90, (length - s) / 90);          /* calm at both ends */
      w *= 0.35 + 0.65 * Math.max(0, edge);
      if (pointer) w += bulge * 20 * Math.exp(-Math.pow((s - pointer.along) / 150, 2));
      return OVERLAP / 2 + w;
    }

    function layout() {
      var g = gateway.getBoundingClientRect();
      var d = games.getBoundingClientRect();
      var vertical = !stacked.matches;                              /* vertical seam on wide screens */
      var length = vertical ? d.height : d.width;
      var pts = [], step = 22, s, k;
      for (s = 0; s <= length + step; s += step) {
        k = Math.min(s, length);
        pts.push(vertical ? [wave(k, length), k] : [k, wave(k, length)]);
      }
      var poly = pts.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; });
      poly.push('100% 100%');
      poly.push(vertical ? '100% 0' : '0 100%');
      games.style.clipPath = 'polygon(' + poly.join(',') + ')';
      games.style.webkitClipPath = games.style.clipPath;

      /* canvas strip follows the seam */
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cw = vertical ? STRIP : d.width, ch = vertical ? d.height : STRIP;
      var left = vertical ? d.left - g.left + OVERLAP / 2 - STRIP / 2 : d.left - g.left;
      var top = vertical ? d.top - g.top : d.top - g.top + OVERLAP / 2 - STRIP / 2;
      canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
      canvas.style.transform = 'translate(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px)';
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      /* glowing line: canvas coordinate across = wave - OVERLAP/2 + STRIP/2 */
      var across = function (k2) { return wave(k2, length) - OVERLAP / 2 + STRIP / 2; };
      var grad = vertical ? ctx.createLinearGradient(0, 0, 0, ch) : ctx.createLinearGradient(0, 0, cw, 0);
      grad.addColorStop(0, 'rgba(58,193,172,0)');
      grad.addColorStop(0.12, 'rgba(58,193,172,1)');
      grad.addColorStop(0.55, 'rgba(160,214,150,1)');
      grad.addColorStop(0.88, 'rgba(242,184,114,1)');
      grad.addColorStop(1, 'rgba(242,184,114,0)');
      ctx.strokeStyle = grad;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      [[14, 0.10], [6, 0.22], [1.8, 0.95]].forEach(function (pass) {
        ctx.lineWidth = pass[0]; ctx.globalAlpha = pass[1];
        ctx.beginPath();
        for (var s2 = 0; s2 <= length; s2 += 10) {
          var a = across(s2);
          if (vertical) { if (s2 === 0) ctx.moveTo(a, s2); else ctx.lineTo(a, s2); }
          else { if (s2 === 0) ctx.moveTo(s2, a); else ctx.lineTo(s2, a); }
        }
        ctx.stroke();
      });

      /* particles drifting along the seam */
      for (var n = 0; n < particles.length; n++) {
        var p = particles[n];
        var pos = (1 - p.u) * length;                               /* drift upward / leftward */
        var a2 = across(pos) + p.off + 6 * Math.sin(t * 0.5 + p.ph);
        var fade = Math.sin(p.u * Math.PI);
        ctx.globalAlpha = 0.75 * fade * (0.6 + 0.4 * Math.sin(t * 1.1 + p.ph));
        ctx.fillStyle = p.warm ? '#f2b872' : '#3ac1ac';
        ctx.beginPath();
        if (vertical) ctx.arc(a2, pos, p.r, 0, TAU); else ctx.arc(pos, a2, p.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      raf = 0;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt;
      var target = pointer ? pointer.side : 0;
      bulge += (target - bulge) * Math.min(1, dt * 2.2);
      for (var n = 0; n < particles.length; n++) { particles[n].u += particles[n].v * dt; if (particles[n].u > 1) particles[n].u -= 1; }
      layout();
      if (!document.hidden) raf = window.requestAnimationFrame(frame);
    }
    function start() { if (!raf && !reduceMotion) { last = 0; raf = window.requestAnimationFrame(frame); } }

    gateway.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var d = games.getBoundingClientRect();
      if (stacked.matches) pointer = { along: e.clientX - d.left, side: e.clientY < d.top + OVERLAP / 2 ? 1 : -1 };
      else pointer = { along: e.clientY - d.top, side: e.clientX < d.left + OVERLAP / 2 ? 1 : -1 };
    });
    gateway.addEventListener('pointerleave', function () { pointer = null; });
    /* without animation the still curve is redrawn whenever the door changes size */
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (!raf) layout(); }).observe(games);
    else window.addEventListener('resize', function () { if (!raf) layout(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    gateway.classList.add('has-seam');
    layout();
    start();
  }

  /* ------------------------------------------------------------------------
     2. Fireflies
     <canvas class="fireflies" aria-hidden="true"></canvas> inside a positioned parent
     ------------------------------------------------------------------------ */
  function initFireflies() {
    if (reduceMotion) return;
    Array.prototype.forEach.call(document.querySelectorAll('canvas.fireflies'), function (canvas) {
      var ctx = canvas.getContext('2d');
      var w = 0, h = 0, dpr = 1, raf = 0, last = 0, t = 0, visible = true;
      var count = Math.max(8, parseInt(canvas.getAttribute('data-count') || '24', 10));
      var motes = [];
      for (var i = 0; i < count; i++) motes.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.012, vy: -0.004 - Math.random() * 0.01, r: 0.8 + Math.random() * 1.7, ph: Math.random() * TAU, sp: 0.25 + Math.random() * 0.5 });

      function resize() {
        var rect = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = Math.max(1, Math.round(rect.width)); h = Math.max(1, Math.round(rect.height));
        canvas.width = w * dpr; canvas.height = h * dpr;
      }
      function frame(now) {
        raf = 0;
        if (!visible || document.hidden) { last = 0; return; }
        var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
        last = now; t += dt;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          m.x += (m.vx + 0.004 * Math.sin(t * 0.3 + m.ph)) * dt;
          m.y += m.vy * dt;
          if (m.y < -0.03) { m.y = 1.03; m.x = Math.random(); }
          if (m.x < -0.03) m.x = 1.03; else if (m.x > 1.03) m.x = -0.03;
          var glow = 0.35 + 0.65 * Math.max(0, Math.sin(t * m.sp + m.ph));
          var x = m.x * w, y = m.y * h;
          ctx.globalAlpha = 0.10 * glow;
          ctx.fillStyle = '#ffd98a';
          ctx.beginPath(); ctx.arc(x, y, m.r * 4.5, 0, TAU); ctx.fill();
          ctx.globalAlpha = 0.85 * glow;
          ctx.fillStyle = '#fff1c4';
          ctx.beginPath(); ctx.arc(x, y, m.r, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        raf = window.requestAnimationFrame(frame);
      }
      function start() { if (!raf) raf = window.requestAnimationFrame(frame); }
      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else window.addEventListener('resize', resize);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(canvas);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
      resize();
      start();
    });
  }

  /* ------------------------------------------------------------------------
     3. Tilt:  <figure data-tilt> … </figure>
     ------------------------------------------------------------------------ */
  function initTilt() {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-tilt]'), function (el) {
      var max = parseFloat(el.getAttribute('data-tilt')) || 4;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * max).toFixed(2) + 'deg) rotateY(' + (x * max).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  function init() { initSeam(); initFireflies(); initTilt(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
