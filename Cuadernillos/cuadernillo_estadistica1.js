/* Código de cuadernillo_estadistica1.html, separado del HTML para que el navegador lo guarde y no lo vuelva a compilar en cada visita. Autor: Pedro Nequiz · 2026 */
'use strict';
/* =====================================================================
   NÚCLEO (funciones puras, sin DOM): estadística, fracciones, conteo, datos
   ===================================================================== */
const sum = a => a.reduce((s, x) => s + x, 0);
const mean = a => sum(a) / a.length;
const sortN = a => [...a].sort((x, y) => x - y);
const median = a => { const s = sortN(a), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function modesOf(a) {
  const c = new Map(); a.forEach(x => c.set(x, (c.get(x) || 0) + 1));
  const mx = Math.max(...c.values());
  return { f: mx, vals: mx === 1 ? [] : [...c].filter(([, v]) => v === mx).map(([k]) => k).sort((x, y) => x - y) };
}
const decs = x => { const s = String(+x); const i = s.indexOf('.'); return i < 0 ? 0 : Math.min(6, s.length - i - 1); };
const ceilTo = (x, d) => { const p = 10 ** d; return Math.ceil(x * p - 1e-9) / p; };
const roundTo = (x, d) => { const p = 10 ** d; return Math.round((x + Number.EPSILON) * p) / p; };
const fmt = (x, d = 2) => (x === null || x === undefined || Number.isNaN(x)) ? '—' :
  (Object.is(roundTo(x, d), -0) ? 0 : roundTo(x, d)).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
/* formato "limpio": quita ceros sobrantes */
const fc = (x, d = 2) => (x === null || x === undefined || Number.isNaN(x)) ? '—' :
  roundTo(x, d).toLocaleString('es-MX', { maximumFractionDigits: d });
const pct = (x, d = 2) => fmt(x * 100, d) + '%';

/* ---------- fracciones ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function frac(n, d) { const g = gcd(n, d); return { n: n / g, d: d / g, raw: [n, d] }; }
const fstr = (n, d) => { const f = frac(n, d); return f.d === 1 ? String(f.n) : f.n + '/' + f.d; };
const ftex = (n, d) => { const f = frac(n, d); return f.d === 1 ? String(f.n) : `\\frac{${f.n}}{${f.d}}`; };
const ftexRaw = (n, d) => `\\frac{${n}}{${d}}`;

/* ---------- conteo (BigInt exacto) ---------- */
const fact = n => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
const nPr = (n, r) => { let x = 1n; for (let i = 0; i < r; i++) x *= BigInt(n - i); return x; };
const nCr = (n, r) => { if (r < 0 || r > n) return 0n; r = Math.min(r, n - r); let x = 1n; for (let i = 1; i <= r; i++) x = x * BigInt(n - r + i) / BigInt(i); return x; };
const big = x => BigInt(x).toLocaleString('es-MX');
const bigFrac = (a, b) => { // fracción reducida con BigInt
  const g = (x, y) => { while (y) [x, y] = [y, x % y]; return x; };
  const d = g(a, b); return { n: a / d, d: b / d, raw: [a, b] };
};
const bfs = (a, b) => { const f = bigFrac(BigInt(a), BigInt(b)); return f.d === 1n ? f.n.toLocaleString('es-MX') : `${f.n.toLocaleString('es-MX')}/${f.d.toLocaleString('es-MX')}`; };
const bftex = (a, b) => { const f = bigFrac(BigInt(a), BigInt(b)); return f.d === 1n ? f.n.toString() : `\\frac{${f.n}}{${f.d}}`; };
const bdec = (a, b, d = 4) => fmt(Number(BigInt(a) * 10n ** 12n / BigInt(b)) / 1e12, d);

/* ---------- distribución de frecuencias ---------- */
/* conv: 'semi' = [a,b) (último cerrado) · 'semiD' = (a,b] (primero cerrado) · 'incl' = límites incluidos (discretos) */
function pickWidth(range, k, conv, dp) {
  const raw = range / k;
  if (conv === 'incl') return Math.max(1, Math.ceil(raw - 1e-9));
  if (decs(roundTo(raw, 6)) <= 2 && Math.abs(roundTo(raw, 2) - raw) < 1e-9) return roundTo(raw, 2); // fracción "pura"
  return ceilTo(raw, Math.max(1, Math.min(2, dp)) || 1);                                           // se redondea hacia arriba
}
function buildDist(data, o) {
  const k = o.k, conv = o.conv || 'semi';
  const s = sortN(data), n = s.length, mn = s[0], mx = s[n - 1], range = mx - mn;
  const dp = Math.max(...data.map(decs));
  const w = o.width != null ? o.width : pickWidth(range, k, conv, dp);
  const start = o.start != null ? o.start : mn;
  const sc = 10 ** Math.min(6, Math.max(dp, decs(w), decs(start)));
  const I = x => Math.round(x * sc), W = I(w), S = I(start);
  const lims = [];
  for (let i = 0; i < k; i++) {
    const lo = (S + i * W) / sc; let hi = (S + (i + 1) * W) / sc;
    lims.push({ lo, hi });
  }
  if (conv === 'incl') {
    lims.forEach((c, i) => { c.hi = i === k - 1 ? Math.max(c.lo + w - 1, mx) : c.lo + w - 1; });
    // límites reales (fronteras) de cada clase
    lims.forEach(c => { c.rlo = c.lo - 0.5; c.rhi = c.hi + 0.5; });
  } else {
    if (o.capLast !== false && !o.width) lims[k - 1].hi = Math.max(Math.min(lims[k - 1].hi, mx), mx);
    lims.forEach(c => { c.rlo = c.lo; c.rhi = c.hi; });
  }
  const f = new Array(k).fill(0), members = lims.map(() => []);
  s.forEach(x => {
    let idx = -1;
    for (let i = 0; i < k; i++) {
      const c = lims[i], X = I(x);
      let ok;
      if (conv === 'incl') ok = X >= I(c.lo) && X <= I(c.hi);
      else if (conv === 'semiD') ok = (i === 0 ? X >= I(c.lo) : X > I(c.lo)) && X <= I(c.hi);
      else ok = X >= I(c.lo) && (i === k - 1 ? X <= I(c.hi) : X < I(c.hi));
      if (ok) { idx = i; break; }
    }
    if (idx >= 0) { f[idx]++; members[idx].push(x); }
  });
  const Fa = []; let acc = 0; f.forEach(v => Fa.push(acc += v));
  const total = acc;
  return {
    n, total, min: mn, max: mx, range, k, conv, dp, ti: range / k, w, lims, f, members, Fa,
    fr: f.map(v => v / n * 100), Fra: Fa.map(v => v / n * 100),
    xm: lims.map(c => (c.lo + c.hi) / 2), c: lims.map(c => roundTo(c.rhi - c.rlo, 6)),
    s
  };
}
function groupedStats(D) {
  const { f, xm, lims, Fa, n } = D;
  const mu = sum(f.map((v, i) => v * xm[i])) / n;
  const dev = xm.map(x => x - mu);
  const dm = sum(f.map((v, i) => v * Math.abs(dev[i]))) / n;
  const ss = sum(f.map((v, i) => v * dev[i] * dev[i]));
  const sx2 = sum(f.map((v, i) => v * xm[i] * xm[i]));
  const half = n / 2; let mi = Fa.findIndex(v => v >= half); if (mi < 0) mi = f.length - 1;
  const Fprev = mi ? Fa[mi - 1] : 0, cw = D.c[mi];
  const med = lims[mi].rlo + ((half - Fprev) / f[mi]) * cw;
  // moda: alturas h = f/c (sirve para amplitudes iguales y distintas)
  const h = f.map((v, i) => v / D.c[i]), hmax = Math.max(...h);
  const modalIdx = h.map((v, i) => Math.abs(v - hmax) < 1e-12 ? i : -1).filter(i => i >= 0);
  const modes = modalIdx.map(i => {
    const d1 = h[i] - (i ? h[i - 1] : 0), d2 = h[i] - (i < h.length - 1 ? h[i + 1] : 0);
    return { i, L: lims[i].rlo, d1, d2, c: D.c[i], val: lims[i].rlo + d1 / (d1 + d2) * D.c[i] };
  });
  return {
    mean: mu, dev, dm, ss, sx2, varP: ss / n, varS: ss / (n - 1), sdP: Math.sqrt(ss / n), sdS: Math.sqrt(ss / (n - 1)),
    varAlt: sx2 / n - mu * mu, medIdx: mi, medL: lims[mi].rlo, medFprev: Fprev, medF: f[mi], medC: cw, median: med, half, modes, h
  };
}
function sturges(n) { return { k: 1 + 3.32 * Math.log10(n), kExact: 1 + Math.log2(n), sqrt: Math.sqrt(n) }; }

/* ---------- posición (cuartiles, deciles, percentiles) con L = k(N+1)/100 ---------- */
function percentile(data, p) {
  const s = sortN(data), N = s.length, L = p * (N + 1) / 100;
  if (L <= 1) return { L, lo: 1, hi: 1, frac: 0, val: s[0] };
  if (L >= N) return { L, lo: N, hi: N, frac: 0, val: s[N - 1] };
  const lo = Math.floor(L), fr = L - lo;
  return { L, lo, hi: lo + 1, frac: fr, val: s[lo - 1] + fr * (s[lo] - s[lo - 1]) };
}
function fiveNum(data) {
  const s = sortN(data), q1 = percentile(s, 25).val, q2 = percentile(s, 50).val, q3 = percentile(s, 75).val;
  const iqr = q3 - q1, lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
  const out = s.filter(x => x < lf || x > uf), inn = s.filter(x => x >= lf && x <= uf);
  return { min: s[0], q1, q2, q3, max: s[s.length - 1], iqr, lf, uf, out, wlo: inn[0], whi: inn[inn.length - 1], s };
}

/* ---------- regresión y correlación ---------- */
function regress(xs, ys) {
  const n = xs.length, sx = sum(xs), sy = sum(ys);
  const sxy = sum(xs.map((x, i) => x * ys[i])), sx2 = sum(xs.map(x => x * x)), sy2 = sum(ys.map(y => y * y));
  const num = n * sxy - sx * sy, dx = n * sx2 - sx * sx, dy = n * sy2 - sy * sy;
  const r = num / Math.sqrt(dx * dy), m = num / dx, b = (sy - m * sx) / n;
  const xb = sx / n, yb = sy / n;
  const cross = sum(xs.map((x, i) => (x - xb) * (ys[i] - yb)));
  const m2 = num / dy, b2 = (sx - m2 * sy) / n;  // regresión de X sobre Y
  return { n, sx, sy, sxy, sx2, sy2, num, dx, dy, r, m, b, xb, yb, cross, covS: cross / (n - 1), covP: cross / n, m2, b2, r2: r * r };
}
function strength(r) {
  const a = Math.abs(r);
  const t = a >= 0.95 ? 'muy fuerte' : a >= 0.8 ? 'fuerte' : a >= 0.5 ? 'moderada' : a >= 0.2 ? 'débil' : 'casi nula';
  return a < 0.2 ? 'casi nula (no hay relación lineal)' : `${t} ${r > 0 ? 'positiva' : 'negativa'}`;
}

/* ---------- tablas de contingencia ---------- */
function contingency(rows) { // rows: matriz de conteos
  const R = rows.map(sum), Cc = rows[0].map((_, j) => sum(rows.map(r => r[j]))), T = sum(R);
  return { rows, R, C: Cc, T };
}

/* ---------- espacios muestrales ---------- */
const dice2 = () => { const o = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) o.push([a, b]); return o; };
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
const coinsOmega = n => { let o = ['']; for (let i = 0; i < n; i++) o = o.flatMap(x => [x + 'A', x + 'S']); return o; }; // A = águila, S = sol

/* ---------- mapa logístico (anexo caos) ---------- */
function logistic(x0, r, n) { const o = [x0]; for (let i = 0; i < n; i++) { const x = o[o.length - 1]; o.push(r * x * (1 - x)); } return o; }

/* =====================================================================
   DATOS DEL CUADERNILLO (tabla del grupo, p. 7)
   ===================================================================== */
const DATA = {
  estatura: [152,152,152,153,154,154,154,154,155,156,156,156,156,157,158,158,158,159,160,160,160,160,161,162,163,163,163,164,164,164,164,165,167,168,168,168,169,169,170,170,171,172,172,176,177,179,180],
  peso: [44,46,47,47,46,46,50,50,51,52,53,53,54,54,54,54,55,55,55,55,56,56,57,57,57,58,58,59,59,60,60,61,61,62,63,63,63,54,65,67,67,66,70,70,70,73,81],
  edad: [192,192,198,199,199,199,200,200,202,202,202,202,203,203,204,204,204,204,204,204,205,205,206,206,206,206,206,206,207,208,209,209,209,209,210,210,211,212,212,212,215,215,216,217,218,219,221,232],
  tiempo: [10,15,15,16,20,20,20,20,23,23,24,26,28,30,35,36,40,40,41,42,42,43,45,46,47,50,53,60,70,72,73,76,80,83,90,100,100,103,104,104,120,120,132,144,153,170],
  nint: [2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,6,7,8,8,9,10],
  color: ['Azul','Azul','Azul','Azul','Azul','Azul','Blanco','Blanco','Blanco','Blanco','Café',...Array(36).fill('Negro'),'Rosa'],
  ingreso: [58,75,92,98,100,125,150,164,167,171,188,202,208,250,250,258,267,300,300,383,400,400,400,439,500,500,509,500,500,670,700,800,858],
  dinero: [20,20,35,40,40,40,40,50,50,50,50,50,50,50,60,70,80,80,80,85,88,...Array(15).fill(100),120,130,140,150,160,170,180,190,200,200],
  evaext: [...Array(36).fill(0),...Array(7).fill(1),2,2,2,2,15],
  novios: [1,1,1,1,1,1,1,1,1,0,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,4,4,5,6,6,7,8,10,12,12,13],
  promedio: [6.00,7.00,7.23,7.29,7.38,7.38,7.40,7.40,7.70,7.72,7.98,8.00,8.17,8.17,8.17,8.18,8.26,8.30,8.30,8.31,8.39,8.40,8.40,8.47,8.48,8.50,8.50,8.55,8.56,8.60,8.69,8.69,8.70,8.74,8.90,8.90,8.96,9.04,9.08,9.08,9.20,9.34,9.39,9.40,9.47,9.69,9.73,9.82],
  palabras: [54,61,68,69,70,71,80,80,81,82,86,86,87,88,89,90,91,91,92,93,94,94,98,99,99,100,100,100,102,102,106,106,107,107,109,110,111,113,115,118,120,122,123,123,125,128,134],
  calif: [50,53,55,56,57,59,61,62,62,63,63,64,64,66,66,67,67,68,69,69,71,72,72,73,73,74,74,75,76,76,77,77,77,77,78,78,78,80,81,81,82,82,82,83,83,84,84,86,86,87,88,88,90,91,92,92,93,94,98,100]
};
/* metadatos de variables: tipo y unidad (clasificación del cuadernillo) */
const VARS = [
  { k: 'calif', n: 'Calificaciones', u: 'pts', t: 'Cuantitativa discreta', d: 0, ic: '📝' },
  { k: 'estatura', n: 'Estatura', u: 'cm', t: 'Cuantitativa continua', d: 0, ic: '📏' },
  { k: 'peso', n: 'Peso', u: 'kg', t: 'Cuantitativa continua', d: 0, ic: '⚖️' },
  { k: 'edad', n: 'Edad', u: 'meses', t: 'Cuantitativa discreta', d: 0, ic: '🎂' },
  { k: 'tiempo', n: 'Tiempo para llegar', u: 'min', t: 'Cuantitativa continua', d: 0, ic: '🚌' },
  { k: 'nint', n: 'No. de integrantes', u: 'personas', t: 'Cuantitativa discreta', d: 0, ic: '👨‍👩‍👧' },
  { k: 'color', n: 'Color favorito', u: '', t: 'Cualitativa nominal', d: 0, ic: '🎨' },
  { k: 'ingreso', n: 'Ingreso familiar', u: 'cientos de pesos', t: 'Cuantitativa continua', d: 0, ic: '💵' },
  { k: 'dinero', n: 'Dinero diario', u: 'pesos', t: 'Cuantitativa continua', d: 0, ic: '🪙' },
  { k: 'evaext', n: 'Evaluaciones extraordinarias', u: 'materias', t: 'Cuantitativa discreta', d: 0, ic: '📚' },
  { k: 'novios', n: 'Novi@s que has tenido', u: 'personas', t: 'Cuantitativa discreta', d: 0, ic: '💘' },
  { k: 'promedio', n: 'Promedio', u: 'pts', t: 'Cuantitativa continua', d: 2, ic: '⭐' },
  { k: 'palabras', n: 'Palabras por minuto', u: 'ppm', t: 'Cuantitativa discreta', d: 0, ic: '⌨️' }
];

/* ---------- aviso v2: n distinta por variable y datos a verificar (no se cambian los valores) ---------- */
const DATOS_X = `<div class="pn amber rv"><h3><span class="ico">⚠️</span>Sobre los datos del grupo X (pág. 7 del cuadernillo)</h3>
<p>El grupo X no contestó todas las preguntas: cada variable tiene su propio <b>n</b> porque hay respuestas faltantes. Por eso <b>no</b> uses el mismo n para todas las variables.</p>
<p class="mono sub">calificaciones 60 · estatura 47 · peso 47 · palabras 47 · edad 48 · nint 48 · promedio 48 · color 48 · tiempo 46 · dinero 46 · novios 42 · ingreso 33</p>
<p>⚠️ <b>Dato a verificar — peso:</b> en la lista original hay un <b>54</b> entre 63 y 65 (posición 38 de 47) que rompe el orden; si fuera 64, la media pasaría de 57.74 a 57.96. ⚠️ <b>Dato a verificar — ingreso:</b> hay un <b>509</b> entre dos 500 (posición 27 de 33). <b>Los cálculos de esta página siguen usando los valores originales (54 y 509)</b>; verifícalos con tu profesor antes de corregirlos.</p></div>`;

/* =====================================================================
   BANCO DE GRÁFICAS Y DATASETS DE LOS EJEMPLOS DEL CUADERNILLO
   ===================================================================== */
const EJ = {
  goles: [6,3,6,3,5,7,4,6,5,3,4,4,5,1,0,3,2,2,1,1],
  pearsonNinos: { x: [86,123,74,106,118,99], y: [12,24,9,17,21,16] },
  tienda: { x: [1,3,5,10,12,15,24], y: [55,52,48,36,32,30,25] },
  hierro: { x: [2.8,3.0,3.2,3.2,3.4], y: [27,30,30,34,36] },
  tareaA: { x: [15,0,8,1,3,12,5], y: [6.7,9.5,8.3,9.6,8.1,6.9,7.4] },
  tareaB: { x: [1.5,11,9,15,7], y: [187,593,325,1024,280] },
  soporte12: [15,22,12,18,55,25,30,20,28,16,24,32],
  sets4: { a: [11,12,13,14,15,15,16,17,18,19], b: [6,8,10,12,14,16,18,20,22,24], c: [7,10,11,12,13,16,18,19,20,24], d: [2,2,7,8,16,18,20,22,25,30] },
  planteles: { cols: ['Azcapotzalco', 'Naucalpan', 'Vallejo', 'Oriente', 'Sur'], rows: ['Derecho', 'Médico Cirujano', 'Psicología'],
    m: [[287,280,321,339,315],[231,219,212,290,210],[221,193,193,259,199]] },
  simetrica: { lims: [[5,15],[15,25],[25,35],[35,45],[45,55],[55,65],[65,75],[75,85],[85,95]], f: [3,5,6,8,12,8,6,5,3] },
  ej10: { lims: Array.from({ length: 10 }, (_, i) => [i * 10, i * 10 + 10]), f: [2,4,7,9,10,10,9,7,4,2] },
  ej11a: { lims: [[2,6],[6,10],[10,14],[14,18],[18,22],[22,26],[26,30],[30,34]], f: [2,7,10,12,12,10,7,2] },
  ej11b: { lims: [[3,10],[10,17],[17,24],[24,31],[31,38],[38,45]], f: [5,8,12,12,8,5] },
  ej12a: { lims: [[4,14],[14,24],[24,34],[34,44],[44,54],[54,64],[64,74]], f: [2,6,12,15,12,6,2] },
  ej12b: { lims: [[8,14],[14,20],[20,26],[26,32],[32,38],[38,44],[44,50],[50,56],[56,62]], f: [3,7,9,10,14,10,9,7,3] },
  modaC1: { lims: [[60,63],[63,66],[66,69],[69,72],[72,75]], f: [5,18,42,27,8] },
  modaC2: { lims: [[0,5],[5,7],[7,9],[9,10]], f: [15,20,12,3] },
  modaC2b: { lims: [[60,63],[63,67],[67,71],[71,73],[73,75]], f: [5,18,42,27,8] }
};
/* distribución agrupada "manual" (límites y frecuencias dados) -> objeto compatible con groupedStats */
function manualDist(lims, f) {
  const k = lims.length, n = sum(f), Fa = []; let a = 0; f.forEach(v => Fa.push(a += v));
  const L = lims.map(([lo, hi]) => ({ lo, hi, rlo: lo, rhi: hi }));
  return { n, total: n, k, conv: 'semiD', lims: L, f, Fa, fr: f.map(v => v / n * 100), Fra: Fa.map(v => v / n * 100),
    xm: L.map(c => (c.lo + c.hi) / 2), c: L.map(c => c.hi - c.lo), min: L[0].lo, max: L[k - 1].hi, range: L[k - 1].hi - L[0].lo, manual: true };
}

/* ---------- aleatoriedad reproducible ---------- */
const rng = (seed = 1) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuf = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

'use strict';
/* =====================================================================
   UI: utilidades DOM, almacenamiento, modales, router, ejercicios con pasos, gráficas SVG
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('cuadEst1:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cuadEst1:' + k, JSON.stringify(v)); } catch (e) { } }
};
const S = { visited: store.get('visited', {}), revealed: store.get('revealed', {}), dist: store.get('dist', { v: 'calif', k: 10, conv: 'semiD', custom: '' }), distByPage: store.get('distByPage', {}) };
const ACT = {};                       // acciones data-act
const PAGES = [];                     // registro de páginas
const TH = {};                        // diccionario de teoría (modales)
let uid = 0; const nid = p => (p || 'u') + (++uid);

function math(el) {
  if (!el || !window.renderMathInElement) return;
  try { renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) { }
}
function katexWarn() { // aviso visible si KaTeX no cargó (sin conexión): no rompe la página
  if ($('#katex-note')) return;
  const n = document.createElement('div'); n.id = 'katex-note'; n.className = 'katex-note';
  n.textContent = '⚠️ Sin conexión: KaTeX no cargó y las fórmulas se ven como $...$. El resto de la página (laboratorios, ejercicios y tablas) funciona igual.';
  document.body.prepend(n);
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
function countUp(el, to, dur = 900, d = 0) {
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e, d); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const thBtn = (k, label) => `<button class="th" data-act="th" data-k="${k}">${label || (TH[k] && TH[k].t) || k}</button>`;
const kpi = (label, val, cls = '') => `<div class="kpi ${cls}"><small>${label}</small><b>${val}</b></div>`;
const note = (h, c = 'note') => `<div class="${c}">${h}</div>`;
const fm = h => `<div class="fm">${h}</div>`;
const panel = (title, ico, body, cls = '') => `<section class="pn ${cls}"><h3><span class="ico">${ico}</span>${title}</h3>${body}</section>`;
const seg = (id, opts, cur) => `<div class="seg" data-seg="${id}">${opts.map(([v, l]) => `<button data-v="${v}" class="${v == cur ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const tbl = (head, rows, o = {}) => `<div class="tw"><table class="tb"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tr = (cells, cls = '') => `<tr class="${cls}">${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;

/* ---------- modal ---------- */
function openModal(title, html, wide) {
  openModal.prev = document.activeElement;
  const o = $('#ov'); $('#dlg').className = 'dlg' + (wide ? ' wide' : '');
  $('#dlg-t').textContent = title; const b = $('#dlg-b'); b.innerHTML = html; math(b);
  o.classList.add('on'); b.scrollTop = 0; document.body.style.overflow = 'hidden';
}
function closeModal() { $('#ov').classList.remove('on'); document.body.style.overflow = ''; const f = openModal.prev; if (f && f.focus && document.contains(f)) f.focus(); }
ACT.th = el => { const t = TH[el.dataset.k]; if (t) openModal(t.t, t.h, t.wide); };
ACT.close = () => closeModal();

/* ---------- segmentos genéricos ---------- */
const SEGH = {};
document.addEventListener('click', e => {
  const sb = e.target.closest('.seg button');
  if (sb) { const g = sb.parentElement; $$('button', g).forEach(b => b.classList.toggle('on', b === sb)); const f = SEGH[g.dataset.seg]; if (f) f(sb.dataset.v, g); return; }
  const a = e.target.closest('[data-act]');
  if (a && ACT[a.dataset.act]) { ACT[a.dataset.act](a, e); }
  if (e.target.id === 'ov') closeModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if ((e.target.tagName || '') .match(/INPUT|TEXTAREA|SELECT/)) return;
  if ($('#ov').classList.contains('on')) return;
  if (e.key === 'ArrowRight') go(+1); if (e.key === 'ArrowLeft') go(-1);
});

/* ---------- ejercicios: enunciado visible, cada apartado se resuelve paso a paso al pulsar su botón ---------- */
const EXREG = {};
function exCard(ex) {
  EXREG[ex.id] = ex;
  const tags = (ex.tags || []).map(t => `<span class="tag ${t.c || ''}">${t.t || t}</span>`).join('');
  const parts = ex.parts.map((p, i) => `
    <div class="part" data-ex="${ex.id}" data-p="${i}">
      <div class="part-q"><span class="lb">${p.l || (i + 1)}</span><div class="tx">${p.q}</div>
        <button class="btn sm go" data-act="rv" data-ex="${ex.id}" data-p="${i}">Ver paso a paso</button></div>
      <div class="sol" id="sol-${ex.id}-${i}"></div>
    </div>`).join('');
  return `<article class="ex rv" id="ex-${ex.id}"><header class="ex-h"><span class="no">${ex.n}</span><div class="tt">${ex.title}<div class="tags">${tags}</div></div></header>
    <div class="ex-b">${ex.q ? `<div class="mb">${ex.q}</div>` : ''}${ex.ctx ? ex.ctx : ''}${parts}</div></article>`;
}
ACT.rv = el => {
  const ex = EXREG[el.dataset.ex], i = +el.dataset.p, box = $(`#sol-${ex.id}-${i}`);
  if (box.classList.contains('on')) { box.classList.remove('on'); el.textContent = 'Ver paso a paso'; return; }
  if (!box.dataset.built) {
    const s = ex.parts[i].sol();
    box.innerHTML = (s.viz ? `<div class="stp-viz">${s.viz}</div>` : '') +
      s.steps.map((h, k) => `<div class="stp"><span class="sn">${k + 1}</span><b>${h[0]}</b><div class="stp-b">${h[1] || ''}</div></div>`).join('') +
      `<div class="ans">Respuesta: ${s.ans}</div>
       <div class="sol-ctl"><button class="btn sm pri" data-act="nx">Siguiente paso →</button><button class="btn sm" data-act="all">Mostrar todo</button><span class="pips">${s.steps.map(() => '<i></i>').join('')}</span></div>`;
    box.dataset.built = 1; box.dataset.i = 0; math(box);
    nextStep(box);
    const k = ex.id + ':' + i; if (!S.revealed[k]) { S.revealed[k] = 1; store.set('revealed', S.revealed); refreshProgress(); }
  }
  box.classList.add('on'); el.textContent = 'Ocultar';
};
function nextStep(box) {
  const st = $$('.stp', box), i = +box.dataset.i;
  if (i < st.length) { st[i].classList.add('on'); $$('.pips i', box)[i].classList.add('on'); box.dataset.i = i + 1; math(st[i]); }
  if (+box.dataset.i >= st.length) { $('.ans', box).classList.add('on'); const nb = $('[data-act="nx"]', box); if (nb) nb.hidden = true; }
}
ACT.nx = el => nextStep(el.closest('.sol'));
ACT.all = el => { const b = el.closest('.sol'); while (+b.dataset.i < $$('.stp', b).length) nextStep(b); nextStep(b); };
/* tarjeta de solución genérica (para widgets que no son "ejercicio") */
function revealBlock(id, label, html) {
  return `<div class="rvb"><button class="btn sm go" data-act="rvb" data-id="${id}">${label || 'Ver solución'}</button><div class="hide rvb-b" id="${id}">${html}</div></div>`;
}
ACT.rvb = el => { const b = $('#' + el.dataset.id); const open = b.classList.toggle('hide'); el.textContent = open ? 'Ver solución' : 'Ocultar solución'; if (!open) { math(b); b.classList.add('pg'); } };

/* ---------- gráficas SVG ---------- */
const COL = { sage: '#7bbf62', leaf: '#2f7d4f', coral: '#ff6a4d', amber: '#f5b83d', sky: '#3f7be8', violet: '#7c5cf0', ink: '#0e1b17' };
const PAL = [COL.sky, COL.coral, COL.amber, COL.leaf, COL.violet, '#e85d9a', '#26a69a', '#8d6e63'];
function niceStep(range, n = 5) {
  const raw = range / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
}
function niceAxis(min, max, n = 5) {
  if (max === min) { max = min + 1; }
  const st = niceStep(max - min, n), lo = Math.floor(min / st) * st, hi = Math.ceil(max / st) * st, t = [];
  for (let v = lo; v <= hi + st * 1e-6; v += st) t.push(roundTo(v, 8));
  return { lo, hi, st, ticks: t };
}
const lin = (d0, d1, r0, r1) => x => r0 + (x - d0) / ((d1 - d0) || 1) * (r1 - r0);
/* barras categóricas (barras separadas) */
function svgBars(labels, values, o = {}) {
  const W = o.w || 560, H = o.h || 300, m = { l: 48, r: 14, t: 18, b: o.rot ? 70 : 44 };
  const ax = niceAxis(0, Math.max(...values, 1)), y = lin(ax.lo, ax.hi, H - m.b, m.t), bw = (W - m.l - m.r) / labels.length;
  const cols = o.colors || labels.map((_, i) => PAL[i % PAL.length]);
  let g = ax.ticks.map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${fc(t, 2)}</text>`).join('');
  labels.forEach((l, i) => {
    const x = m.l + i * bw + bw * .14, w = bw * .72, v = values[i];
    g += `<rect class="bar" style="--i:${i}" x="${x}" y="${y(v)}" width="${w}" height="${Math.max(0, y(0) - y(v))}" rx="5" fill="${cols[i]}" stroke="${COL.ink}" stroke-width="1.5"><title>${esc(l)}: ${v}</title></rect>`;
    if (o.vals !== false) g += `<text class="lbl fadein" style="--d:${.4 + i * .05}s" x="${x + w / 2}" y="${y(v) - 6}" text-anchor="middle">${o.fv ? o.fv(v) : fc(v, 2)}</text>`;
    g += o.rot ? `<text class="tk" transform="translate(${x + w / 2},${H - m.b + 14}) rotate(-35)" text-anchor="end">${esc(l)}</text>` : `<text class="tk" x="${x + w / 2}" y="${H - m.b + 16}" text-anchor="middle">${esc(l)}</text>`;
  });
  g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${y(0)}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  if (o.xt) g += `<text class="lbl" x="${W / 2}" y="${H - 4}" text-anchor="middle">${o.xt}</text>`;
  if (o.yt) g += `<text class="lbl" transform="translate(12,${H / 2}) rotate(-90)" text-anchor="middle">${o.yt}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* histograma / polígono / ojiva a partir de una distribución D */
function svgHist(D, o = {}) {
  const W = o.w || 640, H = o.h || 330, m = { l: 54, r: 18, t: 22, b: 56 };
  const mode = o.mode || 'f';                   // f | fr | Fa | Fra
  const vals = { f: D.f, fr: D.fr, Fa: D.Fa, Fra: D.Fra }[mode];
  const isAcc = mode === 'Fa' || mode === 'Fra';
  const lo = D.lims[0].rlo, hi = D.lims[D.k - 1].rhi, cw = D.c;
  const padX = o.poly || isAcc ? (hi - lo) / D.k : 0;
  const xlo = lo - (o.poly ? padX : 0), xhi = hi + (o.poly ? padX : 0);
  const x = lin(xlo, xhi, m.l, W - m.r);
  const ax = niceAxis(0, Math.max(...vals, 1)), y = lin(ax.lo, ax.hi, H - m.b, m.t);
  let g = ax.ticks.map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${fc(t, 2)}${mode === 'fr' || mode === 'Fra' ? '%' : ''}</text>`).join('');
  const dens = o.dens;                           // alturas por densidad (amplitudes distintas)
  if (!isAcc && o.bars !== false) {
    D.lims.forEach((c, i) => {
      const v = vals[i], x0 = x(c.rlo), x1 = x(c.rhi), hl = o.hl === i;
      g += `<rect class="bar" style="--i:${i}" x="${x0}" y="${y(v)}" width="${x1 - x0}" height="${Math.max(0, y(0) - y(v))}" fill="${hl ? COL.amber : COL.sky}" fill-opacity="${o.poly ? .35 : .85}" stroke="${COL.ink}" stroke-width="1.5"><title>${fc(c.rlo, 2)} – ${fc(c.rhi, 2)}: ${fc(v, 2)}</title></rect>`;
      if (!o.poly) g += `<text class="lbl fadein" style="--d:${.5 + i * .04}s" x="${(x0 + x1) / 2}" y="${y(v) - 5}" text-anchor="middle">${fc(v, 1)}</text>`;
    });
  }
  const xm = D.lims.map(c => (c.rlo + c.rhi) / 2);
  if (o.poly && !isAcc) {
    const pts = [[xm[0] - cw[0], 0], ...xm.map((v, i) => [v, vals[i]]), [xm[D.k - 1] + cw[D.k - 1], 0]];
    const d = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join(' ');
    g += `<path class="drw" style="--len:2000" d="${d}" fill="none" stroke="${COL.coral}" stroke-width="3" stroke-linejoin="round"/>` +
      pts.map((p, i) => `<circle class="pt" style="--i:${i}" cx="${x(p[0])}" cy="${y(p[1])}" r="4.5" fill="${COL.coral}" stroke="${COL.ink}" stroke-width="1.5"><title>x=${fc(p[0], 2)} · ${fc(p[1], 2)}</title></circle>`).join('');
  }
  if (isAcc) {
    const pts = [[lo, 0], ...D.lims.map((c, i) => [c.rhi, vals[i]])];
    const d = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join(' ');
    if (o.slope != null) {                       // resalta el tramo de mayor pendiente
      const sl = vals.map((v, i) => v - (i ? vals[i - 1] : 0)), im = sl.indexOf(Math.max(...sl));
      g += `<rect x="${x(D.lims[im].rlo)}" y="${m.t}" width="${x(D.lims[im].rhi) - x(D.lims[im].rlo)}" height="${y(0) - m.t}" fill="${COL.amber}" opacity=".3"/>`;
    }
    g += `<path class="drw" style="--len:2000" d="${d}" fill="none" stroke="${COL.leaf}" stroke-width="3" stroke-linejoin="round"/>` +
      pts.map((p, i) => `<circle class="pt" style="--i:${i}" cx="${x(p[0])}" cy="${y(p[1])}" r="4.5" fill="${COL.leaf}" stroke="${COL.ink}" stroke-width="1.5"><title>≤ ${fc(p[0], 2)}: ${fc(p[1], 2)}</title></circle>`).join('');
  }
  const ticks = [lo, ...D.lims.map(c => c.rhi)];
  g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${y(0)}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  g += ticks.map(t => `<text class="tk" x="${x(t)}" y="${H - m.b + 16}" text-anchor="middle">${fc(t, 2)}</text>`).join('');
  if (o.poly && !isAcc) g += xm.map(v => `<line class="gl" x1="${x(v)}" x2="${x(v)}" y1="${y(0)}" y2="${y(0) + 5}"/>`).join('');
  g += `<text class="lbl" x="${W / 2}" y="${H - 8}" text-anchor="middle">${o.xt || 'Intervalos'}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* diagrama de puntos */
function svgDots(counts, labels, o = {}) {
  const W = o.w || 620, H = o.h || 280, m = { l: 30, r: 20, t: 14, b: 54 }, n = labels.length, bw = (W - m.l - m.r) / n, mx = Math.max(...counts, 1);
  const r = Math.min(13, bw * .32, (H - m.b - m.t) / (mx * 2 + 1)), base = H - m.b;
  let g = `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${base}" y2="${base}"/>`, k = 0;
  labels.forEach((l, i) => {
    const cx = m.l + i * bw + bw / 2;
    g += `<line class="ax" x1="${cx}" x2="${cx}" y1="${base}" y2="${base + 6}"/><text class="lbl" x="${cx}" y="${base + 24}" text-anchor="middle">${esc(l)}</text>`;
    for (let j = 0; j < counts[i]; j++) g += `<circle class="drop" style="--i:${k++}" cx="${cx}" cy="${base - r - 4 - j * (r * 2 + 3)}" r="${r}" fill="${PAL[i % PAL.length]}" stroke="${COL.ink}" stroke-width="1.5"/>`;
  });
  if (o.xt) g += `<text class="tk" x="${W / 2}" y="${H - 6}" text-anchor="middle">${o.xt}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* diagrama de caja y bigotes */
function svgBox(F, o = {}) {
  const W = o.w || 640, H = o.h || 180, m = { l: 20, r: 20, t: 20, b: 44 };
  const ax = niceAxis(F.min, F.max, 8);
  const x = lin(ax.lo, ax.hi, m.l, W - m.r), cy = 70, bh = 44;
  let g = ax.ticks.map(t => `<line class="gl" x1="${x(t)}" x2="${x(t)}" y1="${m.t}" y2="${H - m.b}"/><text class="tk" x="${x(t)}" y="${H - m.b + 16}" text-anchor="middle">${fc(t, 2)}</text>`).join('');
  g += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
  g += `<g class="fadein"><line stroke="${COL.ink}" stroke-width="2.5" x1="${x(F.wlo)}" x2="${x(F.q1)}" y1="${cy}" y2="${cy}"/><line stroke="${COL.ink}" stroke-width="2.5" x1="${x(F.q3)}" x2="${x(F.whi)}" y1="${cy}" y2="${cy}"/>
   <line stroke="${COL.ink}" stroke-width="2.5" x1="${x(F.wlo)}" x2="${x(F.wlo)}" y1="${cy - 12}" y2="${cy + 12}"/><line stroke="${COL.ink}" stroke-width="2.5" x1="${x(F.whi)}" x2="${x(F.whi)}" y1="${cy - 12}" y2="${cy + 12}"/></g>`;
  g += `<rect class="bar" style="transform-origin:left;animation-name:growx" x="${x(F.q1)}" y="${cy - bh / 2}" width="${x(F.q3) - x(F.q1)}" height="${bh}" rx="6" fill="${COL.sage}" stroke="${COL.ink}" stroke-width="2.5"/>
   <line stroke="${COL.ink}" stroke-width="4" x1="${x(F.q2)}" x2="${x(F.q2)}" y1="${cy - bh / 2}" y2="${cy + bh / 2}"/>`;
  g += F.out.map((v, i) => `<circle class="pt" style="--i:${i}" cx="${x(v)}" cy="${cy}" r="6" fill="${COL.coral}" stroke="${COL.ink}" stroke-width="2"><title>Atípico: ${v}</title></circle>`).join('');
  [['Mín', F.min], ['Q1', F.q1], ['Q2', F.q2], ['Q3', F.q3], ['Máx', F.max]].forEach(([l, v], i) => {
    g += `<text class="lbl" x="${x(v)}" y="${i % 2 ? cy + bh / 2 + 18 : cy - bh / 2 - 8}" text-anchor="middle">${l}=${fc(v, 2)}</text>`;
  });
  return `<svg class="ch" viewBox="0 0 ${W} ${H + 12}" role="img" aria-label="Diagrama de caja: mínimo ${F.min}, Q1 ${F.q1}, mediana ${F.q2}, Q3 ${F.q3}, máximo ${F.max}${F.out.length ? ', atípicos: ' + F.out.join(', ') : ', sin valores atípicos'}">${g}</svg>`;
}
/* diagramas de Venn (3 conjuntos) con regiones resaltables */
function svgVenn3(o) {
  const id = nid('v'), L = o.labels || ['A', 'B', 'C'], c = o.counts || {}, hi = new Set(o.hi || []);
  const C = { A: [130, 110, 80], B: [210, 110, 80], C: [170, 175, 80] };
  const circ = (k, ex = '') => `<circle cx="${C[k][0]}" cy="${C[k][1]}" r="${C[k][2]}" ${ex}/>`;
  const defs = `<defs>${['A', 'B', 'C'].map(k => `<clipPath id="${id}c${k}">${circ(k)}</clipPath>`).join('')}
    ${['A', 'B', 'C'].map(k => `<mask id="${id}m${k}"><rect width="340" height="300" fill="#fff"/>${['A', 'B', 'C'].filter(z => z !== k).map(z => circ(z, 'fill="#000"')).join('')}</mask>`).join('')}
    <mask id="${id}mAB"><rect width="340" height="300" fill="#fff"/>${circ('C', 'fill="#000"')}</mask><mask id="${id}mAC"><rect width="340" height="300" fill="#fff"/>${circ('B', 'fill="#000"')}</mask><mask id="${id}mBC"><rect width="340" height="300" fill="#fff"/>${circ('A', 'fill="#000"')}</mask>
    <mask id="${id}mN"><rect width="340" height="300" fill="#fff"/>${['A', 'B', 'C'].map(z => circ(z, 'fill="#000"')).join('')}</mask></defs>`;
  const col = '#ff6a4d';
  const reg = {
    a: `<g mask="url(#${id}mA)">${circ('A', `fill="${col}"`)}</g>`, b: `<g mask="url(#${id}mB)">${circ('B', `fill="${col}"`)}</g>`, c: `<g mask="url(#${id}mC)">${circ('C', `fill="${col}"`)}</g>`,
    ab: `<g mask="url(#${id}mAB)"><g clip-path="url(#${id}cA)">${circ('B', `fill="${col}"`)}</g></g>`, ac: `<g mask="url(#${id}mAC)"><g clip-path="url(#${id}cA)">${circ('C', `fill="${col}"`)}</g></g>`,
    bc: `<g mask="url(#${id}mBC)"><g clip-path="url(#${id}cB)">${circ('C', `fill="${col}"`)}</g></g>`,
    abc: `<g clip-path="url(#${id}cA)"><g clip-path="url(#${id}cB)">${circ('C', `fill="${col}"`)}</g></g>`,
    n: `<g mask="url(#${id}mN)"><rect x="2" y="2" width="336" height="296" rx="10" fill="${col}"/></g>`
  };
  const pos = { a: [88, 100], b: [252, 100], c: [170, 238], ab: [170, 66], ac: [124, 160], bc: [216, 160], abc: [170, 126], n: [310, 284] };
  let g = defs + `<rect x="2" y="2" width="336" height="296" rx="10" fill="#fff" stroke="${COL.ink}" stroke-width="2"/>`;
  g += ['A', 'B', 'C'].map((k, i) => circ(k, `fill="${[COL.sky, COL.amber, COL.sage][i]}" fill-opacity=".35"`)).join('');
  g += [...hi].map(k => `<g class="fadein" opacity=".75">${reg[k]}</g>`).join('');
  g += ['A', 'B', 'C'].map(k => circ(k, `fill="none" stroke="${COL.ink}" stroke-width="2.5"`)).join('');
  g += `<text class="lbl" x="48" y="38" font-size="15">${L[0]}</text><text class="lbl" x="292" y="38" font-size="15">${L[1]}</text><text class="lbl" x="170" y="286" font-size="15" text-anchor="middle">${L[2]}</text>`;
  Object.keys(pos).forEach(k => { if (c[k] != null) g += `<text x="${pos[k][0]}" y="${pos[k][1]}" text-anchor="middle" font-family="${'JetBrains Mono,monospace'}" font-weight="700" font-size="${k === 'n' ? 13 : 15}" fill="${COL.ink}">${c[k]}</text>`; });
  return `<svg class="ch" viewBox="0 0 340 300" style="max-width:380px" role="img" aria-label="Diagrama de Venn de ${L[0]}, ${L[1]} y ${L[2]}: solo ${L[0]} ${c.a != null ? c.a : '—'}, solo ${L[1]} ${c.b != null ? c.b : '—'}, solo ${L[2]} ${c.c != null ? c.c : '—'}, intersecciones ${c.ab != null ? c.ab : '—'}, ${c.ac != null ? c.ac : '—'}, ${c.bc != null ? c.bc : '—'}, los tres ${c.abc != null ? c.abc : '—'}, ninguno ${c.n != null ? c.n : '—'}">${g}</svg>`;
}
function svgVenn2(o) {
  const id = nid('w'), L = o.labels || ['A', 'B'], c = o.counts || {}, hi = new Set(o.hi || []), col = '#ff6a4d';
  const A = [135, 100, 70], B = [205, 100, 70], ci = (k, ex = '') => `<circle cx="${k[0]}" cy="${k[1]}" r="${k[2]}" ${ex}/>`;
  const defs = `<defs><clipPath id="${id}A">${ci(A)}</clipPath><mask id="${id}mA"><rect width="340" height="200" fill="#fff"/>${ci(B, 'fill="#000"')}</mask><mask id="${id}mB"><rect width="340" height="200" fill="#fff"/>${ci(A, 'fill="#000"')}</mask><mask id="${id}mN"><rect width="340" height="200" fill="#fff"/>${ci(A, 'fill="#000"')}${ci(B, 'fill="#000"')}</mask></defs>`;
  const reg = { a: `<g mask="url(#${id}mA)">${ci(A, `fill="${col}"`)}</g>`, b: `<g mask="url(#${id}mB)">${ci(B, `fill="${col}"`)}</g>`, ab: `<g clip-path="url(#${id}A)">${ci(B, `fill="${col}"`)}</g>`, n: `<g mask="url(#${id}mN)"><rect x="2" y="2" width="336" height="196" rx="10" fill="${col}"/></g>` };
  const pos = { a: [102, 104], b: [238, 104], ab: [170, 104], n: [308, 188] };
  let g = defs + `<rect x="2" y="2" width="336" height="196" rx="10" fill="#fff" stroke="${COL.ink}" stroke-width="2"/>` + ci(A, `fill="${COL.sky}" fill-opacity=".35"`) + ci(B, `fill="${COL.amber}" fill-opacity=".35"`) +
    [...hi].map(k => `<g class="fadein" opacity=".75">${reg[k]}</g>`).join('') + ci(A, `fill="none" stroke="${COL.ink}" stroke-width="2.5"`) + ci(B, `fill="none" stroke="${COL.ink}" stroke-width="2.5"`) +
    `<text class="lbl" x="50" y="34" font-size="15">${L[0]}</text><text class="lbl" x="290" y="34" font-size="15">${L[1]}</text>`;
  Object.keys(pos).forEach(k => { if (c[k] != null) g += `<text x="${pos[k][0]}" y="${pos[k][1]}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="${k === 'n' ? 13 : 15}">${c[k]}</text>`; });
  return `<svg class="ch" viewBox="0 0 340 200" style="max-width:380px" role="img" aria-label="Diagrama de Venn de ${L[0]} y ${L[1]}: solo ${L[0]} ${c.a != null ? c.a : '—'}, solo ${L[1]} ${c.b != null ? c.b : '—'}, ambos ${c.ab != null ? c.ab : '—'}, ninguno ${c.n != null ? c.n : '—'}">${g}</svg>`;
}
/* cara de dado */
const DIEPOS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHTML = n => `<span class="die">${Array.from({ length: 9 }, (_, i) => `<i class="${DIEPOS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;
/* diagrama de árbol horizontal para n monedas */
function svgTree(n, hiFn) {
  const leaves = coinsOmega(n), rowH = 26, W = 520, H = leaves.length * rowH + 20, dx = (W - 120) / n;
  const yOf = (pre) => { // y de un nodo = promedio de sus hojas
    const idx = leaves.map((l, i) => l.startsWith(pre) ? i : -1).filter(i => i >= 0);
    return 12 + (idx[0] + idx[idx.length - 1]) / 2 * rowH + rowH / 2;
  };
  let g = '', k = 0;
  const rec = (pre, depth) => {
    if (depth === n) return;
    ['A', 'S'].forEach(c => {
      const child = pre + c, x0 = 20 + depth * dx, x1 = 20 + (depth + 1) * dx, y0 = yOf(pre), y1 = yOf(child);
      const hot = hiFn && child.length === n && hiFn(child);
      g += `<path class="drw" style="--len:400;--d:${depth * .25 + k++ * .02}s" d="M${x0} ${y0} C ${x0 + dx / 2} ${y0}, ${x1 - dx / 2} ${y1}, ${x1} ${y1}" fill="none" stroke="${COL.ink}" stroke-width="1.8" opacity=".6"/>`;
      g += `<text x="${(x0 + x1) / 2}" y="${(y0 + y1) / 2 - 3}" class="tk" text-anchor="middle">${c === 'A' ? 'á' : 's'}</text>`;
      if (child.length === n) g += `<rect class="pt" style="--i:${k}" x="${x1 + 4}" y="${y1 - 11}" width="${Math.max(60, n * 14 + 20)}" height="22" rx="7" fill="${hot ? COL.coral : '#fff'}" stroke="${COL.ink}" stroke-width="1.5"/><text x="${x1 + 14}" y="${y1 + 4}" class="lbl" fill="${hot ? '#fff' : COL.ink}" style="fill:${hot ? '#fff' : COL.ink}">${child.split('').map(z => z === 'A' ? 'a' : 's').join(', ')}</text>`;
      rec(child, depth + 1);
    });
  };
  rec('', 0);
  g += `<circle cx="20" cy="${yOf('')}" r="7" fill="${COL.ink}"/>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="Diagrama de árbol: cada camino es una secuencia de resultados; su probabilidad es el producto de las ramas">${g}</svg>`;
}

/* ---------- controles de distribución compartidos (páginas de frecuencias, gráficas, tendencia...) ---------- */
function getData() {
  const d = S.dist;
  if (d.v === 'custom') {
    const arr = (d.custom || '').split(/[\s,;]+/).map(Number).filter(x => x === x && x !== 0 || x === 0).filter(x => !Number.isNaN(x));
    return { arr: arr.length >= 5 ? arr : DATA.calif, name: 'Tus datos', u: '', ok: arr.length >= 5 };
  }
  const v = VARS.find(z => z.k === d.v);
  return { arr: DATA[d.v], name: v.n, u: v.u, ok: true };
}
function currentDist() {
  const { arr } = getData(), k = Math.min(S.dist.k, Math.max(2, arr.length - 1));
  return buildDist(arr, { k, conv: S.dist.conv });
}
function distControls(prefix, cb, o = {}) {
  const quant = VARS.filter(v => v.k !== 'color');
  const html = `<div class="row" style="align-items:flex-end">
    <label class="f" style="min-width:200px">Variable del grupo<select id="${prefix}-var">${quant.map(v => `<option value="${v.k}" ${S.dist.v === v.k ? 'selected' : ''}>${v.ic} ${v.n} (n=${DATA[v.k].length})</option>`).join('')}<option value="custom" ${S.dist.v === 'custom' ? 'selected' : ''}>✍️ Mis propios datos…</option></select></label>
    <label class="f" style="min-width:160px"><span>Intervalos (k): <b id="${prefix}-kv">${S.dist.k}</b></span><input id="${prefix}-k" type="range" min="3" max="12" value="${S.dist.k}"></label>
    ${o.noconv ? '' : `<div class="f">Límites ${seg(prefix + '-conv', [['semiD', '(a, b]'], ['semi', '[a, b)'], ['incl', 'incluidos']], S.dist.conv)}</div>`}
    <button class="th" data-act="th" data-k="intervalos" style="align-self:center">Tipos de intervalo</button></div>
    <div id="${prefix}-cu" class="${S.dist.v === 'custom' ? '' : 'hide'}" style="margin-top:10px"><label class="f">Pega o escribe tus datos (separados por espacio, coma o salto de línea; mínimo 5)<textarea id="${prefix}-ta" placeholder="Ej. 12 15 15 18 22 25 ...">${esc(S.dist.custom || '')}</textarea></label></div>`;
  return {
    html, wire(root) {
      const upd = () => { if (CUR) S.distByPage[CUR.id] = { ...S.dist }; store.set('distByPage', S.distByPage); store.set('dist', S.dist); cb(); };
      $('#' + prefix + '-var', root).onchange = e => { S.dist.v = e.target.value; $('#' + prefix + '-cu', root).classList.toggle('hide', S.dist.v !== 'custom'); upd(); };
      $('#' + prefix + '-k', root).oninput = e => { S.dist.k = +e.target.value; $('#' + prefix + '-kv', root).textContent = S.dist.k; upd(); };
      const ta = $('#' + prefix + '-ta', root); ta.oninput = () => { S.dist.custom = ta.value; upd(); };
      SEGH[prefix + '-conv'] = v => { S.dist.conv = v; upd(); };
    }
  };
}

/* ---------- router y estructura de páginas ---------- */
const UNITS = [
  { id: 'u0', n: '★', t: 'Inicio' }, { id: 'u1', n: 1, t: 'Describir datos' }, { id: 'u2', n: 2, t: 'Datos bivariados' },
  { id: 'u3', n: 3, t: 'Probabilidad' }, { id: 'u4', n: '★', t: 'Problemas de probabilidad' }
];
let CUR = null;
const pageIdx = id => PAGES.findIndex(p => p.id === id);
function buildRail() {
  $('#rail-nav').innerHTML = UNITS.map(u => {
    const ps = PAGES.filter(p => p.u === u.id); if (!ps.length) return '';
    return `<div class="ublock"><div class="utitle"><span class="n">${u.n}</span>${u.t}</div>${ps.map(p => `<button class="plink ${S.visited[p.id] ? 'done' : ''}" data-act="nav" data-id="${p.id}"><span class="ic">${p.ic}</span>${p.t}<span class="ck">✔</span></button>`).join('')}</div>`;
  }).join('');
  $('#pager-dots').innerHTML = PAGES.map(p => `<button class="dot" title="${esc(p.t)}" aria-label="Ir a la página: ${esc(p.t)}" data-act="nav" data-id="${p.id}"></button>`).join('');
}
function refreshProgress() {
  const n = Object.keys(S.visited).length, N = PAGES.length;
  $('#prog-i').style.width = (n / N * 100) + '%';
  $$('.plink').forEach(b => { b.classList.toggle('on', b.dataset.id === (CUR && CUR.id)); b.classList.toggle('done', !!S.visited[b.dataset.id]); });
  $$('#pager-dots .dot').forEach(b => { b.classList.toggle('on', b.dataset.id === (CUR && CUR.id)); b.classList.toggle('done', !!S.visited[b.dataset.id]); });
  $$('.unitcard').forEach(c => {
    const ids = PAGES.filter(p => p.u === c.dataset.u).map(p => p.id); const v = ids.filter(i => S.visited[i]).length;
    const bar = $('.mini-prog i', c); if (bar) bar.style.width = (v / ids.length * 100) + '%';
    const cnt = $('.cnt', c); if (cnt) cnt.textContent = `${v}/${ids.length} páginas`;
  });
}
ACT.nav = el => { location.hash = '#' + el.dataset.id; $('#rail').classList.remove('open'); syncScrim(); };
ACT.menu = () => { $('#rail').classList.toggle('open'); syncScrim(); };
/* ---------- diseño Est2 ítem 10: modos Libreta / Limpio + buscador global ---------- */
function drawerMode() { return document.body.classList.contains('limpio') || window.innerWidth <= 1000; }
function syncScrim() { const sc = document.getElementById('scrim'); if (sc) sc.classList.toggle('on', $('#rail').classList.contains('open') && drawerMode()); }
function closeRail() { $('#rail').classList.remove('open'); syncScrim(); const b = document.querySelector('.top .burger'); if (b && document.activeElement && document.activeElement.closest && document.activeElement.closest('#rail')) b.focus(); }
function setModo(m) {
  const limpio = m === 'limpio';
  document.body.classList.toggle('limpio', limpio);
  const btn = document.getElementById('modo-btn');
  if (btn) { btn.textContent = limpio ? '📖 Libreta' : '✨ Limpio'; btn.setAttribute('aria-pressed', limpio ? 'true' : 'false'); }
  try { localStorage.setItem('cuadEst1:modo', limpio ? 'limpio' : 'libreta'); } catch (e) { }
  syncScrim();
}
ACT.modo = () => setModo(document.body.classList.contains('limpio') ? 'libreta' : 'limpio');
ACT['search-open'] = () => { $('#rail').classList.add('open'); syncScrim(); const inp = document.getElementById('gsearch2'); if (inp) setTimeout(() => inp.focus(), 100); };
const SEARCH_IDX = [];
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function buildSearchIndex() {
  SEARCH_IDX.length = 0;
  PAGES.forEach(pg => SEARCH_IDX.push({ t: pg.t, s: `${pg.ic || ''} ${pg.kick || ''}`.trim(), go: () => { location.hash = '#' + pg.id; } }));
  Object.keys(TH).forEach(k => {
    const t = TH[k];
    const pg = PAGES.find(p => (p.chips || []).includes(k));
    SEARCH_IDX.push({ t: t.t, s: 'Teoría' + (pg ? ' · ' + pg.t : ''), go: () => {
      if (pg && location.hash !== '#' + pg.id) { location.hash = '#' + pg.id; setTimeout(() => openModal(t.t, t.h, t.wide), 500); }
      else openModal(t.t, t.h, t.wide);
    } });
  });
}
function wireSearch(inputId, resultsId) {
  const inp = document.getElementById(inputId), box = document.getElementById(resultsId);
  if (!inp || !box) return;
  let cur = [], sel = 0;
  const close = () => { box.classList.remove('on'); box.innerHTML = ''; cur = []; };
  const activate = i => { const e = cur[i]; if (!e) return; close(); inp.value = ''; inp.blur(); closeRail(); e.go(); };
  const render = () => {
    const q = norm(inp.value.trim());
    if (!q) { close(); return; }
    cur = SEARCH_IDX.filter(e => norm(e.t).includes(q) || norm(e.s).includes(q)).slice(0, 8);
    sel = 0;
    box.innerHTML = cur.length ? cur.map((e, i) => `<button type="button" data-i="${i}" class="${i === sel ? 'sel' : ''}"><b>${e.t}</b><small>${e.s}</small></button>`).join('') : `<button type="button" disabled>Sin resultados para «${inp.value.trim()}»</button>`;
    box.classList.add('on');
  };
  inp.addEventListener('input', render);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!cur.length) return;
      e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + cur.length) % cur.length;
      box.querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i === sel));
    } else if (e.key === 'Enter') { if (cur.length) { e.preventDefault(); activate(sel); } }
    else if (e.key === 'Escape') { close(); inp.value = ''; }
  });
  box.addEventListener('mousedown', e => { const b = e.target.closest('button[data-i]'); if (b) { e.preventDefault(); activate(parseInt(b.dataset.i, 10)); } });
  inp.addEventListener('blur', () => setTimeout(close, 150));
}
function go(d) { const i = CUR ? pageIdx(CUR.id) : 0, j = Math.max(0, Math.min(PAGES.length - 1, i + d)); if (j !== i) location.hash = '#' + PAGES[j].id; }
ACT.prev = () => go(-1); ACT.next = () => go(+1);
function showTab(root, id) {
  $$('.tab', root).forEach(t => t.classList.toggle('on', t.dataset.t === id));
  $$('.pane', root).forEach(p => {
    const on = p.dataset.t === id; p.classList.toggle('on', on);
    if (on && !p.dataset.built) { p.dataset.built = 1; const tab = CUR.tabs.find(t => t.id === id); tab.render(p); math(p); observe(p); }
  });
}
ACT.tab = el => { const root = el.closest('.pg'); showTab(root, el.dataset.t); window.scrollTo({ top: 0, behavior: 'smooth' }); };
function observe(root) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  $$('.rv:not(.in)', root).forEach((el, i) => { el.style.transitionDelay = Math.min(i, 6) * 60 + 'ms'; io.observe(el); });
  $$('input[type=range]', root).forEach(inp => { if (inp.getAttribute('aria-label')) return; const lab = inp.closest('label'); const tx = lab ? lab.textContent.replace(/\s+/g, ' ').replace(/\$/g, '').trim() : ''; inp.setAttribute('aria-label', (tx || inp.id || 'Control deslizante').slice(0, 100)); });
}
function route() {
  const id = (location.hash || '#inicio').slice(1) || 'inicio';
  const p = PAGES.find(x => x.id === id) || PAGES[0];
  const st = $('#stage'), old = $('.pg', st);
  const draw = () => {
    CUR = p; uid = 0;
    if (!S.distByPage[p.id]) S.distByPage[p.id] = { ...S.dist }; else S.dist = { ...S.distByPage[p.id] }; // cada página recuerda su propia variable/k (antes S.dist se compartía entre laboratorios)
    st.innerHTML = `<div class="pg"><header class="hero"><span class="kick">${p.kick || ''}</span><h1>${p.title || p.t}</h1><p class="lead">${p.lead || ''}</p><div class="chips">${(p.chips || []).map(k => `<button class="chip" data-act="th" data-k="${k}">📖 ${TH[k] ? TH[k].t : k}</button>`).join('')}</div></header>
      ${p.tabs.length > 1 ? `<nav class="tabs">${p.tabs.map((t, i) => `<button class="tab ${i ? '' : 'on'}" data-act="tab" data-t="${t.id}">${t.t}</button>`).join('')}</nav>` : ''}
      ${p.tabs.map((t, i) => `<div class="pane ${i ? '' : 'on'}" data-t="${t.id}"></div>`).join('')}</div>`;
    const root = $('.pg', st); showTab(root, p.tabs[0].id);
    document.title = p.t + ' · Cuaderno de Estadística 1';
    $('#crumb').innerHTML = `<span>${UNITS.find(u => u.id === p.u).t}</span><span class="sep">›</span><span>${p.t}</span>`;
    S.visited[p.id] = 1; store.set('visited', S.visited); refreshProgress(); window.scrollTo(0, 0);
    $('#btn-prev').hidden = pageIdx(p.id) === 0; $('#btn-next').hidden = pageIdx(p.id) === PAGES.length - 1;
    const nx = PAGES[pageIdx(p.id) + 1]; $('#btn-next .nxt').textContent = nx ? 'Siguiente: ' + nx.t : 'Siguiente';
    if (p.after) p.after(root);
  };
  if (old && CUR) { old.classList.add('out'); setTimeout(draw, 200); } else draw();
}
window.addEventListener('hashchange', route);

/* ---------- gráficas extra ---------- */
function svgPie(labels, values, o = {}) {
  const W = o.w || 360, H = o.h || 260, cx = 120, cy = H / 2, r = Math.min(100, H / 2 - 14), tot = sum(values), cols = o.colors || PAL;
  let a0 = -Math.PI / 2, g = '', lg = '';
  values.forEach((v, i) => {
    if (!v) return;
    const a1 = a0 + v / tot * 2 * Math.PI, big = a1 - a0 > Math.PI ? 1 : 0, p = (a, rr) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)].map(z => z.toFixed(1));
    const [x0, y0] = p(a0, r), [x1, y1] = p(a1, r), am = (a0 + a1) / 2, [lx, ly] = p(am, r * .66);
    g += v === tot ? `<circle class="pt" style="--i:${i}" cx="${cx}" cy="${cy}" r="${r}" fill="${cols[i % cols.length]}" stroke="${COL.ink}" stroke-width="2"/>` :
      `<path class="pt" style="--i:${i * 2}" d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x1} ${y1} Z" fill="${cols[i % cols.length]}" stroke="${COL.ink}" stroke-width="2"><title>${esc(labels[i])}: ${fc(v, 2)} (${fc(v / tot * 100, 1)}%)</title></path>`;
    if (v / tot >= .05) g += `<text class="lbl fadein" style="--d:${.5 + i * .08}s" x="${lx}" y="${+ly + 4}" text-anchor="middle" fill="#fff" style="paint-order:stroke" stroke="${COL.ink}" stroke-width="3">${fc(v / tot * 100, 1)}%</text>`;
    lg += `<g transform="translate(${cx + r + 24},${22 + i * 22})"><rect width="14" height="14" rx="3" fill="${cols[i % cols.length]}" stroke="${COL.ink}" stroke-width="1.5"/><text class="tk" x="20" y="12" style="font-size:12px">${esc(labels[i])}</text></g>`;
    a0 = a1;
  });
  return `<svg class="ch" viewBox="0 0 ${W + 60} ${H}" style="max-width:${W + 60}px" role="img" aria-label="Gráfica o diagrama">${g}${lg}</svg>`;
}
/* líneas: xs (etiquetas o números), series [{n, v:[...], c}] */
function svgLine(xs, series, o = {}) {
  const W = o.w || 600, H = o.h || 300, m = { l: 50, r: 16, t: 18, b: 44 }, all = series.flatMap(s => s.v);
  const ax = niceAxis(o.min != null ? o.min : Math.min(...all), o.max != null ? o.max : Math.max(...all), 5);
  const x = lin(0, xs.length - 1, m.l + 10, W - m.r - 10), y = lin(ax.lo, ax.hi, H - m.b, m.t);
  let g = ax.ticks.map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${fc(t, 3)}</text>`).join('');
  const every = Math.ceil(xs.length / (o.maxTicks || 12));
  g += xs.map((l, i) => i % every ? '' : `<text class="tk" x="${x(i)}" y="${H - m.b + 16}" text-anchor="middle">${esc(l)}</text>`).join('');
  g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${y(ax.lo)}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(ax.lo)}" y2="${y(ax.lo)}"/>`;
  series.forEach((s, k) => {
    const c = s.c || PAL[k], d = s.v.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
    g += `<path class="drw" style="--len:3000;--d:${.2 + k * .2}s" d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (o.dots !== false) g += s.v.map((v, i) => `<circle class="pt" style="--i:${i}" cx="${x(i)}" cy="${y(v)}" r="4" fill="${c}" stroke="${COL.ink}" stroke-width="1.5"><title>${esc(xs[i])}: ${fc(v, 3)}</title></circle>`).join('');
  });
  if (o.xt) g += `<text class="lbl" x="${W / 2}" y="${H - 4}" text-anchor="middle">${o.xt}</text>`;
  if (o.yt) g += `<text class="lbl" transform="translate(12,${H / 2}) rotate(-90)" text-anchor="middle">${o.yt}</text>`;
  const lg = series.length > 1 ? `<div class="legend">${series.map((s, k) => `<span><i style="background:${s.c || PAL[k]}"></i>${s.n}</span>`).join('')}</div>` : '';
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>${lg}`;
}
/* dispersión con recta opcional y residuos */
function svgScatter(xs, ys, o = {}) {
  const W = o.w || 560, H = o.h || 340, m = { l: 54, r: 18, t: 18, b: 48 };
  const xa = niceAxis(o.x0 != null ? o.x0 : Math.min(...xs), Math.max(...xs), 6), ya = niceAxis(o.y0 != null ? o.y0 : Math.min(...ys), Math.max(...ys), 6);
  const x = lin(xa.lo, xa.hi, m.l, W - m.r), y = lin(ya.lo, ya.hi, H - m.b, m.t);
  let g = ya.ticks.map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${fc(t, 2)}</text>`).join('');
  g += xa.ticks.map(t => `<line class="gl" x1="${x(t)}" x2="${x(t)}" y1="${m.t}" y2="${H - m.b}"/><text class="tk" x="${x(t)}" y="${H - m.b + 16}" text-anchor="middle">${fc(t, 2)}</text>`).join('');
  g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
  if (o.mean) g += `<line stroke="${COL.violet}" stroke-dasharray="5 5" stroke-width="1.5" x1="${x(mean(xs))}" x2="${x(mean(xs))}" y1="${m.t}" y2="${H - m.b}"/><line stroke="${COL.violet}" stroke-dasharray="5 5" stroke-width="1.5" x1="${m.l}" x2="${W - m.r}" y1="${y(mean(ys))}" y2="${y(mean(ys))}"/>`;
  if (o.line) {
    const { m: sl, b: ic } = o.line, xa0 = xa.lo, xa1 = xa.hi;
    if (o.resid) g += xs.map((v, i) => `<line class="fadein" style="--d:${.4 + i * .04}s" stroke="${COL.coral}" stroke-width="2" x1="${x(v)}" x2="${x(v)}" y1="${y(ys[i])}" y2="${y(sl * v + ic)}"/>`).join('');
    g += `<line class="drw" style="--len:900" stroke="${COL.leaf}" stroke-width="3.2" stroke-linecap="round" x1="${x(xa0)}" y1="${y(sl * xa0 + ic)}" x2="${x(xa1)}" y2="${y(sl * xa1 + ic)}"/>`;
  }
  g += xs.map((v, i) => `<circle class="pt" style="--i:${i}" cx="${x(v)}" cy="${y(ys[i])}" r="${o.r || 6}" fill="${o.col || COL.sky}" stroke="${COL.ink}" stroke-width="2"><title>(${fc(v, 3)}, ${fc(ys[i], 3)})</title></circle>`).join('');
  if (o.xt) g += `<text class="lbl" x="${W / 2}" y="${H - 6}" text-anchor="middle">${o.xt}</text>`;
  if (o.yt) g += `<text class="lbl" transform="translate(13,${H / 2}) rotate(-90)" text-anchor="middle">${o.yt}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama" ${o.id ? `id="${o.id}"` : ''}>${g}</svg>`;
}

/* ---------- tablas para completar (formulario) ---------- */
const FT = {};
/* celdas: string/number = estático; {a: valor, d: decimales, t: tolerancia} = campo a llenar */
function fillTable(id, head, rows, o = {}) {
  FT[id] = 1;
  const cell = c => (c && typeof c === 'object' && 'a' in c)
    ? `<td><input class="cell" inputmode="decimal" data-a="${c.a}" data-d="${c.d == null ? 2 : c.d}" data-t="${c.t == null ? 0.011 : c.t}" placeholder="?" autocomplete="off"></td>` : `<td>${c}</td>`;
  return `<div class="ft" id="${id}"><div class="tw"><table class="tb"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r.cls || ''}">${(r.cells || r).map(cell).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="row" style="margin-top:8px"><button class="btn sm go" data-act="ft-chk" data-id="${id}">✔ Revisar</button><button class="btn sm" data-act="ft-sol" data-id="${id}">👁 Ver respuestas</button><button class="btn sm" data-act="ft-clr" data-id="${id}">↺ Limpiar</button><span class="sub" id="${id}-m"></span></div>${o.hint ? `<div class="sub">${o.hint}</div>` : ''}</div>`;
}
ACT['ft-chk'] = el => {
  const box = $('#' + el.dataset.id); let ok = 0, tot = 0, empty = 0;
  $$('input.cell', box).forEach(i => {
    tot++; const v = parseFloat(String(i.value).replace(',', '.').replace('%', '')), a = +i.dataset.a, t = +i.dataset.t;
    i.classList.remove('ok', 'bad');
    if (i.value.trim() === '' || Number.isNaN(v)) { empty++; return; }
    const good = Math.abs(v - a) <= t + 1e-9;
    i.classList.add(good ? 'ok' : 'bad'); if (good) ok++;
  });
  $('#' + el.dataset.id + '-m').innerHTML = `<b>${ok}/${tot}</b> correctas${empty ? ` · ${empty} sin llenar` : ''}${ok === tot ? ' 🎉' : ''}`;
};
ACT['ft-sol'] = el => { $$('input.cell', $('#' + el.dataset.id)).forEach(i => { i.value = fc(+i.dataset.a, +i.dataset.d); i.classList.remove('bad'); i.classList.add('ok'); }); $('#' + el.dataset.id + '-m').textContent = 'Respuestas mostradas'; };
ACT['ft-clr'] = el => { $$('input.cell', $('#' + el.dataset.id)).forEach(i => { i.value = ''; i.classList.remove('ok', 'bad'); }); $('#' + el.dataset.id + '-m').textContent = ''; };
/* bloque de ejercicios (lista de exCards por ids o por grupo) */
const exList = (ids, opt = {}) => ids.map(i => BANK.find(e => e.id === i)).filter(Boolean).map(exCard).join('');

'use strict';
/* =====================================================================
   TEORÍA (se abre en ventanas modales con los botones 📖)
   ===================================================================== */
const T = (k, t, h, wide) => { TH[k] = { t, h, wide }; };
T('estadistica', 'Estadística: descriptiva e inferencial', String.raw`
<p><b>Estadística</b> es la rama de las matemáticas que estudia los métodos de <b>recopilación, organización, descripción y análisis de datos</b>, así como la interpretación de la información con el objetivo de tomar la mejor decisión.</p>
<h4>Dos perspectivas</h4>
<ul><li><b>Descriptiva:</b> resume y describe un conjunto de datos con tablas, gráficas y medidas. Sus afirmaciones se refieren <i>sólo a ese conjunto</i>. Ej.: conocer al grupo X.</li>
<li><b>Inferencial:</b> a partir de una <i>muestra</i> establece generalidades sobre la <i>población</i>, usando probabilidad. Ej.: los gustos de los CCHeros.</li></ul>
<div class="note">Descriptiva = «qué pasó». Inferencial = «qué podría pasar».</div>
<h4>Un poco de historia</h4>
<p>En el antiguo Egipto (≈3050 a. C.) se recopilaba información sobre población y riqueza para planear las pirámides. Entre los siglos XV y XVII, pensadores como Leonardo da Vinci, Copérnico, Galileo, Neper, Harvey, Bacon y Descartes aportaron técnicas al método científico; al formarse los Estados nacionales ya había métodos de análisis de datos económicos, y creció el comercio internacional.</p>`);
T('poblacion', 'Población, muestra y muestreo', String.raw`
<ul><li><b>Población (universo):</b> conjunto de elementos (personas, animales, plantas, objetos…) a los que se estudian características comunes. Algunos autores los llaman <i>individuos</i>.</li>
<li><b>Muestra:</b> subconjunto de la población que realmente se analiza.
 <ul><li><b>Aleatoria (representativa):</b> refleja las características de la población.</li><li><b>No aleatoria (sesgada):</b> deja fuera grupos importantes.</li></ul></li>
<li><b>Muestreo:</b> proceso para obtener una muestra: encuestas (electrónicas, telefónicas, físicas), experimentos, observación simple, bases de datos (INEGI, OMS).</li></ul>
<div class="tip">La representatividad depende también del <b>tamaño</b>: si la población es muy variable se necesita una muestra grande; si varía poco, una pequeña basta.</div>`);
T('variable', 'Variables y su clasificación', String.raw`
<p><b>Variable:</b> característica o propiedad de una población que se puede medir con distintos valores o describir con diferentes modalidades.</p>
<ul><li><b>Cualitativa:</b> categorías o atributos.
 <ul><li><i>Nominal:</i> sin orden natural (signo, colonia, sangre, color).</li><li><i>Ordinal:</i> con orden natural (día, mes, estación del año).</li></ul></li>
<li><b>Cuantitativa:</b> valores numéricos de conteo o medición.
 <ul><li><i>Discreta:</i> valores enteros, finitos o infinitos (edad, aciertos, materias reprobadas).</li><li><i>Continua:</i> cualquier real dentro de un intervalo (peso, estatura, tiempo de traslado).</li></ul></li></ul>
<div class="note">En las continuas se trabaja con intervalos (abierto, semiabierto, cerrado).</div>`);
T('investigacion', 'Investigación estadística (el ciclo)', String.raw`
<p>Analiza un problema con procedimientos estadísticos que convierten datos en información útil para decidir.</p>
<ol><li><b>Problema:</b> se refina y se plantea en términos estadísticos.</li><li><b>Plan de recolección:</b> qué variable, qué datos y cómo obtenerlos.</li><li><b>Recolección:</b> encuestas, experimentos…; luego se organizan y depuran.</li><li><b>Análisis:</b> exploratorio (descriptiva, para generar hipótesis) o inferencial.</li><li><b>Conclusión:</b> se interpretan los resultados en el contexto.</li></ol>
<p>Si es necesario, el ciclo se repite considerando los resultados obtenidos.</p>`);
T('graficas', 'Qué gráfica usar', String.raw`
<table class="tb"><thead><tr><th>Tipo de variable</th><th>Gráfica recomendada</th></tr></thead><tbody>
<tr><td class="l">Cualitativa</td><td class="l">Circular (pastel), barras</td></tr>
<tr><td class="l">Cuantitativa discreta con pocos valores</td><td class="l">Líneas, barras, puntos</td></tr>
<tr><td class="l">Series de tiempo</td><td class="l">Líneas</td></tr>
<tr><td class="l">Cuantitativa discreta con muchos valores / continua</td><td class="l">Histograma, polígono de frecuencias, puntos</td></tr>
<tr><td class="l">Cualquier variable con frecuencias acumuladas</td><td class="l">Ojiva</td></tr></tbody></table>`);
T('intervalos', 'Intervalos y límites', String.raw`
<p>Los datos continuos se agrupan en intervalos. Existen varias convenciones para decidir a qué clase pertenece un dato que cae justo en un límite:</p>
<ul><li><b>$(a,\,b]$</b> semiabierto por la izquierda: el límite superior sí entra (la primera clase es cerrada, para que entre el mínimo). Es la convención de las tablas de calificaciones del cuadernillo.</li>
<li><b>$[a,\,b)$</b> semiabierto por la derecha: el límite inferior sí entra (la última clase es cerrada para que entre el máximo).</li>
<li><b>Límites incluidos $[a,\,b]$:</b> para datos <i>discretos</i> (enteros): 152–155, 156–159… Entre una clase y la siguiente queda un «hueco» (155 → 156).</li></ul>
<h4>Fronteras (límites reales) de clase</h4>
<p>Si los datos son enteros, la unidad mínima es 1, y $\frac12=0.5$. Se restan 0.5 al límite inferior y se suman 0.5 al superior: <b>54.5 – 59.5</b>, <b>59.5 – 64.5</b>… Así no hay huecos y los histogramas no tienen espacios entre barras. Las fórmulas de mediana y moda para datos agrupados se aplican con estas fronteras.</p>`);
T('sturges', 'Regla de Sturges y número de clases', String.raw`
<p>Criterio para decidir cuántos intervalos $k$ usar con $n$ datos:</p>
<div class="fm">$$k = 1 + 3.32\,\log_{10} n \qquad\text{o bien}\qquad k \approx \sqrt n$$</div>
<p>Para $n=60$: $k = 1+3.32\log 60 = 6.90 \approx 7$ clases (Sturges); $\sqrt{60}=7.75$.</p>
<h4>Tamaño (amplitud) del intervalo</h4>
<div class="fm">$$\text{Rango}=L_{sup}-L_{inf}\qquad T.I.=\frac{\text{Rango}}{\text{núm. de intervalos}}$$</div>
<ul><li>Si el cociente es <b>exacto</b> (p. ej. $50/8=6.25$) se usa tal cual («fracción pura»).</li><li>Si <b>no es exacto</b> ($50/7=7.14$) se redondea <b>hacia arriba</b> (7.2) para que $k$ intervalos cubran todo el rango.</li></ul>`);
T('frecuencias', 'Tipos de frecuencia', String.raw`
<ul><li><b>Absoluta $f_i$:</b> cuántos datos caen en la clase.</li>
<li><b>Relativa $F_r$:</b> proporción o porcentaje del total: $F_r=\dfrac{f_i}{n}\cdot100$ (regla de tres: $n \to 100\%$). La suma puede quedar entre 99.9 % y 100.1 % por redondeo.</li>
<li><b>Acumulada $F_a$:</b> suma de las frecuencias hasta esa clase («a lo más <i>límite superior</i>»).</li>
<li><b>Relativa acumulada $F_{ra}$:</b> $F_a/n\cdot 100$.</li>
<li><b>Marca de clase $x_i=\dfrac{L_{inf}+L_{sup}}{2}$:</b> punto medio, representa a todos los datos de la clase. (Se escribe $y_i$ si la variable es $Y$.)</li></ul>`);
T('histograma', 'Histograma, polígono y ojiva', String.raw`
<ul><li><b>Histograma:</b> barras pegadas; la base es el intervalo y la altura es $f$ (o $F_r$).</li>
<li><b>Polígono de frecuencias:</b> se unen con rectas los puntos medios (marcas de clase) de la parte superior de las barras; se cierra en el eje con una clase vacía a cada lado.</li>
<li><b>Ojiva:</b> gráfica de la frecuencia acumulada contra el <i>límite superior</i>. Siempre sube; un tramo horizontal indica clase sin datos. El tramo de <b>mayor pendiente</b> es donde se concentran más datos.</li></ul>`);
T('media', 'Media, mediana y moda', String.raw`
<p><b>Medidas de tendencia central:</b> un solo valor que resume dónde se «centran» los datos.</p>
<ul><li><b>Media (promedio):</b> $\bar x=\dfrac{\sum x_i}{n}$. Es el punto de equilibrio: <b>$\sum (x_i-\bar x)=0$</b>.</li>
<li><b>Mediana:</b> dato central. Si $n$ es par, promedio de los dos centrales.</li>
<li><b>Moda:</b> dato de mayor frecuencia. Puede no existir (amodal), o ser bimodal, trimodal…</li></ul>
<h4>Datos agrupados</h4>
<div class="fm">$$\bar x=\frac{\sum x_i f_i}{n}\qquad \tilde x = L_i+\frac{\frac n2-F_{ant}}{f_{med}}\,c\qquad \hat x=L_i+\frac{\Delta_1}{\Delta_1+\Delta_2}\,c$$</div>
<p>$L_i$: límite inferior (frontera) de la clase; $F_{ant}$: acumulada anterior; $f_{med}$: frecuencia de la clase; $c$: amplitud; $\Delta_1=f_i-f_{i-1}$ y $\Delta_2=f_i-f_{i+1}$.</p>
<p>Si las clases tienen <b>amplitudes distintas</b>, se usan las alturas $h_i=f_i/a_i$ en lugar de $f_i$, y la clase modal es la de mayor <b>altura</b>.</p>
<div class="note">La mediana usa <b>interpolación</b>: estimar un valor desconocido entre dos puntos conocidos.</div>`, true);
T('dispersion', 'Medidas de dispersión', String.raw`
<p>La media sola no basta: cuatro grupos distintos pueden tener la misma media (15) y ser muy diferentes. Hay que medir <b>qué tan alejados</b> están los datos.</p>
<p>La suma de desviaciones $\sum(x_i-\bar x)$ siempre es 0 (positivas y negativas se cancelan). Se evita con <b>valor absoluto</b> o elevando <b>al cuadrado</b>.</p>
<div class="fm">$$D.M.=\frac{\sum f_i\,|x_i-\bar x|}{n}\qquad S^2=\frac{\sum f_i\,(x_i-\bar x)^2}{n}\qquad S=\sqrt{S^2}$$</div>
<ul><li><b>Poblacional</b> ($\sigma^2$): se divide entre $n$. <b>Muestral</b> ($s^2$): entre $n-1$ (estimador insesgado); con $n$ grande casi no hay diferencia.</li>
<li>La varianza nunca es negativa. La desviación estándar vuelve a las unidades originales.</li></ul>
<h4>Otro modelo (se obtiene desarrollando el binomio)</h4>
<div class="fm">$$S^2=\frac{\sum x_i^2 f_i}{n}-\bar x^{\,2}$$</div>
<div class="warn">Para usar este modelo <b>no redondees la media</b>: al elevarla al cuadrado el error se amplifica (con la tabla de calificaciones, usar 75.3 en lugar de 75.33 cambia la varianza de 133.6 a 138.7).</div>`, true);
T('binomio', 'Desarrollo del binomio', String.raw`
<div class="fm">$$(a+b)^2=a^2+2ab+b^2$$</div>
<p>Sale de multiplicar $(a+b)(a+b)$ con la propiedad distributiva. Se usa para deducir la fórmula corta de la varianza:</p>
<div class="fm">$$\frac{\sum (x_i-\bar x)^2 f_i}{n}=\frac{\sum x_i^2 f_i}{n}-2\bar x\frac{\sum x_i f_i}{n}+\bar x^2\frac{\sum f_i}{n}=\frac{\sum x_i^2 f_i}{n}-\bar x^2$$</div>`);
T('posicion', 'Cuartiles, deciles y percentiles', String.raw`
<ul><li><b>Cuartiles $Q_1,Q_2,Q_3$:</b> parten los datos ordenados en 4 bloques de 25 %. $Q_2$ es la mediana. Rango intercuartílico $IQR=Q_3-Q_1$ (el «corazón» de los datos).</li>
<li><b>Deciles $D_1\ldots D_9$</b> (de 10 % en 10 %) y <b>percentiles $P_1\ldots P_{99}$</b>. $D_5=Q_2=P_{50}$. Estar en $P_{90}$ significa superar al 90 % del grupo.</li></ul>
<h4>Posición</h4>
<div class="fm">$$L=\frac{k\,(N+1)}{100}$$</div>
<p>Si $L$ no es entero, se interpola entre los datos de las posiciones $\lfloor L\rfloor$ y $\lfloor L\rfloor+1$. ($Q_1=P_{25}$, $D_5=P_{50}$.)</p>
<h4>Diagrama de caja y bigotes</h4>
<p>Resume cinco números: mínimo, $Q_1$, mediana, $Q_3$ y máximo. La caja encierra el 50 % central. Son <b>atípicos</b> los datos fuera de $[\,Q_1-1.5\,IQR,\; Q_3+1.5\,IQR\,]$.</p>`);
T('contingencia', 'Tablas de contingencia (dos variables cualitativas)', String.raw`
<p>Cruzan dos variables cualitativas: cada celda es una <b>frecuencia conjunta</b>; los totales de fila y columna son <b>frecuencias marginales</b>.</p>
<ul><li><b>Conjunta:</b> $P(A\cap B)=\dfrac{\text{celda}}{\text{total general}}$</li><li><b>Marginal:</b> $P(A)=\dfrac{\text{total de la fila (o columna)}}{\text{total general}}$</li><li><b>Condicional:</b> $P(B\mid A)=\dfrac{\text{celda}}{\text{total de la fila de }A}$ (el universo se reduce a la fila).</li></ul>
<div class="tip">Regla para completar tablas: los totales de cada fila y de cada columna deben «cuadrar» con el total general.</div>`);
T('covarianza', 'Covarianza y diagrama de dispersión', String.raw`
<p>Con datos bivariados $(x_i,y_i)$ se grafica un <b>diagrama de dispersión</b>. El punto $(\bar x,\bar y)$ es el <b>centroide</b>: pertenece a la recta de mejor ajuste.</p>
<div class="fm">$$s_{xy}=\frac{\sum (x_i-\bar x)(y_i-\bar y)}{n-1}\qquad \sigma_{xy}=\frac{\sum (x_i-\bar x)(y_i-\bar y)}{n}$$</div>
<p>Signo $>0$: relación directa; $<0$: inversa. Sus unidades son producto de las de $x$ y $y$ (cm·kg), por eso no sirve por sí sola para medir la <i>fuerza</i>.</p>`);
T('pearson', 'Coeficiente de correlación de Pearson', String.raw`
<div class="fm">$$r=\frac{n\sum xy-\sum x\sum y}{\sqrt{\left[n\sum x^2-(\sum x)^2\right]\left[n\sum y^2-(\sum y)^2\right]}}\qquad -1\le r\le 1$$</div>
<ul><li>$r=1$: todos los puntos en una recta creciente. $r=-1$: recta decreciente (proporcionalidad inversa). $r=0$: no hay relación lineal.</li><li>Orientación: $|r|\ge0.8$ fuerte, $0.5$–$0.8$ moderada, $<0.5$ débil.</li></ul>
<div class="warn"><b>Autocomprobación:</b> $r$ <u>nunca</u> puede salir mayor que 1 o menor que −1. Si te da 1.17, hay un error de cuentas.</div>
<p>Correlación ≠ causalidad: «¿se mueven juntas?» frente a «¿una causa la otra?».</p>`);
T('regresion', 'Recta de mínimos cuadrados', String.raw`
<p>La recta $Y=mX+b$ que minimiza la suma de los cuadrados de las distancias verticales de los puntos a la recta:</p>
<div class="fm">$$m=\frac{n\sum xy-\sum x\sum y}{n\sum x^2-(\sum x)^2}\qquad b=\frac{\sum y-m\sum x}{n}$$</div>
<p>La correlación responde «¿se mueven juntas?»; la regresión responde «si conozco una variable, ¿cuánto valdrá la otra?». Sirve para <b>interpolar</b> (valores dentro del rango de los datos); extrapolar lejos de ellos es arriesgado.</p>
<div class="note">Para estimar $x$ a partir de $y$ lo correcto es ajustar la recta de $X$ sobre $Y$; despejar $x$ de la recta de $Y$ sobre $X$ sólo es una aproximación (coinciden si $|r|=1$).</div>`);
T('aleatorio', 'Fenómenos determinísticos y aleatorios', String.raw`
<ul><li><b>Determinístico:</b> el resultado se predice con certeza (relación causa-efecto). Ej.: costo de 35 litros de gasolina a 24.10 pesos el litro; la fecha del próximo eclipse.</li>
<li><b>Aleatorio:</b> tiene varios resultados posibles que no se pueden predecir con certeza; obedece al azar. Ej.: lanzar una moneda, el resultado de una rifa.</li></ul>`);
T('espacio', 'Espacio muestral y eventos', String.raw`
<ul><li><b>Espacio muestral $\Omega$</b> (o $S$): conjunto de <i>todos</i> los resultados posibles de un experimento aleatorio. Moneda: $\Omega=\{a,s\}$. Dado: $\Omega=\{1,2,3,4,5,6\}$.</li>
<li><b>Evento</b> (suceso): cualquier subconjunto de $\Omega$ ($A,B,C…$). Ej.: $A=\{2,4,6\}$ «cae par».</li>
<li><b>Evento simple:</b> un solo elemento. <b>Evento seguro:</b> igual a $\Omega$. <b>Evento imposible:</b> $\varnothing$.</li></ul>
<h4>Principio fundamental del conteo</h4>
<p>3 monedas: $2\times2\times2=8$ resultados. Una moneda y un dado: $2\times 6=12$.</p>`);
T('enfoques', 'Enfoques de la probabilidad', String.raw`
<ul><li><b>Subjetivo:</b> asignada por una persona según su experiencia/evidencia. «¿Qué probabilidad hay de que hoy llueva?»</li>
<li><b>Frecuencial:</b> se basa en una serie larga de repeticiones: $P(A)\approx\dfrac{\text{veces que ocurre }A}{\text{veces que se repite}}$. (Ley de los grandes números: al repetir muchas veces, la frecuencia relativa se estabiliza.)</li>
<li><b>Clásico (Laplace):</b> si todos los resultados son igualmente probables, $P(A)=\dfrac{n(A)}{n(\Omega)}=\dfrac{\text{casos favorables}}{\text{casos posibles}}$.</li></ul>
<p>Siempre: $0\le P(A)\le1$, $P(\Omega)=1$, $P(\varnothing)=0$.</p>`);
T('reglas', 'Reglas de la probabilidad', String.raw`
<ul><li><b>«O» = unión ∪</b> y <b>«Y» = intersección ∩</b>.</li>
<li><b>Regla de la adición:</b> $P(A\cup B)=P(A)+P(B)-P(A\cap B)$ (se resta una vez la intersección porque se contó dos veces).</li>
<li><b>Mutuamente excluyentes</b> ($A\cap B=\varnothing$): $P(A\cup B)=P(A)+P(B)$.</li>
<li><b>Complemento:</b> $P(A')=1-P(A)$ («que no ocurra»).</li>
<li><b>Tres eventos:</b> $P(A\cup B\cup C)=P(A)+P(B)+P(C)-P(A\cap B)-P(A\cap C)-P(B\cap C)+P(A\cap B\cap C)$.</li>
<li><b>Leyes de De Morgan:</b> $(A\cup B)'=A'\cap B'$ y $(A\cap B)'=A'\cup B'$.</li></ul>
<div class="tip">Con problemas de «a lo más» o «al menos» suele convenir usar el complemento. «Al menos uno» $=1-P(\text{ninguno})$.</div>`);
T('condicional', 'Probabilidad condicional e independencia', String.raw`
<div class="fm">$$P(B\mid A)=\frac{P(A\cap B)}{P(A)},\;P(A)>0$$</div>
<p>Se lee «probabilidad de $B$ dado que ocurrió $A$»: el espacio muestral se reduce a $A$.</p>
<h4>Regla del producto e independencia</h4>
<div class="fm">$$P(A\cap B)=P(A)\,P(B\mid A)$$</div>
<p>$A$ y $B$ son <b>independientes</b> si saber que ocurrió uno no cambia la probabilidad del otro: $P(B\mid A)=P(B)$, es decir $P(A\cap B)=P(A)P(B)$.</p>
<div class="warn">No confundir <b>independientes</b> (no se afectan) con <b>mutuamente excluyentes</b> (no pueden ocurrir juntos). Si dos eventos tienen probabilidad positiva y son excluyentes, ¡son dependientes!</div>`);
T('conteo', 'Principios de conteo, permutaciones y combinaciones', String.raw`
<ul><li><b>Principio multiplicativo:</b> si una tarea tiene $n_1$ formas y otra $n_2$, juntas hay $n_1\cdot n_2$.</li>
<li><b>Principio aditivo:</b> si son excluyentes, se suman: $n_1+n_2$.</li>
<li><b>Factorial:</b> $n!=n(n-1)\cdots 2\cdot1$ ordenaciones de $n$ elementos distintos ($0!=1$).</li>
<li><b>Permutación</b> (el orden <i>sí</i> importa): $_nP_r=\dfrac{n!}{(n-r)!}$. Ej.: presidente, vicepresidente y secretario.</li>
<li><b>Combinación</b> (el orden <i>no</i> importa): $_nC_r=\dbinom nr=\dfrac{n!}{r!\,(n-r)!}$. Ej.: un comité.</li></ul>
<div class="note">Pregunta clave: «¿si cambio el orden, el resultado es distinto?» Sí → permutación; No → combinación.</div>
<p>Probabilidad con combinaciones: $P=\dfrac{\text{formas favorables}}{\text{formas totales}}$, ambas contadas con $\binom nr$.</p>`);
T('caos', 'Teoría del caos', String.raw`
<p>«En todo desorden hay un orden». Muchos sistemas considerados predecibles tienen límites severos de previsibilidad: son <b>muy sensibles a las condiciones iniciales</b> (efecto mariposa).</p>
<ul><li>Los pronósticos del tiempo más allá de 7–10 días son poco confiables.</li><li>Los mercados financieros son difíciles de predecir.</li><li>Pequeños eventos históricos pueden cambiar el curso de las naciones.</li><li>Sistemas biológicos (corazón, cerebro) muestran patrones complejos.</li></ul>
<p><b>Experimento de Lorenz (1961):</b> al reintroducir un dato redondeado de 0.506127 a 0.506 en un modelo del clima, el sistema evolucionó de manera completamente distinta. El caos no es desorden total, sino un orden complejo con patrones que se pueden estudiar matemáticamente.</p>`);

'use strict';
/* =====================================================================
   BANCO DE PROBLEMAS (1/3) — ayudantes + problemas 1–17 del documento «Problemas de Probabilidad»
   El enunciado se ve siempre; la solución sólo aparece al pulsar el botón de cada apartado.
   ===================================================================== */
const ansP = (n, d) => `$${ftex(n, d)}$ ≈ ${fmt(n / d, 4)} = <b>${fmt(n / d * 100, 2)} %</b>`;
const ansPB = (n, d) => `$${bftex(n, d)}$ ≈ ${bdec(n, d, 6)}`;
const pairsTxt = a => a.map(p => `(${p[0]},${p[1]})`).join(' ');
function gridDice(pred, o = {}) {
  let h = '<div class="dgrid"><div></div>' + [1, 2, 3, 4, 5, 6].map(i => `<div class="hd">${i}</div>`).join('');
  for (let a = 1; a <= 6; a++) { h += `<div class="hd">${a}</div>`; for (let b = 1; b <= 6; b++) h += `<div class="dcell ${pred(a, b) ? 'a' : ''}" title="(${a},${b})">${a + b}</div>`; }
  return h + '</div><div class="sub">Fila = 1.er dado · columna = 2.º dado · cada celda muestra la suma. Las celdas verdes son los casos favorables.</div>';
}
const dicePart = (pred, descr) => () => {
  const fav = dice2().filter(([a, b]) => pred(a, b)), n = fav.length;
  return {
    steps: [
      ['Espacio muestral', `Al lanzar un par de dados hay $6\\times 6=36$ resultados equiprobables $(d_1,d_2)$.`],
      ['Casos favorables', `${descr}<br>Hay <b>${n}</b> casos favorables.${n <= 18 ? '<br><span class="sub mono">' + pairsTxt(fav) + '</span>' : ''}${gridDice(pred)}`],
      ['Probabilidad clásica', `$P=\\dfrac{n(A)}{n(\\Omega)}=\\dfrac{${n}}{36}=${ftex(n, 36)}$`]],
    ans: ansP(n, 36)
  };
};
/* --- Venn de 3 conjuntos --- */
function venn3(t) {
  const abc = t.ABC, ab = t.AB - abc, ac = t.AC - abc, bc = t.BC - abc;
  const a = t.A - ab - ac - abc, b = t.B - ab - bc - abc, c = t.C - ac - bc - abc;
  return { a, b, c, ab, ac, bc, abc, n: t.N - (a + b + c + ab + ac + bc + abc) };
}
const RK = { a: 'solo A', b: 'solo B', c: 'solo C' };
function vennPart(cnt, N, keys, text, labels, unit = '') {
  return () => {
    const vals = keys.map(k => cnt[k]), s = sum(vals);
    return {
      steps: [
        ['Diagrama de Venn con todas las regiones', `Se llena <b>de adentro hacia afuera</b>: primero la intersección de los tres, luego las intersecciones de dos (restando la triple) y al final las partes «sólo». Lo que queda fuera de los círculos es «ninguno».${svgVenn3({ labels, counts: cnt })}`],
        ['Regiones que pide el inciso', `${text}${svgVenn3({ labels, counts: cnt, hi: keys })}`],
        ['Sumar y dividir', `Casos: $${vals.join('+')}=${s}$ de un total de $${N}$.<br>$P=\\dfrac{${s}}{${N}}=${ftex(s, N)}$`]],
      ans: ansP(s, N)
    };
  };
}
const ALL = ['a', 'b', 'c', 'ab', 'ac', 'bc', 'abc', 'n'];
/* distribución de la suma (convolución) para dados no estándar */
function convolve(w1, w2) { const o = {}; Object.entries(w1).forEach(([a, pa]) => Object.entries(w2).forEach(([b, pb]) => { const s = +a + +b; o[s] = (o[s] || 0) + pa * pb; })); return o; }

const BANK = [];
const CH = n => ({ t: 'Cuaderno ' + n, c: 'g' });
const TG = { frec: { t: 'Frecuencial y clásica', c: 'b' }, cond: { t: 'Condicional', c: 'v' }, ind: { t: 'Independencia', c: 'c' }, rep: { t: 'Repaso', c: '' }, cua: { t: 'Ejemplos del cuaderno', c: 'g' }, conteo: { t: 'Conteo', c: 'g' }, med: { t: 'Medicina', c: 'c' }, der: { t: 'Derecho', c: 'v' }, vet: { t: 'Veterinaria', c: 'g' }, odo: { t: 'Odontología', c: 'b' }, ni: { t: 'Negocios internacionales', c: '' } };
const add = (grp, n, title, q, parts, tags = [], ctx = '') => BANK.push({ id: grp + n, grp, n, title, q, parts, ctx, tags: [TG[grp], ...tags].filter(Boolean) });

/* ---------- 1. Dos dados ---------- */
add('frec', 1, 'Lanzamiento de un par de dados', 'Sea el experimento del lanzamiento de un par de dados. Calcular la probabilidad de los siguientes eventos (considerando la suma de los puntos obtenidos):', [
  { l: 'a', q: 'Que la suma de los números sea un número par.', sol: dicePart((a, b) => (a + b) % 2 === 0, 'Suma par: 2, 4, 6, 8, 10 o 12. Los dados dan par cuando ambos son pares o ambos impares.') },
  { l: 'b', q: 'Que la suma sea un número primo.', sol: dicePart((a, b) => PRIMES.includes(a + b), 'Las sumas posibles van de 2 a 12; son primas: 2, 3, 5, 7 y 11.') },
  { l: 'c', q: 'Tirar menos de 7.', sol: dicePart((a, b) => a + b < 7, '«Menos de 7» significa suma 2, 3, 4, 5 o 6 (el 7 no cuenta).') },
  { l: 'd', q: 'Tirar 11 o más.', sol: dicePart((a, b) => a + b >= 11, 'Suma 11 o 12: (5,6), (6,5) y (6,6).') }
], [CH('p. 66')]);
/* ---------- 2. Cuatro monedas ---------- */
add('frec', 2, 'Cuatro monedas', '¿Cuál es la probabilidad de que al menos aparezca un águila, cuando se lanzan 4 monedas simultáneamente?', [{
  l: '', q: 'P(al menos un águila)', sol: () => ({
    steps: [['Espacio muestral', `Por el principio fundamental del conteo: $2\\cdot2\\cdot2\\cdot2=16$ resultados.${svgTree(4, s => s === 'SSSS')}`],
    ['Usar el complemento', `«Al menos un águila» es lo contrario de «ninguna águila» (las 4 caen sol). Sólo hay <b>1</b> resultado así: $(s,s,s,s)$.<br>$P(\\text{ninguna})=\\dfrac1{16}$.`],
    ['Restar de 1', `$P(\\text{al menos una})=1-\\dfrac1{16}=\\dfrac{15}{16}$`]], ans: ansP(15, 16)
  })
}], [CH('p. 68')]);
/* ---------- 3. Tarjetas ---------- */
add('frec', 3, 'Tarjetas de colores', 'De 100 tarjetas que se tienen en total, de las cuales 35 son rojas, 30 negras, 20 blancas, 10 anaranjadas y 5 amarillas; si se extrae una tarjeta al azar (todas tienen la misma posibilidad de ser seleccionadas) ¿cuál es la probabilidad de que sea blanca o negra?', [{
  l: '', q: 'P(blanca o negra)', sol: () => ({
    steps: [['Planteamiento', `«O» significa unión: $P(B\\cup N)$. Una tarjeta no puede ser blanca y negra a la vez, así que los eventos son <b>mutuamente excluyentes</b> ($B\\cap N=\\varnothing$).`],
    ['Probabilidad de cada color', `$P(B)=\\dfrac{20}{100}$, $P(N)=\\dfrac{30}{100}$`],
    ['Sumar', `$P(B\\cup N)=P(B)+P(N)=\\dfrac{20}{100}+\\dfrac{30}{100}=\\dfrac{50}{100}=\\dfrac12$`]], ans: ansP(1, 2)
  })
}], [CH('p. 68')]);
/* ---------- 4. Nadadores ---------- */
add('frec', 4, 'Prueba de natación', 'Tres estudiantes A, B y C intervienen en una prueba de natación. A y B tienen la misma probabilidad de ganar y además tienen el doble de probabilidad que la de C. Hallar la probabilidad de que:', [
  { l: 'a', q: 'Gane A, gane B, gane C (la probabilidad de cada uno).', sol: () => ({ steps: [['Variable auxiliar', `Sea $P(C)=x$. Entonces $P(A)=P(B)=2x$.`], ['Los tres eventos cubren todo $\\Omega$ (no hay empates)', `$P(A)+P(B)+P(C)=1\\Rightarrow 2x+2x+x=1\\Rightarrow 5x=1\\Rightarrow x=\\dfrac15$`], ['Sustituir', `$P(C)=\\dfrac15,\\quad P(A)=P(B)=\\dfrac25$`]], ans: `$P(A)=\\frac25$, $P(B)=\\frac25$, $P(C)=\\frac15$ (40 %, 40 %, 20 %)` }) },
  { l: 'b', q: 'Gane A o C.', sol: () => ({ steps: [['Eventos excluyentes', `Sólo uno puede ganar, por tanto $P(A\\cup C)=P(A)+P(C)$.`], ['Sumar', `$\\dfrac25+\\dfrac15=\\dfrac35$`]], ans: ansP(3, 5) }) },
  { l: 'c', q: 'No gane A.', sol: () => ({ steps: [['Complemento', `$P(A')=1-P(A)$`], ['Calcular', `$1-\\dfrac25=\\dfrac35$ (también $P(B)+P(C)=\\frac25+\\frac15=\\frac35$)`]], ans: ansP(3, 5) }) }
], [CH('p. 66')]);
/* ---------- 5. Reprobados (Venn) ---------- */
{
  const cnt = venn3({ A: 47, B: 31, C: 35, AB: 8, AC: 12, BC: 13, ABC: 5, N: 100 }), L = ['Mat', 'Fís', 'Bio'], v = (k, t) => vennPart(cnt, 100, k, t, L);
  add('frec', 5, 'Alumnos reprobados', 'Las proporciones de alumnos reprobados de una cierta escuela son: Matemáticas el 47 %, Física el 31 %, Biología el 35 %, Matemáticas y Física el 8 %, Matemáticas y Biología el 12 %, Física y Biología el 13 %, Matemáticas, Física y Biología el 5 %. Si seleccionamos un estudiante al azar, calcular la probabilidad de que haya reprobado:', [
    { l: 'a', q: 'Matemáticas únicamente.', sol: v(['a'], 'Sólo Mat: dentro del círculo de Matemáticas pero fuera de los otros dos.') },
    { l: 'b', q: 'Biología, pero no Matemáticas ni Física.', sol: v(['c'], 'Sólo Bio.') },
    { l: 'c', q: 'Biología o Física.', sol: v(['b', 'c', 'ab', 'ac', 'bc', 'abc'], 'Unión $B\\cup F$: cualquier región que esté dentro del círculo de Biología o del de Física.') },
    { l: 'd', q: 'Física o Matemáticas, pero no ambas.', sol: v(['a', 'b', 'ac', 'bc'], 'Exactamente una de las dos (no importa Biología): $(F\\cup M)-(F\\cap M)$.') },
    { l: 'e', q: 'Matemáticas y Física.', sol: v(['ab', 'abc'], 'Intersección $M\\cap F$ (incluye a quienes además reprobaron Biología).') },
    { l: 'f', q: 'Matemáticas y Biología, pero no Física.', sol: v(['ac'], 'Sólo la zona $M\\cap B$ que queda fuera de Física.') },
    { l: 'g', q: 'A lo más dos materias.', sol: v(['a', 'b', 'c', 'ab', 'ac', 'bc', 'n'], '«A lo más dos» = 0, 1 o 2 materias: todo menos la región central (las tres).') },
    { l: 'h', q: 'Al menos una materia.', sol: v(['a', 'b', 'c', 'ab', 'ac', 'bc', 'abc'], '«Al menos una» = todo menos «ninguna» (lo que queda fuera de los círculos).') },
    { l: 'i', q: 'Ninguna de las 3 materias.', sol: v(['n'], 'Fuera de los tres círculos: $100-85=15$.') }
  ], [CH('p. 66'), { t: 'Diagrama de Venn', c: 'g' }]);
}
/* ---------- 6. Sabores ---------- */
{
  const FL = ['Á', 'D', 'M'], omegaR = () => { const o = []; FL.forEach(a => FL.forEach(b => FL.forEach(c => o.push(a + b + c)))); return o; };
  const omegaS = () => omegaR().filter(s => new Set(s).size === 3);
  const matches = s => [...s].filter((ch, i) => ch === FL[i]).length;
  add('frec', 6, 'Probando tres sabores', 'A un estudiante se le pide que diga la clase de sabor que tienen 3 drogas diferentes (ácido, dulce o amargo), cada uno de los cuales corresponde a una droga. El estudiante desconoce las drogas y su sentido del gusto es defectuoso, de tal modo que él tratará de adivinar.', [
    { l: 'a', q: 'Construir el espacio muestral, realizando el experimento con reemplazamiento y sin reemplazamiento.', sol: () => ({
      steps: [['Notación', `Escribimos un resultado como una terna: el sabor que el estudiante asigna a la droga 1, a la 2 y a la 3. Á = ácido, D = dulce, M = amargo.`],
      ['Con reemplazamiento (puede repetir sabor)', `Cada droga tiene 3 opciones: $3\\cdot3\\cdot3=27$ resultados.<div class="mono sub" style="line-height:1.9">${omegaR().join(' · ')}</div>`],
      ['Sin reemplazamiento (cada sabor se usa una vez)', `Son permutaciones de 3 sabores: $3\\cdot2\\cdot1=3!=6$ resultados.<div class="mono sub" style="line-height:1.9">${omegaS().join(' · ')}</div>`]],
      ans: `Con reemplazamiento $n(\\Omega)=27$; sin reemplazamiento $n(\\Omega)=6$.` }) },
    { l: 'b', q: '¿Cuál es la probabilidad de que acierte exactamente en 2 de los casos?', sol: () => {
      const R = omegaR().filter(s => matches(s) === 2), Sx = omegaS().filter(s => matches(s) === 2);
      return { steps: [['Resultado correcto', `Supongamos que lo correcto es Á–D–M (droga 1, 2, 3).`],
      ['Con reemplazamiento', `Exactamente 2 aciertos: eliges cuál droga falla (3 formas) y ese sabor puede ser cualquiera de los 2 incorrectos: $3\\cdot2=${R.length}$ casos.<div class="mono sub">${R.join(' · ')}</div>$P=\\dfrac{${R.length}}{27}=${ftex(R.length, 27)}$`],
      ['Sin reemplazamiento', `Si ya acertó 2 drogas, el tercer sabor que queda es forzosamente el correcto: ¡no existe ninguna terna con exactamente 2 aciertos! Casos = ${Sx.length}.<br>$P=\\dfrac{0}{6}=0$`]],
        ans: `Con reemplazamiento $\\frac29$ ≈ 0.2222 (22.22 %). Sin reemplazamiento: 0 (imposible).` };
    } }
  ], [CH('p. 72')]);
}
/* ---------- 7. Soldados ---------- */
{
  const cnt = venn3({ A: 80, B: 70, C: 50, AB: 20, AC: 25, BC: 30, ABC: 10, N: 150 }), L = ['Ojo', 'Oído', 'Pierna'], v = (k, t) => vennPart(cnt, 150, k, t, L);
  add('frec', 7, 'Soldados en batalla', 'De 150 soldados que participaron en una cruenta batalla, 80 perdieron un ojo, 70 perdieron un oído, 50 perdieron una pierna, 20 perdieron un ojo y un oído, 25 perdieron un ojo y una pierna, 30 perdieron un oído y una pierna y 10 perdieron un ojo, una pierna y un oído. De los 150 soldados se selecciona uno al azar. ¿Cuál es la probabilidad de que:', [
    { l: 'a', q: 'Haya quedado ileso?', sol: v(['n'], 'Ileso = no perdió ningún órgano: fuera de los tres círculos. $150-135=15$.') },
    { l: 'b', q: 'Haya perdido únicamente 1 de sus órganos?', sol: v(['a', 'b', 'c'], 'Sólo uno: las tres regiones «solo ojo», «solo oído» y «solo pierna».') }
  ], [CH('p. 66'), { t: 'Diagrama de Venn', c: 'g' }]);
}
/* ---------- 8. Automóviles ---------- */
{
  const cnt = { abc: 7, ab: 3, bc: 2, ac: 4 }; cnt.a = 23 - 3 - 4 - 7; cnt.b = 27 - 3 - 2 - 7; cnt.c = 20 - 2 - 4 - 7; cnt.n = 47 - sum(['a', 'b', 'c', 'ab', 'ac', 'bc', 'abc'].map(k => cnt[k]));
  const L = ['Dir. hidr.', 'Cambios aut.', 'Radio'], v = (k, t) => vennPart(cnt, 47, k, t, L);
  add('frec', 8, 'Agencia automotriz', 'Una agencia automotriz vendió 47 automóviles, 23 de ellos tenían dirección hidráulica, 27 tenían cambios automáticos y 20 tenían radio, 7 tenían dirección hidráulica, cambios automáticos y radio, 3 tenían dirección hidráulica y cambios automáticos pero no tenían radio, 2 tenían cambios automáticos y radio pero no tenían dirección hidráulica y 4 tenían dirección hidráulica y radio, pero no tenían cambios automáticos. Se selecciona un automóvil al azar de los vendidos, hallar la probabilidad de que:', [
    { l: 'a', q: 'Tuviera dirección hidráulica o radio.', sol: v(['a', 'ab', 'ac', 'c', 'bc', 'abc'], 'Unión $D\\cup R$: todo lo que esté en el círculo de dirección o en el de radio.') },
    { l: 'b', q: 'Tuviera cambios automáticos o dirección hidráulica, pero no radio.', sol: v(['a', 'b', 'ab'], '$(C\\cup D)$ pero fuera del círculo de radio.') },
    { l: 'c', q: 'Solamente tuviera un accesorio.', sol: v(['a', 'b', 'c'], 'Las tres regiones «solo».') }
  ], [CH('p. 66'), { t: 'Diagrama de Venn', c: 'g' }]);
}
/* ---------- 9. Circuitos ---------- */
{
  const cnt = { ab: 1, bc: 1, ac: 2, a: 3 }; cnt.abc = 7 - cnt.a - cnt.ab - cnt.ac; cnt.b = 5 - cnt.ab - cnt.bc - cnt.abc; cnt.c = 4 - cnt.bc - cnt.ac - cnt.abc;
  cnt.n = 10 - sum(['a', 'b', 'c', 'ab', 'ac', 'bc', 'abc'].map(k => cnt[k]));
  const L = ['Filamento', 'Conexión', 'Alambres'], v = (k, t) => vennPart(cnt, 10, k, t, L);
  add('frec', 9, 'Circuitos de alumbrado defectuosos', 'En una prueba de algunos circuitos de alumbrado eléctrico se encontraron 10 defectuosos. De éstos, 7 tenían filamentos rotos, 5 tenían conexiones defectuosas y 4 tenían alambres rotos. Uno de ellos tenía el filamento roto y la conexión defectuosa, pero los alambres estaban bien; uno tenía la conexión defectuosa y un alambre roto, pero los filamentos estaban bien; 2 tenían filamentos y alambres rotos, pero las conexiones estaban bien y 3 tenían solamente los filamentos rotos. Si seleccionamos un circuito defectuoso al azar, hallar la probabilidad de que:', [
    { l: 'a', q: '¿Fuera un circuito defectuoso debido a las tres fallas?', sol: v(['abc'], 'Primero se calcula la región central: filamentos 7 − (3 solo + 1 + 2) = <b>1</b>.') },
    { l: 'b', q: '¿Fuera un circuito con alambres rotos solamente?', sol: v(['c'], 'Alambres 4 − (1 + 2 + 1 central) = <b>0</b>: ¡no hay ninguno! La probabilidad de un evento imposible es 0.') }
  ], [CH('p. 66'), { t: 'Diagrama de Venn', c: 'g' }]);
}
/* ---------- 10. Tres tetraedros ---------- */
add('frec', 10, 'Tres tetraedros', 'Tres tetraedros regulares tienen 1, 2, 3 y 4 puntos en sus caras. ¿Qué resultado tiene mayor probabilidad de ocurrir cuando se lanzan los 3 tetraedros en forma simultánea? Por resultado queremos decir la suma de los puntos de las caras que quedan hacia abajo.', [{
  l: '', q: '¿Qué suma es la más probable y cuánto vale su probabilidad?', sol: () => {
    const t = { 1: 1, 2: 1, 3: 1, 4: 1 }, d = convolve(convolve(t, t), t), ks = Object.keys(d).map(Number), mx = Math.max(...Object.values(d));
    const best = ks.filter(k => d[k] === mx);
    return { steps: [['Espacio muestral', `Cada tetraedro tiene 4 caras: $4\\cdot4\\cdot4=64$ resultados equiprobables $(a,b,c)$.`],
    ['Contar cuántas ternas dan cada suma', `Sumas posibles: de 3 a 12. Por simetría la distribución es simétrica alrededor de 7.5.${svgBars(ks.map(k => 'suma ' + k), ks.map(k => d[k]), { w: 560, h: 260, fv: v => v + '/64' })}`],
    ['Comparar', `Las sumas con más casos son <b>${best.join(' y ')}</b>, con $${mx}$ casos cada una: $P=\\dfrac{${mx}}{64}=${ftex(mx, 64)}$`]],
      ans: `Las sumas <b>${best.join(' y ')}</b> empatan como las más probables: $\\frac{${mx}}{64}=\\frac{3}{16}$ ≈ 0.1875 (18.75 %).` };
  }
}], [CH('p. 73')]);
/* ---------- 11. Dado cargado ---------- */
add('frec', 11, 'Dado con caras repetidas', 'Un dado tiene un número 1 en tres de sus caras, el número 2 en dos de ellas y el número 3 en la cara restante. Construir el espacio muestral cuando el dado se lanza en 2 ocasiones, siendo los posibles resultados la suma de los puntos obtenidos. En cada punto indica la probabilidad correspondiente.', [{
  l: '', q: 'Distribución de la suma de los dos lanzamientos.', sol: () => {
    const w = { 1: 3, 2: 2, 3: 1 }, d = convolve(w, w), ks = Object.keys(d).map(Number).sort((a, b) => a - b);
    return { steps: [['Probabilidad de cada cara', `$P(1)=\\dfrac36=\\dfrac12,\\; P(2)=\\dfrac26=\\dfrac13,\\; P(3)=\\dfrac16$. Los dos lanzamientos son independientes.`],
    ['Espacio muestral de las sumas', `$\\Omega=\\{2,3,4,5,6\\}$. Se cuentan las 36 combinaciones ponderadas:<br>${ks.map(k => `Suma ${k}: ${d[k]}/36 = ${fstr(d[k], 36)}`).join('<br>')}`],
    ['Verificar', `$\\dfrac{${ks.map(k => d[k]).join('+')}}{36}=\\dfrac{${sum(ks.map(k => d[k]))}}{36}=1$ ✓ ${svgBars(ks.map(k => 'suma ' + k), ks.map(k => d[k] / 36), { w: 520, h: 240, fv: v => fstr(Math.round(v * 36), 36) })}`]],
      ans: ks.map(k => `$P(${k})=${ftex(d[k], 36)}$`).join(', ') };
  }
}], [CH('p. 74')]);
/* ---------- 12. Comité de 5 ---------- */
add('frec', 12, 'Comité de 3 entre 5 personas', 'Se va a seleccionar un comité de 3 miembros a partir de un grupo de 5 personas A, B, C, D y E. Si la selección se hace en forma aleatoria, ¿cuál es la probabilidad de que:', [
  { l: 'a', q: '¿Sea seleccionada B?', sol: () => ({ steps: [['Casos totales', `El orden no importa: $\\binom53=10$ comités posibles.`], ['Casos con B', `B ya está; faltan 2 de las otras 4: $\\binom42=6$.`], ['Probabilidad', `$P=\\dfrac{6}{10}=\\dfrac35$`]], ans: ansP(3, 5) }) },
  { l: 'b', q: '¿Sean seleccionados A y B?', sol: () => ({ steps: [['Casos con A y B', `Ya están A y B; falta 1 de los otros 3: $\\binom31=3$.`], ['Probabilidad', `$P=\\dfrac{3}{10}$`]], ans: ansP(3, 10) }) },
  { l: 'c', q: '¿No sea seleccionado ni A ni B?', sol: () => ({ steps: [['Casos sin A ni B', `Se eligen los 3 miembros sólo entre C, D y E: $\\binom33=1$.`], ['Probabilidad', `$P=\\dfrac{1}{10}$`]], ans: ansP(1, 10) }) }
], [CH('p. 75'), TG.conteo]);
/* ---------- 13. Dos objetos, dos celdas ---------- */
{
  const om = ['A₁B₁', 'A₁B₂', 'A₂B₁', 'A₂B₂'];
  const o13 = (fav, t) => () => ({ steps: [['Espacio muestral', `Cada objeto puede estar en la celda 1 o 2: $2\\cdot 2=4$ resultados:<br><b class="mono">${om.join(' · ')}</b>`], ['Casos favorables', `${t}<br>Casos: <b class="mono">${fav.length ? fav.join(' · ') : '— (ninguno)'}</b> → ${fav.length}`], ['Probabilidad', `$P=\\dfrac{${fav.length}}{4}=${ftex(fav.length, 4)}$`]], ans: ansP(fav.length, 4) });
  add('frec', 13, 'Dos objetos en dos celdas', 'Dos objetos A y B se distribuyen al azar en dos celdas numeradas. Define un espacio muestral adecuado, usa subíndices para indicar el número de celda (por ejemplo A₂B₂ significa que A está en la celda 2 y B también). ¿Cuál es la probabilidad de que:', [
    { l: 'a', q: '¿La celda 2 quede vacía?', sol: o13(['A₁B₁'], 'La celda 2 vacía significa que ambos están en la celda 1.') },
    { l: 'b', q: '¿A y B estén en la misma celda?', sol: o13(['A₁B₁', 'A₂B₂'], 'Mismo subíndice.') },
    { l: 'c', q: '¿A y B no estén en la misma celda?', sol: o13(['A₁B₂', 'A₂B₁'], 'Subíndices distintos (es el complemento de b).') },
    { l: 'd', q: '¿Las dos celdas queden vacías?', sol: o13([], 'Imposible: los dos objetos tienen que estar en alguna celda. Evento imposible, $P=0$.') },
    { l: 'e', q: '¿Esté ocupada la celda 1 ó 2?', sol: o13(om, 'Siempre hay al menos una celda ocupada: es el evento seguro, $P=1$.') }
  ], [CH('p. 75')]);
}
/* ---------- 14. Ruleta ---------- */
add('frec', 14, 'El indicador circular', 'Un indicador circular está dividido en tres sectores iguales: uno de color rojo, uno blanco y el otro azul. La flecha indicadora que descansa en el centro del círculo señala el color correspondiente; se hace girar la flecha en tres ocasiones. Hallar la probabilidad de que en los tres casos señale el mismo color.', [{
  l: '', q: 'P(los tres giros dan el mismo color)', sol: () => ({
    steps: [['Espacio muestral', `Cada giro tiene 3 resultados: $3^3=27$ ternas.`], ['Casos favorables', `Los tres rojos, los tres blancos o los tres azules: <b>3</b> casos (RRR, BBB, AAA).`], ['Probabilidad', `$P=\\dfrac{3}{27}=\\dfrac19$`], ['Otra forma (independencia)', `El 1.er giro es cualquiera; los otros dos deben coincidir: $1\\cdot\\dfrac13\\cdot\\dfrac13=\\dfrac19$ ✓`]], ans: ansP(1, 9)
  })
}], [CH('p. 75')]);
/* ---------- 15. Pacientes ---------- */
add('frec', 15, 'Pacientes de una clínica', 'De 150 pacientes examinados en una clínica, se encontró que 90 tienen enfermedades cardíacas, 50 tenían diabetes y 30 tenían ambos padecimientos.', [
  { l: 'a', q: '¿Qué porcentaje de los pacientes tenían uno u otro padecimiento?', sol: () => ({ steps: [['Regla de la adición', `$P(C\\cup D)=P(C)+P(D)-P(C\\cap D)$`], ['Sustituir', `$\\dfrac{90}{150}+\\dfrac{50}{150}-\\dfrac{30}{150}=\\dfrac{110}{150}$`], ['Diagrama', svgVenn2({ labels: ['Cardíaca', 'Diabetes'], counts: { a: 60, b: 20, ab: 30, n: 40 }, hi: ['a', 'ab', 'b'] })]], ans: ansP(110, 150) }) },
  { l: 'b', q: '¿Qué porcentaje no tenía ninguno de los 2 padecimientos?', sol: () => ({ steps: [['Complemento', `Ninguno = todos − (uno u otro): $150-110=40$ pacientes.`], ['Probabilidad', `$P=1-\\dfrac{110}{150}=\\dfrac{40}{150}=\\dfrac{4}{15}$`]], ans: ansP(40, 150) }) }
], [CH('p. 75'), { t: 'Diagrama de Venn', c: 'g' }]);
/* ---------- 16. Dado negro/blanco ---------- */
add('frec', 16, 'Dado negro y blanco', 'Un dado tiene tres caras negras numeradas 1, 2 y 3; las otras tres caras son blancas y numeradas 4, 5 y 6. Si se lanza este dado, ¿cuál es la probabilidad de que aparezca un número par o una cara blanca?', [{
  l: '', q: 'P(par ∪ blanca)', sol: () => ({
    steps: [['Eventos', `Par: $P=\\{2,4,6\\}$ → 3 casos. Blanca: $B=\\{4,5,6\\}$ → 3 casos. Ambas: $P\\cap B=\\{4,6\\}$ → 2 casos.`], ['Regla de la adición', `$P(P\\cup B)=\\dfrac36+\\dfrac36-\\dfrac26=\\dfrac46$`], ['Comprobación directa', `$P\\cup B=\\{2,4,5,6\\}$: 4 casos de 6 ✓`]], ans: ansP(2, 3)
  })
}], [CH('p. 75')]);
/* ---------- 17. Ojos castaños ---------- */
add('frec', 17, 'Una clase con ojos castaños', 'Una clase consta de 10 hombres y 20 mujeres, de los cuales la mitad de los hombres y la mitad de las mujeres tienen ojos castaños. Hallar la probabilidad de que una persona seleccionada en forma aleatoria sea un hombre o tenga los ojos castaños.', [{
  l: '', q: 'P(hombre ∪ ojos castaños)', sol: () => ({
    steps: [['Datos', `Total 30. Hombres: 10. Ojos castaños: $5+10=15$. Hombres con ojos castaños: 5.`], ['Regla de la adición', `$P(H\\cup C)=\\dfrac{10}{30}+\\dfrac{15}{30}-\\dfrac{5}{30}=\\dfrac{20}{30}=\\dfrac23$`], ['Diagrama', svgVenn2({ labels: ['Hombre', 'Castaños'], counts: { a: 5, ab: 5, b: 10, n: 10 }, hi: ['a', 'ab', 'b'] })]], ans: ansP(2, 3)
  })
}], [CH('p. 75')]);

'use strict';
/* =====================================================================
   BANCO DE PROBLEMAS (2/3) — problemas 18–30, condicional, independencia, repaso y ejemplos del cuaderno
   ===================================================================== */
const bc = (n, r) => `\\binom{${n}}{${r}}`;
const cval = (n, r) => big(nCr(n, r));
/* 18 */
add('conteo', 18, 'Números telefónicos', '¿Cuántos números telefónicos de seis dígitos se pueden formar con los diez dígitos (0–9), considerando que el cero no puede utilizarse como primera cifra?', [{
  l: '', q: 'Número de teléfonos posibles.', sol: () => ({ steps: [['Casillas', `Seis casillas: $\\_\\;\\_\\;\\_\\;\\_\\;\\_\\;\\_$`], ['Opciones de cada casilla', `1.ª: 9 (del 1 al 9). Las otras cinco: 10 cada una (los dígitos se pueden repetir).`], ['Principio multiplicativo', `$9\\cdot10\\cdot10\\cdot10\\cdot10\\cdot10=9\\times10^5=900\\,000$`]], ans: '<b>900 000</b> números' })
}], [CH('p. 76'), TG.conteo]);
/* 19 */
add('conteo', 19, 'Matrículas', 'Determina el número de posibles matrículas diferentes, si cada una consta de dos letras del abecedario, seguidas de tres dígitos; el primer dígito no puede ser cero y no pueden repetirse ni letras ni números.', [{
  l: '', q: 'Número de matrículas posibles (abecedario de 27 letras).', sol: () => {
    const L = 27 * 26, Dg = 9 * 9 * 8;
    return { steps: [['Letras (sin repetir)', `Abecedario español de 27 letras: $27\\cdot26=${L}$.`], ['Dígitos (sin repetir, el primero ≠ 0)', `1.er dígito: 9 opciones (1–9). 2.º: 9 (puede ser 0, pero no el que ya usé). 3.º: 8. Total $9\\cdot9\\cdot8=${Dg}$.`], ['Principio multiplicativo', `$${L}\\cdot${Dg}=${(L * Dg).toLocaleString('es-MX')}$`], ['Nota', `Si se usara un abecedario de 26 letras (sin ñ): $26\\cdot25\\cdot648=${(26 * 25 * Dg).toLocaleString('es-MX')}$.`]], ans: `<b>${(L * Dg).toLocaleString('es-MX')}</b> matrículas` };
  }
}], [CH('p. 76')]);
/* 20 */
add('conteo', 20, 'Comité con dos hermanos', 'Se va a seleccionar en forma aleatoria un comité de 4 personas a partir de un grupo de 7 hombres, dos de los cuales son hermanos. ¿Cuál es la probabilidad de que:', [
  { l: 'a', q: '¿Los hermanos estén en el comité?', sol: () => ({ steps: [['Casos totales', `$${bc(7, 4)}=${cval(7, 4)}$`], ['Casos favorables', `Los dos hermanos ya están; faltan 2 de los otros 5: $${bc(5, 2)}=${cval(5, 2)}$`], ['Probabilidad', `$P=\\dfrac{10}{35}=\\dfrac27$`]], ans: ansP(2, 7) }) },
  { l: 'b', q: '¿Al menos uno de los hermanos esté en el comité?', sol: () => ({ steps: [['Complemento', `«Al menos uno» = 1 − «ninguno».`], ['Ninguno de los hermanos', `Se eligen los 4 sólo entre los otros 5: $${bc(5, 4)}=5$ comités.`], ['Probabilidad', `$P=1-\\dfrac{5}{35}=\\dfrac{30}{35}=\\dfrac67$`]], ans: ansP(6, 7) }) }
], [CH('p. 76'), TG.conteo]);
/* 21 */
{
  const T3 = nCr(12, 3);
  const ex21 = (fav, favT) => () => ({ steps: [['Casos totales', `Hay 12 canicas y se sacan 3 (sin orden): $${bc(12, 3)}=${big(T3)}$`], ['Casos favorables', favT], ['Probabilidad', `$P=\\dfrac{${big(fav)}}{${big(T3)}}=${bftex(fav, T3)}$`]], ans: ansPB(fav, T3) });
  add('conteo', 21, 'Bolsa de canicas', 'Una bolsa contiene 2 canicas blancas, 4 azules y 6 rojas; se sacan 3 canicas al azar. ¿Cuál es la probabilidad de que:', [
    { l: 'a', q: '¿Sean todas azules?', sol: ex21(nCr(4, 3), `Las 3 de las 4 azules: $${bc(4, 3)}=4$`) },
    { l: 'b', q: '¿Sean 2 rojas y 1 azul?', sol: ex21(nCr(6, 2) * nCr(4, 1), `2 de las 6 rojas y 1 de las 4 azules: $${bc(6, 2)}\\cdot${bc(4, 1)}=15\\cdot4=60$`) },
    { l: 'c', q: '¿Que ninguna sea negra?', sol: () => ({ steps: [['Observa', `En la bolsa <b>no hay canicas negras</b> (sólo blancas, azules y rojas).`], ['Probabilidad', `Es el evento seguro: todos los casos son favorables, $P=\\dfrac{220}{220}=1$.`]], ans: '$1$ = <b>100 %</b>' }) },
    { l: 'd', q: '¿Que no todas sean rojas?', sol: () => ({ steps: [['Complemento', `«No todas rojas» = 1 − «las 3 son rojas».`], ['Las 3 rojas', `$${bc(6, 3)}=20$ casos de 220: $P(\\text{todas rojas})=\\dfrac{20}{220}=\\dfrac1{11}$`], ['Restar', `$P=1-\\dfrac1{11}=\\dfrac{10}{11}$`]], ans: ansP(10, 11) }) },
    { l: 'e', q: '¿Que al menos una sea azul?', sol: () => ({ steps: [['Complemento', `«Al menos una azul» = 1 − «ninguna azul».`], ['Ninguna azul', `Se eligen las 3 entre las 8 no azules (2 blancas + 6 rojas): $${bc(8, 3)}=56$ de 220.`], ['Restar', `$P=1-\\dfrac{56}{220}=\\dfrac{164}{220}=\\dfrac{41}{55}$`]], ans: ansP(41, 55) }) }
  ], [CH('p. 76'), TG.conteo]);
}
/* 22 */
add('conteo', 22, 'Colección de libros', 'Una colección de 5 libros (tomos del I al V) se colocan al azar en un estante. ¿Cuál es la probabilidad de que hayan quedado en orden, ascendente o descendente?', [{
  l: '', q: 'P(orden ascendente o descendente)', sol: () => ({ steps: [['Casos totales', `Todas las ordenaciones de 5 libros: $5!=120$.`], ['Casos favorables', `Sólo 2: I-II-III-IV-V y V-IV-III-II-I.`], ['Probabilidad', `$P=\\dfrac{2}{120}=\\dfrac1{60}$`]], ans: ansP(1, 60) })
}], [CH('p. 76')]);
/* 23 */
add('conteo', 23, 'Cinco monedas de distinto valor', 'Si se tienen 5 monedas de distintos valores, ¿cuántas sumas diferentes de dinero se pueden formar con las monedas? (Pueden seleccionarse desde una moneda hasta 5.)', [{
  l: '', q: 'Número de sumas posibles.', sol: () => ({ steps: [['Tomar 1, 2, 3, 4 o 5 monedas', `El orden no importa, así que son combinaciones:<br>$\\binom51+\\binom52+\\binom53+\\binom54+\\binom55=5+10+10+5+1=31$`], ['Atajo', `Cada moneda se toma o no se toma: $2^5=32$ subconjuntos; se descarta el vacío (no tomar ninguna): $2^5-1=31$.`]], ans: '<b>31</b> sumas (si todas las sumas resultan distintas)' })
}], [CH('p. 76')]);
/* 24 */
add('conteo', 24, 'Cuestionario verdadero/falso', '¿De cuántas maneras diferentes pueden resolverse 12 preguntas de un cuestionario cuya respuesta es verdadero o falso?', [{
  l: '', q: 'Número de maneras de contestar.', sol: () => ({ steps: [['Cada pregunta', `2 posibilidades (V o F).`], ['Principio multiplicativo', `$2^{12}=4\\,096$`]], ans: '<b>4 096</b> maneras' })
}], [CH('p. 76')]);
/* 25 */
add('conteo', 25, 'Cinco tréboles', 'Se seleccionan cinco cartas al azar de una baraja de 52. Determinar la probabilidad de que las cinco cartas sean tréboles.', [{
  l: '', q: 'P(5 tréboles)', sol: () => ({ steps: [['Casos totales', `$${bc(52, 5)}=${cval(52, 5)}$`], ['Casos favorables', `Hay 13 tréboles: $${bc(13, 5)}=${cval(13, 5)}$`], ['Probabilidad', `$P=\\dfrac{${cval(13, 5)}}{${cval(52, 5)}}=${bftex(nCr(13, 5), nCr(52, 5))}$`]], ans: ansPB(nCr(13, 5), nCr(52, 5)) + ' (≈ 0.05 %)' })
}], [CH('p. 76')]);
/* 26 */
{
  const T = nCr(50, 10);
  add('conteo', 26, 'Caja de fusibles', 'Una caja contiene 40 fusibles buenos y 10 defectuosos. Si seleccionamos 10 fusibles al azar, ¿cuál es la probabilidad de que:', [
    { l: 'a', q: 'Los diez sean buenos?', sol: () => ({ steps: [['Casos totales', `$${bc(50, 10)}=${big(T)}$`], ['Favorables', `10 de los 40 buenos: $${bc(40, 10)}=${cval(40, 10)}$`], ['Probabilidad', `$P=\\dfrac{${cval(40, 10)}}{${big(T)}}$`]], ans: ansPB(nCr(40, 10), T) + ` = ${bdec(nCr(40, 10) * 100n, T, 2)} %` }) },
    { l: 'b', q: 'Exactamente haya 5 buenos?', sol: () => ({ steps: [['Favorables', `5 buenos y 5 defectuosos: $${bc(40, 5)}\\cdot${bc(10, 5)}=${cval(40, 5)}\\cdot${cval(10, 5)}=${big(nCr(40, 5) * nCr(10, 5))}$`], ['Probabilidad', `$P=\\dfrac{${big(nCr(40, 5) * nCr(10, 5))}}{${big(T)}}$`]], ans: ansPB(nCr(40, 5) * nCr(10, 5), T) + ` = ${bdec(nCr(40, 5) * nCr(10, 5) * 100n, T, 2)} %` }) },
    { l: 'c', q: 'Ninguno sea bueno?', sol: () => ({ steps: [['Favorables', `Los 10 fusibles elegidos deben ser los 10 defectuosos: $${bc(10, 10)}=1$`], ['Probabilidad', `$P=\\dfrac{1}{${big(T)}}$`]], ans: `$\\frac{1}{${big(T)}}$ ≈ ${(1 / Number(T)).toExponential(3)} (prácticamente imposible)` }) },
    { l: 'd', q: 'Al menos uno sea bueno?', sol: () => ({ steps: [['Complemento', `«Al menos uno bueno» = 1 − «ninguno bueno».`], ['Calcular', `$P=1-\\dfrac{1}{${big(T)}}$`]], ans: `≈ <b>${fmt(100 - 100 / Number(T), 8)} %</b> (casi seguro)` }) }
  ], [CH('p. 76')]);
}
/* 27 */
add('conteo', 27, 'Cinco drogas en secuencia', 'Cinco drogas se usan en el tratamiento de una enfermedad; se cree que la secuencia en que se usan las drogas tiene efectos considerables sobre los resultados del tratamiento. ¿De cuántas maneras pueden suministrarse las drogas?', [{
  l: '', q: 'Número de secuencias.', sol: () => ({ steps: [['¿Importa el orden?', `Sí: la secuencia afecta el resultado → <b>permutación</b>.`], ['Calcular', `$5!=5\\cdot4\\cdot3\\cdot2\\cdot1=120$`]], ans: '<b>120</b> maneras' })
}], [CH('p. 76')]);
/* 28 */
add('conteo', 28, 'Ocho mamíferos', 'Un investigador dispone de 8 mamíferos, cada uno de diferente especie, para realizar un experimento; pero sólo dispone de tiempo para hacerlo sobre 4 de ellos. ¿De cuántas formas diferentes puede escogerlos?', [{
  l: '', q: 'Número de formas de escoger 4 de 8.', sol: () => ({ steps: [['¿Importa el orden?', `No: sólo importa <i>cuáles</i> 4 se escogen → <b>combinación</b>.`], ['Calcular', `$\\binom84=\\dfrac{8!}{4!\\,4!}=\\dfrac{8\\cdot7\\cdot6\\cdot5}{4\\cdot3\\cdot2\\cdot1}=70$`]], ans: '<b>70</b> formas' })
}], [CH('p. 76')]);
/* 29 */
{
  const T = nCr(10, 2);
  const ex29 = (fav, t) => () => ({ steps: [['Casos totales', `De 10 personas se eligen 2: $${bc(10, 2)}=45$`], ['Casos favorables', t], ['Probabilidad', `$P=\\dfrac{${fav}}{45}=${ftex(fav, 45)}$`]], ans: ansP(fav, 45) });
  add('conteo', 29, 'Grupo de 10 personas', 'Suponga que en un grupo de 10 personas 4 son hombres. Si se eligen 2 personas al azar, ¿cuál es la probabilidad de que:', [
    { l: 'a', q: '¿Ambos sean hombres?', sol: ex29(6, `$${bc(4, 2)}=6$`) },
    { l: 'b', q: '¿Ambas sean mujeres?', sol: ex29(15, `Hay 6 mujeres: $${bc(6, 2)}=15$`) },
    { l: 'c', q: '¿Sea un hombre y una mujer?', sol: ex29(24, `$${bc(4, 1)}\\cdot${bc(6, 1)}=4\\cdot6=24$ (comprobación: $6+15+24=45$ ✓)`) }
  ], [CH('p. 76')]);
}
/* 30 */
{
  const T = 120, ex = (fav, t) => () => ({ steps: [['Casos totales', `6 blancos + 4 grises = 10 ratones; se eligen 3: $${bc(10, 3)}=120$`], ['Casos favorables', t], ['Probabilidad', `$P=\\dfrac{${fav}}{120}=${ftex(fav, 120)}$`]], ans: ansP(fav, 120) });
  add('conteo', 30, 'Ratones blancos y grises', 'Una jaula contiene seis ratones blancos y cuatro grises. Considera el experimento de escoger tres ratones al azar.', [
    { l: 'a', q: 'Describe el espacio muestral del experimento.', sol: () => ({ steps: [['Descripción', `Interesa el número de ratones de cada color en la muestra: $\\Omega=\\{(3B,0G),\\,(2B,1G),\\,(1B,2G),\\,(0B,3G)\\}$.`], ['Cuántas muestras hay', `En total $\\binom{10}{3}=120$ muestras de 3 ratones.`]], ans: '4 distribuciones de color posibles (120 muestras en total)' }) },
    { l: 'b', q: 'Calcula las probabilidades de las cuatro posibles distribuciones del color.', sol: () => {
      const f = [nCr(6, 3), nCr(6, 2) * nCr(4, 1), nCr(6, 1) * nCr(4, 2), nCr(4, 3)].map(Number), lab = ['3B 0G', '2B 1G', '1B 2G', '0B 3G'];
      return { steps: [['Contar con combinaciones', lab.map((l, i) => `${l}: $${bc(6, 3 - i)}\\cdot${bc(4, i)}=${f[i]}$`).join('<br>')], ['Dividir entre 120', lab.map((l, i) => `$P(${l})=\\dfrac{${f[i]}}{120}=${ftex(f[i], 120)}$`).join('<br>') + svgBars(lab, f.map(v => v / 120), { w: 480, h: 230, fv: v => fmt(v, 3) })], ['Verificar', `$${f.join('+')}=${sum(f)}=120$ ✓ (la suma de probabilidades es 1)`]], ans: lab.map((l, i) => `${l}: $${ftex(f[i], 120)}$`).join(' · ') };
    } }
  ], [CH('p. 76')]);
}

/* ======================= PROBABILIDAD CONDICIONAL ======================= */
add('cond', 1, 'Tres monedas y la primera es águila', 'Considera el lanzamiento de tres monedas. Hallar la probabilidad de que aparezca a lo más un águila, si la primera moneda cae águila.', [{
  l: '', q: 'P(a lo más una águila | la primera es águila)', sol: () => {
    const om = coinsOmega(3), cond = om.filter(s => s[0] === 'A'), fav = cond.filter(s => s.split('').filter(c => c === 'A').length <= 1);
    return { steps: [['Espacio muestral completo', `$2^3=8$:${svgTree(3, s => s[0] === 'A')}`], ['Reducir el espacio', `Sabemos que la 1.ª es águila: $\\Omega'=\\{${cond.map(s => s.replace(/A/g, 'a').replace(/S/g, 's')).join(', ')}\\}$ → ${cond.length} casos.`], ['Casos favorables dentro de $\\Omega\'$', `«A lo más una águila» (en total) y la 1.ª ya es águila → las otras dos deben ser sol: <b>${fav.map(s => s.replace(/A/g, 'a').replace(/S/g, 's')).join(', ')}</b> → ${fav.length}`], ['Probabilidad condicional', `$P=\\dfrac{${fav.length}}{${cond.length}}=${ftex(fav.length, cond.length)}$ (equivale a $\\frac{P(A\\cap B)}{P(A)}=\\frac{1/8}{4/8}$)`]], ans: ansP(fav.length, cond.length) };
  }
}], [{ t: 'Cuaderno', c: 'g' }]);
add('cond', 2, 'Reprobados en Matemáticas e Inglés', 'En una escuela, todos los alumnos toman clases de Matemáticas e Inglés. La probabilidad de que un alumno elegido al azar repruebe Matemáticas es 0.25, la de que repruebe Inglés es 0.20 y la de que repruebe ambas es 0.12.', [
  { l: 'a', q: 'Si sabemos que un alumno está reprobado en Inglés, ¿cuál es la probabilidad de que repruebe Matemáticas?', sol: () => ({ steps: [['Datos', `$P(M)=0.25$, $P(I)=0.20$, $P(M\\cap I)=0.12$`], ['Fórmula condicional', `$P(M\\mid I)=\\dfrac{P(M\\cap I)}{P(I)}$`], ['Sustituir', `$\\dfrac{0.12}{0.20}=0.6$`]], ans: '$P(M\\mid I)=0.60$ = <b>60 %</b>' }) },
  { l: 'b', q: 'Si sabemos que está reprobado en Matemáticas, ¿cuál es la probabilidad de que repruebe Inglés?', sol: () => ({ steps: [['Fórmula', `$P(I\\mid M)=\\dfrac{P(M\\cap I)}{P(M)}$`], ['Sustituir', `$\\dfrac{0.12}{0.25}=0.48$`], ['Observa', `$P(M\\mid I)\\ne P(I\\mid M)$: cambia el «universo» (el denominador). Además, como $P(M\\mid I)=0.6\\ne P(M)=0.25$, los eventos <b>no son independientes</b>.`]], ans: '$P(I\\mid M)=0.48$ = <b>48 %</b>' }) }
], [{ t: 'Cuaderno', c: 'g' }]);
add('cond', 3, 'Las dos tarjetas', 'Hay dos tarjetas en un cajón. Una de ellas es negra por ambas caras, y la otra es negra por una cara y blanca por la otra. Se saca una tarjeta al azar y se coloca sobre la mesa. Se te dice que la cara que está hacia arriba es negra. ¿Cuál es la probabilidad de que la cara que está hacia abajo sea negra?', [{
  l: '', q: 'P(cara de abajo negra | cara de arriba negra)', sol: () => ({ steps: [['Listar las 4 caras igualmente probables', `Tarjeta 1: N₁, N₂. Tarjeta 2: N₃ y B. Cada cara tiene probabilidad $\\frac14$ de quedar hacia arriba.`], ['Condición: la de arriba es negra', `Sólo pueden ser N₁, N₂ o N₃ → <b>3</b> casos igualmente probables (B queda descartada).`], ['¿En cuántos la de abajo es negra?', `N₁ (abajo N₂) ✓, N₂ (abajo N₁) ✓, N₃ (abajo B) ✗ → 2 de 3.`], ['Probabilidad', `$P=\\dfrac{2}{3}$ — ¡no es $\\frac12$! Es la clásica «paradoja de la caja de Bertrand».`]], ans: ansP(2, 3) })
}], [{ t: 'Cuaderno', c: 'g' }]);
add('cond', 4, 'Familia de tres niños', 'En una familia de tres niños se sabe que por lo menos uno de ellos es varón. ¿Cuál es la probabilidad de que los tres niños sean varones?', [{
  l: '', q: 'P(tres varones | al menos un varón)', sol: () => ({ steps: [['Espacio muestral', `$2^3=8$ ternas (V = varón, M = mujer): VVV, VVM, VMV, VMM, MVV, MVM, MMV, MMM.`], ['Condición', `«Por lo menos un varón» elimina sólo MMM → quedan <b>7</b> casos.`], ['Favorable', `VVV es 1 de esos 7.`], ['Probabilidad', `$P=\\dfrac{1}{7}$`]], ans: ansP(1, 7) })
}], [{ t: 'Cuaderno', c: 'g' }]);
add('cond', 5, 'Dos dígitos sin reemplazo', 'Se extraen dos dígitos del 1 al 9, sin reemplazamiento. Si la suma de los dígitos es un número par, hallar la probabilidad de que ambos números sean impares.', [{
  l: '', q: 'P(ambos impares | suma par)', sol: () => {
    const pairs = []; for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (a !== b) pairs.push([a, b]);
    const ev = pairs.filter(([a, b]) => (a + b) % 2 === 0), od = ev.filter(([a, b]) => a % 2 && b % 2);
    return { steps: [['Espacio muestral', `Pares ordenados distintos: $9\\cdot8=${pairs.length}$.`], ['Condición: suma par', `La suma es par si ambos son impares (5 impares: $5\\cdot4=${od.length}$) o ambos pares (4 pares: $4\\cdot3=${ev.length - od.length}$). Total: ${ev.length}.`], ['Favorables dentro de la condición', `Ambos impares: ${od.length}.`], ['Probabilidad', `$P=\\dfrac{${od.length}}{${ev.length}}=${ftex(od.length, ev.length)}$`]], ans: ansP(od.length, ev.length) };
  }
}], [{ t: 'Cuaderno', c: 'g' }]);

/* ======================= INDEPENDENCIA ======================= */
add('ind', 1, 'Tres telares', 'Una obrera vigila el funcionamiento de tres telares que trabajan independientemente entre sí. La probabilidad de que la marcha de los telares no requiera la intervención de la operaria durante una hora es 0.9 para el primero, 0.8 para el segundo y 0.85 para el tercero.', [
  { l: 'a', q: '¿Cuál es la probabilidad de que ninguno de los tres telares requiera, durante una hora, la intervención de la operaria?', sol: () => ({ steps: [['Eventos independientes', `$P(A\\cap B\\cap C)=P(A)P(B)P(C)$ (aquí $A,B,C$ = «el telar no requiere ayuda»).`], ['Multiplicar', `$0.9\\times0.8\\times0.85=0.612$`]], ans: '<b>0.612</b> = 61.2 %' }) },
  { l: 'b', q: '¿Cuál es la probabilidad de que los tres telares requieran la intervención de la operaria?', sol: () => ({ steps: [['Complementos', `Requiere ayuda: $1-0.9=0.1$; $1-0.8=0.2$; $1-0.85=0.15$.`], ['Multiplicar (independientes)', `$0.1\\times0.2\\times0.15=0.003$`]], ans: '<b>0.003</b> = 0.3 %' }) }
], [{ t: 'Cuaderno', c: 'g' }]);
add('ind', 2, 'Tres monedas: ¿qué eventos son independientes?', 'Considérese el lanzamiento de 3 monedas y sean los eventos: A: la primera moneda cae águila; B: la segunda moneda cae águila; C: caen únicamente dos águilas seguidas. Determinar por parejas cuáles eventos son independientes.', [{
  l: '', q: 'Analiza las parejas (A,B), (A,C) y (B,C).', sol: () => {
    const om = coinsOmega(3), A = om.filter(s => s[0] === 'A'), B = om.filter(s => s[1] === 'A'), C = om.filter(s => /^(AAS|SAA)$/.test(s));
    const I = (X, Y) => X.filter(s => Y.includes(s)), nice = X => '{' + X.map(s => s.replace(/A/g, 'a').replace(/S/g, 's')).join(', ') + '}';
    const chk = (nm, X, Y, a, b) => { const x = I(X, Y).length; const ind = x * 8 === X.length * Y.length; return `<b>${nm}</b>: $P(${a}\\cap ${b})=\\dfrac{${x}}{8}$ y $P(${a})P(${b})=\\dfrac{${X.length}}{8}\\cdot\\dfrac{${Y.length}}{8}=\\dfrac{${X.length * Y.length}}{64}$ → ${x * 8 === X.length * Y.length ? '<span class="tag g">independientes</span>' : '<span class="tag c">dependientes</span>'}`; };
    return { steps: [['Los eventos como conjuntos', `$A=${nice(A)}$<br>$B=${nice(B)}$<br>$C=${nice(C)}$ (águilas «seguidas»: aas o saa)`], ['Criterio', `$A$ y $B$ son independientes si $P(A\\cap B)=P(A)\\cdot P(B)$.`], ['Comprobar cada pareja', [chk('(A, B)', A, B, 'A', 'B'), chk('(A, C)', A, C, 'A', 'C'), chk('(B, C)', B, C, 'B', 'C')].map(s => s.replace('$P(', '$P(')).join('<br><br>')], ['Conclusión', `Son independientes (A,B) y (A,C). Son dependientes (B,C): si C ocurre, la 2.ª moneda <i>siempre</i> es águila ($P(B\\mid C)=1\\neq\\frac12$).`]], ans: 'A y B: independientes · A y C: independientes · B y C: <b>dependientes</b>' };
  }
}], [{ t: 'Cuaderno', c: 'g' }]);
add('ind', 3, 'Vivir dentro de 5 años', 'La probabilidad de que un hombre viva dentro de 5 años es de $\\frac{1}{4}$ y la probabilidad de que su mujer viva dentro de 5 años es de $\\frac{1}{3}$. ¿Cuál es la probabilidad de que ambos vivan dentro de 5 años?', [{
  l: '', q: 'P(ambos vivan)', sol: () => ({ steps: [['Supuesto', `Se consideran eventos independientes.`], ['Producto', `$P(H\\cap M)=P(H)P(M)=\\dfrac14\\cdot\\dfrac13=\\dfrac1{12}$`]], ans: ansP(1, 12) })
}], [{ t: 'Cuaderno', c: 'g' }]);
add('ind', 4, 'Tres tiradores', 'Por experiencias observadas, se sabe que las probabilidades de que 3 hombres den en el blanco son de $\\frac{1}{6}$, $\\frac{1}{4}$ y $\\frac{1}{3}$ respectivamente. Cada uno dispara una vez al blanco. Hallar la probabilidad de que exactamente uno de ellos dé en el blanco.', [{
  l: '', q: 'P(exactamente uno acierta)', sol: () => {
    const p = [[1, 6], [1, 4], [1, 3]], q = p.map(([a, b]) => [b - a, b]);
    const cases = [0, 1, 2].map(i => { const n = p.map((_, j) => j === i ? p[j][0] : q[j][0]).reduce((x, y) => x * y), d = 6 * 4 * 3; return [n, d]; });
    const tot = sum(cases.map(c => c[0]));
    return { steps: [['Casos disjuntos', `Acierta sólo el 1.º, sólo el 2.º o sólo el 3.º (eventos mutuamente excluyentes, se suman).`], ['Cada caso (independientes)', `Sólo 1.º: $\\frac16\\cdot\\frac34\\cdot\\frac23=\\frac{${cases[0][0]}}{72}$<br>Sólo 2.º: $\\frac56\\cdot\\frac14\\cdot\\frac23=\\frac{${cases[1][0]}}{72}$<br>Sólo 3.º: $\\frac56\\cdot\\frac34\\cdot\\frac13=\\frac{${cases[2][0]}}{72}$`], ['Sumar', `$\\dfrac{${cases.map(c => c[0]).join('+')}}{72}=\\dfrac{${tot}}{72}$`]], ans: ansP(tot, 72) };
  }
}], [{ t: 'Cuaderno', c: 'g' }]);
add('ind', 5, 'Alumnos con automóvil', 'En una escuela de 700 alumnos, 150 de ellos tienen automóvil, 200 son alumnos que provienen de otra localidad (foráneos), de los cuales solamente 90 tienen automóvil. Encontrar las siguientes probabilidades:', [
  { l: 'a', q: 'Un estudiante que sea residente y posea automóvil.', sol: () => ({ steps: [['Tabla de contingencia', `<div class="tw"><table class="tb"><thead><tr><th></th><th>Con auto</th><th>Sin auto</th><th>Total</th></tr></thead><tbody><tr><td class="rowh">Residente</td><td>150−90=<b>60</b></td><td>500−60=<b>440</b></td><td>700−200=<b>500</b></td></tr><tr><td class="rowh">Foráneo</td><td>90</td><td>200−90=<b>110</b></td><td>200</td></tr><tr class="tot"><td>Total</td><td>150</td><td>550</td><td>700</td></tr></tbody></table></div>`], ['Probabilidad', `$P=\\dfrac{60}{700}=${ftex(60, 700)}$`]], ans: ansP(60, 700) }) },
  { l: 'b', q: 'Un estudiante que no sea residente y no posea automóvil.', sol: () => ({ steps: [['De la tabla', `Foráneo sin auto: $200-90=110$.`], ['Probabilidad', `$P=\\dfrac{110}{700}=${ftex(110, 700)}$`]], ans: ansP(110, 700) }) },
  { l: 'c', q: 'Un estudiante que sea residente y no posea automóvil.', sol: () => ({ steps: [['De la tabla', `Residentes: $700-200=500$; con auto: $150-90=60$; sin auto: $500-60=440$.`], ['Probabilidad', `$P=\\dfrac{440}{700}=${ftex(440, 700)}$`]], ans: ansP(440, 700) }) }
], [{ t: 'Cuaderno', c: 'g' }, { t: 'Tabla de contingencia', c: 'b' }]);

/* ======================= EJERCICIO DE REPASO (grupos sanguíneos) ======================= */
{
  const M = [110, 94, 31, 11], F = [114, 112, 19, 9], N = 500, TY = ['O', 'A', 'B', 'AB'];
  const tab = `<div class="tw"><table class="tb"><thead><tr><th>Sexo</th>${TY.map(t => `<th>${t}</th>`).join('')}<th>Total</th></tr></thead><tbody><tr><td class="rowh">Masculino</td>${M.map(v => `<td>${v}</td>`).join('')}<td><b>${sum(M)}</b></td></tr><tr><td class="rowh">Femenino</td>${F.map(v => `<td>${v}</td>`).join('')}<td><b>${sum(F)}</b></td></tr><tr class="tot"><td>Total</td>${TY.map((_, i) => `<td>${M[i] + F[i]}</td>`).join('')}<td>${N}</td></tr></tbody></table></div>`;
  const tot = i => M[i] + F[i], mS = sum(M), fS = sum(F);
  const r = (steps, n, d) => () => ({ steps, ans: ansP(n, d) });
  add('rep', 1, 'Grupos sanguíneos por sexo', 'En un grupo de 500 personas la distribución de los grupos sanguíneos clasificados por sexo es la siguiente. Con base en la información, si se selecciona a una persona en forma aleatoria, calcular la probabilidad de que:', [
    { l: 'a', q: 'Tenga sangre tipo «O».', sol: r([['Total de la columna O', `$${M[0]}+${F[0]}=${tot(0)}$`], ['Probabilidad', `$P(O)=\\dfrac{${tot(0)}}{500}=${ftex(tot(0), 500)}$`]], tot(0), 500) },
    { l: 'b', q: 'Sea del sexo masculino.', sol: r([['Total de la fila masculina', `$${mS}$`], ['Probabilidad', `$P(M)=\\dfrac{${mS}}{500}=${ftex(mS, 500)}$`]], mS, 500) },
    { l: 'c', q: 'Sea del tipo «A» o tipo «AB».', sol: r([['Eventos excluyentes', `Una persona no puede ser A y AB a la vez: se suman las columnas.`], ['Sumar', `$P=\\dfrac{${tot(1)}+${tot(3)}}{500}=\\dfrac{${tot(1) + tot(3)}}{500}=${ftex(tot(1) + tot(3), 500)}$`]], tot(1) + tot(3), 500) },
    { l: 'd', q: 'No tenga sangre tipo «B».', sol: r([['Complemento', `$P(B')=1-P(B)$, con $P(B)=\\dfrac{${tot(2)}}{500}$`], ['Calcular', `$\\dfrac{500-${tot(2)}}{500}=\\dfrac{${500 - tot(2)}}{500}=${ftex(500 - tot(2), 500)}$`]], 500 - tot(2), 500) },
    { l: 'e', q: 'Sea del sexo femenino o tenga sangre tipo «A».', sol: r([['Regla de la adición', `$P(F\\cup A)=P(F)+P(A)-P(F\\cap A)$`], ['Valores', `$F=${fS}$, $A=${tot(1)}$, $F\\cap A=${F[1]}$`], ['Calcular', `$\\dfrac{${fS}+${tot(1)}-${F[1]}}{500}=\\dfrac{${fS + tot(1) - F[1]}}{500}$`]], fS + tot(1) - F[1], 500) },
    { l: 'f', q: 'Sea del sexo masculino o sexo femenino.', sol: r([['Observa', `Todas las personas son de uno u otro sexo: es el evento seguro.`], ['Calcular', `$\\dfrac{${mS}+${fS}}{500}=\\dfrac{500}{500}=1$`]], 500, 500) },
    { l: 'g', q: 'Sea del sexo femenino y no tenga sangre tipo «B».', sol: r([['Fila femenina sin la columna B', `$${fS}-${F[2]}=${fS - F[2]}$`], ['Probabilidad', `$P=\\dfrac{${fS - F[2]}}{500}$`]], fS - F[2], 500) },
    { l: 'h', q: 'Sea del sexo masculino o no tenga sangre tipo «O».', sol: r([['Con el complemento', `«M o no-O» es todo excepto «no M y O» = (Femenino con tipo O): $${F[0]}$ personas.`], ['Calcular', `$P=1-\\dfrac{${F[0]}}{500}=\\dfrac{${500 - F[0]}}{500}$`], ['Comprobación con la adición', `$\\dfrac{${mS}+${500 - tot(0)}-${mS - M[0]}}{500}=\\dfrac{${mS + 500 - tot(0) - (mS - M[0])}}{500}$ ✓`]], 500 - F[0], 500) },
    { l: 'i', q: 'Tenga sangre tipo «O», si se sabe que es del sexo masculino.', sol: r([['Reducir el universo', `Sabemos que es masculino → universo: ${mS} personas.`], ['Favorables', `Masculinos con O: ${M[0]}.`], ['Condicional', `$P(O\\mid M)=\\dfrac{${M[0]}}{${mS}}=${ftex(M[0], mS)}$`]], M[0], mS) },
    { l: 'j', q: 'No sea del sexo masculino, si se sabe que no tiene sangre tipo «A».', sol: r([['Universo', `No tiene tipo A: $500-${tot(1)}=${500 - tot(1)}$ personas.`], ['Favorables', `Femeninas que no son A: $${fS}-${F[1]}=${fS - F[1]}$`], ['Condicional', `$P=\\dfrac{${fS - F[1]}}{${500 - tot(1)}}=${ftex(fS - F[1], 500 - tot(1))}$`]], fS - F[1], 500 - tot(1)) },
    { l: 'k', q: 'No sea del tipo «A» o no sea del tipo «B», si sabemos que es del sexo femenino.', sol: r([['Universo', `Es femenino: ${fS} personas.`], ['Analizar el evento', `«No A o no B» sólo falla si la persona es A <i>y</i> B a la vez, y eso es imposible (un tipo de sangre excluye al otro).`], ['Resultado', `Todas las ${fS} mujeres cumplen: $P=\\dfrac{${fS}}{${fS}}=1$`]], fS, fS) }
  ], [{ t: 'Cuaderno', c: 'g' }, { t: 'Tabla de contingencia', c: 'b' }], tab);
}
/* ======================= EJEMPLOS DEL CUADERNO ======================= */
{
  const cnt = venn3({ A: 60, B: 30, C: 30, AB: 5, AC: 10, BC: 18, ABC: 3, N: 100 }), L = ['Fútbol', 'Básquet', 'Natación'], v = (k, t) => vennPart(cnt, 100, k, t, L);
  add('cua', 1, 'Actividades deportivas', 'Los estudiantes de cierta escuela se inscriben en actividades deportivas en las siguientes proporciones: fútbol 60 %, basquetbol 30 %, natación 30 %, fútbol y básquet 5 %, basquetbol y natación 18 %, natación y fútbol 10 %, fútbol, básquet y natación 3 %. Se selecciona un alumno al azar. Hallar la probabilidad de que practique:', [
    { l: 'a', q: 'Fútbol o natación.', sol: v(['a', 'ab', 'ac', 'c', 'bc', 'abc'], 'Unión $F\\cup N$.') },
    { l: 'b', q: 'Basquetbol y fútbol.', sol: v(['ab', 'abc'], 'Intersección $B\\cap F$ (incluye a los que además hacen natación).') },
    { l: 'c', q: 'Basquetbol o natación, pero no ambos.', sol: v(['b', 'ab', 'c', 'ac'], 'Exactamente uno de los dos (el fútbol no importa).') },
    { l: 'd', q: 'Natación y fútbol, pero no basquetbol.', sol: v(['ac'], 'Zona $N\\cap F$ fuera de básquet.') },
    { l: 'e', q: 'Fútbol, pero no básquet ni natación.', sol: v(['a'], 'Sólo fútbol.') },
    { l: 'f', q: 'Basquetbol únicamente.', sol: v(['b'], 'Sólo básquet.') },
    { l: 'g', q: 'Al menos un deporte.', sol: v(['a', 'b', 'c', 'ab', 'ac', 'bc', 'abc'], 'Todo menos «ninguno».') },
    { l: 'h', q: 'A lo más 2 deportes.', sol: v(['a', 'b', 'c', 'ab', 'ac', 'bc', 'n'], 'Todo menos la región de los tres deportes.') },
    { l: 'i', q: 'Únicamente 3 deportes.', sol: v(['abc'], 'La región central.') },
    { l: 'j', q: 'Ningún deporte.', sol: v(['n'], '$100-90=10$ (fuera de los círculos).') }
  ], [{ t: 'Cuaderno p. 70', c: 'g' }, { t: 'Diagrama de Venn', c: 'g' }]);
}
add('cua', 2, 'Tres caballos en una carrera', 'Los caballos A, B y C intervienen en una carrera. Por experiencia se sabe que el caballo A tiene el doble de probabilidad de ganar que el caballo B, y el caballo B tiene el triple de probabilidad de ganar que el caballo C. Se considera que en esta carrera no hay empates.', [
  { l: 'a', q: 'Calcular la probabilidad de ganar de A, de B y de C.', sol: () => ({ steps: [['Ecuaciones', `$P(A)=2P(B)$ y $P(B)=3P(C)$ → $P(A)=2\\cdot3P(C)=6P(C)$.`], ['Los tres eventos cubren $\\Omega$', `$P(A)+P(B)+P(C)=1\\Rightarrow 6P(C)+3P(C)+P(C)=1\\Rightarrow10P(C)=1$`], ['Resolver', `$P(C)=\\dfrac1{10},\\;P(B)=\\dfrac3{10},\\;P(A)=\\dfrac6{10}$`]], ans: '$P(A)=\\frac{6}{10}$, $P(B)=\\frac{3}{10}$, $P(C)=\\frac{1}{10}$' }) },
  { l: 'b', q: 'Gane B o gane C.', sol: () => ({ steps: [['Excluyentes', `$P(B\\cup C)=P(B)+P(C)=\\dfrac3{10}+\\dfrac1{10}=\\dfrac4{10}$`]], ans: ansP(2, 5) }) },
  { l: 'c', q: 'No gane B.', sol: () => ({ steps: [['Complemento', `$P(B')=1-\\dfrac3{10}=\\dfrac7{10}$`], ['Otra forma', `$P(A\\cup C)=\\dfrac6{10}+\\dfrac1{10}=\\dfrac7{10}$ ✓`]], ans: ansP(7, 10) }) }
], [{ t: 'Cuaderno p. 69', c: 'g' }]);
add('cua', 3, 'Hombres, mujeres y biología', 'En una institución el 40 % son hombres y el 60 % son mujeres; la mitad de los hombres estudia biología y la mitad de las mujeres estudia biología. Calcula las probabilidades de que una persona elegida al azar:', [
  { l: 'a', q: 'Sea hombre o estudie biología.', sol: () => ({ steps: [['Datos', `$P(H)=0.4$, $P(M)=0.6$. Hombres que estudian biología: $0.4\\cdot0.5=0.2$. Mujeres que estudian biología: $0.6\\cdot0.5=0.3$. $P(B)=0.5$.`], ['Adición', `$P(H\\cup B)=0.4+0.5-0.2=0.7$`]], ans: '$\\frac{70}{100}$ = <b>70 %</b>' }) },
  { l: 'b', q: 'Sea mujer o estudie biología.', sol: () => ({ steps: [['Adición', `$P(M\\cup B)=0.6+0.5-0.3=0.8$`]], ans: '$\\frac{80}{100}$ = <b>80 %</b>' }) },
  { l: 'c', q: 'No sea hombre o no estudie biología.', sol: () => ({ steps: [['De Morgan', `$P(H'\\cup B')=P((H\\cap B)')=1-P(H\\cap B)$`], ['Calcular', `$1-0.2=0.8$`]], ans: '$\\frac{80}{100}$ = <b>80 %</b>' }) },
  { l: 'd', q: 'No sea mujer o no estudie biología.', sol: () => ({ steps: [['De Morgan', `$P(M'\\cup B')=1-P(M\\cap B)=1-0.3$`]], ans: '$\\frac{70}{100}$ = <b>70 %</b>' }) }
], [{ t: 'Cuaderno p. 65', c: 'g' }]);

'use strict';
/* =====================================================================
   BANCO DE PROBLEMAS (3/3) — contextos profesionales (datos ilustrativos):
   medicina, derecho, veterinaria, odontología y negocios internacionales
   ===================================================================== */
const ILU = { t: 'Datos ilustrativos', c: 'a' };
/* ---- ayudantes ---- */
function contHTML(rows, rn, cn, o = {}) {
  const R = rows.map(sum), Cc = rows[0].map((_, j) => sum(rows.map(r => r[j]))), T = sum(R), hl = new Set(o.hl || []);
  const head = `<tr><th>${o.corner || ''}</th>${cn.map(c => `<th>${c}</th>`).join('')}<th>Total</th></tr>`;
  const body = rows.map((r, i) => `<tr><td class="rowh">${rn[i]}</td>${r.map((v, j) => `<td class="${hl.has(i + ',' + j) ? 'hl' : ''}">${v}</td>`).join('')}<td class="${hl.has('r' + i) ? 'hl' : ''}"><b>${R[i]}</b></td></tr>`).join('');
  return `<div class="tw"><table class="tb"><thead>${head}</thead><tbody>${body}<tr class="tot"><td>Total</td>${Cc.map((v, j) => `<td class="${hl.has('c' + j) ? 'hl' : ''}">${v}</td>`).join('')}<td>${T}</td></tr></tbody></table></div>`;
}
function regSol(xs, ys, o) {
  const g = regress(xs, ys), n = xs.length;
  const rows = xs.map((x, i) => tr([i + 1, fc(x, 4), fc(ys[i], 4), fc(x * ys[i], 4), fc(x * x, 4), fc(ys[i] * ys[i], 4)]));
  const tot = `<tr class="tot"><td>Σ</td><td>${fc(g.sx, 4)}</td><td>${fc(g.sy, 4)}</td><td>${fc(g.sxy, 4)}</td><td>${fc(g.sx2, 4)}</td><td>${fc(g.sy2, 4)}</td></tr>`;
  const yh = g.m * o.xq + g.b;
  return {
    steps: [
      ['Tabla de sumas', `$n=${n}$<br>${tbl(['#', `x (${o.xu})`, `y (${o.yu})`, 'x·y', 'x²', 'y²'], [...rows, tot])}`],
      ['Coeficiente de Pearson', `$r=\\dfrac{n\\sum xy-\\sum x\\sum y}{\\sqrt{[n\\sum x^2-(\\sum x)^2][n\\sum y^2-(\\sum y)^2]}}=\\dfrac{${n}(${fc(g.sxy, 4)})-(${fc(g.sx, 4)})(${fc(g.sy, 4)})}{\\sqrt{(${fc(g.dx, 4)})(${fc(g.dy, 4)})}}=\\dfrac{${fc(g.num, 4)}}{${fc(Math.sqrt(g.dx * g.dy), 4)}}=${fmt(g.r, 4)}$<br>Correlación <b>${strength(g.r)}</b>.`],
      ['Recta de mínimos cuadrados', `$m=\\dfrac{${fc(g.num, 4)}}{${fc(g.dx, 4)}}=${fmt(g.m, 4)}$<br>$b=\\dfrac{\\sum y-m\\sum x}{n}=\\dfrac{${fc(g.sy, 4)}-(${fmt(g.m, 4)})(${fc(g.sx, 4)})}{${n}}=${fmt(g.b, 4)}$<br>$\\hat y=${fmt(g.m, 4)}\\,x ${g.b < 0 ? '-' : '+'} ${fmt(Math.abs(g.b), 4)}$`],
      ['Predicción', `Para $x=${fc(o.xq, 4)}$ ${o.xu}: $\\hat y=${fmt(g.m, 4)}(${fc(o.xq, 4)})${g.b < 0 ? '-' : '+'}${fmt(Math.abs(g.b), 4)}=${fmt(yh, 2)}$ ${o.yu}.`]],
    r: g.r, m: g.m, b: g.b, yh,
    ans: `$r=${fmt(g.r, 4)}$ (${strength(g.r)}) · $\\hat y=${fmt(g.m, 4)}x${g.b < 0 ? '' : '+'}${fmt(g.b, 4)}$ · estimación: <b>${fmt(yh, 2)} ${o.yu}</b>`
  };
}
function distSol(arr, k, o) {
  const D = buildDist(arr, { k, conv: 'semiD' }), g = groupedStats(D), s = sturges(D.n);
  const rows = D.lims.map((c, i) => tr([i + 1, `(${fc(c.lo, 3)}, ${fc(c.hi, 3)}]`.replace('(' + fc(D.lims[0].lo, 3), '[' + fc(D.lims[0].lo, 3)), D.f[i], fmt(D.fr[i], 2) + '%', D.Fa[i], fc(D.xm[i], 3), fc(D.f[i] * D.xm[i], 3)]));
  const tabl = tbl(['Clase', 'Intervalo', 'f', 'Fr', 'Fa', 'Marca x', 'x·f'], [...rows, `<tr class="tot"><td colspan="2">Total</td><td>${D.n}</td><td>100%</td><td></td><td></td><td>${fc(sum(D.f.map((f, i) => f * D.xm[i])), 3)}</td></tr>`]);
  return { D, g, s, tabl };
}
const md = x => fmt(x, 2);

/* ======================== MEDICINA ======================== */
{
  const tab = contHTML([[72, 8], [46, 874]], ['Enfermo', 'Sano'], ['Prueba +', 'Prueba −'], { corner: 'Resultado real' });
  const q = (steps, n, d, extra = '') => () => ({ steps, ans: ansP(n, d) + extra });
  add('med', 1, 'Prueba de detección rápida', 'Una prueba rápida de detección se aplicó a 1 000 personas. De ellas, 80 tienen la enfermedad. Entre los 80 enfermos la prueba resultó positiva en 72; entre los 920 sanos resultó positiva en 46 (falsos positivos). Se elige una persona al azar.', [
    { l: 'a', q: '¿Cuál es la probabilidad de que tenga la enfermedad?', sol: q([['Marginal', `$P(E)=\\dfrac{\\text{total de la fila «Enfermo»}}{\\text{total general}}=\\dfrac{80}{1000}$`]], 80, 1000) },
    { l: 'b', q: '¿Cuál es la probabilidad de que la prueba sea positiva?', sol: q([['Total de la columna «+»', `$72+46=118$`], ['Probabilidad', `$P(+)=\\dfrac{118}{1000}$`]], 118, 1000) },
    { l: 'c', q: 'Sensibilidad: si la persona está enferma, ¿cuál es la probabilidad de que la prueba dé positivo?', sol: q([['Condicional: universo = enfermos', `$P(+\\mid E)=\\dfrac{72}{80}=${ftex(72, 80)}$`]], 72, 80, ' — la prueba detecta al 90 % de los enfermos.') },
    { l: 'd', q: 'Valor predictivo positivo: si la prueba dio positivo, ¿cuál es la probabilidad de que realmente esté enfermo?', sol: q([['Universo = positivos', `Hay $72+46=118$ positivos.`], ['Condicional', `$P(E\\mid +)=\\dfrac{72}{118}=${ftex(72, 118)}$`], ['Interpretación', `Aunque la prueba detecta al 90 % de los enfermos, sólo ≈ 61 % de los positivos están enfermos, porque la enfermedad es poco frecuente (8 %) y hay muchos falsos positivos.`]], 72, 118) },
    { l: 'e', q: 'Especificidad: si la persona está sana, ¿cuál es la probabilidad de que la prueba dé negativo?', sol: q([['Universo = sanos', `Sanos: $1000-80=920$; con prueba negativa: $920-46=874$.`], ['Condicional', `$P(-\\mid S)=\\dfrac{874}{920}=${ftex(874, 920)}$`]], 874, 920) }
  ], [ILU, { t: 'Tabla de contingencia', c: 'b' }], tab);
}
{
  const arr = [10, 12, 15, 17, 18, 20, 22, 23, 25, 25, 27, 28, 30, 31, 33, 35, 36, 38, 40, 42, 45, 47, 48, 50, 52, 55, 58, 60, 65, 70];
  const S0 = () => distSol(arr, 6);
  add('med', 2, 'Tiempos de espera en urgencias', 'En el servicio de urgencias de un hospital se registró el tiempo de espera (en minutos) de 30 pacientes:<div class="mono sub" style="margin:6px 0">' + arr.join(', ') + '</div>', [
    { l: 'a', q: 'Con la regla de Sturges, ¿cuántos intervalos conviene usar? Construye la distribución de frecuencias (intervalos $(a,b]$, el primero cerrado).', sol: () => { const { D, s, tabl } = S0(); return { steps: [['Número de clases', `$k=1+3.32\\log 30=${fmt(s.k, 2)}\\approx 6$`], ['Rango y amplitud', `Rango $=70-10=60$; $T.I.=\\dfrac{60}{6}=10$ (exacto).`], ['Tabla', tabl]], ans: 'k = 6 clases de amplitud 10: ' + D.f.join(', ') } } },
    { l: 'b', q: 'Calcula la media, la mediana y la moda de los datos agrupados.', sol: () => { const { D, g } = S0(); const mo = g.modes[0]; return { steps: [['Media', `$\\bar x=\\dfrac{\\sum x_if_i}{n}=\\dfrac{${fc(sum(D.f.map((f, i) => f * D.xm[i])), 2)}}{30}=${md(g.mean)}$ min`], ['Mediana', `$n/2=15$. Clase mediana: ${fc(D.lims[g.medIdx].lo, 2)}–${fc(D.lims[g.medIdx].hi, 2)} ($F_{ant}=${g.medFprev}$, $f=${g.medF}$).<br>$\\tilde x=${fc(g.medL, 2)}+\\dfrac{15-${g.medFprev}}{${g.medF}}\\cdot10=${md(g.median)}$ min`], ['Moda', `Clase modal ${fc(D.lims[mo.i].lo, 2)}–${fc(D.lims[mo.i].hi, 2)}: $\\Delta_1=${mo.d1}$, $\\Delta_2=${mo.d2}$.<br>$\\hat x=${fc(mo.L, 2)}+\\dfrac{${mo.d1}}{${mo.d1}+${mo.d2}}\\cdot10=${md(mo.val)}$ min`]], ans: `$\\bar x=${md(g.mean)}$ · $\\tilde x=${md(g.median)}$ · $\\hat x=${md(mo.val)}$ min` } } },
    { l: 'c', q: 'Calcula la desviación estándar muestral e interpreta el resultado.', sol: () => { const { g } = S0(); return { steps: [['Suma de cuadrados', `$\\sum f_i(x_i-\\bar x)^2=${md(g.ss)}$`], ['Varianza y desviación', `$s^2=\\dfrac{${md(g.ss)}}{29}=${md(g.varS)}$ → $s=\\sqrt{${md(g.varS)}}=${md(g.sdS)}$ min`], ['Interpretación', `Los tiempos se alejan en promedio ≈ ${md(g.sdS)} min de la media (${md(g.mean)} min): hay bastante variabilidad en la espera.`]], ans: `$s^2=${md(g.varS)}$ · $s=${md(g.sdS)}$ min` } } }
  ], [ILU]);
}
{
  const x = [5, 10, 15, 20, 25, 30, 40], y = [4, 7, 11, 13, 17, 19, 26];
  add('med', 3, 'Dosis y reducción de la presión', 'En un estudio con 7 pacientes se registró la dosis diaria de un antihipertensivo (mg) y la reducción de la presión arterial sistólica (mmHg):<div class="mono sub" style="margin:6px 0">x = ' + x.join(', ') + '<br>y = ' + y.join(', ') + '</div>', [
    { l: 'a', q: 'Calcula el coeficiente de correlación de Pearson e interpreta.', sol: () => { const s = regSol(x, y, { xq: 35, xu: 'mg', yu: 'mmHg' }); return { steps: s.steps.slice(0, 2), ans: `$r=${fmt(s.r, 4)}$: ${strength(s.r)}. A mayor dosis, mayor reducción de presión.` }; } },
    { l: 'b', q: 'Obtén la recta de regresión $\\hat y=mx+b$.', sol: () => { const s = regSol(x, y, { xq: 35, xu: 'mg', yu: 'mmHg' }); return { steps: s.steps.slice(2, 3), ans: `$\\hat y=${fmt(s.m, 4)}x${s.b < 0 ? '' : '+'}${fmt(s.b, 4)}$` }; } },
    { l: 'c', q: '¿Qué reducción esperarías con 35 mg? ¿Y con 100 mg?', sol: () => { const s = regSol(x, y, { xq: 35, xu: 'mg', yu: 'mmHg' }); const g = regress(x, y); return { steps: [s.steps[3], ['Cuidado al extrapolar', `100 mg está <b>fuera del rango observado</b> (5–40 mg): la recta daría ${fmt(g.m * 100 + g.b, 1)} mmHg, pero no hay datos que garanticen que la relación siga siendo lineal (¡y un fármaco tiene dosis máximas seguras!).`]], ans: `35 mg → <b>${fmt(s.yh, 1)} mmHg</b> (interpolación, confiable). 100 mg → no se debe extrapolar.` }; } }
  ], [ILU]);
}
add('med', 4, 'Guardia hospitalaria', 'Un hospital tiene 8 médicos y 6 enfermeras disponibles. Para una guardia se forma un equipo con 3 médicos y 2 enfermeras elegidos al azar.', [
  { l: 'a', q: '¿Cuántos equipos distintos pueden formarse?', sol: () => ({ steps: [['Dos decisiones independientes', `Médicos: $\\binom83=56$. Enfermeras: $\\binom62=15$ (el orden no importa).`], ['Principio multiplicativo', `$56\\cdot15=840$`]], ans: '<b>840</b> equipos' }) },
  { l: 'b', q: 'Si el Dr. Pérez es uno de los 8 médicos, ¿cuál es la probabilidad de que forme parte de la guardia?', sol: () => ({ steps: [['Casos totales de médicos', `$\\binom83=56$`], ['Con el Dr. Pérez', `Pérez ya está; se eligen 2 de los otros 7: $\\binom72=21$`], ['Probabilidad', `$P=\\dfrac{21}{56}=\\dfrac38$`]], ans: ansP(3, 8) }) }
], [TG.med, ILU]);

/* ======================== DERECHO ======================== */
{
  const M = [[90, 110], [40, 60], [70, 30]], rn = ['Civil', 'Penal', 'Laboral'], cn = ['Favorable', 'Desfavorable'];
  const q = (hl, steps, n, d) => () => ({ steps: [['Tabla con los casos que cuentan', contHTML(M, rn, cn, { hl, corner: 'Asunto' })], ...steps], ans: ansP(n, d) });
  add('der', 1, 'Sentencias por tipo de asunto', 'Un despacho revisó 400 sentencias de primera instancia clasificadas por tipo de asunto y por resultado para el cliente (parte actora). Se elige una sentencia al azar.', [
    { l: 'a', q: '¿Cuál es la probabilidad de que el asunto sea laboral?', sol: q(['r2'], [['Marginal', `$P(L)=\\dfrac{100}{400}$`]], 100, 400) },
    { l: 'b', q: '¿Cuál es la probabilidad de que la sentencia sea favorable?', sol: q(['c0'], [['Marginal', `$P(F)=\\dfrac{90+40+70}{400}=\\dfrac{200}{400}$`]], 200, 400) },
    { l: 'c', q: 'Si el asunto es laboral, ¿cuál es la probabilidad de que sea favorable?', sol: q(['2,0', 'r2'], [['Condicional: universo = laborales', `$P(F\\mid L)=\\dfrac{70}{100}=${ftex(70, 100)}$`]], 70, 100) },
    { l: 'd', q: 'Si la sentencia fue favorable, ¿cuál es la probabilidad de que el asunto haya sido laboral?', sol: q(['2,0', 'c0'], [['Condicional: universo = favorables', `$P(L\\mid F)=\\dfrac{70}{200}=${ftex(70, 200)}$`]], 70, 200) },
    { l: 'e', q: '¿Son independientes el tipo de asunto y el resultado favorable? Justifica.', sol: () => ({ steps: [['Criterio', `Serían independientes si $P(F\\mid L)=P(F)$.`], ['Comparar', `$P(F\\mid L)=0.70$ y $P(F)=0.50$.`], ['Conclusión', `Como $0.70\\ne0.50$, <b>no son independientes</b>: en los asuntos laborales el resultado favorable es más probable que en general.`]], ans: 'No son independientes ($0.70\\neq0.50$).' }) }
  ], [ILU, { t: 'Tabla de contingencia', c: 'b' }]);
}
add('der', 2, 'Dos testigos independientes', 'En un juicio declaran dos testigos que no se conocen entre sí. La probabilidad de que el testigo A diga la verdad es 0.9 y la de que el testigo B diga la verdad es 0.8. Se consideran independientes.', [
  { l: 'a', q: '¿Probabilidad de que ambos digan la verdad?', sol: () => ({ steps: [['Producto (independientes)', `$P(A\\cap B)=0.9\\times0.8=0.72$`]], ans: '<b>0.72</b> = 72 %' }) },
  { l: 'b', q: '¿Probabilidad de que al menos uno diga la verdad?', sol: () => ({ steps: [['Complemento', `«Al menos uno» = 1 − «ninguno dice la verdad».`], ['Ninguno', `$(1-0.9)(1-0.8)=0.1\\times0.2=0.02$`], ['Restar', `$1-0.02=0.98$`]], ans: '<b>0.98</b> = 98 %' }) },
  { l: 'c', q: '¿Probabilidad de que exactamente uno diga la verdad?', sol: () => ({ steps: [['Dos casos excluyentes', `Sólo A: $0.9\\times0.2=0.18$. Sólo B: $0.1\\times0.8=0.08$.`], ['Sumar', `$0.18+0.08=0.26$`]], ans: '<b>0.26</b> = 26 %' }) }
], [ILU]);
add('der', 3, 'Comisión de la barra de abogados', 'Una barra de abogados forma una comisión de 4 personas elegidas al azar entre 9 candidatos: 5 litigantes y 4 corporativos.', [
  { l: 'a', q: '¿Cuántas comisiones distintas son posibles?', sol: () => ({ steps: [['Sin orden', `$\\binom94=\\dfrac{9\\cdot8\\cdot7\\cdot6}{4!}=126$`]], ans: '<b>126</b> comisiones' }) },
  { l: 'b', q: '¿Probabilidad de que haya exactamente 2 litigantes?', sol: () => ({ steps: [['Favorables', `2 de los 5 litigantes y 2 de los 4 corporativos: $\\binom52\\binom42=10\\cdot6=60$`], ['Probabilidad', `$P=\\dfrac{60}{126}=\\dfrac{10}{21}$`]], ans: ansP(10, 21) }) },
  { l: 'c', q: '¿Probabilidad de que haya al menos un corporativo?', sol: () => ({ steps: [['Complemento', `Ninguno corporativo = los 4 son litigantes: $\\binom54=5$.`], ['Restar', `$P=1-\\dfrac5{126}=\\dfrac{121}{126}$`]], ans: ansP(121, 126) }) }
], [ILU, TG.conteo]);
{
  const arr = [12, 15, 18, 18, 20, 22, 25, 25, 25, 28, 30, 33, 35, 40, 42, 45, 48, 60, 75, 120], F = fiveNum(arr);
  add('der', 4, 'Días para resolver un expediente', 'En un juzgado se registraron los días que tardó en resolverse una muestra de 20 expedientes:<div class="mono sub" style="margin:6px 0">' + arr.join(', ') + '</div>', [
    { l: 'a', q: 'Calcula $Q_1$, la mediana $Q_2$, $Q_3$ y el rango intercuartílico (posición $L=k(N+1)/100$).', sol: () => { const p = k => percentile(arr, k); return { steps: [['Posiciones', `$N=20$ → $L_{25}=\\dfrac{25\\cdot21}{100}=${fc(p(25).L, 2)}$, $L_{50}=${fc(p(50).L, 2)}$, $L_{75}=${fc(p(75).L, 2)}$`], ['Interpolar', `$Q_1=x_{5}+0.25(x_6-x_5)=20+0.25(2)=${fc(F.q1, 2)}$<br>$Q_2=\\dfrac{x_{10}+x_{11}}{2}=\\dfrac{28+30}2=${fc(F.q2, 2)}$<br>$Q_3=x_{15}+0.75(x_{16}-x_{15})=42+0.75(3)=${fc(F.q3, 2)}$`], ['Rango intercuartílico', `$IQR=Q_3-Q_1=${fc(F.q3, 2)}-${fc(F.q1, 2)}=${fc(F.iqr, 2)}$`]], ans: `$Q_1=${fc(F.q1, 2)}$ · $Q_2=${fc(F.q2, 2)}$ · $Q_3=${fc(F.q3, 2)}$ · $IQR=${fc(F.iqr, 2)}$ días` }; } },
    { l: 'b', q: '¿Hay expedientes atípicos? Usa los límites $Q_1-1.5\\,IQR$ y $Q_3+1.5\\,IQR$ y dibuja el diagrama de caja.', sol: () => ({ steps: [['Límites', `Inferior: $${fc(F.q1, 2)}-1.5(${fc(F.iqr, 2)})=${fc(F.lf, 2)}$<br>Superior: $${fc(F.q3, 2)}+1.5(${fc(F.iqr, 2)})=${fc(F.uf, 2)}$`], ['Comparar', `Fuera de $[${fc(F.lf, 2)},\\,${fc(F.uf, 2)}]$ están: <b>${F.out.join(', ') || 'ninguno'}</b>.`], ['Diagrama de caja', svgBox(F)]], ans: `Atípicos: <b>${F.out.join(', ')}</b> días` }) },
    { l: 'c', q: 'Compara la media con la mediana. ¿Cuál describe mejor el tiempo «típico»?', sol: () => ({ steps: [['Calcular', `$\\bar x=\\dfrac{${sum(arr)}}{20}=${fc(mean(arr), 2)}$ días; mediana $=${fc(F.q2, 2)}$ días.`], ['Interpretar', `La media (${fc(mean(arr), 2)}) es mayor que la mediana (${fc(F.q2, 2)}) porque los casos muy largos (75 y 120) la «jalan» hacia arriba: distribución con sesgo a la derecha. La <b>mediana</b> describe mejor el expediente típico; la media es sensible a los atípicos.`]], ans: 'La mediana (no la media) representa mejor el caso típico.' }) }
  ], [ILU]);
}

/* ======================== VETERINARIA ======================== */
{
  const arr = [4.2, 4.5, 4.8, 5.0, 5.1, 5.3, 5.4, 5.6, 5.8, 5.9, 6.0, 6.1, 6.2, 6.4, 6.5, 6.7, 6.8, 7.0, 7.2, 7.4, 7.6, 7.9, 8.3, 8.8];
  const S0 = () => distSol(arr, 5);
  add('vet', 1, 'Peso de cachorros a las 8 semanas', 'Una clínica veterinaria registró el peso (kg) de 24 cachorros de labrador a las 8 semanas:<div class="mono sub" style="margin:6px 0">' + arr.join(', ') + '</div>', [
    { l: 'a', q: 'Construye una distribución de frecuencias con 5 intervalos $(a,b]$.', sol: () => { const { D, tabl } = S0(); return { steps: [['Rango y amplitud', `Rango $=8.8-4.2=4.6$; $T.I.=\\dfrac{4.6}{5}=0.92$ kg (exacto, dos decimales).`], ['Tabla', tabl]], ans: 'Frecuencias: ' + D.f.join(', ') } } },
    { l: 'b', q: 'Calcula el peso medio con los datos agrupados y compáralo con la media de los datos originales.', sol: () => { const { D, g } = S0(); return { steps: [['Media agrupada', `$\\bar x=\\dfrac{\\sum x_if_i}{n}=\\dfrac{${fc(sum(D.f.map((f, i) => f * D.xm[i])), 3)}}{24}=${md(g.mean)}$ kg`], ['Media de los datos originales', `$\\bar x=\\dfrac{${fc(sum(arr), 2)}}{24}=${md(mean(arr))}$ kg`], ['Comentario', `Casi coinciden: al agrupar se pierde un poco de información, pero la diferencia es pequeña.`]], ans: `Agrupada: ${md(g.mean)} kg · original: ${md(mean(arr))} kg` } } },
    { l: 'c', q: 'Calcula la varianza y la desviación estándar muestrales de los datos agrupados.', sol: () => { const { g } = S0(); return { steps: [['Suma de cuadrados', `$\\sum f_i(x_i-\\bar x)^2=${md(g.ss)}$`], ['Varianza y desviación', `$s^2=\\dfrac{${md(g.ss)}}{23}=${md(g.varS)}$ kg² → $s=${md(g.sdS)}$ kg`]], ans: `$s^2=${md(g.varS)}$ kg² · $s=${md(g.sdS)}$ kg` } } }
  ], [ILU]);
}
add('vet', 2, 'Vacunación contra parvovirus', 'Una vacuna protege contra el parvovirus en el 95 % de los perros vacunados; la protección de cada perro es independiente de la de los demás. Se vacunan 3 perros.', [
  { l: 'a', q: '¿Probabilidad de que los 3 queden protegidos?', sol: () => ({ steps: [['Independientes', `$P=0.95\\times0.95\\times0.95=0.95^3$`], ['Calcular', `$0.95^3=${fmt(0.95 ** 3, 6)}$`]], ans: `<b>${fmt(0.95 ** 3 * 100, 2)} %</b>` }) },
  { l: 'b', q: '¿Probabilidad de que al menos uno quede sin protección?', sol: () => ({ steps: [['Complemento', `«Al menos uno sin protección» = 1 − «los 3 protegidos».`], ['Calcular', `$1-0.857375=${fmt(1 - 0.95 ** 3, 6)}$`]], ans: `<b>${fmt((1 - 0.95 ** 3) * 100, 2)} %</b>` }) },
  { l: 'c', q: '¿Probabilidad de que exactamente uno quede sin protección?', sol: () => ({ steps: [['Tres casos excluyentes', `El que falla puede ser el 1.º, 2.º o 3.º: $3$ casos, cada uno con probabilidad $0.05\\cdot0.95^2$.`], ['Calcular', `$3\\cdot0.05\\cdot0.9025=${fmt(3 * 0.05 * 0.9025, 6)}$`]], ans: `<b>${fmt(3 * 0.05 * 0.9025 * 100, 2)} %</b>` }) }
], [ILU]);
{
  const x = [2, 4, 6, 8, 10, 12], y = [0.4, 0.7, 1.1, 1.4, 1.9, 2.2];
  add('vet', 3, 'Edad y peso de gatitos', 'Se registró la edad (semanas) y el peso (kg) de 6 gatitos:<div class="mono sub" style="margin:6px 0">edad = ' + x.join(', ') + '<br>peso = ' + y.join(', ') + '</div>', [
    { l: 'a', q: 'Calcula el coeficiente de correlación de Pearson y la recta de regresión.', sol: () => { const s = regSol(x, y, { xq: 9, xu: 'semanas', yu: 'kg' }); return { steps: s.steps.slice(0, 3), ans: s.ans.split(' · estimación')[0] } } },
    { l: 'b', q: '¿Cuánto se espera que pese un gatito de 9 semanas?', sol: () => { const s = regSol(x, y, { xq: 9, xu: 'semanas', yu: 'kg' }); return { steps: [s.steps[3]], ans: `<b>${fmt(s.yh, 2)} kg</b>` } } }
  ], [ILU]);
}
add('vet', 4, 'Estudio de displasia', 'De un grupo de 10 perros, 4 tienen displasia de cadera. Un investigador elige 3 perros al azar para un estudio.', [
  { l: 'a', q: '¿Probabilidad de que exactamente 1 tenga displasia?', sol: () => ({ steps: [['Casos totales', `$\\binom{10}3=120$`], ['Favorables', `1 de los 4 enfermos y 2 de los 6 sanos: $\\binom41\\binom62=4\\cdot15=60$`], ['Probabilidad', `$P=\\dfrac{60}{120}=\\dfrac12$`]], ans: ansP(1, 2) }) },
  { l: 'b', q: '¿Probabilidad de que ninguno tenga displasia?', sol: () => ({ steps: [['Favorables', `Los 3 entre los 6 sanos: $\\binom63=20$`], ['Probabilidad', `$P=\\dfrac{20}{120}=\\dfrac16$`]], ans: ansP(1, 6) }) },
  { l: 'c', q: '¿Probabilidad de que al menos uno tenga displasia?', sol: () => ({ steps: [['Complemento', `$1-P(\\text{ninguno})=1-\\dfrac16=\\dfrac56$`]], ans: ansP(5, 6) }) }
], [ILU, TG.conteo]);

/* ======================== ODONTOLOGÍA ======================== */
{
  const cnts = [8, 10, 9, 7, 4, 2], arr = cnts.flatMap((c, i) => Array(c).fill(i));
  const rows = cnts.map((c, i) => tr([i, c, sum(cnts.slice(0, i + 1))]));
  add('odo', 1, 'Caries por paciente', 'En una clínica dental se contó el número de caries activas de 40 pacientes:' + tbl(['Caries', 'Pacientes (f)', 'Acumulada'], rows), [
    { l: 'a', q: 'Calcula la media, la mediana y la moda.', sol: () => { const M = mean(arr); return { steps: [['Media', `$\\bar x=\\dfrac{\\sum x f}{n}=\\dfrac{0(8)+1(10)+2(9)+3(7)+4(4)+5(2)}{40}=\\dfrac{${sum(arr)}}{40}=${fc(M, 3)}$`], ['Mediana', `$n=40$ es par: se promedian los datos 20.º y 21.º. La acumulada llega a 18 en «1» y a 27 en «2» → ambos son 2: mediana $=2$.`], ['Moda', `La mayor frecuencia (10) es en «1 caries»: moda $=1$.`]], ans: `$\\bar x=${fc(M, 3)}$ · mediana $=2$ · moda $=1$ caries` }; } },
    { l: 'b', q: 'Calcula la desviación estándar muestral.', sol: () => { const M = mean(arr), ss = sum(arr.map(x => (x - M) ** 2)), s = Math.sqrt(ss / 39); return { steps: [['Suma de cuadrados', `$\\sum f(x-\\bar x)^2=${fc(ss, 3)}$`], ['Varianza', `$s^2=\\dfrac{${fc(ss, 3)}}{39}=${fc(ss / 39, 3)}$`], ['Desviación', `$s=${fc(s, 3)}$ caries`]], ans: `$s\\approx${fc(s, 3)}$ caries` }; } },
    { l: 'c', q: 'Si se elige un paciente al azar, ¿cuál es la probabilidad de que tenga 3 o más caries?', sol: () => ({ steps: [['Sumar frecuencias', `$7+4+2=13$ pacientes.`], ['Probabilidad', `$P=\\dfrac{13}{40}$`]], ans: ansP(13, 40) }) }
  ], [ILU]);
}
{
  const M = [[10, 45, 25], [60, 30, 5], [50, 80, 45]], rn = ['Endodoncia', 'Ortodoncia', 'Limpieza'], cn = ['Niños', 'Adultos', 'Adultos mayores'];
  const q = (hl, steps, n, d) => () => ({ steps: [['Tabla con los casos que cuentan', contHTML(M, rn, cn, { hl, corner: 'Tratamiento' })], ...steps], ans: ansP(n, d) });
  add('odo', 2, 'Tratamientos por grupo de edad', 'Una clínica registró 350 tratamientos según el tipo y la edad del paciente. Se elige un tratamiento al azar.', [
    { l: 'a', q: '¿Probabilidad de que sea una ortodoncia?', sol: q(['r1'], [['Marginal', `$P(O)=\\dfrac{95}{350}=${ftex(95, 350)}$`]], 95, 350) },
    { l: 'b', q: '¿Probabilidad de que el paciente sea adulto mayor?', sol: q(['c2'], [['Marginal', `$P(AM)=\\dfrac{25+5+45}{350}=\\dfrac{75}{350}=${ftex(75, 350)}$`]], 75, 350) },
    { l: 'c', q: 'Si el paciente es adulto mayor, ¿probabilidad de que el tratamiento sea una endodoncia?', sol: q(['0,2', 'c2'], [['Condicional: universo = adultos mayores', `$P(E\\mid AM)=\\dfrac{25}{75}=${ftex(25, 75)}$`]], 25, 75) },
    { l: 'd', q: '¿Probabilidad de que el paciente sea niño o el tratamiento sea una ortodoncia?', sol: q(['c0', 'r1'], [['Regla de la adición', `$P(N\\cup O)=P(N)+P(O)-P(N\\cap O)=\\dfrac{120}{350}+\\dfrac{95}{350}-\\dfrac{60}{350}=\\dfrac{155}{350}$`]], 155, 350) }
  ], [ILU, { t: 'Tabla de contingencia', c: 'b' }]);
}
{
  const x = [0.5, 1, 1.5, 2, 2.5, 3, 3.5], y = [85, 72, 60, 48, 38, 30, 22];
  add('odo', 3, 'Cepillado y placa bacteriana', 'Siete pacientes registraron los minutos diarios que dedican al cepillado y su índice de placa bacteriana (0–100):<div class="mono sub" style="margin:6px 0">minutos = ' + x.join(', ') + '<br>índice = ' + y.join(', ') + '</div>', [
    { l: 'a', q: '¿Qué tipo de relación hay? Calcula $r$.', sol: () => { const s = regSol(x, y, { xq: 2.25, xu: 'min', yu: 'puntos' }); return { steps: s.steps.slice(0, 2), ans: `$r=${fmt(s.r, 4)}$: ${strength(s.r)} — a más cepillado, menos placa.` } } },
    { l: 'b', q: 'Obtén la recta de regresión y estima el índice con 2.25 minutos de cepillado.', sol: () => { const s = regSol(x, y, { xq: 2.25, xu: 'min', yu: 'puntos' }); return { steps: s.steps.slice(2), ans: s.ans } } }
  ], [ILU]);
}
add('odo', 4, 'Agenda de procedimientos', 'La agenda de un odontólogo tiene 5 procedimientos distintos para una mañana: limpieza, resina, endodoncia, extracción y radiografía.', [
  { l: 'a', q: '¿De cuántas maneras puede ordenar los 5 procedimientos?', sol: () => ({ steps: [['¿Importa el orden?', `Sí → permutaciones de 5 elementos.`], ['Calcular', `$5!=120$`]], ans: '<b>120</b> maneras' }) },
  { l: 'b', q: 'Si la limpieza debe ir siempre primero, ¿cuántos órdenes son posibles?', sol: () => ({ steps: [['Fijar la primera posición', `Quedan 4 procedimientos para 4 lugares: $4!=24$.`]], ans: '<b>24</b> maneras' }) },
  { l: 'c', q: 'Si el orden se elige al azar, ¿probabilidad de que la limpieza quede primera?', sol: () => ({ steps: [['Cociente', `$P=\\dfrac{24}{120}=\\dfrac15$ (también: 1 de cada 5 procedimientos puede ir primero).`]], ans: ansP(1, 5) }) }
], [ILU, TG.conteo]);

/* ======================== NEGOCIOS INTERNACIONALES ======================== */
{
  const M = [[120, 30, 20], [200, 60, 40], [150, 70, 80]], rn = ['Agroalimentos', 'Automotriz', 'Electrónicos'], cn = ['EE. UU.', 'Unión Europea', 'Asia'];
  const q = (hl, steps, n, d) => () => ({ steps: [['Tabla con los casos que cuentan', contHTML(M, rn, cn, { hl, corner: 'Sector' })], ...steps], ans: ansP(n, d) });
  add('ni', 1, 'Exportaciones por sector y destino', 'Una comercializadora registró 770 embarques de exportación (miles de toneladas) clasificados por sector y región de destino. Se elige un embarque al azar.', [
    { l: 'a', q: '¿Probabilidad de que el destino sea EE. UU.?', sol: q(['c0'], [['Marginal', `$P(EU)=\\dfrac{120+200+150}{770}=\\dfrac{470}{770}=${ftex(470, 770)}$`]], 470, 770) },
    { l: 'b', q: '¿Probabilidad de que sea del sector automotriz y vaya a la Unión Europea?', sol: q(['1,1'], [['Conjunta', `$P(A\\cap UE)=\\dfrac{60}{770}=${ftex(60, 770)}$`]], 60, 770) },
    { l: 'c', q: 'Si el embarque va a Asia, ¿probabilidad de que sea de electrónicos?', sol: q(['2,2', 'c2'], [['Condicional: universo = Asia', `$P(E\\mid Asia)=\\dfrac{80}{20+40+80}=\\dfrac{80}{140}=${ftex(80, 140)}$`]], 80, 140) },
    { l: 'd', q: 'Si es del sector agroalimentos, ¿probabilidad de que NO vaya a EE. UU.?', sol: q(['0,1', '0,2', 'r0'], [['Condicional con complemento', `Universo: agroalimentos = 170. No EE. UU.: $30+20=50$.<br>$P=\\dfrac{50}{170}=${ftex(50, 170)}$ (o $1-\\frac{120}{170}$).`]], 50, 170) }
  ], [ILU, { t: 'Tabla de contingencia', c: 'b' }]);
}
{
  const arr = [16.9, 17.0, 17.1, 17.1, 17.2, 17.3, 17.4, 17.4, 17.5, 17.6, 17.7, 17.8, 17.9, 18.1, 20.6], F = fiveNum(arr);
  add('ni', 2, 'Tipo de cambio diario', 'Se registró el tipo de cambio (pesos por dólar) de 15 días hábiles:<div class="mono sub" style="margin:6px 0">' + arr.join(', ') + '</div>', [
    { l: 'a', q: 'Calcula la media y la mediana.', sol: () => ({ steps: [['Media', `$\\bar x=\\dfrac{${fc(sum(arr), 2)}}{15}=${fc(mean(arr), 3)}$`], ['Mediana', `$n=15$ → dato 8.º: $${fc(F.q2, 2)}$`]], ans: `$\\bar x=${fc(mean(arr), 3)}$ · mediana $=${fc(F.q2, 2)}$` }) },
    { l: 'b', q: 'Calcula $Q_1$, $Q_3$ y $IQR$. ¿Hay valores atípicos?', sol: () => ({ steps: [['Posiciones', `$L_{25}=\\dfrac{25\\cdot16}{100}=4$ → $Q_1=x_4=${fc(F.q1, 2)}$; $L_{75}=12$ → $Q_3=x_{12}=${fc(F.q3, 2)}$.`], ['Rango intercuartílico', `$IQR=${fc(F.q3, 2)}-${fc(F.q1, 2)}=${fc(F.iqr, 2)}$`], ['Límites', `Inferior $=${fc(F.lf, 3)}$; superior $=${fc(F.uf, 3)}$. Atípicos: <b>${F.out.join(', ') || 'ninguno'}</b>.`], ['Diagrama de caja', svgBox(F)]], ans: `$Q_1=${fc(F.q1, 2)}$, $Q_3=${fc(F.q3, 2)}$, $IQR=${fc(F.iqr, 2)}$; atípico: <b>${F.out.join(', ')}</b>` }) },
    { l: 'c', q: '¿Cómo afecta el atípico a la media? ¿Qué medida usarías para informar el tipo de cambio «normal»?', sol: () => { const sin = arr.filter(v => v < F.uf); return { steps: [['Sin el atípico', `Media sin 20.6: $\\bar x=${fc(mean(sin), 3)}$ frente a ${fc(mean(arr), 3)} con él.`], ['Conclusión', `El atípico eleva la media ≈ ${fc(mean(arr) - mean(sin), 3)} pesos, mientras la mediana apenas cambia. Para reportar el valor típico conviene la <b>mediana</b>.`]], ans: 'La mediana es más resistente a atípicos.' }; } }
  ], [ILU]);
}
add('ni', 3, 'Retrasos en aduana', 'Una empresa envía 3 contenedores; cada uno tiene probabilidad 0.2 de retrasarse en la aduana, de forma independiente.', [
  { l: 'a', q: '¿Probabilidad de que ninguno se retrase?', sol: () => ({ steps: [['Independientes', `$0.8\\times0.8\\times0.8=0.8^3=0.512$`]], ans: '<b>0.512</b> = 51.2 %' }) },
  { l: 'b', q: '¿Probabilidad de que al menos uno se retrase?', sol: () => ({ steps: [['Complemento', `$1-0.512=0.488$`]], ans: '<b>0.488</b> = 48.8 %' }) },
  { l: 'c', q: '¿Probabilidad de que exactamente uno se retrase?', sol: () => ({ steps: [['3 casos excluyentes', `El que se retrasa puede ser el 1.º, 2.º o 3.º: $3\\cdot0.2\\cdot0.8^2$`], ['Calcular', `$3\\cdot0.2\\cdot0.64=0.384$`]], ans: '<b>0.384</b> = 38.4 %' }) }
], [ILU]);
{
  const x = [300, 320, 340, 360, 380, 400, 420], y = [900, 860, 790, 730, 700, 620, 580];
  add('ni', 4, 'Precio y demanda', 'Un exportador registró el precio de venta (USD por tonelada) y la demanda mensual (toneladas) en 7 meses:<div class="mono sub" style="margin:6px 0">precio = ' + x.join(', ') + '<br>demanda = ' + y.join(', ') + '</div>', [
    { l: 'a', q: 'Calcula la covarianza muestral y el coeficiente $r$.', sol: () => { const g = regress(x, y), s = regSol(x, y, { xq: 350, xu: 'USD', yu: 't' }); return { steps: [['Covarianza', `$s_{xy}=\\dfrac{\\sum(x-\\bar x)(y-\\bar y)}{n-1}=\\dfrac{${fc(g.cross, 2)}}{6}=${fc(g.covS, 2)}$ (signo negativo: relación inversa).`], s.steps[1]], ans: `$s_{xy}=${fc(g.covS, 2)}$ · $r=${fmt(g.r, 4)}$ (${strength(g.r)})` }; } },
    { l: 'b', q: 'Obtén la recta de regresión y estima la demanda con un precio de 350 USD/t.', sol: () => { const s = regSol(x, y, { xq: 350, xu: 'USD', yu: 't' }); return { steps: s.steps.slice(2), ans: s.ans }; } },
    { l: 'c', q: 'Interpreta la pendiente $m$.', sol: () => { const g = regress(x, y); return { steps: [['Significado', `$m=${fmt(g.m, 3)}$: por cada dólar que sube el precio por tonelada, la demanda baja en promedio ≈ ${fmt(Math.abs(g.m), 2)} toneladas al mes (dentro del rango 300–420 USD/t).`]], ans: `Pendiente $=${fmt(g.m, 3)}$ t por USD` }; } }
  ], [ILU]);
}
add('ni', 5, 'Rutas portuarias', 'Una empresa de logística debe seleccionar 3 puertos de un total de 7 (entre ellos Veracruz) para operar sus nuevas rutas.', [
  { l: 'a', q: '¿Cuántas selecciones distintas de 3 puertos hay (sin importar el orden)?', sol: () => ({ steps: [['Combinación', `$\\binom73=\\dfrac{7\\cdot6\\cdot5}{3!}=35$`]], ans: '<b>35</b> selecciones' }) },
  { l: 'b', q: 'Si además se asigna una prioridad (1.º, 2.º y 3.º), ¿cuántas formas hay?', sol: () => ({ steps: [['Ahora el orden importa', `Permutación: $_7P_3=7\\cdot6\\cdot5=210$`], ['Relación', `$210=35\\cdot3!$: cada selección se puede ordenar de $3!=6$ maneras.`]], ans: '<b>210</b> formas' }) },
  { l: 'c', q: 'Si la selección es al azar, ¿probabilidad de que Veracruz quede incluido?', sol: () => ({ steps: [['Favorables', `Veracruz ya está; se eligen 2 de los otros 6: $\\binom62=15$`], ['Probabilidad', `$P=\\dfrac{15}{35}=\\dfrac37$`]], ans: ansP(3, 7) }) }
], [ILU, TG.conteo]);

'use strict';
/* =====================================================================
   PÁGINA 0 · INICIO
   ===================================================================== */
PAGES.push({
  id: 'inicio', u: 'u0', ic: '🏠', t: 'Inicio', kick: 'Cuaderno de trabajo · 2026', title: 'Estadística 1: aprende haciendo', lead: 'Tu cuadernillo, convertido en una página para tocar, mover y experimentar: laboratorios animados, teoría en ventanas y ejercicios que se resuelven paso a paso cuando tú lo decides.',
  chips: ['estadistica'], tabs: [{
    id: 'main', t: 'Inicio', render(p) {
      const units = [
        { u: 'u1', n: 1, ic: '📊', t: 'Obtención, descripción e interpretación de información estadística', d: 'Variables, tablas de frecuencia, gráficas, tendencia central, dispersión y posición.', c: 'sage', go: 'u1-intro' },
        { u: 'u2', n: 2, ic: '📉', t: 'Datos bivariados', d: 'Tablas de contingencia, diagramas de dispersión, correlación de Pearson y regresión lineal.', c: 'sky', go: 'u2-cont' },
        { u: 'u3', n: 3, ic: '🎲', t: 'Probabilidad', d: 'Espacio muestral, reglas, probabilidad condicional, independencia, conteo y un banco de problemas.', c: 'amber', go: 'u3-esp' }];
      const nEx = BANK.length, nParts = sum(BANK.map(e => e.parts.length));
      p.innerHTML = `
      <div class="cover rv"><div class="pn"><h3><span class="ico">🧭</span>¿Cómo se usa esta página?</h3>
        <div class="grid2" style="gap:12px">
          <div class="pn flat sage"><b>📖 Teoría en ventanas</b><p class="sub">Toca cualquier botón violeta con 📖 para abrir el concepto sin salir de la página.</p></div>
          <div class="pn flat sky"><b>🧪 Laboratorios</b><p class="sub">Cambia datos, intervalos o puntos y mira cómo se recalculan las tablas y gráficas.</p></div>
          <div class="pn flat amber"><b>🙈 Ejercicios ocultos</b><p class="sub">Primero ves sólo el enunciado. Cada inciso tiene su botón <i>Ver paso a paso</i>.</p></div>
          <div class="pn flat coral"><b>🔎 Notas de revisión</b><p class="sub">Revisé las cuentas del cuadernillo y corregí errores; están anotados en el menú lateral.</p></div></div>
        <div class="row" style="margin-top:14px"><button class="btn go" data-act="nav" data-id="u1-intro">▶ Empezar por el principio</button><button class="btn" data-act="formulas">🧮 Formulario</button><button class="btn" data-act="revision">🔎 Notas de revisión</button><button class="btn" data-act="apendice">📊 Apéndice</button></div></div>
        <div class="pn dark" style="text-align:center"><div id="cover-chart"></div><div class="grid3" style="gap:8px;margin-top:6px"><div><div class="big" data-cnt="${PAGES.length - 1}">0</div><small>páginas</small></div><div><div class="big" data-cnt="${nEx}">0</div><small>ejercicios</small></div><div><div class="big" data-cnt="${nParts}">0</div><small>incisos con solución</small></div></div></div></div>
      <div class="pn rv" style="margin-top:22px"><h3><span class="ico">🆕</span>Qué cambió en esta versión (v2)</h3><ul>
<li>Barda superior de la pág. 57 corregida: 45.5 → <b>49.0</b> ($29.5+1.5\\cdot 13$).</li>
<li>«Hacerlos excluyentes» ya no fuerza $P(A\\cap B)=0$ cuando es imposible: pone el mínimo posible y explica por qué.</li>
<li>Panel con la $n$ distinta por variable del grupo X (hay respuestas faltantes).</li>
<li>Datos a verificar marcados (peso 54 e ingreso 509) sin cambiar ningún cálculo.</li>
<li>Etiquetas de carrera recuperadas en los problemas (conteo, Medicina, Derecho, Veterinaria, Odontología, Negocios Internacionales).</li>
<li>Cada laboratorio recuerda su propia variable e intervalos al cambiar de página.</li>
<li>Se eliminó el doble dibujo al abrir la página.</li>
<li>Código muerto eliminado y tolerancia de revisión de tablas corregida.</li>
</ul><p class="sub">Además: código de colores, profundizaciones por unidad, apéndice con tablas generadas, y avisos de accesibilidad y sin conexión.</p></div>
${DATOS_X}
<div class="pn rv" style="margin-top:22px"><h3><span class="ico">🎨</span>Código de colores e iconos</h3><p class="sub">Léelo una vez y sirve para todo el cuaderno.</p>
<div class="cc-row"><span class="cc-dot" style="background:#3f7be8"></span><span><b>🔵 Azul — media / esperanza</b> $\\bar x$, $\\mu$, $E[X]$: el centro, eje de simetría y punto de equilibrio.</span></div>
<div class="cc-row"><span class="cc-dot" style="background:#d64545"></span><span><b>🔴 Rojo — varianza</b> $\\sigma^2$, $Var(X)$: dispersión al cuadrado, promedio de las distancias al cuadrado a la media.</span></div>
<div class="cc-row"><span class="cc-dot" style="background:#7c5cf0"></span><span><b>🟣 Morado — desviación estándar</b> $\\sigma$: vector flecha ↔ desde la media, en las unidades originales.</span></div>
<div class="cc-row"><span class="cc-dot" style="background:#1f9d55"></span><span><b>🟢 Verde — probabilidad y resultado</b> $P(A)$: área o proporción favorable; el resultado final va en recuadro verde.</span></div>
<div class="cc-row"><span class="cc-dot" style="background:#0c8599"></span><span><b>🩵 Turquesa — mediana / cuartiles</b> $Me$, $Q_1$, $Q_3$: posición, dividen los datos ordenados en partes iguales.</span></div>
<div class="cc-row"><span class="cc-dot" style="background:#e64980"></span><span><b>🩷 Rosa — moda</b> $Mo$: el valor más frecuente.</span></div>
<div class="cc-row"><span class="cc-dot" style="background:#f08c00"></span><span><b>🟠 Naranja — correlación / regresión</b> $r$, $\\hat y$: fuerza y recta de la relación entre dos variables.</span></div>
<div class="cc-row"><span class="cc-dot" style="background:#f5b83d"></span><span><b>🟡 Amarillo — fórmula</b>: primero sola, luego sustituida, luego resuelta paso a paso.</span></div>
<p style="margin-top:10px"><b>Regla en cada ejercicio:</b> 📐 Fórmula → ✏️ Sustitución → Pasos → ✅ Resultado → 💬 Interpretación → ✓ Comprobación.</p></div>
<div class="pn rv" style="margin-top:22px"><h3><span class="ico">🗺️</span>Mapa visual: si ves esto… piensa esto</h3><div class="tw"><table class="tb"><thead><tr><th>Si ves esto…</th><th>…piensa esto</th></tr></thead><tbody>
<tr><td>Una tabla con $f$, $fr$ y $F$</td><td>¿Qué valor se repite más? ¿Dónde se concentran los datos? ¿$\\sum f=n$ y $\\sum fr=100\\%$?</td></tr>
<tr><td>$\\bar x$ muy distinta de $Me$</td><td>Hay valores atípicos o sesgo: la mediana es más resistente que la media.</td></tr>
<tr><td>Dos variables en una tabla</td><td>Compara porcentajes por renglón o por columna, no frecuencias absolutas.</td></tr>
<tr><td>Una nube de puntos</td><td>¿Lineal? Signo y fuerza de $r$; la recta pasa por $(\\bar x, \\bar y)$.</td></tr>
<tr><td>«Al menos uno»</td><td>Complemento: $1-P(\\text{ninguno})$.</td></tr>
<tr><td>$P(A\\cap B)$</td><td>¿Independientes? Multiplica. ¿Sin reemplazo? El espacio muestral cambia.</td></tr>
<tr><td>Un diagrama de caja</td><td>La caja es el 50% central; fuera de las bardas = atípico (además del color, se lee en texto).</td></tr>
</tbody></table></div></div>
<div class="pn rv" style="margin-top:22px"><h3><span class="ico">⚠️</span>Errores comunes</h3><ul>
<li>Confundir <b>muestra</b> con <b>población</b>: generalizar sin muestreo aleatorio.</li>
<li>Comparar frecuencias absolutas de grupos de distinto tamaño.</li>
<li>Leer una tabla sin verificar que $\\sum f=n$ y que $\\sum fr=100\\%$.</li>
<li>Usar la regla empírica 68-95-99.7 en distribuciones sesgadas o con dos modas.</li>
<li>Creer que $r$ alto significa que $x$ <b>causa</b> $y$, o predecir muy fuera del rango de $x$.</li>
<li>Confundir <b>excluyentes</b> con <b>independientes</b>: si son excluyentes y ambos son posibles, NO son independientes.</li>
<li>Creer que tras 5 soles seguidos «ya toca águila»: los lanzamientos son independientes, la moneda no tiene memoria.</li>
<li>Hacer clases que se traslapan (¿dónde va el 20: en 10–20 o en 20–30?) o de distinta amplitud.</li>
</ul></div>
<h2 class="rv" style="margin:26px 0 12px">Ruta de aprendizaje</h2>
      <div class="grid3">${units.map((u, i) => `<article class="pn unitcard rv ${u.c}" data-u="${u.u}" data-act="nav" data-id="${u.go}"><span class="big">${u.n}</span><h3><span class="ico">${u.ic}</span>Unidad ${u.n}</h3><p><b>${u.t}</b></p><p class="sub">${u.d}</p><div class="mini-prog"><i></i></div><small class="cnt sub"></small><button class="btn sm" data-act="prof" data-u="${u.u}" style="margin-top:8px">🔎 Profundización U${u.n}</button></article>`).join('')}</div>
      <div class="pn rv" style="margin-top:22px"><h3><span class="ico">🗺️</span>Mapa de páginas</h3><div class="grid3" style="gap:10px">${PAGES.filter(x => x.id !== 'inicio').map(x => `<button class="btn" style="justify-content:flex-start" data-act="nav" data-id="${x.id}"><span>${x.ic}</span>${x.t}</button>`).join('')}</div></div>`;
      // gráfico animado de portada
      const f = [2, 4, 7, 11, 15, 17, 14, 10, 6, 3], labs = ['50', '55', '60', '65', '70', '75', '80', '85', '90', '95'];
      const W = 420, H = 200, mL = 48, mR = 14, mT = 18, mB = 44, ax = niceAxis(0, Math.max(...f)), yy = lin(ax.lo, ax.hi, H - mB, mT), bw = (W - mL - mR) / f.length;
      const pts = f.map((v, i) => [mL + i * bw + bw / 2, yy(v)]);
      const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
      $('#cover-chart', p).innerHTML = svgBars(labs, f, { w: W, h: H, colors: f.map((_, i) => ['#a8d08d', '#7bbf62', '#ff6a4d', '#f5b83d', '#3f7be8'][i % 5]), vals: false })
        .replace('</svg>', `<path class="drw" style="--len:900;--d:.9s" d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      $$('[data-cnt]', p).forEach(el => countUp(el, +el.dataset.cnt, 1100));
      refreshProgress();
    }
  }]
});

'use strict';
/* =====================================================================
   U1 · P1 · CONCEPTOS BÁSICOS
   ===================================================================== */
PAGES.push({
  id: 'u1-intro', u: 'u1', ic: '🧭', t: 'Conceptos básicos', kick: 'Unidad 1 · Presentación', title: 'Qué es la estadística y cómo se piensa con datos',
  lead: 'Población, muestra, variables y el ciclo de una investigación estadística. Juega con las simulaciones: aquí no se memoriza, se experimenta.',
  chips: ['estadistica', 'poblacion', 'variable', 'investigacion'],
  tabs: [
    { id: 'est', t: '1 · Descriptiva vs inferencial', render(p) {
      const R = rng(7), idx = shuf([...Array(64).keys()], R), likes = new Set(idx.slice(0, 26)); // 26 de 64 ≈ 40.6 %
      let mode = 'desc', hist = [];
      const draw = (sel = new Set()) => {
        let g = '';
        for (let i = 0; i < 64; i++) {
          const x = 24 + (i % 8) * 46, y = 24 + Math.floor(i / 8) * 40, l = likes.has(i), s = sel.has(i);
          g += `<g class="pt" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${s ? 17 : 14}" fill="${mode === 'desc' || s ? (l ? COL.coral : COL.sky) : '#d9d3c2'}" stroke="${COL.ink}" stroke-width="${s ? 3 : 1.5}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14">${mode === 'desc' || s ? (l ? '📖' : '🎬') : ''}</text></g>`;
        }
        return `<svg class="ch" viewBox="0 0 392 330" style="max-width:420px">${g}</svg>`;
      };
      const info = (sel = null) => {
        const N = 64, k = likes.size;
        if (mode === 'desc') return `<div class="grid2">${kpi('Grupo X completo', N + ' alumnos', 's')}${kpi('Les gusta leer', k + ' de ' + N + ' = ' + pct(k / N, 1), 'g')}</div>${note('<b>Descriptiva:</b> medimos a <i>todo</i> el grupo y describimos lo que pasó. Cualquier afirmación se refiere sólo a este grupo.', 'tip')}`;
        if (!sel) return note('Sólo puedes preguntarle a una <b>muestra</b>. Pulsa «Tomar muestra» y estima cuántos a todos los CCHeros les gusta leer.', 'tip');
        const ph = [...sel].filter(i => likes.has(i)).length / sel.size;
        return `<div class="grid2">${kpi('Muestra', 'n = ' + sel.size, 's')}${kpi('Estimación p̂', pct(ph, 1), 'a')}</div><div class="sub" style="margin-top:6px">Valor real en el grupo: <b>${pct(likes.size / 64, 1)}</b> (normalmente la muestra no lo conoce). Muestras anteriores: ${hist.map(h => pct(h, 0)).join(' · ')}</div>${note('<b>Inferencial:</b> con la muestra se <i>generaliza</i> a la población. Cada muestra da una estimación distinta; por eso se necesita la probabilidad para saber qué tan confiable es.', 'tip')}`;
      };
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">👥</span>El grupo X: 64 alumnos</h3>
        <div class="row">${seg('mode', [['desc', '📋 Descriptiva'], ['inf', '🔮 Inferencial']], 'desc')}<button class="btn go hide" id="btn-s">🎯 Tomar muestra (n = 12)</button></div>
        <div id="pop" style="margin-top:10px">${draw()}</div><div class="legend"><span><i style="background:${COL.coral}"></i>📖 le gusta leer</span><span><i style="background:${COL.sky}"></i>🎬 prefiere películas</span></div></div>
        <div class="pn sage rv"><h3><span class="ico">📈</span>Resultado</h3><div id="info">${info()}</div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🏺</span>Un poco de historia</h3><div class="tl">
        <div class="ev" style="--d:.1s"><b>3050 a. C.</b>Los faraones recopilan información sobre población y riqueza para preparar la construcción de las pirámides.</div>
        <div class="ev" style="--d:.3s"><b>Siglos XV–XVII</b>Da Vinci, Copérnico, Galileo, Neper, Harvey, Bacon y Descartes aportan técnicas al método científico.</div>
        <div class="ev" style="--d:.5s"><b>Estados nacionales</b>Ya existe un método de análisis de datos económicos; crece el comercio internacional.</div></div></div>`;
      SEGH.mode = v => { mode = v; hist = []; $('#btn-s', p).classList.toggle('hide', v === 'desc'); $('#pop', p).innerHTML = draw(); $('#info', p).innerHTML = info(); math(p); };
      $('#btn-s', p).onclick = () => { const sel = new Set(shuf([...Array(64).keys()]).slice(0, 12)); const ph = [...sel].filter(i => likes.has(i)).length / 12; hist.push(ph); if (hist.length > 6) hist.shift(); $('#pop', p).innerHTML = draw(sel); $('#info', p).innerHTML = info(sel); };
    } },
    { id: 'var', t: '2 · Variables', render(p) {
      const QZ = [['Signo zodiacal', 'nom'], ['Colonia donde vives', 'nom'], ['Tipo de sangre', 'nom'], ['Color de ojos', 'nom'], ['Día de la semana', 'ord'], ['Mes del año', 'ord'], ['Estación del año', 'ord'], ['Nivel de satisfacción (bajo, medio, alto)', 'ord'], ['Edad en años cumplidos', 'dis'], ['Aciertos en un examen', 'dis'], ['Materias reprobadas', 'dis'], ['Número de hermanos', 'dis'], ['Peso', 'con'], ['Estatura', 'con'], ['Tiempo para llegar a CCH', 'con'], ['Temperatura corporal', 'con']];
      const NM = { nom: 'Cualitativa nominal', ord: 'Cualitativa ordinal', dis: 'Cuantitativa discreta', con: 'Cuantitativa continua' };
      const WHY = { nom: 'Son categorías sin un orden natural.', ord: 'Son categorías que sí tienen un orden natural.', dis: 'Se obtiene contando: sólo toma valores enteros.', con: 'Se obtiene midiendo: puede tomar cualquier valor real en un intervalo.' };
      const tree = `<svg class="ch" viewBox="0 0 700 250" style="max-width:760px"><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4"><circle cx="4" cy="4" r="3" fill="${COL.ink}"/></marker></defs>
        ${[['M350 52 L175 100', 0], ['M350 52 L525 100', .1], ['M175 134 L100 180', .2], ['M175 134 L250 180', .3], ['M525 134 L450 180', .4], ['M525 134 L600 180', .5]].map(([d, t]) => `<path class="drw" style="--len:300;--d:${t + .2}s" d="${d}" stroke="${COL.ink}" stroke-width="2.5" fill="none" marker-end="url(#ar)"/>`).join('')}
        ${[[350, 26, 'Variable', COL.ink, '#fff'], [175, 118, 'Cualitativa', COL.sage, COL.ink], [525, 118, 'Cuantitativa', COL.sky, '#fff'], [100, 196, 'Nominal', COL.amber, COL.ink], [250, 196, 'Ordinal', COL.amber, COL.ink], [450, 196, 'Discreta', COL.coral, '#fff'], [600, 196, 'Continua', COL.coral, '#fff']].map(([x, y, t, f, c], i) => `<g class="pt" style="--i:${i * 2}"><rect x="${x - 62}" y="${y - 20}" width="124" height="${i ? 34 : 36}" rx="9" fill="${f}" stroke="${COL.ink}" stroke-width="2"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-weight="700" fill="${c}" style="fill:${c}" font-size="14">${t}</text></g>`).join('')}
        <text class="tk" x="100" y="238" text-anchor="middle">signo, sangre</text><text class="tk" x="250" y="238" text-anchor="middle">día, mes</text><text class="tk" x="450" y="238" text-anchor="middle">edad, aciertos</text><text class="tk" x="600" y="238" text-anchor="middle">peso, estatura</text></svg>`;
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🌳</span>Clasificación de las variables ${thBtn('variable', 'Ver teoría')}</h3>${tree}</div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🎮</span>Clasifica la variable</h3><div id="qz"></div></div>`;
      let order, i, score, locked;
      const start = () => { order = shuf(QZ).slice(0, 8); i = 0; score = 0; show(); };
      const show = () => {
        locked = false; const q = $('#qz', p);
        if (i >= order.length) { q.innerHTML = `<div class="big bounce" style="text-align:center">${score} / ${order.length}</div><p style="text-align:center">${score === order.length ? '¡Perfecto! 🎉' : score >= 6 ? '¡Muy bien!' : 'Repasa el árbol de arriba y vuelve a intentarlo.'}</p><div class="row" style="justify-content:center"><button class="btn go" data-act="qz-new">🔁 Otra ronda</button></div>`; return; }
        q.innerHTML = `<div class="pips" style="margin-bottom:10px">${order.map((_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join('')}</div><div class="big" style="font-size:1.8rem;margin:6px 0 12px">${order[i][0]}</div>
          <div class="quiz-opt">${Object.entries(NM).map(([k, n]) => `<button class="opt" data-act="qz-a" data-k="${k}">${n}</button>`).join('')}</div><div id="qz-f" class="sub" style="margin-top:10px;min-height:24px"></div>`;
      };
      ACT['qz-a'] = el => { if (locked) return; locked = true; const ok = el.dataset.k === order[i][1]; if (ok) score++; el.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opt', p).find(b => b.dataset.k === order[i][1]).classList.add('ok'); $('#qz-f', p).innerHTML = `${ok ? '✅ ¡Correcto!' : '❌ Es <b>' + NM[order[i][1]] + '</b>.'} ${WHY[order[i][1]]} <button class="btn sm pri" data-act="qz-n">Siguiente →</button>`; };
      ACT['qz-n'] = () => { i++; show(); }; ACT['qz-new'] = start; start();
    } },
    { id: 'mue', t: '3 · Población y muestra', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🏫</span>¿Qué tan bueno es tu muestreo? ${thBtn('poblacion', 'Teoría')}</h3>
        <p class="sub">Población: 100 alumnos. Los de la <b>izquierda</b> están en la biblioteca (80 % lee por gusto), los de la <b>derecha</b> en la cancha (20 %). En total lee el 50 %. ¿Cómo estimarías ese 50 % con una muestra?</p>
        <div class="row"><div class="f" style="min-width:230px">Tipo de muestra ${seg('mm', [['rand', '🎲 Aleatoria'], ['bias', '📚 Sólo en la biblioteca']], 'rand')}</div>
        <label class="f" style="min-width:170px"><span>Tamaño n = <b id="nn">20</b></span><input id="n" type="range" min="5" max="50" value="20"></label></div>
        <div class="row" style="margin:10px 0"><button class="btn go" id="b1">🎯 Una muestra</button><button class="btn" id="b30">⚡ 30 muestras</button></div><div id="mp"></div></div>
        <div class="pn sky rv"><h3><span class="ico">📊</span>Resultado</h3><div id="mr"><p class="sub">Toma una muestra para ver tu estimación.</p></div></div></div>`;
      let mm = 'rand'; const pop = Array.from({ length: 100 }, (_, i) => ({ i, left: i % 10 < 5, read: false }));
      const R = rng(11); shuf(pop.filter(x => x.left), R).slice(0, 40).forEach(x => x.read = true); shuf(pop.filter(x => !x.left), R).slice(0, 10).forEach(x => x.read = true);
      const drawPop = sel => `<svg class="ch" viewBox="0 0 400 400" style="max-width:400px">${pop.map(x => { const cx = 20 + (x.i % 10) * 40, cy = 20 + Math.floor(x.i / 10) * 40, s = sel && sel.has(x.i); return `<circle cx="${cx}" cy="${cy}" r="${s ? 16 : 12}" fill="${x.read ? COL.coral : COL.sky}" fill-opacity="${!sel || s ? 1 : .25}" stroke="${COL.ink}" stroke-width="${s ? 3 : 1}"/>`; }).join('')}<line x1="200" y1="0" x2="200" y2="400" stroke="${COL.ink}" stroke-dasharray="6 5" stroke-width="2"/><text x="100" y="396" text-anchor="middle" class="lbl">Biblioteca</text><text x="300" y="396" text-anchor="middle" class="lbl">Cancha</text></svg>`;
      const sample = n => (mm === 'rand' ? shuf(pop) : shuf(pop.filter(x => x.left))).slice(0, n);
      const n = () => +$('#n', p).value;
      $('#mp', p).innerHTML = drawPop();
      $('#n', p).oninput = e => $('#nn', p).textContent = e.target.value;
      SEGH.mm = v => { mm = v; $('#mp', p).innerHTML = drawPop(); };
      $('#b1', p).onclick = () => { const s = sample(n()), ph = s.filter(x => x.read).length / s.length; $('#mp', p).innerHTML = drawPop(new Set(s.map(x => x.i))); $('#mr', p).innerHTML = `${kpi('Tu estimación', pct(ph, 0), 'a')}<div style="height:8px"></div>${kpi('Valor real', '50 %', 'g')}<p>${Math.abs(ph - .5) <= .12 ? '✅ Cerca del valor real.' : '⚠️ Lejos del valor real.'} ${mm === 'bias' ? 'Esta muestra <b>no es representativa</b>: deja fuera a la cancha.' : ''}</p>`; };
      $('#b30', p).onclick = () => { const res = []; for (let k = 0; k < 30; k++) { const s = sample(n()); res.push(Math.round(s.filter(x => x.read).length / s.length * 10) * 10); } const lab = Array.from({ length: 11 }, (_, k) => k * 10), cnt = lab.map(v => res.filter(r => r === v).length), mean_ = mean(res);
        $('#mr', p).innerHTML = `<b>30 estimaciones (redondeadas a 10 %)</b>${svgBars(lab.map(v => v + '%'), cnt, { w: 380, h: 220, colors: lab.map(v => v === 50 ? COL.leaf : mm === 'bias' ? COL.coral : COL.sky), vals: false })}<p>Promedio de las estimaciones: <b>${fmt(mean_, 1)} %</b> (real: 50 %).</p>${mm === 'rand' ? '<p>Con muestra <b>aleatoria</b> las estimaciones se reparten alrededor del 50 %; si aumentas n, se agrupan más.</p>' : '<p>Con la muestra <b>sesgada</b> todas fallan en la misma dirección, sin importar qué tan grande sea n.</p>'}`; };
    } },
    { id: 'inv', t: '4 · Investigación y encuesta', render(p) {
      const STEPS = [['Problema', '🧩', 'Se refina y se plantea en términos estadísticos. <i>Ej.: ¿cómo ayudo a mi profe a que el grupo X pase la materia en primera inscripción?</i>'], ['Plan para recolectar datos', '🗺️', 'Qué variable investigar, qué datos darán información, cómo obtenerlos y cómo analizarlos.'], ['Recolección de datos', '📝', 'Encuestas, experimentos…; luego se organizan y depuran.'], ['Análisis de datos', '🧮', 'Exploratorio (descriptiva, genera hipótesis) o inferencial (conclusiones sobre la población).'], ['Conclusión', '🎯', 'Se interpretan los resultados en el contexto. Si es pertinente, el ciclo se repite.']];
      const cyc = `<svg class="ch" viewBox="0 0 320 320" style="max-width:340px"><circle cx="160" cy="160" r="110" fill="none" stroke="${COL.ink}" stroke-width="3" stroke-dasharray="8 8" class="drw" style="--len:900;stroke-dasharray:8 8;animation:none"/>${STEPS.map((s, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5, x = 160 + 110 * Math.cos(a), y = 160 + 110 * Math.sin(a); return `<g class="pt cyc" data-k="${k}" style="--i:${k * 3};cursor:pointer"><circle cx="${x}" cy="${y}" r="34" fill="${[COL.sage, COL.sky, COL.amber, COL.coral, COL.violet][k]}" stroke="${COL.ink}" stroke-width="2.5"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="26">${s[1]}</text><text x="${x}" y="${y + 52}" text-anchor="middle" class="lbl" font-size="11">${k + 1}. ${s[0].split(' ')[0]}</text></g>`; }).join('')}<text x="160" y="156" text-anchor="middle" class="lbl" font-size="14">Ciclo de</text><text x="160" y="174" text-anchor="middle" class="lbl" font-size="14">investigación</text></svg>`;
      const E = store.get('encuesta', []);
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🔄</span>Los pasos ${thBtn('investigacion', 'Teoría')}</h3><div class="row" style="align-items:flex-start">${cyc}<div id="cy-d" class="note" style="flex:1 1 220px"><b>1. ${STEPS[0][0]}</b><br>${STEPS[0][2]}</div></div><p class="sub">Toca cada círculo.</p></div>
        <div class="pn amber rv"><h3><span class="ico">🎯</span>Problema del grupo X</h3><p>En equipo, realiza una investigación estadística del grupo X de Estadística y Probabilidad I para ayudar a tu profesor a identificar la forma de trabajo que permita que sus estudiantes pasen la materia en su <b>primera inscripción</b>.</p><p class="sub">Usa el formulario de abajo (los datos se guardan en este navegador). Las variables sugeridas son las del cuadernillo.</p></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">📋</span>Formulario de encuesta</h3>
        <form id="fe"><div class="grid4"><label class="f">Género<select name="g"><option>Mujer</option><option>Hombre</option><option>Otro</option></select></label><label class="f">Edad (años)<input name="e" type="number" min="12" max="25" value="16"></label><label class="f">Tiempo para llegar (min)<input name="t" type="number" min="0" max="300" value="45"></label><label class="f">Dinero gastado al día ($)<input name="d" type="number" min="0" max="1000" value="80"></label><label class="f">Años en CCH<input name="a" type="number" min="0" max="6" value="1"></label><label class="f">Materias reprobadas<input name="r" type="number" min="0" max="20" value="0"></label></div>
        <div class="row" style="margin:12px 0">${[['au', '¿Eres autodidacta?'], ['di', '¿Te distraes fácilmente?'], ['ta', '¿Haces tareas?'], ['ne', '¿Te pones nervioso en los exámenes?'], ['re', '¿Tienes redes sociales?'], ['le', '¿Te gusta leer?'], ['pe', '¿Te gusta ver películas?']].map(([k, l]) => `<label class="sw"><input type="checkbox" name="${k}"> ${l}</label>`).join('')}</div>
        <div class="row"><button class="btn go" type="submit">➕ Registrar encuestado</button><button class="btn" type="button" id="ej">🎲 Cargar 15 de ejemplo</button><button class="btn" type="button" id="csv">⬇️ Descargar CSV</button><button class="btn co" type="button" id="cl">🗑️ Borrar encuestas</button></div></form></div>
        <div class="pn rv" id="enc-out" style="margin-top:18px"></div>`;
      $$('.cyc', p).forEach(g => g.onclick = () => { const s = STEPS[+g.dataset.k]; const d = $('#cy-d', p); d.innerHTML = `<b>${+g.dataset.k + 1}. ${s[0]}</b><br>${s[2]}`; d.classList.remove('pg'); void d.offsetWidth; d.classList.add('pg'); });
      const B = ['au', 'di', 'ta', 'ne', 're', 'le', 'pe'], BL = ['Autodidacta', 'Se distrae', 'Hace tareas', 'Nervioso/a', 'Redes sociales', 'Le gusta leer', 'Le gustan películas'];
      const sync = () => {
        store.set('encuesta', E); const o = $('#enc-out', p);
        if (!E.length) { o.innerHTML = '<h3><span class="ico">📊</span>Resultados</h3><p class="sub">Aún no hay encuestados. Registra uno o carga los de ejemplo.</p>'; return; }
        const q = [['Edad (años)', 'e'], ['Tiempo para llegar (min)', 't'], ['Dinero al día ($)', 'd'], ['Años en CCH', 'a'], ['Materias reprobadas', 'r']];
        const rows = q.map(([l, k]) => { const v = E.map(x => x[k]); const m = modesOf(v); return tr([l, fc(mean(v), 2), fc(median(v), 2), m.vals.length ? m.vals.join(', ') : '—', Math.min(...v), Math.max(...v)]); });
        o.innerHTML = `<h3><span class="ico">📊</span>Resultados de ${E.length} encuestado${E.length > 1 ? 's' : ''}</h3><div class="gside"><div>${tbl(['Variable cuantitativa', 'Media', 'Mediana', 'Moda', 'Mín', 'Máx'], rows)}<div class="sub" style="margin-top:8px">Género: ${['Mujer', 'Hombre', 'Otro'].map(g => `${g} ${E.filter(x => x.g === g).length}`).join(' · ')}</div></div>
          <div><b>% que respondió «sí»</b>${svgBars(BL, B.map(k => E.filter(x => x[k]).length / E.length * 100), { w: 480, h: 250, rot: true, fv: v => fc(v, 0) + '%', colors: BL.map((_, i) => PAL[i % 8]) })}</div></div>`;
      };
      $('#fe', p).onsubmit = ev => { ev.preventDefault(); const f = new FormData(ev.target), r = { g: f.get('g') }; ['e', 't', 'd', 'a', 'r'].forEach(k => r[k] = +f.get(k)); B.forEach(k => r[k] = f.get(k) === 'on'); E.push(r); sync(); toast('Registrado ✔'); };
      $('#ej', p).onclick = () => { const R2 = rng(Date.now() % 1000); for (let k = 0; k < 15; k++) E.push({ g: ['Mujer', 'Hombre', 'Otro'][Math.floor(R2() * 2.1)], e: 15 + Math.floor(R2() * 4), t: Math.round(10 + R2() * R2() * 140), d: Math.round((20 + R2() * 130) / 5) * 5, a: 1 + Math.floor(R2() * 3), r: Math.floor(R2() * R2() * 6), au: R2() < .4, di: R2() < .65, ta: R2() < .7, ne: R2() < .55, re: R2() < .95, le: R2() < .35, pe: R2() < .8 }); sync(); };
      $('#cl', p).onclick = () => { E.length = 0; sync(); };
      $('#csv', p).onclick = () => { const h = 'genero,edad,tiempo_min,dinero,anios_cch,reprobadas,' + B.join(','); const c = [h, ...E.map(x => [x.g, x.e, x.t, x.d, x.a, x.r, ...B.map(k => x[k] ? 1 : 0)].join(','))].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([c], { type: 'text/csv' })); a.download = 'encuesta_grupoX.csv'; a.click(); };
      sync();
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · P2 · TABLAS DE FRECUENCIA
   ===================================================================== */
function clsLabel(D, i) {
  const c = D.lims[i], a = fc(c.lo, 2), b = fc(c.hi, 2);
  if (D.conv === 'incl') return `${a} – ${b}`;
  if (D.conv === 'semiD') return i === 0 ? `[${a}, ${b}]` : `(${a}, ${b}]`;
  return i === D.k - 1 ? `[${a}, ${b}]` : `[${a}, ${b})`;
}
function freqTable(D, o = {}) {
  const rows = D.lims.map((c, i) => tr([clsLabel(D, i), fc(D.xm[i], 2), D.f[i], fmt(D.fr[i], 2) + '%', D.Fa[i], fmt(D.Fra[i], 2) + '%']));
  rows.push(tr(['Total', '', D.total, fmt(sum(D.fr), 2) + '%', '', ''], 'tot'));
  return tbl(['Clase', 'Marca $x_m$', 'f', 'fr', 'F', 'Fr'], rows);
}
PAGES.push({
  id: 'u1-frec', u: 'u1', ic: '🗂️', t: 'Tablas de frecuencia', kick: 'Unidad 1 · Organizar', title: 'Del montón de datos a una tabla que se entiende',
  lead: 'Elige una variable del grupo X, cambia el número de intervalos y observa cómo se reacomoda la tabla. Después practica llenándola tú.',
  chips: ['frecuencias', 'intervalos', 'sturges'],
  tabs: [
    { id: 'lab', t: '1 · Laboratorio', render(p) {
      const dc = distControls('fq', draw);
      p.innerHTML = `${DATOS_X}<div class="pn rv"><h3><span class="ico">🧪</span>Construye la distribución ${thBtn('frecuencias', 'Frecuencias')}</h3>${dc.html}<div id="fq-kp" style="margin-top:12px"></div></div>
        <div class="gside" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">📋</span>Tabla</h3><div id="fq-t"></div></div><div class="pn sky rv"><h3><span class="ico">📊</span>Histograma</h3><div id="fq-g"></div><div class="sub">Pasa el cursor sobre las barras.</div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🔢</span>Datos ordenados</h3><div class="datachips" id="fq-d"></div><div id="fq-w" style="margin-top:10px"></div></div>`;
      dc.wire(p);
      function draw() {
        const gd = getData(), D = currentDist(), v = VARS.find(z => z.k === S.dist.v);
        $('#fq-kp', p).innerHTML = `<div class="grid4">${kpi('n (datos)', D.n, 's')}${kpi('Mínimo – máximo', fc(D.min, 2) + ' – ' + fc(D.max, 2), 'g')}${kpi('Rango', fc(D.range, 2), 'a')}${kpi('Amplitud $c$', fc(D.w, 2), 'c')}</div>
          <div class="sub" style="margin-top:6px">${v ? v.t + ' · ' + v.u : 'Datos propios'} · Sturges sugiere $k\\approx ${fc(sturges(D.n).k, 1)}$ intervalos · $\\text{rango}/k = ${fc(D.range / D.k, 3)}$ ${D.conv === 'semiD' ? '· Convención del cuaderno: (a, b]' : ''}</div>${gd.ok ? '' : note('Escribe al menos 5 datos; mientras tanto se usa «Calificaciones».', 'warn')}`;
        $('#fq-t', p).innerHTML = freqTable(D);
        $('#fq-g', p).innerHTML = svgHist(D, { w: 520, h: 300 });
        $('#fq-d', p).innerHTML = D.s.map(x => `<span>${fc(x, 2)}</span>`).join('');
        $('#fq-w', p).innerHTML = S.dist.v === 'peso' ? note('⚠️ <b>Dato a verificar:</b> uno de los 54 —el que en la lista original va entre 63 y 65 (posición 38 de 47)— rompe el orden: si fuera 64, la media pasaría de 57.74 a 57.96. Los cálculos siguen usando el 54 original.', 'warn') : S.dist.v === 'ingreso' ? note('⚠️ <b>Dato a verificar:</b> el 509 (posición 27 de 33, entre dos 500) rompe el orden de la lista original. Los cálculos siguen usando el 509 original.', 'warn') : '';
        math(p);
      }
      draw();
    } },
    { id: 'stu', t: '2 · Sturges y clases', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧮</span>¿Cuántos intervalos? ${thBtn('sturges', 'Sturges')}</h3>
        <label class="f">Número de datos $n$ = <b id="st-nv">48</b><input id="st-n" type="range" min="10" max="300" value="48"></label><div id="st-o" style="margin:10px 0"></div><div id="st-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧱</span>Constructor de intervalos ${thBtn('intervalos', 'Tipos')}</h3>
        <div class="grid3"><label class="f">Mínimo<input id="ci-a" type="number" value="50"></label><label class="f">Máximo<input id="ci-b" type="number" value="100"></label><label class="f">Intervalos $k$<input id="ci-k" type="number" value="8" min="2" max="20"></label></div>
        <div class="f" style="margin-top:8px">Límites ${seg('ci-c', [['semiD', '(a, b]'], ['semi', '[a, b)'], ['incl', 'enteros']], 'semiD')}</div><div id="ci-o"></div></div></div>`;
      let cv = 'semiD';
      const d1 = () => {
        const n = +$('#st-n', p).value; $('#st-nv', p).textContent = n; const s = sturges(n);
        $('#st-o', p).innerHTML = `<div class="grid2">${kpi('Sturges $1+3.32\\log n$', fc(s.k, 2) + ' → ' + Math.round(s.k), 'g')}${kpi('Raíz de $n$', fc(s.sqrt, 2) + ' → ' + Math.round(s.sqrt), 's')}</div>`;
        const xs = [], a = [], b = []; for (let q = 10; q <= 300; q += 10) { xs.push(q); a.push(sturges(q).k); b.push(Math.sqrt(q)); }
        $('#st-g', p).innerHTML = svgLine(xs, [{ n: 'Sturges', v: a, c: COL.leaf }, { n: '√n', v: b, c: COL.coral }], { w: 420, h: 220, dots: false, xt: 'n', maxTicks: 8, min: 0 }); math(p);
      };
      const d2 = () => {
        const a = +$('#ci-a', p).value, b = +$('#ci-b', p).value, k = Math.max(2, Math.min(20, +$('#ci-k', p).value || 2));
        if (!(b > a)) { $('#ci-o', p).innerHTML = note('El máximo debe ser mayor que el mínimo.', 'warn'); return; }
        const D = buildDist([a, b], { k, conv: cv });
        $('#ci-o', p).innerHTML = `<p style="margin:10px 0 0">Rango $= ${fc(b - a, 3)}$ · $\\dfrac{\\text{rango}}{k} = ${fc((b - a) / k, 4)}$ → amplitud usada <b>$c = ${fc(D.w, 3)}$</b> ${Math.abs(D.w - (b - a) / k) > 1e-9 ? '(redondeada hacia arriba)' : ''}</p><div class="clsrow">${D.lims.map((c, i) => `<span class="cl" style="--i:${i};background:${PAL[i % 8]}33;animation-delay:${i * 50}ms">${clsLabel(D, i)}</span>`).join('')}</div>`; math(p);
      };
      $('#st-n', p).oninput = d1; ['ci-a', 'ci-b', 'ci-k'].forEach(i => $('#' + i, p).oninput = d2); SEGH['ci-c'] = v => { cv = v; d2(); }; d1(); d2();
    } },
    { id: 'pra', t: '3 · Practica', render(p) {
      const g = EJ.goles, xs = [...new Set(g)].sort((a, b) => a - b), n = g.length;
      const rows1 = []; let acc = 0; xs.forEach(x => { const f = g.filter(v => v === x).length; acc += f; rows1.push([x, { a: f, d: 0 }, { a: f / n * 100, d: 2 }, { a: acc, d: 0 }]); });
      const D = buildDist(DATA.calif, { k: 8, conv: 'semiD' }), rows2 = D.lims.map((c, i) => [clsLabel(D, i), { a: D.xm[i], d: 2 }, { a: D.f[i], d: 0 }, { a: D.Fa[i], d: 0 }, { a: D.fr[i], d: 2 }]);
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">⚽</span>Datos sin agrupar · goles por partido</h3><p>Goles de un equipo en $n=${n}$ partidos: <span class="datachips" style="display:inline-flex;max-height:none">${g.map(v => `<span>${v}</span>`).join('')}</span></p>
        <p class="sub">Completa la frecuencia absoluta $f$, la relativa en porcentaje y la acumulada $F$.</p>${fillTable('ft1', ['Goles $x$', '$f$', '$fr$ (%)', '$F$'], rows1)}</div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">📝</span>Datos agrupados · calificaciones del grupo X ($n=60$, $k=8$)</h3><p class="sub">Amplitud $c=${fc(D.w, 2)}$; la primera clase incluye ambos límites y las demás son $(a,b]$. Escribe marca de clase, $f$, $F$ y $fr$ (%).</p>${fillTable('ft2', ['Clase', '$x_m$', '$f$', '$F$', '$fr$ (%)'], rows2, { hint: 'Tip: la marca de clase es el punto medio $\\frac{L_i+L_s}{2}$; la suma de $fr$ debe dar 100 %.' })}</div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · P3 · GRÁFICAS
   ===================================================================== */
/* superpone líneas verticales (media, mediana, moda) sobre un histograma de svgHist (mismos márgenes) */
function histMarks(svg, D, marks, o = {}) {
  const W = o.w || 640, H = o.h || 330, m = { l: 54, r: 18, t: 22, b: 56 }, lo = D.lims[0].rlo, hi = D.lims[D.k - 1].rhi, x = lin(lo, hi, m.l, W - m.r);
  const g = marks.map((k, i) => { const yy = 4 + (i % 3) * 15; return `<g class="fadein" style="--d:${.6 + i * .2}s"><line x1="${x(k.v)}" x2="${x(k.v)}" y1="${yy + 13}" y2="${H - m.b}" stroke="${k.c}" stroke-width="3" stroke-dasharray="${k.dash ? '6 4' : '0'}"/><rect x="${x(k.v) - 36}" y="${yy}" width="72" height="14" rx="5" fill="${k.c}"/><text x="${x(k.v)}" y="${yy + 11}" text-anchor="middle" font-size="10.5" font-weight="700" style="fill:#fff">${k.l} ${fc(k.v, 1)}</text></g>`; }).join('');
  return svg.replace('</svg>', g + '</svg>');
}
function stemLeaf(arr, unit = 10) {
  const s = sortN(arr), m = new Map(); s.forEach(v => { const st = Math.floor(v / unit), lf = Math.round(v - st * unit); (m.get(st) || m.set(st, []).get(st)).push(lf); });
  const lo = Math.min(...m.keys()), hi = Math.max(...m.keys()); let h = '';
  for (let st = lo; st <= hi; st++) h += `<div class="sl" style="animation-delay:${(st - lo) * 60}ms"><b>${st}</b><i></i><span>${(m.get(st) || []).join(' ')}</span></div>`;
  return `<div class="stem">${h}</div>`;
}
PAGES.push({
  id: 'u1-graf', u: 'u1', ic: '📊', t: 'Gráficas', kick: 'Unidad 1 · Visualizar', title: 'Elegir la gráfica correcta y leerla bien',
  lead: 'Cada tipo de variable pide su propia gráfica. Cambia los datos y mira cómo respiran las barras, el polígono y la ojiva.',
  chips: ['graficas', 'histograma'],
  tabs: [
    { id: 'cual', t: '1 · ¿Qué gráfica uso?', render(p) {
      const OPT = [['cual', '🎨 Cualitativa'], ['dis', '🔢 Discreta'], ['con', '📏 Continua'], ['tmp', '📈 En el tiempo']];
      const col = DATA.color, cats = [...new Set(col)], cnt = cats.map(c => col.filter(x => x === c).length);
      const show = k => {
        const R = {
          cual: ['Barras o pastel', `Para <b>color favorito</b> (nominal): barras separadas (se comparan alturas) o sectores (se ve la parte del todo). Las barras <b>no se tocan</b> porque las categorías son independientes.`, svgBars(cats, cnt, { w: 440, h: 250 })],
          dis: ['Diagrama de puntos o barras', `Para <b>evaluaciones extraordinarias</b> (discreta): cada dato es un punto sobre su valor; el dato extremo (15) se nota enseguida.`, svgDots([36, 7, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1].slice(0, 3).concat([1]), ['0', '1', '2', '15'], { w: 440, h: 250 })],
          con: ['Histograma, polígono y ojiva', `Para <b>calificaciones</b> o <b>estatura</b>: las barras <b>se tocan</b> porque el eje es un continuo. La altura es proporcional a la frecuencia (si las clases son de igual ancho).`, svgHist(buildDist(DATA.calif, { k: 8, conv: 'semiD' }), { w: 440, h: 250, poly: true })],
          tmp: ['Gráfica de líneas', `Para <b>algo que cambia con el tiempo</b>, como el tipo de cambio diario o las citas por mes: la línea une los puntos en orden y muestra la tendencia.`, svgLine(['L', 'M', 'X', 'J', 'V', 'S', 'D'], [{ n: 'Citas', v: [12, 15, 14, 18, 22, 9, 4], c: COL.coral }], { w: 440, h: 250 })]
        }[k];
        $('#qc-o', p).innerHTML = `<div class="gside"><div><h4 class="big" style="font-size:1.6rem;margin:0 0 6px">${R[0]}</h4><p>${R[1]}</p>${thBtn('graficas', 'Ver guía completa')}</div><div>${R[2]}</div></div>`;
      };
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🧭</span>Elige el tipo de variable</h3>${seg('qc', OPT, 'cual')}<div id="qc-o" style="margin-top:14px"></div></div>
        <div class="pn amber rv" style="margin-top:18px"><h3><span class="ico">🎯</span>Reto rápido</h3><div id="rt"></div></div>`;
      SEGH.qc = show; show('cual');
      const CASES = [['Marca de teléfono favorita de tu grupo', 'cual'], ['Número de hermanos', 'dis'], ['Tiempo en minutos que tardas en llegar', 'con'], ['Temperatura cada hora durante un día', 'tmp'], ['Tipo de sangre', 'cual'], ['Aciertos en un examen de 20 reactivos', 'dis'], ['Peso de cachorros', 'con'], ['Tipo de cambio por día', 'tmp']];
      let q = 0, sc = 0, lock = false; const order = shuf(CASES);
      const nx = () => { lock = false; if (q >= order.length) { $('#rt', p).innerHTML = `<div class="big bounce">${sc}/${order.length}</div><button class="btn go" data-act="rt-r">🔁 Repetir</button>`; return; } $('#rt', p).innerHTML = `<p style="font-weight:700;font-size:1.1rem">${order[q][0]}</p><div class="quiz-opt">${OPT.map(o => `<button class="opt" data-act="rt-a" data-k="${o[0]}">${o[1]}</button>`).join('')}</div>`; };
      ACT['rt-a'] = el => { if (lock) return; lock = true; const ok = el.dataset.k === order[q][1]; if (ok) sc++; el.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opt', p).find(b => b.dataset.k === order[q][1]).classList.add('ok'); setTimeout(() => { q++; nx(); }, 900); };
      ACT['rt-r'] = () => { q = 0; sc = 0; nx(); }; nx();
    } },
    { id: 'hist', t: '2 · Histograma, polígono, ojiva', render(p) {
      const dc = distControls('gh', draw);
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">📊</span>Gráficas de una distribución ${thBtn('histograma', 'Teoría')}</h3>${dc.html}
        <div class="f" style="margin-top:10px">Gráfica ${seg('gm', [['f', 'Histograma $f$'], ['fr', 'Histograma %'], ['pol', 'Polígono'], ['Fa', 'Ojiva $F$'], ['Fra', 'Ojiva %']], 'f')}</div></div>
        <div class="gside" style="margin-top:18px"><div class="pn sky rv"><div id="gh-g"></div></div><div class="pn rv" id="gh-r"></div></div>`;
      dc.wire(p); let gm = 'f'; SEGH.gm = v => { gm = v; draw(); };
      function draw() {
        const D = currentDist(), isO = gm === 'Fa' || gm === 'Fra';
        $('#gh-g', p).innerHTML = svgHist(D, { w: 640, h: 340, mode: gm === 'pol' ? 'f' : gm, poly: gm === 'pol', xt: getData().u || 'Intervalos' });
        const mx = D.f.indexOf(Math.max(...D.f));
        $('#gh-r', p).innerHTML = `<h3><span class="ico">🔍</span>Cómo leerla</h3>` + (isO ?
          `<p>La <b>ojiva</b> acumula: cada punto es «cuántos datos hay <i>hasta</i> ese límite superior». Mueve la regla:</p><label class="f"><span>Valor $x$ = <b id="og-v">${fc(D.lims[Math.floor(D.k / 2)].rhi, 1)}</b></span><input id="og-x" type="range" min="${D.lims[0].rlo}" max="${D.lims[D.k - 1].rhi}" step="${D.w / 20}" value="${D.lims[Math.floor(D.k / 2)].rhi}"></label><div id="og-o"></div>` :
          `<p>${gm === 'pol' ? 'El <b>polígono</b> une las marcas de clase (puntos medios) y se cierra en el eje con una clase vacía a cada lado.' : `En el <b>histograma</b> la altura de cada barra es la ${gm === 'fr' ? 'frecuencia relativa' : 'frecuencia'} de su intervalo.`}</p>${kpi('Clase más alta', clsLabel(D, mx) + ' · ' + D.f[mx] + ' datos', 'a')}<p class="sub" style="margin-top:8px">Esa clase es la <b>clase modal</b>. Cámbiale $k$ y observa si sigue siendo la misma.</p>`);
        if (isO) {
          const f = () => { const x = +$('#og-x', p).value, c = D.lims, xs = [c[0].rlo, ...c.map(z => z.rhi)], Y = [0, ...D.Fa]; let y = 0; for (let i = 1; i < xs.length; i++) if (x <= xs[i] + 1e-9) { y = Y[i - 1] + (x - xs[i - 1]) / (xs[i] - xs[i - 1]) * (Y[i] - Y[i - 1]); break; } if (x > xs[xs.length - 1]) y = D.n;
            $('#og-v', p).textContent = fc(x, 2); $('#og-o', p).innerHTML = `<div class="grid2">${kpi('Datos ≤ x', fc(y, 1), 'g')}${kpi('Porcentaje', fc(y / D.n * 100, 1) + '%', 'a')}</div><div class="balance"><i style="width:${y / D.n * 100}%;background:${COL.leaf}"></i></div>`; };
          $('#og-x', p).oninput = f; f();
        }
        math(p);
      }
      draw();
    } },
    { id: 'cl', t: '3 · Cualitativas', render(p) {
      const col = DATA.color, cats = [...new Set(col)], cnt = cats.map(c => col.filter(x => x === c).length), n = col.length, cc = { Azul: '#3f7be8', Blanco: '#e9e4d3', 'Café': '#8d6e63', Negro: '#26302c', Rosa: '#e85d9a' };
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎨</span>Color favorito del grupo X ($n=${n}$)</h3><div class="f">Gráfica ${seg('cq', [['b', '📊 Barras'], ['p', '🥧 Pastel']], 'b')}</div><div id="cq-g" style="margin-top:8px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📐</span>Tabla y ángulos</h3>${tbl(['Color', 'f', 'fr', 'Ángulo'], cats.map((c, i) => tr([c, cnt[i], pct(cnt[i] / n, 1), fc(cnt[i] / n * 360, 1) + '°'])).concat(tr(['Total', n, '100%', '360°'], 'tot')))}
        <p class="sub" style="margin-top:8px">Ángulo del sector $=\\dfrac{f}{n}\\cdot 360^\\circ$. El color <b>moda</b> es el de mayor frecuencia (negro).</p></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🧩</span>Nota</h3><p>En una variable cualitativa <b>no existe media ni mediana</b>; sólo la <b>moda</b>. Por eso la tabla y la gráfica son el resumen principal.</p></div>`;
      const dr = v => $('#cq-g', p).innerHTML = v === 'b' ? svgBars(cats, cnt, { w: 480, h: 280, colors: cats.map(c => cc[c]) }) : svgPie(cats, cnt, { colors: cats.map(c => cc[c]), w: 300, h: 260 });
      SEGH.cq = dr; dr('b');
    } },
    { id: 'dis', t: '4 · Puntos y tallos', render(p) {
      const VV = ['calif', 'palabras', 'estatura', 'peso', 'tiempo', 'dinero', 'nint', 'evaext', 'novios'];
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🔵</span>Diagrama de puntos y tallos y hojas</h3><label class="f" style="max-width:320px">Variable<select id="dv">${VV.map(k => { const v = VARS.find(z => z.k === k); return `<option value="${k}">${v.ic} ${v.n}</option>`; }).join('')}</select></label>
        <div class="gside" style="margin-top:12px"><div><b>Diagrama de puntos</b><div id="dv-p"></div></div><div><b>Tallos y hojas</b><div id="dv-s"></div></div></div></div>`;
      const dr = () => {
        const k = $('#dv', p).value, a = DATA[k], v = VARS.find(z => z.k === k), s = sortN(a), uniq = [...new Set(s)];
        const small = uniq.length <= 16;
        $('#dv-p', p).innerHTML = small ? svgDots(uniq.map(u => s.filter(x => x === u).length), uniq.map(u => String(u)), { w: Math.max(420, uniq.length * 40), h: 300, xt: v.u }) : `<p class="sub">Con ${uniq.length} valores distintos conviene agrupar: usa el histograma.</p>${svgHist(buildDist(a, { k: 8, conv: 'semiD' }), { w: 440, h: 260 })}`;
        const unit = Math.max(...a) >= 1000 ? 100 : Math.max(...a) >= 100 ? 10 : 10;
        $('#dv-s', p).innerHTML = small && Math.max(...a) < 20 ? `<p class="sub">Con valores tan pequeños el tallo y hojas no aporta; el diagrama de puntos ya lo muestra.</p>` : stemLeaf(a.map(Math.round), unit) + `<div class="sub">Tallo = decenas, hoja = unidad. Ej.: <code>7 | 4</code> significa ${'74'}.</div>`;
      };
      $('#dv', p).onchange = dr; dr();
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · P4 · TENDENCIA CENTRAL
   ===================================================================== */
/* recta numérica con puntos apilados y marcadores */
function svgNum(arr, o = {}) {
  const W = o.w || 620, H = o.h || 190, m = { l: 24, r: 24, b: 44 }, s = sortN(arr), lo = Math.min(...s), hi = Math.max(...s), ax = niceAxis(lo, hi, 8), x = lin(ax.lo, ax.hi, m.l, W - m.r), base = H - m.b;
  let g = `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${base}" y2="${base}"/>` + ax.ticks.map(t => `<line class="ax" x1="${x(t)}" x2="${x(t)}" y1="${base}" y2="${base + 5}"/><text class="tk" x="${x(t)}" y="${base + 18}" text-anchor="middle">${fc(t, 2)}</text>`).join('');
  const cnt = {}; s.forEach((v, i) => { const k = v; cnt[k] = (cnt[k] || 0) + 1; g += `<circle class="drop" style="--i:${i}" cx="${x(v)}" cy="${base - 9 - (cnt[k] - 1) * 18}" r="8" fill="${COL.sky}" stroke="${COL.ink}" stroke-width="1.8"/>`; });
  (o.marks || []).forEach((k, i) => { g += `<g class="fadein" style="--d:${.5 + i * .15}s"><line x1="${x(k.v)}" x2="${x(k.v)}" y1="${16 + (i % 3) * 16}" y2="${base}" stroke="${k.c}" stroke-width="3" ${k.dash ? 'stroke-dasharray="6 4"' : ''}/><rect x="${x(k.v) - 34}" y="${2 + (i % 3) * 16}" width="68" height="15" rx="6" fill="${k.c}"/><text x="${x(k.v)}" y="${13 + (i % 3) * 16}" text-anchor="middle" font-size="10.5" font-weight="700" style="fill:#fff">${k.l} ${fc(k.v, 2)}</text></g>`; });
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* pasos de las medidas para una distribución agrupada */
function groupedSteps(D, G, which = ['mean', 'median', 'mode']) {
  const rows = D.lims.map((c, i) => [clsLabel(D, i), fc(D.xm[i], 2), D.f[i], fc(D.f[i] * D.xm[i], 2)]);
  let h = '';
  if (which.includes('mean')) h += `<div class="stp-b"><b>Media.</b> Se multiplica cada marca de clase por su frecuencia y se divide entre $n$:${tbl(['Clase', '$x_m$', '$f$', '$f\\cdot x_m$'], rows.map(r => tr(r)).concat(tr(['Total', '', D.n, fc(sum(D.f.map((v, i) => v * D.xm[i])), 2)], 'tot')))}
    $$\\bar x=\\frac{\\sum f\\,x_m}{n}=\\frac{${fc(sum(D.f.map((v, i) => v * D.xm[i])), 2)}}{${D.n}}=\\mathbf{${fc(G.mean, 2)}}$$</div>`;
  if (which.includes('median')) h += `<div class="stp-b"><b>Mediana.</b> $n/2=${fc(G.half, 2)}$. La primera frecuencia acumulada que lo alcanza es $F=${D.Fa[G.medIdx]}$, en la clase <b>${clsLabel(D, G.medIdx)}</b> ($L=${fc(G.medL, 2)}$, $f_m=${G.medF}$, $F_{ant}=${G.medFprev}$, $c=${fc(G.medC, 2)}$):
    $$Me=L+\\frac{n/2-F_{ant}}{f_m}\\,c=${fc(G.medL, 2)}+\\frac{${fc(G.half, 2)}-${G.medFprev}}{${G.medF}}(${fc(G.medC, 2)})=\\mathbf{${fc(G.median, 2)}}$$</div>`;
  if (which.includes('mode')) {
    const eq = D.c.every(v => Math.abs(v - D.c[0]) < 1e-9);
    h += `<div class="stp-b"><b>Moda.</b> ${eq ? 'Las clases tienen la misma amplitud, así que la clase modal es la de mayor $f$.' : 'Las amplitudes son <i>distintas</i>, por eso se compara la <b>altura</b> $h=f/c$ (densidad), no la frecuencia.'}
    ${G.modes.map(m => `<br>Clase modal <b>${clsLabel(D, m.i)}</b> ($h=${fc(G.h[m.i], 3)}$): $d_1=${fc(m.d1, 3)}$, $d_2=${fc(m.d2, 3)}$ $$Mo=L+\\frac{d_1}{d_1+d_2}\\,c=${fc(m.L, 2)}+\\frac{${fc(m.d1, 3)}}{${fc(m.d1 + m.d2, 3)}}(${fc(m.c, 2)})=\\mathbf{${fc(m.val, 2)}}$$`).join('')}
    ${G.modes.length > 1 ? '<span class="sub">Hay más de una clase con la misma altura máxima: la distribución es multimodal.</span>' : ''}</div>`;
  }
  return h;
}
function medidasBox(G) { return `<div class="grid3">${kpi('Media $\\bar x$', fc(G.mean, 2), 'g')}${kpi('Mediana $Me$', fc(G.median, 2), 'a')}${kpi('Moda $Mo$', G.modes.map(m => fc(m.val, 2)).join(' y '), 'c')}</div>`; }
const MK = G => [{ l: 'x̄', v: G.mean, c: COL.leaf }, { l: 'Me', v: G.median, c: COL.amber, dash: 1 }, ...G.modes.map(m => ({ l: 'Mo', v: m.val, c: COL.coral }))];

PAGES.push({
  id: 'u1-central', u: 'u1', ic: '🎯', t: 'Tendencia central', kick: 'Unidad 1 · Resumir', title: 'Media, mediana y moda: ¿dónde está el centro?',
  lead: 'Mueve un dato extremo y mira qué medida se deja arrastrar. Luego calcúlalas con datos agrupados, paso a paso.',
  chips: ['media'],
  tabs: [
    { id: 'sin', t: '1 · Datos sin agrupar', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎚️</span>Juega con un dato extremo ${thBtn('media', 'Teoría')}</h3>
        <label class="f">Datos base (separados por espacio)<input id="sd-d" type="text" value="4 5 5 6 7 8 8 8 9 10"></label>
        <label class="f" style="margin-top:10px"><span>Un dato más (¿qué pasa si es muy grande?): <b id="sd-xv">9</b></span><input id="sd-x" type="range" min="0" max="60" value="9"></label>
        <div id="sd-g" style="margin-top:8px"></div><div id="sd-k"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧠</span>Qué observar</h3><div id="sd-t"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">✍️</span>Calcula tú</h3><p class="sub">Con los datos <b>3, 5, 5, 6, 8, 9, 9, 9, 12</b> completa:</p>${fillTable('ft-c1', ['Media', 'Mediana', 'Moda'], [[{ a: 66 / 9, d: 2 }, { a: 8, d: 0 }, { a: 9, d: 0 }]], { hint: 'Ordena los datos antes de buscar la mediana (el dato central de $n=9$ es el quinto).' })}</div>`;
      const dr = () => {
        const base = $('#sd-d', p).value.split(/[\s,;]+/).map(Number).filter(v => !Number.isNaN(v) && String(v) !== ''), x = +$('#sd-x', p).value; $('#sd-xv', p).textContent = x;
        const a = [...(base.length ? base : [1]), x], mu = mean(a), me = median(a), mo = modesOf(a);
        $('#sd-g', p).innerHTML = svgNum(a, { marks: [{ l: 'x̄', v: mu, c: COL.leaf }, { l: 'Me', v: me, c: COL.amber, dash: 1 }, ...mo.vals.slice(0, 2).map(v => ({ l: 'Mo', v, c: COL.coral }))] });
        $('#sd-k', p).innerHTML = `<div class="grid3">${kpi('Media', fc(mu, 2), 'g')}${kpi('Mediana', fc(me, 2), 'a')}${kpi('Moda', mo.vals.length ? mo.vals.join(', ') : 'No hay', 'c')}</div>`;
        const d = Math.abs(mu - me);
        $('#sd-t', p).innerHTML = `<p>Con $n=${a.length}$ datos, la media y la mediana difieren en <b>${fc(d, 2)}</b>.</p><p>${d > 1.5 ? '⚠️ La <b>media</b> se fue hacia el valor extremo; la <b>mediana</b> casi no se movió. Con valores atípicos conviene la mediana.' : '✅ Sin valores extremos, media y mediana son parecidas.'}</p><p class="sub">Media: $\\bar x=\\frac{\\sum x}{n}=\\frac{${fc(sum(a), 2)}}{${a.length}}$ · Mediana: dato central del conjunto ordenado · Moda: el valor que más se repite${mo.vals.length ? ' (' + mo.f + ' veces)' : ' (ninguno se repite)'}.</p>`; math(p);
      };
      $('#sd-d', p).oninput = dr; $('#sd-x', p).oninput = dr; dr();
    } },
    { id: 'agr', t: '2 · Datos agrupados', render(p) {
      const dc = distControls('cg', draw, { noconv: false });
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🧪</span>Medidas con datos agrupados ${thBtn('media', 'Teoría')}</h3>${dc.html}</div>
        <div class="gside" style="margin-top:18px"><div class="pn sky rv"><div id="cg-g"></div><div id="cg-k" style="margin-top:8px"></div></div><div class="pn rv"><h3><span class="ico">📋</span>Tabla</h3><div id="cg-t"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🪜</span>Paso a paso</h3><p class="sub">Elige qué medida quieres ver desarrollada:</p><div class="row">${seg('cg-w', [['mean', 'Media'], ['median', 'Mediana'], ['mode', 'Moda']], 'mean')}</div><div id="cg-s" style="margin-top:10px"></div></div>`;
      dc.wire(p); let w = 'mean'; SEGH['cg-w'] = v => { w = v; draw(); };
      function draw() {
        const D = currentDist(), G = groupedStats(D);
        $('#cg-g', p).innerHTML = histMarks(svgHist(D, { w: 640, h: 330 }), D, MK(G)); $('#cg-k', p).innerHTML = medidasBox(G); $('#cg-t', p).innerHTML = freqTable(D);
        $('#cg-s', p).innerHTML = groupedSteps(D, G, [w]); math(p);
      }
      draw();
    } },
    { id: 'for', t: '3 · Forma de la distribución', render(p) {
      const P = { sim: ['Simétrica', EJ.simetrica.lims, EJ.simetrica.f], der: ['Sesgo a la derecha', EJ.simetrica.lims, [10, 16, 14, 10, 7, 5, 3, 2, 1]], izq: ['Sesgo a la izquierda', EJ.simetrica.lims, [1, 2, 3, 5, 7, 10, 14, 16, 10]] };
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🪞</span>Tres formas ${thBtn('media', 'Teoría')}</h3>${seg('fo', Object.entries(P).map(([k, v]) => [k, v[0]]), 'sim')}<div id="fo-g" style="margin-top:10px"></div></div><div class="pn amber rv"><h3><span class="ico">🔎</span>Qué pasa con las medidas</h3><div id="fo-t"></div></div></div>`;
      const dr = k => { const D = manualDist(P[k][1], P[k][2]), G = groupedStats(D);
        $('#fo-g', p).innerHTML = histMarks(svgHist(D, { w: 640, h: 330 }), D, MK(G));
        const rel = k === 'sim' ? '$\\bar x\\approx Me\\approx Mo$ (coinciden en el centro).' : k === 'der' ? '$Mo<Me<\\bar x$: la cola larga a la derecha <b>jala la media</b> hacia valores altos.' : '$\\bar x<Me<Mo$: la cola larga a la izquierda <b>jala la media</b> hacia valores bajos.';
        $('#fo-t', p).innerHTML = medidasBox(G) + `<p style="margin-top:10px">${rel}</p><p class="sub">Con la distribución simétrica del cuaderno se obtiene $\\bar x=50$, $Me=50$, $Mo=50$.</p>`; math(p); };
      SEGH.fo = dr; dr('sim');
    } },
    { id: 'cua', t: '4 · Ejemplos del cuaderno', render(p) {
      const K = { modaC1: 'Moda · clases iguales (60–75)', modaC2: 'Moda · clases desiguales (0–10)', modaC2b: 'Moda · variante (60–75)', ej10: 'Simétrica 0–100', ej11a: 'Ejemplo 11a', ej11b: 'Ejemplo 11b', ej12a: 'Ejemplo 12a', ej12b: 'Ejemplo 12b' };
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">📓</span>Distribuciones del cuadernillo</h3><label class="f" style="max-width:380px">Elige un ejemplo<select id="ec">${Object.entries(K).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <div id="ec-o" style="margin-top:12px"></div></div>`;
      const dr = () => { const k = $('#ec', p).value, e = EJ[k], D = manualDist(e.lims, e.f), G = groupedStats(D);
        $('#ec-o', p).innerHTML = `<div class="gside"><div>${tbl(['Clase', 'Marca', '$f$', 'F'], D.lims.map((c, i) => tr([`${fc(c.lo, 2)} – ${fc(c.hi, 2)}`, fc(D.xm[i], 2), D.f[i], D.Fa[i]])).concat(tr(['Total', '', D.n, ''], 'tot')))}${medidasBox(G)}</div><div class="pn sky" style="box-shadow:none">${histMarks(svgHist(D, { w: 560, h: 300 }), D, MK(G), { w: 560, h: 300 })}</div></div>
          ${revealBlock('ec-r', 'Ver paso a paso', groupedSteps(D, G))}`; math(p); };
      $('#ec', p).onchange = dr; dr();
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · P5 · DISPERSIÓN
   ===================================================================== */
function svgDev(a, o = {}) {
  const W = o.w || 560, H = o.h || 250, m = { l: 44, r: 12, t: 16, b: 30 }, mu = mean(a), ax = niceAxis(Math.min(...a, mu), Math.max(...a, mu), 5), y = lin(ax.lo, ax.hi, H - m.b, m.t), bw = (W - m.l - m.r) / a.length;
  let g = ax.ticks.map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${fc(t, 2)}</text>`).join('');
  a.forEach((v, i) => { const x = m.l + i * bw + bw * .2, w = bw * .6, top = Math.min(y(v), y(mu)), h = Math.abs(y(v) - y(mu));
    g += `<rect style="transform-box:fill-box;transform-origin:${v >= mu ? 'bottom' : 'top'};animation:growy .6s ${i * 40}ms both" x="${x}" y="${top}" width="${w}" height="${Math.max(h, 1)}" rx="3" fill="${v >= mu ? COL.sage : COL.coral}" stroke="${COL.ink}" stroke-width="1.3"><title>x=${fc(v, 2)} · desviación ${fc(v - mu, 2)}</title></rect><circle class="pt" style="--i:${i}" cx="${x + w / 2}" cy="${y(v)}" r="4" fill="${COL.ink}"/>`; });
  g += `<line class="fadein" x1="${m.l}" x2="${W - m.r}" y1="${y(mu)}" y2="${y(mu)}" stroke="${COL.violet}" stroke-width="2.5" stroke-dasharray="7 5"/><text class="lbl" x="${m.l + 6}" y="${y(mu) - 6}" text-anchor="start" stroke="#fff" stroke-width="4" paint-order="stroke" style="fill:${COL.violet}">x̄ = ${fc(mu, 2)}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* banda x̄ ± s sobre un histograma */
function histBand(svg, D, mu, s, o = {}) {
  const W = o.w || 640, H = o.h || 330, m = { l: 54, r: 18, t: 22, b: 56 }, lo = D.lims[0].rlo, hi = D.lims[D.k - 1].rhi, x = lin(lo, hi, m.l, W - m.r);
  const a = Math.max(lo, mu - s), b = Math.min(hi, mu + s);
  return svg.replace('</svg>', `<g class="fadein" style="--d:.7s"><rect x="${x(a)}" y="${m.t}" width="${x(b) - x(a)}" height="${H - m.b - m.t}" fill="${COL.violet}" opacity=".18"/><line x1="${x(mu)}" x2="${x(mu)}" y1="${m.t}" y2="${H - m.b}" stroke="${COL.violet}" stroke-width="3"/><text x="${x(mu)}" y="${m.t - 6}" text-anchor="middle" class="lbl" style="fill:${COL.violet}">x̄ ± s</text></g></svg>`);
}
PAGES.push({
  id: 'u1-disp', u: 'u1', ic: '↔️', t: 'Dispersión', kick: 'Unidad 1 · Variabilidad', title: 'Qué tan «regados» están los datos',
  lead: 'Dos grupos pueden tener el mismo promedio y comportarse muy distinto. Mide la variabilidad con rango, desviación media, varianza y desviación estándar.',
  chips: ['dispersion', 'binomio'],
  tabs: [
    { id: 'sin', t: '1 · Sin agrupar', render(p) {
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">📏</span>Desviaciones respecto de la media ${thBtn('dispersion', 'Teoría')}</h3>
        <div class="row"><label class="f" style="flex:1;min-width:240px">Datos<input id="dd" type="text" value="12 15 15 18 22 25 28 30"></label><div class="f">Divisor ${seg('dn', [['n', 'Población ($n$)'], ['n1', 'Muestra ($n-1$)']], 'n')}</div></div>
        <div class="gside" style="margin-top:10px"><div id="dd-g"></div><div id="dd-t"></div></div><div id="dd-k" style="margin-top:12px"></div></div>
        <div class="pn amber rv" style="margin-top:18px"><h3><span class="ico">🪜</span>Fórmulas con tus datos</h3><div id="dd-f"></div></div>`;
      let dv = 'n';
      const dr = () => {
        const a = $('#dd', p).value.split(/[\s,;]+/).map(Number).filter(v => !Number.isNaN(v) && v !== null).slice(0, 30); if (a.length < 2) return;
        const n = a.length, mu = mean(a), dev = a.map(v => v - mu), ss = sum(dev.map(d => d * d)), vP = ss / n, vS = ss / (n - 1), V = dv === 'n' ? vP : vS, dm = sum(dev.map(Math.abs)) / n, s = Math.sqrt(V);
        $('#dd-g', p).innerHTML = svgDev(a);
        $('#dd-t', p).innerHTML = tbl(['$x$', '$x-\\bar x$', '$\\lvert x-\\bar x\\rvert$', '$(x-\\bar x)^2$'], a.map((v, i) => tr([fc(v, 2), fc(dev[i], 2), fc(Math.abs(dev[i]), 2), fc(dev[i] * dev[i], 2)])).concat(tr(['Σ', fc(sum(dev), 2), fc(sum(dev.map(Math.abs)), 2), fc(ss, 2)], 'tot')));
        $('#dd-k', p).innerHTML = `<div class="grid4">${kpi('Rango', fc(Math.max(...a) - Math.min(...a), 2), 'g')}${kpi('Desv. media DM', fc(dm, 2), 'a')}${kpi('Varianza ' + (dv === 'n' ? '$\\sigma^2$' : '$s^2$'), fc(V, 2), 'c')}${kpi('Desv. estándar', fc(s, 2), 's')}</div>`;
        $('#dd-f', p).innerHTML = `<p>$\\bar x=${fc(mu, 2)}$ y $\\sum(x-\\bar x)=${fc(sum(dev), 2)}$ (siempre es 0).</p>
          <p>$DM=\\dfrac{\\sum|x-\\bar x|}{n}=\\dfrac{${fc(sum(dev.map(Math.abs)), 2)}}{${n}}=${fc(dm, 2)}$</p>
          <p>${dv === 'n' ? `$\\sigma^2=\\dfrac{\\sum(x-\\bar x)^2}{n}=\\dfrac{${fc(ss, 2)}}{${n}}=${fc(vP, 2)}$ y $\\sigma=\\sqrt{${fc(vP, 2)}}=${fc(Math.sqrt(vP), 2)}$` : `$s^2=\\dfrac{\\sum(x-\\bar x)^2}{n-1}=\\dfrac{${fc(ss, 2)}}{${n - 1}}=${fc(vS, 2)}$ y $s=\\sqrt{${fc(vS, 2)}}=${fc(Math.sqrt(vS), 2)}$`}</p>
          <p>Coeficiente de variación $CV=\\dfrac{s}{\\bar x}\\cdot100=${fc(s / mu * 100, 1)}\\%$</p>`; math(p);
      };
      $('#dd', p).oninput = dr; SEGH.dn = v => { dv = v; dr(); }; dr();
    } },
    { id: 'agr', t: '2 · Agrupados', render(p) {
      const dc = distControls('dg', draw);
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🧪</span>Dispersión con datos agrupados</h3>${dc.html}<div class="f" style="margin-top:8px">Divisor ${seg('dg-n', [['n', 'Población ($n$)'], ['n1', 'Muestra ($n-1$)']], 'n')}</div></div>
        <div class="gside" style="margin-top:18px"><div class="pn sky rv"><div id="dg-g"></div><div id="dg-k" style="margin-top:8px"></div></div><div class="pn rv"><h3><span class="ico">🧾</span>Cálculos</h3><div id="dg-t"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🪜</span>Fórmulas</h3><div id="dg-f"></div></div>`;
      dc.wire(p); let dv = 'n'; SEGH['dg-n'] = v => { dv = v; draw(); };
      function draw() {
        const D = currentDist(), G = groupedStats(D), V = dv === 'n' ? G.varP : G.varS, s = Math.sqrt(V);
        $('#dg-g', p).innerHTML = histBand(svgHist(D, { w: 640, h: 330 }), D, G.mean, s);
        $('#dg-k', p).innerHTML = `<div class="grid4">${kpi('Media', fc(G.mean, 2), 'g')}${kpi('DM', fc(G.dm, 2), 'a')}${kpi('Varianza', fc(V, 2), 'c')}${kpi('Desv. est.', fc(s, 2), 's')}</div>`;
        $('#dg-t', p).innerHTML = tbl(['$x_m$', '$f$', '$\\lvert x_m-\\bar x\\rvert f$', '$(x_m-\\bar x)^2 f$'], D.lims.map((c, i) => tr([fc(D.xm[i], 2), D.f[i], fc(Math.abs(G.dev[i]) * D.f[i], 2), fc(G.dev[i] ** 2 * D.f[i], 2)])).concat(tr(['Σ', D.n, fc(G.dm * D.n, 2), fc(G.ss, 2)], 'tot')));
        $('#dg-f', p).innerHTML = `<p>$DM=\\dfrac{\\sum f\\,|x_m-\\bar x|}{n}=\\dfrac{${fc(G.dm * D.n, 2)}}{${D.n}}=${fc(G.dm, 2)}$</p><p>${dv === 'n' ? `$\\sigma^2=\\dfrac{\\sum f(x_m-\\bar x)^2}{n}=\\dfrac{${fc(G.ss, 2)}}{${D.n}}=${fc(G.varP, 2)}$` : `$s^2=\\dfrac{\\sum f(x_m-\\bar x)^2}{n-1}=\\dfrac{${fc(G.ss, 2)}}{${D.n - 1}}=${fc(G.varS, 2)}$`}, desviación estándar $=${fc(s, 2)}$.</p>
          <p class="sub">La banda morada abarca $\\bar x\\pm s$: ahí cae la mayor parte de los datos.</p>`; math(p);
      }
      draw();
    } },
    { id: 'cmp', t: '3 · Mismo promedio, distinta dispersión', render(p) {
      const S4 = EJ.sets4, ks = ['a', 'b', 'c', 'd'];
      const info = ks.map(k => { const a = S4[k], mu = mean(a), v = sum(a.map(x => (x - mu) ** 2)) / a.length; return { k, a, mu, sd: Math.sqrt(v), r: Math.max(...a) - Math.min(...a) }; });
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">⚖️</span>Cuatro conjuntos de 10 datos</h3><p class="sub">Los cuatro tienen media $\\bar x=${fc(info[0].mu, 1)}$. ¿Cuál está más disperso? Antes de calcular, adivina y luego comprueba.</p>
        ${info.map((q, i) => `<div class="rv" style="display:grid;grid-template-columns:70px 1fr;gap:8px;align-items:center"><b style="font-size:1.4rem">${q.k.toUpperCase()}</b>${svgNum(q.a, { h: 120, w: 620, marks: [{ l: 'x̄', v: q.mu, c: COL.violet }] })}</div>`).join('')}</div>
        <div class="pn amber rv" style="margin-top:18px"><h3><span class="ico">✍️</span>Completa</h3>${fillTable('ft-s4', ['Conjunto', 'Rango', 'Desv. estándar ($\\sigma$)'], info.map(q => [q.k.toUpperCase(), { a: q.r, d: 0 }, { a: q.sd, d: 2, t: .02 }]), { hint: 'Usa $\\sigma=\\sqrt{\\sum(x-\\bar x)^2/n}$. Se acepta ±0.02.' })}
        <div class="note" style="margin-top:10px">Entre más grande es $\\sigma$, más lejos de la media están los datos: el conjunto <b>${info.sort((x, y) => y.sd - x.sd)[0].k.toUpperCase()}</b> es el más disperso y el <b>${info[3].k.toUpperCase()}</b> el más concentrado.</div></div>`;
    } },
    { id: 'alt', t: '4 · Fórmula alterna', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧩</span>Dos caminos, el mismo resultado ${thBtn('binomio', 'Binomio')}</h3><label class="f">Datos<input id="al" type="text" value="4 7 7 9 13"></label><div id="al-o" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">💡</span>Por qué funciona</h3><p>Al desarrollar el binomio $(x-\\bar x)^2=x^2-2x\\bar x+\\bar x^2$ y sumar:</p>$$\\sum(x-\\bar x)^2=\\sum x^2-n\\bar x^2\\ \\Rightarrow\\ \\sigma^2=\\frac{\\sum x^2}{n}-\\bar x^2$$<p class="sub">Es más corta cuando la media tiene muchos decimales, pero la primera forma muestra mejor <i>qué</i> mide la varianza.</p></div></div>`;
      const dr = () => { const a = $('#al', p).value.split(/[\s,;]+/).map(Number).filter(v => !Number.isNaN(v)).slice(0, 20); if (a.length < 2) return; const n = a.length, mu = mean(a), A = sum(a.map(x => (x - mu) ** 2)) / n, sx2 = sum(a.map(x => x * x)), B = sx2 / n - mu * mu;
        $('#al-o', p).innerHTML = `<div class="grid2"><div class="pn flat sage"><b>Camino 1 · definición</b><p>$\\dfrac{\\sum(x-\\bar x)^2}{n}=${fc(A, 4)}$</p></div><div class="pn flat sky"><b>Camino 2 · alterna</b><p>$\\dfrac{${fc(sx2, 2)}}{${n}}-(${fc(mu, 3)})^2=${fc(B, 4)}$</p></div></div><div class="ans on" style="display:block;margin-top:10px">${Math.abs(A - B) < 1e-9 ? '✅ Los dos caminos coinciden' : 'Revisa los datos'}: $\\sigma^2=${fc(A, 2)}$</div>`; math(p); };
      $('#al', p).oninput = dr; dr();
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · P6 · POSICIÓN
   ===================================================================== */
PAGES.push({
  id: 'u1-pos', u: 'u1', ic: '📌', t: 'Posición y cajas', kick: 'Unidad 1 · Ubicar', title: 'Cuartiles, percentiles y diagrama de caja',
  lead: 'Ubica un dato dentro del grupo, resume cinco números y detecta valores atípicos con el diagrama de caja y bigotes.',
  chips: ['posicion'],
  tabs: [
    { id: 'per', t: '1 · Percentiles', render(p) {
      const VV = ['calif', 'estatura', 'peso', 'tiempo', 'dinero', 'palabras'];
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎚️</span>Percentil $P_k$ ${thBtn('posicion', 'Teoría')}</h3>
        <div class="row"><label class="f" style="min-width:210px">Variable<select id="pv">${VV.map(k => { const v = VARS.find(z => z.k === k); return `<option value="${k}">${v.ic} ${v.n}</option>`; }).join('')}</select></label><label class="f" style="flex:1;min-width:200px"><span>Percentil $k$ = <b id="pk-v">75</b></span><input id="pk" type="range" min="1" max="99" value="75"></label></div>
        <div class="row" style="margin:8px 0">${[['Q1', 25], ['Q2', 50], ['Q3', 75], ['D1', 10], ['D9', 90], ['P95', 95]].map(([l, v]) => `<button class="btn sm" data-act="pk" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="datachips" id="pk-d" style="max-height:170px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧮</span>Cálculo</h3><div id="pk-o"></div></div></div>`;
      const dr = () => {
        const k = +$('#pk', p).value, a = sortN(DATA[$('#pv', p).value]), r = percentile(a, k), v = VARS.find(z => z.k === $('#pv', p).value); $('#pk-v', p).textContent = k;
        $('#pk-d', p).innerHTML = a.map((x, i) => `<span class="${i + 1 === r.lo || i + 1 === r.hi ? 'hl' : ''}" title="posición ${i + 1}">${fc(x, 2)}</span>`).join('');
        $('#pk-o', p).innerHTML = `<p>$N=${a.length}$. Posición $L=\\dfrac{k(N+1)}{100}=\\dfrac{${k}(${a.length + 1})}{100}=${fc(r.L, 3)}$</p>${r.frac === 0 ? `<p>$L$ es entero → $P_{${k}}=x_{(${r.lo})}=\\mathbf{${fc(r.val, 2)}}$ ${v.u}</p>` : `<p>Cae entre las posiciones ${r.lo} y ${r.hi} (${fc(a[r.lo - 1], 2)} y ${fc(a[r.hi - 1], 2)}); se interpola con la parte decimal $${fc(r.frac, 3)}$:</p><p>$P_{${k}}=${fc(a[r.lo - 1], 2)}+${fc(r.frac, 3)}(${fc(a[r.hi - 1], 2)}-${fc(a[r.lo - 1], 2)})=\\mathbf{${fc(r.val, 2)}}$ ${v.u}</p>`}
          <div class="balance"><i style="width:${k}%;background:${COL.leaf}"></i></div><p class="sub">Aproximadamente el ${k} % de los datos es menor o igual a ese valor.</p>`; math(p);
      };
      $('#pk', p).oninput = dr; $('#pv', p).onchange = dr; ACT.pk = el => { $('#pk', p).value = el.dataset.v; dr(); }; dr();
    } },
    { id: 'box', t: '2 · Caja y bigotes', render(p) {
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">📦</span>Diagrama de caja</h3><label class="f">Datos (editables)<input id="bx" type="text" value="${EJ.soporte12.join(' ')}"></label><p class="sub">Ejemplo: tiempos (min) que tarda soporte técnico en 12 llamadas. Cambia un dato y observa la caja.</p><div id="bx-g"></div></div>
        <div class="gside" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">🔢</span>Resumen de cinco números</h3><div id="bx-t"></div></div><div class="pn amber rv"><h3><span class="ico">🚧</span>Valores atípicos</h3><div id="bx-o"></div></div></div>`;
      const dr = () => { const a = $('#bx', p).value.split(/[\s,;]+/).map(Number).filter(v => !Number.isNaN(v)); if (a.length < 4) return; const F = fiveNum(a);
        $('#bx-g', p).innerHTML = svgBox(F);
        $('#bx-t', p).innerHTML = tbl(['Mín', '$Q_1$', '$Q_2$', '$Q_3$', 'Máx', 'RIC'], [tr([F.min, F.q1, F.q2, F.q3, F.max, F.iqr].map(v => fc(v, 2)))]) + `<p class="sub" style="margin-top:8px">RIC $=Q_3-Q_1=${fc(F.q3, 2)}-${fc(F.q1, 2)}=${fc(F.iqr, 2)}$ (contiene al 50 % central).</p>`;
        $('#bx-o', p).innerHTML = `<p>Barda inferior $=Q_1-1.5\\,RIC=${fc(F.lf, 2)}$<br>Barda superior $=Q_3+1.5\\,RIC=${fc(F.uf, 2)}$</p>${F.out.length ? `<p>⚠️ Atípico${F.out.length > 1 ? 's' : ''}: <b>${F.out.join(', ')}</b> (fuera de las bardas).</p>` : '<p>✅ No hay valores atípicos.</p>'}`; math(p); };
      $('#bx', p).oninput = dr; dr();
    } },
    { id: 'pra', t: '3 · Practica', render(p) {
      const a = EJ.soporte12, F = fiveNum(a), s = sortN(a);
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">✍️</span>Cuartiles de las 12 llamadas</h3><p>Datos: ${s.map(v => `<b>${v}</b>`).join(', ')}.</p>${fillTable('ft-q', ['$Q_1$', '$Q_2$', '$Q_3$', 'RIC', 'Barda sup.', 'Atípico'], [[{ a: F.q1, d: 2 }, { a: F.q2, d: 1 }, { a: F.q3, d: 2 }, { a: F.iqr, d: 2 }, { a: F.uf, d: 2 }, { a: F.out[0], d: 0 }]], { hint: 'Posición $L=k(N+1)/100$; con $N=12$: $Q_1$ en 3.25, $Q_2$ en 6.5, $Q_3$ en 9.75.' })}</div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U2 · P7 · TABLAS DE CONTINGENCIA
   ===================================================================== */
PAGES.push({
  id: 'u2-cont', u: 'u2', ic: '🧮', t: 'Tablas de contingencia', kick: 'Unidad 2 · Dos variables cualitativas', title: 'Cruzar dos variables en una sola tabla',
  lead: 'Toca las celdas de la tabla y lee qué probabilidad o porcentaje representan: conjunta, marginal o condicional.',
  chips: ['contingencia'],
  tabs: [
    { id: 'tab', t: '1 · Tabla interactiva', render(p) {
      const E = EJ.planteles, C = contingency(E.m), N = C.T;
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🏫</span>Alumnos por carrera y plantel (datos del cuaderno) ${thBtn('contingencia', 'Teoría')}</h3>
        <div class="f">Mostrar ${seg('cv', [['n', 'Conteos'], ['t', '% del total'], ['r', '% por fila'], ['c', '% por columna']], 'n')}</div><div id="ct-t" style="margin-top:10px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">👆</span>¿Qué significa?</h3><div id="ct-x"><p class="sub">Toca una celda, un total de fila o un total de columna.</p></div></div></div>`;
      let view = 'n', sel = null;
      const val = (i, j) => { const v = E.m[i][j]; return view === 'n' ? v : view === 't' ? v / N * 100 : view === 'r' ? v / C.R[i] * 100 : v / C.C[j] * 100; };
      const show = x => view === 'n' ? x : fc(x, 1) + '%';
      const dr = () => {
        const mx = Math.max(...E.m.flat().map((_, k) => val(Math.floor(k / 5), k % 5)));
        $('#ct-t', p).innerHTML = `<div class="tw"><table class="tb ctt"><thead><tr><th></th>${E.cols.map(c => `<th>${c}</th>`).join('')}<th>Total</th></tr></thead><tbody>` +
          E.rows.map((r, i) => `<tr><th class="rh">${r}</th>${E.cols.map((c, j) => `<td class="cc ${sel && sel[0] === i && sel[1] === j ? 'sel' : ''}" data-i="${i}" data-j="${j}" style="background:rgba(63,123,232,${(val(i, j) / mx * .35).toFixed(2)})">${show(val(i, j))}</td>`).join('')}<td class="cc tt ${sel && sel[0] === i && sel[1] === 'T' ? 'sel' : ''}" data-i="${i}" data-j="T">${view === 'n' ? C.R[i] : view === 't' ? fc(C.R[i] / N * 100, 1) + '%' : view === 'r' ? '100%' : fc(C.R[i] / N * 100, 1) + '%'}</td></tr>`).join('') +
          `<tr class="tot"><th class="rh">Total</th>${E.cols.map((c, j) => `<td class="cc tt ${sel && sel[0] === 'T' && sel[1] === j ? 'sel' : ''}" data-i="T" data-j="${j}">${view === 'n' ? C.C[j] : view === 't' || view === 'r' ? fc(C.C[j] / N * 100, 1) + '%' : '100%'}</td>`).join('')}<td>${view === 'n' ? N : '100%'}</td></tr></tbody></table></div>`;
        $$('.cc', p).forEach(td => td.onclick = () => { const i = td.dataset.i === 'T' ? 'T' : +td.dataset.i, j = td.dataset.j === 'T' ? 'T' : +td.dataset.j; sel = [i, j]; dr(); expl(i, j); });
      };
      const expl = (i, j) => {
        let h;
        if (i !== 'T' && j !== 'T') { const v = E.m[i][j]; h = `<p><b>Celda: ${E.rows[i]} en ${E.cols[j]}</b> = ${v} alumnos</p><p><b>Conjunta</b> $P(${E.rows[i][0]}\\cap ${E.cols[j][0]})=\\dfrac{${v}}{${N}}=${fc(v / N * 100, 2)}\\%$</p><p>Entre quienes estudian <i>${E.rows[i]}</i>, el ${fc(v / C.R[i] * 100, 2)} % está en ${E.cols[j]} $\\Rightarrow P(${E.cols[j][0]}\\mid ${E.rows[i][0]})=\\dfrac{${v}}{${C.R[i]}}$</p><p>Entre quienes están en <i>${E.cols[j]}</i>, el ${fc(v / C.C[j] * 100, 2)} % estudia ${E.rows[i]} $\\Rightarrow P(${E.rows[i][0]}\\mid ${E.cols[j][0]})=\\dfrac{${v}}{${C.C[j]}}$</p>`; }
        else if (j === 'T' && i !== 'T') h = `<p><b>Marginal de fila</b></p><p>$P(${E.rows[i][0]})=\\dfrac{${C.R[i]}}{${N}}=${fc(C.R[i] / N * 100, 2)}\\%$</p><p class="sub">Se obtiene sumando toda la fila: ${E.m[i].join(' + ')} $=${C.R[i]}$.</p>`;
        else if (i === 'T' && j !== 'T') h = `<p><b>Marginal de columna</b></p><p>$P(${E.cols[j][0]})=\\dfrac{${C.C[j]}}{${N}}=${fc(C.C[j] / N * 100, 2)}\\%$</p><p class="sub">Se obtiene sumando la columna: ${E.m.map(r => r[j]).join(' + ')} $=${C.C[j]}$.</p>`;
        $('#ct-x', p).innerHTML = h; math(p);
      };
      SEGH.cv = v => { view = v; dr(); if (sel) expl(...sel); }; dr(); sel = [0, 3]; dr(); expl(0, 3);
    } },
    { id: 'mia', t: '2 · Crea tu propia tabla', render(p) {
      const D0 = [[28, 12], [20, 40]];
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧪</span>Tabla 2 × 2 editable</h3><div class="row"><label class="f">Variable de fila<input id="mf" type="text" value="Turno"></label><label class="f">Variable de columna<input id="mc" type="text" value="Aprobó"></label></div>
        <div class="tw" style="margin-top:10px"><table class="tb"><thead><tr><th></th><th><input id="c0" class="cell" style="width:100px" value="Sí"></th><th><input id="c1" class="cell" style="width:100px" value="No"></th><th>Total</th></tr></thead><tbody>
        ${[0, 1].map(i => `<tr><th><input id="r${i}" class="cell" style="width:100px" value="${['Matutino', 'Vespertino'][i]}"></th>${[0, 1].map(j => `<td><input id="m${i}${j}" type="number" min="0" class="cell" style="width:80px" value="${D0[i][j]}"></td>`).join('')}<td id="rt${i}"></td></tr>`).join('')}
        <tr class="tot"><th>Total</th><td id="ct0"></td><td id="ct1"></td><td id="gt"></td></tr></tbody></table></div><div id="mi-g" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🔎</span>¿Hay relación?</h3><div id="mi-t"></div></div></div>`;
      const dr = () => {
        const m = [0, 1].map(i => [0, 1].map(j => Math.max(0, +$('#m' + i + j, p).value || 0))), R = m.map(sum), Cc = [0, 1].map(j => m[0][j] + m[1][j]), T = sum(R);
        [0, 1].forEach(i => $('#rt' + i, p).textContent = R[i]); [0, 1].forEach(j => $('#ct' + j, p).textContent = Cc[j]); $('#gt', p).textContent = T;
        const rn = [$('#r0', p).value, $('#r1', p).value], cn = [$('#c0', p).value, $('#c1', p).value]; if (!T) return;
        const pc = [0, 1].map(i => R[i] ? m[i][0] / R[i] * 100 : 0);
        $('#mi-g', p).innerHTML = `<b>% de «${esc(cn[0])}» dentro de cada fila</b>` + svgBars(rn, pc, { w: 420, h: 220, fv: v => fc(v, 1) + '%', colors: [COL.sky, COL.coral] }).replace('<svg', '<svg');
        const pg = Cc[0] / T * 100, d = Math.abs(pc[0] - pc[1]);
        $('#mi-t', p).innerHTML = `<p>Global: ${fc(pg, 1)} % está en «${esc(cn[0])}».</p><p>Dentro de ${esc(rn[0])}: <b>${fc(pc[0], 1)} %</b>.<br>Dentro de ${esc(rn[1])}: <b>${fc(pc[1], 1)} %</b>.</p><p>Diferencia: <b>${fc(d, 1)} puntos</b>.</p><p>${d < 5 ? '✅ Los porcentajes son casi iguales: las variables parecen <b>independientes</b>.' : '⚠️ Los porcentajes son distintos: parece haber <b>asociación</b> entre «' + esc($('#mf', p).value) + '» y «' + esc($('#mc', p).value) + '».'}</p><p class="sub">Independencia: $P(A\\cap B)=P(A)\\,P(B)$; aquí $P(${esc(cn[0][0])})\\cdot P(${esc(rn[0][0])})=${fc(Cc[0] / T * R[0] / T, 3)}$ frente a $P(\\cap)=${fc(m[0][0] / T, 3)}$.</p>`; math(p);
      };
      $$('input', p).forEach(i => i.oninput = dr); dr();
    } },
    { id: 'pra', t: '3 · Practica', render(p) {
      const E = EJ.planteles, C = contingency(E.m), N = C.T;
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">✍️</span>Completa los totales</h3>${fillTable('ft-ct', ['Carrera', ...E.cols, 'Total'], [...E.rows.map((r, i) => [r, ...E.m[i], { a: C.R[i], d: 0 }]), { cls: 'tot', cells: ['Total', ...C.C.map(v => ({ a: v, d: 0 })), { a: N, d: 0 }] }])}</div>
        <div class="pn amber rv" style="margin-top:18px"><h3><span class="ico">🎯</span>Probabilidades</h3><p>Se elige un alumno al azar. Calcula en porcentaje (2 decimales):</p>${fillTable('ft-cp', ['$P(\\text{Derecho})$', '$P(\\text{Oriente})$', '$P(\\text{Derecho}\\cap\\text{Oriente})$', '$P(\\text{Derecho}\\mid\\text{Oriente})$'], [[{ a: C.R[0] / N * 100, d: 2, t: .02 }, { a: C.C[3] / N * 100, d: 2, t: .02 }, { a: E.m[0][3] / N * 100, d: 2, t: .02 }, { a: E.m[0][3] / C.C[3] * 100, d: 2, t: .02 }]], { hint: 'Condicional: se divide entre el total de la <i>columna</i> (Oriente), no entre el total general.' })}</div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U2 · P8 · DISPERSIÓN Y CORRELACIÓN
   ===================================================================== */
const DS = {
  p1: { n: 'Pearson 1 · 6 pares', xl: 'x', yl: 'y', ...EJ.pearsonNinos },
  tienda: { n: 'Relación negativa · 7 pares', xl: 'x', yl: 'y', ...EJ.tienda },
  hierro: { n: 'Hierro · 5 pares', xl: 'x', yl: 'y', ...EJ.hierro },
  tareaA: { n: 'Tarea A · 7 pares', xl: 'x', yl: 'y', ...EJ.tareaA },
  tareaB: { n: 'Tarea B · 5 pares', xl: 'x', yl: 'y', ...EJ.tareaB }
};
const dsOpts = (cur) => Object.entries(DS).map(([k, v]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${v.n}</option>`).join('');
function rGauge(r) {
  const pos = (r + 1) / 2 * 100;
  return `<div class="gauge"><div class="gz" style="background:linear-gradient(90deg,#ff6a4d,#fbe7c2 50%,#7bbf62)"><b class="nd" style="left:${pos}%"></b></div><div class="gl2"><span>−1</span><span>0</span><span>+1</span></div></div>`;
}
PAGES.push({
  id: 'u2-corr', u: 'u2', ic: '🔗', t: 'Dispersión y correlación', kick: 'Unidad 2 · Dos variables cuantitativas', title: '¿Se mueven juntas? El coeficiente de Pearson',
  lead: 'Pon tus propios puntos en el plano y observa cómo cambia $r$ en tiempo real. Luego calcúlalo paso a paso y juega a adivinarlo.',
  chips: ['covarianza', 'pearson'],
  tabs: [
    { id: 'lab', t: '1 · Laboratorio de puntos', render(p) {
      const PR = {
        pos: ['📈 Positiva fuerte', [[1, 1.2], [2, 2.3], [3, 2.8], [4, 4.4], [5, 4.8], [6, 6.3], [7, 6.6], [8, 8.1], [9, 8.8]]], neg: ['📉 Negativa fuerte', [[1, 9], [2, 8.2], [3, 7.4], [4, 6.1], [5, 5.6], [6, 4.2], [7, 3.1], [8, 2.5], [9, 1.2]]],
        none: ['☁️ Sin relación', [[1, 5], [2, 8], [3, 2], [4, 7], [5, 4], [6, 9], [7, 3], [8, 6], [9, 5]]], curve: ['🌈 Curva (no lineal)', [[1, 8], [2, 5.5], [3, 3.5], [4, 2.2], [5, 2], [6, 2.4], [7, 3.6], [8, 5.6], [9, 8.2]]], out: ['🎯 Con un atípico', [[1, 1.5], [2, 2.2], [3, 3.1], [4, 3.9], [5, 5], [6, 5.8], [7, 7.1], [8, 7.9], [9, 1]]]
      };
      let pts = PR.pos[1].map(a => [...a]), line = false, first = true;
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🖱️</span>Toca el plano para agregar puntos ${thBtn('covarianza', 'Teoría')}</h3>
        <div class="row">${Object.entries(PR).map(([k, v]) => `<button class="btn sm" data-act="pr" data-k="${k}">${v[0]}</button>`).join('')}<button class="btn sm co" data-act="pr" data-k="clr">🗑 Vaciar</button><label class="sw"><input type="checkbox" id="ln"> Recta de ajuste</label></div>
        <div id="sc" style="margin-top:8px;cursor:crosshair"></div><div class="sub">Toca un espacio vacío para agregar; toca un punto para quitarlo.</div></div>
        <div class="pn amber rv"><h3><span class="ico">🧭</span>Medidor</h3><div id="sc-r"></div></div></div>`;
      const W = 560, H = 360, m = { l: 44, r: 16, t: 14, b: 40 }, X = lin(0, 10, m.l, W - m.r), Y = lin(0, 10, H - m.b, m.t);
      const draw = () => {
        let g = ''; for (let t = 0; t <= 10; t += 2) g += `<line class="gl" x1="${X(t)}" x2="${X(t)}" y1="${m.t}" y2="${H - m.b}"/><line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}"/><text class="tk" x="${X(t)}" y="${H - m.b + 16}" text-anchor="middle">${t}</text><text class="tk" x="${m.l - 6}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`;
        g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
        let R = null; if (pts.length >= 3) { const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); if (new Set(xs).size > 1 && new Set(ys).size > 1) R = regress(xs, ys); }
        if (line && R) g += `<clipPath id="pcl"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath><line clip-path="url(#pcl)" stroke="${COL.leaf}" stroke-width="3" stroke-linecap="round" x1="${X(0)}" y1="${Y(R.b)}" x2="${X(10)}" y2="${Y(R.m * 10 + R.b)}"/>`;
        g += pts.map((q, i) => `<circle class="${first ? 'pt' : ''}" style="--i:${i}" cx="${X(q[0])}" cy="${Y(q[1])}" r="7" fill="${COL.sky}" stroke="${COL.ink}" stroke-width="2"/>`).join('');
        $('#sc', p).innerHTML = `<svg class="ch" id="scs" viewBox="0 0 ${W} ${H}" style="touch-action:manipulation"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent"/>${g}</svg>`;
        $('#scs', p).onclick = e => { const b = e.currentTarget.getBoundingClientRect(), sx = (e.clientX - b.left) / b.width * W, sy = (e.clientY - b.top) / b.height * H; if (sx < m.l || sx > W - m.r || sy < m.t || sy > H - m.b) return;
          const k = pts.findIndex(q => Math.hypot(X(q[0]) - sx, Y(q[1]) - sy) < 11); if (k >= 0) pts.splice(k, 1); else pts.push([+((sx - m.l) / (W - m.l - m.r) * 10).toFixed(2), +((H - m.b - sy) / (H - m.t - m.b) * 10).toFixed(2)]); first = false; draw(); };
        $('#sc-r', p).innerHTML = R ? `<div class="grid2">${kpi('$r$', fc(R.r, 4), R.r > 0 ? 'g' : 'c')}${kpi('$r^2$', fc(R.r2, 4), 'a')}</div>${rGauge(R.r)}<p><b>${strength(R.r)}</b></p><p class="sub">$n=${pts.length}$ · covarianza muestral $s_{xy}=${fc(R.covS, 3)}$ (${R.covS > 0 ? 'positiva: suben juntas' : R.covS < 0 ? 'negativa: una sube y la otra baja' : 'cero'})</p>${line ? `<p class="sub">Recta: $\\hat y=${fc(R.m, 3)}x${R.b >= 0 ? '+' : ''}${fc(R.b, 3)}$</p>` : ''}` : '<p class="sub">Agrega al menos 3 puntos que no estén alineados en vertical u horizontal.</p>'; math(p);
      };
      $('#ln', p).onchange = e => { line = e.target.checked; draw(); };
      ACT.pr = el => { pts = el.dataset.k === 'clr' ? [] : PR[el.dataset.k][1].map(a => [...a]); first = true; draw(); if (el.dataset.k === 'curve') toast('Ojo: r sólo mide relación LINEAL; esta curva es clara y aun así r≈0'); if (el.dataset.k === 'out') toast('Un solo atípico cambia mucho a r'); };
      draw();
    } },
    { id: 'pas', t: '2 · Pearson paso a paso', render(p) {
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🧮</span>Calcula $r$ con sumas ${thBtn('pearson', 'Fórmula')}</h3><label class="f" style="max-width:320px">Conjunto de datos<select id="pd">${dsOpts('p1')}</select></label><div id="pd-o" style="margin-top:12px"></div></div>`;
      const dr = () => { const d = DS[$('#pd', p).value], R = regress(d.x, d.y), n = R.n;
        const rows = d.x.map((x, i) => tr([i + 1, fc(x, 3), fc(d.y[i], 3), fc(x * d.y[i], 3), fc(x * x, 3), fc(d.y[i] ** 2, 3)])).concat(tr(['Σ', fc(R.sx, 3), fc(R.sy, 3), fc(R.sxy, 3), fc(R.sx2, 3), fc(R.sy2, 3)], 'tot'));
        const st = `<p>$$r=\\frac{n\\sum xy-\\sum x\\sum y}{\\sqrt{[n\\sum x^2-(\\sum x)^2][n\\sum y^2-(\\sum y)^2]}}$$</p><p>Numerador: $${n}(${fc(R.sxy, 3)})-(${fc(R.sx, 3)})(${fc(R.sy, 3)})=${fc(R.num, 3)}$</p><p>Denominador: $\\sqrt{[${n}(${fc(R.sx2, 3)})-(${fc(R.sx, 3)})^2][${n}(${fc(R.sy2, 3)})-(${fc(R.sy, 3)})^2]}=\\sqrt{(${fc(R.dx, 3)})(${fc(R.dy, 3)})}=${fc(Math.sqrt(R.dx * R.dy), 3)}$</p><div class="ans on" style="display:block">$r=${fc(R.num, 3)}/${fc(Math.sqrt(R.dx * R.dy), 3)}=\\mathbf{${fc(R.r, 4)}}$ → correlación <b>${strength(R.r)}</b></div><p class="sub">Comprobación: $-1\\le r\\le1$ ✔ · $r^2=${fc(R.r2, 4)}$ (el ${fc(R.r2 * 100, 1)} % de la variación de $y$ se explica linealmente por $x$).</p>`;
        $('#pd-o', p).innerHTML = `<div class="gside"><div>${tbl(['#', '$x$', '$y$', '$xy$', '$x^2$', '$y^2$'], rows)}</div><div class="pn sky" style="box-shadow:none">${svgScatter(d.x, d.y, { w: 420, h: 280, mean: true })}</div></div>${revealBlock('pd-r', 'Ver sustitución y resultado', st)}`; math(p); };
      $('#pd', p).onchange = dr; dr();
    } },
    { id: 'adi', t: '3 · Adivina la correlación', render(p) {
      let seed = 1, score = 0, tot = 0, cur = null, lock = false;
      const mk = () => { const R = rng(seed++ * 977), tg = [-.95, -.8, -.5, -.2, 0, .2, .5, .8, .95][Math.floor(R() * 9)], n = 24, xs = [], ys = [];
        const nz = () => { let u = 0; for (let i = 0; i < 6; i++) u += R(); return (u - 3) * Math.SQRT2; }; for (let i = 0; i < n; i++) { const z = nz(); xs.push(z); ys.push(tg * z + Math.sqrt(1 - tg * tg) * nz()); }
        const mx = Math.min(...xs), my = Math.min(...ys), sx = Math.max(...xs) - mx, sy = Math.max(...ys) - my; const X = xs.map(v => (v - mx) / sx * 10), Y = ys.map(v => (v - my) / sy * 10); return { X, Y, r: regress(X, Y).r }; };
      const nx = () => { lock = false; cur = mk(); const ch = [-.9, -.6, -.3, 0, .3, .6, .9]; $('#ad', p).innerHTML = `<div class="gside"><div>${svgScatter(cur.X, cur.Y, { w: 460, h: 300, r: 5 })}</div><div><p><b>¿Cuánto vale $r$ aproximadamente?</b></p><div class="quiz-opt">${ch.map(c => `<button class="opt" data-act="ad-a" data-v="${c}">${c > 0 ? '+' : ''}${c}</button>`).join('')}</div><div id="ad-f" class="sub" style="margin-top:10px"></div><p class="sub">Aciertos: <b>${score}/${tot}</b></p></div></div>`; math(p); };
      ACT['ad-a'] = el => { if (lock) return; lock = true; tot++; const ch = [-.9, -.6, -.3, 0, .3, .6, .9], best = ch.reduce((a, c) => Math.abs(c - cur.r) < Math.abs(a - cur.r) ? c : a), ok = +el.dataset.v === best; if (ok) score++; el.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opt', p).find(b => +b.dataset.v === best).classList.add('ok'); $('#ad-f', p).innerHTML = `${ok ? '✅ ¡Muy bien!' : '❌ Casi.'} El valor real es $r=${fc(cur.r, 3)}$. <button class="btn sm pri" data-act="ad-n">Otra →</button>`; math(p); };
      ACT['ad-n'] = nx;
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🎲</span>Entrena tu ojo estadístico</h3><div id="ad"></div></div><div class="pn amber rv" style="margin-top:18px"><h3><span class="ico">⚠️</span>Cuidado</h3><ul><li>$r$ sólo mide relación <b>lineal</b>: una curva clara puede dar $r\\approx0$.</li><li>Correlación <b>no</b> significa causalidad.</li><li>Un dato atípico puede cambiar mucho el valor de $r$.</li></ul></div>`; nx();
    } }
  ]
});

'use strict';
/* =====================================================================
   U2 · P9 · REGRESIÓN LINEAL
   ===================================================================== */
const sgn = (v, d = 3) => (v >= 0 ? '+' : '−') + fc(Math.abs(v), d);
PAGES.push({
  id: 'u2-reg', u: 'u2', ic: '📐', t: 'Regresión lineal', kick: 'Unidad 2 · Predecir', title: 'La recta que mejor se ajusta a los puntos',
  lead: 'Arrastra la pendiente y la ordenada hasta lograr el menor error posible… y luego deja que los mínimos cuadrados lo hagan por ti.',
  chips: ['regresion', 'pearson'],
  tabs: [
    { id: 'lab', t: '1 · Ajusta tú la recta', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎛️</span>Mueve los controles ${thBtn('regresion', 'Teoría')}</h3>
        <label class="f" style="max-width:330px">Datos<select id="rd">${dsOpts('p1')}</select></label>
        <div class="grid2" style="margin-top:10px"><label class="f"><span>Pendiente $m$ = <b id="mv">0</b></span><input id="rm" type="range" step="any"></label><label class="f"><span>Ordenada $b$ = <b id="bv">0</b></span><input id="rb" type="range" step="any"></label></div>
        <div class="row" style="margin:8px 0"><button class="btn go" id="ropt">✨ Mostrar mínimos cuadrados</button><button class="btn" id="rrst">↺ Reiniciar</button></div><div id="rs"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📏</span>Error total</h3><div id="rk"></div></div></div>`;
      let d, R, cm, cb, anim;
      const setRange = () => { d = DS[$('#rd', p).value]; R = regress(d.x, d.y); const sm = Math.max(1, Math.abs(R.m) * 2), sb = Math.max(5, Math.abs(R.b) * 2 + (Math.max(...d.y) - Math.min(...d.y)));
        const rm = $('#rm', p), rb = $('#rb', p); rm.min = -sm; rm.max = sm; rm.step = sm / 200; rb.min = R.b - sb; rb.max = R.b + sb; rb.step = sb / 200; cm = R.m > 0 ? R.m * .25 : R.m * 1.8; cb = R.yb - cm * R.xb + (Math.max(...d.y) - Math.min(...d.y)) * .3; rm.value = cm; rb.value = cb; dr(); };
      const dr = () => { cm = +$('#rm', p).value; cb = +$('#rb', p).value; $('#mv', p).textContent = fc(cm, 3); $('#bv', p).textContent = fc(cb, 2);
        const res = d.x.map((x, i) => d.y[i] - (cm * x + cb)), sse = sum(res.map(v => v * v)), best = sum(d.x.map((x, i) => (d.y[i] - (R.m * x + R.b)) ** 2)), ratio = sse / best;
        $('#rs', p).innerHTML = svgScatter(d.x, d.y, { w: 520, h: 330, line: { m: cm, b: cb }, resid: true, x0: Math.min(0, ...d.x), y0: Math.min(0, ...d.y) });
        $('#rk', p).innerHTML = `${kpi('Suma de errores² (tu recta)', fc(sse, 3), ratio < 1.05 ? 'g' : 'c')}<div style="height:8px"></div>${kpi('Mínimo posible', fc(best, 3), 'g')}<p style="margin-top:10px">${ratio < 1.01 ? '🎉 ¡Prácticamente óptima!' : ratio < 1.3 ? '👍 Muy cerca.' : 'Sigue moviendo: las líneas coralinas son los errores (residuos).'}</p><div class="balance"><i style="width:${Math.max(5, Math.min(100, 100 / ratio))}%;background:${ratio < 1.05 ? COL.leaf : COL.coral}"></i></div><p class="sub">Los mínimos cuadrados minimizan $\\sum(y-\\hat y)^2$.</p>`; math(p); };
      $('#rd', p).onchange = setRange; $('#rm', p).oninput = dr; $('#rb', p).oninput = dr; $('#rrst', p).onclick = setRange;
      $('#ropt', p).onclick = () => { cancelAnimationFrame(anim); const m0 = cm, b0 = cb, t0 = performance.now(); const st = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - (1 - k) ** 3; $('#rm', p).value = m0 + (R.m - m0) * e; $('#rb', p).value = b0 + (R.b - b0) * e; dr(); if (k < 1) anim = requestAnimationFrame(st); }; anim = requestAnimationFrame(st); };
      setRange();
    } },
    { id: 'pas', t: '2 · Paso a paso y predicción', render(p) {
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🧮</span>Calcula $m$ y $b$ ${thBtn('regresion', 'Fórmulas')}</h3><label class="f" style="max-width:320px">Datos<select id="gd">${dsOpts('p1')}</select></label><div id="gd-o" style="margin-top:12px"></div></div>
        <div class="pn amber rv" style="margin-top:18px"><h3><span class="ico">🔮</span>Predicción</h3><div class="row"><label class="f" style="max-width:220px">Valor de $x$<input id="px" type="number" step="any"></label><button class="btn go" id="pgo">Predecir $\\hat y$</button></div><div id="px-o" style="margin-top:10px"></div></div>`;
      let R, d;
      const dr = () => { d = DS[$('#gd', p).value]; R = regress(d.x, d.y); const n = R.n; $('#px', p).value = fc(R.xb, 2);
        const rows = d.x.map((x, i) => tr([i + 1, fc(x, 3), fc(d.y[i], 3), fc(x * d.y[i], 3), fc(x * x, 3)])).concat(tr(['Σ', fc(R.sx, 3), fc(R.sy, 3), fc(R.sxy, 3), fc(R.sx2, 3)], 'tot'));
        const st = `<p>$$m=\\frac{n\\sum xy-\\sum x\\sum y}{n\\sum x^2-(\\sum x)^2}=\\frac{${fc(R.num, 3)}}{${fc(R.dx, 3)}}=\\mathbf{${fc(R.m, 4)}}$$</p><p>$$b=\\frac{\\sum y-m\\sum x}{n}=\\frac{${fc(R.sy, 3)}-(${fc(R.m, 4)})(${fc(R.sx, 3)})}{${n}}=\\mathbf{${fc(R.b, 4)}}$$</p><div class="ans on" style="display:block">$\\hat y=${fc(R.m, 4)}\\,x ${sgn(R.b, 4)}$ · $r=${fc(R.r, 4)}$</div><p class="sub">Propiedad: la recta siempre pasa por $(\\bar x,\\bar y)=(${fc(R.xb, 3)},\\,${fc(R.yb, 3)})$.</p>`;
        $('#gd-o', p).innerHTML = `<div class="gside"><div>${tbl(['#', '$x$', '$y$', '$xy$', '$x^2$'], rows)}</div><div class="pn sky" style="box-shadow:none">${svgScatter(d.x, d.y, { w: 420, h: 280, line: { m: R.m, b: R.b } })}</div></div>${revealBlock('gd-r', 'Ver cálculo de $m$ y $b$', st)}`; $('#px-o', p).innerHTML = ''; math(p); };
      const pr = () => { const x = parseFloat($('#px', p).value); if (Number.isNaN(x)) return; const y = R.m * x + R.b, lo = Math.min(...d.x), hi = Math.max(...d.x), ext = x < lo || x > hi;
        $('#px-o', p).innerHTML = `<p>$\\hat y=${fc(R.m, 4)}(${fc(x, 3)})${sgn(R.b, 4)}=\\mathbf{${fc(y, 3)}}$</p>${ext ? `<div class="warn">⚠️ <b>Extrapolación:</b> $x=${fc(x, 2)}$ está fuera del rango observado (${fc(lo, 2)} a ${fc(hi, 2)}); la predicción puede no ser confiable.</div>` : `<div class="okb">✅ Interpolación: $x$ está dentro del rango observado.</div>`}${Math.abs(R.r) < .8 ? '<p class="sub">Como $|r|<0.8$, la predicción es poco confiable.</p>' : ''}`; math(p); };
      $('#gd', p).onchange = dr; $('#pgo', p).onclick = pr; dr();
    } },
    { id: 'int', t: '3 · Interpretar la pendiente', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🗣️</span>Cómo se lee $m$ y $b$</h3><ul><li><b>Pendiente $m$:</b> cuánto cambia $y$ en promedio por cada unidad que aumenta $x$.</li><li><b>Ordenada $b$:</b> valor estimado de $y$ cuando $x=0$ (a veces no tiene sentido en el contexto).</li><li><b>$r^2$:</b> proporción de la variación de $y$ explicada por la recta.</li></ul><div class="note">La recta de $y$ sobre $x$ <b>no es la misma</b> que la de $x$ sobre $y$: si cambias los papeles, cambian $m$ y $b$.</div></div>
        <div class="pn amber rv"><h3><span class="ico">🧪</span>Compruébalo</h3><label class="f">Datos<select id="id">${dsOpts('p1')}</select></label><div id="id-o" style="margin-top:10px"></div></div></div>`;
      const dr = () => { const d = DS[$('#id', p).value], R = regress(d.x, d.y); $('#id-o', p).innerHTML = `<p>$y$ sobre $x$: $\\hat y=${fc(R.m, 3)}x${sgn(R.b, 3)}$</p><p>$x$ sobre $y$: $\\hat x=${fc(R.m2, 3)}y${sgn(R.b2, 3)}$</p><p class="sub">Observa que $m\\cdot m'=r^2$: $${fc(R.m, 3)}\\cdot${fc(R.m2, 3)}=${fc(R.m * R.m2, 3)}$ y $r^2=${fc(R.r2, 3)}$.</p><p>Por cada unidad más de $x$, $y$ ${R.m >= 0 ? 'aumenta' : 'disminuye'} en promedio <b>${fc(Math.abs(R.m), 3)}</b> unidades.</p>`; math(p); };
      $('#id', p).onchange = dr; dr();
    } }
  ]
});

'use strict';
/* =====================================================================
   U3 · P10 · ESPACIO MUESTRAL Y EVENTOS
   ===================================================================== */
const coinHTML = (c, i = 0) => `<span class="coin ${c === 'S' ? 's' : ''}" style="animation:flip .6s ${i * 60}ms both">${c === 'A' ? 'Á' : 'S'}</span>`;
PAGES.push({
  id: 'u3-esp', u: 'u3', ic: '🎲', t: 'Espacio muestral y eventos', kick: 'Unidad 3 · Probabilidad', title: 'Todo lo que puede pasar… y lo que nos interesa',
  lead: 'Lanza monedas y dados, mira el espacio muestral completo y marca los resultados favorables de cada evento.',
  chips: ['aleatorio', 'espacio'],
  tabs: [
    { id: 'fen', t: '1 · Determinístico o aleatorio', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🪙</span>Lanza y observa ${thBtn('aleatorio', 'Teoría')}</h3><div class="row">${seg('fx', [['c', '🪙 Moneda'], ['d', '🎲 Dado']], 'c')}<button class="btn go" data-act="fx-go">Lanzar ×1</button><button class="btn" data-act="fx-go" data-n="10">×10</button></div><div id="fx-o" class="row" style="min-height:70px;margin:12px 0"></div><div id="fx-h"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🎯</span>Clasifica</h3><div id="fq"></div></div></div>`;
      let k = 'c', hist = [];
      const dr = () => { const last = hist.slice(-10), cnt = k === 'c' ? ['A', 'S'] : [1, 2, 3, 4, 5, 6]; $('#fx-o', p).innerHTML = last.map((v, i) => k === 'c' ? coinHTML(v, i) : dieHTML(v)).join('') || '<span class="sub">Aún no has lanzado.</span>';
        $('#fx-h', p).innerHTML = hist.length ? `<b>${hist.length} lanzamientos</b>${svgBars(cnt.map(String), cnt.map(c => hist.filter(v => v === c).length), { w: 420, h: 190, vals: true })}<p class="sub">No puedes saber el siguiente resultado con certeza: eso es un fenómeno <b>aleatorio</b>.</p>` : ''; };
      SEGH.fx = v => { k = v; hist = []; dr(); }; ACT['fx-go'] = el => { const n = +el.dataset.n || 1; for (let i = 0; i < n; i++) hist.push(k === 'c' ? (Math.random() < .5 ? 'A' : 'S') : 1 + Math.floor(Math.random() * 6)); dr(); }; dr();
      const Q = [['El agua hierve a 100 °C al nivel del mar', 'det'], ['Resultado de lanzar un dado', 'ale'], ['Número de llamadas que recibirás hoy', 'ale'], ['Caída libre de un objeto en el vacío (altura → tiempo)', 'det'], ['Que llueva mañana a las 5 pm', 'ale'], ['Área de un círculo de radio 3', 'det']]; let q = 0, sc = 0, lock = false; const o = shuf(Q);
      const nx = () => { lock = false; $('#fq', p).innerHTML = q >= o.length ? `<div class="big bounce">${sc}/${o.length}</div><button class="btn go" data-act="fq-r">Repetir</button>` : `<p style="font-weight:700">${o[q][0]}</p><div class="quiz-opt"><button class="opt" data-act="fq-a" data-k="det">Determinístico</button><button class="opt" data-act="fq-a" data-k="ale">Aleatorio</button></div>`; };
      ACT['fq-a'] = el => { if (lock) return; lock = true; const ok = el.dataset.k === o[q][1]; if (ok) sc++; el.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opt', p).find(b => b.dataset.k === o[q][1]).classList.add('ok'); setTimeout(() => { q++; nx(); }, 800); }; ACT['fq-r'] = () => { q = 0; sc = 0; nx(); }; nx();
    } },
    { id: 'om', t: '2 · Espacio muestral y eventos', render(p) {
      const EX = {
        d2: ['Dos dados', dice2().map(a => a), a => `[${a[0]}, ${a[1]}]`, [['Suma = 7', a => a[0] + a[1] === 7], ['Suma ≥ 10', a => a[0] + a[1] >= 10], ['Dos iguales (pares dobles)', a => a[0] === a[1]], ['Al menos un 6', a => a.includes(6)], ['Suma par', a => (a[0] + a[1]) % 2 === 0]]],
        m3: ['Tres monedas', coinsOmega(3), a => `[${a.toLowerCase().split('').join(', ')}]`, [['Exactamente 2 águilas', a => (a.match(/A/g) || []).length === 2], ['Al menos 1 sol', a => a.includes('S')], ['Todas iguales', a => /^(AAA|SSS)$/.test(a)], ['Primera águila', a => a[0] === 'A'], ['A lo más 1 águila', a => (a.match(/A/g) || []).length <= 1]]],
        dm: ['Dado y moneda', [1, 2, 3, 4, 5, 6].flatMap(d => ['A', 'S'].map(c => [d, c])), a => `[${a[0]}, ${a[1]}]`, [['Dado par y águila', a => a[0] % 2 === 0 && a[1] === 'A'], ['Dado ≥ 5', a => a[0] >= 5], ['Sol', a => a[1] === 'S'], ['Dado primo', a => [2, 3, 5].includes(a[0])]]]
      };
      let ex = 'd2', ev = 0;
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧩</span>Experimento ${thBtn('espacio', 'Teoría')}</h3>${seg('ex', Object.entries(EX).map(([k, v]) => [k, v[0]]), 'd2')}<div class="f" style="margin-top:10px">Evento <select id="ev"></select></div><div id="om-o" class="om-line" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🔢</span>Probabilidad clásica</h3><div id="om-r"></div></div></div><div class="pn rv" id="om-t" style="margin-top:18px"></div>`;
      const dr = () => { const E = EX[ex], ev = +$('#ev', p).value || 0, om = E[1], pr = E[3][ev][1], fav = om.filter(pr);
        $('#om-o', p).innerHTML = 'Ω = {' + om.map(a => pr(a) ? `<b>${E[2](a)}</b>` : E[2](a)).join(', ') + '}';
        $('#om-r', p).innerHTML = `<p>$\\Omega$ tiene <b>${om.length}</b> resultados igualmente probables.</p><p>Evento «${E[3][ev][0]}»: <b>${fav.length}</b> casos favorables.</p><div class="ans on" style="display:block">$P=\\dfrac{${fav.length}}{${om.length}}=${ftex(fav.length, om.length)}=${fc(fav.length / om.length, 4)}\;(${fc(fav.length / om.length * 100, 2)}\\%)$</div><div class="balance"><i style="width:${fav.length / om.length * 100}%;background:${COL.coral}"></i></div>`;
        $('#om-t', p).innerHTML = ex === 'm3' ? `<h3><span class="ico">🌳</span>Árbol de resultados</h3>${svgTree(3, E[3][ev][1])}<div class="sub">Las hojas resaltadas son los casos favorables.</div>` : ex === 'd2' ? `<h3><span class="ico">🧮</span>Tabla de dos dados</h3><div class="dgrid"><div></div>${[1, 2, 3, 4, 5, 6].map(i => `<div class="hd">${i}</div>`).join('')}${[1, 2, 3, 4, 5, 6].map(a => `<div class="hd">${a}</div>` + [1, 2, 3, 4, 5, 6].map(b => `<div class="dcell ${pr([a, b]) ? 'ab' : ''}">${a + b}</div>`).join('')).join('')}</div><div class="sub">Filas: primer dado · columnas: segundo dado · número: suma.</div>` : `<h3><span class="ico">🧮</span>Tabla de dado y moneda</h3><div class="dgrid dm"><div></div>${['A', 'S'].map(c => `<div class="hd">${c}</div>`).join('')}${[1, 2, 3, 4, 5, 6].map(d => `<div class="hd">${d}</div>` + ['A', 'S'].map(c => `<div class="dcell ${pr([d, c]) ? 'ab' : ''}">[${d}, ${c}]</div>`).join('')).join('')}</div><div class="sub">Filas: dado · columnas: moneda · las celdas en rojo son los casos favorables.</div>`; math(p); };
      const fillEv = () => { $('#ev', p).innerHTML = EX[ex][3].map((e, i) => `<option value="${i}">${e[0]}</option>`).join(''); dr(); };
      SEGH.ex = v => { ex = v; fillEv(); }; $('#ev', p).onchange = dr; fillEv();
    } },
    { id: 'ven', t: '3 · Operaciones con eventos', render(p) {
      const OPS = [['u', 'A ∪ B', ['a', 'b', 'ab'], 'Ocurre A, ocurre B o ocurren ambos (al menos uno).'], ['i', 'A ∩ B', ['ab'], 'Ocurren A y B al mismo tiempo.'], ['c', "A'", ['b', 'n'], 'Complemento: no ocurre A.'], ['d', 'A − B', ['a'], 'Ocurre A pero no B.'], ['x', 'Excluyentes', [], 'Si A ∩ B = ∅ los eventos no pueden ocurrir juntos.']];
      const CTX = [
        { t: 'Mujeres y Biología', A: 'mujeres', B: 'estudian Biología', r: { u: 'Son <b>mujeres</b> o <b>estudian Biología</b> (o ambas cosas).', i: 'Son <b>mujeres que estudian Biología</b>.', c: '<b>No son mujeres</b> (son hombres).', d: 'Son <b>mujeres que no estudian Biología</b>.', x: '¿Mujeres que estudian Biología y a la vez no la estudian? Solo si la intersección es vacía.' } },
        { t: 'Estudian y trabajan', A: 'estudian', B: 'trabajan', r: { u: '<b>Estudian</b> o <b>trabajan</b> (o ambas cosas).', i: '<b>Estudian y trabajan</b>.', c: '<b>No estudian</b>.', d: '<b>Estudian pero no trabajan</b>.', x: '¿Estudian y trabajan, y a la vez no trabajan? Solo si la intersección es vacía.' } },
        { t: 'Deporte y lectura', A: 'practican deporte', B: 'leen libros habitualmente', r: { u: '<b>Practican deporte</b> o <b>leen libros</b> (o ambas cosas).', i: '<b>Practican deporte y leen libros</b>.', c: '<b>No practican deporte</b>.', d: '<b>Practican deporte pero no leen libros</b>.', x: '¿Practican deporte y leen, y a la vez no leen? Solo si la intersección es vacía.' } },
        { t: 'Celular e internet', A: 'tienen celular', B: 'tienen internet en casa', r: { u: '<b>Tienen celular</b> o <b>tienen internet en casa</b> (o ambas cosas).', i: '<b>Tienen celular y tienen internet en casa</b>.', c: '<b>No tienen celular</b>.', d: '<b>Tienen celular pero no tienen internet en casa</b>.', x: '¿Tienen celular e internet, y a la vez no tienen internet? Solo si la intersección es vacía.' } },
        { t: 'Matemáticas y Español', A: 'aprueban Matemáticas', B: 'aprueban Español', r: { u: '<b>Aprueban Matemáticas</b> o <b>aprueban Español</b> (o ambas materias).', i: '<b>Aprueban Matemáticas y Español</b>.', c: '<b>No aprueban Matemáticas</b>.', d: '<b>Aprueban Matemáticas pero no Español</b>.', x: '¿Aprueban Matemáticas y Español, y a la vez no aprueban Español? Solo si la intersección es vacía.' } },
        { t: 'Mascota y hermanos', A: 'tienen mascota', B: 'tienen hermanos', r: { u: '<b>Tienen mascota</b> o <b>tienen hermanos</b> (o ambas cosas).', i: '<b>Tienen mascota y tienen hermanos</b>.', c: '<b>No tienen mascota</b>.', d: '<b>Tienen mascota pero no tienen hermanos</b>.', x: '¿Tienen mascota y hermanos, y a la vez no tienen hermanos? Solo si la intersección es vacía.' } },
      ];
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">⭕</span>Diagrama de Venn</h3><label class="f" style="max-width:340px;margin-bottom:8px">Contexto<select id="vctx">${CTX.map((c, i) => `<option value="${i}">${c.t}</option>`).join('')}</select></label><div id="vctx-l" class="sub" style="margin-bottom:8px"></div><div class="grid3"><label class="f"><span>$|A|$ = <b id="va">30</b></span><input id="sa" type="range" min="0" max="60" value="30"></label><label class="f"><span>$|B|$ = <b id="vb">25</b></span><input id="sb" type="range" min="0" max="60" value="25"></label><label class="f"><span>$|A\\cap B|$ = <b id="vi">10</b></span><input id="si" type="range" min="0" max="30" value="10"></label></div>
        <div class="row" style="margin:8px 0">${seg('vo', OPS.map(o => [o[0], o[1]]), 'u')}</div><div id="vn"></div></div><div class="pn amber rv"><h3><span class="ico">🧠</span>Lectura</h3><div id="vt"></div></div></div>`;
      let op = 'u', ctx = 0; const N = 100;
      const dr = () => { let a = +$('#sa', p).value, b = +$('#sb', p).value, i = +$('#si', p).value; i = Math.min(i, a, b); $('#vctx-l', p).innerHTML = `En 100 estudiantes: <b>A</b> = ${CTX[ctx].A} · <b>B</b> = ${CTX[ctx].B}`; $('#si', p).max = Math.min(a, b); $('#si', p).value = i; $('#va', p).textContent = a; $('#vb', p).textContent = b; $('#vi', p).textContent = i;
        const cA = a - i, cB = b - i, nn = N - (a + b - i); if (nn < 0) { $('#vt', p).innerHTML = note('$|A\\cup B|$ no puede pasar de 100.', 'warn'); math(p); return; }
        const o = OPS.find(z => z[0] === op), hi = op === 'x' ? ['ab'] : o[2];
        $('#vn', p).innerHTML = svgVenn2({ labels: ['A', 'B'], counts: { a: cA, b: cB, ab: i, n: nn }, hi });
        const nAB = a + b - i, c = { u: nAB, i, c: N - a, d: a - i, x: i }[op];
        $('#vt', p).innerHTML = `<p><b>${o[1]}</b>: ${CTX[ctx].r[op]}</p><p class="sub">${o[3]}</p>` + (op === 'x' ? `<p>${i === 0 ? '✅ Con $|A\\cap B|=0$ los eventos son <b>mutuamente excluyentes</b>.' : '⚠️ Hay ' + i + ' elementos en la intersección: <b>no</b> son excluyentes.'}</p>` : `<div class="ans on" style="display:block">${op === 'u' ? `$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)=\\dfrac{${a}}{100}+\\dfrac{${b}}{100}-\\dfrac{${i}}{100}=${fc(c / N, 2)}$ <span class="sub">(${c} %)</span>` : op === 'i' ? `$P(A\\cap B)=\\dfrac{${i}}{100}=${fc(c / N, 2)}$ <span class="sub">(${c} %)</span>` : op === 'c' ? `$P(A')=1-P(A)=1-\\dfrac{${a}}{100}=${fc(c / N, 2)}$ <span class="sub">(${c} %)</span>` : `$P(A-B)=P(A)-P(A\\cap B)=\\dfrac{${a}-${i}}{100}=${fc(c / N, 2)}$ <span class="sub">(${c} %)</span>`}</div>`) + `<p class="sub">Fuera de A y de B: ${nn} elementos.</p>`; math(p); };
      ['sa', 'sb', 'si'].forEach(k => $('#' + k, p).oninput = dr); $('#vctx', p).onchange = e => { ctx = +e.target.value; dr(); }; SEGH.vo = v => { op = v; dr(); }; dr();
    } }
  ]
});

'use strict';
/* =====================================================================
   U3 · P11 · ENFOQUES Y REGLAS
   ===================================================================== */
PAGES.push({
  id: 'u3-enf', u: 'u3', ic: '⚖️', t: 'Enfoques y reglas', kick: 'Unidad 3 · Probabilidad', title: 'Qué es una probabilidad y cómo se combinan',
  lead: 'Mira la frecuencia relativa estabilizarse con miles de ensayos y juega con las reglas de la suma y del complemento.',
  chips: ['enfoques', 'reglas'],
  tabs: [
    { id: 'lgn', t: '1 · Ley de los grandes números', render(p) {
      const EXP = { c: ['🪙 Águila al lanzar una moneda', () => Math.random() < .5, .5], d: ['🎲 Dado ≥ 5', () => Math.random() * 6 >= 4, 1 / 3], s: ['🎲🎲 Suma 7 con dos dados', () => (1 + Math.floor(Math.random() * 6)) + (1 + Math.floor(Math.random() * 6)) === 7, 1 / 6] };
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">📈</span>Frecuencia relativa vs probabilidad teórica ${thBtn('enfoques', 'Enfoques')}</h3><label class="f" style="max-width:340px">Evento<select id="lx">${Object.entries(EXP).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
        <div class="row" style="margin:10px 0">${[1, 10, 100, 1000].map(n => `<button class="btn ${n === 100 ? 'go' : ''}" data-act="lg" data-n="${n}">+${n}</button>`).join('')}<button class="btn co" data-act="lg" data-n="0">↺ Reiniciar</button></div><div id="lg-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧾</span>Resumen</h3><div id="lg-r"></div></div></div>`;
      let run = [], succ = 0;
      const dr = () => { const k = $('#lx', p).value, th = EXP[k][2], n = run.length; if (!n) { $('#lg-g', p).innerHTML = '<p class="sub">Pulsa «+100» para comenzar.</p>'; $('#lg-r', p).innerHTML = ''; return; }
        const step = Math.max(1, Math.ceil(n / 120)), xs = [], ys = []; for (let i = step - 1; i < n; i += step) { xs.push(i + 1); ys.push(run[i]); } if (xs[xs.length - 1] !== n) { xs.push(n); ys.push(run[n - 1]); }
        $('#lg-g', p).innerHTML = svgLine(xs, [{ n: 'Frecuencia relativa', v: ys, c: COL.coral }, { n: 'Probabilidad teórica', v: ys.map(() => th), c: COL.leaf }], { w: 560, h: 300, dots: false, min: 0, max: 1, xt: 'Número de ensayos', maxTicks: 8 }).replace(/class="drw"/g, 'class="drw" style="animation-duration:.5s"');
        $('#lg-r', p).innerHTML = `<div class="grid2">${kpi('Ensayos', n, 's')}${kpi('Éxitos', succ, 'g')}</div><div style="height:8px"></div>${kpi('$f/n$', fc(succ / n, 4), 'c')}<div style="height:8px"></div>${kpi('$P$ teórica', fc(th, 4), 'g')}<p class="sub" style="margin-top:8px">Diferencia: ${fc(Math.abs(succ / n - th), 4)}. Con pocos ensayos la frecuencia oscila mucho; con muchos, se acerca a $P$.</p>`; math(p); };
      ACT.lg = el => { const n = +el.dataset.n; if (!n) { run = []; succ = 0; } else { const f = EXP[$('#lx', p).value][1]; for (let i = 0; i < n; i++) { if (f()) succ++; run.push(succ / (run.length + 1)); } } dr(); };
      $('#lx', p).onchange = () => { run = []; succ = 0; dr(); }; dr();
    } },
    { id: 'enf', t: '2 · Tres enfoques', render(p) {
      const CARDS = [['cl', '📐 Clásico', 'Resultados igualmente probables:', '$P(A)=\\dfrac{\\text{casos favorables}}{\\text{casos posibles}}$', 'Dos dados: $P(\\text{suma}=7)=\\frac{6}{36}=\\frac16$'], ['fr', '📊 Frecuencial', 'Se repite el experimento y se observa:', '$P(A)\\approx\\dfrac{\\text{veces que ocurre }A}{\\text{ensayos}}$', 'En 500 consultas, 40 mostraron alergia: $P\\approx0.08$'], ['su', '🧠 Subjetivo', 'Grado de creencia basado en información y experiencia:', 'Se expresa entre 0 y 1', '«Hay 70 % de probabilidad de que mi equipo gane»']];
      p.innerHTML = `<div class="grid3">${CARDS.map((c, i) => `<div class="pn rv flipc" style="--d:${i * .1}s" data-act="flipc"><div class="flin"><div class="ff"><h3>${c[1]}</h3><p>${c[2]}</p><p style="font-size:1.1rem">${c[3]}</p></div><div class="fb"><b>Ejemplo</b><p>${c[4]}</p></div></div></div>`.replace('rv flipc', 'rv flipc ' + ['sage', 'sky', 'amber'][i])).join('')}</div><p class="sub" style="margin-top:6px">Toca una tarjeta para voltearla.</p>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🎯</span>¿Qué enfoque se usa?</h3><div id="en-q"></div></div>`;
      ACT.flipc = el => el.classList.toggle('flipped');
      const Q = [['Probabilidad de sacar un as de una baraja de 52 cartas', 'cl'], ['Una aseguradora estima 3 % de siniestros según 10 años de registros', 'fr'], ['Pienso que hay 60 % de probabilidad de que me den la beca', 'su'], ['Probabilidad de obtener 2 águilas en 2 volados', 'cl'], ['Un hospital registró que 12 de 200 pacientes tuvieron reacción: estima la probabilidad', 'fr']]; const o = shuf(Q); let q = 0, sc = 0, lock = false;
      const nx = () => { lock = false; $('#en-q', p).innerHTML = q >= o.length ? `<div class="big bounce">${sc}/${o.length}</div><button class="btn go" data-act="en-r">Repetir</button>` : `<p style="font-weight:700">${o[q][0]}</p><div class="quiz-opt"><button class="opt" data-act="en-a" data-k="cl">Clásico</button><button class="opt" data-act="en-a" data-k="fr">Frecuencial</button><button class="opt" data-act="en-a" data-k="su">Subjetivo</button></div>`; };
      ACT['en-a'] = el => { if (lock) return; lock = true; const ok = el.dataset.k === o[q][1]; if (ok) sc++; el.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opt', p).find(b => b.dataset.k === o[q][1]).classList.add('ok'); setTimeout(() => { q++; nx(); }, 800); }; ACT['en-r'] = () => { q = 0; sc = 0; nx(); }; nx();
    } },
    { id: 'reg', t: '3 · Reglas de la probabilidad', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎛️</span>Ajusta las probabilidades ${thBtn('reglas', 'Reglas')}</h3><div class="grid3"><label class="f"><span>$P(A)$ = <b id="ra">50</b> %</span><input id="pa" type="range" min="0" max="100" value="50"></label><label class="f"><span>$P(B)$ = <b id="rb2">40</b> %</span><input id="pb" type="range" min="0" max="100" value="40"></label><label class="f"><span>$P(A\\cap B)$ = <b id="rc">20</b> %</span><input id="pc" type="range" min="0" max="40" value="20"></label></div>
        <div class="row" style="margin:8px 0"><button class="btn sm" data-act="rg-x">Hacerlos excluyentes ($P(A\\cap B)=0$)</button><button class="btn sm" data-act="rg-i">Hacerlos independientes</button></div><div id="rg-x-msg" class="sub" role="status" style="margin-top:6px"></div><div id="rg-v"></div></div><div class="pn amber rv"><h3><span class="ico">🧮</span>Reglas</h3><div id="rg-t"></div></div></div>`;
      const dr = () => { const a = +$('#pa', p).value, b = +$('#pb', p).value, lo = Math.max(0, a + b - 100), hi = Math.min(a, b); const _bx = $('[data-act="rg-x"]', p); if (_bx) { _bx.disabled = lo > 0; _bx.title = lo > 0 ? 'No pueden ser excluyentes: P(A)+P(B) = ' + (a + b) + '% > 100%' : 'Poner P(A∩B) en su mínimo posible'; } const _xm = $('#rg-x-msg', p); if (_xm) _xm.textContent = lo > 0 ? '⚠️ No pueden ser excluyentes: P(A)+P(B) = ' + (a + b) + '% > 100%, así que P(A∩B) debe ser al menos ' + lo + '%. Baja P(A) o P(B) para poder hacerlos excluyentes.' : ''; let c = +$('#pc', p).value; c = Math.max(lo, Math.min(hi, c)); $('#pc', p).min = lo; $('#pc', p).max = hi; $('#pc', p).value = c; $('#ra', p).textContent = a; $('#rb2', p).textContent = b; $('#rc', p).textContent = c;
        const u = a + b - c, n = 100 - u; $('#rg-v', p).innerHTML = svgVenn2({ labels: ['A', 'B'], counts: { a: a - c, b: b - c, ab: c, n }, hi: ['a', 'b', 'ab'] });
        $('#rg-t', p).innerHTML = `<p><b>Suma:</b> $P(A\\cup B)=${a}+${b}-${c}=\\mathbf{${u}}\\%$</p><p><b>Complemento:</b> $P(A')=100-${a}=${100 - a}\\%$ · $P(\\text{ni }A\\text{ ni }B)=${n}\\%$</p><p><b>Condicional:</b> $P(B\\mid A)=\\dfrac{${c}}{${a}}=${a ? fc(c / a * 100, 1) : '—'}\\%$</p><p>${c === 0 ? '✅ Excluyentes: $P(A\\cup B)=P(A)+P(B)$.' : Math.abs(c - a * b / 100) < .6 ? '✅ Independientes: $P(A\\cap B)\\approx P(A)P(B)$.' : `$P(A)P(B)=${fc(a * b / 100, 1)}\\%\\neq ${c}\\%$: no son independientes.`}</p><p class="sub">Axiomas: $0\\le P\\le1$, $P(\\Omega)=1$, $P(\\varnothing)=0$.</p>`; math(p); };
      ['pa', 'pb', 'pc'].forEach(k => $('#' + k, p).oninput = dr); ACT['rg-x'] = () => { const a = +$('#pa', p).value, b = +$('#pb', p).value, lo = Math.max(0, a + b - 100); $('#pc', p).value = lo; dr(); }; // mínimo factible max(0, P(A)+P(B)-100): nunca se fuerza el slider a 0 ACT['rg-i'] = () => { const a = +$('#pa', p).value, b = +$('#pb', p).value; $('#pc', p).value = Math.round(a * b / 100); dr(); }; dr();
    } },
    { id: 'cua', t: '4 · Ejemplo del cuaderno', render(p) { p.innerHTML = note('Ejemplo de reglas con <b>tres eventos</b> y diagrama de Venn. Cada inciso se resuelve cuando tú lo pidas.', 'tip') + exList(['cua1']); } }
  ]
});

'use strict';
/* =====================================================================
   U3 · P12 · PROBABILIDAD CONDICIONAL E INDEPENDENCIA
   ===================================================================== */
PAGES.push({
  id: 'u3-cond', u: 'u3', ic: '🔀', t: 'Condicional e independencia', kick: 'Unidad 3 · Probabilidad', title: 'Cuando saber algo cambia la probabilidad',
  lead: '¿Qué tan confiable es una prueba positiva? Explora con 1 000 personas simuladas y comprueba la independencia con dados.',
  chips: ['condicional'],
  tabs: [
    { id: 'con', t: '1 · Condicional y árbol', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧬</span>Una prueba de detección (datos ilustrativos) ${thBtn('condicional', 'Teoría')}</h3>
        <div class="grid3"><label class="f"><span>Prevalencia = <b id="c1">8</b> %</span><input id="p1" type="range" min="1" max="50" value="8"></label><label class="f"><span>Sensibilidad = <b id="c2">90</b> %</span><input id="p2" type="range" min="50" max="100" value="90"></label><label class="f"><span>Especificidad = <b id="c3">94</b> %</span><input id="p3" type="range" min="50" max="100" value="94"></label></div>
        <div id="cd-g" style="margin-top:10px"></div><div class="legend"><span><i style="background:${COL.coral}"></i>Enfermo con +</span><span><i style="background:${COL.amber}"></i>Enfermo con −</span><span><i style="background:${COL.sky}"></i>Sano con +</span><span><i style="background:#ddd8c6"></i>Sano con −</span></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧮</span>Cálculos con 1 000 personas</h3><div id="cd-r"></div></div></div>`;
      const dr = () => { const pv = +$('#p1', p).value / 100, se = +$('#p2', p).value / 100, sp = +$('#p3', p).value / 100; $('#c1', p).textContent = fc(pv * 100, 0); $('#c2', p).textContent = fc(se * 100, 0); $('#c3', p).textContent = fc(sp * 100, 0);
        const N = 1000, E = Math.round(N * pv), TP = Math.round(E * se), FN = E - TP, S = N - E, TN = Math.round(S * sp), FP = S - TN, pos = TP + FP, cols = [[TP, COL.coral], [FN, COL.amber], [FP, COL.sky], [TN, '#ddd8c6']];
        let g = '', k = 0; cols.forEach(([n, c]) => { for (let i = 0; i < n; i++, k++) g += `<circle class="pt" style="--i:${Math.floor(k / 8)}" cx="${8 + (k % 50) * 10.2}" cy="${8 + Math.floor(k / 50) * 10.2}" r="3.8" fill="${c}"/>`; });
        $('#cd-g', p).innerHTML = `<svg class="ch" viewBox="0 0 520 214">${g}</svg>`;
        $('#cd-r', p).innerHTML = `${tbl(['', 'Prueba +', 'Prueba −', 'Total'], [tr(['Enfermos', TP, FN, E]), tr(['Sanos', FP, TN, S]), tr(['Total', pos, N - pos, N], 'tot')])}
          <p style="margin-top:10px"><b>Sensibilidad</b> $P(+\\mid E)=\\dfrac{${TP}}{${E}}=${fc(TP / E * 100, 1)}\\%$<br><b>Especificidad</b> $P(-\\mid S)=\\dfrac{${TN}}{${S}}=${fc(TN / S * 100, 1)}\\%$</p>
          <div class="ans on" style="display:block"><b>Valor predictivo positivo</b><br>$P(E\\mid +)=\\dfrac{${TP}}{${pos}}=${fc(TP / pos * 100, 1)}\\%$</div>
          <p class="sub">En fórmula (Bayes): $\\dfrac{P(E)P(+\\mid E)}{P(E)P(+\\mid E)+P(S)P(+\\mid S)}=\\dfrac{${fc(pv, 2)}(${fc(se, 2)})}{${fc(pv, 2)}(${fc(se, 2)})+${fc(1 - pv, 2)}(${fc(1 - sp, 2)})}$.</p>
          <p>${TP / pos < .5 ? '⚠️ Aunque la prueba parezca buena, <b>si la enfermedad es poco común</b> muchos positivos son falsos.' : '✅ Con esta prevalencia, un positivo es bastante confiable.'}</p>`; math(p); };
      ['p1', 'p2', 'p3'].forEach(k => $('#' + k, p).oninput = dr); dr();
    } },
    { id: 'ind', t: '2 · ¿Independientes?', render(p) {
      const EV = [['Primer dado par', a => a[0] % 2 === 0], ['Segundo dado = 6', a => a[1] === 6], ['Suma = 7', a => a[0] + a[1] === 7], ['Suma ≥ 10', a => a[0] + a[1] >= 10], ['Dos dados iguales', a => a[0] === a[1]], ['Primer dado = 6', a => a[0] === 6], ['Suma par', a => (a[0] + a[1]) % 2 === 0]];
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎲</span>Elige dos eventos con dos dados ${thBtn('condicional', 'Independencia')}</h3><div class="grid2"><label class="f">Evento A<select id="ea">${EV.map((e, i) => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${e[0]}</option>`).join('')}</select></label><label class="f">Evento B<select id="eb">${EV.map((e, i) => `<option value="${i}" ${i === 2 ? 'selected' : ''}>${e[0]}</option>`).join('')}</select></label></div>
        <div class="dgrid" id="ig" style="margin-top:12px"></div><div class="legend"><span><i style="background:${COL.sage}"></i>Sólo A</span><span><i style="background:${COL.amber}"></i>Sólo B</span><span><i style="background:${COL.coral}"></i>A y B</span></div></div><div class="pn amber rv"><h3><span class="ico">🔬</span>Comprobación</h3><div id="ir"></div></div></div>`;
      const dr = () => { const A = EV[+$('#ea', p).value][1], B = EV[+$('#eb', p).value][1], om = dice2(), nA = om.filter(A).length, nB = om.filter(B).length, nAB = om.filter(a => A(a) && B(a)).length;
        $('#ig', p).innerHTML = '<div></div>' + [1, 2, 3, 4, 5, 6].map(i => `<div class="hd">${i}</div>`).join('') + [1, 2, 3, 4, 5, 6].map(a => `<div class="hd">${a}</div>` + [1, 2, 3, 4, 5, 6].map(b => { const x = [a, b], ia = A(x), ib = B(x); return `<div class="dcell ${ia && ib ? 'ab' : ia ? 'a' : ib ? 'b' : ''}">${ia && ib ? '●' : ''}</div>`; }).join('')).join('');
        const pa = nA / 36, pb = nB / 36, pab = nAB / 36, ind = Math.abs(pab - pa * pb) < 1e-9;
        $('#ir', p).innerHTML = `<p>$P(A)=\\dfrac{${nA}}{36}=${fc(pa, 4)}$ · $P(B)=\\dfrac{${nB}}{36}=${fc(pb, 4)}$</p><p>$P(A\\cap B)=\\dfrac{${nAB}}{36}=${fc(pab, 4)}$</p><p>$P(A)\\cdot P(B)=${fc(pa * pb, 4)}$</p><div class="ans on" style="display:block">${ind ? '✅ $P(A\\cap B)=P(A)P(B)$: <b>son independientes</b>' : '❌ $P(A\\cap B)\\neq P(A)P(B)$: <b>son dependientes</b>'}</div>${nB ? `<p class="sub">Equivalente: $P(A\\mid B)=\\dfrac{${nAB}}{${nB}}=${fc(nAB / nB, 4)}$ ${ind ? '=' : '≠'} $P(A)=${fc(pa, 4)}$.</p>` : ''}`; math(p); };
      $('#ea', p).onchange = dr; $('#eb', p).onchange = dr; dr();
    } },
    { id: 'cua', t: '3 · Ejemplos del cuaderno', render(p) { p.innerHTML = note('Ejemplos de probabilidad condicional con tablas y árboles.', 'tip') + exList(['cua2', 'cua3']); } }
  ]
});

'use strict';
/* =====================================================================
   U3 · P13 · CONTEO
   ===================================================================== */
PAGES.push({
  id: 'u3-conteo', u: 'u3', ic: '🔢', t: 'Técnicas de conteo', kick: 'Unidad 3 · Contar sin enumerar', title: 'Multiplicar, ordenar y elegir',
  lead: 'Principio multiplicativo, permutaciones y combinaciones con calculadora animada. Cuando el orden importa, se ordena; cuando no, se elige.',
  chips: ['conteo'],
  tabs: [
    { id: 'mul', t: '1 · Principio multiplicativo', render(p) {
      const A = ['🥗 Ensalada', '🍲 Sopa', '🥑 Guacamole'], B = ['🍝 Pasta', '🌮 Tacos', '🍗 Pollo', '🐟 Pescado'], C = ['🍮 Flan', '🍨 Helado'];
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🍽️</span>Menú del día ${thBtn('conteo', 'Teoría')}</h3><div class="grid3"><label class="f"><span>Entradas = <b id="na">3</b></span><input id="ka" type="range" min="1" max="3" value="3"></label><label class="f"><span>Platos = <b id="nb">4</b></span><input id="kb" type="range" min="1" max="4" value="4"></label><label class="f"><span>Postres = <b id="nc">2</b></span><input id="kc" type="range" min="1" max="2" value="2"></label></div><div id="mc-o" class="omega" style="margin-top:12px;max-height:300px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">✖️</span>Principio</h3><div id="mc-t"></div></div></div>`;
      const dr = () => { const a = +$('#ka', p).value, b = +$('#kb', p).value, c = +$('#kc', p).value; $('#na', p).textContent = a; $('#nb', p).textContent = b; $('#nc', p).textContent = c; let h = '', i = 0; A.slice(0, a).forEach(x => B.slice(0, b).forEach(y => C.slice(0, c).forEach(z => h += `<span class="oc on" style="animation-delay:${i++ * 25}ms;background:${PAL[i % 8]};color:#fff">${x.split(' ')[0]}${y.split(' ')[0]}${z.split(' ')[0]}</span>`)));
        $('#mc-o', p).innerHTML = h; $('#mc-t', p).innerHTML = `<p>Si una tarea se hace en pasos independientes con $n_1,n_2,n_3$ opciones, el total es el producto:</p><div class="ans on" style="display:block">$${a}\\times${b}\\times${c}=\\mathbf{${a * b * c}}$ menús distintos</div><p class="sub">Cada emoji triple de la izquierda es un menú.</p>`; math(p); };
      ['ka', 'kb', 'kc'].forEach(k => $('#' + k, p).oninput = dr); dr();
    } },
    { id: 'pc', t: '2 · Permutaciones y combinaciones', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧮</span>Calculadora de conteo ${thBtn('conteo', 'Fórmulas')}</h3><div class="grid2"><label class="f"><span>Elementos $n$ = <b id="qn">6</b></span><input id="n" type="range" min="1" max="20" value="6"></label><label class="f"><span>Se toman $r$ = <b id="qr">3</b></span><input id="r" type="range" min="0" max="20" value="3"></label></div>
        <div class="f" style="margin-top:8px">¿Importa el orden? ${seg('po', [['p', 'Sí · permutación'], ['c', 'No · combinación']], 'p')}</div><div id="pc-o" style="margin-top:12px"></div></div><div class="pn amber rv"><h3><span class="ico">🔤</span>Con letras (n ≤ 6)</h3><div id="pc-l" class="omega" style="max-height:260px"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">📈</span>El factorial crece muy rápido</h3><div id="pc-f"></div></div>`;
      let po = 'p'; const perms = (a, r) => r === 0 ? [[]] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)], r - 1).map(t => [x, ...t])), combs = (a, r) => r === 0 ? [[]] : a.flatMap((x, i) => combs(a.slice(i + 1), r - 1).map(t => [x, ...t]));
      const dr = () => { const n = +$('#n', p).value; let r = +$('#r', p).value; $('#r', p).max = n; if (r > n) { r = n; $('#r', p).value = n; } $('#qn', p).textContent = n; $('#qr', p).textContent = r;
        const P = nPr(n, r), Cn = nCr(n, r), val = po === 'p' ? P : Cn;
        $('#pc-o', p).innerHTML = (po === 'p' ? `<p>$P(n,r)=\\dfrac{n!}{(n-r)!}=\\dfrac{${n}!}{${n - r}!}=\\mathbf{${big(P)}}$</p><p class="sub">Se multiplican $r$ factores decrecientes: $${Array.from({ length: r }, (_, i) => n - i).join('\\times') || 1}$</p>` : `<p>$C(n,r)=\\dfrac{n!}{r!(n-r)!}=\\dfrac{${n}!}{${r}!\\,${n - r}!}=\\mathbf{${big(Cn)}}$</p><p class="sub">$C(n,r)=\\dfrac{P(n,r)}{r!}=\\dfrac{${big(P)}}{${big(fact(r))}}$: se descuentan los $r!$ órdenes de cada grupo.</p>`) + `<p>${n}! $=${big(fact(n))}$</p><div class="ans on" style="display:block">${po === 'p' ? 'Permutaciones' : 'Combinaciones'}: ${big(val)}</div>`;
        if (n <= 6) { const a = 'ABCDEF'.slice(0, n).split(''), L = (po === 'p' ? perms(a, r) : combs(a, r)); $('#pc-l', p).innerHTML = L.slice(0, 200).map((t, i) => `<span class="oc on" style="animation-delay:${i * 8}ms;background:${po === 'p' ? COL.sky : COL.leaf}">${t.join('') || '∅'}</span>`).join(''); } else $('#pc-l', p).innerHTML = '<span class="sub">Con $n>6$ la lista sería enorme: usa la fórmula.</span>';
        const xs = Array.from({ length: 12 }, (_, i) => i + 1); $('#pc-f', p).innerHTML = svgBars(xs.map(String), xs.map(i => Math.log10(Number(fact(i)))), { w: 640, h: 220, vals: false, colors: xs.map(i => i === n ? COL.coral : COL.sky), xt: 'n  (altura = log₁₀ de n!)' }); math(p); };
      ['n', 'r'].forEach(k => $('#' + k, p).oninput = dr); SEGH.po = v => { po = v; dr(); }; dr();
    } },
    { id: 'pra', t: '3 · Practica', render(p) {
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">✍️</span>Calcula</h3>${fillTable('ft-n', ['Situación', 'Resultado'], [['Ordenar 6 libros en un estante ($6!$)', { a: Number(fact(6)), d: 0 }], ['Presidente, secretario y tesorero entre 8 personas ($P(8,3)$)', { a: Number(nPr(8, 3)), d: 0 }], ['Comité de 4 entre 10 personas ($C(10,4)$)', { a: Number(nCr(10, 4)), d: 0 }], ['Placas con 3 letras distintas de 26 y 2 dígitos libres: $26\\cdot25\\cdot24\\cdot10^2$', { a: 26 * 25 * 24 * 100, d: 0 }], ['Maneras de elegir 2 de 5 sabores ($C(5,2)$)', { a: Number(nCr(5, 2)), d: 0 }]], { hint: 'Pregúntate siempre: ¿importa el orden? Si sí, permutación; si no, combinación.' })}</div>
        <div class="pn amber rv" style="margin-top:18px"><h3><span class="ico">🧭</span>Cómo decidir</h3><div class="grid3"><div class="pn flat sage"><b>Principio multiplicativo</b><p class="sub">Pasos sucesivos e independientes.</p></div><div class="pn flat sky"><b>Permutación</b><p class="sub">Se eligen $r$ de $n$ y el orden cuenta.</p></div><div class="pn flat coral"><b>Combinación</b><p class="sub">Se eligen $r$ de $n$ y el orden no cuenta.</p></div></div></div>`;
    } },
  ]
});

'use strict';
/* =====================================================================
   U3 · P14 · TEORÍA DEL CAOS
   ===================================================================== */
PAGES.push({
  id: 'u3-caos', u: 'u3', ic: '🦋', t: 'Teoría del caos', kick: 'Unidad 3 · Cuando predecir es difícil', title: 'El efecto mariposa en tu pantalla',
  lead: 'Dos condiciones iniciales casi idénticas pueden terminar en historias completamente distintas. Compruébalo con el mapa logístico.',
  chips: ['caos'],
  tabs: [
    { id: 'mar', t: '1 · Efecto mariposa', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🦋</span>Mapa logístico $x_{n+1}=r\\,x_n(1-x_n)$ ${thBtn('caos', 'Teoría')}</h3>
        <div class="grid3"><label class="f"><span>$r$ = <b id="lr">3.9</b></span><input id="r" type="range" min="2.5" max="4" step="0.01" value="3.9"></label><label class="f">Condición inicial A<input id="xa" type="number" step="0.000001" value="0.506127"></label><label class="f">Condición inicial B<input id="xb" type="number" step="0.000001" value="0.506"></label></div>
        <div class="row" style="margin:8px 0"><button class="btn sm" data-act="lz" data-r="2.8">r = 2.8 (estable)</button><button class="btn sm" data-act="lz" data-r="3.2">r = 3.2 (ciclo)</button><button class="btn sm" data-act="lz" data-r="3.9">r = 3.9 (caos)</button></div><div id="ca-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🌪️</span>Qué observar</h3><div id="ca-t"></div></div></div>`;
      const dr = () => { const r = +$('#r', p).value, a = +$('#xa', p).value, b = +$('#xb', p).value; $('#lr', p).textContent = fc(r, 2); if (!(a > 0 && a < 1 && b > 0 && b < 1)) { $('#ca-t', p).innerHTML = note('Usa valores entre 0 y 1.', 'warn'); return; }
        const N = 40, A = logistic(a, r, N), B = logistic(b, r, N), xs = A.map((_, i) => i), div = A.findIndex((v, i) => Math.abs(v - B[i]) > .1);
        $('#ca-g', p).innerHTML = svgLine(xs, [{ n: 'A', v: A, c: COL.coral }, { n: 'B', v: B, c: COL.sky }], { w: 560, h: 280, min: 0, max: 1, xt: 'Paso n', maxTicks: 10 });
        $('#ca-t', p).innerHTML = `<p>Inician con una diferencia de sólo <b>${fc(Math.abs(a - b), 6)}</b>.</p>${div < 0 ? `<p>✅ Con $r=${fc(r, 2)}$ las dos trayectorias se mantienen juntas: el sistema es <b>estable</b> y predecible.</p>` : `<p>⚠️ En el paso <b>${div}</b> ya difieren por más de 0.1. Después son totalmente distintas: sistema <b>caótico</b>, muy sensible a las condiciones iniciales.</p>`}<p class="sub">Lorenz (1961) cambió 0.506127 por 0.506 al reintroducir un dato y el clima simulado evolucionó de otra manera.</p>`; math(p); };
      ['r', 'xa', 'xb'].forEach(k => $('#' + k, p).oninput = dr); ACT.lz = el => { $('#r', p).value = el.dataset.r; dr(); }; dr();
    } },
    { id: 'bif', t: '2 · Diagrama de bifurcación', render(p) {
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🌀</span>De la estabilidad al caos</h3><p class="sub">Cada columna es un valor de $r$; los puntos son los valores a los que se acerca el sistema después de muchos pasos. Al principio hay un solo valor, luego 2, 4… y finalmente un conjunto caótico.</p><canvas id="bf" width="760" height="380" style="width:100%;max-width:760px;border:2px solid var(--ink);border-radius:14px;background:#fff"></canvas><div class="row"><button class="btn go" id="bfg">▶ Dibujar de nuevo</button></div></div>`;
      const cv = $('#bf', p), ctx = cv ? cv.getContext('2d') : null; let raf;
      const draw = () => { if (!ctx) return; cancelAnimationFrame(raf); ctx.clearRect(0, 0, 760, 380); ctx.fillStyle = '#0e1b17'; ctx.font = '12px monospace'; [2.5, 3, 3.5, 4].forEach(r => { const x = (r - 2.5) / 1.5 * 740 + 10; ctx.fillText(r.toFixed(1), x - 10, 374); ctx.fillRect(x, 355, 1, 5); }); let c = 0;
        const step = () => { for (let k = 0; k < 8 && c < 740; k++, c++) { const r = 2.5 + c / 740 * 1.5; let x = 0.5; for (let i = 0; i < 200; i++) x = r * x * (1 - x); ctx.fillStyle = `hsl(${150 + c / 740 * 190},65%,40%)`; for (let i = 0; i < 80; i++) { x = r * x * (1 - x); ctx.fillRect(c + 10, 350 - x * 340, 1.4, 1.4); } } if (c < 740) raf = requestAnimationFrame(step); }; step(); };
      $('#bfg', p).onclick = draw; draw();
    } }
  ]
});

'use strict';
/* =====================================================================
   U4 · P15 · BANCO DE PROBLEMAS DE PROBABILIDAD (archivo Problemas_de_Probabilidad)
   ===================================================================== */
function exSection(ids, intro) {
  const id = nid('xs');
  return `${intro ? note(intro, 'tip') : ''}<div class="row" style="margin:10px 0"><label class="f" style="flex:1;max-width:380px">🔎 Buscar en los enunciados<input type="text" data-act="none" data-flt="${id}" placeholder="dados, monedas, comité, familia…"></label><span class="sub" id="${id}-n">${ids.length} problemas</span></div><div id="${id}">${exList(ids)}</div>`;
}
document.addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.flt; if (!f) return; const q = e.target.value.trim().toLowerCase(); let n = 0;
  $$('#' + f + ' .ex').forEach(x => { const ok = !q || x.textContent.toLowerCase().includes(q); x.classList.toggle('hide', !ok); if (ok) n++; });
  const c = $('#' + f + '-n'); if (c) c.textContent = n + ' problema' + (n === 1 ? '' : 's');
});
const idsOf = g => BANK.filter(e => g.includes(e.grp)).map(e => e.id);
PAGES.push({
  id: 'u4-banco', u: 'u4', ic: '📚', t: 'Problemas de probabilidad', kick: 'Problemas · Archivo de probabilidad', title: 'Banco de problemas (resuelve primero, revisa después)',
  lead: 'Aquí sólo ves el enunciado. Cuando quieras, pulsa «Ver paso a paso» en cada inciso y avanza con «Siguiente paso». Tu avance queda guardado.',
  chips: ['enfoques', 'reglas', 'condicional', 'conteo'],
  tabs: [
    { id: 'frec', t: '1 · Frecuencial y clásica', render(p) { p.innerHTML = exSection(idsOf(['frec']), 'Problemas 1 a 17: espacios muestrales, casos favorables, monedas, dados y eventos. Los incisos usan el enfoque clásico (casos favorables / posibles) o frecuencial.'); } },
    { id: 'con', t: '2 · Conteo', render(p) { p.innerHTML = exSection(idsOf(['conteo']), 'Problemas 18 a 30: principio multiplicativo, permutaciones y combinaciones.'); } },
    { id: 'cond', t: '3 · Condicional e independencia', render(p) { p.innerHTML = exSection(idsOf(['cond', 'ind']), 'Probabilidad condicional (problemas C1–C5) e independencia (I1–I5).'); } },
    { id: 'rep', t: '4 · Repaso integrador', render(p) { p.innerHTML = exSection(idsOf(['rep']), 'Repaso con tabla de contingencia: marginales, conjuntas, condicionales e independencia.'); } }
  ]
});

'use strict';
/* =====================================================================
   U4 · P16 · CASOS POR CARRERA
   ===================================================================== */
const CAR = { med: ['🩺 Medicina', ['med1', 'med4']], der: ['⚖️ Derecho', ['der1', 'der2', 'der3']], vet: ['🐾 Veterinaria', ['vet2', 'vet4']], odo: ['🦷 Odontología', ['odo2', 'odo4']], ni: ['🌎 Negocios Int.', ['ni1', 'ni3', 'ni5']] };
const OTROS = [['u1-frec', 'Tablas de frecuencia', 'odo1, vet1'], ['u1-central', 'Tendencia central', 'med2'], ['u1-pos', 'Posición y cajas', 'der4, ni2'], ['u2-reg', 'Regresión lineal', 'med3, vet3, odo3, ni4']];
PAGES.push({
  id: 'u4-carreras', u: 'u4', ic: '🧑‍⚕️', t: 'Casos por carrera', kick: 'Problemas · Aplicaciones', title: 'La probabilidad en tu futura profesión',
  lead: 'Medicina, Derecho, Veterinaria, Odontología y Negocios Internacionales. Mismos temas, contextos reales (con datos ilustrativos).',
  chips: ['condicional', 'conteo'],
  tabs: [...Object.entries(CAR).map(([k, [t, ids]], i) => ({ id: k, t: t, render(p) { p.innerHTML = note('Los datos son <b>ilustrativos</b>, creados para practicar; no provienen de estudios reales.', 'warn') + exList(ids) + (i === 0 ? `<div class="pn rv" style="margin-top:18px"><h3><span class="ico">🧭</span>Más casos por carrera</h3><p class="sub">Los problemas de estadística descriptiva y regresión de cada carrera están en sus páginas:</p><div class="row">${OTROS.map(o => `<button class="btn sm" data-act="nav" data-id="${o[0]}">${o[1]} · ${o[2]}</button>`).join('')}</div></div>` : ''); } }))]
});

'use strict';
/* =====================================================================
   Casos aplicados dentro de las páginas de estadística descriptiva y datos bivariados
   ===================================================================== */
[['u1-frec', ['odo1', 'vet1']], ['u1-central', ['med2']], ['u1-disp', ['vet1', 'med2']], ['u1-pos', ['der4', 'ni2']], ['u2-cont', ['der1', 'odo2', 'ni1']], ['u2-corr', ['odo3', 'ni4']], ['u2-reg', ['med3', 'vet3', 'odo3', 'ni4']]].forEach(([pid, ids]) => {
  const pg = PAGES.find(x => x.id === pid); if (!pg) return;
  pg.tabs.push({ id: 'casos', t: pg.tabs.length + 1 + ' · Casos por carrera', render(p) { p.innerHTML = note('Problemas aplicados a Medicina, Derecho, Veterinaria, Odontología y Negocios Internacionales. Datos ilustrativos; cada inciso se abre cuando lo pidas.', 'tip') + exList(ids); } });
});

'use strict';
/* =====================================================================
   FORMULARIO Y NOTAS DE REVISIÓN (ventanas modales)
   ===================================================================== */
const FORMULARIO = String.raw`
<div class="grid2" style="gap:14px">
<div class="pn flat sage"><h3>Unidad 1 · Datos agrupados</h3>
<p>Rango $=x_{máx}-x_{mín}$ · Sturges $k=1+3.32\log n$ · Amplitud $c=\dfrac{\text{rango}}{k}$ (se redondea hacia arriba)</p>
<p>Marca de clase $x_m=\dfrac{L_i+L_s}{2}$ · $fr=\dfrac{f}{n}\cdot100$ · $Fr=\dfrac{F}{n}\cdot100$</p>
<p>Media $\bar x=\dfrac{\sum f\,x_m}{n}$</p>
<p>Mediana $Me=L+\dfrac{n/2-F_{ant}}{f_m}\,c$</p>
<p>Moda $Mo=L+\dfrac{d_1}{d_1+d_2}\,c$, con $d_1=f_i-f_{i-1}$, $d_2=f_i-f_{i+1}$ (si $c$ no es constante, se usan alturas $h=f/c$)</p></div>
<div class="pn flat amber"><h3>Dispersión</h3>
<p>$DM=\dfrac{\sum f\,|x_m-\bar x|}{n}$</p>
<p>$\sigma^2=\dfrac{\sum f(x_m-\bar x)^2}{n}$ · $s^2=\dfrac{\sum f(x_m-\bar x)^2}{n-1}$</p>
<p>Alterna: $\sigma^2=\dfrac{\sum f\,x_m^2}{n}-\bar x^{\,2}$ · $CV=\dfrac{s}{\bar x}\cdot100$</p>
<h3 style="margin-top:12px">Posición</h3>
<p>$L=\dfrac{k(N+1)}{100}$ (posición del percentil $P_k$; $Q_1=P_{25}$, $Q_2=P_{50}$, $Q_3=P_{75}$) · $RIC=Q_3-Q_1$</p>
<p>Bardas: $Q_1-1.5\,RIC$ y $Q_3+1.5\,RIC$</p></div>
<div class="pn flat sky"><h3>Unidad 2 · Bivariados</h3>
<p>$s_{xy}=\dfrac{\sum(x-\bar x)(y-\bar y)}{n-1}$ · $\sigma_{xy}=\dfrac{\sum(x-\bar x)(y-\bar y)}{n}$</p>
<p>$r=\dfrac{n\sum xy-\sum x\sum y}{\sqrt{[n\sum x^2-(\sum x)^2][n\sum y^2-(\sum y)^2]}}$, $\;-1\le r\le1$</p>
<p>$m=\dfrac{n\sum xy-\sum x\sum y}{n\sum x^2-(\sum x)^2}$ · $b=\dfrac{\sum y-m\sum x}{n}$ · $\hat y=mx+b$ · pasa por $(\bar x,\bar y)$</p>
<p>Contingencia: marginal $\dfrac{\text{total fila o columna}}{N}$ · conjunta $\dfrac{\text{celda}}{N}$ · condicional $\dfrac{\text{celda}}{\text{total de la condición}}$</p></div>
<div class="pn flat coral"><h3>Unidad 3 · Probabilidad</h3>
<p>Clásica $P(A)=\dfrac{\text{favorables}}{\text{posibles}}$ · $P(A')=1-P(A)$</p>
<p>$P(A\cup B)=P(A)+P(B)-P(A\cap B)$ (excluyentes: sin el último término)</p>
<p>$P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}$ · independientes: $P(A\cap B)=P(A)P(B)$</p>
<p>$n!$ · $P(n,r)=\dfrac{n!}{(n-r)!}$ · $C(n,r)=\dfrac{n!}{r!(n-r)!}$ · principio multiplicativo $n_1n_2\cdots n_k$</p></div>
</div>
<div class="fm-dl"><a class="btn sm" href="PDF/est1_formulario.pdf" download target="_blank" rel="noopener">⬇ Formulario (PDF)</a><a class="btn sm" href="PDF/est1_ejercicios.pdf" download target="_blank" rel="noopener">⬇ Ejercicios sin solución (PDF)</a><a class="btn sm" href="PDF/est1_datos_ordenados.pdf" download target="_blank" rel="noopener">⬇ Datos ordenados (PDF)</a></div><p class="sub">📎 Los archivos PDF (Formulario, Ejercicios y Datos ordenados) deben acompañar a este HTML en la carpeta <b>PDF/</b>; si abres solo el HTML, los botones de descarga no funcionarán.</p>`;

const _hi = regress(EJ.hierro.x, EJ.hierro.y), _ti = regress(EJ.tienda.x, EJ.tienda.y), _dd = buildDist(DATA.calif, { k: 10, conv: 'semiD' }), _gg = groupedStats(_dd);
const _rv = (pg, titulo, dice, es, nota = '') => `<tr><td><b>${pg}</b></td><td><b>${titulo}</b><br><span class="sub">${nota}</span></td><td class="bad">${dice}</td><td class="good">${es}</td></tr>`;
const REVISION = `
<p>Revisé las cuentas del cuadernillo con un programa y las comparé con los datos reales del grupo X. Estas son las diferencias que encontré; en todas las páginas de esta guía uso los valores corregidos. <b>El número de página es el impreso en el PDF.</b></p>
<div class="note">Convención usada: intervalos $(a,b]$ con el primero cerrado $[a,b]$, como en las tablas del cuadernillo. Punto decimal en todo el texto.</div>
<div class="tw"><table class="tb rev"><thead><tr><th>Pág.</th><th>Tema</th><th>Dice</th><th>Debe decir</th></tr></thead><tbody>
${_rv('12 y 16', 'Tabla de 10 clases de calificaciones', '$f$: 75–80 = 9, 80–85 = 10, 85–90 = 5, 90–95 = 6; 11.66 %', '$f$: 10, 9, 6, 5 (con los 60 datos); $7/60=11.67\\,\\%$', 'Los dos pares de frecuencias están intercambiados.')}
${_rv('17', 'Frecuencia acumulada', '$F$(≤80) = 37 y $F$(≤90) = 52; «mayor pendiente 70–75»', '38 y 53 (coincide con la tabla de la pág. 18); mayor pendiente en 75–80', 'Mayor pendiente = clase con más datos ($f=10$).')}
${_rv('21', 'Resumen de medidas', 'Calificaciones: mediana $(75+78)/2$. Estatura: 7 653/47 = 162.83, $Me=x_{24}=163$, modas 154, 160, 164', 'Mediana $(76+77)/2=76.5$. Estatura: $7\\,643/47=162.62$, $Me=162$, modas 154, 156, 160 y 164', 'La primera fila de la pág. 21 sí estaba bien; la tabla siguiente la contradice.')}
${_rv('25', 'Media de datos ordenados', '$4\\,515/60=75.25$ (y fórmula agrupada con $n-1$)', 'Con los 60 datos $\\bar x=4\\,526/60=75.43$. Agrupada: $\\dfrac{\\sum f x_m}{n}$ (se divide entre $n$): ' + fc(sum(_dd.f.map((v, i) => v * _dd.xm[i])), 0) + '/60 = ' + fc(_gg.mean, 2), 'Con las frecuencias correctas $\\sum f x_m=4\\,520$, no 4 515.')}
${_rv('26', 'Mediana agrupada', '$75+\\frac{30-28}{9}\\,5=76.11$ (y otra versión 75.61 con $L=74.5$)', '$75+\\dfrac{30-28}{10}\\,5=\\mathbf{76}$', 'La clase mediana tiene $f=10$. Con $L=74.5$ se mezclaban fronteras con intervalos $(a,b]$.')}
${_rv('27–28', 'Moda agrupada', '$80+\\frac{1}{1+5}\\,5=80.83$ y $79.5+\\frac16\\,5=80.33$ (con $L_i=75$ anotado)', 'Clase modal $(75,80]$: $d_1=10-8=2$, $d_2=10-9=1$ → $75+\\dfrac{2}{3}\\,5=\\mathbf{78.33}$', 'El valor 78.3 aparece anotado en la pág. 27, pero el cálculo impreso usaba otra clase.')}
${_rv('30', 'Moda, clases de igual amplitud', '$66+\\frac{27}{18+27}\\,3=67.8$', '$66+\\dfrac{42-18}{(42-18)+(42-27)}\\,3=66+\\dfrac{24}{39}\\,3=\\mathbf{67.85}$', 'El denominador debe ser $24+15=39$.')}
${_rv('31', 'Moda, clases de distinta amplitud', 'Ejemplo: 6.33. Ejercicio: clase $[67,71)$ y moda 67.8', 'Ejemplo: $5+\\frac{7}{7+4}\\,2=\\mathbf{6.27}$. Ejercicio: la clase modal es $[71,73)$ (altura 13.5, no 10.5): $Mo=71+\\dfrac{3}{3+9.5}\\,2=\\mathbf{71.48}$', 'Con amplitudes distintas la moda se busca por <b>altura</b> $h=f/c$, no por frecuencia. Además $5/3=1.67$, no 1.6.')}
${_rv('33–36', 'Desviación y varianza', 'Tabla con $f=3,4,6,7,8,10,9,6,5,2$; $DM=9.7$, $S^2=136.2$, $S=11.7$; fórmula impresa con $n-1$ pero calculada con $n$', 'Con $f=3,3,7,7,8,10,9,6,5,2$: $DM=' + fc(_gg.dm, 2) + '$, $\\sigma^2=' + fc(_gg.varP, 2) + '$, $\\sigma=' + fc(_gg.sdP, 2) + '$ (muestral $s^2=' + fc(_gg.varS, 2) + '$)', 'La pág. 36 daba 128.66 porque redondeaba la media a 75.3. Con la media exacta ambos modelos coinciden: $' + fc(_gg.varAlt, 2) + '$.')}
${_rv('37', 'Distribución simétrica', '$\\bar x=\\dfrac{2\\,800}{60}$', '$\\bar x=\\dfrac{2\\,800}{56}=50$ ($n=56$)', 'Los resultados $\\sigma^2=446.4$ y $DM=16.8$ sí son correctos.')}
${_rv('42', 'Tabla de contingencia (zurdos y diestros)', '35 alumnos, 4 zurdos y 26 diestros; diestros 74.2 %', 'Con 4 zurdos y 26 diestros el total es 30 (o con 35 alumnos son 31 diestros). Además $26/35=74.3\\,\\%$', 'Los datos no cuadran: corrige uno de los números.')}
${_rv('43', '«Sudoku» de frecuencias', 'Total general 200', 'Total general <b>180</b>: A = 20, B = 40, C = 25, D = 100, E = 55', 'Con 200 no existe solución: la fila da $E=55$ y la columna $E=75$.')}
${_rv('49', 'Recta de Pearson (niños)', '$b=-13.1233$', '$b=-13.1213$ (con $m$ sin redondear)', 'Al redondear $m$ a 4 decimales antes de calcular $b$ se acumula error.')}
${_rv('50', 'Tienda de descuento', '$r=-3745/3202=1.169$; $b=53.81$; $\\hat y(20)=25.61$', '$r=\\dfrac{-3745}{\\sqrt{2660\\cdot5862}}=\\mathbf{' + fc(_ti.r, 4) + '}$; $b=' + fc(_ti.b, 2) + '$; $\\hat y(20)=' + fc(_ti.m * 20 + _ti.b, 2) + '$', 'Un $r$ nunca puede ser mayor que 1 en valor absoluto: era una señal de error.')}
${_rv('52', 'Densidad y hierro', '$\\sum x^2$ con 7.8; $n\\sum x^2-(\\sum x)^2=0.64$; $r=1.184$; $m=14.23$ y luego 14.28; $b=-13.1$; densidad $x=\\frac{14.28}{31}-13.1=15.27$', '$2.8^2=7.84$; $5(48.88)-(15.6)^2=1.04$; $r=\\dfrac{14.8}{\\sqrt{1.04\\cdot256}}=\\mathbf{' + fc(_hi.r, 4) + '}$; $m=' + fc(_hi.m, 4) + '$; $b=' + fc(_hi.b, 2) + '$; $x=\\dfrac{31-b}{m}=' + fc((31 - _hi.b) / _hi.m, 2) + '$ (regresión de $x$ sobre $y$: ' + fc(_hi.m2 * 31 + _hi.b2, 2) + ')', 'Para estimar la densidad conviene la recta de $x$ sobre $y$; da un valor muy parecido porque $r$ es alto.')}
${_rv('57', 'Percentiles del soporte técnico', 'Lista ordenada con 11 datos (sin el 25) pero $N=12$', 'Lista: 12, 15, 16, 18, 20, 22, 24, <b>25</b>, 28, 30, 32, 55', 'Los resultados $Q_1=16.5$, $Q_2=23$, $Q_3=29.5$ sí son correctos; el 55 es atípico (barda superior 49.0 = 29.5 + 1.5·13; la inferior es −3.0).')}
${_rv('61', 'Tres monedas: dos soles', '$\\{(a,s,s),(a,s,s),(s,a,s),(s,s,a)\\}$', '$\\{(a,s,s),(s,a,s),(s,s,a)\\}$ (3 elementos)', 'Un resultado estaba repetido.')}
${_rv('69', 'Tres caballos', 'Se plantea «$A=2B$» y «$2A=B$»', 'Sólo $A=2B$ y $B=3C$', 'Con $2A=B$ las ecuaciones se contradicen; el resultado $6/10,\\,3/10,\\,1/10$ sí es correcto.')}
</tbody></table></div>
<h4>Otros ajustes de formato</h4>
<ul><li>Se unificó el punto decimal (México) y la notación $\\bar x$, $Me$, $Mo$, $\\sigma^2$, $s^2$.</li><li>Se aclara cuándo dividir entre $n$ (población) y entre $n-1$ (muestra).</li><li>Los problemas por carrera usan <b>datos ilustrativos</b> creados para practicar.</li></ul>`;

'use strict';
/* =====================================================================
   ARRANQUE
   ===================================================================== */
/* ---------- Profundización v2 (resumen del Paquete Didáctico Ampliado CCH 2024) ---------- */
const PROF = {
  u1: `<div class="grid2" style="gap:14px">
<div class="pn flat sage"><h3>📘 Escalas de medición</h3><p><b>Nominal:</b> categorías sin orden (color, carrera). <b>Ordinal:</b> categorías con orden (nivel bajo / medio / alto). <b>Intervalo:</b> números con cero arbitrario (temperatura en °C). <b>Razón:</b> cero real (estatura, tiempo, ingreso). <i>Ejemplo:</i> el color favorito es nominal; la estatura es de razón.</p></div>
<div class="pn flat sky"><h3>🧪 Tipos de estudio y muestreo</h3><p><b>Levantamiento:</b> se observa lo que ocurre (encuesta, medición). <b>Experimentación:</b> se provoca una condición y se mide el efecto. <b>MAS:</b> cada elemento tiene la misma probabilidad de ser elegido: numera la población y usa la tabla de números aleatorios del Apéndice. <b>Sistemático:</b> uno de cada $k$ en una lista, empezando al azar. <b>Estratificado:</b> se sortea dentro de cada grupo (turnos, semestres). <b>Conglomerados:</b> se sortean grupos completos. <b>Sesgo de selección:</b> encuestar solo en la biblioteca o solo a voluntarios favorece a una parte.</p><p><i>Ejemplo:</i> $N=40$, $n=8$: con el renglón 1 del Apéndice salen 24, 27, 36, 35, 04, 02, 05, 10 → $\\hat p=5/8=0.63$ frente a $p=24/40=0.60$. Ninguna muestra tiene que coincidir con la población: la diferencia es variabilidad muestral.</p></div>
<div class="pn flat amber"><h3>🗂️ Tablas agrupadas</h3><p>Rango $R=\\text{máx}-\\text{mín}$ · $k\\approx 1+3.32\\log_{10} n$ (Sturges, entre 5 y 15 clases) · amplitud $A=R/k$, redondeada <b>hacia arriba</b>. Columnas: $f$, $fr=f/n$, $F$ (acumulada), $Fr=F/n$ y marca de clase $x_m=(L_i+L_s)/2$. <i>Ejemplo:</i> 30 tiempos de traslado, $R=59$, $k=6$, $A=10$: clases $[8,18)$, $[18,28)$…; la clase modal es $[18,28)$ con $f=9$; $\\sum f=30$ ✓ y la última $F=n$ ✓.</p></div>
<div class="pn flat coral"><h3>📊 Gráficas y forma</h3><p><b>Circular:</b> ángulo $=(f/n)\\cdot 360°$; solo si las partes forman un todo (Ingeniería $12/40 → 108°$; los 5 ángulos suman $360°$ ✓). <b>Puntos:</b> un punto por dato. <b>Polígono:</b> une las marcas de clase. <b>Ojiva:</b> une los límites superiores con $F$; ahí se lee la mediana (50%). <b>Forma:</b> simétrica ($\\bar x\\approx Me\\approx Mo$), sesgada a la derecha ($\\bar x>Me$, cola a valores altos, como los ingresos) o a la izquierda ($\\bar x<Me$), bimodal (dos picos = dos grupos mezclados).</p></div>
</div>`,
  u2: `<div class="grid2" style="gap:14px">
<div class="pn flat sage"><h3>📘 Tres tipos de porcentaje</h3><p>En una tabla de contingencia: <b>por renglón</b> (celda / total del renglón: compara perfiles), <b>por columna</b> (celda / total de la columna) y <b>del total</b> (celda / $N$). <i>Ejemplo:</i> turno × transporte, $n=140$: matutino-público $45/80=56.25\\%$ por renglón, $45/75=60\\%$ por columna y $45/140=32.14\\%$ del total. Camina: $18.75\\%$ en la mañana contra $33.33\\%$ en la tarde → los perfiles difieren: indicio de relación. Cada renglón (y cada columna) de porcentajes suma $100\\%$ ✓.</p></div>
<div class="pn flat sky"><h3>📈 $r^2$ y residuos</h3><p><b>Residuo:</b> $e=y-\\hat y$ (observado menos predicho); la recta de mínimos cuadrados hace mínima $\\sum e^2$. <b>Pendiente</b> $b$: cuánto cambia $\\hat y$ en promedio por cada unidad de $x$ (mismo signo que $r$). <b>Ordenada</b> $a$: $\\hat y$ cuando $x=0$; solo se interpreta si $x=0$ tiene sentido. <b>$r^2$:</b> proporción de la variabilidad de $y$ que explica la recta. <i>Ejemplo:</i> horas de sueño y errores, $r\\approx -0.996$, $\\hat y=18.03-1.54x$, $r^2\\approx 0.99$: la recta explica el 99% de la variación; por cada hora más de sueño, 1.54 errores menos en promedio. Guía orientativa: $|r|$ 0–0.30 débil · 0.30–0.70 moderada · 0.70–1 fuerte.</p></div>
<div class="pn flat amber"><h3>⚠️ Errores comunes</h3><p>Comparar frecuencias absolutas de grupos de distinto tamaño (compara porcentajes del mismo tipo). Interpretar $a$ cuando $x=0$ está lejos de los datos. Creer que $r=-0.99$ es «casi sin relación» (el signo solo da el sentido). Afirmar que $x$ causa $y$ solo porque $r$ es alto, o predecir muy fuera del rango de $x$ (extrapolar).</p></div>
</div>`,
  u3: `<div class="grid2" style="gap:14px">
<div class="pn flat sage"><h3>📘 Experimentos y espacio muestral</h3><p><b>Determinista:</b> en las mismas condiciones siempre da lo mismo (hervir agua a 100 °C). <b>Aleatorio:</b> se conocen los resultados posibles, no cuál saldrá (lanzar un dado). El <b>espacio muestral</b> $S$ es el conjunto de todos los resultados; un <b>evento</b> es un subconjunto de $S$. <b>Simple:</b> un resultado, $\\{6\\}$. <b>Compuesto:</b> varios, $\\{2,4,6\\}$. <b>Seguro:</b> $S$, $P=1$. <b>Imposible:</b> $\\varnothing$, $P=0$ (suma 13 con dos dados). Escala: 0 imposible · $\\frac{1}{4}$ poco probable · $\\frac{1}{2}$ tan probable como no · $\\frac{3}{4}$ muy probable · 1 seguro. <i>Ley de los grandes números:</i> al repetir muchas veces, la frecuencia relativa se acerca a la probabilidad.</p></div>
<div class="pn flat sky"><h3>🔀 Operaciones entre eventos</h3><p><b>Unión</b> $A\\cup B$: ocurre A, B o ambos. <b>Intersección</b> $A\\cap B$: ocurren los dos. <b>Complemento</b> $A^c$: no ocurre A. <b>Excluyentes:</b> $A\\cap B=\\varnothing$ (no pueden ocurrir juntos). $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$; si son excluyentes, la resta desaparece. <i>Ejemplo (tabla):</i> 200 estudiantes, 80 deporte (D), 60 música (M), 30 ambas: $P(D\\cup M)=80/200+60/200-30/200=11/20=0.55$; $P(\\text{ninguna})=1-11/20=9/20=0.45$; $P(\\text{solo D})=50/200=1/4$.</p></div>
<div class="pn flat amber"><h3>🌳 Árbol y probabilidad total</h3><p>Cada rama lleva la probabilidad <b>condicional</b> de esa etapa; la conjunta de un camino es el producto de sus ramas; la probabilidad total de un evento es la suma de los caminos que terminan en él. <i>Ejemplo:</i> llueve con $P=0.30$; si llueve, llegar tarde tiene $P=0.40$; si no, $0.10$. $P(T)=(3/10)(2/5)+(7/10)(1/10)=19/100=0.19$. Y al revés: si llegó tarde, $P(\\text{llovió}\\mid\\text{tarde})=12/19\\approx 0.63$. <b>Independencia desde una tabla:</b> $P(D\\cap M)=3/20=0.15 \\ne P(D)P(M)=3/25=0.12$ → D y M <b>no</b> son independientes.</p></div>
<div class="pn flat coral"><h3>🧮 Conteo</h3><p><b>Multiplicativo:</b> $m$ formas y luego $n$ formas → $m\\cdot n$ (3 playeras × 4 pantalones = 12). <b>Permutaciones</b> (importa el orden): $P(n,k)=n!/(n-k)!$. <b>Combinaciones</b> (no importa): $C(n,k)=n!/[k!(n-k)!]$, $0!=1$. <i>Ejemplo:</i> presidente y secretario entre 10: $P(10,2)=90$; 2 representantes iguales: $C(10,2)=45$. Comité de 3 con 6 mujeres y 4 hombres, exactamente 2 mujeres: $C(6,2)C(4,1)/C(10,3)=60/120=1/2$.</p></div>
</div>`
};
/* ---------- Apéndice v2: tablas generadas por JS (A6 combinaciones, A7 números aleatorios) ---------- */
function apendiceHTML() {
  const ks = Array.from({ length: 11 }, (_, k) => String(k));
  const combRows = [];
  for (let n = 0; n <= 10; n++) { const cells = [`<b>${n}</b>`]; for (let k = 0; k <= 10; k++) cells.push(k <= n ? String(nCr(n, k)) : '—'); combRows.push(tr(cells)); }
  const r = rng(2026), randRows = [];
  for (let i = 0; i < 10; i++) { const groups = []; for (let j = 0; j < 10; j++) { let g = ''; for (let d = 0; d < 5; d++) g += Math.floor(r() * 10); groups.push(g); } randRows.push(tr([`<b>${i + 1}</b>`, ...groups])); }
  return `<p class="sub">Tablas generadas por el propio cuaderno (no copiadas a mano): las combinaciones se calculan con $C(n,k)=\\frac{n!}{k!(n-k)!}$ y los números aleatorios con semilla fija 2026, así que siempre salen los mismos y puedes repetir el ejercicio.</p>
<h3>A6 · Factoriales y combinaciones $C(n,k)$</h3>
<p class="sub">Para $k>10$ usa la simetría $C(n,k)=C(n,n-k)$. Ejemplo: $C(15,12)=C(15,3)=455$.</p>
${tbl(['n', ...ks], [tr(['<b>n!</b>', '1', '1', '2', '6', '24', '120', '720', '5040', '40320', '362880', '3628800'])])}
${tbl(['n / k', ...ks], combRows)}
<h3>A7 · Tabla de números aleatorios</h3>
<p><b>Uso (muestreo aleatorio simple):</b> 1) numera la población del 01 al $N$; 2) elige un renglón al azar; 3) lee los dígitos en grupos del tamaño necesario (dos dígitos si $N\\le 99$); 4) descarta los números fuera de rango, el 00 y los repetidos hasta completar $n$.</p>
${tbl(['Renglón', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], randRows)}`;
}
ACT.prof = el => { const u = el.dataset.u, n = { u1: '1', u2: '2', u3: '3' }[u]; openModal('🔎 Profundización · Unidad ' + n + (n === '1' ? ' — Una variable' : n === '2' ? ' — Datos bivariados' : ' — Azar y probabilidad'), PROF[u] || '', true); };
ACT.apendice = () => openModal('📊 Apéndice · Tablas de referencia', apendiceHTML(), true);

ACT.formulas = () => openModal('Formulario completo', FORMULARIO, true);
ACT.revision = () => openModal('Notas de revisión del cuadernillo', REVISION, true);
ACT.reset = () => {
  if (!confirm('¿Borrar tu avance, tus encuestas y tus datos guardados en este navegador?')) return;
  try { Object.keys(localStorage).filter(k => k.startsWith('cuadEst1:')).forEach(k => localStorage.removeItem(k)); } catch (e) { }
  location.hash = '#inicio'; location.reload();
};
window.addEventListener('DOMContentLoaded', () => {
  let modo = 'libreta'; try { modo = localStorage.getItem('cuadEst1:modo') || 'libreta'; } catch (e) { }
  setModo(modo === 'limpio' ? 'limpio' : 'libreta');
  const sc = document.getElementById('scrim'); if (sc) sc.addEventListener('click', closeRail);
  buildSearchIndex(); wireSearch('gsearch', 'gsearch-r'); wireSearch('gsearch2', 'gsearch2-r');
  window.addEventListener('resize', syncScrim);
  buildRail();
  if (!location.hash) history.replaceState(null, '', '#inicio'); // replaceState no dispara hashchange: evita el doble route()
  route();
});
document.addEventListener('DOMContentLoaded', () => { math(document.body); if (!window.renderMathInElement) katexWarn(); });


