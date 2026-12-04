/* ==========================================================================
   Soulven – live wireframe gear train (plain Canvas 2D, no libraries)
   Usage: <canvas data-wireframe data-color="#0b6b60"></canvas>
          data-wireframe="ambient" disables dragging (decorative use).
   Pauses when off-screen; renders a single still frame when the visitor
   prefers reduced motion.
   ========================================================================== */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Build one gear as a list of line segments in its own local space. */
  function gear(teeth, rOuter, rRoot, half, boreR) {
    var pts = [];
    var step = TAU / teeth;
    for (var i = 0; i < teeth; i++) {
      var a = i * step;
      pts.push([rRoot, a - step * 0.30], [rOuter, a - step * 0.14], [rOuter, a + step * 0.14], [rRoot, a + step * 0.30]);
    }
    var segs = [];
    var n = pts.length;
    function p(k, z) { var q = pts[(k + n) % n]; return [q[0] * Math.cos(q[1]), q[0] * Math.sin(q[1]), z]; }
    for (var k = 0; k < n; k++) {
      segs.push([p(k, -half), p(k + 1, -half)]);
      segs.push([p(k, half), p(k + 1, half)]);
      segs.push([p(k, -half), p(k, half)]);
    }
    ring(segs, boreR, -half, 28); ring(segs, boreR, half, 28);
    ring(segs, rRoot * 0.72, -half, 40); ring(segs, rRoot * 0.72, half, 40);
    for (var s = 0; s < 6; s++) {
      var sa = s * TAU / 6;
      segs.push([[boreR * Math.cos(sa), boreR * Math.sin(sa), half], [rRoot * 0.72 * Math.cos(sa), rRoot * 0.72 * Math.sin(sa), half]]);
      segs.push([[boreR * Math.cos(sa), boreR * Math.sin(sa), -half], [rRoot * 0.72 * Math.cos(sa), rRoot * 0.72 * Math.sin(sa), -half]]);
    }
    return segs;
  }
  function ring(segs, r, z, n) {
    for (var i = 0; i < n; i++) {
      var a = i * TAU / n, b = (i + 1) * TAU / n;
      segs.push([[r * Math.cos(a), r * Math.sin(a), z], [r * Math.cos(b), r * Math.sin(b), z]]);
    }
  }
  function shaft(r, z0, z1) {
    var segs = [];
    ring(segs, r, z0, 24); ring(segs, r, z1, 24);
    for (var i = 0; i < 6; i++) {
      var a = i * TAU / 6;
      segs.push([[r * Math.cos(a), r * Math.sin(a), z0], [r * Math.cos(a), r * Math.sin(a), z1]]);
    }
    return segs;
  }

  var T1 = 22, T2 = 13;
  var R1 = 1.0, R2 = R1 * T2 / T1;            /* pitch radii */
  var ADD = 0.085;                             /* tooth height above/below pitch */
  var X1 = -0.59;                              /* centres the gear pair on the canvas */
  var parts = [
    { segs: gear(T1, R1 + ADD, R1 - ADD, 0.14, 0.2), x: X1, y: 0, ratio: 1, phase: 0 },
    { segs: gear(T2, R2 + ADD, R2 - ADD, 0.14, 0.14), x: X1 + R1 + R2, y: 0, ratio: -T1 / T2, phase: Math.PI / T2 },
    { segs: shaft(0.2, -0.95, 0.95), x: X1, y: 0, ratio: 1, phase: 0 },
    { segs: shaft(0.14, -0.6, 0.6), x: X1 + R1 + R2, y: 0, ratio: -T1 / T2, phase: 0 }
  ];

  function setup(canvas) {
    var ctx = canvas.getContext('2d');
    var color = canvas.getAttribute('data-color') || '#0b6b60';
    var ambient = canvas.getAttribute('data-wireframe') === 'ambient';
    var yaw = -0.62, pitch = 0.5, spin = 0;
    var w = 0, h = 0, dpr = 1;
    var visible = true, dragging = false, lastX = 0, lastY = 0, raf = 0;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      draw();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var scale = Math.min(w, h) * 0.245;
      var cx = w / 2, cy = h / 2;
      var cyaw = Math.cos(yaw), syaw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      var cam = 4.6;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';

      for (var pi = 0; pi < parts.length; pi++) {
        var part = parts[pi];
        var ang = spin * part.ratio + part.phase;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        for (var si = 0; si < part.segs.length; si++) {
          var seg = part.segs[si];
          var out = [0, 0, 0, 0], depth = 0;
          for (var e = 0; e < 2; e++) {
            var v = seg[e];
            var x = v[0] * ca - v[1] * sa + part.x;
            var y = v[0] * sa + v[1] * ca + part.y;
            var z = v[2];
            var x1 = x * cyaw + z * syaw;
            var z1 = -x * syaw + z * cyaw;
            var y1 = y * cp - z1 * sp;
            var z2 = y * sp + z1 * cp;
            var f = cam / (cam - z2);
            out[e * 2] = cx + x1 * f * scale;
            out[e * 2 + 1] = cy - y1 * f * scale;
            depth += z2;
          }
          var t = Math.max(0, Math.min(1, (depth / 2 + 1.3) / 2.6));
          ctx.globalAlpha = 0.16 + t * 0.74;
          ctx.lineWidth = 0.7 + t * 0.8;
          ctx.beginPath();
          ctx.moveTo(out[0], out[1]);
          ctx.lineTo(out[2], out[3]);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    function frame() {
      raf = 0;
      if (!visible) return;
      spin += 0.0045;
      if (!dragging) yaw += 0.0011;
      draw();
      raf = window.requestAnimationFrame(frame);
    }
    function start() { if (!raf && !reduceMotion) raf = window.requestAnimationFrame(frame); }

    if (!ambient) {
      canvas.addEventListener('pointerdown', function (e) {
        dragging = true; lastX = e.clientX; lastY = e.clientY;
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        yaw += (e.clientX - lastX) * 0.008;
        pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - lastY) * 0.006));
        lastX = e.clientX; lastY = e.clientY;
        if (reduceMotion) draw();
      });
      var end = function () { dragging = false; };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') yaw -= 0.12;
        else if (e.key === 'ArrowRight') yaw += 0.12;
        else if (e.key === 'ArrowUp') pitch = Math.max(-1.2, pitch - 0.1);
        else if (e.key === 'ArrowDown') pitch = Math.min(1.2, pitch + 0.1);
        else return;
        e.preventDefault();
        if (reduceMotion) draw();
      });
    }

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }).observe(canvas);
    }
    resize();
    start();
  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-wireframe]'), setup);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
