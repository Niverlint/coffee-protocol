/* Чашка кофе на canvas (вид сверху): вращающаяся пенка, пар, парящие зёрна, параллакс за курсором */
(function () {
  'use strict';
  var canvas = document.getElementById('coffee');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) { canvas.style.display = 'none'; return; }

  var TAU = Math.PI * 2;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var w = 0, h = 0, mx = 0, my = 0, px = 0, py = 0, raf = 0, i;
  var beans = [], puffs = [];
  for (i = 0; i < 26; i++) beans.push({ x: Math.random(), y: Math.random(), z: 0.35 + Math.random() * 0.65, s: 9 + Math.random() * 15, a: Math.random() * TAU, va: (Math.random() - 0.5) * 0.5, vy: 0.004 + Math.random() * 0.01 });
  for (i = 0; i < 34; i++) puffs.push({ t: Math.random(), a: Math.random() * TAU, r: 0.2 + Math.random() * 0.7, s: 0.7 + Math.random() * 0.6, d: Math.random() < 0.5 ? -1 : 1 });

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!raf) draw(performance.now() / 1000);
  }

  function bean(x, y, s, a, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = alpha;
    var g = ctx.createLinearGradient(-s, -s * 0.6, s, s * 0.6);
    g.addColorStop(0, '#7a4a2a'); g.addColorStop(1, '#3b2012');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.62, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,5,0.85)'; ctx.lineWidth = Math.max(1, s * 0.12); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.85, 0); ctx.bezierCurveTo(-s * 0.3, -s * 0.35, s * 0.3, s * 0.35, s * 0.85, 0); ctx.stroke();
    ctx.restore();
  }

  function draw(t) {
    var cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.27, Rc = R * 0.76, k;
    var ux = cx + px * 14, uy = cy + py * 10, g;

    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
    g.addColorStop(0, '#2a170d'); g.addColorStop(0.55, '#120a06'); g.addColorStop(1, '#080504');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    beans.forEach(function (b) {
      var y = ((b.y - t * b.vy) % 1 + 1) % 1;
      bean(b.x * w + px * 40 * b.z, y * h + py * 26 * b.z, b.s * b.z + 3, b.a + t * b.va, 0.2 + 0.5 * b.z);
    });

    /* блюдце и тень */
    var sx = cx + px * 8, sy = cy + py * 6 + R * 0.06;
    g = ctx.createRadialGradient(sx, sy, R * 0.9, sx, sy, R * 1.6);
    g.addColorStop(0, '#3a2a20'); g.addColorStop(0.55, '#241811'); g.addColorStop(1, '#140d09');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R * 1.55, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,200,0.10)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, sy, R * 1.25, 0, TAU); ctx.strokeStyle = 'rgba(255,230,200,0.06)'; ctx.stroke();
    g = ctx.createRadialGradient(ux + R * 0.1, uy + R * 0.14, R * 0.8, ux + R * 0.1, uy + R * 0.14, R * 1.25);
    g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ux + R * 0.1, uy + R * 0.14, R * 1.25, 0, TAU); ctx.fill();

    /* ручка */
    ctx.save(); ctx.translate(ux, uy); ctx.rotate(-0.55);
    ctx.strokeStyle = '#d9c7ad'; ctx.lineWidth = R * 0.14;
    ctx.beginPath(); ctx.ellipse(R * 1.08, 0, R * 0.3, R * 0.2, 0, 0, TAU); ctx.stroke();
    ctx.restore();

    /* чашка */
    g = ctx.createLinearGradient(ux - R, uy - R, ux + R, uy + R);
    g.addColorStop(0, '#f6ecdd'); g.addColorStop(0.55, '#cdb79b'); g.addColorStop(1, '#9d8566');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ux, uy, R, 0, TAU); ctx.fill();
    g = ctx.createRadialGradient(ux, uy, R * 0.6, ux, uy, R * 0.88);
    g.addColorStop(0, '#7d634a'); g.addColorStop(1, '#eadcc4');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ux, uy, R * 0.88, 0, TAU); ctx.fill();

    /* кофе: пенка с вращающимся завихрением */
    ctx.save(); ctx.beginPath(); ctx.arc(ux, uy, Rc, 0, TAU); ctx.clip();
    g = ctx.createRadialGradient(ux, uy, 0, ux, uy, Rc);
    g.addColorStop(0, '#6a3d24'); g.addColorStop(0.6, '#4a2916'); g.addColorStop(1, '#2a1409');
    ctx.fillStyle = g; ctx.fillRect(ux - Rc, uy - Rc, Rc * 2, Rc * 2);
    ctx.lineCap = 'round';
    for (k = 0; k < 6; k++) {
      var wide = k < 3;
      ctx.strokeStyle = wide ? 'rgba(214,158,98,0.20)' : 'rgba(255,214,160,0.10)';
      ctx.lineWidth = Rc * (wide ? 0.09 : 0.04);
      ctx.beginPath();
      for (var u = 0; u <= 1.001; u += 0.04) {
        var a = (wide ? t * 0.35 : -t * 0.22) + k * TAU / 3 + u * 3.2, r = Rc * u * 0.98;
        if (u === 0) ctx.moveTo(ux + Math.cos(a) * r, uy + Math.sin(a) * r); else ctx.lineTo(ux + Math.cos(a) * r, uy + Math.sin(a) * r);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(230,170,110,0.35)'; ctx.lineWidth = Rc * 0.05;
    ctx.beginPath(); ctx.arc(ux, uy, Rc * 0.93, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,225,180,0.35)';
    for (k = 0; k < 16; k++) {
      var ba = k * TAU / 16 + t * 0.05, br = Rc * (0.8 + 0.12 * Math.sin(k * 7));
      ctx.beginPath(); ctx.arc(ux + Math.cos(ba) * br, uy + Math.sin(ba) * br, 1.5 + (k % 3), 0, TAU); ctx.fill();
    }
    g = ctx.createRadialGradient(ux - Rc * 0.35, uy - Rc * 0.4, 0, ux - Rc * 0.35, uy - Rc * 0.4, Rc * 0.55);
    g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(ux - Rc, uy - Rc, Rc * 2, Rc * 2);
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ux, uy, R, 0, TAU); ctx.stroke();

    /* пар: поднимается к зрителю, увеличиваясь и растворяясь */
    puffs.forEach(function (p) {
      var life = (t * 0.1 * p.s + p.t) % 1, ang = p.a + life * 1.6 * p.d, rr = Rc * p.r * (0.3 + life * 1.1);
      var x = ux + Math.cos(ang) * rr, y = uy + Math.sin(ang) * rr - life * R * 0.15, rad = R * (0.12 + life * 0.55);
      var al = Math.sin(Math.PI * life) * 0.1;
      var sg = ctx.createRadialGradient(x, y, 0, x, y, rad);
      sg.addColorStop(0, 'rgba(255,244,230,' + al + ')'); sg.addColorStop(1, 'rgba(255,244,230,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    });
  }

  function frame(now) { raf = requestAnimationFrame(frame); px += (mx - px) * 0.05; py += (my - py) * 0.05; draw(now / 1000); }
  function start() { if (!raf && !reduce) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  window.addEventListener('pointermove', function (e) { mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else stop(); }).observe(canvas);
  else start();
  resize(); start();
})();
