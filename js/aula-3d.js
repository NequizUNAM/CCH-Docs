/* =====================================================================
   aula-3d.js · Vista 3D opcional para las gráficas del Aula Digital
   ---------------------------------------------------------------------
   Uso en una página:
     <script src="../js/aula-3d.js" data-3d="svg.ch"></script>
   data-3d = selector CSS de las gráficas SVG que pueden verse en 3D.

   Páginas que son 3D por naturaleza (por ejemplo un modelo 3D que es el
   contenido mismo) pueden cargar Three.js desde el inicio:
     <script src="../js/aula-3d.js" data-3d-precarga></script>
     Aula3D.three().then(function (THREE) { ... });   // THREE.OrbitControls incluido
   Sin data-3d ni data-3d-precarga el script no hace nada.

   · Por defecto todo se ve en 2D. El botón «2D | 3D» (abajo a la
     izquierda) cambia de vista. La elección dura mientras la pestaña
     esté abierta (sessionStorage); al abrir el sitio de nuevo arranca
     en 2D.
   · Three.js (libs/three-0.188.0) se descarga SOLO al pasar a 3D, así
     que en 2D la página no carga nada extra.
   · Cada gráfica 3D se construye a partir del SVG original (barras,
     áreas, curvas, puntos y textos) y se reconstruye sola cuando la
     página redibuja ese SVG. Al volver a 2D se muestra el SVG tal cual.
   Autor: Pedro Nequiz · 2026
   ===================================================================== */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me) return;
  var SEL = me.getAttribute('data-3d');
  var PRE = me.hasAttribute('data-3d-precarga');
  var LIB = new URL('../libs/three-0.188.0/three-aula.module.min.js', me.src).href;
  var libP = null;
  function three() { if (!libP) libP = import(LIB); return libP; }
  if (PRE) {
    window.Aula3D = window.Aula3D || {};
    window.Aula3D.three = three;
    three().catch(function (e) { console.warn('[aula-3d] No se pudo cargar Three.js', e); });
  }
  if (!SEL) return;
  var KEY = 'aula-3d';
  var MIN_H = 110;              // gráficas más bajitas se quedan en 2D
  var SKIP = 'defs,clipPath,mask,marker,pattern,symbol,title,desc,foreignObject';

  function ss(get, val) {
    try { return get ? sessionStorage.getItem(KEY) : sessionStorage.setItem(KEY, val); } catch (e) { return null; }
  }
  var reduced = false;
  try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------------- estilos y botón ---------------- */
  var css = document.createElement('style');
  css.textContent =
    '.a3d-tg{position:fixed;left:12px;bottom:58px;z-index:1031;display:flex;align-items:center;gap:2px;padding:3px;border-radius:999px;background:#fff;border:1px solid #e2e8f0;box-shadow:0 10px 25px rgba(15,23,42,.12);font:700 .8rem/1 "Segoe UI",Roboto,Arial,sans-serif}' +
    '.a3d-tg .a3d-ic{color:#e8590c;padding:0 6px 0 7px;font-size:1rem}' +
    '.a3d-tg button{border:0;background:transparent;color:#334155;border-radius:999px;padding:.42rem .7rem;font:inherit;cursor:pointer;min-width:40px}' +
    '.a3d-tg button[aria-pressed="true"]{background:linear-gradient(90deg,#0f172a,#1e293b);color:#fff}' +
    '.a3d-tg button:focus-visible,.a3d-bar button:focus-visible{outline:3px solid #e8590c;outline-offset:2px}' +
    '.a3d-tg .a3d-ld{display:none;width:14px;height:14px;margin:0 6px;border:2px solid #fbd49c;border-top-color:#e8590c;border-radius:50%;animation:a3dspin .8s linear infinite}' +
    '.a3d-tg.loading .a3d-ld{display:inline-block}' +
    '@keyframes a3dspin{to{transform:rotate(360deg)}}' +
    '.a3d-src{position:absolute!important;left:-100000px!important;top:0!important;pointer-events:none!important}' +
    '.a3d-box{position:relative;width:100%;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;box-shadow:0 4px 10px rgba(15,23,42,.06)}' +
    '.a3d-box canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}' +
    '.a3d-box canvas:active{cursor:grabbing}' +
    '.a3d-bar{position:absolute;top:6px;right:6px;display:flex;gap:4px}' +
    '.a3d-bar button{width:30px;height:30px;border-radius:999px;border:1px solid #e2e8f0;background:rgba(255,255,255,.92);color:#1e293b;font:700 15px/1 "Segoe UI",Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 4px 10px rgba(15,23,42,.06)}' +
    '.a3d-bar button:hover{background:#fff4e0}' +
    '.a3d-tip{position:absolute;left:8px;bottom:6px;font:600 11px/1.2 "Segoe UI",Roboto,Arial,sans-serif;color:#64748b;background:rgba(255,255,255,.85);padding:2px 7px;border-radius:999px;pointer-events:none}' +
    '@media print{.a3d-tg,.a3d-box{display:none!important}.a3d-src{position:static!important;left:auto!important}}';
  document.head.appendChild(css);

  var tg = document.createElement('div');
  tg.className = 'a3d-tg';
  tg.setAttribute('role', 'group');
  tg.setAttribute('aria-label', 'Vista de las gráficas');
  tg.innerHTML = '<i class="bi bi-box a3d-ic" aria-hidden="true"></i>' +
    '<button type="button" data-v="2d" aria-pressed="true" title="Ver las gráficas en 2D">2D</button>' +
    '<button type="button" data-v="3d" aria-pressed="false" title="Ver las gráficas en 3D (se pueden girar)">3D</button>' +
    '<span class="a3d-ld" aria-hidden="true"></span>';
  function mountToggle() { document.body.appendChild(tg); }
  if (document.body) mountToggle(); else document.addEventListener('DOMContentLoaded', mountToggle);
  tg.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    setMode(b.getAttribute('data-v') === '3d');
  });
  function paintToggle() {
    tg.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === '3d') === on));
    });
  }

  /* ---------------- estado ---------------- */
  var on = false, T = null, loading = null, renderer = null;
  var figs = [];                 // {svg, box, canvas, ctx, scene, cam, ctl, ...}
  var mo = null, io = null, scanTimer = 0;
  var saved = new WeakMap();     // contenedor → último ángulo de vista (se conserva al redibujar)

  function setMode(want) {
    if (want === on) return;
    on = want; ss(false, on ? '1' : '0'); paintToggle();
    if (on) enable(); else disable();
  }

  function loadThree() {
    if (T) return Promise.resolve(T);
    if (!loading) {
      tg.classList.add('loading');
      loading = three().then(function (m) { T = m; tg.classList.remove('loading'); return m; },
        function (err) {
          tg.classList.remove('loading'); loading = null; libP = null;
          on = false; ss(false, '0'); paintToggle();
          console.warn('[aula-3d] No se pudo cargar Three.js', err);
          throw err;
        });
    }
    return loading;
  }

  function enable() {
    loadThree().then(function () {
      if (!on) return;
      if (!renderer) {
        try {
          renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
        } catch (e) {
          console.warn('[aula-3d] WebGL no disponible', e);
          on = false; ss(false, '0'); paintToggle(); return;
        }
        renderer.setClearColor(0xffffff, 1);
      }
      io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          var f = figByBox(en.target); if (!f) return;
          f.visible = en.isIntersecting; if (f.visible) req(f);
        });
      }, { rootMargin: '200px 0px' });
      mo = new MutationObserver(onMut);
      mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      window.addEventListener('resize', onResize);
      scan();
    }).catch(function () {});
  }

  function disable() {
    if (mo) { mo.disconnect(); mo = null; }
    if (io) { io.disconnect(); io = null; }
    window.removeEventListener('resize', onResize);
    clearTimeout(scanTimer);
    figs.slice().forEach(dropFig);
    figs = [];
  }

  function figByBox(box) { for (var i = 0; i < figs.length; i++) if (figs[i].box === box) return figs[i]; return null; }
  function figBySvg(svg) { for (var i = 0; i < figs.length; i++) if (figs[i].svg === svg) return figs[i]; return null; }

  /* ---------------- detección de cambios ---------------- */
  function onMut(list) {
    var dirty = [], rescan = false;
    for (var i = 0; i < list.length; i++) {
      var m = list[i], t = m.target;
      if (t.nodeType !== 1) t = t.parentElement;
      if (!t || (t.closest && t.closest('.a3d-box,.a3d-tg'))) continue;
      if (m.type === 'childList') {
        var mine = true;
        m.addedNodes.forEach(function (n) { if (!(n.nodeType === 1 && n.classList.contains('a3d-box'))) mine = false; });
        m.removedNodes.forEach(function (n) { if (!(n.nodeType === 1 && n.classList.contains('a3d-box'))) mine = false; });
        if (mine && (m.addedNodes.length || m.removedNodes.length)) continue;
      }
      var svg = t.closest ? (t.tagName.toLowerCase() === 'svg' ? t : t.closest('svg')) : null;
      var f = svg && figBySvg(svg);
      if (f) {
        if (m.type === 'attributes' && t === svg && (m.attributeName === 'class' || m.attributeName === 'style')) continue;
        if (dirty.indexOf(f) < 0) dirty.push(f);
      } else rescan = true;
    }
    dirty.forEach(function (f) {
      clearTimeout(f.tm);
      f.tm = setTimeout(function () { if (f.svg.isConnected) build(f, false); }, 140);
    });
    if (rescan) { clearTimeout(scanTimer); scanTimer = setTimeout(scan, 160); }
  }

  function onResize() {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(function () { figs.forEach(function (f) { size(f); req(f); }); scan(); }, 200);
  }

  function scan() {
    if (!on) return;
    // quitar gráficas cuyo SVG ya no existe
    figs.slice().forEach(function (f) { if (!f.svg.isConnected) dropFig(f); });
    var list;
    try { list = document.querySelectorAll(SEL); } catch (e) { return; }
    list.forEach(function (svg) {
      if (svg.tagName.toLowerCase() !== 'svg' || figBySvg(svg)) return;
      if (svg.closest('.a3d-box')) return;
      var r = svg.getBoundingClientRect();
      if (r.height < MIN_H || r.width < 160) return;   // oculta o muy pequeña
      addFig(svg, r);
    });
  }

  /* ---------------- una gráfica 3D ---------------- */
  function addFig(svg, r) {
    var vb = viewBox(svg);
    if (!vb) return;
    var box = document.createElement('div');
    box.className = 'a3d-box';
    box.innerHTML = '<canvas role="img"></canvas>' +
      '<div class="a3d-bar"><button type="button" data-a="in" aria-label="Acercar" title="Acercar">+</button>' +
      '<button type="button" data-a="out" aria-label="Alejar" title="Alejar">−</button>' +
      '<button type="button" data-a="reset" aria-label="Restablecer la vista" title="Restablecer la vista">⟲</button></div>' +
      '<div class="a3d-tip">Arrastra para girar · 2D para editar</div>';
    var f = {
      svg: svg, host: svg.parentNode, box: box, canvas: box.querySelector('canvas'), vb: vb,
      ratio: Math.max(.3, Math.min(1.2, r.height / Math.max(1, r.width))),
      maxW: r.width, visible: true, first: true, grow: 1, objs: []
    };
    f.ctx = f.canvas.getContext('2d');
    var lbl = svg.getAttribute('aria-label') || (svg.querySelector('title') || {}).textContent || 'Gráfica';
    f.canvas.setAttribute('aria-label', 'Vista 3D: ' + lbl);
    svg.parentNode.insertBefore(box, svg.nextSibling);
    svg.classList.add('a3d-src');
    figs.push(f);

    f.scene = new T.Scene();
    f.scene.add(new T.AmbientLight(0xffffff, 1.9));
    var dl = new T.DirectionalLight(0xffffff, 1.6); dl.position.set(.35, .8, 1); f.scene.add(dl);
    var dl2 = new T.DirectionalLight(0xffffff, .5); dl2.position.set(-.6, -.2, .4); f.scene.add(dl2);
    f.root = new T.Group(); f.scene.add(f.root);
    f.cam = new T.PerspectiveCamera(30, 1, 1, 100000);
    f.ctl = new T.OrbitControls(f.cam, f.canvas);
    f.ctl.enableDamping = false;
    f.ctl.minAzimuthAngle = -Math.PI * .32; f.ctl.maxAzimuthAngle = Math.PI * .32;
    f.ctl.minPolarAngle = Math.PI * .18; f.ctl.maxPolarAngle = Math.PI * .62;
    f.ctl.addEventListener('change', function () { req(f); });
    f.canvas.style.touchAction = 'pan-y';   // en el celular, deslizar vertical sigue haciendo scroll
    box.querySelector('.a3d-bar').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'reset') { saved.delete(f.host); view(f, true); }
      else {
        var k = a === 'in' ? .8 : 1.25, off = f.cam.position.clone().sub(f.ctl.target);
        var d = Math.max(f.dist * .35, Math.min(f.dist * 2.6, off.length() * k));
        f.cam.position.copy(f.ctl.target).add(off.setLength(d)); f.ctl.update();
      }
      req(f);
    });
    size(f);
    build(f, true);
    if (io) io.observe(box);
  }

  function dropFig(f) {
    clearTimeout(f.tm);
    if (f.ctl && f.dist && f.host) saved.set(f.host, { az: f.ctl.getAzimuthalAngle(), po: f.ctl.getPolarAngle(), k: f.cam.position.distanceTo(f.ctl.target) / f.dist });
    if (io) io.unobserve(f.box);
    clearRoot(f);
    if (f.ctl) f.ctl.dispose();
    if (f.box.parentNode) f.box.parentNode.removeChild(f.box);
    f.svg.classList.remove('a3d-src');
    var i = figs.indexOf(f); if (i >= 0) figs.splice(i, 1);
  }

  function size(f) {
    var w = f.box.clientWidth || f.maxW;
    var h = Math.round(Math.max(240, Math.min(560, w * f.ratio)));
    f.box.style.height = h + 'px';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    f.w = w; f.h = h;
    f.canvas.width = Math.round(w * dpr); f.canvas.height = Math.round(h * dpr);
    f.cam.aspect = w / h; f.cam.updateProjectionMatrix();
  }

  function view(f, fresh) {
    var vb = f.vb, c = new T.Vector3(vb.x + vb.w / 2, -(vb.y + vb.h / 2), f.D / 2);
    var az = -0.36, el = 0.22, sv = !fresh && saved.get(f.host);
    var dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    // distancia mínima para que las 8 esquinas de la gráfica quepan en la vista
    var pts = [], v = new T.Vector3(), cam = f.cam;
    [vb.x, vb.x + vb.w].forEach(function (x) { [vb.y, vb.y + vb.h].forEach(function (y) { [0, f.D * 1.3].forEach(function (z) { pts.push(new T.Vector3(x, -y, z)); }); }); });
    var lo = 1e-3, hi = Math.max(vb.w, vb.h) * 20;
    for (var k = 0; k < 32; k++) {
      var mid = (lo + hi) / 2, ok = true;
      cam.position.copy(c).addScaledVector(dir, mid); cam.near = mid / 50; cam.far = mid * 10;
      cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      for (var q = 0; q < pts.length && ok; q++) {
        v.copy(pts[q]).project(cam);
        if (Math.abs(v.x) > .94 || Math.abs(v.y) > .9 || v.z > 1) ok = false;
      }
      if (ok) hi = mid; else lo = mid;
    }
    f.dist = hi;
    if (sv) {
      dir.set(Math.sin(sv.po) * Math.sin(sv.az), Math.cos(sv.po), Math.sin(sv.po) * Math.cos(sv.az));
      hi *= Math.max(.35, Math.min(2.6, sv.k || 1));
    }
    cam.position.copy(c).addScaledVector(dir, hi);
    cam.near = hi / 50; cam.far = hi * 10; cam.updateProjectionMatrix();
    f.ctl.target.copy(c); f.ctl.update();
  }

  /* ---------------- dibujo bajo demanda ---------------- */
  var queue = [], raf = 0;
  function req(f) {
    if (queue.indexOf(f) < 0) queue.push(f);
    if (!raf) raf = requestAnimationFrame(flush);
  }
  function flush() {
    raf = 0;
    var q = queue; queue = [];
    q.forEach(function (f) {
      if (!f.visible || !f.box.isConnected || !renderer) return;
      var cw = f.canvas.width, ch = f.canvas.height;
      renderer.setPixelRatio(1);
      renderer.setSize(cw, ch, false);
      renderer.render(f.scene, f.cam);
      f.ctx.clearRect(0, 0, cw, ch);
      f.ctx.drawImage(renderer.domElement, 0, 0);
    });
  }

  /* ---------------- SVG → 3D ---------------- */
  function viewBox(svg) {
    var v = svg.viewBox && svg.viewBox.baseVal;
    if (v && v.width > 0 && v.height > 0) return { x: v.x, y: v.y, w: v.width, h: v.height };
    try { var b = svg.getBBox(); if (b.width > 0 && b.height > 0) return { x: b.x, y: b.y, w: b.width, h: b.height }; } catch (e) {}
    return null;
  }

  function clearRoot(f) {
    if (!f.root) return;
    f.root.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    f.root.clear();
  }

  function parseColor(c) {
    if (!c || c === 'none' || c === 'transparent') return null;
    var m = c.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?/);
    if (m) {
      var a = m[4] === undefined ? 1 : (m[4].indexOf('%') > 0 ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
      if (a === 0) return null;
      return { r: +m[1], g: +m[2], b: +m[3], a: a };
    }
    return null;
  }
  function gradColor(svg, val) {      // url(#id) → primer color del degradado
    var m = val && val.match(/url\(\s*["']?#([^"')]+)/);
    if (!m) return null;
    var g = svg.querySelector('#' + (window.CSS && CSS.escape ? CSS.escape(m[1]) : m[1]));
    var st = g && g.querySelector('stop');
    if (!st) return null;
    var c = parseColor(getComputedStyle(st).stopColor);
    if (c) c.a *= parseFloat(getComputedStyle(st).stopOpacity || 1);
    return c;
  }
  function lum(c) { return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255; }
  function hex(c) { return (c.r << 16) | (c.g << 8) | c.b; }

  function effOpacity(el, svg) {
    var o = 1;
    for (var n = el; n && n !== svg.parentNode; n = n.parentElement) {
      var cs = getComputedStyle(n);
      if (cs.display === 'none') return 0;
      o *= parseFloat(cs.opacity || 1);
    }
    return o;
  }

  function pointsOf(el, tag) {
    var p = [], i, n;
    if (tag === 'rect') {
      var x = +el.x.baseVal.value, y = +el.y.baseVal.value, w = +el.width.baseVal.value, h = +el.height.baseVal.value;
      if (!(w > 0 && h > 0)) return null;
      return [[[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]], true];
    }
    if (tag === 'circle' || tag === 'ellipse') {
      var cx = el.cx.baseVal.value, cy = el.cy.baseVal.value;
      var rx = tag === 'circle' ? el.r.baseVal.value : el.rx.baseVal.value;
      var ry = tag === 'circle' ? rx : el.ry.baseVal.value;
      if (!(rx > 0 && ry > 0)) return null;
      for (i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
      return [[p], true];
    }
    if (tag === 'line') {
      return [[[[el.x1.baseVal.value, el.y1.baseVal.value], [el.x2.baseVal.value, el.y2.baseVal.value]]], false];
    }
    if (tag === 'polyline' || tag === 'polygon') {
      var pts = el.points;
      for (i = 0; i < pts.numberOfItems; i++) { var q = pts.getItem(i); p.push([q.x, q.y]); }
      return p.length > 1 ? [[p], tag === 'polygon'] : null;
    }
    if (tag === 'path') {
      var d = el.getAttribute('d') || '';
      var closed = /z\s*$/i.test(d.trim());
      var L = 0; try { L = el.getTotalLength(); } catch (e) { return null; }
      if (!(L > 0)) return null;
      // subtrayectos: partir la d en cada M para no unir trazos separados
      var subs = d.match(/[Mm][^Mm]*/g) || [d];
      if (subs.length > 1 && /^M/.test(d.trim()) && !/m/.test(d)) {
        var out = [];
        subs.forEach(function (sd) {
          var tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          tmp.setAttribute('d', sd);
          var r = samplePath(tmp, sd);
          if (r && r.length > 1) out.push(r);
        });
        return out.length ? [out, closed] : null;
      }
      var one = samplePath(el, d);
      return one ? [[one], closed] : null;
    }
    return null;
  }
  function samplePath(el, d) {
    var L; try { L = el.getTotalLength(); } catch (e) { return null; }
    if (!(L > 0)) return null;
    var curved = /[CcSsQqTtAa]/.test(d);
    var n = curved ? Math.max(12, Math.min(360, Math.round(L / 2.5))) : Math.max(2, Math.min(360, Math.round(L / 4)));
    var p = [];
    for (var i = 0; i <= n; i++) { var q = el.getPointAtLength(L * i / n); p.push([q.x, q.y]); }
    return p;
  }

  function tx(M, x, y) { return [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]; }
  function area(p) { var s = 0; for (var i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return s / 2; }

  function matFor(c, op) {
    var m = new T.MeshLambertMaterial({ color: hex(c), side: T.DoubleSide });
    var o = c.a * op;
    if (o < .99) { m.transparent = true; m.opacity = Math.max(.08, o); m.depthWrite = false; }
    return m;
  }

  // listón (trazo) entre z0 y z1; si z0 === z1 queda plano
  function ribbon(pts, w, z0, z1) {
    var pos = [], hw = w / 2;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      if (l < 1e-6) continue;
      var nx = -dy / l * hw, ny = dx / l * hw;
      var A = [a[0] + nx, a[1] + ny], B = [b[0] + nx, b[1] + ny], C = [b[0] - nx, b[1] - ny], D = [a[0] - nx, a[1] - ny];
      quad(pos, A, B, C, D, z1);
      if (z1 !== z0) {
        quad(pos, A, B, C, D, z0);
        side(pos, A, B, z0, z1); side(pos, D, C, z0, z1);
      }
    }
    if (!pos.length) return null;
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }
  function quad(pos, A, B, C, D, z) {
    pos.push(A[0], -A[1], z, B[0], -B[1], z, C[0], -C[1], z, A[0], -A[1], z, C[0], -C[1], z, D[0], -D[1], z);
  }
  function side(pos, A, B, z0, z1) {
    pos.push(A[0], -A[1], z0, B[0], -B[1], z0, B[0], -B[1], z1, A[0], -A[1], z0, B[0], -B[1], z1, A[0], -A[1], z1);
  }

  function textMesh(el, M, sc, z) {
    var s = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!s) return null;
    var bb; try { bb = el.getBBox(); } catch (e) { return null; }
    if (!(bb.width > 0 && bb.height > 0)) return null;
    var cs = getComputedStyle(el);
    var col = parseColor(cs.fill) || gradColor(el.ownerSVGElement, cs.fill) || { r: 30, g: 41, b: 59, a: 1 };
    var fs = parseFloat(cs.fontSize) || 12;
    var k = Math.max(3, Math.min(8, 96 / fs));                 // resolución de la textura
    var cw = Math.ceil(bb.width * k) + 4, chh = Math.ceil(bb.height * k) + 4;
    if (cw > 2048) { k *= 2048 / cw; cw = 2048; chh = Math.ceil(bb.height * k) + 4; }
    var cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
    var g = cv.getContext('2d');
    g.font = (cs.fontStyle || '') + ' ' + (cs.fontWeight || '400') + ' ' + (fs * k) + 'px ' + (cs.fontFamily || 'sans-serif');
    g.fillStyle = 'rgb(' + col.r + ',' + col.g + ',' + col.b + ')';
    g.textBaseline = 'middle'; g.textAlign = 'center';
    var tw = g.measureText(s).width;
    if (tw > cw - 4) g.font = g.font.replace(/[\d.]+px/, (fs * k * (cw - 4) / tw) + 'px');
    g.fillText(s, cw / 2, chh / 2 + fs * k * .05);
    var tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: col.a });
    var c = tx(M, bb.x + bb.width / 2, bb.y + bb.height / 2);
    if (!isFinite(c[0]) || !isFinite(c[1]) || !(sc > 0)) { tex.dispose(); mat.dispose(); return null; }
    var mesh = new T.Mesh(new T.PlaneGeometry(bb.width * sc + 4 / k, bb.height * sc + 4 / k), mat);
    mesh.position.set(c[0], -c[1], z);
    mesh.rotation.z = -Math.atan2(M.b, M.a);
    mesh.renderOrder = 10;
    return mesh;
  }

  function build(f, first) {
    if (!f.svg.isConnected) return;
    var svg = f.svg;
    // las animaciones de entrada del SVG (barras que crecen, etc.) se terminan
    // de golpe para leer la figura ya completa; el SVG está oculto en 3D
    try {
      (svg.getAnimations ? svg.getAnimations({ subtree: true }) : []).forEach(function (a) {
        var t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
        if (t && isFinite(t.endTime) && a.playState !== 'finished') a.finish();
      });
    } catch (e) {}
    var vb = viewBox(svg) || f.vb;
    var sizeChanged = !f.vb || vb.w !== f.vb.w || vb.h !== f.vb.h || vb.x !== f.vb.x || vb.y !== f.vb.y;
    f.vb = vb;
    var S = Math.max(vb.w, vb.h), vbA = vb.w * vb.h;
    var D = f.D = Math.max(10, Math.min(34, S * .045));
    var eps = D * .004, nOrd = 0;
    clearRoot(f);
    var root = f.root;
    var sCTM = svg.getScreenCTM();
    if (!sCTM) return;
    var inv = sCTM.inverse();
    // fondo: un panel blanco detrás de toda la gráfica
    var back = new T.Mesh(new T.PlaneGeometry(vb.w, vb.h), new T.MeshLambertMaterial({ color: 0xf8fafc, side: T.DoubleSide }));
    back.position.set(vb.x + vb.w / 2, -(vb.y + vb.h / 2), -1.5);
    root.add(back);

    var els = svg.querySelectorAll('rect,circle,ellipse,line,polyline,polygon,path,text');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = el.tagName.toLowerCase();
      if (el.closest(SKIP)) continue;
      if (tag !== 'text' && el.closest('text')) continue;
      var op = effOpacity(el, svg);
      if (op < .03) continue;
      var cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      var eM = el.getScreenCTM(); if (!eM) continue;
      var M = inv.multiply(eM);
      var sc = Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)) || 1;
      if (tag === 'text') {
        var tm = textMesh(el, M, sc, D + Math.max(1.5, D * .12));
        if (tm) { tm.material.opacity *= op; root.add(tm); }
        continue;
      }
      var geo = pointsOf(el, tag);
      if (!geo) continue;
      var rings = geo[0].map(function (r) {
        return r.map(function (p) { return tx(M, p[0], p[1]); }).filter(function (p) { return isFinite(p[0]) && isFinite(p[1]); });
      });
      var fill = parseColor(cs.fill) || gradColor(svg, cs.fill);
      if (fill) fill.a *= parseFloat(cs.fillOpacity || 1);
      var stroke = parseColor(cs.stroke) || gradColor(svg, cs.stroke);
      var sw = (parseFloat(cs.strokeWidth) || 0) * sc;
      if (stroke) stroke.a *= parseFloat(cs.strokeOpacity || 1);
      if (!(sw > 0)) stroke = null;
      var canFill = tag !== 'line' && fill && (geo[1] || tag === 'path' || tag === 'polyline');
      nOrd++;
      var zf = nOrd * eps, top = zf;

      if (canFill) {
        rings.forEach(function (r) {
          if (r.length < 3) return;
          var A = Math.abs(area(r));
          if (A < .5) return;
          var flat = A > vbA * .45 || (lum(fill) > .965 && fill.a > .9);   // fondos y recuadros blancos
          var tiny = tag === 'circle' && A < (S * .025) * (S * .025);
          var mesh;
          if (tiny) {                                                       // puntos → esferitas
            var cx = 0, cy = 0; r.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= r.length; cy /= r.length;
            var rad = Math.sqrt(A / Math.PI);
            mesh = new T.Mesh(new T.SphereGeometry(rad * 1.15, 18, 12), matFor(fill, op));
            mesh.position.set(cx, -cy, D * .55);
            top = Math.max(top, D * .55 + rad);
          } else {
            var sh = new T.Shape(r.map(function (p) { return new T.Vector2(p[0], -p[1]); }));
            var dep = flat ? .4 : D;
            var g = new T.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: false, curveSegments: 1 });
            mesh = new T.Mesh(g, matFor(fill, op));
            mesh.position.z = flat ? -1 + zf * .1 : zf;
            mesh.userData.grow = !flat;
            top = flat ? zf : zf + dep;
          }
          root.add(mesh);
        });
      }
      if (stroke) {
        var strong = sw >= 1.4 && lum(stroke) < .82 && stroke.a * op > .45;
        rings.forEach(function (r) {
          var pts = (geo[1] && r.length > 2) ? r.concat([r[0]]) : r;
          var g, z0, z1;
          if (canFill) { z0 = z1 = top + eps * 2; }                         // contorno sobre la cara de enfrente
          else if (strong) { z0 = zf; z1 = zf + D; }                        // curva o línea marcada → pared
          else { z0 = z1 = -.4 + zf * .1; }                                 // rejilla y ejes → sobre el fondo
          g = ribbon(pts, Math.max(sw, .6), z0, z1);
          if (!g) return;
          var m = new T.Mesh(g, matFor(stroke, op));
          m.userData.grow = z0 !== z1;
          root.add(m);
        });
      }
    }

    if (first || sizeChanged) view(f);
    if (first && f.first && !reduced) {
      f.first = false;
      var t0 = performance.now();
      var step = function (t) {
        var k = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - k, 3);
        f.root.children.forEach(function (o) { if (o.userData.grow) o.scale.z = Math.max(.02, e); });
        req(f);
        if (k < 1 && on && f.box.isConnected) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    } else req(f);
  }

  /* ---------------- arranque ---------------- */
  function start() { if (ss(true) === '1') setMode(true); }
  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });

  window.Aula3D = { set: setMode, three: three, get on() { return on; } };
})();
