/* =====================================================================
   js/3d/docencia-3d.js · Modelos de «Ejemplos docencia» (Extras/prompts_3d.html)
   ---------------------------------------------------------------------
   Agrega al catálogo de estudio-prompts.js los elementos sencillos de
   CCH-Programas. Se descarga junto con Three.js, solo al abrir un ejemplo.
   Cada modelo recibe (K, q) y devuelve { g, anim(t, dt) }, igual que OBJ.
   anim(0) deja la pieza completa: la vista sin animación nunca queda a medias.
   Autor: Pedro Nequiz · 2026
   ===================================================================== */
const PI = Math.PI, TAU = PI * 2;
/** Letrero plano que mira hacia la cámara inicial (+Z). */
const rot = (K, t, w, h, o = {}) => { const m = new K.T.MeshBasicMaterial({ map: K.texto(t, { color: o.color || '#0f172a', w: o.pw || 256, h: o.ph || 96, fondo: o.fondo }), transparent: !o.fondo, depthWrite: !!o.fondo }), p = K.plano(w, h, m); p.receiveShadow = false; return p; };
const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };
/** Dos versiones de una pieza (encendida y apagada) para cambiar de estado sin crear materiales en cada cuadro. */
const doble = (K, a, b) => { const g = K.grupo(a, b); g.userData.pon = v => { a.visible = !!v; b.visible = !v; }; g.userData.pon(0); return g; };
const extruye = (K, forma, d, m) => { const e = new K.T.ExtrudeGeometry(forma, { depth: d, bevelEnabled: false, curveSegments: 32 }); e.translate(0, 0, -d / 2); return K.malla(e, m); };

export const DOCENCIA = {
  e_dado: (K, q, OBJ) => OBJ.dado(K, q),
  e_histo: (K, q) => {
    const H = [1, 2.2, 3.4, 2.6, 1.4, .6], m = q.m('plastico', q.c, 1), g = K.grupo(q.caja(4.2, .12, 1.2, q.m('plastico', '#e2e8f0'), .04, 0, -.06, 0)), B = H.map((h, i) => { const b = q.caja(.56, h, .56, m, .05, (i - 2.5) * .64, 0, 0); b.geometry.translate(0, h / 2, 0); g.add(b, en(rot(K, String(Math.round(h * 5)), .5, .2), (i - 2.5) * .64, h * 1 + .2, .3)); return b; });
    return { g, anim: t => B.forEach((b, i) => b.scale.y = 1 + .06 * Math.sin(t * 2 + i)) };
  },
  e_caja: (K, q) => {
    const [mi, q1, me, q3, ma, at] = [-2.2, -.9, -.2, 1, 1.9, 2.8], y = .8, ac = q.m('metal', '#64748b'), g = K.grupo(q.caja(6.2, .08, 1, q.m('plastico', '#e2e8f0'), .03, .3, 0, 0));
    g.add(q.caja(q3 - q1, .9, .7, q.m('plastico', q.c, 1), .06, (q1 + q3) / 2, y, 0), q.caja(.08, 1, .76, q.m('plastico', '#e03131'), .02, me, y, 0));
    [[mi, q1], [q3, ma]].forEach(([a, b]) => { const t = K.cil(.05, .05, b - a, ac, (a + b) / 2, y, 0, 16); t.rotation.z = PI / 2; g.add(t, q.caja(.06, .5, .3, ac, .02, a === mi ? a : b, y, 0)); });
    const o = q.esf(.14, q.m('plastico', '#f08c00'), at, y, 0); g.add(o); [['Mín', mi], ['Q1', q1], ['Me', me], ['Q3', q3], ['Máx', ma]].forEach(([t, x]) => g.add(en(rot(K, t, .6, .22), x, .3, .52)));
    return { g, anim: t => o.position.y = y + Math.abs(Math.sin(t * 2.4)) * .25 };
  },
  e_moneda: (K, q) => {
    const m = q.m('metal', q.c, 1), c = K.grupo(K.cil(1, 1, .14, m, 0, 0, 0, q.s * 2)), b = new K.T.Mesh(new K.T.TorusGeometry(.93, .05, 8, q.s * 2), m); c.add(b);
    [['Águila', .08], ['Sol', -.08]].forEach(([t, z]) => { const p = rot(K, t, 1.3, .5, { color: '#5c3d0a' }); p.position.set(0, 0, 0); p.rotation.x = z > 0 ? -PI / 2 : PI / 2; p.position.y = z > 0 ? .072 : -.072; c.add(p); });
    c.rotation.x = PI / 2; const g = K.grupo(c); g.position.y = 1.1;
    return { g, anim: t => { c.rotation.x = PI / 2 + t * 5; g.position.y = 1.1 + Math.abs(Math.sin(t * 1.6)) * .5; } };
  },
  e_galton: (K, q) => {
    const g = K.grupo(q.caja(3.6, 4, .12, q.m('madera', '#d9b48a'), .05, 0, 2, -.1)), P = [];
    for (let f = 0; f < 8; f++) for (let i = 0; i <= f; i++) P.push({ p: [(i - f / 2) * .36, 3.6 - f * .3, .06], r: [PI / 2, 0, 0] });
    g.add(K.copias(new K.T.CylinderGeometry(.035, .035, .2, 10), q.m('metal', '#adb5bd'), P));
    const N = [1, 2, 6, 10, 13, 10, 6, 2, 1], bo = [], bm = q.m('plastico', q.c, 1);
    for (let i = 0; i <= 9; i++) g.add(q.caja(.03, 1.1, .2, q.m('plastico', '#64748b'), .01, (i - 4.5) * .36, .62, .06));
    N.forEach((n, i) => { for (let k = 0; k < n; k++) bo.push([(i - 4) * .36, .14 + k * .085, .06]); });
    g.add(K.copias(new K.T.SphereGeometry(.05, 12, 8), bm, bo)); const c = q.esf(.07, bm, 0, 3.9, .06); g.add(c);
    // La canica baja fila por fila y en cada clavo se va a la izquierda o a la derecha (media fila = 0.18).
    return { g, anim: t => { const v = Math.floor(t / 3.2), f = Math.min(8, t % 3.2 / 3.2 * 10), d = Math.floor(f); let x = 0; for (let k = 0; k < d; k++) x += Math.sin(k * 12.9 + v * 7.7) > 0 ? .18 : -.18; c.position.set(x, 3.9 - f * .33, .06); } };
  },
  e_campana: (K, q) => {
    const f = x => 2.2 * Math.exp(-x * x / 2), s = (a, b) => { const h = new K.T.Shape(); h.moveTo(a * .8, 0); for (let i = 0; i <= 60; i++) { const x = a + (b - a) * i / 60; h.lineTo(x * .8, f(x)); } h.lineTo(b * .8, 0); h.closePath(); return h; };
    const g = K.grupo(extruye(K, s(-3.2, 3.2), .4, q.m('plastico', q.c, 1)), extruye(K, s(-1, 1), .46, q.m('plastico', '#e03131')), q.caja(5.6, .06, .8, q.m('plastico', '#475569'), .02, 0, -.03, 0));
    [['−1σ', -1], ['μ', 0], ['+1σ', 1]].forEach(([t, x]) => g.add(en(rot(K, t, .6, .24), x * .8, -.22, .3)));
    g.add(en(rot(K, '68.27 %', 1.1, .34, { color: '#fff' }), 0, .8, .24));
    return { g };
  },
  c_bits: (K, q) => {
    const g = new K.T.Group(), F = [], on = q.m('luz', q.c), off = q.m('vidrio', '#e2e8f0'), me = q.m('metal', '#adb5bd');
    for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .62, b = doble(K, q.esf(.24, on, x, .7, 0), q.esf(.24, off, x, .7, 0)); g.add(b, q.cil(.13, .16, .3, me, x, .3, 0), en(rot(K, String(2 ** (7 - i)), .5, .2), x, .02, .3)); F.push(b); }
    const pon = n => F.forEach((b, i) => b.userData.pon(n >> (7 - i) & 1)); pon(178);
    return { g: K.grupo(g), anim: t => pon((178 + Math.floor(t * .8)) % 256) };
  },
  c_and: (K, q) => {
    const d = new K.T.Shape(); d.moveTo(-.8, -.7); d.lineTo(0, -.7); d.absarc(0, 0, .7, -PI / 2, PI / 2, false); d.lineTo(-.8, .7); d.closePath();
    const g = K.grupo(extruye(K, d, .4, q.m('plastico', q.c, 1))), cu = q.m('metal', '#b87333'); g.add(en(rot(K, 'AND', .9, .34, { color: '#fff' }), -.25, 0, .21));
    const alambre = (a, b, y) => { const w = K.cil(.035, .035, b - a, cu, (a + b) / 2, y, 0, 10); w.rotation.z = PI / 2; return w; };
    const S = [.35, -.35].map((y, i) => { g.add(alambre(-1.7, -.8, y), en(rot(K, 'AB'[i], .3, .24), -2.1, y, .2)); const s = doble(K, q.caja(.3, .3, .3, q.m('plastico', '#1565C0'), .05, -1.8, y, 0), q.caja(.3, .3, .3, q.m('plastico', '#adb5bd'), .05, -1.8, y, 0)); g.add(s); return s; });
    const led = doble(K, q.esf(.2, q.m('luz', '#2f9e44'), 1.75, 0, 0), q.esf(.2, q.m('vidrio', '#cbd5e1'), 1.75, 0, 0)); g.add(alambre(.7, 1.55, 0), led);
    const pon = k => { const a = k >> 1 & 1, b = k & 1; S[0].userData.pon(a); S[1].userData.pon(b); led.userData.pon(a & b); }; pon(3);
    const r = K.grupo(g); g.position.y = 1; return { g: r, anim: t => pon(Math.floor(t / 1.5) % 4) };
  },
  c_flujo: (K, q) => {
    const S = [['Inicio', '#2f9e44', K.rectR(1.6, .6, .3)], ['Proceso', '#1c7ed6', K.rectR(1.6, .6, .04)], ['¿x > 0?', '#f08c00', (() => { const s = new K.T.Shape(); s.moveTo(0, .45); s.lineTo(.95, 0); s.lineTo(0, -.45); s.lineTo(-.95, 0); s.closePath(); return s; })()], ['Fin', '#2f9e44', K.rectR(1.6, .6, .3)]];
    const g = new K.T.Group(), me = q.m('metal', '#64748b'); S.forEach(([t, c, s], i) => { const y = 3.4 - i * 1.05, o = extruye(K, s, .25, q.m('plastico', c, i === 1)); o.position.y = y; g.add(o, en(rot(K, t, 1.2, .4, { color: '#fff' }), 0, y, .14)); if (i < 3) g.add(K.cil(.03, .03, .45, me, 0, y - .52, 0, 8)); });
    const p = q.esf(.1, q.m('luz', '#ffd43b'), 0, 3.4, .25); g.add(p);
    return { g: K.grupo(g), anim: t => p.position.y = 3.4 - (t * .9 % 3.15) };
  },
  c_kmap: (K, q) => {
    const U = [[1, 0, 0, 0], [1, 1, 1, 1]], g = K.grupo(q.caja(4.2, .1, 2.2, q.m('plastico', '#e2e8f0'), .03, 0, -.05, 0));
    U.forEach((f, r) => f.forEach((v, c) => { const x = (c - 1.5) * .95, z = (r - .5) * .95, h = v ? .32 : .1, o = q.caja(.82, h, .82, q.m('plastico', v ? '#fff3bf' : '#f1f5f9'), .04, x, h / 2, z); g.add(o); if (v) { const l = rot(K, '1', .4, .4); l.rotation.x = -PI / 2; l.position.set(x, h + .01, z); g.add(l); } }));
    const gr = (w, d, x, z, c) => { const m = q.m('vidrio', c); m.opacity = .32; m.color && m.color.set(c); return q.caja(w, .5, d, m, .08, x, .25, z); };
    g.add(gr(3.9, .92, 0, .475, '#2f9e44'), gr(.92, 1.9, -1.425, 0, '#7048e8'));
    ['00', '01', '11', '10'].forEach((t, c) => { const l = rot(K, t, .5, .2); l.rotation.x = -PI / 2; l.position.set((c - 1.5) * .95, .01, -1.2); g.add(l); });
    ['0', '1'].forEach((t, r) => { const l = rot(K, t, .3, .22); l.rotation.x = -PI / 2; l.position.set(-2.2, .01, (r - .5) * .95); g.add(l); });
    return { g };
  },
  c_objeto: (K, q) => {
    const s = K.rectR(1.3, 1.3, .3), h = K.rectR(1.1, 1.1, .22); s.holes.push(h); const g = K.grupo(), mo = extruye(K, s, .3, q.m('metal', '#ced4da'));
    mo.rotation.x = -PI / 2; mo.position.set(-1.7, .9, 0); g.add(mo, en(rot(K, 'Clase', .9, .3), -1.7, 1.35, 0));
    const C = ['#e8590c', '#1c7ed6', '#2f9e44'].map((c, i) => { const o = K.grupo(q.caja(1, .22, 1, q.m('plastico', i ? c : q.c, !i), .2), en(rot(K, 'obj' + (i + 1), .7, .26), 0, .36, 0)); o.position.set(.2 + i * 1.2, .11, 0); g.add(o); return o; });
    return { g, anim: t => C.forEach((o, i) => o.position.y = .11 + Math.max(0, Math.sin(t * 2 - i * .9)) * .25) };
  },
  c_arreglo: (K, q) => {
    const V = [7, 3, 9, 1, 5, 8], g = new K.T.Group(); V.forEach((v, i) => { const x = (i - 2.5) * .72; g.add(q.caja(.64, .5, .64, q.m('plastico', '#f1f5f9'), .05, x, .25, 0), en(rot(K, String(v), .4, .3), x, .25, .33), en(rot(K, '[' + i + ']', .5, .2, { color: '#475569' }), x, -.14, .33)); });
    const f = K.grupo(K.malla(new K.T.ConeGeometry(.14, .3, q.s), q.m('plastico', q.c, 1))); f.rotation.x = PI; f.position.set(-1.8, .9, 0); g.add(f);
    return { g: K.grupo(g), anim: t => { const i = Math.floor(t / .8) % 6; f.position.x = (i - 2.5) * .72; } };
  },
  c_herencia: (K, q) => {
    const me = q.m('metal', '#64748b'), g = new K.T.Group(), blq = (t, c, x, y) => { g.add(q.caja(1.5, .55, .5, q.m('plastico', c, c === q.c), .08, x, y, 0), en(rot(K, t, 1.3, .3, { color: '#fff' }), x, y, .26)); };
    blq('Figura', q.c, 0, 2.3); blq('Círculo', '#1c7ed6', -1.1, .6); blq('Rectángulo', '#2f9e44', 1.1, .6);
    [-1.1, 1.1].forEach(x => g.add(K.cable([[x, .88, 0], [x, 1.4, 0], [0, 1.5, 0], [0, 1.85, 0]], .03, me, 24))); g.add(K.malla(new K.T.ConeGeometry(.16, .24, 3), q.m('plastico', '#fff'), 0, 1.92, 0));
    g.add(en(rot(K, 'area()', .9, .26, { color: '#e8590c' }), 0, 1.5, .2));
    return { g: K.grupo(g) };
  },
  c_ventana: (K, q) => {
    const L = [['JFrame', '#dee2e6', 3, 2.2, 0], ['JPanel', '#ffffff', 2.7, 1.6, 1], ['JLabel', '#fff3bf', 1.6, .35, 2], ['JButton', q.c, 1.2, .42, 3]], P = [];
    const g = new K.T.Group(); L.forEach(([t, c, w, h, i]) => { const y = i === 2 ? 1.5 : i === 3 ? .8 : 1.1, o = K.grupo(q.caja(w, h, .06, q.m('plastico', c, i === 3), i === 3 ? .12 : .03, 0, y, 0), en(rot(K, t, 1, .3, { color: i === 3 ? '#fff' : '#334155' }), 0, i < 2 ? y + h / 2 - .2 : y, .05)); g.add(o); P.push(o); });
    const pon = s => P.forEach((o, i) => o.position.z = i * s); pon(.45);
    return { g: K.grupo(g), anim: t => pon(.2 + .35 * (1 - Math.cos(t * .9)) / 2 + .1) };
  },
  m_fraccion: (K, q) => {
    const g = new K.T.Group(), S = [], n = 8, k = 3; for (let i = 0; i < n; i++) { const o = K.malla(new K.T.CylinderGeometry(1.3, 1.3, .5, Math.max(4, q.s / 4 | 0), 1, false, i * TAU / n, TAU / n * .97), q.m('plastico', i < k ? q.c : '#f3e3c3', i < k)); o.position.y = .25; g.add(o); S.push([o, i * TAU / n + TAU / n / 2]); }
    g.add(en(rot(K, '3/8', .9, .4), 0, 1.1, 0));
    const pon = d => S.forEach(([o, a], i) => { if (i < k) o.position.set(Math.sin(a) * d, .25, Math.cos(a) * d); }); pon(.35);
    return { g: K.grupo(g), anim: t => pon(.2 + .25 * (1 - Math.cos(t * 1.4)) / 2) };
  },
  m_pitagoras: (K, q) => {
    const g = new K.T.Group(), t = new K.T.Shape(); t.moveTo(0, 0); t.lineTo(1.2, 0); t.lineTo(0, .9); t.closePath(); g.add(extruye(K, t, .14, q.m('plastico', '#f8f9fa')));
    const cu = (l, c, x, y, a, n) => { const o = K.grupo(q.caja(l, l, .1, q.m('plastico', c, c === q.c), .02), en(rot(K, n, .6, .3, { color: '#fff' }), 0, 0, .06)); o.position.set(x, y, 0); o.rotation.z = a; g.add(o); };
    cu(1.2, '#2E7D32', .6, -.6, 0, '16'); cu(.9, q.c, -.45, .45, 0, '9'); cu(1.5, '#B45309', 1.05, 1.05, Math.atan2(.9, -1.2), '25');
    g.rotation.z = 0; const r = K.grupo(g); g.position.set(-.3, 1.3, 0); return { g: r };
  },
  m_circulo: (K, q) => {
    const g = new K.T.Group(), R = 1.2, me = q.m('plastico', '#94a3b8'); g.add(new K.T.Mesh(new K.T.TorusGeometry(R, .03, 8, q.s * 3), q.m('plastico', '#475569')), q.caja(3, .02, .02, me, 0), q.caja(.02, 3, .02, me, 0));
    const p = q.esf(.09, q.m('plastico', q.c, 1)), se = q.caja(.05, 1, .05, q.m('plastico', '#e03131'), 0), co = q.caja(1, .05, .05, q.m('plastico', '#1565C0'), 0); g.add(p, se, co, en(rot(K, 'sen θ', .7, .24, { color: '#e03131' }), 1.45, .5, 0), en(rot(K, 'cos θ', .7, .24, { color: '#1565C0' }), .5, -.25, 0));
    const pon = a => { const x = Math.cos(a) * R, y = Math.sin(a) * R; p.position.set(x, y, 0); se.scale.y = Math.abs(y) || .001; se.position.set(x, y / 2, 0); co.scale.x = Math.abs(x) || .001; co.position.set(x / 2, 0, 0); }; pon(.9);
    const r = K.grupo(g); g.position.y = 1.5; return { g: r, anim: t => pon(.9 + t * .7) };
  }
};
/** Suma los modelos al catálogo del estudio; e_dado reutiliza el dado que ya existe. */
export function registra(OBJ) { for (const [k, f] of Object.entries(DOCENCIA)) if (!OBJ[k]) OBJ[k] = (K, q) => f(K, q, OBJ); }
