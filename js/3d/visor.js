/* =====================================================================
   js/3d/visor.js · Visor de modelos 3D del Aula Digital
   ---------------------------------------------------------------------
   Uso (la página lo importa solo cuando se va a mostrar un modelo):
     const { crearVisor } = await import('../js/3d/visor.js');
     const v = await crearVisor(contenedor, { modelos, inicial: 'id' });
     v.mostrar('otro');

   Cada modelo: { nombre, icono, color, titulo, sub, texto, nota, piso,
                  crear(K) → { grupo, cam, mira, radio, etiquetas,
                               controles, lectura(), actualizar(dt, t) } }
   K es el juego de herramientas (materiales, texturas y formas).

   · Three.js (libs/three-0.188.0) se descarga al crear el visor.
   · Luz de estudio con reflejos, sombras suaves y calidad adaptable.
   · VR: con visor compatible entra por WebXR; sin él, vista doble para
     lentes de cartón con el giroscopio del celular.
   Autor: Pedro Nequiz · 2026
   ===================================================================== */
export const LIB = new URL('../../libs/three-0.188.0/three-aula.module.min.js', import.meta.url).href;
let quieto = false;
try { quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

const CSS = `
.v3{--c:#e8590c;color:#1e293b}
.v3-chips{display:flex;gap:.45rem;overflow-x:auto;padding:.15rem .1rem .7rem;scrollbar-width:thin}
.v3-chip{flex:0 0 auto;border:2px solid var(--k);color:var(--k);background:#fff;border-radius:999px;padding:.32rem .85rem;font-weight:700;font-size:.86rem;cursor:pointer;transition:transform .2s,box-shadow .2s}
.v3-chip:only-child{display:none}
.v3-chip:hover{transform:translateY(-2px);box-shadow:0 4px 10px rgba(15,23,42,.12)}
.v3-chip[aria-pressed=true]{background:var(--k);color:#fff}
.v3-cuerpo{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:1rem}
@media (max-width:991px){.v3-cuerpo{grid-template-columns:minmax(0,1fr)}}
.v3-esc{position:relative;height:clamp(340px,62vh,600px);border-radius:16px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#3b4a63,#0f172a 75%);box-shadow:0 18px 40px rgba(15,23,42,.28);min-width:0}
.v3-esc canvas{display:block;width:100%!important;height:100%!important;cursor:grab;outline-offset:-4px}
.v3-esc canvas:active{cursor:grabbing}
.v3-esc:fullscreen{height:100vh;border-radius:0}
.v3-barra{position:absolute;top:10px;right:10px;display:flex;flex-direction:column;gap:6px;z-index:2}
.v3-barra button{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.62);backdrop-filter:blur(6px);color:#fff;font-size:1.05rem;line-height:1;cursor:pointer;transition:background .2s}
.v3-barra button:hover{background:rgba(232,89,12,.9)}
.v3-barra button[aria-pressed=true]{background:#e8590c;border-color:#ffb27d}
.v3-tit{position:absolute;left:14px;top:12px;right:64px;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6);pointer-events:none;z-index:1}
.v3-tit b{display:block;font-size:1.08rem;line-height:1.2}.v3-tit span{font-size:.8rem;opacity:.88}
.v3-ayuda{position:absolute;left:12px;bottom:10px;color:#e2e8f0;background:rgba(15,23,42,.6);border-radius:999px;padding:.2rem .75rem;font-size:.74rem;pointer-events:none;z-index:1}
.v3-carga{position:absolute;inset:0;display:flex;flex-direction:column;gap:.7rem;align-items:center;justify-content:center;color:#fff;text-align:center;padding:1rem;background:rgba(15,23,42,.55);z-index:3}
.v3-carga i.gira{width:42px;height:42px;border:4px solid rgba(255,255,255,.25);border-top-color:#ff922b;border-radius:50%;animation:v3g .8s linear infinite}
@keyframes v3g{to{transform:rotate(360deg)}}
.v3-panel{background:#fff;border:1px solid #e2e8f0;border-top:5px solid var(--c);border-radius:16px;padding:1rem 1.1rem;box-shadow:0 4px 10px rgba(15,23,42,.06);font-size:.92rem;min-width:0}
.v3-panel h3{font-size:1.1rem;font-weight:800;margin:0;color:var(--c)}.v3-panel .sub{font-size:.8rem;color:#64748b;margin-bottom:.5rem}
.v3-ctl{display:flex;flex-wrap:wrap;gap:.45rem;margin:.8rem 0;align-items:center}
.v3-ctl button{border:0;border-radius:999px;background:#0f172a;color:#fff;font-weight:600;font-size:.84rem;padding:.42rem .9rem;cursor:pointer}
.v3-ctl button:hover{background:var(--c)}.v3-ctl button[aria-pressed=true]{background:var(--c)}
.v3-ctl label{font-size:.82rem;font-weight:600;display:flex;flex-direction:column;gap:.2rem;flex:1 1 130px}
.v3-ctl select{border:1px solid #cbd5e1;border-radius:10px;padding:.35rem .5rem;font-size:.88rem;background:#fff}
.v3-ctl input[type=range]{accent-color:var(--c);width:100%}
.v3-lec{background:#0f172a;color:#e0f2fe;border-radius:14px;padding:.7rem .95rem;font-size:.88rem;min-height:3.4rem}
.v3-lec b{color:#ffd43b;font-family:'Courier New',monospace;font-size:1.02rem}
.v3-nota{font-size:.78rem;color:#64748b;margin:.7rem 0 0}
.v3 :focus-visible{outline:3px solid #f08c00;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.v3-chip{transition:none}.v3-carga i.gira{animation-duration:2.4s}}
@media print{.v3-esc{display:none}}`;

/* ---------------- Herramientas para construir modelos ---------------- */
export function herramientas(T, renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let sem = 7;
  const azar = (a = 0, b = 1) => { sem = (sem * 16807) % 2147483647; return a + (b - a) * (sem / 2147483647); };
  const lienzo = (w, h, pintar) => { const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h); return c; };
  const textura = (w, h, pintar, o = {}) => {
    const t = new T.CanvasTexture(lienzo(w, h, pintar)); t.anisotropy = aniso;
    if (!o.dato) t.colorSpace = T.SRGBColorSpace;
    if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.rep[0], o.rep[1]); }
    return t;
  };
  const grano = (rep = [1, 1], fuerza = 60) => textura(256, 256, (x, w, h) => {
    const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 200 - azar(0, fuerza); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0);
  }, { dato: 1, rep });
  const cepillado = (rep = [1, 1]) => textura(256, 256, (x, w, h) => {
    x.fillStyle = '#999'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const v = azar(90, 215) | 0; x.strokeStyle = `rgba(${v},${v},${v},.35)`; const y = azar(0, h); x.beginPath(); x.moveTo(azar(-80, w), y); x.lineTo(azar(0, w + 80), y); x.stroke(); }
  }, { dato: 1, rep });
  const vetas = (a, b, rep = [1, 1]) => textura(512, 512, (x, w, h) => {
    x.fillStyle = a; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 230; i++) { const y = azar(0, h), k = azar(2, 9), f = azar(0, 6); x.strokeStyle = b; x.globalAlpha = azar(.04, .28); x.lineWidth = azar(.5, 2.6); x.beginPath(); for (let u = 0; u <= w; u += 32) x.lineTo(u, y + Math.sin(u / w * 6.283 + f) * k); x.stroke(); }
    x.globalAlpha = 1;
  }, { rep });
  const M = (o) => new T.MeshPhysicalMaterial(o);
  const mat = {
    laton: () => M({ color: 0xd0a348, metalness: 1, roughness: .3, roughnessMap: cepillado() }),
    acero: () => M({ color: 0xc9ced6, metalness: 1, roughness: .34, roughnessMap: cepillado() }),
    cromo: () => M({ color: 0xe8ebef, metalness: 1, roughness: .12 }),
    cobre: () => M({ color: 0xc77a4a, metalness: 1, roughness: .28 }),
    hierro: () => M({ color: 0x3b4048, metalness: .85, roughness: .52, bumpMap: grano([3, 3]), bumpScale: .4 }),
    madera: (a = '#8a5a33', b = '#3e2210', rep = [.12, .12]) => { const t = vetas(a, b, rep); return M({ map: t, bumpMap: t, bumpScale: .5, roughness: .5, clearcoat: .35, clearcoatRoughness: .35 }); },
    plastico: (c, r = .42) => M({ color: c, roughness: r, clearcoat: .3, clearcoatRoughness: .3 }),
    pintura: (c) => M({ color: c, roughness: .5, metalness: .25, clearcoat: .5, clearcoatRoughness: .25, bumpMap: grano([4, 4], 30), bumpScale: .15 }),
    goma: (c) => M({ color: c, roughness: .82 }),
    papel: (c = 0xf3e7c9) => M({ color: c, roughness: .9, side: T.DoubleSide }),
    vidrio: (c = 0xffffff, op = .22) => M({ color: c, roughness: .04, transparent: true, opacity: op, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false, side: T.DoubleSide }),
    luz: (c, i = 2) => new T.MeshStandardMaterial({ color: 0x111111, emissive: c, emissiveIntensity: i, roughness: .4 })
  };
  const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const rectR = (w, h, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; r = Math.max(.0001, Math.min(r, a, b)); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
  /** Caja con aristas redondeadas (centrada). */
  const caja = (w, h, d, m, r = .12, x = 0, y = 0, z = 0) => {
    const b = Math.min(r, w / 2.05, h / 2.05, d / 2.05);
    const g = new T.ExtrudeGeometry(rectR(w - 2 * b, h - 2 * b, b * .6), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 4 });
    g.translate(0, 0, -(d - 2 * b) / 2); return malla(g, m, x, y, z);
  };
  const cil = (r1, r2, h, m, x = 0, y = 0, z = 0, seg = 40) => malla(new T.CylinderGeometry(r1, r2, h, seg), m, x, y, z);
  const esfera = (r, m, x = 0, y = 0, z = 0, seg = 32) => malla(new T.SphereGeometry(r, seg, Math.round(seg * .7)), m, x, y, z);
  const torno = (pts, m, x = 0, y = 0, z = 0, seg = 48) => malla(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), m, x, y, z);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  /** Recorrido con esquinas redondeadas que pasa por los puntos dados. */
  const ruta = (pts, r = .4) => {
    const c = new T.CurvePath(), p = pts.map(q => q.isVector3 ? q : V(...q)); let a = p[0];
    for (let i = 1; i < p.length - 1; i++) { const u = p[i - 1].clone().sub(p[i]), v = p[i + 1].clone().sub(p[i]), k = Math.min(r, u.length() / 2.1, v.length() / 2.1), e = p[i].clone().addScaledVector(u.normalize(), k), f = p[i].clone().addScaledVector(v.normalize(), k); c.add(new T.LineCurve3(a, e)); c.add(new T.QuadraticBezierCurve3(e, p[i], f)); a = f; }
    c.add(new T.LineCurve3(a, p[p.length - 1])); return c;
  };
  const alambre = (pts, r, m, esq = .4) => malla(new T.TubeGeometry(ruta(pts, esq), Math.max(24, pts.length * 14), r, 12), m);
  const cable = (pts, r, m, seg = 64) => malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p))), seg, r, 12), m);
  /** Engrane recto, eje en Y. */
  const engrane = (radio, dientes, alto, m, hueco = .2) => {
    const s = new T.Shape(), n = dientes, h = Math.min(.22 * radio, 5.2 * radio / n);
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, p = 6.2832 / n; [[radio - h, 0], [radio - h, .22], [radio, .34], [radio, .66], [radio - h, .78]].forEach(([q, f], k) => { const x = Math.cos(a + p * f) * q, y = Math.sin(a + p * f) * q; (i || k) ? s.lineTo(x, y) : s.moveTo(x, y); }); }
    const o = new T.Path(); o.absarc(0, 0, radio * hueco, 0, 6.2832, true); s.holes.push(o);
    if (radio > 1) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832, q = new T.Path(); q.absarc(Math.cos(a) * radio * .52, Math.sin(a) * radio * .52, radio * .17, 0, 6.2832, true); s.holes.push(q); }
    const g = new T.ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); g.translate(0, -alto / 2, 0); return malla(g, m);
  };
  /** Muchas copias de una misma forma: lista de [x,y,z] u Object3D-like {p,r,s}. */
  const copias = (g, m, lista) => {
    const o = new T.InstancedMesh(g, m, lista.length), d = new T.Object3D();
    lista.forEach((q, i) => { const p = q.p || q; d.position.set(p[0], p[1], p[2]); d.rotation.set(...(q.r || [0, 0, 0])); d.scale.set(...(q.s || [1, 1, 1])); d.updateMatrix(); o.setMatrixAt(i, d.matrix); });
    o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); return o;
  };
  const texto = (t, o = {}) => textura(o.w || 512, o.h || 128, (x, w, h) => {
    if (o.fondo) { x.fillStyle = o.fondo; x.fillRect(0, 0, w, h); }
    x.fillStyle = o.color || '#fff'; x.font = o.fuente || `700 ${h * .5}px "Segoe UI",Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; String(t).split('\n').forEach((l, i, a) => x.fillText(l, w / 2, h * (i + .5) / a.length));
  });
  const plano = (w, h, m, x = 0, y = 0, z = 0) => { const o = malla(new T.PlaneGeometry(w, h), m, x, y, z); o.castShadow = false; return o; };
  /** Superficie cuyo dibujo cambia (pantallas, rótulos). */
  const pantalla = (w, h, px, brillo = 1) => {
    const c = lienzo(px, Math.round(px * h / w), () => {}), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso;
    const m = new T.MeshStandardMaterial({ color: brillo ? 0x000000 : 0xffffff, map: brillo ? null : t, emissive: brillo ? 0xffffff : 0, emissiveMap: brillo ? t : null, emissiveIntensity: brillo, roughness: .25 });
    const o = plano(w, h, m); let antes; o.pintar = (clave, f) => { if (clave === antes) return; antes = clave; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); f(x, c.width, c.height); t.needsUpdate = true; }; return o;
  };
  const grupo = (...h) => { const g = new T.Group(); h.forEach(o => g.add(o)); return g; };
  return { T, V, azar, textura, grano, cepillado, vetas, mat, malla, rectR, caja, cil, esfera, torno, ruta, alambre, cable, engrane, copias, texto, plano, pantalla, grupo, quieto };
}

/* ---------------- Estudio: reflejos, domo y piso ---------------- */
export function reflejos(T, renderer) {
  const s = new T.Scene(), geo = new T.BoxGeometry(1, 1, 1);
  const cuarto = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x505866, side: T.BackSide })); cuarto.scale.set(24, 14, 24); s.add(cuarto);
  const foco = (x, y, z, w, h, d, i, c = 0xffffff) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
  foco(0, 6.8, 0, 9, .1, 9, 9); foco(-11.8, 2, 2, .1, 7, 6, 7, 0xfff0dc); foco(11.8, 2, -3, .1, 6, 8, 4, 0xdce9ff); foco(2, 1.5, 11.8, 7, 5, .1, 4); foco(-4, 3, -11.8, 3, 6, .1, 6); foco(5, 3, -11.8, 1, 7, .1, 7); foco(0, -6.9, 0, 24, .1, 24, .35, 0xb9a994);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .035).texture; p.dispose(); geo.dispose(); return t;
}

export async function crearVisor(host, op) {
  if (!document.getElementById('v3-css')) { const e = document.createElement('style'); e.id = 'v3-css'; e.textContent = CSS; document.head.appendChild(e); }
  const ids = Object.keys(op.modelos);
  host.classList.add('v3');
  host.innerHTML = `<div class="v3-chips" role="group" aria-label="Modelos 3D">${ids.map(i => { const m = op.modelos[i]; return `<button type="button" class="v3-chip" data-m="${i}" style="--k:${m.color}" aria-pressed="false"><i class="bi ${m.icono} me-1" aria-hidden="true"></i>${m.nombre}</button>`; }).join('')}</div>
    <div class="v3-cuerpo"><div class="v3-esc"><div class="v3-tit" aria-hidden="true"></div>
      <div class="v3-barra">
        <button type="button" data-a="girar" title="Giro automático" aria-label="Giro automático"><i class="bi bi-arrow-repeat"></i></button>
        <button type="button" data-a="mas" title="Acercar" aria-label="Acercar"><i class="bi bi-zoom-in"></i></button>
        <button type="button" data-a="menos" title="Alejar" aria-label="Alejar"><i class="bi bi-zoom-out"></i></button>
        <button type="button" data-a="inicio" title="Vista inicial" aria-label="Vista inicial"><i class="bi bi-house-fill"></i></button>
        <button type="button" data-a="etiq" title="Nombres de las partes" aria-label="Nombres de las partes" aria-pressed="true"><i class="bi bi-tags-fill"></i></button>
        <button type="button" data-a="full" title="Pantalla completa" aria-label="Pantalla completa"><i class="bi bi-arrows-fullscreen"></i></button>
        <button type="button" data-a="vr" title="Realidad virtual" aria-label="Realidad virtual"><i class="bi bi-headset-vr"></i></button>
      </div>
      <div class="v3-ayuda">Arrastra para girar · Ctrl + rueda para acercar</div>
      <div class="v3-carga" role="status"><i class="gira"></i><span>Cargando el modelo 3D…</span></div></div>
      <div class="v3-panel" aria-live="off"></div></div>`;
  const q = s => host.querySelector(s), esc = q('.v3-esc'), carga = q('.v3-carga'), panel = q('.v3-panel');
  const fallo = t => { carga.hidden = false; carga.style.display = 'flex'; carga.innerHTML = `<i class="bi bi-exclamation-triangle-fill" style="font-size:2rem;color:#ffa94d"></i><span>${t}</span>`; };

  let T, renderer;
  try { T = await import(LIB); } catch (e) { fallo('No se pudo descargar la vista 3D. Revisa tu conexión y recarga la página.'); throw e; }
  try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { fallo('Este navegador no permite gráficos 3D (WebGL).'); throw e; }
  let pr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pr); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = .92; renderer.outputColorSpace = T.SRGBColorSpace;
  const cv = renderer.domElement; cv.tabIndex = 0; cv.setAttribute('role', 'img'); esc.prepend(cv);
  const K = herramientas(T, renderer);

  const escena = new T.Scene(); escena.environment = reflejos(T, renderer); escena.environmentIntensity = .5;
  const cam = new T.PerspectiveCamera(35, 1, .1, 600), carro = new T.Group(); carro.add(cam); escena.add(carro);
  const domo = new T.Mesh(new T.SphereGeometry(260, 32, 24), new T.MeshBasicMaterial({ side: T.BackSide, toneMapped: false, map: K.textura(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [[0, '#1b2435'], [.36, '#33415a'], [.485, '#66758f'], [.52, '#2a3446'], [1, '#141b28']].forEach(c => g.addColorStop(...c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }) }));
  escena.add(domo);
  const PISOS = { madera: ['#8a5c36', '#3f2411', .62], taller: ['#5a6472', '#333c49', .6], linóleo: ['#9d9786', '#5f5b4f', .6] };
  const borde = K.textura(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, w * .1, w / 2, h / 2, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#bbb'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, { dato: 1 });
  const piso = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshPhysicalMaterial({ transparent: true, alphaMap: borde, roughness: .5, envMapIntensity: .7 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; escena.add(piso);
  const sol = new T.DirectionalLight(0xfff1de, 2.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -.0004; escena.add(sol, sol.target);
  const lado = new T.DirectionalLight(0xbfd4ff, .35), atras = new T.DirectionalLight(0xffffff, .55); escena.add(lado, atras);

  const ctl = new T.OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = .07; ctl.enablePan = false; ctl.autoRotateSpeed = .9; ctl.autoRotate = !quieto; ctl.maxPolarAngle = Math.PI * .495; ctl.enableZoom = false;
  cv.style.touchAction = 'pan-y';
  let mod = null, actual = null, etiq = null, verEtiq = true, visible = true, estereo = null, reloj = 0, prev = 0, lentos = 0, cuadros = 0, lecAntes = '', destruido = false;

  function hacerEtiquetas(lista) {
    const g = new T.Group();
    (lista || []).forEach(([t, ancla, alto = 2, base = 0]) => { // alto: hacia arriba, o [x, y, z]
      const fin = Array.isArray(alto) ? K.V(...alto) : K.V(0, base + alto, 0);
      const fz = '600 34px "Segoe UI",Arial,sans-serif', c = document.createElement('canvas'), x = c.getContext('2d'); x.font = fz;
      c.width = Math.ceil(x.measureText(t).width) + 44; c.height = 58; x.font = fz; x.fillStyle = 'rgba(15,23,42,.88)'; x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; x.beginPath(); x.roundRect(2, 2, c.width - 4, 54, 27); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t, 22, 31);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({ map: tx, sizeAttenuation: false, depthTest: false, toneMapped: false })); s.scale.set(.034 * c.width / c.height, .034, 1); s.renderOrder = 20;
      const l = new T.Line(new T.BufferGeometry().setFromPoints([K.V(0, base, 0), fin]), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthTest: false })); l.renderOrder = 19;
      const n = new T.Group(); s.position.copy(fin); n.add(l, s); n.userData.ancla = ancla; g.add(n);
    });
    g.visible = verEtiq; return g;
  }
  function moverEtiquetas() { if (!etiq || !verEtiq) return; const e = cam.aspect < .8 ? .7 : cam.aspect < 1.3 ? .88 : 1; etiq.children.forEach(n => { const s = n.children[1], c = s.material.map.image; s.scale.set(.034 * e * c.width / c.height, .034 * e, 1); const a = n.userData.ancla; a.isObject3D ? a.getWorldPosition(n.position) : n.position.copy(a.isVector3 ? a : K.V(...a)); }); }
  function soltar(o) { o.traverse(n => { n.geometry && n.geometry.dispose(); [].concat(n.material || []).forEach(m => { Object.values(m).forEach(v => v && v.isTexture && v !== borde && v.dispose()); m.dispose(); }); n.isInstancedMesh && n.dispose(); }); }

  function vistaInicial() {
    const m = mod, f = Math.min(2.2, Math.max(1, 1.5 / cam.aspect)), mira = K.V(...m.mira);
    ctl.target.copy(mira); cam.position.copy(K.V(...m.cam)).sub(mira).multiplyScalar(f * 1.22).add(mira); ctl.minDistance = m.radio * .35; ctl.maxDistance = m.radio * 6.5; ctl.update();
  }
  function luces(m) {
    const r = m.radio, c = K.V(...m.mira); sol.position.set(c.x - r * 1.1, r * 2.4, c.z + r * 1.5); sol.target.position.copy(c); lado.position.set(r * 2, r, r); atras.position.set(-r, r * 1.6, -r * 2);
    const s = sol.shadow.camera; s.left = s.bottom = -r * 1.45; s.right = s.top = r * 1.45; s.near = r * .2; s.far = r * 7; s.updateProjectionMatrix(); sol.shadow.normalBias = r * .0025; cam.near = r * .02; cam.far = 700; cam.updateProjectionMatrix();
    piso.scale.setScalar(Math.min(240, r * 7));
  }
  function pintarPiso(tipo) {
    const [a, b, rg] = PISOS[tipo] || PISOS.madera, m = piso.material; m.map && m.map.dispose(); m.map = tipo === 'madera' || !PISOS[tipo] ? K.vetas(a, b, [13, 13]) : K.textura(256, 256, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { x.fillStyle = K.azar() > .5 ? b : '#fff'; x.globalAlpha = K.azar(.03, .14); x.fillRect(K.azar(0, w), K.azar(0, h), K.azar(1, 4), K.azar(1, 3)); } x.globalAlpha = 1; }, { rep: [16, 16] }); m.roughness = rg; m.envMapIntensity = .55; m.needsUpdate = true;
  }
  // Oscurece el piso justo debajo del modelo (sombra de contacto).
  function contacto(g) {
    const c = new T.Box3().setFromObject(g), s = c.getSize(K.V(0, 0, 0)), m = c.getCenter(K.V(0, 0, 0)), w = s.x * 1.3, d = s.z * 1.3;
    const t = K.textura(256, 256, (x, a, b) => { x.filter = 'blur(16px)'; x.fillStyle = '#fff'; x.fillRect(a * .13, b * .13, a * .74, b * .74); }, { dato: 1 }), p = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: 0x000000, alphaMap: t, transparent: true, opacity: .42, depthWrite: false, toneMapped: false }));
    p.rotation.x = -Math.PI / 2; p.position.set(m.x, mod.radio * .002, m.z); p.renderOrder = -1; g.add(p);
  }
  function pintarPanel(D) {
    panel.style.setProperty('--c', D.color); q('.v3-tit').innerHTML = `<b>${D.titulo}</b><span>${D.sub}</span>`;
    panel.innerHTML = `<h3>${D.titulo}</h3><div class="sub">${D.sub}</div><div>${D.texto}</div><div class="v3-ctl"></div><div class="v3-lec" role="status"></div>${D.nota ? `<p class="v3-nota"><i class="bi bi-info-circle me-1"></i>${D.nota}</p>` : ''}`;
    const caja = panel.querySelector('.v3-ctl'); lecAntes = '';
    (mod.controles || []).forEach(c => {
      if (c.opciones || c.max !== undefined) {
        const l = document.createElement('label'), e = document.createElement(c.opciones ? 'select' : 'input'), n = document.createElement('span');
        const rot = () => n.textContent = c.texto + (c.opciones ? '' : `: ${c.valor()}${c.unidad || ''}`);
        if (c.opciones) e.innerHTML = c.opciones.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); else Object.assign(e, { type: 'range', min: c.min, max: c.max, step: c.paso || 1 });
        e.value = c.valor(); rot(); e.addEventListener('input', () => { c.hacer(c.opciones ? e.value : +e.value); rot(); }); l.append(n, e); caja.append(l);
      } else {
        const b = document.createElement('button'); b.type = 'button'; const rot = () => { b.innerHTML = `<i class="bi ${typeof c.icono === 'function' ? c.icono() : c.icono} me-1"></i>${typeof c.texto === 'function' ? c.texto() : c.texto}`; if (c.activo) b.setAttribute('aria-pressed', String(!!c.activo())); };
        rot(); b._rot = rot; b.addEventListener('click', () => { c.hacer(); caja.querySelectorAll('button').forEach(o => o._rot()); }); caja.append(b);
      }
    });
    if (!caja.children.length) caja.remove();
  }
  function lectura() { if (!mod || !mod.lectura) return; const h = mod.lectura(); if (h !== lecAntes) { lecAntes = h; const e = panel.querySelector('.v3-lec'); if (e) e.innerHTML = h; } }

  function mostrar(id) {
    if (!op.modelos[id] || id === actual) return; const D = op.modelos[id];
    if (mod) { escena.remove(mod.grupo, etiq); soltar(mod.grupo); soltar(etiq); }
    try { mod = D.crear(K); } catch (e) { fallo('No se pudo construir este modelo.'); throw e; }
    actual = id; if (D.contacto !== false) contacto(mod.grupo); escena.add(mod.grupo); etiq = hacerEtiquetas(mod.etiquetas); escena.add(etiq);
    pintarPiso(D.piso); luces(mod); medir(); vistaInicial(); pintarPanel(D); cv.setAttribute('aria-label', `Modelo 3D: ${D.titulo}. Usa las flechas para girarlo y + o − para acercar.`);
    host.querySelectorAll('.v3-chip').forEach(b => { const s = b.dataset.m === id; b.setAttribute('aria-pressed', String(s)); if (s) b.parentElement.scrollTo({ left: b.offsetLeft - 60, behavior: quieto ? 'auto' : 'smooth' }); });
    mod.actualizar && mod.actualizar(.016, reloj); moverEtiquetas(); lectura(); op.alCambiar && op.alCambiar(id);
  }

  function medir() { const w = esc.clientWidth, h = esc.clientHeight; if (!w || !h || renderer.xr.isPresenting) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(() => { const a = cam.aspect; medir(); if (mod && Math.abs(a - cam.aspect) > .25) vistaInicial(); }).observe(esc);

  function dibujar() {
    if (!estereo || renderer.xr.isPresenting) return renderer.render(escena, cam);
    const w = esc.clientWidth, h = esc.clientHeight; escena.updateMatrixWorld(); cam.updateMatrixWorld(); estereo.aspect = .5; estereo.eyeSep = mod.radio * .055; cam.focus = cam.position.distanceTo(ctl.target); estereo.update(cam);
    renderer.setScissorTest(true); [[0, estereo.cameraL], [w / 2, estereo.cameraR]].forEach(([x, c]) => { renderer.setScissor(x, 0, w / 2, h); renderer.setViewport(x, 0, w / 2, h); renderer.render(escena, c); }); renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
  }
  function cuadro(ms) {
    const crudo = (ms - prev) / 1000, dt = Math.min(.05, Math.max(.001, crudo)); prev = ms; if (!mod) return; reloj += dt;
    mod.actualizar && mod.actualizar(dt, reloj); if (!renderer.xr.isPresenting) ctl.update(dt); moverEtiquetas(); dibujar(); if (++cuadros % 6 === 0) lectura();
    // Si el equipo va lento se baja la resolución antes que la fluidez.
    if (crudo < .5 && !renderer.xr.isPresenting) { lentos = crudo > .042 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 24 && pr > .75) { lentos = 0; pr = Math.max(.75, pr * .75); renderer.setPixelRatio(pr); medir(); if (sol.shadow.mapSize.x > 1024) { sol.shadow.mapSize.set(1024, 1024); sol.shadow.map && sol.shadow.map.dispose(); sol.shadow.map = null; } } }
  }
  const marcha = () => { const si = visible && !document.hidden && !destruido; if (si) prev = performance.now(); renderer.setAnimationLoop(si || renderer.xr.isPresenting ? cuadro : null); };
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; marcha(); }, { rootMargin: '80px' }).observe(esc);
  document.addEventListener('visibilitychange', marcha);

  /* ---------------- Botones, teclado y VR ---------------- */
  const acercar = k => { const d = cam.position.clone().sub(ctl.target); d.setLength(Math.min(ctl.maxDistance, Math.max(ctl.minDistance, d.length() * k))); cam.position.copy(ctl.target).add(d); };
  const orbitar = (a, b) => { const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)); s.theta += a; s.phi = Math.min(ctl.maxPolarAngle, Math.max(.15, s.phi + b)); cam.position.copy(ctl.target).add(new T.Vector3().setFromSpherical(s)); };
  const boton = a => q(`[data-a=${a}]`), marca = (a, v) => boton(a).setAttribute('aria-pressed', String(v)); marca('girar', ctl.autoRotate);
  let giro0 = null; const alGirar = e => { if (e.alpha === null) return; if (!giro0) giro0 = { a: e.alpha, g: e.gamma }; let da = e.alpha - giro0.a; if (da > 180) da -= 360; if (da < -180) da += 360; orbitar(da * .017, 0); giro0.a = e.alpha; };
  async function verVR() {
    let xr = false; try { xr = navigator.xr && await navigator.xr.isSessionSupported('immersive-vr'); } catch (e) {}
    if (xr) {
      try {
        const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }), p = cam.position.clone(), r = mod.radio;
        renderer.xr.enabled = true; await renderer.xr.setSession(s);
        // El modelo se ve como una maqueta de ~1.2 m frente a la persona.
        carro.scale.setScalar(r / .6); carro.position.set(ctl.target.x, ctl.target.y - 1.25 * r / .6, ctl.target.z + 1.5 * r / .6); marca('vr', true); marcha();
        s.addEventListener('end', () => { renderer.xr.enabled = false; carro.scale.setScalar(1); carro.position.set(0, 0, 0); cam.position.copy(p); cam.scale.setScalar(1); marca('vr', false); luces(mod); medir(); vistaInicial(); marcha(); });
      } catch (e) { console.warn('[visor 3D] VR', e); }
      return;
    }
    if (estereo) return salirDoble();
    estereo = new T.StereoCamera(); marca('vr', true); if (!document.fullscreenElement) esc.requestFullscreen && esc.requestFullscreen().catch(() => {});
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) {}
    giro0 = null; if (matchMedia('(pointer:coarse)').matches) { ctl.autoRotate = false; marca('girar', false); addEventListener('deviceorientation', alGirar); }
  }
  function salirDoble() { estereo = null; marca('vr', false); removeEventListener('deviceorientation', alGirar); }
  q('.v3-barra').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !mod) return;
    ({ girar() { ctl.autoRotate = !ctl.autoRotate; marca('girar', ctl.autoRotate); }, mas: () => acercar(.8), menos: () => acercar(1.25), inicio: vistaInicial, etiq() { verEtiq = !verEtiq; etiq.visible = verEtiq; marca('etiq', verEtiq); }, full() { document.fullscreenElement ? document.exitFullscreen() : esc.requestFullscreen && esc.requestFullscreen().catch(() => {}); }, vr: verVR })[b.dataset.a]();
  });
  document.addEventListener('fullscreenchange', () => { const f = document.fullscreenElement === esc; cv.style.touchAction = f ? 'none' : 'pan-y'; marca('full', f); if (!f && estereo) salirDoble(); });
  cv.addEventListener('wheel', e => { if (e.ctrlKey || document.fullscreenElement === esc) { e.preventDefault(); acercar(e.deltaY > 0 ? 1.1 : .9); } }, { passive: false });
  cv.addEventListener('keydown', e => { const f = { ArrowLeft: () => orbitar(-.15, 0), ArrowRight: () => orbitar(.15, 0), ArrowUp: () => orbitar(0, -.1), ArrowDown: () => orbitar(0, .1), '+': () => acercar(.85), '-': () => acercar(1.18) }[e.key]; if (f) { e.preventDefault(); f(); } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); renderer.setAnimationLoop(null); fallo('El equipo detuvo los gráficos 3D. Recarga la página para volver a verlos.'); });
  q('.v3-chips').addEventListener('click', e => { const b = e.target.closest('.v3-chip'); if (b) mostrar(b.dataset.m); });

  mostrar(ids.includes(op.inicial) ? op.inicial : ids[0]);
  await new Promise(r => requestAnimationFrame(r)); dibujar(); carga.style.display = 'none'; marcha();
  return { mostrar, actual: () => actual, refrescar: () => { const D = op.modelos[actual]; pintarPanel(D); lectura(); }, _: { cam, ctl, modelo: () => mod, renderer, vistaInicial, cuadro } };
}
