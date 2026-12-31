/* =====================================================================
   js/3d/precursores.js · Un invento o aporte en 3D por cada precursor
   Los usa Cibernetica/precursores.html con js/3d/visor.js.
   Cada modelo se construye por código y lleva una simulación que calcula
   de verdad lo que muestra (Bernoulli, máquina de Turing, laberinto…).
   Autor: Pedro Nequiz · 2026
   ===================================================================== */
const PI = Math.PI, TAU = PI * 2, lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const mcd = (a, b) => b ? mcd(b, a % b) : Math.abs(a);
const fr = (n, d) => { const g = mcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g, s * d / g]; };

/* 1 ─ Ada Lovelace: Nota G en la Máquina Analítica */
function bernoulli(m) { // recurrencia exacta con fracciones
  const B = [[1, 1]]; const comb = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
  for (let n = 1; n <= m; n++) { let s = [0, 1]; for (let k = 0; k < n; k++) { const c = comb(n + 1, k); s = fr(s[0] * B[k][1] + c * B[k][0] * s[1], s[1] * B[k][1]); } B[n] = fr(-s[0], s[1] * (n + 1)); }
  return B;
}
function analitica(K) {
  const { T, mat, grupo, caja, cil, malla, engrane, copias, V } = K, g = new T.Group(), laton = mat.laton(), hierro = mat.hierro(), acero = mat.acero(), mad = mat.madera('#6d4022', '#2d170a');
  g.add(caja(25, 1.1, 13, mad, .2, 0, .55, 0), caja(24, .35, 12, hierro, .1, 0, 1.27, 0), caja(24, .4, 12, hierro, .1, 0, 11.6, 0));
  g.add(copias(new T.CylinderGeometry(.24, .24, 10.4, 20), acero, [[-11.5, -5.5], [11.5, -5.5], [-11.5, 5.5], [11.5, 5.5], [0, -5.5], [3.6, 5.5]].map(p => [p[0], 6.4, p[1]])));
  const cifras = K.textura(1024, 96, (x, w, h) => { x.fillStyle = '#d9b25a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1a05'; x.font = '700 62px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 10; i++) { x.fillText(i, (i + .5) * w / 10, h / 2 + 3); x.globalAlpha = .35; x.fillRect(i * w / 10, 0, 3, h); x.globalAlpha = 1; } });
  const mCif = new T.MeshPhysicalMaterial({ map: cifras, metalness: .75, roughness: .36 }), gRueda = new T.CylinderGeometry(.92, .92, .74, 50, 1, true), gTapa = new T.CylinderGeometry(1.02, 1.02, .1, 40);
  // La cifra d queda al frente (+z) cuando el cilindro gira así
  const angulo = d => -(d + .5) / 10 * TAU, ruedas = [];
  const columna = (x, z) => { const c = new T.Group(), rs = []; c.position.set(x, 0, z); c.add(cil(.2, .2, 10.2, acero, 0, 6.5, 0, 18)); for (let i = 0; i < 9; i++) { const r = malla(gRueda, mCif, 0, 2.3 + i * 1.02, 0); r.rotation.y = angulo(0); r.userData.fin = angulo(0); rs.push(r); c.add(r); } c.add(copias(gTapa, laton, [...Array(10)].map((_, i) => [0, 1.8 + i * 1.02, 0]))); g.add(c); ruedas.push(rs); return c; };
  const almacen = [columna(-10, -2.6), columna(-7.5, -2.6), columna(-5, -2.6), columna(-10, 1), columna(-7.5, 1), columna(-5, 1)], res = columna(8.8, 2.4), rRes = ruedas[6];
  // Molino: rueda central con engranes satélite
  const eng = [], poner = (r, n, x, y, z, s) => { const e = engrane(r, n, .42, laton); e.position.set(x, y, z); e.userData.v = s; g.add(e); eng.push(e); };
  [3, 6.2, 9.4].forEach((y, k) => { poner(2.5, 40, 2.6, y, -1.4, k % 2 ? 1 : -1); [[0, 1.2, 20], [1.3, .8, 13], [2.45, 1.2, 20], [3.9, .8, 13]].forEach(([a, r, n]) => poner(r, n, 2.6 + Math.cos(a) * (2.5 + r - .16), y, -1.4 + Math.sin(a) * (2.5 + r - .16), (k % 2 ? -1 : 1) * 40 / n)); });
  [[2.6, -1.4], ...[[0, 1.2], [1.3, .8], [2.45, 1.2], [3.9, .8]].map(([a, r]) => [2.6 + Math.cos(a) * (2.34 + r), -1.4 + Math.sin(a) * (2.34 + r)])].forEach(p => g.add(cil(.17, .17, 10.2, acero, p[0], 6.5, p[1], 16)));
  // Tarjetas perforadas en cadena sobre un prisma
  const prisma = cil(1.05, 1.05, 4.6, mad, 2, 3.4, 5.1, 4); prisma.rotation.set(0, PI / 4, PI / 2, 'ZXY'); prisma.rotation.set(PI / 4, 0, PI / 2); g.add(prisma);
  const papel = mat.papel(0xefdfb8), nT = 15, tarj = []; const gT = (() => { const s = K.rectR(4.2, 1.25, .08); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) if (K.azar() > .42) { const h = new T.Path(); h.absarc(-1.68 + i * .42, -.25 + j * .5, .11, 0, TAU, true); s.holes.push(h); } return new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false, curveSegments: 8 }); })();
  const via = new T.CatmullRomCurve3([V(0, 1.75, 7.6), V(0, 3.2, 6.7), V(0, 4.65, 5.1), V(0, 3.4, 3.75), V(0, 1.75, 4.1), V(0, 1.55, 5.8)], true, 'centripetal');
  for (let i = 0; i < nT; i++) { const m = malla(gT, papel); m.position.x = 2; g.add(m); tarj.push(m); }
  const manivela = grupo(cil(1.5, 1.5, .25, hierro, 0, 0, 0), cil(.18, .18, 1.6, mad, 1.05, .8, 0)); manivela.rotation.z = -PI / 2; manivela.position.set(12.4, 4, -2.5); g.add(manivela, (() => { const e = cil(.2, .2, 1.4, acero, 11.8, 4, -2.5); e.rotation.z = PI / 2; return e; })());
  const B = bernoulli(8), orden = [2, 4, 6, 8]; let k = -1, vel = .25, avance = 0;
  const sig = () => { k = (k + 1) % 4; const [n, d] = B[orden[k]], t = Math.abs(n / d).toFixed(8).replace('.', ''); vel = 3.4; rRes.forEach((r, i) => { r.userData.fin = angulo(+t[8 - i]) - TAU * (2 + i % 3); }); ruedas.slice(0, 6).forEach((rs, c) => rs.forEach((r, i) => { const v = c < 4 ? (c <= k ? [Math.abs(B[orden[c]][0]), B[orden[c]][1]] : [0, 0]) : [c === 4 ? k + 1 : 2 * (k + 1), 0]; r.userData.fin = angulo(+String(c < 4 ? v[1] : v[0]).padStart(9, '0')[8 - i]); })); };
  sig();
  return {
    grupo: g, cam: [19, 14, 27], mira: [0, 5.4, 0], radio: 15,
    etiquetas: [['Almacén (memoria)', [-7.5, 12, -1], 1.6], ['Molino (operaciones)', [2.6, 12, -1.4], 1.6], ['Tarjetas perforadas', [2, 4.6, 6.2], 2.2], ['Resultado', [8.8, 12, 2.4], 1.2]],
    controles: [{ texto: 'Calcular el siguiente número', icono: 'bi-skip-forward-fill', hacer: sig }],
    lectura: () => { const [n, d] = B[orden[k]]; return `Número de Bernoulli <b>B<sub>${2 * k + 1}</sub> = ${n < 0 ? '−' : ''}${Math.abs(n)}/${d}</b> ≈ ${(n / d).toFixed(8).replace('-', '−')}<br><small>Ada los numeraba B₁, B₃, B₅ y B₇; hoy se llaman B₂, B₄, B₆ y B₈. La columna «Resultado» muestra las cifras sin signo; la de arriba es la de las unidades.</small>`; },
    actualizar(dt) {
      vel = suave(vel, .22, .9, dt); eng.forEach(e => e.rotation.y += e.userData.v * vel * dt); manivela.rotateY(vel * dt * 1.6); prisma.rotateY(vel * dt * .7); avance += dt * vel * .035;
      ruedas.forEach(rs => rs.forEach((r, i) => { r.rotation.y = suave(r.rotation.y, r.userData.fin, 2.2 - i * .08, dt); if (Math.abs(r.rotation.y - r.userData.fin) < .002) { const u = ((r.userData.fin % TAU) - TAU) % TAU; r.rotation.y = r.userData.fin = u; } }));
      tarj.forEach((m, i) => { const u = (i / nT + avance) % 1, p = via.getPointAt(u), t = via.getTangentAt(u); m.position.y = p.y; m.position.z = p.z; m.rotation.x = Math.atan2(t.z, t.y); });
    }
  };
}

/* 2 ─ Norbert Wiener: Palomilla, el carrito que persigue la luz */
function palomilla(K) {
  const { T, mat, caja, cil, malla, torno, esfera, copias, V } = K, g = new T.Group(), alu = mat.acero(), neg = mat.goma(0x17191d), laton = mat.laton();
  const carro = new T.Group(); g.add(carro);
  carro.add(caja(3.4, .22, 5, alu, .08, 0, 1.25, -.2), caja(2.7, 1.1, 1.7, mat.pintura(0x20262e), .12, 0, 1.95, -1.6), caja(2.1, .7, 1.1, mat.plastico(0x7a1f1f), .08, 0, 1.75, .1));
  // Amplificador con bulbos
  [-.6, .6].forEach(x => { carro.add(torno([[0, 1.5], [.26, 1.42], [.36, 1.1], [.36, .3], [.28, 0]], mat.vidrio(0xffe9d0, .28), x, 2.5, -1.6, 24), cil(.09, .09, .8, mat.luz(0xff7a1a, 2.6), x, 3, -1.6, 10), cil(.3, .3, .14, neg, x, 2.55, -1.6, 20)); });
  const rueda = (r, a) => { const q = new T.Group(), t = malla(new T.TorusGeometry(r - .16, .19, 14, 36), neg); t.rotation.y = PI / 2; const d = cil(r - .2, r - .2, a, alu, 0, 0, 0, 30), h = cil(.16, .16, a + .25, laton, 0, 0, 0, 16); d.rotation.z = h.rotation.z = PI / 2; q.add(t, d, h); const n = copias(new T.CylinderGeometry(.1, .1, a + .03, 12), neg, [0, 1, 2, 3, 4].map(i => ({ p: [0, Math.cos(i * TAU / 5) * r * .5, Math.sin(i * TAU / 5) * r * .5], r: [0, 0, PI / 2] }))); q.add(n); return q; };
  const rI = rueda(.95, .22), rD = rueda(.95, .22), rF = rueda(.7, .2); rI.position.set(-1.95, .95, -1.5); rD.position.set(1.95, .95, -1.5);
  const eje = cil(.1, .1, 4, laton, 0, .95, -1.5, 14); eje.rotation.z = PI / 2;
  const timon = new T.Group(); timon.position.set(0, 0, 1.75); rF.position.y = .7; timon.add(rF, cil(.09, .09, 1.5, laton, 0, 1.7, 0, 14), caja(.62, .12, .5, laton, .04, 0, 1.42, 0)); carro.add(rI, rD, eje, timon);
  const ojos = [-.75, .75].map(x => { const o = new T.Group(); o.position.set(x, 2.55, 1.95); o.rotation.set(PI / 2 - .1, 0, -x * .55); const m = mat.luz(0x4dd0ff, .4); o.add(cil(.36, .36, .95, neg, 0, 0, 0, 26), cil(.29, .29, .06, m, 0, .48, 0, 26), cil(.4, .4, .12, laton, 0, .42, 0, 26)); const z = o.children[2]; z.scale.set(1, 1, 1); o.children[1].position.y = .52; carro.add(o, cil(.07, .07, 1.2, alu, x, 1.9, 1.75, 10)); o.userData.m = m; return o; });
  carro.add(K.cable([[-.7, 2.5, 1.5], [-.9, 2.9, .4], [-.6, 2.4, -.9]], .05, mat.plastico(0xb3261e), 30), K.cable([[.7, 2.5, 1.5], [.95, 2.8, .4], [.6, 2.4, -.9]], .05, mat.plastico(0x1c5fb3), 30));
  // Lámpara
  const lamp = new T.Group(), foco = mat.luz(0xffd28a, 5), luz = new T.PointLight(0xffc777, 160, 40, 1.7); lamp.add(cil(.95, 1.05, .28, mat.hierro(), 0, .14, 0), cil(.1, .1, 3, laton, 0, 1.7, 0, 16), esfera(.5, foco, 0, 3.45, 0), torno([[1.25, 0], [.95, .75], [.38, 1.15], [.3, 1.2]], mat.pintura(0x1f5c3f), 0, 3.35, 0)); lamp.children[3].material.side = T.DoubleSide; lamp.children[2].castShadow = false; luz.position.y = 3.2; lamp.add(luz); g.add(lamp);
  const NP = 420, pos = new Float32Array(NP * 3), geoR = new T.BufferGeometry(); geoR.setAttribute('position', new T.BufferAttribute(pos, 3)); const rastro = new T.Points(geoR, new T.PointsMaterial({ color: 0xffa94d, size: .14 })); rastro.frustumCulled = false; g.add(rastro);
  let modo = 1, gan = 1, x = -7, z = -5, a = .4, tim = 0, vt = 0, err = 0, np = 0, acum = 0, est = 'Avanza', iL = 0, espera = 0; const sitios = [[6, 5], [-6, 6], [7, -5], [-7, -6], [0, 7]], fin = V(6, 0, 5); lamp.position.copy(fin);
  const mover = () => { iL = (iL + 1) % sitios.length; fin.set(sitios[iL][0], 0, sitios[iL][1]); };
  return {
    grupo: g, cam: [13, 14, 22], mira: [0, .8, 0], radio: 12.5,
    etiquetas: [['Fotoceldas', ojos[1], 1.6], ['Amplificador', carro, 2.2, 3.4], ['Luz', lamp, 1.4, 4.5]],
    controles: [{ texto: 'Mover la luz', icono: 'bi-lightbulb-fill', hacer: mover }, { texto: () => modo > 0 ? 'Modo polilla' : 'Modo chinche', icono: 'bi-arrow-left-right', hacer: () => { modo = -modo; } }, { texto: 'Mucha amplificación', icono: 'bi-soundwave', activo: () => gan > 1, hacer: () => { gan = gan > 1 ? 1 : 7; } }],
    lectura: () => `${modo > 0 ? 'Busca la luz' : 'Huye de la luz'} · error de dirección <b>${(err * 57.3).toFixed(0).replace('-', '−')}°</b><br><small>${gan > 1 ? 'Con demasiada amplificación corrige de más y oscila: es el «temblor» que interesaba a Wiener.' : est + '. Compara lo que recibe cada fotocelda y gira para reducir la diferencia: eso es realimentación negativa.'}</small>`,
    actualizar(dt) {
      lamp.position.lerp(fin, 1 - Math.exp(-3 * dt));
      const dx = lamp.position.x - x, dz = lamp.position.z - z, d = Math.hypot(dx, dz); let e = Math.atan2(dx, dz) - a; e = Math.atan2(Math.sin(e), Math.cos(e)); err = modo > 0 ? e : Math.atan2(Math.sin(e + PI), Math.cos(e + PI));
      const cel = s => Math.max(0, Math.cos(e - s * .55)) * 9 / (1 + d); ojos[0].userData.m.emissiveIntensity = .15 + cel(-1) * 1.6; ojos[1].userData.m.emissiveIntensity = .15 + cel(1) * 1.6;
      const pide = lim(err * 1.25 * gan, -.95, .95), kk = gan > 1 ? 30 : 34, am = gan > 1 ? 2.2 : 10; vt += ((pide - tim) * kk - vt * am) * dt; tim = lim(tim + vt * dt, -1, 1);
      const limite = Math.hypot(x, z) > 10.2 && x * Math.sin(a) + z * Math.cos(a) > 0, llego = modo > 0 && d < 3.1; espera = llego ? espera + dt : 0; if (espera > 2.2) { espera = 0; mover(); }
      const v = llego ? 0 : 2.7; est = llego ? 'Llegó a la luz' : 'Avanza'; if (limite) a += dt * 2.2; a += v * Math.sin(tim) / 3.2 * dt; x += Math.sin(a) * v * Math.cos(tim) * dt; z += Math.cos(a) * v * Math.cos(tim) * dt; const r = Math.hypot(x, z); if (r > 10.6) { x *= 10.6 / r; z *= 10.6 / r; }
      carro.position.set(x, 0, z); carro.rotation.y = a; timon.rotation.y = tim; [rI, rD].forEach(q => q.rotation.x += v * dt / .95); rF.rotation.x += v * dt / .7;
      acum += dt; if (acum > .07 && v) { acum = 0; const i = np % NP; pos[i * 3] = x; pos[i * 3 + 1] = .07; pos[i * 3 + 2] = z; np++; geoR.setDrawRange(0, Math.min(np, NP)); geoR.attributes.position.needsUpdate = true; }
    }
  };
}

/* 3 ─ Arturo Rosenblueth: conducta con propósito y realimentación */
function proposito(K) {
  const { T, mat, grupo, caja, cil, esfera, torno, malla, V } = K, g = new T.Group(), mad = mat.madera('#d9a873', '#96602f', [.3, .3]), jun = mat.madera('#8c5a34', '#4a2a12', [.5, .5]), met = mat.acero();
  // Maniquí articulado sentado a la mesa, de perfil: mira hacia +x
  const cuerpo = new T.Group(); g.add(cuerpo);
  cuerpo.add(torno([[0, 0], [1.35, .1], [1.5, .8], [1.15, 1.7], [0, 1.9]], mad, 0, 5.2, 0), torno([[0, 0], [1.05, .1], [1.55, 1.6], [1.75, 2.9], [1.3, 3.9], [.5, 4.2], [0, 4.2]], mad, 0, 7.2, 0), esfera(.8, jun, 0, 7.15, 0), cil(.42, .5, 1, jun, .1, 11.8, 0));
  cuerpo.children[1].scale.set(.72, 1, 1);
  const cabeza = new T.Group(); cabeza.position.set(.35, 13.3, 0); const cr = esfera(1.35, mad); cr.scale.set(.95, 1.18, .82); const nar = esfera(.2, mad, 1.28, -.1, 0); nar.scale.set(1, 1.5, .9); cabeza.add(cr, nar, ...[-.42, .42].map(z => esfera(.13, mat.plastico(0x1b1410, .15), 1.13, .3, z, 16)), (() => { const b = malla(new T.TorusGeometry(.3, .055, 8, 20, PI), mat.plastico(0x7c3a22)); b.position.set(1.08, -.62, 0); b.rotation.set(PI, PI / 2, 0); return b; })()); cuerpo.add(cabeza);
  const hueso = (l, r1, r2) => torno([[0, 0], [r1 * .7, .05], [r1, l * .22], [r2, l * .8], [r2 * .6, l - .05], [0, l]], mad);
  const L1 = 4.1, L2 = 3.9, brazo = hueso(L1, .62, .46), ante = hueso(L2, .52, .34), codo = esfera(.5, jun), hom = esfera(.72, jun), mano = grupo(esfera(.42, mad), ...[-.3, 0, .3].map(z => { const d = K.cable([[.1, .1, z], [.55, .2, z * 1.1], [.95, .05, z * .8]], .12, mad, 12); return d; })); g.add(brazo, ante, codo, hom, mano);
  const S = V(.15, 10.7, 1.75); hom.position.copy(S);
  // brazo de apoyo
  [[brazo, 0]].forEach(() => { const b = hueso(L1, .62, .46), a = hueso(L2, .52, .34); b.position.set(.15, 10.7, -1.75); b.rotation.z = -PI * .83; a.position.set(.15 + Math.sin(PI * .83) * L1, 10.7 + Math.cos(PI * .83) * L1, -1.75); a.rotation.z = -PI * .53; g.add(b, a, esfera(.72, jun, .15, 10.7, -1.75), esfera(.5, jun, a.position.x, a.position.y, -1.75), esfera(.44, mad, a.position.x + 3.9, a.position.y - .3, -1.75)); });
  [-.85, .85].forEach(z => { const m = hueso(4.4, .85, .62), p = hueso(4.2, .62, .42), pie = esfera(.6, mad, 4.9, .4, z); m.position.set(0, 5.9, z); m.rotation.z = -PI / 2 - .04; p.position.set(4.35, .5, z); pie.scale.set(1.7, .65, .85); g.add(m, p, pie, esfera(.62, jun, 4.35, 5.6, z)); });
  g.add(caja(3.6, .5, 4.4, jun, .15, -.2, 4.9, 0), ...[[-1.6, -1.8], [1.3, -1.8], [-1.6, 1.8], [1.3, 1.8]].map(p => cil(.2, .16, 4.7, jun, p[0], 2.35, p[1], 16)));
  const tab = mat.madera('#7a4a28', '#331a0a', [.1, .1]); g.add(caja(8.6, .45, 9, tab, .14, 8.6, 7.2, 0), ...[[5, -4], [12.2, -4], [5, 4], [12.2, 4]].map(p => cil(.26, .2, 7, tab, p[0], 3.5, p[1], 18)));
  // Vaso con agua
  const vaso = new T.Group(), agua = cil(.5, .42, 1.15, new T.MeshPhysicalMaterial({ color: 0x5db7ee, transparent: true, opacity: .62, roughness: .05, clearcoat: 1 }), 0, .72, 0); agua.castShadow = false; vaso.add(torno([[0, 0], [.48, 0], [.5, .06], [.62, 1.75], [.58, 1.75], [.46, .14], [0, .12]], mat.vidrio(0xeaf6ff, .3)), agua); g.add(vaso);
  // Señales: ojo/mano → cerebro (lo que falta) y cerebro → brazo (la orden)
  const mk = c => { const m = new T.MeshBasicMaterial({ color: c, toneMapped: false }), l = [0, 1, 2, 3].map(() => { const e = new T.Mesh(new T.SphereGeometry(.13, 12, 10), m); g.add(e); return e; }); return l; }, sube = mk(0x37b24d), baja = mk(0xff922b);
  const gotas = [...Array(26)].map(() => { const e = esfera(.09, agua.material, 0, -5, 0, 10); e.visible = false; e.userData.v = V(0, 0, 0); g.add(e); return e; });
  const mesa = V(6.8, 7.45, 1.75), boca = V(2.45, 11.55, .55), p = mesa.clone(), v = V(0, 0, 0), e = V(0, 0, 0), J = V(0, 0, 0); let modo = 'ok', fase = 'mesa', reloj = 0, err = 0, agua01 = 1, ig = 0, cola = [], golpe = V(0, 0, 0); const UP = V(0, 1, 0);
  const brazoA = () => { const M = V(p.x - .62, p.y + .8, p.z); e.copy(M).sub(S); const d = lim(e.length(), .5, L1 + L2 - .02); e.normalize(); const c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), h = Math.sqrt(1 - c * c), n = V(0, -1, .28).addScaledVector(e, -V(0, -1, .28).dot(e)).normalize(); J.copy(S).addScaledVector(e, L1 * c).addScaledVector(n, L1 * h); const W = S.clone().addScaledVector(e, d); brazo.position.copy(S); brazo.quaternion.setFromUnitVectors(UP, J.clone().sub(S).normalize()); codo.position.copy(J); ante.position.copy(J); ante.quaternion.setFromUnitVectors(UP, W.clone().sub(J).normalize()); mano.position.copy(W); mano.rotation.y = 0; };
  const reinicia = () => { fase = 'mesa'; reloj = 0; agua01 = 1; };
  return {
    grupo: g, cam: [9, 14, 27], mira: [4, 7.4, 0], radio: 12.5,
    etiquetas: [['Meta: la boca', [2.2, 12.6, 0], 3], ['Verde: cuánto falta', [5.6, 11.6, 1], 1.6], ['Naranja: orden', [-1.6, 10.6, 2], -1.6]],
    controles: [{ texto: 'Movimiento sano', icono: 'bi-check-circle-fill', activo: () => modo === 'ok', hacer: () => { modo = 'ok'; reinicia(); } }, { texto: 'Sin amortiguar', icono: 'bi-activity', activo: () => modo === 'mal', hacer: () => { modo = 'mal'; reinicia(); } }, { texto: 'Sin realimentación', icono: 'bi-eye-slash-fill', activo: () => modo === 'no', hacer: () => { modo = 'no'; reinicia(); } }],
    lectura: () => `Le falta <b>${(err * 5).toFixed(1)} cm</b> para la meta · agua en el vaso <b>${Math.round(agua01 * 100)} %</b><br><small>${{ ok: 'La mano corrige según lo que falta y frena a tiempo: conducta con propósito.', mal: 'La corrección no se amortigua: el vaso oscila cada vez más al acercarse, como el paciente con daño en el cerebelo que describe el artículo.', no: 'El movimiento no se corrige en el camino: cualquier empujón inicial lo desvía de la meta.' }[modo]}</small>`,
    actualizar(dt, t) {
      reloj += dt; if (fase === 'mesa' && reloj > 1.2) { fase = 'sube'; reloj = 0; cola = []; golpe.set(.35, .15, 1).multiplyScalar(modo === 'no' ? .55 : 0); } else if (fase === 'sube' && reloj > (modo === 'ok' ? 4.6 : 6.5)) { fase = 'baja'; reloj = 0; } else if (fase === 'baja' && reloj > 2.2) reinicia();
      const meta = fase === 'sube' ? boca : mesa, f = V(0, 0, 0);
      if (fase === 'sube' && modo === 'mal') { cola.push([reloj, p.clone()]); while (cola.length > 1 && cola[1][0] < reloj - .13) cola.shift(); const vieja = cola[0][1]; f.copy(meta).sub(vieja).multiplyScalar(17).addScaledVector(v, -1.7); f.z += Math.sin(reloj * 5) * .8; }
      else if (fase === 'sube' && modo === 'no') { const u = lim(reloj / 2.2, 0, 1), s = u * u * (3 - 2 * u); p.copy(mesa).lerp(meta, s).addScaledVector(golpe, s * 1.6); v.set(0, 0, 0); }
      else f.copy(meta).sub(p).multiplyScalar(9).addScaledVector(v, -5.6);
      v.addScaledVector(f, dt); if (v.length() > 14) v.setLength(14); p.addScaledVector(v, dt); p.y = Math.max(7.43, p.y); const lejos = p.clone().sub(meta); if (lejos.length() > 6.8) { p.copy(meta).add(lejos.setLength(6.8)); }
      p.x = lim(p.x, 2.2, 8.4); err = p.distanceTo(meta); vaso.position.copy(p); const inc = lim(v.x * .05, -.5, .5), inz = lim(v.z * .05, -.5, .5); vaso.rotation.set(inz, 0, -inc); agua.rotation.set(-inz * 1.3, 0, inc * 1.3);
      if (f.length() > 26 && agua01 > .12 && modo === 'mal' && fase === 'sube') { agua01 -= dt * .22; const q = gotas[ig++ % gotas.length]; q.visible = true; q.position.copy(p); q.position.y += 1.6; q.userData.v.copy(v).multiplyScalar(.45); q.userData.v.y += 2.5; } agua.scale.y = Math.max(.1, agua01); agua.position.y = .14 + .58 * agua.scale.y;
      gotas.forEach(q => { if (!q.visible) return; q.userData.v.y -= 16 * dt; q.position.addScaledVector(q.userData.v, dt); if (q.position.y < 0) q.visible = false; });
      cabeza.rotation.z = -.12 + Math.sin(t * .7) * .015; brazoA();
      const act = fase === 'sube' && modo !== 'no', C = V(.4, 14.2, .3); sube.forEach((q, i) => { q.visible = act; const u = (t * .9 + i / 4) % 1; q.position.lerpVectors(p, C, u); q.position.y += Math.sin(u * PI) * 1.4 + .8 * (1 - u); }); baja.forEach((q, i) => { q.visible = fase === 'sube'; const u = (t * .9 + i / 4) % 1; u < .35 ? q.position.lerpVectors(C, S, u / .35) : u < .7 ? q.position.lerpVectors(S, J, (u - .35) / .35) : q.position.lerpVectors(J, mano.position, (u - .7) / .3); q.position.z += .75; });
    }
  };
}

/* 4 ─ Alan Turing: la máquina de Turing */
function turing(K) {
  const { T, mat, grupo, caja, cil, malla, copias, engrane } = K, g = new T.Group(), laton = mat.laton(), hierro = mat.hierro(), mad = mat.madera('#7b4a26', '#331b0b');
  const N = 17, P = 2.1; g.add(caja(38, .9, 9, mad, .2, 0, .45, 0), ...[-1.75, 1.75].map(z => caja(37, .5, .45, laton, .08, 0, 1.7, z)), ...[-1.75, 1.75].map(z => copias(new T.CylinderGeometry(.16, .2, .8, 16), laton, [...Array(10)].map((_, i) => [-17.1 + i * 3.8, 1.2, z]))));
  // Cinta: fichas de marfil que giran para mostrar vacío, 0 o 1
  const cara = t => K.textura(128, 128, (x, w, h) => { x.fillStyle = '#f3ead2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,60,20,.35)'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = t === '1' ? '#b3261e' : '#1b2a41'; x.font = '700 92px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h / 2 + 6); });
  const mk = t => new T.MeshPhysicalMaterial({ map: cara(t), roughness: .35, clearcoat: .6, clearcoatRoughness: .2 }), lado = new T.MeshPhysicalMaterial({ color: 0xe6d9b8, roughness: .4, clearcoat: .5 }), mats = { '': mk(''), '0': mk('0'), '1': mk('1') }, gF = new T.BoxGeometry(1.86, .42, 1.95);
  const fichas = [...Array(N)].map((_, i) => { const m = malla(gF, [lado, lado, mats[''], lado, lado, lado], (i - (N - 1) / 2) * P, 1.62, 0); g.add(m); return m; });
  const cab = new T.Group(); g.add(cab);
  const verde = mat.luz(0x4dff9a, 1.5), pan = K.pantalla(2.5, 1.5, 256, 1.5); pan.position.set(0, 6.35, 1.77);
  cab.add(caja(3.7, 4.4, 3.4, mat.pintura(0x1f4438), .28, 0, 6.1, 0), caja(3, 2, .18, laton, .08, 0, 6.35, 1.66), pan, caja(4.1, .4, 4.6, hierro, .1, 0, 3.8, 0), ...[-1.75, 1.75].map(z => caja(3.4, 1.9, .3, hierro, .08, 0, 2.8, z * 1.24)), cil(.16, .24, 1.5, laton, 0, 3, 0, 20), malla(new T.TorusGeometry(.78, .1, 12, 36), laton, 0, 2.32, 0), cil(.3, .3, .24, verde, 1.2, 8.4, 0, 24), cil(.42, .42, .12, laton, 1.2, 8.32, 0, 24)); cab.children[cab.children.length - 3].rotation.x = PI / 2;
  const e1 = engrane(1.1, 20, .3, laton), e2 = engrane(.7, 13, .3, laton); [e1, e2].forEach(e => { const q = grupo(e); q.rotation.x = PI / 2; cab.add(q); }); e1.parent.position.set(-1.9, 6.4, -1.95); e2.parent.position.set(-.22, 6.4, -1.95); const lupa = new T.PointLight(0xfff0c0, 14, 7, 1.8); lupa.position.set(0, 3.1, 0); cab.add(lupa);
  const LET = { buscar: ['Busca el final', 'derecha'], sumar: ['Suma 1', 'izquierda'], listo: ['Terminó', '—'] };
  let cinta, pos, est, cont = 0, corre = true, espera = 0, xC = 0, escribe = 0, regla = '', nPas = 0; const giro = fichas.map(() => 0);
  const carga = n => { cinta = Array(N).fill(''); const b = n.toString(2), i0 = N - 4 - b.length; [...b].forEach((c, i) => cinta[i0 + i] = c); pos = i0; est = 'buscar'; nPas = 0; regla = 'Lista para empezar'; fichas.forEach((f, i) => f.material = [lado, lado, mats[cinta[i]], lado, lado, lado]); };
  const pon = s => { if (cinta[pos] !== s) { cinta[pos] = s; giro[pos] = TAU; escribe = 1; } };
  const paso = () => {
    const s = cinta[pos]; nPas++;
    if (est === 'buscar') { if (s !== '') { regla = `Lee «${s}» → lo deja y va a la derecha`; pos++; } else { regla = 'Lee vacío → regresa y cambia a «suma 1»'; est = 'sumar'; pos--; } }
    else if (est === 'sumar') { if (s === '1') { regla = 'Lee «1» → escribe «0» y lleva 1 a la izquierda'; pon('0'); pos--; } else { regla = `Lee ${s === '' ? 'vacío' : '«0»'} → escribe «1» y se detiene`; pon('1'); est = 'listo'; } }
    else { cont = (cont + 1) % 1023; const p0 = cinta.findIndex(c => c !== ''); pos = p0; est = 'buscar'; nPas = 0; regla = 'Vuelve al inicio para sumar otra vez'; if (!cont) carga(0); }
  };
  cont = 11; carga(cont); xC = fichas[pos].position.x; const valor = () => parseInt(cinta.join('') || '0', 2);
  return {
    grupo: g, cam: [10, 14, 27], mira: [3, 3.2, 0], radio: 14,
    etiquetas: [['Cabeza: lee y escribe', cab, 1.6, 8.6], ['Cinta', [-9, 2, 0], 2.2]],
    controles: [{ texto: () => corre ? 'Pausar' : 'Correr', icono: () => corre ? 'bi-pause-fill' : 'bi-play-fill', hacer: () => { corre = !corre; } }, { texto: 'Un paso', icono: 'bi-skip-end-fill', hacer: () => { corre = false; paso(); } }, { texto: 'Otro número', icono: 'bi-shuffle', hacer: () => { cont = 1 + Math.floor(Math.random() * 200); carga(cont); } }],
    lectura: () => `Cinta <b>${cinta.join('')}</b> = ${valor()} en decimal · estado <b>${LET[est][0]}</b><br><small>${regla}.</small>`,
    actualizar(dt) {
      if (corre && (espera += dt) > (est === 'listo' ? 1.7 : .85)) { espera = 0; paso(); }
      const fx = fichas[pos].position.x, dx = fx - xC; xC = suave(xC, fx, 7, dt); cab.position.x = xC; e1.rotation.y += dx * dt * 5; e2.rotation.y -= dx * dt * 7.7; escribe = Math.max(0, escribe - dt * 2.4); verde.emissiveIntensity = .5 + escribe * 5; lupa.intensity = 10 + escribe * 40;
      fichas.forEach((f, i) => { if (giro[i] > 0) { const a = giro[i]; giro[i] = Math.max(0, giro[i] - dt * 11); if (a > PI && giro[i] <= PI) f.material = [lado, lado, mats[cinta[i]], lado, lado, lado]; f.rotation.x = giro[i]; } });
      pan.pintar(est + (cinta[pos] || '_'), (x, w, h) => { x.fillStyle = '#06281a'; x.fillRect(0, 0, w, h); x.fillStyle = '#7dffb6'; x.textAlign = 'center'; x.font = '700 30px "Courier New",monospace'; x.fillText(LET[est][0].toUpperCase().slice(0, 14), w / 2, 50, w - 16); x.font = '700 64px "Courier New",monospace'; x.fillText(cinta[pos] || '·', w / 2, 122); });
    }
  };
}

/* 5 ─ Claude Shannon: Teseo, el ratón que aprende */
function teseo(K) {
  const { T, mat, grupo, caja, cil, esfera, malla, copias, V } = K, g = new T.Group(), n = 5, C = 3, alu = mat.acero(), mad = mat.madera('#8b5a33', '#3e2210');
  const lad = n * C, mPiso = new T.MeshPhysicalMaterial({ color: 0xaeb6bf, metalness: .85, roughness: .42, roughnessMap: K.cepillado([.15, .15]), transparent: true, opacity: 1 }), piso = caja(lad + .6, .16, lad + .6, mPiso, .05, 0, 4, 0); g.add(piso);
  g.add(...[[0, lad / 2 + .55, lad + 1.7, .8], [0, -lad / 2 - .55, lad + 1.7, .8]].map(p => caja(p[2], 3.4, p[3], mad, .12, p[0], 3, p[1])), ...[1, -1].map(s => caja(.8, 3.4, lad + .3, mad, .12, s * (lad / 2 + .55), 3, 0)), caja(lad + 1.7, .4, lad + 1.7, mad, .1, 0, 1.3, 0));
  const xz = (c, f) => [(c - 2) * C, (f - 2) * C], ranura = mat.goma(0x23272e), rs = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) rs.push([(i - 2.5) * C, 4.4, (j - 2.5) * C]); g.add(copias(new T.BoxGeometry(.3, .75, .3), alu, rs));
  for (let i = 1; i < n; i++) { g.add(caja(lad, .03, .1, ranura, .01, 0, 4.085, (i - 2.5) * C), caja(.1, .03, lad, ranura, .01, (i - 2.5) * C, 4.085, 0)); }
  const pared = [], par = new T.Group(); g.add(par);
  // Debajo: relevadores (memoria) y carro con electroimán
  const memo = [], abajo = new T.Group(); g.add(abajo); for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) { const [x, z] = xz(c, f), m = mat.luz(0xff9f43, .05), r = grupo(caja(1.1, .55, .75, mat.plastico(0x23272e), .05, 0, 0, 0), cil(.17, .17, .7, mat.cobre(), -.2, .42, 0, 16), caja(.75, .06, .3, alu, .02, 0, .82, 0), caja(.22, .1, .22, m, .03, .4, .33, .2)); r.position.set(x - .7, 1.85, z - .7); r.userData.m = m; abajo.add(r); memo.push(r); }
  const imR = mat.pintura(0xb3261e), carro = grupo(cil(.5, .5, .75, mat.cobre(), 0, 0, 0, 28), cil(.6, .6, .1, imR, 0, .4, 0, 28), cil(.6, .6, .1, imR, 0, -.4, 0, 28)), rielX = caja(lad, .14, .22, alu, .04, 0, 2.8, 0), rielZ = caja(.22, .14, lad, alu, .04, 0, 2.62, 0); carro.position.y = 3.25; g.add(carro, rielX, rielZ);
  // Ratón
  const rat = new T.Group(), piel = mat.madera('#b98d62', '#7a5432', [.5, .5]), cu = mat.cobre(); const cpo = esfera(.62, piel, 0, .55, -.1); cpo.scale.set(.85, .8, 1.35); const cab = esfera(.38, piel, 0, .55, .78); cab.scale.set(.85, .85, 1.25); rat.add(cpo, cab, esfera(.09, mat.goma(0x15100c), 0, .55, 1.26, 14), ...[-1, 1].flatMap(s => [(() => { const o = esfera(.22, piel, s * .3, .92, .58, 18); o.scale.z = .35; return o; })(), esfera(.06, mat.plastico(0x0a0a0a, .1), s * .22, .68, 1.02, 12), ...[-.12, .05, .2].map(b => K.cable([[s * .12, .5, 1.15], [s * .5, .5 + b, 1.4], [s * .85, .48 + b * 1.6, 1.35]], .014, cu, 10)), (() => { const r = cil(.2, .2, .1, mat.goma(0x111111), s * .5, .2, -.35, 20); r.rotation.z = PI / 2; return r; })()]), K.cable([[0, .5, -.85], [.15, .45, -1.4], [-.15, .55, -1.9], [.1, .7, -2.3]], .045, cu, 24)); g.add(rat);
  const queso = grupo(malla((() => { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, 1.05, 0, .95); s.lineTo(0, 0); const q = new T.ExtrudeGeometry(s, { depth: .55, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }); q.rotateX(-PI / 2); q.translate(-.55, .05, .25); return q; })(), mat.plastico(0xf5b731, .5))); g.add(queso); const [qx, qz] = xz(4, 0); queso.position.set(qx, 4.1, qz);
  // Laberinto: árbol al azar + algunos pasos extra
  const D = [[0, -1], [-1, 0], [0, 1], [1, 0]]; let abiertos, mem, cel, sel, dir, ruta, modo, pasos, primera, t01, de, a, espera, choque, ver = false;
  const id = (c, f) => f * n + c, llave = (p, q) => Math.min(p, q) + '-' + Math.max(p, q);
  function nuevo() {
    abiertos = new Set(); const vis = new Set([0]), pila = [0]; while (pila.length) { const u = pila[pila.length - 1], c = u % n, f = u / n | 0, op = D.map(([x, y]) => [c + x, f + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n && !vis.has(id(x, y))); if (!op.length) { pila.pop(); continue; } const [x, y] = op[Math.random() * op.length | 0]; abiertos.add(llave(u, id(x, y))); vis.add(id(x, y)); pila.push(id(x, y)); }
    for (let k = 0; k < 3; k++) { const c = Math.random() * 4 | 0, f = Math.random() * 5 | 0; abiertos.add(llave(id(c, f), id(c + 1, f))); }
    par.children.forEach(o => o.geometry.dispose()); par.clear(); for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) { if (c < n - 1 && !abiertos.has(llave(id(c, f), id(c + 1, f)))) { const m = caja(.12, 1, C - .3, alu, .03, (c - 1.5) * C, 4.58, (f - 2) * C); par.add(m); } if (f < n - 1 && !abiertos.has(llave(id(c, f), id(c, f + 1)))) par.add(caja(C - .3, 1, .12, alu, .03, (c - 2) * C, 4.58, (f - 1.5) * C)); }
    mem = Array(25).fill(-1); primera = 0; empezar();
  }
  const empezar = () => { cel = id(0, 4); modo = primera ? 'recuerda' : 'explora'; pasos = 0; t01 = 1; espera = .6; choque = 0; dir = 0; const [x, z] = xz(0, 4); de = a = V(x, 4.1, z); rat.position.copy(de); };
  const libre = (u, d) => { const c = u % n + D[d][0], f = (u / n | 0) + D[d][1]; return c >= 0 && f >= 0 && c < n && f < n && abiertos.has(llave(u, id(c, f))) ? id(c, f) : -1; };
  // Regla de exploración: en cada casilla prueba la dirección que sigue a la última que usó ahí.
  const decide = () => {
    if (cel === id(4, 0)) { if (modo === 'explora') { primera = pasos; } modo = 'llego'; espera = 2.6; return; }
    if (modo === 'explora') { const d = (mem[cel] + 1 + 4) % 4; mem[cel] = d; dir = d; const s = libre(cel, d); if (s < 0) { choque = 1; espera = .16; return; } cel = s; } else { dir = mem[cel]; cel = libre(cel, dir); }
    pasos++; de = rat.position.clone(); const [x, z] = xz(cel % n, cel / n | 0); a = V(x, 4.1, z); t01 = 0;
  };
  nuevo();
  return {
    grupo: g, cam: [11, 20, 20], mira: [0, 3.3, 0], radio: 12, etiquetas: [['Teseo', rat, 2.6], ['Meta', queso, 2.2], ['Paredes movibles', [0, 5.1, -4.5], 2.4]],
    controles: [{ texto: 'Nuevo laberinto', icono: 'bi-shuffle', hacer: nuevo }, { texto: 'Repetir recorrido', icono: 'bi-arrow-counterclockwise', hacer: empezar }, { texto: 'Ver el mecanismo', icono: 'bi-gear-wide-connected', activo: () => ver, hacer: () => { ver = !ver; } }],
    lectura: () => `${modo === 'explora' ? 'Primer intento: explora a prueba y error' : modo === 'recuerda' ? 'Segundo intento: usa su memoria' : '¡Llegó a la meta!'} · <b>${pasos} pasos</b>${primera ? `<br><small>La primera vez necesitó ${primera} pasos. Los relevadores guardan la última salida de cada casilla, y con eso ya no se equivoca.</small>` : '<br><small>El ratón solo lleva un imán: lo mueve el electroimán que corre bajo el piso.</small>'}`,
    actualizar(dt, t) {
      const op = ver ? .16 : 1; mPiso.opacity = suave(mPiso.opacity, op, 5, dt); mPiso.depthWrite = mPiso.opacity > .9; piso.castShadow = !ver;
      if (t01 < 1) { t01 = Math.min(1, t01 + dt * (modo === 'recuerda' ? 3 : 2.5)); rat.position.lerpVectors(de, a, t01 * t01 * (3 - 2 * t01)); } else if ((espera -= dt) <= 0) { if (modo === 'llego') empezar(); else decide(); }
      choque = Math.max(0, choque - dt * 6); const fin = Math.atan2(D[dir][0], D[dir][1]); let q = fin - rat.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); rat.rotation.y += q * (1 - Math.exp(-14 * dt)); rat.children[0].rotation.z = Math.sin(t * 24) * (t01 < 1 ? .04 : 0); rat.position.y = 4.1 + (modo === 'llego' ? Math.abs(Math.sin(t * 7)) * .35 : choque * .12);
      carro.position.x = rielZ.position.x = rat.position.x; carro.position.z = rielX.position.z = rat.position.z; memo.forEach((r, i) => { r.userData.m.emissiveIntensity = mem[i] >= 0 ? 1.8 + (i === cel ? 2.2 : 0) : .05; r.children[2].position.y = mem[i] >= 0 ? .8 : .88; });
    }
  };
}

/* 6 ─ Kathleen Booth: el lenguaje ensamblador */
function ensamblador(K) {
  const { T, mat, grupo, caja, cil, copias, malla, V } = K, g = new T.Group(), gris = mat.pintura(0x4d5a5c), neg = mat.plastico(0x1c1f24), laton = mat.laton(), alu = mat.acero(), mad = mat.madera();
  // Bastidor con relevadores (8 columnas × 6 filas)
  g.add(caja(13, 17, 3, gris, .2, -8, 8.7, -3), caja(12, 13.4, .3, mat.pintura(0x2d3638), .08, -8, 9.7, -1.5)); const rel = [], gBob = new T.CylinderGeometry(.3, .3, .95, 18), gArm = new T.BoxGeometry(.9, .1, .5), filas = 6;
  g.add(copias(K.caja(1.2, 1.5, .3, neg, .05).geometry, neg, [...Array(48)].map((_, i) => [-13 + (i % 8) * 1.43, 15 - (i / 8 | 0) * 2.1, -1.25])), copias(gBob, mat.cobre(), [...Array(48)].map((_, i) => [-13 + (i % 8) * 1.43, 14.85 - (i / 8 | 0) * 2.1, -.7])), copias(new T.CylinderGeometry(.37, .37, .08, 18), alu, [...Array(96)].map((_, i) => [-13 + (i % 8) * 1.43, 14.85 - ((i % 48) / 8 | 0) * 2.1 + (i < 48 ? .5 : -.5), -.7])));
  for (let i = 0; i < 48; i++) { const o = new T.Group(), m = mat.luz(0xffa03a, .04), a = malla(gArm, laton, 0, 0, .15), l = cil(.1, .1, .12, m, .42, -1.15, .05, 12); l.rotation.x = PI / 2; o.add(a, l); o.position.set(-13 + (i % 8) * 1.43, 15.55 - (i / 8 | 0) * 2.1, -.75); g.add(o); rel.push({ a, m, v: 0, on: 0 }); }
  // Mesa: tarjeta escrita → traductor → cinta perforada
  g.add(caja(20, .6, 10, mad, .15, 10, 5, 0), ...[[1.2, -4], [18.8, -4], [1.2, 4], [18.8, 4]].map(p => caja(.7, 4.8, .7, mad, .08, p[0], 2.4, p[1]))); const caj = caja(5.6, 3.6, 5, mat.pintura(0x0b6070), .3, 10.2, 7.1, 0), pan = K.pantalla(4.4, 1.5, 512, 1.5); pan.position.set(10.2, 7.6, 2.52); g.add(caj, caja(4.8, 1.9, .16, laton, .06, 10.2, 7.6, 2.45), pan, ...[0, 1, 2].map(i => { const q = cil(.28, .32, .3, neg, 9 + i * 1.2, 6.05, 2.6, 24); q.rotation.x = PI / 2; return q; }));
  const ficha = K.pantalla(4, 2.4, 512, 0), papel = grupo(ficha); ficha.rotation.x = -PI / 2; ficha.material.side = T.DoubleSide; ficha.material.color.set(0xffffff); g.add(papel);
  const PROG = [['CARGA 5', 1, 5, 'Pone un 5 en el acumulador'], ['SUMA 3', 2, 3, 'Suma 3 a lo que hay'], ['RESTA 1', 3, 1, 'Le quita 1'], ['GUARDA 9', 4, 9, 'Copia el resultado a la dirección 9'], ['ALTO', 15, 0, 'Detiene la máquina']], bin = i => (PROG[i][1] << 4 | PROG[i][2]).toString(2).padStart(8, '0');
  // Cinta: cada instrucción es una fila de 8 posiciones, perforada = 1
  const cinta = new T.Group(), mP = mat.papel(0xf2e2b4), tiras = PROG.map((p, i) => { const s = K.rectR(1.5, 4.2, .02), h = (y, x, r) => { const q = new T.Path(); q.absarc(x, y, r, 0, TAU, true); s.holes.push(q); }; [...bin(i)].forEach((b, k) => { const y = 1.68 - k * .48; if (b === '1') h(y, 0, .17); }); for (let u = -.55; u < .7; u += .55) h(-.02 + 0, u, .055); const q = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 12 }); q.rotateX(-PI / 2); const m = malla(q, mP); m.visible = false; cinta.add(m); return m; }); g.add(cinta);
  // Tambor magnético
  const tam = cil(1.7, 1.7, 5, new T.MeshPhysicalMaterial({ color: 0x6b3f22, metalness: .55, roughness: .3, clearcoat: .7, bumpMap: K.cepillado([1, 3]), bumpScale: .3 }), 0, 0, 0, 60), bits = [], tg = grupo(tam, cil(1.76, 1.76, .2, alu, 0, 2.6, 0, 60), cil(1.76, 1.76, .2, alu, 0, -2.6, 0, 60), cil(.25, .25, 7, alu)); PROG.forEach((p, i) => [...bin(i)].forEach((b, k) => { const m = mat.luz(b === '1' ? 0xffd43b : 0x3a5570, .1), a = i / 5 * TAU, q = caja(.34, .3, .06, m, .02, Math.sin(a) * 1.73, 2 - k * .56, Math.cos(a) * 1.73); q.rotation.y = a; q.visible = false; q.castShadow = false; tg.add(q); bits.push({ q, i, k, b }); })); tg.rotation.z = PI / 2; const tamb = grupo(tg, ...[-3.1, 3.1].map(x => caja(.5, 4.4, 2.6, gris, .12, x, -.4, 0)), caja(7, .5, 4, gris, .12, 0, -2.4, 0), ...[...Array(8)].map((_, k) => { const q = cil(.09, .14, .7, laton, -(2 - k * .56), 2.15, 0, 12); return q; }), caja(5.6, .3, .5, alu, .06, 0, 2.6, 0)); tamb.position.set(-8, 2.9, 6.3); g.add(tamb);
  let i = 0, f = 0, corre = true, acc = 0, mem = '—', hecho = false; const reset = () => { i = 0; f = 0; acc = 0; mem = '—'; hecho = false; bits.forEach(b => b.q.visible = false); tiras.forEach(t => t.visible = false); };
  const ejecuta = () => { const [, op, n] = PROG[i]; if (op === 1) acc = n; if (op === 2) acc += n; if (op === 3) acc -= n; if (op === 4) mem = acc; bits.filter(b => b.i === i).forEach(b => b.q.visible = true); rel.forEach((r, k) => { const fila = k / 8 | 0, bit = 7 - k % 8; r.on = fila === 0 ? +bin(i)[k % 8] : fila === 1 ? acc >> bit & 1 : fila === 2 ? (mem === '—' ? 0 : mem >> bit & 1) : (i * 37 + k * 11) % 5 === 0; }); };
  return {
    grupo: g, cam: [13, 18, 33], mira: [1, 7, 0], radio: 18.5, etiquetas: [['1. Orden escrita', papel, 1.8], ['2. Ensamblador', [10.2, 9, 0], 1.6], ['3. Cinta en binario', [16.4, 5.6, 0], 2.4], ['Relevadores', [-8, 17.4, -3], 1.4], ['Tambor magnético', [-8, 5.8, 6.3], 1.6]],
    controles: [{ texto: () => corre ? 'Pausar' : 'Continuar', icono: () => corre ? 'bi-pause-fill' : 'bi-play-fill', hacer: () => { corre = !corre; } }, { texto: 'Empezar de nuevo', icono: 'bi-arrow-counterclockwise', hacer: reset }],
    lectura: () => `<b>${PROG[i][0]}</b> → <b>${bin(i).slice(0, 4)} ${bin(i).slice(4)}</b><br>${PROG[i][3]}. Acumulador: <b>${acc}</b> · Dirección 9: <b>${mem}</b>`,
    actualizar(dt) {
      if (corre) f += dt / 4.2; if (f >= 1) { f = 0; hecho = false; i++; if (i === PROG.length) reset(); }
      const u = lim(f / .4, 0, 1), s = u * u * (3 - 2 * u); papel.position.set(3 + s * 6.4, 5.42 + Math.sin(u * PI) * .25 + s * .5, .2); papel.visible = u < .97; if (f > .5 && !hecho) { hecho = true; tiras[i].visible = true; ejecuta(); }
      ficha.pintar('f' + i, (x, w, h) => { x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8fb3d9'; x.lineWidth = 2; for (let y = 60; y < h; y += 48) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.strokeStyle = '#d9534f'; x.beginPath(); x.moveTo(50, 0); x.lineTo(50, h); x.stroke(); x.fillStyle = '#1b2a6b'; x.font = 'italic 700 84px Georgia,serif'; x.textAlign = 'center'; x.fillText(PROG[i][0], w / 2 + 20, h / 2 + 30, w - 80); });
      pan.pintar('p' + i + (f > .4), (x, w, h) => { x.fillStyle = '#08212b'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = f > .4 ? '#ffd43b' : '#6fe0f0'; x.font = '700 92px "Courier New",monospace'; const b = bin(i); x.fillText(f > .4 ? b.slice(0, 4) + ' ' + b.slice(4) : 'LEYENDO', w / 2, h / 2 + 32, w - 30); });
      tiras.forEach((t, k) => { const x = 13.8 + (i - k) * 1.5 + lim((f - .5) / .3, 0, 1) * 1.5 - 1.5; t.position.set(x, 5.5 + (x < 13.6 ? .4 : 0), 0); if (k <= i && hecho || k < i) t.visible = x > 11.6 && x < 19.4; });
      tg.rotateY(dt * 1.6); bits.forEach(b => b.q.material.emissiveIntensity = b.b === '1' ? 1.8 : .35); rel.forEach(r => { r.v = suave(r.v, r.on, 18, dt); r.a.rotation.x = r.v * .22; r.m.emissiveIntensity = .04 + r.v * 2.4; });
    }
  };
}

/* 7 ─ Jean Bartik: programar la ENIAC */
function eniac(K) {
  const { T, mat, grupo, caja, cil, copias, malla, V } = K, g = new T.Group(), neg = mat.pintura(0x1d2126), alu = mat.acero(), pTap = mat.pintura(0x2b3138);
  // 40 paneles en U: 16 + 8 + 16
  const pan = []; for (let i = 0; i < 16; i++) pan.push([-9.4, 11 - i * 1.5, PI / 2]); for (let i = 0; i < 8; i++) pan.push([-7.9 + i * 2.257, -13.4, 0]); for (let i = 0; i < 16; i++) pan.push([9.4, -11.5 + i * 1.5, -PI / 2]);
  const W = i => i >= 16 && i < 24 ? 2.2 : 1.45, H = 6.2, en = (i, u, y, s) => { const [x, z, r] = pan[i]; return [x + Math.cos(r) * u + Math.sin(r) * s, y, z - Math.sin(r) * u + Math.cos(r) * s]; };
  const gP = caja(1, H, 1.3, neg, .06).geometry, gF = caja(.88, 2.3, .06, pTap, .03).geometry; g.add(copias(gP, neg, pan.map((p, i) => ({ p: [p[0], H / 2 + .1, p[1]], r: [0, p[2], 0], s: [W(i), 1, 1] }))), copias(gF, pTap, pan.map((p, i) => ({ p: en(i, 0, 4.6, .67), r: [0, p[2], 0], s: [W(i), 1, 1] }))), copias(gF, pTap, pan.map((p, i) => ({ p: en(i, 0, 1.95, .67), r: [0, p[2], 0], s: [W(i), .9, 1] }))));
  // Perillas, clavijas y luces: décadas de 10 posiciones
  const per = [], cla = [], luc = []; pan.forEach((p, i) => { const w = W(i) * .8; for (let c = 0; c < 4; c++) for (let f = 0; f < 3; f++) per.push({ p: en(i, (c - 1.5) * w / 4, 1.45 + f * .42, .74), r: [PI / 2, 0, 0], s: [1, 1, 1], e: p[2] }); for (let c = 0; c < 6; c++) cla.push({ p: en(i, (c - 2.5) * w / 6, .62, .7), r: [0, p[2], 0] }); for (let d = 0; d < 5; d++) for (let k = 0; k < 10; k++) luc.push({ p: en(i, (d - 2) * w / 5, 3.72 + k * .19, .72), i, d, k }); });
  g.add(copias(new T.SphereGeometry(.085, 12, 8), mat.plastico(0x0c0d0f, .25), per.map(q => q.p)), copias(new T.BoxGeometry(.09, .09, .1), mat.laton(), cla), copias(new T.BoxGeometry(1, .14, 1.34), alu, pan.map((p, i) => ({ p: [p[0], H + .22, p[1]], r: [0, p[2], 0], s: [W(i), 1, 1] }))));
  const mL = new T.MeshBasicMaterial({ toneMapped: false }), foc = copias(new T.SphereGeometry(.058, 8, 6), mL, luc.map(q => q.p)), col = new T.Color(); foc.castShadow = false; luc.forEach((q, j) => foc.setColorAt(j, col.set(0x2a1a10))); g.add(foc);
  const pint = (j, c) => foc.setColorAt(j, col.set(c));
  // Tableros de funciones portátiles y mesa
  [[-4.6, 7.2, .5], [4.6, 7.2, -.5], [0, -8.6, 0]].forEach(([x, z, r]) => { const q = grupo(caja(3, 3.4, .5, neg, .06, 0, 2.7, 0), copias(new T.CylinderGeometry(.07, .07, .1, 10), alu, [...Array(112)].map((_, k) => ({ p: [-1.3 + (k % 14) * .2, 1.4 + (k / 14 | 0) * .37, .28], r: [PI / 2, 0, 0] }))), ...[-1.2, 1.2].map(u => caja(.2, 1, 1.2, neg, .04, u, .55, 0)), ...[-1.2, 1.2].flatMap(u => [-.45, .45].map(v => { const w = cil(.13, .13, .1, mat.goma(0x222222), u, .13, v, 14); w.rotation.z = PI / 2; return w; }))); q.position.set(x, 0, z); q.rotation.y = r; g.add(q); });
  // Cables de programa
  const colC = [0x1a1a1a, 0x7a2d1d, 0x27466b, 0x3a3f2a], cab = []; for (let k = 0; k < 34; k++) { const a = Math.floor(K.azar(0, 38)), b = Math.min(39, a + 1 + Math.floor(K.azar(0, 5))); if ((a < 16) !== (b < 16) || (a < 24) !== (b < 24)) continue; const p = V(...en(a, K.azar(-.4, .4), .62, .78)), q = V(...en(b, K.azar(-.4, .4), .62, .78)), n = V(...en(a, 0, 0, 1)).sub(V(...en(a, 0, 0, 0))), m = p.clone().lerp(q, .5).addScaledVector(n, K.azar(.4, 1)); m.y = K.azar(.12, .4); const c = K.cable([p, p.clone().addScaledVector(n, .3), m, q.clone().addScaledVector(n, .3), q], .045, mat.goma(colC[k % 4]), 30); c.userData.n = c.geometry.index.count; g.add(c); cab.push(c); }
  // Trayectoria balística calculada con resistencia del aire
  const X0 = -7.2, FX = 14.4; let ang = 45, tray = [], jug = 0, fase = 'cables', av = 0, linea = null, dist = 0, alt = 0, ult = 0; const bala = grupo(cil(0, .16, .45, mat.cobre(), 0, .3, 0, 20), cil(.16, .16, .5, mat.acero(), 0, -.15, 0, 20)), mT = new T.MeshBasicMaterial({ color: 0xffc14d, toneMapped: false, transparent: true, opacity: .9 }), suelo = new T.Mesh(new T.PlaneGeometry(FX + 1, .06), new T.MeshBasicMaterial({ color: 0x66d9e8, toneMapped: false, transparent: true, opacity: .7, side: T.DoubleSide })); suelo.position.set(0, 1.5, 0); g.add(bala, suelo);
  const calcula = () => { const v0 = 500, kk = 5.5e-5, h = .02; let x = 0, y = 0, a = ang * PI / 180, vx = v0 * Math.cos(a), vy = v0 * Math.sin(a), t = 0; tray = [[0, 0, 0, a]]; alt = 0; while (t < 200) { const f = (ux, uy) => { const s = Math.hypot(ux, uy); return [-kk * s * ux, -9.81 - kk * s * uy]; }, [ax, ay] = f(vx, vy), mx = vx + ax * h / 2, my = vy + ay * h / 2, [bx, by] = f(mx, my); x += mx * h; y += my * h; vx += bx * h; vy += by * h; t += h; alt = Math.max(alt, y); if (y < 0) break; tray.push([t, x, y, Math.atan2(vy, vx)]); } dist = x; };
  const ESC = 1 / 700, dib = () => { if (linea) { g.remove(linea); linea.geometry.dispose(); } const pts = tray.filter((_, i) => i % 40 === 0).map(p => V(X0 + p[1] * ESC, 1.5 + p[2] * ESC, 0)); linea = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .045, 8), mT); linea.userData.n = linea.geometry.index.count; linea.geometry.setDrawRange(0, 0); g.add(linea); };
  const corre = () => { calcula(); dib(); jug = 0; fase = 'calcula'; }; const conecta = () => { fase = 'cables'; av = 0; linea && linea.geometry.setDrawRange(0, 0); }; calcula(); dib();
  const act = () => tray[Math.min(tray.length - 1, Math.floor(jug * tray.length))];
  return {
    grupo: g, cam: [11, 17, 27], mira: [0, 2.3, -1.5], radio: 15.5, etiquetas: [['Acumuladores: 10 luces por cifra', [-9.4, 6.4, -2], 1.6], ['Cables: el programa', [9, .8, -3], 6.6], ['Tablero de funciones', [4.6, 4.4, 7.2], 1.4], ['40 paneles en U', [0, 6.4, -13.4], 1.8]],
    controles: [{ texto: 'Conectar los cables', icono: 'bi-plug-fill', hacer: conecta }, { texto: 'Calcular la trayectoria', icono: 'bi-play-fill', hacer: corre }, { texto: 'Ángulo de tiro', min: 20, max: 70, paso: 5, unidad: '°', valor: () => ang, hacer: v => { ang = v; corre(); } }],
    lectura: () => { const p = act(); return fase === 'cables' ? `Programar era <b>conectar cables</b> y girar perillas: ${Math.round(av * 100)} %<br><small>Preparar un problema nuevo tomaba días.</small>` : `t = <b>${p[0].toFixed(1)} s</b> · x = <b>${(p[1] / 1000).toFixed(2)} km</b> · altura = <b>${(p[2] / 1000).toFixed(2)} km</b><br><small>${jug >= 1 ? `Cae a ${(dist / 1000).toFixed(2)} km; altura máxima ${(alt / 1000).toFixed(2)} km.` : 'Calcula muchos pasos pequeños, uno tras otro, con la resistencia del aire.'}</small>`; },
    actualizar(dt, t) {
      if (fase === 'cables') { av = Math.min(1, av + dt / 4.5); if (av >= 1) corre(); } else { jug = Math.min(1, jug + dt / 7); } cab.forEach((c, i) => c.geometry.setDrawRange(0, Math.floor(c.userData.n / 6 * lim(av * cab.length - i, 0, 1)) * 6));
      const p = act(); bala.visible = fase !== 'cables'; bala.position.set(X0 + p[1] * ESC, 1.5 + p[2] * ESC, 0); bala.rotation.z = p[3] - PI / 2; if (linea && fase !== 'cables') linea.geometry.setDrawRange(0, Math.floor(linea.userData.n / 6 * jug * .999) * 6);
      if (t - ult > .09) { ult = t; const vivo = fase === 'calcula' && jug < 1, num = [p[0] * 100, p[1], p[2], dist]; luc.forEach((q, j) => { let on; if (fase === 'cables') on = q.i / 40 < av && (q.k === 0); else { const v = Math.floor(num[q.i % 4]) + (vivo ? q.i * 7919 + Math.floor(t * 11) * (q.i % 5 ? 13 : 0) : q.i * 7919 % 97); on = Math.floor(v / Math.pow(10, 4 - q.d)) % 10 === q.k; } pint(j, on ? 0xffa93d : 0x24170e); }); foc.instanceColor.needsUpdate = true; }
    }
  };
}

export const modelos = {
  lovelace: { nombre: 'Ada Lovelace', icono: 'bi-gear-wide-connected', color: '#d6336c', piso: 'madera', titulo: 'El primer programa', sub: 'Nota G para la Máquina Analítica · 1843', texto: 'La máquina era de Charles Babbage; el método paso a paso para que calculara los números de Bernoulli lo publicó Ada. Las <strong>tarjetas perforadas</strong> darían las órdenes, el <strong>almacén</strong> guardaría los números y el <strong>molino</strong> haría las operaciones.', nota: 'Recreación simplificada: la Máquina Analítica nunca se terminó de construir. Los números sí se calculan aquí con fracciones exactas.', crear: analitica },
  wiener: { nombre: 'Norbert Wiener', icono: 'bi-bullseye', color: '#1c7ed6', piso: 'linóleo', contacto: false, titulo: 'Palomilla', sub: 'Carrito con realimentación · 1949', texto: 'Un triciclo con dos fotoceldas que Wiener ideó con Jerome Wiesner y construyó Henry Singleton. Según cómo se conectara, buscaba la luz como una <strong>polilla</strong> o huía de ella como una <strong>chinche</strong>: control por realimentación, la idea central de la cibernética.', nota: 'Forma aproximada, a partir de descripciones. El nombre y la fecha provienen de cyberneticzoo.com.', crear: palomilla },
  rosenblueth: { nombre: 'Arturo Rosenblueth', icono: 'bi-cup-straw', color: '#2f9e44', piso: 'madera', contacto: false, titulo: 'Conducta con propósito', sub: '«Behavior, Purpose and Teleology» · 1943', texto: 'Su aporte es una idea, no un aparato: actuar con un propósito requiere <strong>comparar lo que falta con la meta y corregir</strong>. El artículo usa este ejemplo: llevar un vaso de agua de la mesa a la boca. Si la corrección no se amortigua, la mano oscila y derrama el agua.', nota: 'Representación didáctica con un maniquí articulado. La oscilación sale de una simulación con retraso.', crear: proposito },
  turing: { nombre: 'Alan Turing', icono: 'bi-cpu-fill', color: '#e8590c', piso: 'madera', titulo: 'La máquina de Turing', sub: '«On Computable Numbers» · 1936', texto: 'Una cinta, una cabeza que lee y escribe, y una tabla de reglas. Con solo eso se puede describir <strong>cualquier cálculo</strong> que haga una computadora. Aquí ejecuta un programa que suma 1 a un número binario.', nota: 'Turing la planteó como un modelo matemático, no como un aparato. El aspecto es imaginado; las reglas funcionan de verdad.', crear: turing },
  shannon: { nombre: 'Claude Shannon', icono: 'bi-signpost-split-fill', color: '#7048e8', piso: 'taller', titulo: 'Teseo, el ratón que aprende', sub: 'Laberinto con memoria de relevadores · 1950', texto: 'Un laberinto de 25 casillas con paredes movibles. La primera vez el ratón explora a prueba y error; los relevadores bajo el piso <strong>recuerdan</strong> la salida de cada casilla y la segunda vez llega sin equivocarse. Es la cara práctica de su teoría de la información.', nota: 'El laberinto se genera al azar y la búsqueda es real. El queso solo señala la meta.', crear: teseo },
  booth: { nombre: 'Kathleen Booth', icono: 'bi-code-square', color: '#0c8599', piso: 'linóleo', titulo: 'El lenguaje ensamblador', sub: 'Computadora ARC, Birkbeck College · 1947', texto: 'En lugar de escribir ceros y unos, se escribe una orden corta y el <strong>ensamblador</strong> la traduce a binario. Sigue cada instrucción: de la hoja a la cinta perforada, al tambor y a los relevadores.', nota: 'Las palabras y los códigos son un ejemplo didáctico, no la notación original de Booth. Las máquinas son una recreación.', crear: ensamblador },
  bartik: { nombre: 'Jean Bartik', icono: 'bi-hdd-rack-fill', color: '#e03131', piso: 'taller', contacto: false, titulo: 'Programar la ENIAC', sub: 'Universidad de Pensilvania · 1946', texto: 'No había teclado ni lenguaje: el programa eran <strong>cables y perillas</strong>. Bartik y sus cinco compañeras prepararon así el cálculo de la trayectoria de un proyectil, que se mostró al público en febrero de 1946.', nota: 'Sala a escala aproximada con sus 40 paneles. La trayectoria se integra con resistencia del aire; la velocidad inicial (500 m/s) es un ejemplo.', crear: eniac }
};
