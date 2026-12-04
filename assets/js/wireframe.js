/* ==========================================================================
   Soulven – live wireframe scenes (plain Canvas 2D, no libraries)

   Usage:  <canvas data-wireframe="gears" data-color="#0b6b60"></canvas>
   Scenes: gears    two meshing gears on shafts          (hero, start page)
           layers   three floating layers with data flow (services)
           network  connected nodes around a core        (how we work)
           vault    a core protected inside a frame      (AI and data protection)
           path     five stations with a travelling dot  (process)
   Options: data-interactive="false"  decorative only, cannot be dragged
            data-speed="0.6"          slower or faster than the default (1)

   Movement is slow on purpose. Scenes pause while they are off-screen and
   show a single still frame when the visitor prefers reduced motion.
   Dragging a scene sends the event "soulven:model-rotated" (used by the quest).
   ========================================================================== */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- geometry helpers --------------------------------------------------- */
  function ring(segs, r, z, n) {
    for (var i = 0; i < n; i++) {
      var a = i * TAU / n, b = (i + 1) * TAU / n;
      segs.push([[r * Math.cos(a), r * Math.sin(a), z], [r * Math.cos(b), r * Math.sin(b), z]]);
    }
  }
  function gear(teeth, rOuter, rRoot, half, boreR) {
    var pts = [], step = TAU / teeth, i;
    for (i = 0; i < teeth; i++) {
      var a = i * step;
      pts.push([rRoot, a - step * 0.30], [rOuter, a - step * 0.14], [rOuter, a + step * 0.14], [rRoot, a + step * 0.30]);
    }
    var segs = [], n = pts.length;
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
  function shaft(r, z0, z1) {
    var segs = [];
    ring(segs, r, z0, 24); ring(segs, r, z1, 24);
    for (var i = 0; i < 6; i++) {
      var a = i * TAU / 6;
      segs.push([[r * Math.cos(a), r * Math.sin(a), z0], [r * Math.cos(a), r * Math.sin(a), z1]]);
    }
    return segs;
  }
  /* Box centred on the origin; y is "up". */
  function box(w, h, d) {
    var x = w / 2, y = h / 2, z = d / 2;
    var c = [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]];
    var e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    return e.map(function (p) { return [c[p[0]], c[p[1]]]; });
  }
  function icosahedron(r) {
    var t = (1 + Math.sqrt(5)) / 2, k = r / Math.sqrt(1 + t * t);
    var v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
      .map(function (p) { return [p[0] * k, p[1] * k, p[2] * k]; });
    var segs = [], edge = 2 * k + 0.001;
    for (var i = 0; i < v.length; i++) for (var j = i + 1; j < v.length; j++) {
      var dx = v[i][0] - v[j][0], dy = v[i][1] - v[j][1], dz = v[i][2] - v[j][2];
      if (Math.sqrt(dx * dx + dy * dy + dz * dz) <= edge) segs.push([v[i], v[j]]);
    }
    return segs;
  }

  /* ---- scenes ------------------------------------------------------------
     A scene is a list of parts. Each part may have:
       segs   line segments          dots   points drawn as small discs
       pos    [x, y, z] offset       axis   'x' | 'y' | 'z' to turn around
       turn   turns per time unit    phase  start angle
       bob    {amp, speed, phase}    gentle up-and-down floating
       travel function(t) -> [x, y, z] for a dot moving along a path
     ------------------------------------------------------------------------ */
  var SCENES = {
    gears: function () {
      var T1 = 22, T2 = 13, R1 = 1.0, R2 = R1 * T2 / T1, ADD = 0.085, X1 = -0.59;
      return {
        radius: 1.75, yaw: -0.62, pitch: 0.5, yawSpeed: 0.05,
        parts: [
          { segs: gear(T1, R1 + ADD, R1 - ADD, 0.14, 0.2), pos: [X1, 0, 0], axis: 'z', turn: 0.043 },
          { segs: gear(T2, R2 + ADD, R2 - ADD, 0.14, 0.14), pos: [X1 + R1 + R2, 0, 0], axis: 'z', turn: -0.043 * T1 / T2, phase: Math.PI / T2 },
          { segs: shaft(0.2, -0.95, 0.95), pos: [X1, 0, 0], axis: 'z', turn: 0.043 },
          { segs: shaft(0.14, -0.6, 0.6), pos: [X1 + R1 + R2, 0, 0], axis: 'z', turn: -0.043 * T1 / T2 }
        ]
      };
    },

    layers: function () {
      var parts = [], levels = [-0.62, 0, 0.62];
      levels.forEach(function (y, i) {
        var segs = box(1.7, 0.1, 1.7);
        var g = 1.7 / 2;
        [-0.28, 0.28].forEach(function (o) {            /* grid lines on the top face */
          segs.push([[-g, 0.05, o], [g, 0.05, o]]);
          segs.push([[o, 0.05, -g], [o, 0.05, g]]);
        });
        parts.push({ segs: segs, pos: [0, y, 0], bob: { amp: 0.045, speed: 0.11, phase: i * 1.3 } });
      });
      /* data moving up between the layers */
      [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [0, 0]].forEach(function (p, i) {
        parts.push({ travel: function (t) {
          var u = ((t * 0.09 + i * 0.2) % 1 + 1) % 1;
          return [p[0], -0.62 + u * 1.24, p[1]];
        }, size: 2.6 });
        parts.push({ segs: [[[p[0], -0.57, p[1]], [p[0], 0.57, p[1]]]], faint: true });
      });
      return { radius: 1.5, yaw: 0.7, pitch: 0.48, yawSpeed: 0.045, parts: parts };
    },

    network: function () {
      var pts = [[0.95, 0.25, 0.1], [-0.8, 0.55, 0.3], [0.2, 0.95, -0.35], [-0.35, -0.9, 0.3], [0.6, -0.55, -0.65],
        [-0.7, -0.2, -0.75], [0.15, 0.3, 0.98], [-0.2, 0.2, -1.0], [0.85, -0.15, 0.65]];
      var segs = [];
      pts.forEach(function (p) { segs.push([[0, 0, 0], p]); });
      [[0, 8], [8, 6], [6, 1], [1, 2], [2, 7], [7, 5], [5, 3], [3, 4], [4, 0], [2, 0]].forEach(function (e) { segs.push([pts[e[0]], pts[e[1]]]); });
      var hub = icosahedron(0.2);
      return {
        radius: 1.25, yaw: 0.3, pitch: 0.35, yawSpeed: 0.06,
        parts: [
          { segs: segs },
          { segs: hub, axis: 'y', turn: -0.04 },
          { dots: pts, size: 4, pulse: true },
          { dots: [[0, 0, 0]], size: 5 }
        ]
      };
    },

    vault: function () {
      var orbit = [];
      ring(orbit, 1.02, 0, 56);
      return {
        radius: 1.45, yaw: 0.5, pitch: 0.42, yawSpeed: 0.04,
        parts: [
          { segs: box(1.55, 1.55, 1.55) },
          { segs: icosahedron(0.55), axis: 'y', turn: -0.03 },
          { segs: orbit, axis: 'x', turn: 0.018, phase: 0.9 },
          { travel: function (t) { var a = t * 0.22; return [1.02 * Math.cos(a), 0.35 * Math.sin(a * 0.5), 1.02 * Math.sin(a)]; }, size: 3 },
          { dots: [[0, 0, 0]], size: 4.5, pulse: true }
        ]
      };
    },

    path: function () {
      var N = 5, curve = [], stations = [], i;
      function at(u) {                                   /* gentle rising S-curve */
        var x = -1.25 + 2.5 * u;
        return [x, -0.45 + 0.9 * u + 0.12 * Math.sin(u * TAU), 0.42 * Math.sin(u * Math.PI * 1.5)];
      }
      for (i = 0; i < 48; i++) curve.push([at(i / 48), at((i + 1) / 48)]);
      for (i = 0; i < N; i++) stations.push(at(i / (N - 1)));
      var parts = [{ segs: curve }];
      stations.forEach(function (p) {
        var r = [];
        ring(r, 0.13, 0, 14);
        parts.push({ segs: r, pos: p, axis: 'y', turn: 0.03 });
        parts.push({ segs: [[[0, -0.34, 0], [0, -0.13, 0]]], pos: p, faint: true });
      });
      parts.push({ dots: stations, size: 3.2 });
      parts.push({ travel: function (t) { var u = (t * 0.085) % 1.15; return at(Math.min(1, u)); }, size: 5, glow: true });
      return { radius: 1.45, yaw: 0, pitch: 0.3, sway: 0.42, swaySpeed: 0.045, parts: parts };
    }
  };

  /* ---- renderer ---------------------------------------------------------- */
  function setup(canvas) {
    var name = canvas.getAttribute('data-wireframe') || 'gears';
    var scene = (SCENES[name] || SCENES.gears)();
    var ctx = canvas.getContext('2d');
    var color = canvas.getAttribute('data-color') || '#0b6b60';
    var interactive = canvas.getAttribute('data-interactive') !== 'false';
    var speed = parseFloat(canvas.getAttribute('data-speed') || '1') || 1;
    var yaw = scene.yaw, pitch = scene.pitch, userYaw = 0;
    var t = 0, last = 0;
    var w = 0, h = 0, dpr = 1;
    var visible = true, dragging = false, moved = 0, lastX = 0, lastY = 0, raf = 0, reported = false;
    var cam = 4.6;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      draw();
    }

    function place(v, part, cyaw, syaw, cp, sp) {
      var x = v[0], y = v[1], z = v[2];
      if (part.axis) {
        var a = t * (part.turn || 0) * TAU + (part.phase || 0), ca = Math.cos(a), sa = Math.sin(a), n;
        if (part.axis === 'z') { n = x * ca - y * sa; y = x * sa + y * ca; x = n; }
        else if (part.axis === 'y') { n = x * ca + z * sa; z = -x * sa + z * ca; x = n; }
        else { n = y * ca - z * sa; z = y * sa + z * ca; y = n; }
      }
      if (part.pos) { x += part.pos[0]; y += part.pos[1]; z += part.pos[2]; }
      if (part.bob) y += part.bob.amp * Math.sin(t * part.bob.speed * TAU + part.bob.phase);
      var x1 = x * cyaw + z * syaw;
      var z1 = -x * syaw + z * cyaw;
      var y1 = y * cp - z1 * sp;
      var z2 = y * sp + z1 * cp;
      var f = cam / (cam - z2);
      return [x1 * f, y1 * f, z2];
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var scale = Math.min(w, h) * 0.43 / scene.radius;
      var cx = w / 2, cy = h / 2;
      var viewYaw = yaw + userYaw + (scene.sway ? scene.sway * Math.sin(t * scene.swaySpeed * TAU) : 0);
      var cyaw = Math.cos(viewYaw), syaw = Math.sin(viewYaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      var depthRange = scene.radius * 1.5;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineCap = 'round';

      for (var pi = 0; pi < scene.parts.length; pi++) {
        var part = scene.parts[pi], i, p, q, d, k;
        if (part.segs) {
          for (i = 0; i < part.segs.length; i++) {
            p = place(part.segs[i][0], part, cyaw, syaw, cp, sp);
            q = place(part.segs[i][1], part, cyaw, syaw, cp, sp);
            d = Math.max(0, Math.min(1, ((p[2] + q[2]) / 2 + depthRange / 2) / depthRange));
            ctx.globalAlpha = (0.16 + d * 0.74) * (part.faint ? 0.35 : 1);
            ctx.lineWidth = 0.7 + d * 0.8;
            ctx.beginPath();
            ctx.moveTo(cx + p[0] * scale, cy - p[1] * scale);
            ctx.lineTo(cx + q[0] * scale, cy - q[1] * scale);
            ctx.stroke();
          }
        }
        var dots = part.dots || (part.travel ? [part.travel(t)] : null);
        if (dots) {
          for (k = 0; k < dots.length; k++) {
            p = place(dots[k], part.travel ? {} : part, cyaw, syaw, cp, sp);
            d = Math.max(0, Math.min(1, (p[2] + depthRange / 2) / depthRange));
            var size = (part.size || 3) * (0.7 + d * 0.6);
            if (part.pulse) size *= 1 + 0.18 * Math.sin(t * 0.22 * TAU + k * 1.7);
            if (part.glow) {
              ctx.globalAlpha = 0.16;
              ctx.beginPath();
              ctx.arc(cx + p[0] * scale, cy - p[1] * scale, size * 2.6, 0, TAU);
              ctx.fill();
            }
            ctx.globalAlpha = 0.35 + d * 0.6;
            ctx.beginPath();
            ctx.arc(cx + p[0] * scale, cy - p[1] * scale, size, 0, TAU);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      raf = 0;
      if (!visible) { last = 0; return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt * speed;
      if (!dragging && scene.yawSpeed) yaw += dt * speed * scene.yawSpeed * TAU * 0.25;
      draw();
      raf = window.requestAnimationFrame(frame);
    }
    function start() { if (!raf && !reduceMotion) raf = window.requestAnimationFrame(frame); }
    function report() {
      if (reported) return;
      reported = true;
      try { document.dispatchEvent(new CustomEvent('soulven:model-rotated', { detail: { scene: name } })); } catch (e) { /* old browser */ }
    }

    if (interactive) {
      canvas.addEventListener('pointerdown', function (e) {
        dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        moved += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
        userYaw += (e.clientX - lastX) * 0.008;
        pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - lastY) * 0.006));
        lastX = e.clientX; lastY = e.clientY;
        if (moved > 24) report();
        if (reduceMotion) draw();
      });
      var end = function () { dragging = false; };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') userYaw -= 0.12;
        else if (e.key === 'ArrowRight') userYaw += 0.12;
        else if (e.key === 'ArrowUp') pitch = Math.max(-1.2, pitch - 0.1);
        else if (e.key === 'ArrowDown') pitch = Math.min(1.2, pitch + 0.1);
        else return;
        e.preventDefault();
        report();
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
