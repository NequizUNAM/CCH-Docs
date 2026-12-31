/* Código de cuadernillo_estadistica2.html, separado del HTML para que el navegador lo guarde y no lo vuelva a compilar en cada visita. Autor: Pedro Nequiz · 2026 */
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

/* ---------- aleatoriedad reproducible ---------- */
const rng = (seed = 1) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuf = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

'use strict';
/* =====================================================================
   NÚCLEO 2 (funciones puras): normal, binomial, Poisson, FDP, muestreo, intervalos y contrastes
   ===================================================================== */
/* ---------- normal estándar ---------- */
function Phi(x) {            // Hart (1968), precisión ~1e-15
  const xa = Math.abs(x); let c;
  if (xa > 37) c = 0;
  else {
    const e = Math.exp(-xa * xa / 2);
    if (xa < 7.07106781186547) {
      let b = 3.52624965998911e-2 * xa + 0.700383064443688;
      b = b * xa + 6.37396220353165; b = b * xa + 33.912866078383; b = b * xa + 112.079291497871; b = b * xa + 221.213596169931; b = b * xa + 220.206867912376;
      c = e * b;
      b = 8.83883476483184e-2 * xa + 1.75566716318264;
      b = b * xa + 16.064177579207; b = b * xa + 86.7807322029461; b = b * xa + 296.564248779674; b = b * xa + 637.333633378831; b = b * xa + 793.826512519948; b = b * xa + 440.413735824752;
      c = c / b;
    } else { let b = xa + 0.65; b = xa + 4 / b; b = xa + 3 / b; b = xa + 2 / b; b = xa + 1 / b; c = e / b / 2.506628274631; }
  }
  return x > 0 ? 1 - c : c;
}
const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
function zInv(p) {           // Acklam + un paso de Halley
  if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00],
    b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01],
    c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00],
    d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00], pl = 0.02425;
  let x;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p <= 1 - pl) { const q = p - 0.5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  else { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  const e = Phi(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
  return x - u / (1 + x * u / 2);
}
const zCrit = conf => ({ 0.9: 1.645, 0.95: 1.96, 0.99: 2.576 })[conf] ?? zInv(1 - (1 - conf) / 2); // z_{α/2} de la tabla del cuaderno (1.645/1.96/2.576); otros niveles usan zInv exacto
const normP = (a, b, mu = 0, s = 1) => Phi((b - mu) / s) - Phi((a - mu) / s);

/* ---------- binomial y Poisson ---------- */
const _lf = [0, 0];
const lnFact = n => { for (let i = _lf.length; i <= n; i++) _lf[i] = _lf[i - 1] + Math.log(i); return _lf[n]; };
function binPmf(n, k, p) {
  if (k < 0 || k > n) return 0; if (p === 0) return k === 0 ? 1 : 0; if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
const binDist = (n, p) => Array.from({ length: n + 1 }, (_, k) => binPmf(n, k, p));
const binCdf = (n, k, p) => { let s = 0; for (let i = 0; i <= Math.min(k, n); i++) s += binPmf(n, i, p); return Math.min(1, s); };
const poiPmf = (k, l) => k < 0 ? 0 : Math.exp(-l + k * Math.log(l) - lnFact(k));
const poiCdf = (k, l) => { let s = 0; for (let i = 0; i <= k; i++) s += poiPmf(i, l); return Math.min(1, s); };

/* ---------- FDP discreta a partir de pares [x, p] ---------- */
function fdpFrom(pairs) {      // pairs: [[x, p], ...] o [[x, p, etiqueta], ...] (etiqueta = resultado del espacio muestral; ver homologacion item 16 sobre fdpTable)
  const m = new Map(); pairs.forEach(([x, p]) => m.set(x, (m.get(x) || 0) + p));
  const xs = [...m.keys()].sort((a, b) => a - b), ps = xs.map(x => m.get(x));
  const mu = sum(xs.map((x, i) => x * ps[i])), ex2 = sum(xs.map((x, i) => x * x * ps[i]));
  const F = []; let a = 0; ps.forEach(p => F.push(a += p));
  const groups = {}, hasLab = pairs.length > 0 && pairs.every(([, , lab]) => lab != null && lab !== '');
  if (hasLab) pairs.forEach(([x, p, lab]) => (groups[x] = groups[x] || []).push({ lab, p }));
  return { xs, ps, F, mu, ex2, varz: ex2 - mu * mu, sd: Math.sqrt(Math.max(0, ex2 - mu * mu)), tot: sum(ps), groups, hasLab };
}
/* enumera todas las sucesiones de una lista de "etapas" (cada etapa: [[etiqueta, prob], ...]) */
function enumSeq(stages) {
  let out = [['', 1]];
  stages.forEach(st => { out = out.flatMap(([l, p]) => st.map(([a, q]) => [l + a, p * q])); });
  return out;
}
/* combinaciones sin reemplazo: elementos [valor,...]; devuelve pares ordenados con prob uniforme */
function drawsNoRepl(items, k) {
  const out = [];
  const rec = (pre, rest, p) => {
    if (pre.length === k) { out.push([pre, p]); return; }
    rest.forEach((it, i) => rec([...pre, it], [...rest.slice(0, i), ...rest.slice(i + 1)], p / rest.length));
  };
  rec([], items, 1); return out;
}
/* fracción exacta de un número "bonito" (para mostrar 0.2 como 1/5, etc.) */
function toFrac(x, maxD = 5000) {
  for (let d = 1; d <= maxD; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-10) return [n, d]; }
  return null;
}
const pf = x => { const f = toFrac(x); return f && f[1] > 1 && f[1] <= 4096 ? `\\frac{${f[0]}}{${f[1]}}` : fc(x, 4); };

/* ---------- distribución muestral de la media (n=2, con reemplazo) ---------- */
function sampMeanDist(xs, ps, n) {
  let cur = [[0, 1]];
  for (let i = 0; i < n; i++) cur = cur.flatMap(([s, p]) => xs.map((x, j) => [roundTo(s + x, 9), p * ps[j]]));
  return fdpFrom(cur.map(([s, p]) => [roundTo(s / n, 9), p]));
}

/* ---------- inferencia ---------- */
function ciProp(x, n, conf) {
  const ph = x / n, z = zCrit(conf), se = Math.sqrt(ph * (1 - ph) / n), E = z * se;
  return { ph, z, se, E, lo: ph - E, hi: ph + E, np: n * ph, nq: n * (1 - ph) };
}
function ciMean(xb, s, n, conf) {
  const z = zCrit(conf), se = s / Math.sqrt(n), E = z * se; return { xb, z, se, E, lo: xb - E, hi: xb + E };
}
/* contraste: tail = 'two' | 'right' | 'left' */
function pValue(z, tail) { return tail === 'two' ? 2 * (1 - Phi(Math.abs(z))) : tail === 'right' ? 1 - Phi(z) : Phi(z); }
function critZ(alpha, tail) { return tail === 'two' ? zInv(1 - alpha / 2) : tail === 'right' ? zInv(1 - alpha) : zInv(alpha); }
function testProp(x, n, p0, alpha, tail) {
  const ph = x / n, se = Math.sqrt(p0 * (1 - p0) / n), z = (ph - p0) / se, pv = pValue(z, tail), zc = critZ(alpha, tail);
  const rej = tail === 'two' ? Math.abs(z) > Math.abs(zc) : tail === 'right' ? z > zc : z < zc;
  return { ph, se, z, pv, zc, rej, np0: n * p0, nq0: n * (1 - p0) };
}
function testMean(xb, mu0, s, n, alpha, tail) {
  const se = s / Math.sqrt(n), z = (xb - mu0) / se, pv = pValue(z, tail), zc = critZ(alpha, tail);
  const rej = tail === 'two' ? Math.abs(z) > Math.abs(zc) : tail === 'right' ? z > zc : z < zc;
  return { se, z, pv, zc, rej };
}
/* muestreo aleatorio de distribuciones de población (con parámetros conocidos) */
const POPS = {
  unif: { n: 'Uniforme (0 a 10)', mu: 5, sd: 10 / Math.sqrt(12), gen: r => r() * 10, lo: 0, hi: 10 },
  expo: { n: 'Muy sesgada (exponencial, media 3)', mu: 3, sd: 3, gen: r => -3 * Math.log(1 - r()), lo: 0, hi: 15 },
  bimo: { n: 'Dos picos (bimodal)', mu: 5, sd: Math.sqrt(9 + .36), gen: r => { const g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return (r() < .5 ? 2 : 8) + .6 * g(); }, lo: -1, hi: 11 },
  norm: { n: 'Normal (μ = 5, σ = 2)', mu: 5, sd: 2, gen: r => 5 + 2 * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), lo: -2, hi: 12 }
};
const skewOf = a => { const m = mean(a), s = Math.sqrt(mean(a.map(x => (x - m) ** 2))); return s ? mean(a.map(x => ((x - m) / s) ** 3)) : 0; };

'use strict';
/* =====================================================================
   UI: utilidades DOM, almacenamiento, modales, router, ejercicios con pasos, gráficas SVG
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('cuadEst2:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cuadEst2:' + k, JSON.stringify(v)); } catch (e) { } }
};
const S = { visited: store.get('visited', {}), revealed: store.get('revealed', {}) };
const ACT = {};                       // acciones data-act
const PAGES = [];                     // registro de páginas
const TH = {};                        // diccionario de teoría (modales)
let uid = 0; const nid = p => (p || 'u') + (++uid);

function math(el) {
  if (!el) return;
  if (!window.renderMathInElement) return;
  nfPrep(el); waveTables(el);
  try { renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, strict: 'ignore', trust: c => c.command === '\\htmlClass' }); } catch (e) { }
  moneyFix(el);
}
/* «§» se usa en los textos para el signo de pesos, para que KaTeX no lo confunda con una fórmula */
function moneyFix(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), ns = [];
  while (w.nextNode()) { const n = w.currentNode; if (n.nodeValue.includes('§')) ns.push(n); }
  ns.forEach(n => { const fr = document.createDocumentFragment(); n.nodeValue.split('§').forEach((t, i) => { if (i) { const sp = document.createElement('span'); sp.className = 'usd'; sp.textContent = '$'; fr.appendChild(sp); } if (t) fr.appendChild(document.createTextNode(t)); }); n.replaceWith(fr); });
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



/* ---------- tablas: ola de color por columnas (como en Correlación lineal) ---------- */
const WV_COL = ['#1c7ed6', '#e8590c', '#7048e8', '#f08c00', '#2f9e44', '#0c8599', '#e03131'];
function waveTables(el) {
  $$('table.tb:not(.wv):not(.ctab)', el).forEach(t => { const rs = t.rows; if (rs.length > 45) return; t.classList.add('wv');
    [...rs].forEach((r, i) => [...r.cells].forEach((c, j) => { c.style.setProperty('--ci', j); c.style.setProperty('--ri', i); c.style.setProperty('--mc', WV_COL[j % WV_COL.length]); })); });
}
/* ---------- fracción ⇄ decimal (2 decimales) en probabilidad/FDP ---------- */
const NF_PAGES = ['u1-va','u1-fdp','u1-esp','u1-bin','u1-poi','u1-cont','u1-nor','u4-banco']; // v2: + continuas y normal
const nfDec = (a, b) => { const v = a / b; if (!isFinite(v)) return a + '/' + b; if (Number.isInteger(v)) return String(v); const r = v.toFixed(2); return (+r === 0) ? String(+v.toPrecision(2)) : r; };
const NF_RE = /\\([dt]?)frac\s*(?:\{\s*(-?\d+)\s*\}|(\d))\s*(?:\{\s*(\d+)\s*\}|(\d))/g;
function nfPrep(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.nodeValue.indexOf('frac') >= 0 && n.nodeValue.indexOf('$') >= 0 && !(n.parentElement && n.parentElement.closest('.katex,script,style,textarea'))) ? 1 : 3 });
  const ns = []; while (w.nextNode()) ns.push(w.currentNode);
  ns.forEach(n => { n.nodeValue = n.nodeValue.replace(NF_RE, (m, t, a1, a2, b1, b2) => { const a = +(a1 != null ? a1 : a2), b = +(b1 != null ? b1 : b2); return b ? `\\htmlClass{nf-f}{${m}}\\htmlClass{nf-d}{${nfDec(a, b)}}` : m; }); });
}
const nfSet = on => { document.body.classList.toggle('dec', on); try { localStorage.setItem('cuadEst2:nf', on ? '1' : '0'); } catch (e) { } $$('[data-act=nf]').forEach(x => x.setAttribute('aria-pressed', on ? 'true' : 'false')); };
ACT.nf = () => { nfSet(!document.body.classList.contains('dec')); toast(document.body.classList.contains('dec') ? 'Resultados en decimales (2 cifras). Solo cambian las fracciones numéricas.' : 'Resultados en fracciones'); };
const nfPage = id => { const st = $('#stage'); if (!st) return; const on = NF_PAGES.includes(id); st.toggleAttribute('data-nf', on); $$('[data-act=nf]').forEach(x => x.hidden = !on); };
document.addEventListener('DOMContentLoaded', () => { let v = '0'; try { v = localStorage.getItem('cuadEst2:nf') || '0'; } catch (e) { } nfSet(v === '1'); });

/* ---------- modal ---------- */
function openModal(title, html, wide) {
  openModal.prev = document.activeElement;
  const o = $('#ov'); $('#dlg').className = 'dlg' + (wide ? ' wide' : '');
  $('#dlg-t').textContent = title; const b = $('#dlg-b'); b.innerHTML = html; math(b); wireModalExtras(b);
  o.classList.add('on'); b.scrollTop = 0; document.body.style.overflow = 'hidden';
}
function closeModal() { $('#ov').classList.remove('on'); document.body.style.overflow = ''; const f = openModal.prev; if (f && f.focus && document.contains(f)) f.focus(); }
ACT.th = el => { const t = TH[el.dataset.k]; if (t) openModal(t.t, t.h, t.wide); };
ACT['esp-sim'] = () => { closeModal(); if (location.hash !== '#u1-esp') location.hash = '#u1-esp'; setTimeout(() => { const b = document.querySelector('[data-act="tab"][data-t="sim"]'); if (b) b.click(); }, 500); }; // ítem 5b: del modal de Esperanza a la simulación (pestaña 2)
let JG_N = 0, JG_TOT = 0; // ítem 6: simulación del juego de dados (promedio de ganancia neta)
ACT['jg-sim'] = el => {
  const n = parseInt(el.dataset.n || '10', 10);
  for (let i = 0; i < n; i++) { const d1 = 1 + Math.floor(Math.random() * 6), d2 = 1 + Math.floor(Math.random() * 6); JG_TOT += (d1 + d2 === 7) ? 40 : -10; JG_N++; }
  const r = document.getElementById('jg-sim-r'); if (!r) return;
  r.innerHTML = `Juegos: ${JG_N} · ganancia acumulada: ${JG_TOT} · promedio por juego: ${(JG_TOT / JG_N).toFixed(2)} (la teoría dice $E[G]=-\\frac{5}{3}\\approx -1.67$).`;
  math(r);
};
ACT['jg-reset'] = () => { JG_N = 0; JG_TOT = 0; const r = document.getElementById('jg-sim-r'); if (!r) return; r.innerHTML = 'Aún no hay juegos simulados. La teoría dice $E[G]=-\\frac{5}{3}\\approx -1.67$.'; math(r); };
/* ---------- ítem 3: interactivo del modal de intervalos (deslizador de x + mini-ejercicio) ---------- */
function wireModalExtras(b) {
  const g = $('#int-g', b); if (!g) return;
  const xs = [0, 1, 2], F = [0.5, 0.8, 1];
  const xPix = v => 48 + (v + 1.1) / 4.2 * (600 - 48 - 18);
  const draw = v => { g.innerHTML = svgStep(xs, F).replace('</svg>', `<line x1="${xPix(v)}" x2="${xPix(v)}" y1="18" y2="236" stroke="#E4572E" stroke-width="2" stroke-dasharray="5 3"/><text x="${xPix(v)}" y="14" text-anchor="middle" style="font:700 12px sans-serif;fill:#E4572E">x = ${v}</text></svg>`); };
  const out = $('#int-out', b), sl = $('#int-x', b), xv = $('#int-xv', b);
  const upd = () => {
    const v = parseFloat(sl.value); xv.textContent = v;
    const Fv = v < 0 ? 0 : v < 1 ? 0.5 : v < 2 ? 0.8 : 1;
    const inter = v < 0 ? '$x<0$' : v < 1 ? '$[0,1)$' : v < 2 ? '$[1,2)$' : '$[2,\\infty)$';
    let h = `Estás en el escalón ${inter}: $F(${v})=${Fv}$.`;
    if (v === 0 || v === 1 || v === 2) { const Fm = v === 0 ? 0 : v === 1 ? 0.5 : 0.8; h += ` En el salto de $x=${v}$: círculo relleno ● $F(${v})=${Fv}$ (incluido) y círculo en blanco ○ $F(${v}^-)=${Fm}$ (no incluido).`; }
    out.innerHTML = h; math(out); draw(v);
  };
  sl.oninput = upd; upd();
}
ACT.intq = el => {
  const box = document.getElementById(el.dataset.q); if (!box) return;
  box.innerHTML = el.dataset.fb; box.classList.remove('sub'); box.classList.add(el.dataset.ok === '1' ? 'okb' : 'warn');
  math(box);
};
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
  if (e.key === 'Escape') { closeModal(); closeRail(); }
  if ((e.target.tagName || '') .match(/INPUT|TEXTAREA|SELECT/)) return;
  if ($('#ov').classList.contains('on')) return;
  if (e.key === 'ArrowRight') go(+1); if (e.key === 'ArrowLeft') go(-1);
});

/* ---------- ejercicios: enunciado visible, cada apartado se resuelve paso a paso al pulsar su botón ---------- */
const EXREG = {};
const GRPCOL = {}; const gcol = g => GRPCOL[g] || (GRPCOL[g] = ['--c2', '--c3', '--c4', '--c5'][Object.keys(GRPCOL).length % 4]);
/* tipo de paso → color pastel de sus ecuaciones: f fórmula · d datos · c cálculo · v comprobación · r resultado */
const stepKind = t => { t = String(t).toLowerCase(); return /respuesta|resultado|conclusi/.test(t) ? 'r' : /identifica|plantea|visualiza|datos|espacio muestral|dato que|interpretaci[oó]n$|supuesto/.test(t) ? 'd' : /comprueba|control|revisa|comprobaci|verifica/.test(t) ? 'v' : /modelo|f[oó]rmula|definici|condicion|usa \$|ley |propiedad|par[aá]metros de la binomial|atajo/.test(t) ? 'f' : /sustituy|calcul|suma|columna|compara|resta|iguala|ganancia|esperanza|media|varianza|valor esperado|obt[eé]n|agrupa|lee |salto|juego justo|interpret|complemento|termin|tabla|desarrollo|estandariz/.test(t) ? 'c' : 'd'; };
function exCard(ex) {
  EXREG[ex.id] = ex;
  const tags = (ex.tags || []).map(t => `<span class="tag ${t.c || ''}">${t.t || t}</span>`).join('');
  const parts = ex.parts.map((p, i) => `
    <div class="part" data-ex="${ex.id}" data-p="${i}">
      <div class="part-q"><span class="lb">${p.l || (i + 1)}</span><div class="tx">${p.q}</div>
        <button class="btn sm go" data-act="rv" data-ex="${ex.id}" data-p="${i}">Ver paso a paso</button></div>
      <div class="sol" id="sol-${ex.id}-${i}"></div>
    </div>`).join('');
  return `<article class="ex rv" id="ex-${ex.id}" data-g="${ex.grp || ''}" style="--gc:var(${gcol(ex.grp)})"><header class="ex-h"><span class="no">${ex.n}</span><div class="tt">${ex.title}<div class="tags">${tags}</div></div></header>
    <div class="ex-b">${ex.q ? `<div class="mb">${ex.q}</div>` : ''}${ex.ctx ? ex.ctx : ''}${parts}</div></article>`;
}
ACT.rv = el => {
  const ex = EXREG[el.dataset.ex], i = +el.dataset.p, box = $(`#sol-${ex.id}-${i}`);
  if (box.classList.contains('on')) { box.classList.remove('on'); el.textContent = 'Ver paso a paso'; return; }
  if (!box.dataset.built) {
    const s = ex.parts[i].sol();
    box.innerHTML = (s.viz ? `<div class="stp-viz">${s.viz}</div>` : '') +
      s.steps.map((h, k) => `<div class="stp" data-k="${stepKind(h[0])}"><span class="sn">${k + 1}</span><b>${h[0]}</b><div class="stp-b">${h[1] || ''}</div></div>`).join('') +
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
const COL = { sage: '#1F9D55', leaf: '#1F9D55', coral: '#E4572E', amber: '#F2C14E', sky: '#1B4AA6', violet: '#7C5CF0', ink: '#002B7A' }; // ítem 8b: juego canónico regla 9 (coral ya no es rojo)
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
  return `<svg class="ch" viewBox="0 0 ${W} ${H + 12}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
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
  const col = '#E4572E';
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
  return `<svg class="ch" viewBox="0 0 340 300" style="max-width:380px" role="img" aria-label="Diagrama de Venn de tres conjuntos: las regiones resaltadas en naranja son las pedidas y los números son los conteos de cada región">${g}</svg>`;
}
function svgVenn2(o) {
  const id = nid('w'), L = o.labels || ['A', 'B'], c = o.counts || {}, hi = new Set(o.hi || []), col = '#E4572E';
  const A = [135, 100, 70], B = [205, 100, 70], ci = (k, ex = '') => `<circle cx="${k[0]}" cy="${k[1]}" r="${k[2]}" ${ex}/>`;
  const defs = `<defs><clipPath id="${id}A">${ci(A)}</clipPath><mask id="${id}mA"><rect width="340" height="200" fill="#fff"/>${ci(B, 'fill="#000"')}</mask><mask id="${id}mB"><rect width="340" height="200" fill="#fff"/>${ci(A, 'fill="#000"')}</mask><mask id="${id}mN"><rect width="340" height="200" fill="#fff"/>${ci(A, 'fill="#000"')}${ci(B, 'fill="#000"')}</mask></defs>`;
  const reg = { a: `<g mask="url(#${id}mA)">${ci(A, `fill="${col}"`)}</g>`, b: `<g mask="url(#${id}mB)">${ci(B, `fill="${col}"`)}</g>`, ab: `<g clip-path="url(#${id}A)">${ci(B, `fill="${col}"`)}</g>`, n: `<g mask="url(#${id}mN)"><rect x="2" y="2" width="336" height="196" rx="10" fill="${col}"/></g>` };
  const pos = { a: [102, 104], b: [238, 104], ab: [170, 104], n: [308, 188] };
  let g = defs + `<rect x="2" y="2" width="336" height="196" rx="10" fill="#fff" stroke="${COL.ink}" stroke-width="2"/>` + ci(A, `fill="${COL.sky}" fill-opacity=".35"`) + ci(B, `fill="${COL.amber}" fill-opacity=".35"`) +
    [...hi].map(k => `<g class="fadein" opacity=".75">${reg[k]}</g>`).join('') + ci(A, `fill="none" stroke="${COL.ink}" stroke-width="2.5"`) + ci(B, `fill="none" stroke="${COL.ink}" stroke-width="2.5"`) +
    `<text class="lbl" x="50" y="34" font-size="15">${L[0]}</text><text class="lbl" x="290" y="34" font-size="15">${L[1]}</text>`;
  Object.keys(pos).forEach(k => { if (c[k] != null) g += `<text x="${pos[k][0]}" y="${pos[k][1]}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="${k === 'n' ? 13 : 15}">${c[k]}</text>`; });
  return `<svg class="ch" viewBox="0 0 340 200" style="max-width:380px" role="img" aria-label="Diagrama de Venn de dos conjuntos: las regiones resaltadas en naranja son las pedidas y los números son los conteos de cada región">${g}</svg>`;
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
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}

/* ---------- router y estructura de páginas ---------- */
const UNITS = [
  { id: 'u0', n: '★', t: 'Inicio' }, { id: 'u1', n: 1, t: 'Modelos de probabilidad' }, { id: 'u2', n: 2, t: 'Distribuciones muestrales' },
  { id: 'u3', n: 3, t: 'Inferencia estadística' }, { id: 'u4', n: '★', t: 'Problemas' }
];
let CUR = null;
const pageIdx = id => PAGES.findIndex(p => p.id === id);
function buildRail() {
  $('#rail-nav').innerHTML = UNITS.map(u => {
    const ps = PAGES.filter(p => p.u === u.id); if (!ps.length) return '';
    return `<div class="ublock"><div class="utitle"><span class="n">${u.n}</span>${u.t}</div>${ps.map(p => `<button class="plink ${S.visited[p.id] ? 'done' : ''}" data-act="nav" data-id="${p.id}"><span class="ic">${p.ic}</span>${p.t}<span class="ck">✔</span></button>`).join('')}</div>`;
  }).join('');
  $('#pager-dots').innerHTML = PAGES.map(p => `<button class="dot" title="${esc(p.t)}" aria-label="Ir a ${esc(p.t)}" data-act="nav" data-id="${p.id}"></button>`).join(''); // v2: aria-label en pager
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
/* ---------- ítem 10: modos Libreta / Limpio + buscador global ---------- */
function drawerMode() { return document.body.classList.contains('limpio') || window.innerWidth <= 1000; }
function syncScrim() { const sc = document.getElementById('scrim'); if (sc) sc.classList.toggle('on', $('#rail').classList.contains('open') && drawerMode()); }
function closeRail() { $('#rail').classList.remove('open'); syncScrim(); const b = document.querySelector('.top .burger'); if (b && document.activeElement && document.activeElement.closest && document.activeElement.closest('#rail')) b.focus(); }
function setModo(m) {
  const limpio = m === 'limpio';
  document.body.classList.toggle('limpio', limpio);
  const btn = document.getElementById('modo-btn');
  if (btn) { btn.textContent = limpio ? '📖 Libreta' : '✨ Limpio'; btn.setAttribute('aria-pressed', limpio ? 'true' : 'false'); }
  try { localStorage.setItem('cuadEst2:modo', limpio ? 'limpio' : 'libreta'); } catch (e) { }
  syncScrim();
}
ACT.modo = () => setModo(document.body.classList.contains('limpio') ? 'libreta' : 'limpio');
ACT['search-open'] = () => { $('#rail').classList.add('open'); syncScrim(); const inp = document.getElementById('gsearch2'); if (inp) setTimeout(() => inp.focus(), 100); };
const SEARCH_IDX = [];
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function buildSearchIndex() {
  SEARCH_IDX.length = 0;
  PAGES.forEach(pg => SEARCH_IDX.push({ t: pg.t, s: `${pg.ic || ''} ${pg.kick || ''}`.trim(), go: () => { location.hash = '#' + pg.id; } }));
  PLAN.forEach(u => {
    const first = { 1: 'u1-va', 2: 'u2-mue', 3: 'u3-ic' }[u.n];
    if (first) SEARCH_IDX.push({ t: `Unidad ${u.n} · ${u.t}`, s: `${u.h} h · Estadística II`, go: () => { location.hash = '#' + first; } });
  });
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
/* Skeleton (versión oculta con d-none): se muestra un instante mientras se arma cada pestaña por primera vez. No se usa con «reducir movimiento» ni en pruebas automáticas. */
const SK_MS = (navigator.webdriver || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) ? 0 : 240;
const skel = () => `<div class="skel d-none" aria-hidden="true"><div class="sk-tile"><i class="sk-line w40"></i><i class="sk-line"></i><i class="sk-line w80"></i><i class="sk-box"></i></div><div class="sk-tile side"><i class="sk-line w60"></i><i class="sk-box sm"></i><i class="sk-line w80"></i></div><div class="sk-tile"><i class="sk-line w60"></i><i class="sk-line"></i><i class="sk-line w40"></i></div><div class="sk-tile side"><i class="sk-line w40"></i><i class="sk-box sm"></i></div></div>`;
function showTab(root, id) {
  $$('.tab', root).forEach(t => t.classList.toggle('on', t.dataset.t === id));
  $$('.pane', root).forEach(p => {
    const on = p.dataset.t === id; p.classList.toggle('on', on);
    if (on && !p.dataset.built) {
      p.dataset.built = 1; const tab = CUR.tabs.find(t => t.id === id), build = () => { p.removeAttribute('aria-busy'); p.innerHTML = ''; tab.render(p); math(p); observe(p); };
      if (!SK_MS) build(); else { p.setAttribute('aria-busy', 'true'); p.innerHTML = skel(); $('.skel', p).classList.remove('d-none'); setTimeout(build, SK_MS); }
    }
  });
}
ACT.tab = el => { const root = el.closest('.pg'); showTab(root, el.dataset.t); window.scrollTo({ top: 0, behavior: 'smooth' }); };
function observe(root) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  $$('.rv:not(.in)', root).forEach((el, i) => { el.style.transitionDelay = Math.min(i, 6) * 60 + 'ms'; io.observe(el); });
}
function route() {
  const id = (location.hash || '#inicio').slice(1) || 'inicio';
  const p = PAGES.find(x => x.id === id) || PAGES[0];
  const st = $('#stage'), old = $('.pg', st);
  const draw = () => {
    CUR = p; uid = 0;
    st.innerHTML = `<div class="pg"><header class="hero"><span class="kick">${p.kick || ''}</span><h1>${p.title || p.t}</h1><p class="lead">${p.lead || ''}</p><div class="chips">${(p.chips || []).map(k => `<button class="chip" data-act="th" data-k="${k}">📖 ${TH[k] ? TH[k].t : k}</button>`).join('')}</div></header>
      ${p.tabs.length > 1 ? `<nav class="tabs">${p.tabs.map((t, i) => `<button class="tab ${i ? '' : 'on'}" data-act="tab" data-t="${t.id}">${t.t}</button>`).join('')}</nav>` : ''}
      ${p.tabs.map((t, i) => `<div class="pane ${i ? '' : 'on'}" data-t="${t.id}"></div>`).join('')}</div>`;
    nfPage(p.id); const root = $('.pg', st); showTab(root, p.tabs[0].id);
    document.title = p.t + ' · Cuaderno de Estadística 2';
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
    const good = Math.abs(v - a) <= t + 1e-9; // v2: el factor *0 anulaba la tolerancia relativa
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
   UI 2: gráficas de probabilidad (barras de FDP, escalón, campana normal, histograma de simulaciones, intervalos)
   ===================================================================== */
COL.guinda = '#8B2F4F'; COL.guindaP = '#E7B8C6'; COL.guindaM = '#C98AA0';
/* FDP en barras. o.hl(x)=true resalta; o.norm={mu,sd} superpone la campana; o.vals muestra etiquetas */
function svgPmf(xs, ps, o = {}) {
  const W = o.w || 600, H = o.h || 300, m = { l: 52, r: 14, t: 20, b: 44 }, n = xs.length;
  const ymax = Math.max(...ps, o.norm ? phi(0) / o.norm.sd : 0, 1e-9), ax = niceAxis(0, ymax * 1.05, 5), y = lin(ax.lo, ax.hi, H - m.b, m.t);
  const step = o.step || (xs.length > 1 ? Math.min(...xs.slice(1).map((v, i) => v - xs[i])) : 1), xlo = xs[0] - step * .7, xhi = xs[n - 1] + step * .7, x = lin(xlo, xhi, m.l, W - m.r);
  const bw = Math.max(2, (x(xs[0] + step) - x(xs[0])) * .78);
  let g = ax.ticks.map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${fc(t, 3)}</text>`).join('');
  const every = Math.ceil(n / (o.maxTicks || 16));
  xs.forEach((v, i) => {
    const hl = o.hl ? o.hl(v) : false, h = Math.max(0, y(0) - y(ps[i]));
    g += `<rect class="bar" style="--i:${Math.min(i, 30)}" x="${x(v) - bw / 2}" y="${y(ps[i])}" width="${bw}" height="${h}" rx="${bw > 8 ? 3 : 0}" fill="${hl ? COL.coral : COL.sky}" fill-opacity="${o.hl && !hl ? .32 : .88}" stroke="${COL.ink}" stroke-width="${bw > 6 ? 1.2 : .4}"><title>P(X=${fc(v, 4)}) = ${fc(ps[i], 5)}</title></rect>`;
    if (o.vals && n <= (o.maxVals || 14) && ps[i] > 0.0004) g += `<text class="lbl fadein" style="--d:${.4 + i * .04}s;font-size:${n > 10 ? 9 : 11}px" x="${x(v)}" y="${y(ps[i]) - 5}" text-anchor="middle">${fc(ps[i], o.vd || 3)}</text>`;
    if (i % every === 0) g += `<text class="tk" x="${x(v)}" y="${H - m.b + 16}" text-anchor="middle">${fc(v, 2)}</text>`;
  });
  if (o.overlay) g += `<path d="${o.overlay.map((v, i) => (i ? 'L' : 'M') + x(xs[i]).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ')}" fill="none" stroke="${COL.coral}" stroke-width="2.4"/>` + o.overlay.map((v, i) => `<circle cx="${x(xs[i])}" cy="${y(v)}" r="3.6" fill="${COL.coral}" stroke="${COL.ink}" stroke-width="1"/>`).join('');
  if (o.norm) {
    const pts = []; for (let i = 0; i <= 160; i++) { const t = xlo + (xhi - xlo) * i / 160; pts.push([t, phi((t - o.norm.mu) / o.norm.sd) / o.norm.sd * step]); }
    g += `<path class="drw" style="--len:1600" d="${pts.map((q, i) => (i ? 'L' : 'M') + x(q[0]).toFixed(1) + ' ' + y(q[1]).toFixed(1)).join(' ')}" fill="none" stroke="${COL.coral}" stroke-width="2.6"/>`;
  }
  g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${y(0)}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  g += `<text class="lbl" x="${W / 2}" y="${H - 6}" text-anchor="middle">${o.xt || 'x'}</text><text class="lbl" transform="translate(13,${H / 2}) rotate(-90)" text-anchor="middle">${o.yt || 'P(X = x)'}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* barras de la FDP con una línea vertical en μ (ítem 5b): μ es el punto de equilibrio */
function pmfWithMu(xs, ps, mu, o = {}) {
  const W = o.w || 600, H = o.h || 300, m = { l: 52, r: 14, t: 20, b: 44 };
  const step = xs.length > 1 ? Math.min(...xs.slice(1).map((v, i) => v - xs[i])) : 1;
  const xlo = xs[0] - step * .7, xhi = xs[xs.length - 1] + step * .7;
  const xm = m.l + (mu - xlo) / (xhi - xlo) * (W - m.l - m.r);
  if (!(xm >= m.l && xm <= W - m.r)) return svgPmf(xs, ps, o);
  const line = `<line x1="${xm}" x2="${xm}" y1="${m.t}" y2="${H - m.b}" stroke="#D64545" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${xm}" y="${m.t + 12}" text-anchor="middle" style="font:700 12px sans-serif;fill:#D64545">${o.label || ('μ = ' + fc(mu, 3))}</text>`;
  return svgPmf(xs, ps, o).replace('</svg>', line + '</svg>');
}
/* función de distribución acumulada (escalones) */
function svgStep(xs, F, o = {}) {
  const W = o.w || 600, H = o.h || 280, m = { l: 48, r: 18, t: 18, b: 44 }, step = xs.length > 1 ? (xs[xs.length - 1] - xs[0]) / (xs.length - 1) : 1;
  const xlo = xs[0] - Math.max(step, 1) * 1.1, xhi = xs[xs.length - 1] + Math.max(step, 1) * 1.1, x = lin(xlo, xhi, m.l, W - m.r), y = lin(0, 1.05, H - m.b, m.t);
  let g = [0, .25, .5, .75, 1].map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${fc(t, 2)}</text>`).join('');
  const segs = [[xlo, 0, xs[0], 0]]; xs.forEach((v, i) => segs.push([v, F[i], i < xs.length - 1 ? xs[i + 1] : xhi, F[i]]));
  segs.forEach((s, i) => { g += `<line class="drw" style="--len:600;--d:${i * .1}s" x1="${x(s[0])}" y1="${y(s[1])}" x2="${x(s[2])}" y2="${y(s[3])}" stroke="${COL.coral}" stroke-width="3.2" stroke-linecap="round"/>`; });
  xs.forEach((v, i) => { const prev = i ? F[i - 1] : 0; g += `<line stroke="${COL.guindaM}" stroke-dasharray="3 3" x1="${x(v)}" x2="${x(v)}" y1="${y(prev)}" y2="${y(F[i])}"/><circle cx="${x(v)}" cy="${y(prev)}" r="4.5" fill="#fff" stroke="${COL.coral}" stroke-width="2"/><circle class="pt" style="--i:${i}" cx="${x(v)}" cy="${y(F[i])}" r="4.8" fill="${COL.coral}" stroke="${COL.ink}" stroke-width="1.5"><title>F(${fc(v, 3)}) = ${fc(F[i], 5)}</title></circle><text class="tk" x="${x(v)}" y="${H - m.b + 16}" text-anchor="middle">${fc(v, 2)}</text>`; });
  g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${y(0)}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/><text class="lbl" x="${W / 2}" y="${H - 6}" text-anchor="middle">x</text><text class="lbl" transform="translate(13,${H / 2}) rotate(-90)" text-anchor="middle">F(x) = P(X ≤ x)</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* campana normal con áreas sombreadas. o: {mu,sd,shade:[[a,b,color,op]],curve2:{mu,sd},zlab:true,marks:[x],w,h,range:[lo,hi]} */
function svgBell(o = {}) {
  const W = o.w || 620, H = o.h || 290, m = { l: 22, r: 22, t: 16, b: 50 }, mu = o.mu ?? 0, sd = o.sd ?? 1, k = o.k || 4;
  const lo = o.range ? o.range[0] : mu - k * sd, hi = o.range ? o.range[1] : mu + k * sd, x = lin(lo, hi, m.l, W - m.r);
  const top = Math.max(phi(0) / sd, o.curve2 ? phi(0) / o.curve2.sd : 0) * 1.12, y = lin(0, top, H - m.b, m.t);
  const path = (mu_, sd_, a, b) => { let d = '', N = 220; for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N; d += (i ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(phi((t - mu_) / sd_) / sd_).toFixed(1); } return d; };
  let g = '';
  (o.shade || []).forEach(([a, b, c, op], i) => {
    const a_ = Math.max(a, lo), b_ = Math.min(b, hi); if (!(b_ > a_)) return;
    g += `<path class="fadein" style="--d:${i * .08}s" d="${path(mu, sd, a_, b_)} L${x(b_)} ${y(0)} L${x(a_)} ${y(0)} Z" fill="${c || COL.coral}" fill-opacity="${op ?? .55}"/>`;
  });
  g += `<path class="drw" style="--len:1800" d="${path(mu, sd, lo, hi)}" fill="none" stroke="${COL.ink}" stroke-width="2.6"/>`;
  if (o.curve2) g += `<path class="drw" style="--len:1800;--d:.3s" d="${path(o.curve2.mu, o.curve2.sd, lo, hi)}" fill="none" stroke="${COL.coral}" stroke-width="2.6" stroke-dasharray="6 4"/>`;
  g += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  if (o.sdTicks !== false) for (let j = -k; j <= k; j++) {
    const t = mu + j * sd; if (t < lo - 1e-9 || t > hi + 1e-9) continue;
    g += `<line class="ax" x1="${x(t)}" x2="${x(t)}" y1="${y(0)}" y2="${y(0) + 5}"/><text class="tk" x="${x(t)}" y="${y(0) + 18}" text-anchor="middle">${fc(t, 2)}</text>`;
    if (o.zlab !== false) g += `<text class="tk" x="${x(t)}" y="${y(0) + 32}" text-anchor="middle" style="fill:${COL.coral}">${j === 0 ? 'z=0' : (j > 0 ? '+' : '−') + Math.abs(j) + 'σ'}</text>`;
  }
  (o.marks || []).forEach(v => { if (v >= lo && v <= hi) g += `<line stroke="${COL.coral}" stroke-width="2" stroke-dasharray="4 3" x1="${x(v)}" x2="${x(v)}" y1="${y(0)}" y2="${m.t + 8}"/>`; });
  g += `<line stroke="${COL.coral}" stroke-width="1.6" stroke-dasharray="4 4" x1="${x(mu)}" x2="${x(mu)}" y1="${y(0)}" y2="${y(phi(0) / sd)}"/>`;
  if (o.xt) g += `<text class="lbl" x="${W - m.r}" y="${H - 4}" text-anchor="end">${o.xt}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* histograma de una lista de valores simulados; o.norm={mu,sd} superpone campana; o.range=[lo,hi]; bins */
function svgHistArr(arr, o = {}) {
  const W = o.w || 560, H = o.h || 240, m = { l: 42, r: 12, t: 14, b: 40 }, lo = o.range ? o.range[0] : Math.min(...arr), hi = o.range ? o.range[1] : Math.max(...arr), B = o.bins || 30, bw = (hi - lo) / B;
  const c = new Array(B).fill(0); arr.forEach(v => { let i = Math.floor((v - lo) / bw); if (i >= 0 && i < B) c[i]++; else if (i === B) c[B - 1]++; });
  const dens = c.map(v => v / arr.length / bw), ymax = Math.max(...dens, o.norm ? phi(0) / o.norm.sd : 0) * 1.08 || 1, x = lin(lo, hi, m.l, W - m.r), y = lin(0, ymax, H - m.b, m.t), ax = niceAxis(0, ymax, 4);
  let g = ax.ticks.filter(t => t <= ymax * 1.01).map(t => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tk" x="${m.l - 5}" y="${y(t) + 4}" text-anchor="end">${fc(t, 2)}</text>`).join('');
  dens.forEach((d, i) => { g += `<rect x="${x(lo + i * bw) + .5}" y="${y(d)}" width="${Math.max(.5, x(lo + (i + 1) * bw) - x(lo + i * bw) - 1)}" height="${Math.max(0, y(0) - y(d))}" fill="${o.col || COL.sky}" fill-opacity=".85" stroke="${COL.ink}" stroke-width=".5"><title>${fc(lo + i * bw, 2)} a ${fc(lo + (i + 1) * bw, 2)}: ${c[i]}</title></rect>`; });
  if (o.norm) { let d = ''; for (let i = 0; i <= 160; i++) { const t = lo + (hi - lo) * i / 160; d += (i ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(phi((t - o.norm.mu) / o.norm.sd) / o.norm.sd).toFixed(1); } g += `<path d="${d}" fill="none" stroke="${COL.coral}" stroke-width="2.4"/>`; }
  g += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${y(0)}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  const st = niceStep(hi - lo, 8); for (let t = Math.ceil(lo / st) * st; t <= hi + 1e-9; t += st) g += `<text class="tk" x="${x(t)}" y="${H - m.b + 15}" text-anchor="middle">${fc(t, 2)}</text>`;
  g += `<text class="lbl" x="${W / 2}" y="${H - 5}" text-anchor="middle">${o.xt || ''}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* intervalos de confianza simulados: items [{lo,hi,ok}] */
function svgCI(items, target, o = {}) {
  const W = o.w || 600, rowH = o.rowH || 5.4, m = { l: 18, r: 18, t: 14, b: 30 }, H = m.t + m.b + items.length * rowH;
  const lo = Math.min(...items.map(i => i.lo), target) , hi = Math.max(...items.map(i => i.hi), target), pad = (hi - lo) * .06, x = lin(lo - pad, hi + pad, m.l, W - m.r);
  let g = items.map((it, i) => `<line x1="${x(it.lo)}" x2="${x(it.hi)}" y1="${m.t + i * rowH + rowH / 2}" y2="${m.t + i * rowH + rowH / 2}" stroke="${it.ok ? COL.sky : COL.coral}" stroke-width="${it.ok ? 1.6 : 2.4}" stroke-linecap="round"/>`).join('');
  g += `<line stroke="${COL.coral}" stroke-width="2" stroke-dasharray="5 3" x1="${x(target)}" x2="${x(target)}" y1="${m.t - 6}" y2="${H - m.b + 4}"/><text class="lbl" x="${x(target)}" y="${H - 10}" text-anchor="middle" style="fill:${COL.coral}">${o.tl || 'parámetro'} = ${fc(target, 3)}</text>`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
}
/* campo numérico etiquetado */
const numIn = (id, label, val, st = {}) => `<label class="f">${label}<input id="${id}" type="number" aria-label="${label.split('$').join('').split('\\').join('')}" step="${st.step || 'any'}" ${st.min != null ? `min="${st.min}"` : ''} ${st.max != null ? `max="${st.max}"` : ''} value="${val}"></label>`; // v2: aria-label en numéricos
const rng1 = (id, label, min, max, val, st = 1) => `<label class="f"><span>${label}: <b id="${id}-v">${val}</b></span><input id="${id}" type="range" aria-label="${label.split('$').join('').split('\\').join('')}" min="${min}" max="${max}" step="${st}" value="${val}"></label>`; // v2: aria-label en sliders
const nv = (p, id) => parseFloat(String($('#' + id, p).value).replace(',', '.'));
/* =====================================================================
   HOMOLOGACIÓN — FORMA DE MOSTRAR UNA FDP (ítem 16, 2026-11-15)
   Tabla 1 «Por resultado»: las n filas (todas, sin recortar), columnas
   [Resultado | Recorrido (X) | p(x) en fracción]. Una fila por cada
   resultado del espacio muestral, agrupadas por valor de X.
   Tabla 2 «Agrupada (FDP)»: una fila por valor de X; P(X = x) es la suma
   de las fracciones de los resultados con ese X. Sin columna de recorrido.
   Color: cada valor de X lleva el tinte pastel de FIG.gcolor(índice de x
   en xs ordenadas, nº de valores) — el MISMO en la Tabla 1, en la Tabla 2
   y en la rejilla del espacio muestral (ítem 11). No confundir con la
   regla 9 (colores por CONCEPTO en sustituciones): aquí el color
   identifica el VALOR de X.
   Alcance: la Tabla 1 solo aparece cuando el ejercicio enumera todos sus
   resultados (enumSeq, pares de dados, parejas sin orden i<j). En FDP
   dadas por fórmula o por tabla (binomial, Poisson, hipergeométrica por
   fórmula, literales) solo se muestra la Tabla 2, con color y fracciones.
   Ítem 17 (2026-11-15): la misma forma se aplica a los ejemplos resueltos
   (u1-va: tetraedro, examen, huevos, artículos; u1-fdp Profundización:
   3 monedas y máximo de dos dados). En Profundización la Tabla 2 ya existe
   como tabla de cálculo (con momentos): solo se añade la Tabla 1 y se tinta
   la columna x de la tabla de cálculo, que conserva sus fracciones.
   Los ejemplos resueltos suponen resultados equiprobables (p = 1/n por
   resultado); la suposición se escribe en una nota visible bajo las tablas.
   Ítem 19 (2026-11-15): la misma forma se aplica a TODO el banco de
   preguntas donde se muestra una FDP. fdpPart: los ejercicios que aún no
   enumeraban sus resultados (fdp 7, 9, 10, 11, 12; esp 26, 27, 29) ya
   pasan etiquetas y muestran Tabla 1 + Tabla 2; esp 25 y rev 2 no se
   pueden enumerar (la FDP viene dada como tabla, sin experimento) y
   quedan solo con la Tabla 2; rev 1 no es FDP. binPart 'tab': Tabla 1
   con las secuencias solo si n ≤ 5 (32 filas); si n es mayor, la Tabla 2
   lleva el término binomial, la x tintada y P en fracción cuando es
   exacta (si no, decimal/científica como antes). espPart (juegos y
   decisiones): su tabla ya es la Tabla 1 (resultado | g(x) = recorrido
   | P(x) en fracción); la g(x) se tinta por valor y no se añade una
   segunda tabla porque ningún pago se repite.
   ===================================================================== */
/* chip de color por valor de X (mismo tinte que la rejilla del ítem 11) */
const xTag = (x, xs) => `<span class="xt" style="background:${FIG.gcolor(xs.indexOf(x), xs.length)}">${fc(x, 4)}</span>`;
/* tabla FDP simple a partir de {xs,ps} con columnas opcionales */
function fdpTable(f, o = {}) {
  const head = ['x', 'P(X = x)']; if (o.cum) head.push('F(x)'); if (o.mom) head.push('x · P(x)', 'x² · P(x)');
  const rows = f.xs.map((x, i) => tr([xTag(x, f.xs), `$${pf(f.ps[i])}$`, ...(o.cum ? [fc(f.F[i], 4)] : []), ...(o.mom ? [fc(x * f.ps[i], 4), fc(x * x * f.ps[i], 4)] : [])]));
  rows.push(tr(['<b>Σ</b>', `<b>${fc(f.tot, 4)}</b>`, ...(o.cum ? [''] : []), ...(o.mom ? [`<b>${fc(f.mu, 4)}</b>`, `<b>${fc(f.ex2, 4)}</b>`] : [])], 'sum'));
  const grouped = tbl(head, rows);
  if (!f.hasLab || o.detail === false) return grouped;
  const det = [];
  f.xs.forEach(x => (f.groups[x] || []).forEach(({ lab, p }) => det.push(tr([lab, xTag(x, f.xs), `$${pf(p)}$`]))));
  det.push(tr(['<b>Σ</b>', '', `<b>${fc(f.tot, 4)}</b>`], 'sum'));
  const t1 = `<p class="sub"><b>Tabla 1 · Por resultado:</b> cada resultado, su recorrido ($X$) y su $p(x)$ en fracción (las $n$ filas, sin recortar).</p>` + tbl(['Resultado', 'Recorrido ($X$)', '$p(x)$'], det);
  if (o.only1) return t1;
  return t1 + `<p class="sub"><b>Tabla 2 · Agrupada (FDP):</b> se suman las fracciones de cada valor de $X$. El color identifica cada posible resultado y es el mismo en las dos tablas.</p>` + grouped;
}
/* Tabla 1 (+ Tabla 2) a partir de una rejilla rows × cols con cell(r,c) => [etiqueta, x]
   (ítem 17, 2026-11-15): los resultados se suponen equiprobables,
   p = 1/(n filas × n columnas). Reutiliza la MISMA función cell que dibuja la
   rejilla, así la tabla nunca discrepa de ella.
   o.only1: solo la Tabla 1 (cuando la agrupada ya existe como tabla de cálculo). */
const fdpGrid = (rows, cols, cell, o = {}) => {
  const f = fdpFrom(rows.flatMap(r => cols.map(c => { const [lab, x] = cell(r, c); return [x, 1 / (rows.length * cols.length), lab]; })));
  return fdpTable(f, { frac: true, ...o }) + `<p class="sub">Resultados equiprobables: cada uno con $p=\\frac{1}{${rows.length * cols.length}}$.</p>`;
};

'use strict';
/* =====================================================================
   TEORÍA (ventanas modales con los botones 📖)
   ===================================================================== */
const T = (k, t, h, wide) => { TH[k] = { t, h, wide }; };
T('va', 'Variable aleatoria', String.raw`
<p>Una <b>variable aleatoria</b> (VA) es una <b>función</b> $X$ que asigna un número real a cada resultado del espacio muestral $S$ de un experimento aleatorio. Así los resultados (águila, sol, cara 4…) se convierten en números con los que sí se puede calcular.</p>
<ul><li><b>Dominio:</b> el espacio muestral $S$.</li><li><b>Recorrido (rango):</b> los valores reales que puede tomar $X$.</li></ul>
<h4>Discreta o continua</h4>
<ul><li><b>Discreta (VAD):</b> sus valores se pueden <i>contar</i> (0, 1, 2, …). Pueden ser finitos o una lista infinita que aún se puede enumerar. Ej.: número de águilas, de defectuosos, de llamadas.</li>
<li><b>Continua (VAC):</b> puede tomar <i>cualquier valor de un intervalo</i>. Ej.: estatura, tiempo, peso, temperatura.</li></ul>
<div class="note">Contar → discreta. Medir → continua.</div>
<p>En un mismo espacio muestral se pueden definir distintas variables aleatorias (suma, producto, máximo…).</p>`);
T('fdp', '¿Qué es la FDP?', String.raw`
<p>La <b>función de distribución de probabilidad (FDP)</b> de una variable aleatoria discreta $X$ es la función que asigna a cada valor posible de $X$ su probabilidad:</p>
<div class="eqbox">$$f(x)=P(X=x)$$</div>
<p>Se puede dar con una <b>tabla</b>, una <b>fórmula</b> o una <b>gráfica</b> de barras.</p>
<h4>Condiciones de validez</h4>
<p>Para que sea una FDP debe cumplir (axiomas de Kolmogorov):</p>
<ol><li>$0\le f(x)\le 1$ para todo $x$.</li><li>$\displaystyle\sum_x f(x)=1$.</li></ol>
<div class="tip">Si la suma no da 1, no es una FDP. Esa es la prueba más rápida.</div>
<h4>Cómo se construye</h4>
<ol><li>Espacio muestral (árbol de resultados).</li><li>Valor de $X$ de cada resultado.</li><li>Probabilidad de cada resultado (producto de las ramas).</li><li>Agrupar los resultados con el mismo valor de $X$ y sumar sus probabilidades.</li></ol>
<h4>Ejemplo</h4>
<p>Con $f(x)=\frac{x^2+5}{50}$, $x=1,2,3,4,5$: $f=\frac{6}{50},\frac{9}{50},\frac{14}{50},\frac{21}{50},\frac{30}{50}$ y $\sum f(x)=\frac{80}{50}=1.6\ne 1$ → <b>no es una FDP</b> (es un contraejemplo intencional). En cambio, con $k+2k+0.5k=1$ sale $k=\frac{1}{3.5}=\frac{2}{7}$ y la tabla $\frac{2}{7},\frac{4}{7},\frac{1}{7}$ sí suma 1.</p>
<h4>🧮 Formulario</h4>
<p class="sub">Solo las fórmulas de este tema. Cada símbolo lleva su qué es.</p>
<div class="eqbox">$$f(x)=P(X=x)$$</div>
<p><b>Qué es cada elemento:</b> $X$ = variable aleatoria (función que asigna un número real a cada resultado del espacio muestral $S$); $x$ = un valor posible que puede tomar $X$ (minúscula = valor, mayúscula = variable); $f(x)$ = función de probabilidad (FDP): la probabilidad de que $X$ tome exactamente el valor $x$; $P(X=x)$ = probabilidad de que $X$ sea igual a $x$ (es lo mismo que $f(x)$); $P$ = operador «probabilidad de…».</p>
<div class="eqbox">$$0\le f(x)\le 1$$</div>
<p><b>Qué es cada elemento:</b> $f(x)$ = probabilidad del valor $x$; debe estar entre 0 y 1, como toda probabilidad.</p>
<div class="eqbox">$$\sum_x f(x)=1$$</div>
<p><b>Qué es cada elemento:</b> $\sum$ = suma sobre todos los valores posibles de $X$; $f(x)$ = probabilidad de cada valor. La suma de todas las probabilidades es 1.</p>
<div class="eqbox">$$F(x)=P(X\le x)=\sum_{t\le x} f(t)$$</div>
<p><b>Qué es cada elemento:</b> $F(x)$ = función de distribución acumulada: probabilidad acumulada hasta $x$; $t$ = variable muda de la suma, recorre los valores $t\le x$.</p>
<div class="eqbox">$$P(a<X\le b)=F(b)-F(a)$$</div>
<p><b>Qué es cada elemento:</b> $a$, $b$ = límites del intervalo que se pregunta; $F(b)-F(a)$ = acumulada hasta $b$ menos acumulada hasta $a$.</p>
<div class="eqbox">$$P(X>a)=1-F(a)$$</div>
<p><b>Qué es cada elemento:</b> $F(a)$ = probabilidad acumulada hasta $a$; $1-F(a)$ = lo que queda fuera, la cola a la derecha.</p>
<div class="eqbox">$$P(X=x)=F(x)-F(x^-)$$</div>
<p><b>Qué es cada elemento:</b> $F(x^-)$ = valor de $F$ justo antes de $x$ (límite por la izquierda); la diferencia es el tamaño del salto en $x$.</p>
<div class="eqbox">$$P(X=x_k)=F(x_k)-F(x_{k-1})$$</div>
<p><b>Qué es cada elemento:</b> $x_k$ = un valor de $X$ en orden; $x_{k-1}$ = el valor anterior a él. Es la misma idea del salto, con los valores en orden.</p>
<p><b>En la tabla:</b> $p$ / $p_i$ = probabilidad asociada a un valor ($p_i=f(x_i)$); cada $p_i$ está entre 0 y 1 y todas las $p_i$ suman 1.</p>
<div class="warn">Error común: creer que basta con que cada $f(x)\le 1$ sin comprobar que la suma sea 1.</div>`);
T('fdp-uso', '¿Para qué sirve la FDP?', String.raw`
<p>La FDP sirve para <b>comprobar si una tabla o fórmula es una distribución válida</b>, <b>asignar probabilidades</b> a cada valor de $X$ y ser la <b>base</b> para calcular $E(X)$, $Var(X)$ y las distribuciones (binomial, Poisson…).</p>
<h4>Cómo se usa paso a paso</h4>
<ol><li>Verifica las dos condiciones: cada $f(x)$ entre 0 y 1, y la suma igual a 1.</li><li>Lee $P(X=x)$ directo de la tabla, la fórmula o la gráfica.</li><li>Para intervalos, acumula con $F(x)$ (ver «¿Para qué sirve $F(x)$?»).</li><li>Con la FDP ya validada, calcula $E(X)$ y $Var(X)$ con la tabla de cálculo.</li></ol>
<h4>🧮 Formulario</h4>
<p class="sub">Solo las fórmulas de este tema. Cada símbolo lleva su qué es.</p>
<div class="eqbox">$$f(x)=P(X=x)$$</div>
<p><b>Qué es cada elemento:</b> $X$ = variable aleatoria (función que asigna un número real a cada resultado del espacio muestral $S$); $x$ = un valor posible que puede tomar $X$ (minúscula = valor, mayúscula = variable); $f(x)$ = función de probabilidad (FDP): la probabilidad de que $X$ tome exactamente el valor $x$; $P(X=x)$ = probabilidad de que $X$ sea igual a $x$ (es lo mismo que $f(x)$); $P$ = operador «probabilidad de…».</p>
<div class="eqbox">$$0\le f(x)\le 1$$</div>
<p><b>Qué es cada elemento:</b> $f(x)$ = probabilidad del valor $x$; debe estar entre 0 y 1, como toda probabilidad.</p>
<div class="eqbox">$$\sum_x f(x)=1$$</div>
<p><b>Qué es cada elemento:</b> $\sum$ = suma sobre todos los valores posibles de $X$; $f(x)$ = probabilidad de cada valor. La suma de todas las probabilidades es 1.</p>
<div class="eqbox">$$F(x)=P(X\le x)=\sum_{t\le x} f(t)$$</div>
<p><b>Qué es cada elemento:</b> $F(x)$ = función de distribución acumulada: probabilidad acumulada hasta $x$; $t$ = variable muda de la suma, recorre los valores $t\le x$.</p>
<div class="eqbox">$$P(a<X\le b)=F(b)-F(a)$$</div>
<p><b>Qué es cada elemento:</b> $a$, $b$ = límites del intervalo que se pregunta; $F(b)-F(a)$ = acumulada hasta $b$ menos acumulada hasta $a$.</p>
<div class="eqbox">$$P(X>a)=1-F(a)$$</div>
<p><b>Qué es cada elemento:</b> $F(a)$ = probabilidad acumulada hasta $a$; $1-F(a)$ = lo que queda fuera, la cola a la derecha.</p>
<div class="eqbox">$$P(X=x)=F(x)-F(x^-)$$</div>
<p><b>Qué es cada elemento:</b> $F(x^-)$ = valor de $F$ justo antes de $x$ (límite por la izquierda); la diferencia es el tamaño del salto en $x$.</p>
<div class="eqbox">$$P(X=x_k)=F(x_k)-F(x_{k-1})$$</div>
<p><b>Qué es cada elemento:</b> $x_k$ = un valor de $X$ en orden; $x_{k-1}$ = el valor anterior a él. Es la misma idea del salto, con los valores en orden.</p>
<p><b>En la tabla:</b> $p$ / $p_i$ = probabilidad asociada a un valor ($p_i=f(x_i)$); cada $p_i$ está entre 0 y 1 y todas las $p_i$ suman 1.</p>
<div class="warn">Error común: confundir $P(X=3)$ con $F(3)$. $F(3)$ acumula hasta 3; $P(X=3)$ es solo el salto en 3.</div>`);
T('acum', '¿Qué es F(x)?', String.raw`
<div class="eqbox">$$F(x)=P(X\le x)=\sum_{t\le x} f(t)$$</div>
<p>La <b>función de distribución acumulada</b> $F(x)$ acumula las probabilidades de todos los valores de $X$ hasta $x$.</p>
<ul><li>Es una <b>función escalón</b>: sube en cada valor posible de $X$ y vale 1 al final.</li>
<li>No decrece: $0\le F(x)\le1$.</li>
<li>$P(X=x)=F(x)-F(x^-)$ = el tamaño del salto en $x$.</li></ul>
<h4>Los círculos de la gráfica</h4>
<p><b>Círculo relleno ●:</b> el valor <b>sí está incluido</b>: es $F(x)$ en ese $x$. <b>Círculo en blanco ○:</b> el valor <b>no está incluido</b>: es $F(x^-)$, el valor justo antes del salto. La línea punteada vertical es el salto.</p>
<div class="warn">Ojo: $P(X=3)$ <b>no</b> es $F(3)$, sino el salto de $F$ en 3.</div>`);
T('acum-uso', '¿Para qué sirve F(x)?', String.raw`
<p>$F(x)$ sirve para calcular <b>probabilidades de intervalos sin sumar término a término</b>: basta restar dos valores de la acumulada.</p>
<div class="eqbox">$$P(a<X\le b)=F(b)-F(a)\qquad P(X>a)=1-F(a)\qquad P(X=x)=F(x)-F(x^-)$$</div>
<h4>Cómo se usa paso a paso</h4>
<ol><li>Escribe el evento como intervalo: $P(X\le a)$, $P(a<X\le b)$ o $P(X>a)$.</li><li>Lee los valores de $F$ en la tabla o en la gráfica (círculo relleno).</li><li>Resta o complementa según la fórmula.</li><li>Comprueba que el resultado esté entre 0 y 1.</li></ol>
<h4>Ejemplo (gatitos vendidos)</h4>
<p>Con $F(0)=0.5$, $F(1)=0.8$ y $F(2)=1$: $P(0<X\le 1)=F(1)-F(0)=0.8-0.5=0.3$ y $P(X>1)=1-F(1)=1-0.8=0.2$.</p>
<div class="warn">Error común: leer $F(1)$ como 0.5 por mirar el círculo en blanco de $x=1$; $F(1)$ es el relleno, 0.8, y 0.5 es $F(1^-)$.</div>`);
T('intervalos', 'Intervalos y la gráfica de F(x)', String.raw`
<p>En la gráfica escalonada de $F(x)$ cada punto tiene dos marcas: un <b>círculo relleno ●</b> y un <b>círculo en blanco ○</b>.</p>
<h4>● Círculo relleno: el valor sí está incluido</h4>
<p>Es $F(x)$ en ese $x$. En los gatitos: en $x=0$ el relleno está en $F(0)=0.5$; en $x=1$, en $F(1)=0.8$; en $x=2$, en $F(2)=1$.</p>
<h4>○ Círculo en blanco: el valor no está incluido</h4>
<p>Es el valor justo antes del salto, $F(x^-)$ (límite por la izquierda). En $x=0$ el blanco está en $0$; en $x=1$, en $0.5$; en $x=2$, en $0.8$. La línea punteada vertical une ambos: es el <b>salto</b>, y su tamaño es $P(X=x)=F(x)-F(x^-)$.</p>
<h4>¿Qué es un intervalo?</h4>
<p>Un <b>intervalo</b> es un conjunto de números reales entre dos extremos $a$ y $b$, con $a<b$. Siempre se da en sus tres formas: notación de conjuntos, desigualdad y recta numérica.</p>
<div class="tw"><table class="tb"><thead><tr><th>Intervalo</th><th>Notación de conjuntos</th><th>Desigualdad</th><th>En la recta</th></tr></thead><tbody>
<tr><td><b>Cerrado</b> $[a,b]$</td><td>$\{x\mid a\le x\le b\}$</td><td>$a\le x\le b$</td><td>Corchete / punto relleno en $a$ y en $b$</td></tr>
<tr><td><b>Abierto</b> $(a,b)$</td><td>$\{x\mid a<x<b\}$</td><td>$a<x<b$</td><td>Paréntesis / punto en blanco en $a$ y en $b$</td></tr>
<tr><td><b>Semiabierto</b> $[a,b)$</td><td>$\{x\mid a\le x<b\}$</td><td>$a\le x<b$</td><td>Relleno en $a$, blanco en $b$</td></tr>
<tr><td><b>Semiabierto</b> $(a,b]$</td><td>$\{x\mid a<x\le b\}$</td><td>$a<x\le b$</td><td>Blanco en $a$, relleno en $b$</td></tr>
</tbody></table></div>
<h4>La acumulada como intervalos (gatitos)</h4>
<p>$X$ = número de gatitos vendidos en un día, $P(X=0)=0.5$, $P(X=1)=0.3$, $P(X=2)=0.2$ (suma 1). La gráfica es constante por tramos: $F(x)=0$ si $x<0$; $F(x)=0.5$ si $0\le x<1$, es decir, en $[0,1)$; $F(x)=0.8$ si $1\le x<2$, es decir, en $[1,2)$; $F(x)=1$ si $x\ge 2$, es decir, en $[2,\infty)$. Cada escalón es un intervalo semiabierto $[x_k,x_{k+1})$: cerrado a la izquierda (el círculo relleno, el valor sí cuenta) y abierto a la derecha (el círculo en blanco del siguiente salto, ese valor ya no cuenta en este escalón).</p>
<div class="warn">Error común: leer $F(1)$ como $0.5$ por mirar el círculo en blanco de $x=1$; $F(1)$ es el relleno, $0.8$, y $0.5$ es $F(1^-)$.</div>
<h4>🔎 Interactivo: mueve $x$ sobre la gráfica</h4>
<div id="int-g"></div>
<div class="row"><label class="f" style="flex:1">Mueve $x$: <b id="int-xv">0</b><input id="int-x" type="range" min="-0.5" max="2.5" step="0.5" value="0" aria-label="Valor de x"></label></div>
<div id="int-out" style="margin-top:10px"></div>
<h4>✏️ Mini-ejercicio</h4>
<p><b>1.</b> ¿Cuánto vale $F(1)$?</p>
<div class="row"><button class="btn sm" data-act="intq" data-q="int-q1" data-ok="0" data-fb="✗ No: 0.5 es $F(1^-)$, el círculo en blanco (el valor justo antes del salto). $F(1)$ es el círculo relleno: 0.8.">$0.5$</button><button class="btn sm" data-act="intq" data-q="int-q1" data-ok="1" data-fb="✓ Correcto: $F(1)=0.8$ es el círculo relleno en $x=1$ (el valor sí está incluido).">$0.8$</button><button class="btn sm" data-act="intq" data-q="int-q1" data-ok="0" data-fb="✗ No: 1 es $F(2)$, el valor final de la acumulada, no $F(1)$">$1$</button></div>
<div class="sub" id="int-q1" style="margin-top:6px">Elige una opción.</div>
<p style="margin-top:10px"><b>2.</b> ¿Cuánto vale $P(0<X\le 1)$?</p>
<div class="row"><button class="btn sm" data-act="intq" data-q="int-q2" data-ok="0" data-fb="✗ No: 0.2 es $P(X=2)$">$0.2$</button><button class="btn sm" data-act="intq" data-q="int-q2" data-ok="1" data-fb="✓ Correcto: $P(0<X\le 1)=F(1)-F(0)=0.8-0.5=0.3$">$0.3$</button><button class="btn sm" data-act="intq" data-q="int-q2" data-ok="0" data-fb="✗ No: 0.5 es $F(0)$, no la probabilidad del intervalo">$0.5$</button></div>
<div class="sub" id="int-q2" style="margin-top:6px">Elige una opción.</div>`);
T('esperanza', 'Esperanza matemática (valor esperado)', String.raw`
<h4>Qué es</h4>
<p>La <b>esperanza matemática</b> $E(X)$, también llamada <b>valor esperado</b> o <b>media</b> $\mu$ de la variable aleatoria, es el <b>promedio a largo plazo</b> de $X$ si el experimento se repitiera muchísimas veces: cada valor se pondera con su probabilidad. <b>No tiene que ser un valor posible de $X$</b> (por ejemplo, 1.5 águilas).</p>
<h4>Para qué sirve</h4>
<ul><li><b>Resumir en un solo número el centro</b> de la distribución.</li><li><b>Comparar juegos, rifas y decisiones</b>: ¿conviene participar?</li><li>Ser la <b>base de la varianza</b> ($\sigma^2$ se calcula a partir de $\mu$) y de las distribuciones (binomial: $\mu=np$, etc.).</li></ul>
<h4>Fórmulas</h4>
<div class="eqbox">$$\mu=E(X)=\sum_i x_i\,P(X=x_i)$$</div>
<div class="eqbox">$$E[g(X)]=\sum_i g(x_i)\,f(x_i)$$</div>
<div class="eqbox">$$\mu=\frac{\sum x_i f_i}{N}\ \text{(con frecuencias)}$$</div>
<p><b>Qué es cada elemento:</b> $X$ = variable aleatoria; $x_i$ = cada valor posible de $X$; $P(X=x_i)=f(x_i)$ = probabilidad de ese valor; $\sum_i$ = suma sobre todos los valores posibles; $\mu$ (mu) = esperanza / media poblacional de $X$; $E$ = operador «valor esperado de…»; $g(X)$ = ganancia o función de $X$ (por ejemplo, lo que se gana o se pierde en un juego); $f_i$ = frecuencia del valor $x_i$; $N$ = total de datos. Si $P(x_i)=\frac{f_i}{N}$, el $\div N$ ya está dentro de $P(x_i)$.</p>
<h4>Cómo se usa paso a paso</h4>
<ol><li>Arma la tabla de la FDP ($x$, $P(x)$).</li><li>Agrega la columna $x\cdot P(x)$.</li><li>Suma esa columna → $\mu$.</li><li>Interpreta y, si es un juego, decide: $E>0$ conviene participar, $E<0$ no conviene, $E=0$ juego justo.</li></ol>
<h4>Ejemplo (el de la Calculadora)</h4>
<p>$x=-16,2,4,6$ con $P=\frac{1}{8},\frac{3}{8},\frac{3}{8},\frac{1}{8}$ → $x\cdot P(x)=-2,\frac{3}{4},\frac{3}{2},\frac{3}{4}$ → $\mu=-2+\frac{3}{4}+\frac{3}{2}+\frac{3}{4}=1$. (Para la varianza: $E[X^2]=44$, $\sigma^2=44-1=43$, $\sigma=\sqrt{43}\approx 6.56$.)</p>
<h4>Decisiones con el valor esperado</h4>
<ul><li>$E>0$ → conviene participar.</li><li>$E<0$ → no conviene.</li><li>$E=0$ → <b>juego justo</b>.</li></ul>
<div class="warn"><b>Precisión:</b> esa regla de decisión aplica cuando $E$ es la <b>ganancia neta esperada</b> $E[g(X)]$, no a cualquier variable $X$.</div>
<div class="tip">Con frecuencias: $\mu=\dfrac{\sum x_if_i}{N}$. Si cada frecuencia se convierte a probabilidad ($f_i/N$), el $÷N$ ya está dentro de $P(x)$.</div>
<div class="warn">Error común: confundir la esperanza con «el valor más probable» o con «lo que saldrá en el próximo intento». $E(X)$ es un promedio a largo plazo, no una predicción de un solo resultado, y puede no ser un valor posible de $X$.</div>
<p>En la pestaña 2 de esta página, la simulación del máximo de dos dados muestra cómo el promedio simulado se acerca a $E(X)=4.472$.</p>
<div class="row" style="margin-top:10px"><button class="btn go" data-act="esp-sim">▶ Ver la simulación: el promedio se acerca a μ</button></div>`);
T('varianza', 'Varianza y desviación estándar de una VA', String.raw`
<div class="eqbox">$$\sigma^2=\sum (x_i-\mu)^2P(x_i)=\sum x_i^2P(x_i)-\mu^2\qquad \sigma=\sqrt{\sigma^2}$$</div>
<p>$E(X^2)=\sum x_i^2P(x_i)$. La forma corta es $\sigma^2=E(X^2)-\mu^2$. $\sigma$ está en las mismas unidades que $X$ y mide cuánto suelen alejarse los valores de $\mu$.</p>
<div class="note">Estadística descriptiva divide entre $n$ ó $n-1$; aquí no hay $÷N$: ya está incluido en cada probabilidad.</div>
<h4>Entonces, ¿cuándo aparece $N$?</h4>
<div class="grid2"><div class="eqbox">$$\text{Con frecuencias: }\ \mu=\frac{\sum x_if_i}{N}\qquad \sigma^2=\frac{\sum f_i(x_i-\mu)^2}{N}$$</div><div class="eqbox">$$\text{Con probabilidades: }\ \mu=\sum x_iP(x_i)\qquad \sigma^2=\sum (x_i-\mu)^2P(x_i)$$</div></div>
<p>Si conviertes cada frecuencia en probabilidad, $P(x_i)=\dfrac{f_i}{N}$, el $÷N$ ya queda «dentro» de cada probabilidad. Símbolos: $\mu$ (mu) = media poblacional o esperanza; $\sigma$ (sigma minúscula) = desviación estándar; $\Sigma$ (sigma mayúscula) = suma.</p>
<p class="sub">Ejemplo del cuadernillo (monedas): $x=-16,2,4,6$ con $P=\tfrac18,\tfrac38,\tfrac38,\tfrac18$ → $\mu=\tfrac88=1$, $\sigma^2=\tfrac{352}{8}-1=43$, $\sigma=\sqrt{43}\approx6.56$.</p>`, true);
T('combinaciones', 'Combinaciones', String.raw`
<div class="eqbox">$$_nC_x=\binom{n}{x}=\frac{n!}{x!\,(n-x)!}$$</div>
<p>Número de formas de elegir $x$ elementos de $n$ cuando el <b>orden no importa</b>. Ej.: $\binom{15}{14}=15$ y $\binom{12}{10}=\dfrac{12\cdot11}{2}=66$. Propiedad útil: $\binom{n}{x}=\binom{n}{n-x}$.</p>`);
T('algebra', 'Repaso de álgebra para la binomial', String.raw`
<p>Antes de la binomial conviene repasar algunas propiedades (del cuadernillo, «Clase de Álgebra»).</p>
<div class="grid2"><div class="eqbox">$$\textbf{Distributiva: } a(b+c)=ab+ac$$</div><div class="eqbox">$$\textbf{Factorizar: } ab+ac=a(b+c)$$</div>
<div class="eqbox">$$\textbf{Conmutativa (suma): } 2+7=7+2$$</div><div class="eqbox">$$\textbf{Conmutativa (producto): } 9\cdot4=4\cdot9$$</div></div>
<p class="sub">«El orden de los sumandos no altera la <b>suma</b>»; «el orden de los factores no altera el <b>producto</b>».</p>
<h4>Desarrollo de un binomio al cuadrado</h4>
<div class="eqbox">$$(a+b)^2=(a+b)(a+b)=a^2+2ab+b^2\qquad (a-b)^2=a^2-2ab+b^2$$</div>
<ol><li>$(a+5)^2=a^2+5a+5a+25=a^2+10a+25$</li><li>$(3-b)^2=9-6b+b^2$</li><li>$(-x+7)^2=x^2-14x+49$</li><li>$(-y-6)^2=y^2+12y+36$</li><li>$(6+9)^2=36+108+81=225$ ✓ (con calculadora $15^2=225$)</li></ol>
<div class="warn">Corrección al cuadernillo: en los ejemplos 2 y 3 el último término es <b>positivo</b> ($+b^2$ y $+49$) y en el 3 también $x^2$ es positivo, porque todo número al cuadrado es positivo: $(-b)^2=b^2$, $(-x)^2=x^2$.</div>
<h4>¿Para qué sirve en la binomial?</h4>
<p>Con $p+q=1$: $(p+q)^n=\sum_{x=0}^{n}\binom{n}{x}p^xq^{n-x}=1$. Cada término del desarrollo es una probabilidad binomial; por eso la tabla suma 1.</p>
<p><b>Para $n=1$</b> (un solo ensayo): $X\in\{0,1\}$ con $P(0)=q$, $P(1)=p$. Entonces $\mu=0\cdot q+1\cdot p=p$ y $\sigma^2=\sum x^2P(x)-\mu^2=p-p^2=p(1-p)=pq$, $\sigma=\sqrt{pq}$. Para $n$ ensayos independientes se suman: $\mu=np$, $\sigma^2=npq$.</p>`, true);
T('binomial', 'Distribución binomial', String.raw`
<p><b>Experimento de Bernoulli:</b> un ensayo con solo dos resultados, <i>éxito</i> (prob. $p$) y <i>fracaso</i> (prob. $q=1-p$).</p>
<p><b>Experimento binomial</b> si cumple:</p>
<ol><li>Hay $n$ ensayos (n fijo).</li><li>Cada ensayo es éxito o fracaso.</li><li>$p$ es la misma en todos los ensayos.</li><li>Los ensayos son <b>independientes</b>.</li></ol>
<p>$X$ = número de éxitos en los $n$ ensayos.</p>
<div class="eqbox">$$b(x;n,p)=\binom{n}{x}p^{x}q^{\,n-x},\quad x=0,1,\dots,n$$
$$\mu=np\qquad \sigma^2=npq\qquad \sigma=\sqrt{npq}$$</div>
<p>$\binom{n}{x}$ cuenta las formas de acomodar los $x$ éxitos; $p^xq^{n-x}$ es la probabilidad de <i>una</i> de esas formas (regla del producto).</p>
<div class="warn">Si se extrae <b>sin reemplazo</b> de una población pequeña, $p$ cambia y no es binomial (es hipergeométrica). Con poblaciones muy grandes sí se usa la binomial como aproximación.</div>`);
T('binomial-conceptos', 'Conceptos y definiciones · Distribución binomial', String.raw`
<h4>Qué es</h4>
<p>Un <b>experimento de Bernoulli</b> es un ensayo con solo dos resultados: <i>éxito</i> (probabilidad $p$) y <i>fracaso</i> (probabilidad $q=1-p$). La <b>distribución binomial</b> es Bernoulli repetido $n$ veces: $X$ = número de éxitos en los $n$ ensayos.</p>
<h4>Cuándo se aplica (las 4 condiciones, con su porqué)</h4>
<ol><li><b>$n$ fijo:</b> se sabe de antemano cuántas veces se repite el ensayo (sin $n$ fijo no hay tabla binomial).</li><li><b>Éxito o fracaso:</b> cada ensayo solo tiene dos resultados (si hay más, hay que agruparlos en «éxito» y «no éxito»).</li><li><b>$p$ igual:</b> la probabilidad de éxito es la misma en todos los ensayos (si cambia, las formas ya no tienen la misma probabilidad).</li><li><b>Independientes:</b> el resultado de un ensayo no cambia la probabilidad del siguiente.</li></ol>
<h4>Cuándo NO se aplica</h4>
<ul><li>Si $p$ <b>cambia</b> de ensayo a ensayo — por ejemplo, al extraer <b>sin reemplazo</b> de una población pequeña — no es binomial: es <b>hipergeométrica</b>. Con poblaciones muy grandes la binomial sí se usa como <b>aproximación</b>.</li><li>Si $n$ <b>no es fijo</b> (no se sabe cuántas veces se repetirá el ensayo).</li><li>Si cada ensayo tiene <b>más de dos resultados</b> que no se pueden agrupar en éxito/fracaso.</li></ul>
<h4>Para qué sirve</h4>
<ul><li>Calcular $P(X=x)$ (probabilidad de exactamente $x$ éxitos) y probabilidades <b>acumuladas</b> y <b>colas</b>, como $P(X\ge 1)=1-q^n$ (al menos un éxito).</li><li>Resumir con $\mu=np$ y $\sigma=\sqrt{npq}$.</li><li>Usos típicos: águilas en $n$ monedas, artículos defectuosos en una muestra, aciertos al adivinar en un examen de opción múltiple.</li></ul>
<h4>Fórmulas</h4>
<div class="eqbox">$$P(X=x)=\binom{n}{x}p^x q^{n-x},\quad x=0,1,\dots,n$$</div>
<div class="eqbox">$$\mu=np\qquad \sigma^2=npq\qquad \sigma=\sqrt{npq}$$</div>
<p><b>Qué es cada elemento:</b> $n$ = número de ensayos (repeticiones); $x$ = número de éxitos que se preguntan; $p$ = probabilidad de éxito en <i>un</i> ensayo; $q=1-p$ = probabilidad de fracaso en <i>un</i> ensayo; $\binom{n}{x}$ = número de formas de acomodar los $x$ éxitos entre los $n$ ensayos; $p^x q^{n-x}$ = probabilidad de <b>una</b> de esas formas (regla del producto: se multiplican las probabilidades de los ensayos independientes).</p>`);
T('poisson', 'Distribución de Poisson (complemento)', String.raw`
<p>Cuenta el número de ocurrencias de un evento en un <b>intervalo</b> de tiempo o espacio (llamadas por hora, accidentes por mes, ratas por manzana), cuando los eventos ocurren de forma independiente y a una tasa media constante.</p>
<div class="eqbox">$$P(X=x)=\frac{e^{-\lambda}\lambda^{x}}{x!},\quad x=0,1,2,\dots$$
$$\mu=\lambda\qquad\sigma^2=\lambda\qquad\sigma=\sqrt\lambda$$</div>
<ul><li>$\lambda$ es el promedio de ocurrencias <b>en el intervalo que se pregunta</b>: si son 4 por hora, en 30 min $\lambda=2$.</li><li>No hay máximo de ocurrencias (x puede ser cualquier entero ≥ 0).</li><li>Aproxima a la binomial cuando $n$ es grande y $p$ pequeña, con $\lambda=np$ (regla usual: $n\ge20$ y $p\le0.05$).</li></ul>
<div class="note">La distribución de Poisson no aparece en la carta descriptiva 2024; está porque tu problemario la incluye.</div>`);
T('densidad', 'Variable continua y función de densidad', String.raw`
<p>En una VA continua la probabilidad se calcula sobre <b>intervalos</b>, como el <b>área bajo la función de densidad</b> $f(x)$ y sobre el intervalo.</p>
<ul><li>$f(x)\ge0$ y el área total bajo la curva es 1.</li><li>$P(a\le X\le b)=$ área entre $a$ y $b$.</li><li>$P(X=x)=0$ (un punto no tiene longitud ni área); por eso $P(a<X<b)=P(a\le X\le b)$.</li></ul>
<p>Cuando todos los puntos de un intervalo $[a,b]$ son igualmente probables (uniforme): $P(c\le X\le d)=\dfrac{d-c}{b-a}$ (cociente de longitudes, como el enfoque clásico).</p>`);
T('normal', 'Distribución normal', String.raw`
<div class="eqbox">$$f(x)=\frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}}$$</div>
<ul><li>Curva en <b>forma de campana</b>, simétrica respecto de $x=\mu$ (media = mediana = moda).</li><li>La distancia de $\mu$ a los puntos donde cambia la concavidad es $\sigma$.</li><li>Área total = 1; hacia cada lado de $\mu$ el área es 0.5.</li><li>Las probabilidades mayores están en intervalos centrados en $\mu$; la cola se acerca al eje pero no lo toca.</li><li>$\mu$ la mueve de lugar; $\sigma$ la hace más alta y angosta (σ chica) o más baja y ancha (σ grande).</li></ul>
<p>Se escribe $X\sim N(\mu,\sigma)$.</p>`);
T('empirica', 'Regla empírica (68 – 95 – 99.7)', String.raw`
<p>En una distribución normal (o aproximadamente normal):</p>
<table class="tb"><thead><tr><th>Intervalo</th><th>Aprox.</th><th>Valor exacto</th></tr></thead><tbody>
<tr><td>$\mu\pm1\sigma$</td><td>68 %</td><td>68.27 %</td></tr><tr><td>$\mu\pm2\sigma$</td><td>95 %</td><td>95.45 %</td></tr><tr><td>$\mu\pm3\sigma$</td><td>99.7 %</td><td>99.73 %</td></tr></tbody></table>
<p>Sirve para estimaciones rápidas (estatura, tallas, tiempos, errores de medición) sin usar tablas.</p>`);
T('estandar', 'Normal estándar y estandarización', String.raw`
<p>La <b>normal estándar</b> es $Z\sim N(0,1)$. Cualquier normal se convierte a ella con</p>
<div class="eqbox">$$Z=\frac{X-\mu}{\sigma}$$</div>
<p>$z$ dice <b>cuántas desviaciones estándar</b> se aleja $x$ de la media. Se cumple $P(a\le X<b)=P\!\left(\dfrac{a-\mu}{\sigma}\le Z<\dfrac{b-\mu}{\sigma}\right)$.</p>
<ul><li>$P(Z\le z)=\Phi(z)$ se lee en la tabla z (menú lateral) o con una calculadora/celular.</li><li>$\Phi(-z)=1-\Phi(z)$ (simetría).</li><li>$P(a\le Z\le b)=\Phi(b)-\Phi(a)$.</li></ul>`);
T('poblacion', 'Población, muestra, parámetro y estadístico', String.raw`
<ul><li><b>Población:</b> todos los elementos de interés. Sus características numéricas son <b>parámetros</b> (fijos, casi siempre desconocidos): $\mu$, $\sigma$, $p$.</li>
<li><b>Muestra:</b> subconjunto que sí se observa. Sus características son <b>estadísticos</b> (cambian de muestra en muestra): $\bar x$, $s$, $\hat p$.</li>
<li><b>Muestreo aleatorio simple (MAS):</b> cada elemento de la población tiene la misma probabilidad de entrar y los elementos se eligen de forma independiente.</li></ul>
<table class="tb"><thead><tr><th></th><th>Población</th><th>Muestra</th></tr></thead><tbody><tr><td>Media</td><td>$\mu$</td><td>$\bar x$</td></tr><tr><td>Desv. estándar</td><td>$\sigma$</td><td>$s$</td></tr><tr><td>Proporción</td><td>$p$</td><td>$\hat p=x/n$</td></tr></tbody></table>
<div class="tip">Como cada muestra da un $\bar x$ distinto, <b>un estimador es una variable aleatoria</b>: tiene su propia distribución (distribución muestral).</div>`);
T('errorstd', 'Error estándar', String.raw`
<p>Es la desviación estándar de un estimador. Mide cuánto varían los valores del estimador de una muestra a otra.</p>
<div class="eqbox">$$\sigma_{\bar X}=\frac{\sigma}{\sqrt n}\qquad\qquad \sigma_{\hat p}=\sqrt{\frac{pq}{n}}$$</div>
<p>Al aumentar $n$ el error estándar disminuye (para reducirlo a la mitad hace falta cuadruplicar $n$).</p>`);
T('tlc', 'Teorema del Límite Central', String.raw`
<p>Si de una población con media $\mu$ y desviación estándar $\sigma$ (finita) se toman muestras aleatorias de tamaño $n$ <b>suficientemente grande</b>, la distribución de la media muestral es aproximadamente normal, <b>sin importar la forma de la población</b>:</p>
<div class="eqbox">$$\bar X\approx N\!\left(\mu,\ \frac{\sigma}{\sqrt n}\right)\qquad \mu_{\bar X}=\mu,\ \ \sigma_{\bar X}=\frac{\sigma}{\sqrt n}$$</div>
<ul><li>Regla práctica: $n\ge30$. Si la población es muy sesgada puede necesitarse más; si es simétrica, menos; si es normal, $\bar X$ es normal para cualquier $n$.</li>
<li><b>Proporción:</b> $\hat p\approx N\!\left(p,\sqrt{\dfrac{pq}{n}}\right)$ cuando $np\ge10$ y $nq\ge10$ (algunos textos usan 5).</li></ul>
<p>Las fórmulas de $\sigma/\sqrt n$ suponen muestreo con reemplazo o población muy grande respecto de la muestra.</p>`);
T('estimacion', 'Tipos de inferencia: estimar y contrastar', String.raw`
<ul><li><b>Estimación:</b> se desconoce un parámetro y se quiere un valor aproximado. <i>Puntual</i>: un número ($\bar x$, $\hat p$). <i>Por intervalo</i>: un rango de valores plausibles con un nivel de confianza.</li>
<li><b>Contraste de hipótesis:</b> alguien afirma algo sobre el parámetro y se verifica si la muestra lo contradice.</li></ul>
<div class="note">Estimar = «¿cuánto vale?». Contrastar = «¿será cierto que vale…?».</div>`);
T('ic', 'Intervalo de confianza', String.raw`
<div class="eqbox">$$\bar x\pm z_{\alpha/2}\frac{\sigma}{\sqrt n}\qquad\qquad \hat p\pm z_{\alpha/2}\sqrt{\frac{\hat p\,\hat q}{n}}$$</div>
<p>Estimador ± <b>margen de error</b> $E=z_{\alpha/2}\cdot$(error estándar). Si no se conoce $\sigma$ y $n\ge30$ se usa $s$.</p>
<table class="tb"><thead><tr><th>Confianza</th><th>$z_{\alpha/2}$</th></tr></thead><tbody><tr><td>90 %</td><td>1.645</td></tr><tr><td>95 %</td><td>1.960</td></tr><tr><td>99 %</td><td>2.576</td></tr></tbody></table>
<h4>¿Qué significa «95 % de confianza»?</h4>
<p>Que el <b>procedimiento</b> produce intervalos que contienen al parámetro en el 95 % de las muestras. Un intervalo ya calculado o contiene al parámetro o no; no se dice «hay 95 % de probabilidad de que $\mu$ esté aquí».</p>
<ul><li>Más confianza → intervalo <b>más largo</b>.</li><li>Mayor $n$ → intervalo <b>más corto</b>.</li></ul>
<p>Tamaño de muestra para un margen $E$: $n=\left(\dfrac{z\sigma}{E}\right)^2$ (media) y $n=\dfrac{z^2\,pq}{E^2}$ (proporción; sin dato previo se usa $p=0.5$). Se redondea hacia arriba.</p>`);
T('hipotesis', 'Contraste de hipótesis', String.raw`
<ol><li><b>Hipótesis:</b> $H_0$ (nula, con «=») y $H_1$ (alternativa): bilateral $\ne$, cola derecha $>$ o cola izquierda $<$.</li>
<li><b>Nivel de significancia</b> $\alpha$ (p. ej. 0.05): probabilidad máxima de rechazar $H_0$ siendo verdadera (error tipo I).</li>
<li><b>Estadístico de prueba</b> (bajo $H_0$): $z=\dfrac{\hat p-p_0}{\sqrt{p_0q_0/n}}$ ó $z=\dfrac{\bar x-\mu_0}{\sigma/\sqrt n}$.</li>
<li><b>Regla:</b> región de rechazo (valor crítico) <i>o</i> valor $p$.</li>
<li><b>Conclusión</b> en el contexto del problema.</li></ol>
<table class="tb"><thead><tr><th></th><th>$H_0$ verdadera</th><th>$H_0$ falsa</th></tr></thead><tbody><tr><td>Rechazo $H_0$</td><td>Error tipo I (prob. $\alpha$)</td><td>Decisión correcta</td></tr><tr><td>No rechazo $H_0$</td><td>Decisión correcta</td><td>Error tipo II (prob. $\beta$)</td></tr></tbody></table>
<div class="warn">«No rechazar $H_0$» no prueba que $H_0$ sea cierta: solo que la muestra no da evidencia suficiente en su contra. Por eso es más preciso decir «no se rechaza» que «se acepta».</div>`);
T('pvalor', 'Valor p', String.raw`
<p>Es la probabilidad, <b>suponiendo que $H_0$ es verdadera</b>, de obtener un estadístico tan extremo o más que el observado.</p>
<ul><li>Cola derecha: $p=P(Z\ge z)$ · cola izquierda: $p=P(Z\le z)$ · bilateral: $p=2\,P(Z\ge|z|)$.</li><li>Si $p\le\alpha$ → <b>se rechaza</b> $H_0$. Si $p>\alpha$ → no se rechaza.</li></ul>
<p>Es la vía que usan los paquetes computacionales; el valor crítico (región de rechazo) da la misma decisión.</p>`);

'use strict';
/* Carta descriptiva · CCH-UNAM 2024 (generado por mkplan.py desde estadistica2_carta.md, con símbolos corregidos) */
const PLAN = [
 {
  "n": 1,
  "t": "Modelos de probabilidad y sus aplicaciones",
  "h": 24,
  "prop": "Al finalizar la unidad, el alumnado: Se apropiará del concepto de variable aleatoria y analizará las distribuciones de probabilidad con sus medidas de tendencia y variabilidad, abordando en particular los modelos Binomial y Normal para resolver problemas.",
  "rows": [
   [
    "1. Reconoce una variable aleatoria discreta y construye su distribución de probabilidad. <br>2. Construye distribuciones aproximadas frecuencialmente, utilizando simuladores digitales. <br>3. Interpreta el valor de la esperanza matemática y la desviación estándar en el contexto de una investigación o problema.",
    "Variables aleatorias discretas y sus distribuciones de probabilidad <br>• Ejemplos de variables aleatorias discretas y sus distribuciones de probabilidad. <br>• Esperanza matemática y desviación estándar de una variable aleatoria discreta.",
    "Se sugiere introducir esta unidad planteando alguna situación en la que se requiera asignar números a los resultados de un experimento aleatorio. Por ejemplo: <br><br>- Una persona paga §15 para entrar a un juego en el que lanza 4 monedas comunes, una de §1, una de §5 y dos de §10. Gana todas las monedas que caigan en sol. ¿Conviene participar en este juego? ¿Qué se tendría que analizar para fundamentar si conviene o no? Listar los resultados que se pueden obtener en los lanzamientos y las ganancias netas correspondientes. Deducir la probabilidad de cada posible ganancia neta. Puede resolverse también usando un simulador para aproximar frecuencialmente la distribución de probabilidad de la ganancia neta. Para darle un sentido práctico al valor esperado de una variable aleatoria, se puede usar un ejemplo como el que sigue: <br><br>- Una variable aleatoria indica el mayor de los números obtenidos al lanzar dos dados comunes. La pregunta que nos proponemos contestar es: ¿cuál es el promedio de los valores que toma la variable aleatoria? Se puede hacer una simulación en cualquier software o trabajar en el aula solicitando que cada estudiante repita el experimento 15 o 20 veces y registre el máximo en cada lanzamiento doble. Se reúne la información de todo el grupo en el pizarrón. Supongamos que, en 600 lanzamientos de 2 dados, el máximo fue 1 en 19 ocasiones, 2 en 49 de las repeticiones, 3 en 90 ocasiones, 4 en 103, 5 en 160 y 6 en 179 de las repeticiones. El promedio de los resultados obtenidos es: <br><br>[1(19) + 2(49) + 3(90) + 4(103) + 5(160) + 6(179)] / 600 = 1(19/600) + 2(49/600) + 3(90/600) + 4(103/600) + 5(160/600) + 6(179/600) = 4.455 <br><br>Las frecuencias relativas aproximan el valor de las probabilidades correspondientes, por lo que, si queremos tener una aproximación de este promedio sin repetir un gran número de veces el experimento, podemos calcular la esperanza dada por: <br><br>E(X) = 1·P[X=1] + 2·P[X=2] + 3·P[X=3] + 4·P[X=4] + 5·P[X=5] + 6·P[X=6] = 1(1/36) + 2(3/36) + 3(5/36) + 4(7/36) + 5(9/36) + 6(11/36) = 4.47"
   ],
   [
    "4. Identifica las características de un proceso binomial. <br>5. Construye el modelo para la distribución binomial y visualiza su forma para distintos valores de n y p, apoyándose en simuladores digitales. <br>6. Aplica el modelo binomial, su valor esperado y su desviación estándar en problemas contextualizados interpretando los resultados.",
    "Distribución binomial <br>• Experimentos Bernoulli y Binomial. <br>• Función de distribución binomial, esperanza matemática y desviación estándar. <br>• Aplicaciones.",
    "Se busca que la fórmula de la distribución binomial no solo se presente, sino que sea deducida en un ejemplo sencillo como el siguiente: <br><br>• Analizar la cantidad de águilas en cuatro lanzamientos de una moneda común. Tras verificar que cumple las condiciones de un experimento Binomial, analizar cuántos resultados hay en los que ocurren 0, 1, 2, 3 o 4 águilas. Calcular la probabilidad de cada uno de esos resultados usando la regla del producto para las probabilidades de éxito y fracaso. Acudir a las combinaciones para contar las formas en que se pueden acomodar las diversas cantidades de águilas en los cuatro lanzamientos. Cuando haya quedado claro el ejemplo, preguntar al alumnado cómo sería la fórmula general para n repeticiones y x éxitos."
   ],
   [
    "7. Comprende que, en el caso de variables aleatorias continuas, la probabilidad debe calcularse para valores dentro de un intervalo. <br>8. Identifica que la probabilidad de que una variable continua tome valores en un intervalo es el área debajo de su función de densidad y sobre el intervalo.",
    "Variables aleatorias continuas y sus funciones de densidad <br>• Modelos de probabilidad continuos. <br>• La probabilidad como área bajo la curva.",
    "Se sugiere abordar algún problema en donde se requiera usar mediciones geométricas como longitud o área. Por ejemplo: <br><br>• Un delincuente tiene una conversación telefónica de 15 minutos y habla de información comprometedora en el intervalo de tiempo [3, 5] minutos. <br><br><em class=\"fig\">(Figura: recta de 0 a 15 minutos con el intervalo [3, 5] resaltado.)</em> <br><br>La policía, que le sigue la pista desde hace tiempo, logra interceptar la llamada en un instante aleatorio x y escucha toda la conversación a partir de ese momento. ¿En qué intervalo debe caer x para que la policía escuche toda la información comprometedora? ¿Y para que escuche parte de esa información? ¿Cómo se podría calcular la probabilidad de esos eventos? Discutir primero la necesidad de cambiar el conteo por la longitud para aplicar el enfoque clásico en este caso. Calcular las probabilidades usando el cociente de longitud favorable entre longitud total. Preguntar por la probabilidad de que la policía se conecte exactamente en el momento en que empieza la información comprometedora y llegar a la conclusión de que esa probabilidad es cero porque la longitud favorable es la de un punto."
   ],
   [
    "9. Esboza la curva de densidad para una variable aleatoria aproximadamente normal, a partir de la suavización de un polígono de frecuencias con ayuda de un simulador digital. <br>10. Identifica a la media como el punto donde se levanta el eje de simetría y descubre que la probabilidad de obtener valores cercanos a esa media es grande. <br>11. Calcula probabilidades en una distribución normal aplicando la Regla Empírica, dentro de problemas contextualizados interpretando los resultados. <br>12. Calcula probabilidades en una distribución normal estándar. <br>13. Aplica el proceso de estandarización para resolver problemas con cualquier distribución normal. <br>14. Contrasta el área bajo la gráfica para una situación de comportamiento normal con su correspondiente área en la gráfica del modelo estandarizado.",
    "Distribución normal <br>• Características de una distribución normal y su utilidad. <br>• Identificación geométrica de la esperanza y la desviación estándar. <br>• Normal estándar y el cálculo de probabilidades. <br>• Otras distribuciones normales y su relación con la normal estándar. <br>• Problemas de aplicaciones.",
    "Se busca mostrar a la distribución normal como resultado de un proceso de refinamiento de una distribución Binomial cuando se va aumentando el número de repeticiones independientes del experimento Bernoulli. <br><br>• Usar un software como GeoGebra para visualizar el histograma y el polígono de frecuencias de una distribución Binomial con p = 0.05 o bien p = 0.95, y n= 5. Ver cómo van cambiando las gráficas cuando n va en aumento usando valores como n = 20, 50, 100, 125, 150, acercándose cada vez más a una campana de Gauss con eje de simetría en E(X) = np. También se pueden usar simulaciones en las que el valor de n se mueve mediante un deslizador, por ejemplo, <a href=\"https://www.geogebra.org/m/gv5jfcy4\" target=\"_blank\" rel=\"noopener\">https://www.geogebra.org/m/gv5jfcy4</a> <br><br>Para acercar al alumnado a las características especiales de esta importante distribución, mostrar que se cumple lo siguiente en cualquier gráfica normal usando simuladores digitales: <br><br>a) El punto donde se levanta el eje de simetría es la media o esperanza. b) La distancia del eje de simetría al punto donde cambia la concavidad de la campana (hacia cualquiera de los lados) es la desviación estándar. c) El área total debajo de la curva es 1 y del eje de simetría hacia uno de los lados es 0.5. d) La forma de campana garantiza que las probabilidades más grandes se obtienen en intervalos simétricos respecto a la media y que son igualmente pequeñas las probabilidades de intervalos que se alejan de la media hacia la derecha que hacia la izquierda. Para mostrar la utilidad práctica de la distribución normal, se puede: <br><br>• Emplear la regla empírica para calcular probabilidades en intervalos con centro en la media y longitudes laterales de 1, 2 o 3 veces la desviación estándar, en contextos como la estatura, la talla de los pies u otras medidas morfológicas en poblaciones grandes, el tiempo en que hace efecto un medicamento o la magnitud de errores cometidos en mediciones, entre otros. <br><br>Para mostrar la relación entre la Normal estándar y otras distribuciones normales, se propone: <br><br>• Identificar la distribución normal estándar en términos de su eje de simetría y su desviación estándar y calcular probabilidades usando aplicaciones disponibles en celulares. En tanto se sigan usando tablas en los exámenes extraordinarios, será necesario que se explique la forma de operarlas. Explicar en qué consiste la estandarización de una variable con otra distribución normal y visualizar en un software como GeoGebra o un simulador digital que el área que corresponde a <br><br>P[a ≤ X < b] es igual al área que corresponde a P[(a − μ)/σ ≤ Z < (b − μ)/σ] en varios casos particulares antes de presentar la formulación general."
   ]
  ]
 },
 {
  "n": 2,
  "t": "Distribuciones muestrales",
  "h": 18,
  "prop": "Al finalizar la unidad, el alumnado: Comprenderá la relación de la probabilidad con la estadística mediante el análisis de las distribuciones de la media y la proporción muestrales a través del Teorema del Límite Central, para desarrollar su razonamiento estadístico.",
  "rows": [
   [
    "1. Identifica a los estadísticos como indicadores del posible valor puntual de sus correspondientes parámetros. <br>2. Construye muestras aleatorias simples a partir de una población con distribución conocida y calcula los valores de un estimador en cada muestra. <br>3. Concluye que los estimadores son variables aleatorias. <br>4. Elabora la distribución de probabilidad de un estimador en un ejemplo sencillo. <br>5. Formula conjeturas acerca del comportamiento de una variable en la población, a partir de los datos de una muestra, en el contexto de una investigación o un problema.",
    "Población y muestra <br>• Variabilidad muestral. <br>• Parámetros y estadísticos <br>• Muestreo aleatorio simple. <br>• Cálculo de una distribución muestral.",
    "Con el objetivo de reconocer la variabilidad de las muestras y la posible relación entre los valores de los estimadores y los parámetros, se sugiere utilizar un problema de este tipo: <br><br>• En un cuestionario digital (Microsoft Forms, Google Forms u otro), realizar una pequeña encuesta entre el alumnado en la que se pregunte el género (hombre, mujer, no binario) y cuánto dinero trae en los bolsillos. Los resultados de la encuesta serán los datos poblacionales. Solicitar al alumnado que se calcule la media poblacional de dinero (μX ) y la proporción poblacional de mujeres (p). Organizar al alumnado en equipos de 5 personas de manera aleatoria, y ya agrupados, cada uno debe decir cuánto dinero trae en su bolsillo, para que se calcule el promedio por persona del dinero en cada equipo. Recoger la información de cada equipo en el pizarrón. Organizar nuevos equipos aleatorios de 5 integrantes para que hagan lo mismo y recoger los resultados. <br><br>Organizar una discusión grupal con preguntas como: ¿Los promedios obtenidos en las muestras son parecidos entre sí?, ¿en cuántas muestras estos promedios estuvieron muy alejados del resto? ¿Cuántos de los promedios de las muestras se parecen al promedio poblacional? Si se forman equipos por tercera vez al azar, ¿los promedios serán similares? Usando la lista numerada de los datos poblacionales y con el apoyo de algún generador digital de números aleatorios, indique a los equipos que tomen un par de muestras aleatorias de 25 elementos de la población, en las que calculen la media muestral de dinero ( ) y la proporción muestral de mujeres (). Solicitar que comparen esos resultados con la media y proporción poblacionales. Reúna los resultados de todas las muestras en el pizarrón. Finalice la actividad con una discusión grupal en la que se analice la cercanía de los valores de las medias y proporciones muestrales entre sí y con los parámetros. Pregunte si se observó algún cambio al aumentar el tamaño de las muestras. <br><br>Se propone determinar una distribución muestral haciendo cálculos directos en una situación como la siguiente: <br><br>• Suponer que, en una población de estudiantes, la variable aleatoria X = edad de un alumnado elegido al azar, puede tomar los valores 15, 16, 17 y 18 años con las siguientes <br><br>probabilidades: <br>x: 15, 16, 17, 18 <br>P[X = x]: 0.2, 0.3, 0.2, 0.3 <br><br>Con base en la información de la tabla calcular la media ( μX ) y su varianza ( σ²X ). Se van a comparar esos parámetros con los valores de las medias muestrales en muestras aleatorias simples de tamaño 2. <br><br>Solicitar que enlisten todas las posibles parejas de edades que se pueden obtener y calculen la media de cada una ( ). Se sugiere preguntar ¿en cuántas muestras de dos elementos la media de la muestra coincide con la media de la población? ¿Cuáles son todos los valores que puede tomar la media de una muestra de dos elementos? Guiar una discusión utilizando las respuestas anteriores para que el alumnado construya la distribución de probabilidad <br><br>de las medias muestrales (tabla para completar): <br>x̄: 15, 15.5, … <br>P[X̄ = x̄]: 0.04, 0.12, … <br>Solicitar que calculen la esperanza de la media muestral (μx̄) y la varianza de la media muestral (σ²x̄). <br><br>Realizar algunas preguntas en discusión grupal como: ¿Qué relación hay entre μX y μX ?, ¿Entre qué se debe dividir para obtener ?"
   ],
   [
    "6. Comprueba que los estimadores media y proporción muestral se distribuyen de manera aproximadamente normal, al trabajar con muestras grandes con la ayuda de la simulación por computadora. <br>7. Construye las distribuciones muestrales para la media y la proporción, bajo las condiciones del Teorema del Límite Central. <br>8. Emplea las distribuciones muestrales para calcular probabilidades sobre la media y la proporción muestral cuando se conocen los parámetros.",
    "Las variables aleatorias media y proporción muestrales <br>• Teorema del Límite Central. <br>• Distribución muestral de medias. <br>• Distribución muestral de proporciones.",
    "Para que el alumnado visualice las conclusiones del Teorema del Límite Central y se dé cuenta de que no importa como sea la distribución poblacional, se puede aplicar una sugerencia como la siguiente. <br><br>• Solicitar al alumnado que utilice algún simulador digital con la ayuda de su celular e internet, en el que pueda elegir la forma de la distribución poblacional, su media y su desviación estándar, así como el tamaño de la muestra y el número de muestras que se simularán. Por ejemplo, se puede usar <a href=\"https://onlinestatbook.com/stat_sim/sampling_dist/\" target=\"_blank\" rel=\"noopener\">https://onlinestatbook.com/stat_sim/sampling_dist/</a> <br><br>Este simulador ofrece varias distribuciones para ser usadas como distribución poblacional y también ofrece la posibilidad de que el usuario construya la forma de esa <br><br>distribución moviendo barras de un histograma de manera táctil. Esta es una opción: <br><em class=\"fig\">(Figura: captura del simulador con la población padre —«Parent population (can be changed with the mouse)»— y sus estadísticos mean, median, sd, skew y kurtosis.)</em> <br><br>Solicitar al alumnado que observe los valores de los parámetros poblacionales que muestra el simulador: μX (mean) y X (sd). Para la cantidad de muestras que se simulan, se ofrecen tres opciones: 5, 10000 y 100000, y para el tamaño de las muestras se ofrecen seis posibilidades: 2, 5, 10, 16, 20 y 25. Una vez que se realizan las simulaciones, se presenta la distribución de la media muestral en azul: <br><br><em class=\"fig\">(Figura: captura del simulador con la distribución de la media muestral y sus estadísticos: Reps = 10000, mean, median, sd, skew, kurtosis.)</em> <br><br>Solicitar al alumnado que cambie el tamaño de las muestras y analice las variaciones que se producen. También puede cambiar la distribución poblacional. Conviene que completen <br><br>una tabla como la siguiente: <br>Media poblacional μX = ___ · Desviación estándar poblacional σX = ___ <br>Para cada tamaño de muestra n = 2, n = 5, n = 10 y n = 25, registrar: esperanza de las medias muestrales (μx̄ = ___), desviación estándar de las medias muestrales o error estándar (σx̄ = ___) y la gráfica de la distribución de las medias. <br><br>Cerrar la actividad solicitando que contesten preguntas como: ¿Se parecen los histogramas de la distribución poblacional y la distribución muestral? El histograma de la distribución muestral, ¿se parece a alguna distribución que conozcas?, ¿cuál? Al cambiar el tamaño de las muestras de 2 a 25, ¿qué sucede con el ancho y la altura de las gráficas? <br><br>Compara la media poblacional con la esperanza de las medias muestrales para diferentes tamaños de muestra. ¿Qué relación hay entre μX y μX? ¿Cómo es la dispersión en la distribución de las medias muestrales cuando el tamaño de la muestra va aumentando?"
   ]
  ]
 },
 {
  "n": 3,
  "t": "Inferencia estadística",
  "h": 22,
  "prop": "Al finalizar la unidad, el alumnado: Realizará inferencias formales sobre los valores de los parámetros, a partir del análisis de los estimadores en una muestra aleatoria, para respaldar la toma de decisiones en una investigación estadística, iniciando el desarrollo de su pensamiento estadístico.",
  "rows": [
   [
    "1. Distingue los tipos de inferencias estadísticas que se abordarán y reconoce cuándo se requiere estimar un parámetro y cuándo verificar una hipótesis respecto a un parámetro desconocido.",
    "Tipos de inferencias estadísticas <br>• Estimación. <br>• Contraste de hipótesis.",
    "Se busca generar discusiones que muestren la necesidad de tener información sobre el valor de un parámetro desconocido, o verificar una conjetura, solo con la información de una muestra aleatoria. Por ejemplo, plantear situaciones como las siguientes: <br><br>• Se pretende juntar tapas de plástico para apoyar una Asociación Civil que ayuda a niños con cáncer, pero no se cuenta en el plantel con un espacio para almacenarlas. Por lo tanto, se deberán colectar el mismo día que serán recogidas. La Asociación necesita conocer un aproximado de la cantidad de tapitas que le serán entregadas para organizar la recolección. <br><br>Discutir con el alumnado: ¿cómo podemos realizar esta predicción?, ¿cuál es la población de interés?, ¿tenemos acceso a ella previo al día de recolección?, ¿qué nos interesa conocer de esa población? Partiendo de una prueba piloto en un grupo, ¿qué podríamos medir en ella para predecir la cantidad de tapas que en promedio llevará cada estudiante del plantel el día de la recolección? <br><br>• ¿Cuántos han visto la película Avengers Infinity War? En esa película se afirma que Thanos consigue eliminar a la mitad de la población del Universo. Al final de la película se pueden identificar personajes que se esfumaron y otros que no lo hicieron. Con esa información, ¿es posible corroborar la afirmación de Thanos? <br><br>• Discutir con el alumnado: si se desea verificar la proporción de eliminados, ¿cuál sería la población de interés?, ¿tenemos acceso a ella?, ¿cómo se puede usar la información con la que se cuenta para verificar si es verdad lo que afirma Thanos?"
   ],
   [
    "2. Identifica el concepto de estimación por intervalos en el contexto de una investigación o un problema. <br>3. Construye las expresiones para el cálculo de intervalos de confianza para la media y la proporción, bajo las condiciones del Teorema del Límite Central. <br>4. Calcula el intervalo de confianza para la media y la proporción e interpreta el resultado obtenido en el contexto de una investigación o problema.",
    "Intervalos de confianza para la media y la proporción de la población <br>• Estimación puntual y por intervalos. <br>• Significado del nivel de confianza. <br>• Determinación de un intervalo de confianza para la media y la proporción de la población. <br>• Relaciones entre nivel de confianza, tamaño de muestra y longitud del intervalo. <br>• Aplicación e interpretación de resultados.",
    "Para analizar los elementos que componen un intervalo de confianza, se puede dar continuidad al ejemplo de la recolección de tapas de plástico de la siguiente manera. <br><br>• Se solicita que cada estudiante colecte tapas de plástico y las lleve al salón un día preestablecido. Reunir el conjunto de tapas y calcular el promedio por estudiante. Si no es posible realizar la experimentación, considerar que se tiene ese dato. Discutir sí lo observado en el grupo se puede generalizar a la recolección en todo el plantel. ¿Cómo se puede utilizar esta información del grupo para estimar la cantidad de tapas que en promedio llevará cada estudiante participante del plantel? Guiar la discusión para concluir que conviene calcular un intervalo y mostrar el procedimiento para calcularlo. <br><br>Se busca que el alumnado comprenda el significado del nivel de confianza, con actividades como: <br><br>• Utilizar un simulador interactivo o un software especializado y plantear la situación en la que se conoce el parámetro, se extrae un gran número de muestras y con cada muestra se determina un intervalo. Esto permite verificar en la práctica qué proporción de intervalos sí contienen el parámetro. Cambiar el nivel de confianza y verificar cómo cambia esta proporción. <br><br>• Discutir las relaciones entre el nivel de confianza, el tamaño de muestra y la longitud del intervalo, para lo cual se recomienda el uso de herramientas tecnológicas. <br><br>Conviene concluir la discusión del tema anterior construyendo un intervalo de confianza en los contextos iniciales, por ejemplo: <br><br>• En la película Avengers Infinity War, un espectador observó que de 40 personajes que participaron en la película, 18 se esfumaron. Considerar ese resultado como una muestra aleatoria para calcular un intervalo para estimar la proporción de la población del Universo que se esfumó con un nivel de confianza del 95%."
   ],
   [
    "5. Comprende el concepto de contraste de hipótesis, para una media y para una proporción, bajo las condiciones del Teorema del Límite Central. <br>6. Construye contrastes de hipótesis para la media y para la proporción, preferentemente con el uso de herramientas tecnológicas, en el contexto de una investigación o un problema. <br>7. Concluye si se rechaza o no una hipótesis estadística para la media o para la proporción, en el contexto de una investigación o un problema.",
    "Contraste de hipótesis para la media y la proporción de la población. <br>• Tipos de parejas de Hipótesis. <br>• Interpretación del nivel de significancia. <br>• Estadístico de Prueba. <br>• Desarrollo del contraste: región de rechazo o valor p. <br>• Aplicación e interpretación de resultados.",
    "Para presentar los elementos de un contraste de hipótesis y el procedimiento a realizar, se sugiere emplear los contextos trabajados con anterioridad. Por ejemplo: <br><br>• En el ejemplo de recolección de tapas de plástico, agregar la siguiente consideración: la Asociación solo puede hacer la recolección a domicilio cuando la cantidad de tapas es de al menos 10 mil 000 tapas. Considerar la información obtenida en el grupo como una muestra aleatoria para responder: ¿se alcanzará el promedio por estudiante necesario para lograr la recolección de la Asociación en el plantel? Para responder, considerar que participan 500 estudiante. ¿Y si fueran 1000 estudiante? <br><br>Para realizar una aplicación, se puede usar el otro contexto. <br><br>• Thanos afirma que consigue eliminar a la mitad de la población del Universo. Un espectador de Avengers Infinity War considera que el desastre fue mayor pues de 64 personajes que participaron 35 se esfumaron. Para un nivel de significancia del 5%, ¿se acepta lo dicho por Thanos? <br><br>El profesorado decidirá trabajar contraste de hipótesis a través de los valores críticos propios del enfoque clásico, o a partir del p–valor, ya que esta última vía es la recurrente en los paquetes computacionales."
   ]
  ]
 }
];

'use strict';
/* BANCO DE PROBLEMAS: contenedor y ayudantes (los problemas se agregan en bank_*.js) */
const BANK = [];
const TG = { fdp: { t: 'FDP', c: 'b' }, esp: { t: 'Esperanza', c: 'v' }, bin: { t: 'Binomial', c: 'c' }, poi: { t: 'Poisson', c: 'g' }, rev: { t: 'Repaso', c: 'b' } };
const add = (grp, n, title, q, parts, tags = [], ctx = '') => BANK.push({ id: grp + n, grp, n, title, q, parts, ctx, tags: [TG[grp], ...tags].filter(Boolean) });
const quizWidget = (p, id, items, labA, labB, keyA, keyB, ex = {}) => {
  let q = 0, sc = 0, lock = false; const o = shuf(items), box = $('#' + id, p);
  let nx = () => { lock = false; box.innerHTML = q >= o.length ? `<div class="big bounce">${sc}/${o.length}</div><p class="sub">Aciertos</p><button class="btn go" data-act="${id}-r">Repetir</button>` : `<p style="font-weight:700">${o[q][0]}</p><div class="quiz-opt">${(ex.opts || [[keyA, labA], [keyB, labB]]).map(([k, l]) => `<button class="opt" data-act="${id}-a" data-k="${k}">${l}</button>`).join('')}</div><p class="sub" id="${id}-w"></p>`; };
  ACT[id + '-a'] = el => { if (lock) return; lock = true; const ok = el.dataset.k === o[q][1]; if (ok) sc++; el.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opt', box).find(b => b.dataset.k === o[q][1]).classList.add('ok'); const w = $('#' + id + '-w', box); if (w && o[q][2]) { w.innerHTML = o[q][2]; math(box); } setTimeout(() => { q++; nx(); }, 1300); };
  ACT[id + '-r'] = () => { q = 0; sc = 0; nx(); }; const nx0 = nx; nx = () => { nx0(); math(box); }; nx();
};

/* ===== Figuras vectoriales (SVG) y espacios muestrales agrupados ===== */
const FIG = (() => {
  const P = { l: 14, c: 24, r: 34 }, PIPS = { 1: [[24, 24]], 2: [[14, 14], [34, 34]], 3: [[14, 14], [24, 24], [34, 34]], 4: [[14, 14], [34, 14], [14, 34], [34, 34]], 5: [[14, 14], [34, 14], [24, 24], [14, 34], [34, 34]], 6: [[14, 14], [34, 14], [14, 24], [34, 24], [14, 34], [34, 34]] };
  let k = 0; const st = () => `style="--i:${k++ % 12}"`;
  const die = (v, o = {}) => { const s = o.s || 46, f = o.fill || '#fff', sk = o.stroke || '#1e293b', pc = o.pip || '#1e293b';
    const inner = (typeof v === 'number' && PIPS[v] && !o.num) ? PIPS[v].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4.3" fill="${pc}"/>`).join('') : `<text x="24" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="${pc}" font-family="system-ui,sans-serif">${v}</text>`;
    return `<svg class="fig" ${st()} width="${s}" height="${s}" viewBox="0 0 48 48" role="img" aria-label="cara ${v}"><rect x="2.5" y="2.5" width="43" height="43" rx="${o.sq ? 4 : 9}" fill="${f}" stroke="${sk}" stroke-width="2.5"/>${inner}</svg>`; };
  const tetra = (v, o = {}) => { const s = o.s || 54, c = o.fill || '#ffc766', d = o.dark || '#f08c00';
    return `<svg class="fig" ${st()} width="${s}" height="${s * 0.93}" viewBox="0 0 56 52" role="img" aria-label="tetraedro ${v}"><polygon points="28,3 4,48 34,38" fill="${c}" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><polygon points="28,3 34,38 52,48" fill="${d}" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><polygon points="4,48 34,38 52,48" fill="#e2e8f0" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><text x="22" y="34" text-anchor="middle" font-size="15" font-weight="800" fill="#1e293b" font-family="system-ui,sans-serif">${v}</text></svg>`; };
  const coin = (f, o = {}) => { const s = o.s || 44, g = o.fill || '#ffd43b';
    return `<svg class="fig" ${st()} width="${s}" height="${s}" viewBox="0 0 48 48" role="img" aria-label="moneda ${f}"><circle cx="24" cy="24" r="21" fill="${g}" stroke="#e67700" stroke-width="2.5"/><circle cx="24" cy="24" r="15.5" fill="none" stroke="#e67700" stroke-width="1.2" stroke-dasharray="2 2"/><text x="24" y="30.5" text-anchor="middle" font-size="18" font-weight="800" fill="#7c2d12" font-family="system-ui,sans-serif">${f}</text></svg>`; };
  const ball = (fill, lab = '', o = {}) => { const s = o.s || 30;
    return `<svg class="fig" ${st()} width="${s}" height="${s}" viewBox="0 0 32 32" role="img" aria-label="${lab || 'esfera'}"><circle cx="16" cy="16" r="13.5" fill="${fill}" stroke="#334155" stroke-width="2"/><circle cx="11.5" cy="11" r="3.4" fill="#fff" opacity=".6"/>${lab ? `<text x="16" y="21" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a" font-family="system-ui,sans-serif">${lab}</text>` : ''}</svg>`; };
  const spinner = (secs, o = {}) => { const s = o.s || 104, R = 44, C = 50, n = secs.length; let g = '';
    secs.forEach((x, i) => { const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, am = (a0 + a1) / 2;
      g += `<path d="M${C},${C} L${C + R * Math.cos(a0)},${C + R * Math.sin(a0)} A${R},${R} 0 ${n < 2 ? 1 : 0} 1 ${C + R * Math.cos(a1)},${C + R * Math.sin(a1)} Z" fill="${x[1]}" stroke="#1e293b" stroke-width="2"/><text x="${C + R * .6 * Math.cos(am)}" y="${C + R * .6 * Math.sin(am) + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="${x[2] || '#0f172a'}" font-family="system-ui,sans-serif">${x[0]}</text>`; });
    const aa = (o.arrow == null ? 35 : o.arrow) * Math.PI / 180;
    return `<svg class="fig spin" ${st()} width="${s}" height="${s}" viewBox="0 0 100 100" role="img" aria-label="ruleta">${g}<line x1="${C}" y1="${C}" x2="${C + 34 * Math.sin(aa)}" y2="${C - 34 * Math.cos(aa)}" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round" class="arrow"/><circle cx="${C}" cy="${C}" r="5" fill="#0f172a"/></svg>`; };
  const card2 = (a, b, lab) => `<svg class="fig" ${st()} width="92" height="64" viewBox="0 0 92 64" role="img" aria-label="${lab}"><rect x="3" y="3" width="40" height="56" rx="6" fill="${a}" stroke="#1e293b" stroke-width="2"/><rect x="49" y="3" width="40" height="56" rx="6" fill="${b}" stroke="#1e293b" stroke-width="2"/><text x="23" y="36" text-anchor="middle" font-size="10" font-weight="700" fill="${a === '#1e293b' ? '#fff' : '#1e293b'}" font-family="system-ui,sans-serif">cara A</text><text x="69" y="36" text-anchor="middle" font-size="10" font-weight="700" fill="${b === '#1e293b' ? '#fff' : '#1e293b'}" font-family="system-ui,sans-serif">cara B</text></svg>`;
  const cell = (n, items = '') => `<svg class="fig" ${st()} width="70" height="62" viewBox="0 0 70 62" role="img" aria-label="celda ${n}"><rect x="3" y="3" width="64" height="56" rx="6" fill="#e7f1fb" stroke="#1c7ed6" stroke-width="2.5"/><text x="10" y="17" font-size="11" font-weight="800" fill="#1c7ed6" font-family="system-ui,sans-serif">${n}</text><text x="35" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#0f172a" font-family="system-ui,sans-serif">${items}</text></svg>`;
  const row = (items, cap) => `<div class="figbox"><div class="figrow">${items.join('')}</div>${cap ? `<p class="sub">${cap}</p>` : ''}</div>`;
  /* color pastel por grupo */
  const gcolor = (i, n) => `hsl(${Math.round((i * 360 / Math.max(n, 1) + 205) % 360)} 85% ${90 - (i % 2) * 4}%)`;
  /* espacio muestral en rejilla, agrupado por key(r, c) */
  const grid = (rows, cols, key, o = {}) => {
    const ks = []; rows.forEach((r, i) => cols.forEach((c, j) => { if (!(o.skip && o.skip(i, j))) { const k = key(i, j); if (!ks.includes(k)) ks.push(k); } }));
    ks.sort((a, b) => (typeof a === 'number' && typeof b === 'number') ? a - b : String(a).localeCompare(String(b)));
    const col = k => gcolor(ks.indexOf(k), ks.length), cnt = {}; let tot = 0, cells = '', q = 0;
    rows.forEach((r, i) => { cells += `<div class="gh">${r}</div>`; cols.forEach((c, j) => { if (o.skip && o.skip(i, j)) { cells += '<div class="gc sk"></div>'; return; } const k = key(i, j); cnt[k] = (cnt[k] || 0) + 1; tot++; const fv = o.fav && o.fav(i, j); cells += `<div class="gc${fv ? ' fav' : ''}" style="background:${col(k)};--i:${q++}" title="(${r}, ${c})">${o.show ? o.show(i, j, k) : k}</div>`; }); });
    const sum = ks.map(k => `<span class="gk" style="background:${col(k)}"><b>${o.kl ? o.kl(k) : k}</b><i>${cnt[k]}</i></span>`).join('');
    return `<div class="figbox gspace"><p class="sub"><b>${o.t || 'Espacio muestral agrupado'}</b></p><div class="gsp" style="--n:${cols.length}"><div class="gh cn">${o.corner || ''}</div>${cols.map(c => `<div class="gh">${c}</div>`).join('')}${cells}</div><p class="sub" style="margin-top:8px"><b>${o.gt || 'Agrupado'}</b> (casos de ${tot}):</p><div class="gks">${sum}</div>${o.cap ? `<p class="sub">${o.cap}</p>` : ''}</div>`;
  };
  /* lista agrupada: groups = [[etiqueta, [chips] | número, fav?], ...] */
  const glist = (groups, o = {}) => { const n = groups.length; let tot = 0;
    const rows = groups.map((g, i) => { const c = Array.isArray(g[1]) ? g[1].length : g[1]; tot += c; return `<div class="glr${g[2] ? ' fav' : ''}" style="--gc:${gcolor(i, n)};--i:${i}"><b class="gll">${g[0]}</b><span class="glc">${Array.isArray(g[1]) ? g[1].map(x => `<span>${x}</span>`).join('') : `<em class="glx">${g[3] || ''}</em>`}</span><i class="gln">${c}</i></div>`; }).join('');
    return `<div class="figbox glist"><p class="sub"><b>${o.t || 'Espacio muestral agrupado'}</b></p>${rows}<p class="sub">Total: <b>${o.tot || tot}</b> resultados.${o.cap ? ' ' + o.cap : ''}</p></div>`; };
  return { die, tetra, coin, ball, spinner, card2, cell, row, grid, glist, gcolor };
})();
const QF = {}, GV = {};   // QF: figura en el enunciado · GV: espacio agrupado (se añade al primer paso)
function applyFigs() {
  Object.keys(QF).forEach(id => { const e = BANK.find(x => x.id === id); if (e && !e._qf) { e.q += QF[id](); e._qf = 1; } else if (!e) console.warn('QF sin ejercicio', id); });
  Object.keys(GV).forEach(id => { const e = BANK.find(x => x.id === id); if (!e) { console.warn('GV sin ejercicio', id); return; }
    const [pi, fn] = GV[id]; (pi === '*' ? e.parts.map((_, i) => i) : [pi]).forEach(ix => { const pt = e.parts[ix]; if (!pt) return; const old = pt.sol.bind(pt);
      pt.sol = () => { const r = old(); if (r.steps && r.steps[0]) r.steps[0] = [r.steps[0][0], r.steps[0][1] + fn(ix)]; return r; }; }); });
}

'use strict';
/* =====================================================================
   BANCO · ayudantes que generan la solución paso a paso (todo se calcula por código)
   ===================================================================== */
const TN = (x, d = 4) => fc(x, d).replace(/,/g, '{,}');                       // número para TeX (sin coma de millares)
const sciTex = a => { const e = Math.floor(Math.log10(a)), m = a / 10 ** e; return `${fc(m, 2)}\\times10^{${e}}`; };
const fpr = x => { if (x === 0) return '0'; const a = Math.abs(x); if (a < 5e-4) return sciTex(a); if (x < 1 && 1 - x < 5e-5) { const d = 1 - x; return d < 1e-6 ? `1-${sciTex(d)}` : fc(x, 6); } return TN(x, 4); };
const MM = s => `$${s}$`;
const sumP = (n, ks, f) => ks.reduce((s, k) => s + f(k), 0);
const pickKs = (n, pred) => { const ks = [], cs = []; for (let k = 0; k <= n; k++) (pred(k) ? ks : cs).push(k); return { ks, cs }; };
/* texto del evento */
const evTex = ev => ({ eq: `P(X=${ev.a})`, le: `P(X\\le ${ev.a})`, lt: `P(X<${ev.a})`, ge: `P(X\\ge ${ev.a})`, gt: `P(X>${ev.a})`, ab: `P(${ev.a}\\le X\\le ${ev.b})` }[ev.k]);
const evPred = ev => ({ eq: k => k === ev.a, le: k => k <= ev.a, lt: k => k < ev.a, ge: k => k >= ev.a, gt: k => k > ev.a, ab: k => k >= ev.a && k <= ev.b }[ev.k]);
const EV = { eq: a => ({ k: 'eq', a }), le: a => ({ k: 'le', a }), lt: a => ({ k: 'lt', a }), ge: a => ({ k: 'ge', a }), gt: a => ({ k: 'gt', a }), ab: (a, b) => ({ k: 'ab', a, b }), mu: { k: 'mu' }, sd: { k: 'sd' }, var: { k: 'var' }, musd: { k: 'musd' }, tab: { k: 'tab' }, mean: N => ({ k: 'mean', N }), msv: { k: 'msv' } };
/* suma de términos: muestra cada P(k) y el total (o el complemento) */
function sumSteps(n, pred, pmf, evt, termTex) {
  const { ks, cs } = pickKs(n, pred), useComp = ks.length > 6 || (cs.length < ks.length && cs.length <= 4);
  const use = useComp ? cs : ks, tbody = use.map(k => tr([`$${k}$`, `$${termTex(k)}=${fpr(pmf(k))}$`])), s = sumP(n, use, pmf), val = useComp ? 1 - s : s;
  const t = tbl(['x', useComp ? 'P(X = x) de los valores que NO cumplen' : 'P(X = x)'], tbody);
  const line = useComp ? `${evt}=1-\\left[${use.length > 4 ? `P(${use[0]})+\\cdots+P(${use[use.length - 1]})` : use.map(k => `P(${k})`).join('+')}\\right]=1-${fpr(s)}=${fpr(val)}` : `${evt}=${use.length > 4 ? `P(${use[0]})+\\cdots+P(${use[use.length - 1]})` : use.map(k => `P(${k})`).join('+')}=${fpr(val)}`;
  return { val, html: `${useComp ? '<p>Es más corto usar el <b>complemento</b>:</p>' : ''}${t}<div class="eqbox">$${line}$</div>` };
}
/* ---------- ficha visual: n ensayos, x éxitos ---------- */
function tokStrip(n, x, succ) {
  if (n > 20 || x > n) return '';
  const row = (arr) => `<div class="tokrow">${arr.map((v, i) => `<span class="tok ${v ? 'ok' : 'no'}${n > 12 ? ' sm' : ''}" style="--i:${i}">${v ? 'É' : 'F'}</span>`).join('')}</div>`;
  const base = Array.from({ length: n }, (_, i) => i < x), alt = base.slice().reverse();
  const ways = Number(nCr(n, x));
  return `<div class="viz tokbox"><p class="sub"><b>Imagina los ${n} ensayos</b> como ${n} casillas: <span class="tok ok mini">É</span> = éxito${succ ? ' (' + succ + ')' : ''}, <span class="tok no mini">F</span> = fracaso. Queremos <b>${x}</b> éxitos y <b>${n - x}</b> fracasos.</p>${row(base)}${ways > 1 ? row(alt) : ''}<p class="sub">Esos ${x} éxitos pueden ir en distintos lugares: hay $\\binom{${n}}{${x}}=${ways}$ formas. Cada una tiene la misma probabilidad $p^{${x}}q^{${n - x}}$, por eso se multiplica.</p></div>`;
}
/* ---------- BINOMIAL ---------- */
function binPart(l, q, n, p, ev, o = {}) {
  return {
    l, q, sol() {
      const qq = 1 - p, pt = o.frac ? pf(p) : TN(p, 4), qt = o.frac ? pf(qq) : TN(qq, 4), pm = k => binPmf(n, k, p);
      const term = k => `\\binom{${n}}{${k}}(${pt})^{${k}}(${qt})^{${n - k}}`;
      const steps = [['Identifica el modelo', `<p>${o.succ ? `Éxito: <b>${o.succ}</b>. ` : ''}Ensayos independientes con dos resultados y $p$ constante → <b>binomial</b>.</p><div class="eqbox">$n=${n},\\ \\ p=${o.frac ? pf(p) : TN(p, 4)},\\ \\ q=1-p=${o.frac ? pf(qq) : TN(qq, 4)}$</div>${o.pre || ''}`]];
      let ans, viz = '';
      const xs = Array.from({ length: n + 1 }, (_, i) => i), ps = xs.map(pm);
      if (['eq', 'le', 'lt', 'ge', 'gt', 'ab'].includes(ev.k)) {
        const pred = evPred(ev), tx = evTex(ev);
        steps.push(['Modelo', `<div class="eqbox">$P(X=x)=\\binom{n}{x}\\,p^{x}\\,q^{\\,n-x}$</div><p>Se pide $${tx}$${o.say ? ' (' + o.say + ')' : ''}.</p>${ev.k === 'eq' ? tokStrip(n, ev.a, o.succ) : ''}`]);
        let val;
        if (ev.k === 'eq') { val = pm(ev.a); steps.push(['Sustituye', `<div class="eqbox">$${tx}=${term(ev.a)}=${Number(nCr(n, ev.a))}\\cdot${TN(Math.pow(p, ev.a), 6)}\\cdot${TN(Math.pow(qq, n - ev.a), 6)}=${fpr(val)}$</div>`]); }
        else { const r = sumSteps(n, pred, pm, tx, term); val = r.val; steps.push(['Suma las probabilidades', r.html]); }
        ans = `${MM(`${evTex(ev)}=${fpr(val)}`)}${val >= 0.0005 ? ` (≈ ${fc(val * 100, 2)} %)` : ''}`;
        viz = svgPmf(xs, ps, { w: 520, h: 210, hl: pred, vals: n <= 12, vd: 3, xt: 'x', maxTicks: 21 });
      } else if (ev.k === 'tab') {
        // ítem 19: Tabla 1 con las secuencias (solo si n ≤ 5: 2^n ≤ 32 filas) y Tabla 2 con el término binomial, x tintada y P en fracción cuando es exacta (si no, decimal/científica como antes)
        const pv = v => { const fr = toFrac(v); return fr && fr[1] > 1 && fr[1] <= 4096 ? pf(v) : fpr(v); };
        const t1 = n <= 5 ? fdpTable(fdpFrom(enumSeq(Array.from({ length: n }, () => [['E', p], ['F', 1 - p]])).map(([l, pr]) => [cnt('E')(l), pr, l.split('').join(' ')])), { frac: true, only1: true }) + `<p class="sub">Cada secuencia de ${n} ensayos es un resultado: E = éxito, F = fracaso.</p>` : `<p class="sub">Los $2^{${n}}=${Math.pow(2, n)}$ resultados (secuencias de éxitos y fracasos) no se listan uno por uno; la tabla agrupa por valor de $X$.</p>`;
        steps.push(['Calcula cada P(X = x)', `<div class="eqbox">$P(X=x)=\\binom{${n}}{x}(${pt})^{x}(${qt})^{${n}-x}$</div>` + t1 + tbl(['x', 'P(X = x)'], xs.map(x => tr([xTag(x, xs), `$${term(x)}=${pv(ps[x])}$`]))) + `<p class="sub">Comprobación: $\\sum P(X=x)=${TN(sum(ps), 4)}$</p>`]);
        ans = 'tabla de la distribución (arriba) y su gráfica'; viz = svgPmf(xs, ps, { w: 520, h: 220, vals: n <= 12, vd: 3, xt: 'x', maxTicks: 21 });
      } else if (['mu', 'sd', 'var', 'musd', 'msv'].includes(ev.k)) {
        const mu = n * p, v = n * p * qq;
        steps.push(['Parámetros de la binomial', `<div class="eqbox">$\\mu=np=${n}\\cdot${pt}=${TN(mu, 4)}$</div>` + (ev.k !== 'mu' ? `<div class="eqbox">$\\sigma^2=npq=${n}\\cdot${pt}\\cdot${qt}=${TN(v, 4)}\\qquad\\sigma=\\sqrt{${TN(v, 4)}}=${TN(Math.sqrt(v), 4)}$</div>` : '')]);
        ans = ev.k === 'mu' ? MM(`\\mu=${TN(mu)}`) : ev.k === 'sd' ? MM(`\\sigma=${TN(Math.sqrt(v))}`) : ev.k === 'var' ? MM(`\\sigma^2=${TN(v)}`) : MM(`\\mu=${TN(mu)},\\ \\sigma^2=${TN(v)},\\ \\sigma=${TN(Math.sqrt(v))}`);
        if (o.interp) steps.push(['Interpreta', `<p>${o.interp}</p>`]);
      } else if (ev.k === 'mean') {
        steps.push(['Valor esperado', `<div class="eqbox">$\\mu=Np=${ev.N}\\cdot${pt}=${TN(ev.N * p, 4)}$</div>`]); ans = MM(`${TN(ev.N * p, 2)}`) + (o.unit ? ' ' + o.unit : '');
      }
      return { steps, ans, viz };
    }
  };
}
/* ---------- POISSON ---------- */
function poiPart(l, q, lam, ev, o = {}) {
  return {
    l, q, sol() {
      const pm = k => poiPmf(k, lam), term = k => `\\dfrac{e^{-${TN(lam, 4)}}\\,${TN(lam, 4)}^{${k}}}{${k}!}`, N = Math.max(12, Math.ceil(lam + 5 * Math.sqrt(lam)) + 1);
      const steps = [['Identifica el modelo', `<p>${o.succ || 'Cuenta de eventos raros e independientes en un intervalo fijo'} → <b>Poisson</b>.</p>${o.lamTex ? `<div class="eqbox">$${o.lamTex}$</div>` : `<div class="eqbox">$\\lambda=${TN(lam, 4)}$</div>`}${o.pre || ''}`]];
      let ans, viz = '';
      const xs = Array.from({ length: N + 1 }, (_, i) => i), ps = xs.map(pm);
      if (['eq', 'le', 'lt', 'ge', 'gt', 'ab'].includes(ev.k)) {
        const pred = evPred(ev), tx = evTex(ev); steps.push(['Modelo', `<div class="eqbox">$P(X=x)=\\dfrac{e^{-\\lambda}\\lambda^{x}}{x!}$</div><p>Se pide $${tx}$${o.say ? ' (' + o.say + ')' : ''}.</p>`]);
        let val;
        if (ev.k === 'eq') { val = pm(ev.a); steps.push(['Sustituye', `<div class="eqbox">$${tx}=${term(ev.a)}=${TN(Math.exp(-lam), 5)}\\cdot${TN(Math.pow(lam, ev.a), 5)}\\div${(() => { let f = 1; for (let i = 2; i <= ev.a; i++) f *= i; return f; })()}=${fpr(val)}$</div>`]); }
        else {
          const lowK = ev.k === 'ge' || ev.k === 'gt' ? ev.a : null;
          if (lowK !== null) { const c = ev.k === 'ge' ? ev.a - 1 : ev.a, ks = Array.from({ length: c + 1 }, (_, i) => i), s = ks.reduce((a, k) => a + pm(k), 0); val = 1 - s;
            steps.push(['Usa el complemento', tbl(['x', 'P(X = x)'], ks.map(k => tr([`$${k}$`, `$${term(k)}=${fpr(pm(k))}$`]))) + `<div class="eqbox">$${tx}=1-P(X\\le ${c})=1-${fpr(s)}=${fpr(val)}$</div>`]); }
          else { const ks = xs.filter(pred).filter(k => k <= (ev.k === 'ab' ? ev.b : ev.k === 'lt' ? ev.a - 1 : ev.a)), s = ks.reduce((a, k) => a + pm(k), 0); val = s;
            steps.push(['Suma las probabilidades', tbl(['x', 'P(X = x)'], ks.map(k => tr([`$${k}$`, `$${term(k)}=${fpr(pm(k))}$`]))) + `<div class="eqbox">$${tx}=${ks.length > 4 ? `P(${ks[0]})+\\cdots+P(${ks[ks.length - 1]})` : ks.map(k => `P(${k})`).join('+')}=${fpr(val)}$</div>`]); }
        }
        if (o.bin) { const b = o.bin, bv = (() => { const f = evPred(ev); let s = 0; for (let k = 0; k <= b.n; k++) if (f(k)) s += binPmf(b.n, k, b.p); return s; })(); steps.push(['Comparación con la binomial exacta', `<p>Como $n=${b.n}$ y $p=${TN(b.p, 4)}$, el modelo exacto es $B(${b.n},${TN(b.p, 4)})$: $${evTex(ev)}=${fpr(bv)}$. La aproximación de Poisson (λ = np) da $${fpr(val)}$.</p>`]); }
        ans = MM(`${evTex(ev)}=${fpr(val)}`) + (val >= 0.0005 ? ` (≈ ${fc(val * 100, 2)} %)` : '');
        viz = svgPmf(xs.slice(0, Math.max(ev.a || 0, ev.b || 0, N) + 1), ps.slice(0, Math.max(ev.a || 0, ev.b || 0, N) + 1), { w: 520, h: 210, hl: pred, vals: false, xt: 'x', maxTicks: 21 });
      } else if (ev.k === 'mu') { steps.push(['Valor esperado', `<div class="eqbox">$E(X)=\\lambda=${TN(lam, 4)}$</div>`]); ans = MM(`E(X)=\\lambda=${TN(lam, 4)}`) + (o.unit ? ' ' + o.unit : ''); }
      return { steps, ans, viz };
    }
  };
}
/* ---------- FDP genérica ---------- */
/* getPairs(): [[x,P],...] ; ask: 'tab' | 'mu' | 'var' | 'sd' | 'cum' ; o.space(): html del espacio muestral ; o.frac */
function fdpPart(l, q, getPairs, ask, o = {}) {
  return {
    l, q, sol() {
      const f = fdpFrom(getPairs()), steps = [];
      if (o.space) steps.push(['Espacio muestral y valores de X', o.space(f)]);
      const showT = ask === 'tab' || !o.noTab;
      if (showT) steps.push([ask === 'tab' ? 'Distribución de probabilidad' : 'Tabla de la FDP', fdpTable(f, { frac: o.frac, cum: ask === 'cum' }) + `<p class="sub">Comprobación: $\\sum P(X=x)=${TN(f.tot, 4)}=1$ ✔</p>`]);
      let ans = '', viz = svgPmf(f.xs, f.ps, { w: 520, h: 210, vals: f.xs.length <= 12, vd: 3, xt: 'x', maxTicks: 21 });
      const mom = `${fdpTable(f, { frac: o.frac, mom: true, detail: false })}`;
      const mu = `\\mu=E(X)=\\sum x\\,P(x)=${TN(f.mu, 4)}`, v = `\\sigma^2=E(X^2)-\\mu^2=${TN(f.ex2, 4)}-(${TN(f.mu, 4)})^2=${TN(f.varz, 4)}`, sd = `\\sigma=\\sqrt{${TN(f.varz, 4)}}=${TN(f.sd, 4)}`;
      if (ask === 'mu') { steps.push(['Media (valor esperado)', mom + `<div class="eqbox">$${mu}$</div>`]); ans = MM(mu); }
      if (ask === 'var' || ask === 'sd') { steps.push(['Columnas $xP(x)$ y $x^2P(x)$', mom]); steps.push(['Media', `<div class="eqbox">$${mu}$</div>`]); steps.push([ask === 'var' ? 'Varianza' : 'Varianza y desviación estándar', `<div class="eqbox">$${v}$</div>` + (ask === 'sd' ? `<div class="eqbox">$${sd}$</div>` : '')]); ans = ask === 'var' ? MM(`\\sigma^2=${TN(f.varz, 4)}`) : MM(`\\sigma=${TN(f.sd, 4)}`) + ` (con ${MM(`\\sigma^2=${TN(f.varz, 4)}`)})`; }
      if (ask === 'tab') ans = 'la tabla de la FDP (arriba) y su gráfica';
      if (ask === 'cum') { viz = svgStep(f.xs, f.F, { w: 520, h: 230 }); ans = 'tabla con $F(x)$ y gráfica escalonada (arriba)'; }
      return { steps, ans, viz };
    }
  };
}
/* ---------- ESPERANZA ---------- */
/* rows: [[etiqueta, g, P], ...] ; devuelve {tabla html, E} */
function espTable(rows, o = {}) {
  const E_ = sum(rows.map(r => r[1] * r[2]));
  // ítem 19: la columna g(x) es el recorrido de la FDP del pago: se tinta por valor (mismo color que en las tablas de FDP) y P(x) va siempre en fracción
  const xs = [...new Set(rows.map(r => r[1]))].sort((a, b) => a - b);
  const html = tbl([o.lab || 'Resultado', '$g(x)$', '$P(x)$', '$g(x)\\cdot P(x)$'], [...rows.map(r => tr([r[0], xTag(r[1], xs), `$${pf(r[2])}$`, `$${TN(r[1] * r[2], 4)}$`])), tr(['<b>Σ</b>', '', `<b>${fc(sum(rows.map(r => r[2])), 4)}</b>`, `<b>$${TN(E_, 4)}$</b>`], 'sum')]);
  return { html, E: E_ };
}
const veredicto = e => e > 1e-9 ? '<b>conviene</b> (E > 0)' : e < -1e-9 ? '<b>no conviene</b> (E < 0)' : '<b>juego justo</b> (E = 0)';

/* tabla del espacio muestral de un experimento por etapas: stages [[etiqueta,prob],...] por etapa */
function spaceHtml(stages, xfun, o = {}) {
  // ítem 11: rejilla simétrica en vez de tabla vertical (filas = etapas anteriores, columnas = última etapa)
  const out = enumSeq(stages).map(([lab, pr]) => [lab, pr, xfun(lab)]);
  const byLab = {}; out.forEach(([l, p, x]) => byLab[l] = [p, x]);
  const last = stages[stages.length - 1].map(([a]) => a);
  const rows = enumSeq(stages.slice(0, -1)).map(([l]) => l);
  const cap = stages.length === 2 ? 'Filas = 1.ª etapa · Columnas = 2.ª etapa.' : 'Filas = 2 primeras etapas · Columnas = 3.ª etapa.';
  return `<p>${o.intro || 'Se enumeran los resultados posibles, su probabilidad (producto, porque las etapas son independientes) y el valor de $X$.'}</p>` + symGrid(rows, last, (r, c) => { const l = r + c, [p, x] = byLab[l]; return [l.split('').join(' '), x, `$P=${o.frac ? pf(p) : fpr(p)}$`]; }, { cap: cap + ' Cada celda lleva el resultado, su probabilidad y el valor de $X$.' });
}
/* ítem 11: rejilla simétrica de un espacio muestral por etapas.
   rows = valores de las etapas anteriores, cols = valores de la última etapa.
   cell(r, c) => [etiqueta, x, extra?]; extra = texto pequeño opcional (p. ej. la probabilidad).
   Mismo valor de x = mismo tinte pastel; la leyenda cuenta los casos por valor de x. */
function symGrid(rowLabs, colLabs, cell, o = {}) {
  const xl = o.xlab || 'X';
  const xs = [];
  rowLabs.forEach(r => colLabs.forEach(c => { const v = cell(r, c); if (v) xs.push(v[1]); }));
  const ux = [...new Set(xs)].sort((a, b) => (typeof a === 'number' && typeof b === 'number') ? a - b : String(a).localeCompare(String(b)));
  const col = x => FIG.gcolor(ux.indexOf(x), ux.length), cnt = {};
  xs.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const fmt = x => o.xfmt ? o.xfmt(x) : x;
  let q = 0, h = `<div class="tw"><div class="gsp wide" style="--n:${colLabs.length}"><div class="gh cn">${o.corner || ''}</div>${colLabs.map(c => `<div class="gh">${c}</div>`).join('')}`;
  rowLabs.forEach(r => {
    h += `<div class="gh">${r}</div>`;
    colLabs.forEach(c => {
      const v = cell(r, c);
      if (!v) { h += '<div class="gc sk"></div>'; return; }
      h += `<div class="gc" style="background:${col(v[1])};--i:${q++}" title="${v[0]}"><span>${v[0]} → <b>${fmt(v[1])}</b>${v[2] ? `<small>${v[2]}</small>` : ''}</span></div>`;
    });
  });
  h += `</div></div>`;
  if (o.legend !== false) h += `<p class="sub" style="margin-top:8px">Mismo color = mismo valor de $${xl}$:</p><div class="gks">${ux.map(x => `<span class="gk" style="background:${col(x)}"><b>$${xl} = ${fmt(x)}$</b><i>${cnt[x]}</i></span>`).join('')}</div>`;
  if (o.cap) h += `<p class="sub">${o.cap}</p>`;
  return h;
}

const cnt = ch => lab => lab.split('').filter(c => c === ch).length;

'use strict';
/* =====================================================================
   BANCO · Distribución binomial (25 ejercicios) + Problemario (10)
   ===================================================================== */
const B = (l, q, n, p, ev, o) => binPart(l, q, n, p, ev, o);
add('bin', 1, 'Cinco dados: caras 4, 5 o 6', 'Se lanzan 5 dados; se desea que aparezcan las caras 4, 5 o 6.', [
  B('a)', 'Construye la distribución de probabilidad para $x=0,1,\\dots,5$.', 5, .5, EV.tab, { succ: 'salir 4, 5 o 6 en un dado ($p=\\tfrac36$)', frac: true }),
  B('b)', '¿En cuántos dados se espera que aparezcan 4, 5 o 6?', 5, .5, EV.mu, { frac: true }),
  B('c)', 'Determina la desviación estándar.', 5, .5, EV.sd, { frac: true })]);
add('bin', 2, 'Tiempo de traslado al plantel', 'La cuarta parte de los alumnos tarda a lo más 30 minutos en llegar al CCH. Se consulta a 10 estudiantes al azar.', [
  B('a)', 'Construye la distribución para $x=0,1,\\dots,10$.', 10, .25, EV.tab, { succ: 'tardar a lo más 30 min' }),
  B('b)', '¿Cuántos se espera que tarden a lo más 30 minutos?', 10, .25, EV.mu),
  B('c)', 'Calcula la desviación estándar.', 10, .25, EV.sd)]);
add('bin', 3, 'Emparedados sin mayonesa', 'El 15 % de los emparedados de un estadio se piden sin mayonesa. Siete personas ordenan emparedados.', [
  B('i-a)', 'Todas los piden con mayonesa.', 7, .15, EV.eq(0), { succ: 'pedirlo sin mayonesa', say: 'ninguna lo pide sin mayonesa' }),
  B('i-b)', 'Dos los piden sin mayonesa.', 7, .15, EV.eq(2), { succ: 'pedirlo sin mayonesa' }),
  B('ii)', 'De 250 personas, ¿cuántas se espera que lo pidan con mayonesa?', 250, .85, EV.mean(250), { succ: 'pedirlo con mayonesa', unit: 'personas', pre: '<p class="sub">El valor esperado no tiene que ser entero: se esperan 212.5 personas (alrededor de 212 o 213).</p>' })]);
add('bin', 4, 'Alumnos que fuman', 'El 75 % de los alumnos del plantel fuma. Se eligen 6 alumnos.', [
  B('a)', 'Ninguno fuma.', 6, .75, EV.eq(0), { succ: 'fumar' }),
  B('b)', 'Dos de ellos fuman.', 6, .75, EV.eq(2), { succ: 'fumar' }),
  B('c)', 'Por lo menos la mitad de los seis fuman.', 6, .75, EV.ge(3), { succ: 'fumar', say: 'la mitad de 6 es 3' }),
  B('d)', 'De un grupo de 44 alumnos, ¿cuántos se espera que no fumen?', 44, .25, EV.mean(44), { succ: 'no fumar', unit: 'alumnos' })]);
add('bin', 5, 'Inmunes a una enfermedad', 'La tercera parte de cierta población es inmune a una enfermedad. Se toma un grupo de 5 personas.', [
  B('a)', 'Exactamente 4 son inmunes.', 5, 1 / 3, EV.eq(4), { succ: 'ser inmune', frac: true }),
  B('b)', 'Calcula la media y la varianza.', 5, 1 / 3, EV.msv, { frac: true })]);
add('bin', 6, 'Tasa de mortalidad', 'La tasa de mortalidad de una enfermedad es 35 %. La contraen 9 personas.', [
  B('a)', 'Ninguna sobrevive.', 9, .35, EV.eq(9), { succ: 'morir' }),
  B('b)', 'Mueren menos de la mitad.', 9, .35, EV.le(4), { succ: 'morir', say: 'menos de la mitad de 9 = menos de 4.5, es decir, $X\\le4$' }),
  B('c)', 'No muere ninguno.', 9, .35, EV.eq(0), { succ: 'morir' }),
  B('d)', 'Al menos tres mueren.', 9, .35, EV.ge(3), { succ: 'morir' })]);
add('bin', 7, 'Refresco A', 'El 55 % de una gran cantidad de familias toma el refresco A. Se escogen 15 familias.', [
  B('a)', 'Por lo menos una familia toma el refresco A.', 15, .55, EV.ge(1), { succ: 'tomar el refresco A' }),
  B('b)', '10 familias no toman el refresco A.', 15, .55, EV.eq(5), { succ: 'tomar el refresco A', say: '10 no lo toman ⇒ 5 sí lo toman' }),
  B('c)', '¿Cuántas familias se espera que consuman el refresco A?', 15, .55, EV.mu, { succ: 'tomar el refresco A', unit: 'familias' })]);
add('bin', 8, 'Suscripción a internet', 'El 35 % de las familias está suscrita a un servicio de internet. Se toma una muestra de 12 familias.', [
  B('a)', 'Todas están suscritas.', 12, .35, EV.eq(12), { succ: 'estar suscrita' }),
  B('b)', 'A lo más dos están suscritas.', 12, .35, EV.le(2), { succ: 'estar suscrita' }),
  B('c)', 'Ninguna está suscrita.', 12, .35, EV.eq(0), { succ: 'estar suscrita' })]);
add('bin', 9, 'Falta de agua en la colonia', 'El 65 % de las casas de la colonia carece de agua en temporada calurosa. Se visitan 4 hogares.', [
  B('a)', 'En todas existe agua.', 4, .35, EV.eq(4), { succ: 'tener agua ($p=1-0.65=0.35$)' }),
  B('b)', 'En ninguna hay agua.', 4, .35, EV.eq(0), { succ: 'tener agua' }),
  B('c)', 'Por lo menos en una existe agua.', 4, .35, EV.ge(1), { succ: 'tener agua' })]);
add('bin', 10, 'Empleados que usan el metro', 'El 45 % de los empleados usa el metro. Salen 12 trabajadores.', [
  B('a)', 'Cinco de ellos se van en metro.', 12, .45, EV.eq(5), { succ: 'ir en metro' }),
  B('b)', 'Por lo menos uno se va en metro.', 12, .45, EV.ge(1), { succ: 'ir en metro' }),
  B('c)', '¿Cuántos se espera que se vayan en metro?', 12, .45, EV.mu, { succ: 'ir en metro', unit: 'trabajadores' })]);
add('bin', 11, 'Comentarista de deportes', 'Un comentarista acierta al ganador en 6 de 10 partidos.', [
  B('', 'Si una persona solo adivina ($p=0.5$), ¿cuál es la probabilidad de igualar o superar esa marca?', 10, .5, EV.ge(6), { succ: 'acertar al ganador', say: 'igualar o superar: $X\\ge6$' })]);
add('bin', 12, 'Urna con 10,000 canicas', 'Una gran urna contiene 5,000 blancas, 3,000 verdes, 1,500 rojas y 500 negras. Se seleccionan 20 canicas al azar.', [
  B('a)', 'Exactamente 2 rojas.', 20, .15, EV.eq(2), { succ: 'sacar roja ($p=\\tfrac{1500}{10000}$)', pre: '<p class="sub">Aunque no haya reemplazo, la urna es tan grande ($n/N=0.2\\,\\%$) que $p$ casi no cambia: se usa la binomial.</p>' }),
  B('b)', 'Ninguna es blanca.', 20, .5, EV.eq(0), { succ: 'sacar blanca ($p=0.5$)' }),
  B('c)', 'Por lo menos una es verde.', 20, .3, EV.ge(1), { succ: 'sacar verde ($p=0.3$)' }),
  B('d)', 'Todas son negras.', 20, .05, EV.eq(20), { succ: 'sacar negra ($p=0.05$)' })]);
add('bin', 13, 'Facturas pagadas con retraso', 'El 60 % de las facturas se paga después de la fecha de vencimiento. Se envían 12 facturas.', [
  B('a)', 'Ninguna se paga con retraso.', 12, .6, EV.eq(0), { succ: 'pagarse con retraso' }),
  B('b)', 'Exactamente 5 se pagan con retraso.', 12, .6, EV.eq(5), { succ: 'pagarse con retraso' }),
  B('c)', 'Por lo menos 3 se pagan con retraso.', 12, .6, EV.ge(3), { succ: 'pagarse con retraso' })]);
add('bin', 14, 'Examen de 15 preguntas', 'Opción múltiple con 4 alternativas y 15 preguntas; se aprueba con 9 o más correctas.', [
  B('', '¿Probabilidad de que quien adivina todas apruebe?', 15, .25, EV.ge(9), { succ: 'acertar una pregunta ($p=\\tfrac14$)' })]);
add('bin', 15, 'Autos que regresan a servicio', 'Una tercera parte de los autos vendidos regresa al servicio por defectos. Se vendieron 5.', [
  B('a)', 'Ninguno regresa.', 5, 1 / 3, EV.eq(0), { succ: 'regresar al servicio', frac: true }),
  B('b)', 'Solo uno regresa.', 5, 1 / 3, EV.eq(1), { succ: 'regresar al servicio', frac: true }),
  B('c)', 'Todos regresan.', 5, 1 / 3, EV.eq(5), { succ: 'regresar al servicio', frac: true })]);
add('bin', 16, 'Cumpleaños de 4 personas', 'Se tiene una muestra de 4 personas (se supone que todas las fechas son igual de probables).', [
  B('a)', '2 nacieron en domingo.', 4, 1 / 7, EV.eq(2), { succ: 'nacer en domingo', frac: true }),
  B('b)', '1 nació en diciembre.', 4, 1 / 12, EV.eq(1), { succ: 'nacer en diciembre', frac: true }),
  B('c)', 'Las 4 nacieron un día 20 (meses de 30 días).', 4, 1 / 30, EV.eq(4), { succ: 'nacer un día 20 ($p=\\tfrac{12}{360}=\\tfrac1{30}$)', frac: true })]);
add('bin', 17, 'Urna con una bola roja y siete blancas', 'Se extraen 6 bolas con reemplazo.', [
  B('', 'Probabilidad de que salga 2 veces la bola roja.', 6, 1 / 8, EV.eq(2), { succ: 'salir roja ($p=\\tfrac18$)', frac: true })]);
add('bin', 18, 'Examen de 8 preguntas', '8 preguntas con 4 respuestas cada una (una correcta). Se aprueba con por lo menos 5 correctas. El alumno contesta al azar.', [
  B('a)', 'Apruebe el examen.', 8, .25, EV.ge(5), { succ: 'acertar ($p=\\tfrac14$)' }),
  B('b)', '¿Cuántas preguntas se espera que conteste bien?', 8, .25, EV.mu, { succ: 'acertar', unit: 'preguntas' }),
  B('c)', 'Conteste correctamente 3 de las primeras 6.', 6, .25, EV.eq(3), { succ: 'acertar', say: 'solo importan las primeras 6: $n=6$' }),
  B('d)', 'Calcula la desviación estándar.', 8, .25, EV.sd)]);
add('bin', 19, 'Refacciones reutilizables', 'El 70 % de las refacciones que un mecánico desecha puede usarse de nuevo. Para un trabajo se requieren 5 partes reutilizables.', [
  B('', 'Probabilidad de que las 5 puedan reutilizarse.', 5, .7, EV.eq(5), { succ: 'ser reutilizable', say: 'se interpreta que se toman 5 refacciones' })]);
add('bin', 20, 'Examen de 20 preguntas', '20 preguntas con 5 respuestas (una correcta); el alumno contesta al azar.', [
  B('a)', 'Exactamente 12 correctas.', 20, .2, EV.eq(12), { succ: 'acertar ($p=\\tfrac15$)' }),
  B('b)', '¿Cuántas se espera que conteste correctamente?', 20, .2, EV.mu, { succ: 'acertar', unit: 'preguntas' })]);
add('bin', 21, 'Efectos colaterales de un fármaco', 'El 65 % sufre efectos colaterales al ingerir un fármaco. Se receta a 9 pacientes.', [
  B('a)', 'Ninguno sufre efectos.', 9, .65, EV.eq(0), { succ: 'sufrir efectos' }),
  B('b)', 'Todos los sufren.', 9, .65, EV.eq(9), { succ: 'sufrir efectos' }),
  B('c)', 'A lo más 1 sufre efectos.', 9, .65, EV.le(1), { succ: 'sufrir efectos' }),
  /* v2: en este inciso n=800 (antes n=9 y luego N=800); μ=520 se mantiene */ B('d)', '¿Cuántos se espera que sufran efectos de 800 personas?', 800, .65, EV.mean(800), { succ: 'sufrir efectos', unit: 'personas', pre: '<p class="sub">⚠️ En este inciso la muestra ya no es de 9 pacientes: ahora son <b>N = 800</b> personas. La probabilidad de sufrir efectos sigue siendo $p=0.65$.</p>' })]);
add('bin', 22, 'Mesas de billar defectuosas', 'Una novena parte de la producción está defectuosa. Se toma una muestra de 5 mesas.', [
  B('a)', 'Por lo menos 1 defectuosa.', 5, 1 / 9, EV.ge(1), { succ: 'estar defectuosa', frac: true }),
  B('b)', 'Ninguna defectuosa.', 5, 1 / 9, EV.eq(0), { succ: 'estar defectuosa', frac: true }),
  B('c)', 'Todas defectuosas.', 5, 1 / 9, EV.eq(5), { succ: 'estar defectuosa', frac: true }),
  B('d)', 'Calcula la media y la desviación estándar.', 5, 1 / 9, EV.msv, { frac: true })]);
add('bin', 23, 'Reservaciones de una avioneta', 'El 10 % de quienes reservan no llega a tiempo. La capacidad es de 15 pasajeros y hay 15 reservaciones.', [
  B('a)', 'Los 15 que reservaron abordan.', 15, .9, EV.eq(15), { succ: 'llegar a tiempo ($p=0.9$)' }),
  B('b)', 'Más de 1 pasajero no llega a tiempo.', 15, .1, EV.ge(2), { succ: 'no llegar a tiempo ($p=0.1$)' })]);
add('bin', 24, 'Pozos de gas natural', 'El 95 % de los pozos que se prueban encuentra gas natural. Se perforan 6.', [
  B('a)', 'Al menos en 1 hay gas.', 6, .95, EV.ge(1), { succ: 'encontrar gas' }),
  B('b)', 'En todos hay gas.', 6, .95, EV.eq(6), { succ: 'encontrar gas' }),
  B('c)', '¿En cuántos se espera encontrar gas si se inspeccionan 150 pozos?', 150, .95, EV.mean(150), { succ: 'encontrar gas', unit: 'pozos' })]);
add('bin', 25, 'Inspección de lotes', 'Un lote se rechaza si en 10 artículos examinados hay 2 o más defectuosos. Los lotes contienen 5 % de defectuosos.', [
  B('a)', 'El lote es aceptado.', 10, .05, EV.le(1), { succ: 'ser defectuoso', say: 'aceptado = 0 o 1 defectuosos' }),
  B('b)', 'El lote es rechazado.', 10, .05, EV.ge(2), { succ: 'ser defectuoso' }),
  B('c)', 'Hay cuando mucho un artículo defectuoso.', 10, .05, EV.le(1), { succ: 'ser defectuoso', pre: '<p class="sub">Este evento coincide con el del inciso a).</p>' }),
  B('d)', 'Obtén la media y la desviación estándar.', 10, .05, EV.msv)]);

/* ---------- PROBLEMARIO (Abril 2025) ---------- */
add('bin', 'P1', 'Problemario 1 · Emparedados', 'El 15 % de los emparedados se vende sin mayonesa. Siete personas ordenan.', [
  B('i-a)', 'Todas lo solicitan con mayonesa.', 7, .15, EV.eq(0), { succ: 'pedirlo sin mayonesa' }),
  B('i-b)', 'Solo una lo solicita con mayonesa.', 7, .85, EV.eq(1), { succ: 'pedirlo con mayonesa ($p=0.85$)' }),
  B('ii)', 'De 250 personas, ¿cuántas se espera que lo pidan con mayonesa?', 250, .85, EV.mean(250), { succ: 'pedirlo con mayonesa', unit: 'personas' })]);
add('bin', 'P2', 'Problemario 2 · Alumnos que no fuman', 'El 75 % de los alumnos <b>no</b> fuma (aquí el dato es al revés que en el ejercicio 4). Se eligen 6.', [
  B('a)', 'Ninguno fuma.', 6, .25, EV.eq(0), { succ: 'fumar ($p=0.25$)' }),
  B('b)', 'Todos fuman.', 6, .25, EV.eq(6), { succ: 'fumar' }),
  B('c)', 'Por lo menos la mitad fuma.', 6, .25, EV.ge(3), { succ: 'fumar' }),
  B('d)', 'De 44 alumnos, ¿cuántos se espera que no fumen?', 44, .75, EV.mean(44), { succ: 'no fumar', unit: 'alumnos' })]);
add('bin', 'P3', 'Problemario 3 · Inmunes', 'La tercera parte de una población es inmune; se toma un grupo de 5.', [B('', 'Exactamente 4 son inmunes.', 5, 1 / 3, EV.eq(4), { frac: true, succ: 'ser inmune' })]);
add('bin', 'P4', 'Problemario 4 · Daltonismo', 'El 5 % de la población padece daltonismo. Se extrae una muestra de 10 personas.', [B('', 'Por lo menos una tiene daltonismo.', 10, .05, EV.ge(1), { succ: 'ser daltónica' })]);
add('bin', 'P5', 'Problemario 5 · Mortalidad (35 %)', 'La tasa de mortalidad de una enfermedad es 35 %; la contraen 9 personas (igual que el ejercicio 6).', [
  B('a)', 'Ninguna sobrevive.', 9, .35, EV.eq(9), { succ: 'morir' }), B('b)', 'Mueren menos de la mitad.', 9, .35, EV.le(4), { succ: 'morir' }),
  B('c)', 'No muere ninguno.', 9, .35, EV.eq(0), { succ: 'morir' }), B('d)', 'Al menos tres mueren.', 9, .35, EV.ge(3), { succ: 'morir' })]);
add('bin', 'P6', 'Problemario 6 · Refresco A', 'El 55 % de las familias toma el refresco A. Se escogen 15.', [
  B('a)', 'Por lo menos una toma el refresco A.', 15, .55, EV.ge(1), { succ: 'tomar A' }), B('b)', 'Diez familias no toman el refresco A.', 15, .55, EV.eq(5), { succ: 'tomar A', say: '10 no lo toman ⇒ 5 sí' }),
  B('c)', '¿Cuántas se espera que lo consuman?', 15, .55, EV.mu, { succ: 'tomar A', unit: 'familias' }), B('d)', 'Calcula la varianza y la desviación estándar.', 15, .55, EV.msv)]);
add('bin', 'P7', 'Problemario 7 · Suscripción a un periódico', 'El 15 % de las familias está suscrito a cierto periódico. Muestra de 12.', [
  B('a)', 'Todas están suscritas.', 12, .15, EV.eq(12), { succ: 'estar suscrita' }), B('b)', 'A lo más dos están suscritas.', 12, .15, EV.le(2), { succ: 'estar suscrita' }), B('c)', 'Ninguna está suscrita.', 12, .15, EV.eq(0), { succ: 'estar suscrita' })]);
add('bin', 'P8', 'Problemario 8 · Falta de agua (95 %)', 'El 95 % de las casas carece de agua. Se invita a 4 casas.', [
  B('a)', 'En todas existe agua.', 4, .05, EV.eq(4), { succ: 'tener agua ($p=0.05$)' }), B('b)', 'En ninguna hay agua.', 4, .05, EV.eq(0), { succ: 'tener agua' }), B('c)', 'Por lo menos en una hay agua.', 4, .05, EV.ge(1), { succ: 'tener agua' })]);
add('bin', 'P9', 'Problemario 9 · Fusibles', 'El 15 % de los fusibles es defectuoso. Se compra una caja de 10.', [
  B('a)', 'Ninguno es defectuoso.', 10, .15, EV.eq(0), { succ: 'ser defectuoso' }), B('b)', 'En un lote de 12,000, ¿cuántos se espera que estén en buen estado?', 12000, .85, EV.mean(12000), { succ: 'estar en buen estado ($p=0.85$)', unit: 'fusibles' })]);
add('bin', 'P10', 'Problemario 10 · Metro (20 trabajadores)', 'El 45 % de los empleados usa el metro. Se ve salir a 20.', [
  B('a)', 'Cinco se van en metro.', 20, .45, EV.eq(5), { succ: 'ir en metro' }), B('b)', 'Por lo menos uno se va en metro.', 20, .45, EV.ge(1), { succ: 'ir en metro' }), B('c)', '¿Cuántos se espera que se vayan en metro?', 20, .45, EV.mu, { succ: 'ir en metro', unit: 'trabajadores' })]);

'use strict';
/* =====================================================================
   BANCO · Esperanza matemática (problemas 15 a 32 del cuadernillo)
   ===================================================================== */
const $$m = x => `§${fc(x, 2)}`;     // dinero (el § se convierte en $ al mostrar)
function espPart(l, q, rowsFn, o = {}) {
  return {
    l, q, sol() {
      const rows = rowsFn(), r = espTable(rows, { frac: o.frac, lab: o.lab }), steps = [];
      if (o.pre) steps.push(['Plantea', o.pre]);
      steps.push(['Tabla de $g(x)$, $P(x)$ y $g(x)\\cdot P(x)$', r.html]);
      steps.push(['Valor esperado', `<div class="eqbox">$E=\\sum g(x)\\,P(x)=${TN(r.E, 4)}$</div>`]);
      if (o.after) steps.push(...o.after(r.E));
      return { steps, ans: o.ans ? o.ans(r.E) : `$E=${TN(r.E, 2)}$ → ${veredicto(r.E)}`, viz: '' };
    }
  };
}
add('esp', 15, 'Juan con suerte (3 dados)', 'Se tiran 3 dados y el apostador elige un número, p. ej. el «5». Si aparece un 5 gana §1,000; dos 5 ganan §2,000; tres 5 ganan §3,000. Si no aparece ningún 5 pierde §1,000.', [
  espPart('', 'Determina el valor esperado del juego.', () => [['0 cincos', -1000, 125 / 216], ['1 cinco', 1000, 75 / 216], ['2 cincos', 2000, 15 / 216], ['3 cincos', 3000, 1 / 216]], {
    frac: true, lab: 'Número de 5',
    pre: '<p>$N$ = número de «5» en 3 dados es binomial con $n=3$, $p=\\tfrac16$: $P(0)=\\tfrac{125}{216}$, $P(1)=3\\cdot\\tfrac16\\cdot\\tfrac{25}{36}=\\tfrac{75}{216}$, $P(2)=\\tfrac{15}{216}$, $P(3)=\\tfrac1{216}$.</p>',
    after: E => [['Interpretación', `<p>$E=-\\dfrac{17000}{216}\\approx${TN(E, 2)}$: en promedio se pierden unos §${fc(-E, 2)} por partida → <b>no conviene</b>.</p><p class="sub">Comprobación: la suma de las probabilidades es $\\sum P(x)=\\frac{216}{216}$; el valor esperado no tiene que dar 1.</p>`]],
    ans: E => `$E=-\\dfrac{17000}{216}\\approx${TN(E, 2)}$ → perder ≈ §${fc(-E, 2)} por juego (no conviene)`
  })
]);
add('esp', '16a', 'Rifa de 100 boletos', 'Una rifa de 100 boletos de §30 cada uno tiene un premio de §1,000, cinco de §200 y diez de §50. Calcula el valor esperado (ganancia neta) para quien compra:', [
  espPart('a)', 'un boleto', () => [['Gana §1,000', 1000 - 30, 1 / 100], ['Gana §200', 200 - 30, 5 / 100], ['Gana §50', 50 - 30, 10 / 100], ['No gana', -30, 84 / 100]], {
    lab: 'Resultado', pre: '<p>Ganancia neta $g(x)$ = premio − §30 del boleto. Premios: 1 + 5 + 10 = 16 boletos premiados, 84 sin premio.</p>', ans: E => `$E=${TN(E, 2)}$ → pierde en promedio §${fc(-E, 2)}`
  }),
  { l: 'b)', q: 'cinco boletos', sol() { const e1 = (1000 + 5 * 200 + 10 * 50) / 100 - 30; return { steps: [['Esperanza de un boleto', `<p>Con un boleto: $E_1=${TN(e1, 2)}$ (inciso anterior).</p>`], ['Linealidad', `<div class="eqbox">$E=5\\cdot E_1=5(${TN(e1, 2)})=${TN(5 * e1, 2)}$</div><p class="sub">La esperanza de una suma es la suma de las esperanzas (aunque los boletos no sean independientes).</p>`], ['Revisa con premios', `<p>Premios esperados con 5 boletos: $5\\cdot\\frac{2500}{100}=125$; costo $5\\cdot30=150$; neto $125-150=-25$ ✔.</p>`]], ans: `$E=${TN(5 * e1, 2)}$ → pierde en promedio §25` }; } },
  { l: 'c)', q: 'cien boletos', sol() { return { steps: [['Se compran todos los boletos', '<p>Se gana todo el monto de los premios con seguridad: $1(1000)+5(200)+10(50)=2500$. Costo: $100\\cdot30=3000$.</p>'], ['Neto', '<div class="eqbox">$E=2500-3000=-500$</div>']], ans: '$E=-500$ → pierde §500 con seguridad' }; } }
]);
add('esp', '16b', 'Rifa de 1,000 boletos (muebles)', 'Una rifa de 1,000 boletos de §150 cada uno ofrece: 2 refrigeradores de §20,750, 2 salas de §18,500, 2 comedores de §15,000 y 10 juegos de cubiertos de §500.', [
  {
    l: '', q: '¿Cuál es el valor esperado de una persona que compra 4 boletos?', sol() {
      const pr = [[20750, 2], [18500, 2], [15000, 2], [500, 10]], tot = sum(pr.map(([v, k]) => v * k)), e1 = tot / 1000 - 150;
      return {
        steps: [['Premios en total', `<div class="eqbox">$2(20\\,750)+2(18\\,500)+2(15\\,000)+10(500)=${TN(tot, 0)}$</div>`],
          ['Un boleto', tbl(['Resultado', 'Ganancia neta $g$', '$P$'], [...pr.map(([v, k]) => tr([`Premio §${fc(v, 0)}`, `$${TN(v - 150, 0)}$`, `$${ftex(k, 1000)}$`])), tr(['Sin premio', '$-150$', `$${ftex(984, 1000)}$`])]) + `<div class="eqbox">$E_1=\\dfrac{${TN(tot, 0)}}{1000}-150=${TN(tot / 1000, 1)}-150=${TN(e1, 1)}$</div>`],
          ['Cuatro boletos', `<div class="eqbox">$E=4\\cdot E_1=4(${TN(e1, 1)})=${TN(4 * e1, 1)}$</div><p class="sub">Equivale a esperar §${fc(4 * tot / 1000, 0)} en premios y pagar §600.</p>`]],
        ans: `$E=${TN(4 * e1, 1)}$ → pierde en promedio §${fc(-4 * e1, 0)}`
      };
    }
  }
]);
add('esp', 17, 'Pelotas de colores: ¿cuánto pagar?', 'Una caja contiene 3 pelotas azules, 2 blancas y 5 rojas. Se saca una al azar: azul gana §60, blanca gana §80, roja no gana nada.', [
  espPart('', '¿Cuánto debe pagar por participar para que el juego sea justo?', () => [['Azul', 60, .3], ['Blanca', 80, .2], ['Roja', 0, .5]], {
    pre: '<p>$P(\\text{azul})=\\tfrac3{10}$, $P(\\text{blanca})=\\tfrac2{10}$, $P(\\text{roja})=\\tfrac5{10}$.</p>', lab: 'Pelota',
    after: E => [['Juego justo', `<p>Es justo si el costo $c$ iguala a la ganancia esperada: $E-c=0\\Rightarrow c=${TN(E, 2)}$.</p><div class="note warn">Corrección de redacción: con §34 el juego es justo; si paga <b>menos</b> de §34 el juego favorece al jugador y si paga <b>más</b> (p. ej. §40) pierde en promedio.</div>`]],
    ans: E => `debe pagar §${fc(E, 2)} (juego justo)`
  })
]);
add('esp', 18, 'Tres monedas: ¿cuánto pagar si salen 3 soles?', 'Se lanzan 3 monedas. Se recibe §30 si sale 1 águila, §60 si salen 2 y §90 si salen 3. Si salen 3 soles se debe pagar una cantidad $x$.', [{
  l: '', q: '¿Cuánto debe pagarse con 3 soles para que el juego sea justo?', sol() {
    const g = [30, 60, 90], p = [3 / 8, 3 / 8, 1 / 8], s = sum(g.map((v, i) => v * p[i]));
    return {
      steps: [['Probabilidades', '<p>Número de águilas en 3 monedas: binomial $n=3$, $p=\\tfrac12$ → $P(1)=P(2)=\\tfrac38$, $P(3)=P(0)=\\tfrac18$.</p>'],
        ['Ganancias', tbl(['Águilas', '$g(x)$', '$P(x)$', '$g\\cdot P$'], [tr(['1', '30', `$${ftex(3, 8)}$`, `$${TN(30 * 3 / 8, 3)}$`]), tr(['2', '60', `$${ftex(3, 8)}$`, `$${TN(60 * 3 / 8, 3)}$`]), tr(['3', '90', `$${ftex(1, 8)}$`, `$${TN(90 / 8, 3)}$`]), tr(['0 (3 soles)', '$-x$', `$${ftex(1, 8)}$`, '$-x/8$'])])],
        ['Juego justo: $E=0$', `<div class="eqbox">$${TN(s, 2)}-\\dfrac{x}{8}=0\\ \\Rightarrow\\ x=8(${TN(s, 2)})=${TN(8 * s, 0)}$</div>`]],
      ans: `debe pagar §${fc(8 * s, 0)} cuando salgan 3 soles`
    };
  }
}]);
add('esp', 19, 'Inversión en una mina de oro', 'Se invierten 2,000 dólares en una mina que puede redituar 20,000 dólares si se encuentra oro, o perder la inversión si no. La probabilidad de éxito es 0.1.', [
  espPart('', 'Determina la ganancia esperada.', () => [['Hay oro', 20000, .1], ['No hay oro', -2000, .9]], {
    lab: 'Resultado', pre: '<p>Se interpreta que «redituar 20,000 dólares» es la <b>ganancia</b> ($g=20\\,000$) y que, si no hay oro, la ganancia es $-2\\,000$ (se pierde lo invertido).</p>', ans: E => `$E=${TN(E, 0)}$ dólares → ganancia esperada positiva (conviene)`
  })
]);
add('esp', 20, 'Vendedor de paraguas', 'Si llueve, un vendedor espera ganar §10,500 por día; si no llueve espera perder §200. $P(\\text{llueva})=0.4$.', [
  espPart('', '¿Cuál es su esperanza matemática?', () => [['Llueve', 10500, .4], ['No llueve', -200, .6]], { lab: 'Clima', ans: E => `$E=${TN(E, 0)}$ → §${fc(E, 0)} por día` })
]);
add('esp', 21, 'Vendedor de suéteres', 'Ganancia diaria: §7,500 en día frío, §4,000 si llueve y §700 en día de calor, con probabilidades 0.2, 0.3 y 0.5.', [
  espPart('', 'Determina el valor esperado.', () => [['Frío', 7500, .2], ['Lluvia', 4000, .3], ['Calor', 700, .5]], { lab: 'Día', ans: E => `$E=${TN(E, 0)}$ → §${fc(E, 0)} por día` })
]);
add('esp', 22, 'Auto en el velódromo', 'Probabilidades de 1.º, 2.º, 3.º y 4.º lugar: 0.4, 0.3, 0.2, 0.1. El ingeniero gana §24,000, §18,000, §13,500 y §9,000 respectivamente y debe pagar §14,000.', [
  espPart('', '¿Cuál es la esperanza matemática si debe pagar §14,000?', () => [['1.º lugar', 24000, .4], ['2.º lugar', 18000, .3], ['3.º lugar', 13500, .2], ['4.º lugar', 9000, .1]], {
    lab: 'Lugar', pre: '<p>El costo de participar es un solo pago de §14,000; se resta al final.</p>',
    after: E => [['Resta el costo', `<div class="eqbox">$E=${TN(E, 0)}-14\\,000=${TN(E - 14000, 0)}$</div>`]], ans: E => `$E=${TN(E - 14000, 0)}$ → §${fc(E - 14000, 0)}`
  })
]);
add('esp', 23, '¿Conviene anunciar el auto?', 'Un propietario piensa vender su auto en §25,000. Si no lo vende, lo cederá a un amigo en §22,000. Un anuncio cuesta §1,000; con él la probabilidad de venderlo es 0.9 y sin anuncio es 0.5.', [{
  l: '', q: '¿Debe poner el anuncio?', sol() {
    const sin = [[22000, .5], [25000, .5]], con = [[22000, .1], [25000, .9]], es = sum(sin.map(r => r[0] * r[1])), ec = sum(con.map(r => r[0] * r[1])) - 1000;
    return {
      steps: [['Datos', '<p>Sin anuncio: $P(\\text{vender})=0.5$. Con anuncio: $P(\\text{vender})=0.9$ y se paga §1,000.</p>'],
        ['Sin anuncio', tbl(['$g$', '$P$', '$g\\cdot P$'], sin.map(r => tr([fc(r[0], 0), r[1], fc(r[0] * r[1], 0)]))) + `<div class="eqbox">$E_{\\text{sin}}=${TN(es, 0)}$</div>`],
        ['Con anuncio', tbl(['$g$', '$P$', '$g\\cdot P$'], con.map(r => tr([fc(r[0], 0), r[1], fc(r[0] * r[1], 0)]))) + `<div class="eqbox">$E_{\\text{con}}=${TN(ec + 1000, 0)}-1\\,000=${TN(ec, 0)}$</div>`],
        ['Compara', `<p>${ec > es ? `$${TN(ec, 0)}>${TN(es, 0)}$` : `$${TN(ec, 0)}\\le${TN(es, 0)}$`}. ${ec > es ? 'conviene anunciar' : 'no conviene anunciar'}. En general, anunciar conviene si $0.9(25\\,000)+0.1(22\\,000)-1\\,000>p(25\\,000)+(1-p)(22\\,000)$, es decir, si $p<0.9-\\tfrac{1\\,000}{3\\,000}=0.5667$.</p>`]],
      ans: `con anuncio $E=${TN(ec, 0)}$ vs sin anuncio $E=${TN(es, 0)}$ → ${ec > es ? 'conviene anunciar' : 'no conviene'}`
    };
  }
}]);
add('esp', 24, 'Seguro contra la lluvia', 'Un promotor espera ganar §10,000 si no llueve y solo §2,000 si llueve. Una póliza de §7,000 le cuesta §3,000 (paga §7,000 si llueve).', [{
  l: '', q: 'Determina la probabilidad $p$ de lluvia para que su esperanza con póliza y sin póliza sea la misma.', sol() {
    return {
      steps: [['Plantea', '<p>Se busca el valor de $p$ para el cual <b>comprar o no la póliza da la misma esperanza</b> (punto de indiferencia).</p>'],
        ['Sin póliza', '<div class="eqbox">$E_{\\text{sin}}=2000\\,p+10000(1-p)=10000-8000\\,p$</div>'],
        ['Con póliza', '<p>No llueve: $10000-3000=7000$. Llueve: $2000-3000+7000=6000$.</p><div class="eqbox">$E_{\\text{con}}=6000\\,p+7000(1-p)=7000-1000\\,p$</div>'],
        ['Iguala', '<div class="eqbox">$10000-8000p=7000-1000p\\ \\Rightarrow\\ 3000=7000p\\ \\Rightarrow\\ p=\\tfrac37\\approx0.4286$</div><p class="sub">Si $p>\\tfrac37$ conviene la póliza; si $p<\\tfrac37$, no.</p>']],
      ans: '$p=\\tfrac37\\approx0.43$'
    };
  }
}]);
add('esp', 25, 'Varianza de una FDP dada', '$X$: 3, 4, 5, 6, 7, 8, 9 con $P(X)$: 0.08, 0.14, 0.22, 0.30, 0.14, 0.08, 0.04.', [
  fdpPart('', 'Calcula $\\sigma^2$ y $\\sigma$.', () => [[3, .08], [4, .14], [5, .22], [6, .30], [7, .14], [8, .08], [9, .04]], 'sd')
]);
add('esp', 26, 'Alumnos de Biología (sin reemplazo)', 'De los alumnos seleccionados, 6 están en Biología, 3 en Química y 1 en Física. Se escogen 2 sin reemplazamiento. $X$ = número de alumnos de Biología.', [
  fdpPart('', 'Calcula la varianza de la FDP.', () => { const it = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'Q1', 'Q2', 'Q3', 'F1'], o = []; for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) o.push([(it[i][0] === 'B' ? 1 : 0) + (it[j][0] === 'B' ? 1 : 0), 1 / 45, '(' + it[i] + ', ' + it[j] + ')']); return o; }, 'var', { frac: true, space: () => '<p>Hipergeométrica: $P(x)=\\dfrac{\\binom6x\\binom4{2-x}}{\\binom{10}2}$, con $\\binom{10}2=45$.</p>' + '<p class="sub">La Tabla 1 enumera las 45 parejas: los 6 de Biología (B1–B6), los 3 de Química (Q1–Q3) y el de Física (F1).</p>' })
]);
add('esp', 27, 'Semillas de girasol y cártamo', 'Una bolsa tiene 5 semillas de girasol y 4 de cártamo; se sacan 3 sin reemplazamiento. $X$ = número de semillas de cártamo.', [
  fdpPart('', 'Construye la FDP y la gráfica de la acumulada.', () => { const it = ['G1', 'G2', 'G3', 'G4', 'G5', 'C1', 'C2', 'C3', 'C4'], o = []; for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) for (let k = j + 1; k < it.length; k++) o.push([(it[i][0] === 'C' ? 1 : 0) + (it[j][0] === 'C' ? 1 : 0) + (it[k][0] === 'C' ? 1 : 0), 1 / 84, '(' + it[i] + ', ' + it[j] + ', ' + it[k] + ')']); return o; }, 'cum', { frac: true, space: () => '<p>$P(x)=\\dfrac{\\binom4x\\binom5{3-x}}{\\binom93}$, con $\\binom93=84$.</p>' + '<p class="sub">La Tabla 1 enumera las 84 ternas: las 5 de girasol (G1–G5) y las 4 de cártamo (C1–C4).</p>' })
]);
add('esp', 28, 'Materias aprobadas', 'Un alumno aprueba Biología con $\\tfrac23$, Estadística con $\\tfrac35$ y Filosofía con $\\tfrac34$ (se supone que son eventos independientes). $X$ = materias aprobadas.', [
  fdpPart('', 'Construye la FDP.', () => enumSeq([[['1', 2 / 3], ['0', 1 / 3]], [['1', 3 / 5], ['0', 2 / 5]], [['1', 3 / 4], ['0', 1 / 4]]]).map(([l, p]) => [cnt('1')(l), p, l.split('').join(' ')]), 'tab', {
    frac: true, space: () => spaceHtml([[['1', 2 / 3], ['0', 1 / 3]], [['1', 3 / 5], ['0', 2 / 5]], [['1', 3 / 4], ['0', 1 / 4]]], cnt('1'), { frac: true, intro: '1 = aprueba, 0 = no aprueba (Biología, Estadística, Filosofía).' })
  })
]);
add('esp', 29, 'Llavero de 4 llaves', 'Un llavero tiene 4 llaves idénticas en apariencia; solo una abre la puerta. Se prueban una a una hasta encontrarla. $X$ = número de llaves que se prueban.', [
  fdpPart('', 'Calcula $\\sigma$.', () => [1, 2, 3, 4].map(k => [k, 1 / 4, k + '.ª llave']), 'sd', { frac: true, space: () => '<p>La llave buena puede estar en cualquiera de las 4 posiciones con igual probabilidad: $P(X=k)=\\tfrac14$, $k=1,2,3,4$. (Se cuenta también la 4.ª llave aunque, si fallaron 3, ya se sabe que es la buena.)</p>' })
]);
add('esp', 30, 'Moneda hasta 3 veces con premios', 'Se lanza una moneda hasta 3 veces; el juego termina cuando aparece la cara elegida. Si sale en el 1.º gana §100; en el 2.º gana §50; en el 3.º pierde §25. Si no sale la cara escogida, el jugador paga $x$.', [{
  l: '', q: '¿Cuánto debe pagar si no aparece la cara escogida para que el juego sea justo?', sol() {
    const g = [100, 50, -25], p = [1 / 2, 1 / 4, 1 / 8], s = sum(g.map((v, i) => v * p[i]));
    return {
      steps: [['Probabilidades', '<p>Sale en el 1.º: $\\tfrac12$; en el 2.º: $\\tfrac14$; en el 3.º: $\\tfrac18$; no sale en ninguno: $\\tfrac18$.</p>'],
        ['Tabla', tbl(['Resultado', '$g$', '$P$', '$g\\cdot P$'], [tr(['1.º', '100', `$${ftex(1, 2)}$`, '50']), tr(['2.º', '50', `$${ftex(1, 4)}$`, '12.5']), tr(['3.º', '−25', `$${ftex(1, 8)}$`, '−3.125']), tr(['Ninguno', '$-x$', `$${ftex(1, 8)}$`, '$-x/8$'])])],
        ['Juego justo: $E=0$', `<div class="eqbox">$${TN(s, 3)}-\\dfrac x8=0\\ \\Rightarrow\\ x=8(${TN(s, 3)})=${TN(8 * s, 0)}$</div>`]],
      ans: `debe pagar §${fc(8 * s, 0)}`
    };
  }
}]);
add('esp', 31, 'Tiros al blanco (máx. 3)', 'La probabilidad de dar en el blanco es $\\tfrac14$ en cada tiro; se lanza como máximo 3 veces. Acertar en el 1.º intento gana §150; en el 2.º gana §80; en el 3.º pierde §30; si no acierta nunca paga §20. $X$ = monto del premio.', [
  espPart('', 'Calcula el valor esperado.', () => [['Acierta en el 1.º', 150, 1 / 4], ['Acierta en el 2.º', 80, 3 / 16], ['Acierta en el 3.º', -30, 9 / 64], ['Nunca acierta', -20, 27 / 64]], {
    frac: true, lab: 'Resultado', pre: '<p>$P(1.º)=\\tfrac14$; $P(2.º)=\\tfrac34\\cdot\\tfrac14=\\tfrac3{16}$; $P(3.º)=\\left(\\tfrac34\\right)^2\\tfrac14=\\tfrac9{64}$; $P(\\text{ninguno})=\\left(\\tfrac34\\right)^3=\\tfrac{27}{64}$.</p>',
    ans: E => `$E=\\dfrac{2550}{64}\\approx${TN(E, 2)}$ → ≈ §${fc(E, 2)} (conviene)`
  })
]);
add('esp', 32, 'Torneo de básquet', 'Los equipos A y B juegan un torneo. Gana el primero que consiga <u>dos juegos consecutivos o tres en total</u>. Cada equipo tiene probabilidad $\\tfrac12$ en cada juego. $X$ = número de juegos jugados.', [{
  l: '', q: 'Construye la función de distribución de $X$.', sol() {
    const seqs = []; (function rec(s, wa, wb, last) {
      if (s.length && ((s.length >= 2 && s[s.length - 1] === s[s.length - 2]) || wa === 3 || wb === 3)) { seqs.push(s); return; }
      rec(s + 'A', wa + 1, wb, 'A'); rec(s + 'B', wa, wb + 1, 'B');
    })('', 0, 0, '');
    const f = fdpFrom(seqs.map(s => [s.length, Math.pow(.5, s.length)]));
    return {
      steps: [['Secuencias que terminan el torneo', `<p>El torneo termina cuando alguien gana 2 juegos seguidos (p. ej. AA) o llega a 3 victorias. Las ${seqs.length} secuencias posibles:</p>` + tbl(['Secuencia', 'Juegos', 'Probabilidad'], seqs.sort((a, b) => a.length - b.length).map(s => tr([s.split('').join(' '), xTag(s.length, f.xs), `$\\left(\\tfrac12\\right)^{${s.length}}=${pf(Math.pow(.5, s.length))}$`])))],
        ['Agrupa por número de juegos', fdpTable(f, { frac: true }) + '<p class="sub">Suma 1 ✔. Es decir: $P(2)=\\tfrac12$, $P(3)=\\tfrac14$, $P(4)=\\tfrac18$, $P(5)=\\tfrac18$.</p>']],
      ans: 'tabla de $X$ (arriba) con $E(X)=' + TN(f.mu, 3) + '$ juegos', viz: svgPmf(f.xs, f.ps, { w: 480, h: 200, vals: true, vd: 3, xt: 'juegos jugados' })
    };
  }
}]);

'use strict';
/* =====================================================================
   BANCO · FDP y variable aleatoria (cuadernillo + tareas) y Repaso de la Unidad 1
   ===================================================================== */
const D6 = [1, 2, 3, 4, 5, 6];
add('fdp', 1, 'Par de dados: producto y máximo', 'Experimento: lanzar un par de dados (36 resultados equiprobables).', [
  fdpPart('a)', 'Calcula la media de la FDP, con $X$ = producto de los números.', () => D6.flatMap(a => D6.map(b => [a * b, 1 / 36, '(' + a + ', ' + b + ')'])), 'mu', {
    frac: true, space: () => `<p>Cada celda es el producto $a\\cdot b$ (36 resultados, cada uno con $P=\\tfrac1{36}$). Se cuentan cuántas veces aparece cada producto.</p>` + tbl(['a \\ b', ...D6.map(String)], D6.map(a => tr([`<b>${a}</b>`, ...D6.map(b => a * b)])))
  }),
  fdpPart('b)', 'Calcula la varianza de la FDP, con $X$ = máximo de los números.', () => D6.flatMap(a => D6.map(b => [Math.max(a, b), 1 / 36, '(' + a + ', ' + b + ')'])), 'var', {
    frac: true, space: () => `<p>El máximo es $k$ en $2k-1$ de los 36 resultados (los pares con al menos un $k$ y ningún número mayor): $P(X=k)=\\dfrac{2k-1}{36}$.</p>`
  })
], [{ t: 'Dados', c: 'a' }]);
add('fdp', 3, 'Disco con tres colores', 'Un disco está dividido en tres partes iguales (verde, blanco y rojo) con una manecilla giratoria. Se gira dos veces. Construye la FDP con $X$ = número de veces que sale rojo.', [
  fdpPart('', 'Construye y grafica la FDP.', () => enumSeq([[['V', 1 / 3], ['B', 1 / 3], ['R', 1 / 3]], [['V', 1 / 3], ['B', 1 / 3], ['R', 1 / 3]]]).map(([l, p]) => [cnt('R')(l), p, l.split('').join(' ')]), 'tab', {
    frac: true, space: () => spaceHtml([[['V', 1 / 3], ['B', 1 / 3], ['R', 1 / 3]], [['V', 1 / 3], ['B', 1 / 3], ['R', 1 / 3]]], cnt('R'), { frac: true }) + '<p class="sub">Atajo: es binomial con $n=2$ y $p=\\tfrac13$ (rojo).</p>'
  })
]);
add('fdp', 4, 'Caja con productos buenos y malos', 'Una caja contiene 8 productos en buenas condiciones y 4 en malas condiciones. Se extraen 2 productos al azar <b>con reemplazamiento</b>. $X$ = número de productos en malas condiciones.', [
  fdpPart('', 'Calcula la desviación estándar de la FDP.', () => enumSeq([[['B', 2 / 3], ['M', 1 / 3]], [['B', 2 / 3], ['M', 1 / 3]]]).map(([l, p]) => [cnt('M')(l), p, l.split('').join(' ')]), 'sd', {
    frac: true, space: () => spaceHtml([[['B', 2 / 3], ['M', 1 / 3]], [['B', 2 / 3], ['M', 1 / 3]]], cnt('M'), { frac: true, intro: 'Con reemplazo: $P(\\text{mala})=\\tfrac{4}{12}=\\tfrac13$ en cada extracción.' })
  })
]);
const FAM = [['F', .52], ['M', .48]];
add('fdp', 5, 'Familia de 3 hijos (varones)', 'Se ha observado que $P(\\text{mujer})=0.52$ y $P(\\text{varón})=0.48$. En una familia de 3 hijos, $X$ = número de varones.', [
  fdpPart('', 'Calcula $\\sigma$ y construye la FDP.', () => enumSeq([FAM, FAM, FAM]).map(([l, p]) => [cnt('M')(l), p, l.split('').join(' ')]), 'sd', {
    space: () => spaceHtml([FAM, FAM, FAM], cnt('M'), { intro: 'Cada hijo: $P(F)=0.52$, $P(M)=0.48$. Es binomial con $n=3$, $p=0.48$.' })
  })
]);
add('fdp', 6, 'Tres máquinas independientes', 'Tres máquinas A, B y C trabajan independientemente con $P(A)=0.9$, $P(B)=0.8$, $P(C)=0.7$. Construye la FDP con $X$ = número de máquinas que trabajan.', [
  fdpPart('', 'Construye la FDP.', () => enumSeq([[[1, .9], [0, .1]], [[1, .8], [0, .2]], [[1, .7], [0, .3]]].map(st => st.map(([a, p]) => [String(a), p]))).map(([l, p]) => [cnt('1')(l), p, l.split('').join(' ')]), 'tab', {
    space: () => spaceHtml([[['1', .9], ['0', .1]], [['1', .8], ['0', .2]], [['1', .7], ['0', .3]]], cnt('1'), { intro: 'Cada dígito indica si trabaja (1) o no (0) la máquina A, B y C, en ese orden.' })
  })
]);
add('fdp', 7, 'Adivinar sabores', 'A un estudiante se le pide identificar el sabor de 3 drogas (ácido, dulce, amargo; una por cada droga). El experimento es con reemplazo y el estudiante adivina. $X$ = número de aciertos.', [
  fdpPart('', 'Calcula la varianza $\\sigma^2$ de la FDP.', () => enumSeq(Array.from({ length: 3 }, () => [['A', 1 / 3], ['F', 2 / 3]])).map(([l, p]) => [cnt('A')(l), p, l.split('').join(' ')]), 'var', {
    frac: true, space: () => '<p>Cada intento es independiente y acierta con $p=\\tfrac13$ → binomial $n=3$, $p=\\tfrac13$: $P(x)=\\binom3x\\left(\\tfrac13\\right)^x\\left(\\tfrac23\\right)^{3-x}$.</p><p class="sub">Atajo: $\\sigma^2=npq=3\\cdot\\tfrac13\\cdot\\tfrac23=\\tfrac23$.</p>'
  })
]);
add('fdp', 8, 'Etiquetas del 1 al 9: suma', 'Una caja contiene 9 etiquetas numeradas del 1 al 9. Se extraen 2 al azar <b>sin reemplazamiento</b>. $X$ = suma de las dos.', [
  fdpPart('', 'Construye la FDP.', () => { const o = []; for (let i = 1; i <= 9; i++) for (let j = i + 1; j <= 9; j++) o.push([i + j, 1 / 36, '(' + i + ', ' + j + ')']); return o; }, 'tab', {
    frac: true, space: () => '<p>Hay $\\binom92=36$ parejas sin orden, todas equiprobables ($\\tfrac1{36}$). La suma va de $1+2=3$ a $8+9=17$; se cuenta cuántas parejas dan cada suma.</p>'
  })
]);
add('fdp', 9, 'Grupos sanguíneos', 'Probabilidades: $P(O)=0.45$, $P(A)=0.40$, $P(B)=0.10$, $P(AB)=0.05$. A 4 personas se les hace un análisis. $X$ = número de personas con sangre tipo O.', [
  fdpPart('', 'Calcula $\\sigma$.', () => enumSeq(Array.from({ length: 4 }, () => [['O', .45], ['N', .55]])).map(([l, p]) => [cnt('O')(l), p, l.split('').join(' ')]), 'sd', { space: () => '<p>Cada persona es «O» con $p=0.45$ y «no O» con $q=0.55$ (se agrupan A, B y AB). Es binomial $n=4$, $p=0.45$.</p><p class="sub">Atajo: $\\sigma=\\sqrt{npq}=\\sqrt{4(0.45)(0.55)}=\\sqrt{0.99}$.</p>' })
]);
add('fdp', 10, 'Moneda con máximo de 4 lanzamientos', 'Se lanza una moneda hasta un máximo de 4 veces; una persona adivina la cara antes de cada lanzamiento y se deja de lanzar cuando acierta. $X$ = número de lanzamientos.', [
  fdpPart('', 'Calcula $\\sigma$.', () => [['A', 1, 1 / 2], ['F A', 2, 1 / 4], ['F F A', 3, 1 / 8], ['F F F A', 4, 1 / 16], ['F F F F', 4, 1 / 16]].map(([lab, x, p]) => [x, p, lab]), 'sd', {
    frac: true, space: () => tbl(['Secuencia (A = acierta, F = falla)', '$x$ (recorrido)', 'Probabilidad'], [tr(['A', xTag(1, [1, 2, 3, 4]), '$\\frac12$']), tr(['F A', xTag(2, [1, 2, 3, 4]), '$\\frac14$']), tr(['F F A', xTag(3, [1, 2, 3, 4]), '$\\frac18$']), tr(['F F F A', xTag(4, [1, 2, 3, 4]), '$\\frac{1}{16}$']), tr(['F F F F', xTag(4, [1, 2, 3, 4]), '$\\frac{1}{16}$'])]) + '<p class="sub">Si falla las tres primeras veces se hace el 4.º lanzamiento y el juego termina (acierte o no): $P(X=4)=\\left(\\tfrac12\\right)^3=\\tfrac18$.</p>'
  })
]);
add('fdp', 11, 'Fábricas A, B y C', 'Las fábricas A, B y C producen $\\tfrac58$, $\\tfrac28$ y $\\tfrac18$ de los aparatos. Se seleccionan 3 aparatos al azar. $X$ = número de aparatos de la fábrica C.', [
  fdpPart('', 'Construye la FDP y la gráfica acumulada.', () => enumSeq(Array.from({ length: 3 }, () => [['C', 1 / 8], ['X', 7 / 8]])).map(([l, p]) => [cnt('C')(l), p, l.split('').join(' ')]), 'cum', { frac: true, space: () => '<p>Cada aparato es de C con $p=\\tfrac18$ → binomial $n=3$, $p=\\tfrac18$: $P(x)=\\binom3x\\left(\\tfrac18\\right)^x\\left(\\tfrac78\\right)^{3-x}$.</p>' })
]);
add('fdp', 12, 'Pacientes de los bronquios', 'Un doctor ha observado que la tercera parte de sus pacientes está enferma de los bronquios. De 4 pacientes, $X$ = número de pacientes que <b>NO</b> están enfermos.', [
  fdpPart('', 'Calcula la desviación estándar.', () => enumSeq(Array.from({ length: 4 }, () => [['S', 2 / 3], ['E', 1 / 3]])).map(([l, p]) => [cnt('S')(l), p, l.split('').join(' ')]), 'sd', { frac: true, space: () => '<p>«Éxito» = no estar enfermo: $p=\\tfrac23$, $n=4$. Atajo: $\\sigma=\\sqrt{npq}=\\sqrt{4\\cdot\\tfrac23\\cdot\\tfrac13}=\\sqrt{\\tfrac89}$.</p>' })
]);
add('fdp', 13, 'Monedero con monedas de distinto valor', 'Un monedero contiene 5 monedas de §10, 4 de §5 y 1 de §2. Se extraen 2 monedas <b>sin reemplazo</b>. $X$ = cantidad de dinero extraído.', [
  fdpPart('', 'Calcula la media de la FDP.', () => { const it = [10, 10, 10, 10, 10, 5, 5, 5, 5, 2], o = []; for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) o.push([it[i] + it[j], 1 / 45, '(' + it[i] + ', ' + it[j] + ')']); return o; }, 'mu', {
    frac: true, space: () => '<p>Hay $\\binom{10}2=45$ parejas equiprobables. Sumas posibles: 20 (dos de §10), 15 (§10+§5), 12 (§10+§2), 10 (dos de §5) y 7 (§5+§2).</p><p class="sub">Comprobación rápida: $E(X)=2\\cdot E(\\text{una moneda})=2\\cdot\\frac{5(10)+4(5)+2}{10}=14.4$.</p>'
  })
]);
add('fdp', 14, 'Edades de 10 estudiantes', 'En una clase hay 10 estudiantes: 5 de 17 años, 4 de 19 y 1 de 21. Se seleccionan 2 <b>sin reemplazamiento</b>. $X$ = edad promedio de los dos.', [
  fdpPart('', 'Calcula $\\mu$ de la FDP.', () => { const it = [17, 17, 17, 17, 17, 19, 19, 19, 19, 21], o = []; for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) o.push([(it[i] + it[j]) / 2, 1 / 45, '(' + it[i] + ', ' + it[j] + ')']); return o; }, 'mu', {
    frac: true, space: () => '<p>Promedios posibles: 17, 18, 19 y 20 (por parejas de edades; el 21 no puede salir porque solo hay un alumno de 21 años y es sin reemplazo). Hay 45 parejas equiprobables.</p><div class="note tip">Comprobación: sin reemplazo, $E(\\bar X)=\\mu_{\\text{población}}=\\frac{5(17)+4(19)+21}{10}=18.2$.</div>'
  })
]);

/* ---------- REPASO UNIDAD 1 ---------- */
add('rev', 1, '¿Es una función de probabilidad?', '$f(x)=\\dfrac{x^2+5}{50}$ para $x=1,2,3,4,5$.', [{
  l: '', q: 'Determina si es una función de probabilidad; si lo es, haz la tabla y el diagrama de barras.', sol() {
    const xs = [1, 2, 3, 4, 5], v = xs.map(x => (x * x + 5) / 50), tot = sum(v);
    return {
      steps: [['Evalúa $f(x)$', tbl(['x', '$f(x)$'], xs.map((x, i) => tr([x, `$\\dfrac{${x}^2+5}{50}=\\dfrac{${x * x + 5}}{50}=${TN(v[i], 2)}$`]))) ],
        ['Condiciones de una FDP', '<p>(1) $f(x)\\ge0$ ✔ (todos positivos) · (2) $\\sum f(x)=1$.</p>'],
        ['Suma', `<div class="eqbox">$\\sum f(x)=\\dfrac{6+9+14+21+30}{50}=\\dfrac{80}{50}=${TN(tot, 2)}\\ne1$</div>`],
        ['Observación', '<p>Como $\\sum f(x)\\ne1$ <b>no es</b> función de probabilidad, así que no se construye la tabla de la FDP ni el diagrama de barras. Con denominador 80 en lugar de 50 sí lo sería: $f(x)=\\dfrac{x^2+5}{80}$.</p>']],
      ans: MM('\\sum f(x)=1.6\\ne1') + ': no es función de probabilidad'
    };
  }
}], [{ t: 'Repaso', c: 'b' }]);
add('rev', 2, 'Completar y calcular μ, σ²', 'Tabla: $f(0)=0.25$, $f(1)=0.50$, $f(2)=?$', [
  fdpPart('', 'Calcula la media, la varianza y la desviación estándar.', () => [[0, .25], [1, .5], [2, .25]], 'sd', { space: () => '<p>Falta $f(2)$: como la suma debe ser 1, $f(2)=1-0.25-0.50=0.25$.</p>' })
]);
add('rev', 3, 'Valor y probabilidad desconocidos', 'Tabla: $X=-2,0,X_3,12$ con $f(x)=\\tfrac12,\\tfrac14,P_3,\\tfrac1{16}$. Se sabe que $E(X)=\\tfrac54$.', [{
  l: '', q: 'Encuentra $P_3$ y $X_3$.', sol() {
    return {
      steps: [['Obtén $P_3$ (la suma debe ser 1)', '<div class="eqbox">$\\tfrac12+\\tfrac14+P_3+\\tfrac1{16}=1\\ \\Rightarrow\\ \\tfrac{13}{16}+P_3=1\\ \\Rightarrow\\ P_3=\\tfrac3{16}$</div>'],
        ['Obtén $X_3$ con la esperanza', '<div class="eqbox">$-2\\left(\\tfrac12\\right)+0\\left(\\tfrac14\\right)+X_3\\left(\\tfrac3{16}\\right)+12\\left(\\tfrac1{16}\\right)=\\tfrac54$</div><div class="eqbox">$-1+\\tfrac{3X_3}{16}+\\tfrac{12}{16}=\\tfrac{20}{16}\\ \\Rightarrow\\ \\tfrac{3X_3}{16}=\\tfrac{20+4}{16}\\ \\Rightarrow\\ X_3=\\tfrac{24}{3}=8$</div>'],
        ['Comprueba', '<div class="eqbox">$E(X)=-1+0+8\\cdot\\tfrac3{16}+\\tfrac{12}{16}=-1+1.5+0.75=1.25=\\tfrac54$ ✔</div>']],
      ans: MM('P_3=\\tfrac3{16},\\ X_3=8')
    };
  }
}], [{ t: 'Repaso', c: 'b' }]);
const FACUM = [[-3, 0.2], [0, 0.4], [3, 0.8], [6, 1]];
const revF = (l, q, fn) => ({ l, q, sol() { return fn(); } });
add('rev', 4, 'Función acumulada $F(x)$', '$F(x)=0$ si $x<-3$; $0.2$ si $-3\\le x<0$; $0.4$ si $0\\le x<3$; $0.8$ si $3\\le x<6$; $1$ si $x\\ge6$.', [
  revF('i)', 'Calcula $P(X\\le3)$.', () => ({ steps: [['Definición', '<p>$P(X\\le x)=F(x)$.</p>'], ['Lee la acumulada', '<div class="eqbox">$P(X\\le3)=F(3)=0.8$ (pues $3\\le3<6$)</div>']], ans: MM('P(X\\le3)=0.8'), viz: svgStep([-3, 0, 3, 6], [.2, .4, .8, 1], { w: 520, h: 220 }) })),
  revF('ii)', 'Calcula $P(X>3)$.', () => ({ steps: [['Complemento', '<div class="eqbox">$P(X>3)=1-P(X\\le3)=1-F(3)=1-0.8=0.2$</div>']], ans: MM('P(X>3)=0.2') })),
  revF('iii)', 'Calcula $P(X=3)$.', () => ({ steps: [['Salto de la acumulada', '<p>$P(X=3)$ es el tamaño del salto de $F$ en $x=3$: $F(3)-F(3^-)$, donde $F(3^-)$ es el valor justo antes de 3 (es $0.4$).</p>'], ['Calcula', '<div class="eqbox">$P(X=3)=0.8-0.4=0.4$</div>'], ['Comprueba con todos los saltos', tbl(['x', '−3', '0', '3', '6'], [tr(['$P(X=x)$', '0.2', '0.2', '0.4', '0.2'])]) + '<p class="sub">Suman 1 ✔</p>']], ans: MM('P(X=3)=0.4') }))
], [{ t: 'Repaso', c: 'b' }]);
add('rev', 5, 'Completar la tabla de $f$ y $F$', 'Tabla: $f(1)=0.1$, $f(3)=0.5$; $F(2)=0.3$.', [revF('', 'Completa la tabla.', () => {
  const f = [.1, .2, .5, .2], F = [.1, .3, .8, 1];
  return { steps: [['Usa $F(x)=\\sum_{t\\le x}f(t)$', '<div class="eqbox">$F(1)=f(1)=0.1$ · $F(2)=f(1)+f(2)=0.3\\Rightarrow f(2)=0.3-0.1=0.2$</div>'], ['Sigue acumulando', '<div class="eqbox">$F(3)=0.3+0.5=0.8$ · $F(4)=1\\Rightarrow f(4)=1-0.8=0.2$</div>'], ['Tabla completa', tbl(['x', '1', '2', '3', '4'], [tr(['$f(x)$', ...f.map(v => TN(v, 1))]), tr(['$F(x)$', ...F.map(v => TN(v, 1))])])]], ans: 'tabla completa (arriba)', viz: svgPmf([1, 2, 3, 4], f, { w: 480, h: 200, vals: true, vd: 1, xt: 'x' }) };
})], [{ t: 'Repaso', c: 'b' }]);

'use strict';
/* =====================================================================
   BANCO · Distribución de Poisson (complemento del cuadernillo, de tu problemario)
   ===================================================================== */
const PO = (l, q, lam, ev, o) => poiPart(l, q, lam, ev, o);
const tgp = [{ t: 'Complemento', c: 'a' }];
add('poi', 1, 'Llamadas de emergencia', 'En el conmutador de una estación de policía llegan en promedio 4 llamadas de emergencia por hora. Se observa un lapso de 30 minutos.', [
  PO('a)', '¿Cuántas llamadas se esperan?', 2, EV.mu, { lamTex: '\\lambda=4\\ \\text{llamadas/h}\\times0.5\\ \\text{h}=2', unit: 'llamadas' }),
  PO('b)', 'Probabilidad de que no se registren llamadas.', 2, EV.eq(0), { lamTex: '\\lambda=2\\ \\text{(en 30 min)}' }),
  PO('c)', 'Probabilidad de por lo menos dos llamadas.', 2, EV.ge(2), { lamTex: '\\lambda=2\\ \\text{(en 30 min)}' })], tgp);
add('poi', 2, 'Accidentes en una fábrica', 'Los accidentes de una enorme fábrica se aproximan con Poisson con media 3 por mes.', [
  PO('a)', 'Cero accidentes en un mes.', 3, EV.eq(0)), PO('b)', 'Un accidente.', 3, EV.eq(1)), PO('c)', 'Tres o cuatro accidentes.', 3, EV.ab(3, 4))], tgp);
add('poi', 3, 'Empleados del gobierno (3 %)', 'El 3 % de los habitantes de una gran ciudad son empleados del gobierno. Se toma una muestra de 50.', [
  PO('a)', 'Probabilidad de que ninguno sea empleado del gobierno.', 1.5, EV.eq(0), { lamTex: '\\lambda=np=50(0.03)=1.5', bin: { n: 50, p: .03 }, pre: '<p class="sub">$X$ = número de empleados del gobierno en la muestra; «ninguno» es $X=0$.</p>' }),
  PO('b)', 'Probabilidad de encontrar 3 o menos.', 1.5, EV.le(3), { lamTex: '\\lambda=np=50(0.03)=1.5', bin: { n: 50, p: .03 } })], tgp);
add('poi', 4, 'Cartas con dirección incorrecta', 'El 2 % de las cartas lleva dirección incorrecta. Se van a entregar 40.', [
  PO('a)', '¿Cuántas direcciones incorrectas se esperan?', .8, EV.mu, { lamTex: '\\lambda=np=40(0.02)=0.8', unit: 'cartas' }),
  PO('b)', 'Probabilidad de encontrar por lo menos 2 incorrectas.', .8, EV.ge(2), { lamTex: '\\lambda=0.8', bin: { n: 40, p: .02 } }),
  PO('c)', 'Probabilidad de exactamente 3 incorrectas.', .8, EV.eq(3), { lamTex: '\\lambda=0.8', bin: { n: 40, p: .02 } })], tgp);
add('poi', 5, 'Aparatos defectuosos', 'Se inspeccionan 1,500 aparatos y la probabilidad de que uno sea defectuoso es 0.003.', [
  PO('a)', '¿Cuántos aparatos defectuosos se esperan?', 4.5, EV.mu, { lamTex: '\\lambda=np=1500(0.003)=4.5', unit: 'aparatos' }),
  PO('b)', 'Probabilidad de encontrar a lo más 3.', 4.5, EV.le(3), { lamTex: '\\lambda=4.5', bin: { n: 1500, p: .003 } })], tgp);
add('poi', 6, 'Faltas de trabajadores', 'En promedio hay 3 faltas por día entre los trabajadores del plantel (se supone Poisson).', [PO('', 'Probabilidad de que en un día ocurran exactamente 4 faltas.', 3, EV.eq(4))], tgp);
add('poi', 7, 'Llamadas del Sr. Martínez', 'El Sr. Martínez recibe en promedio 3.28 llamadas por día.', [PO('', 'Probabilidad de que cierto día reciba exactamente una llamada.', 3.28, EV.eq(1))], tgp);
add('poi', 8, 'Organismos en una muestra de agua', 'En muestras de un estanque se cuenta en promedio 2 organismos por muestra.', [PO('', 'Probabilidad de que la siguiente muestra tenga uno o más organismos.', 2, EV.ge(1))], tgp);
add('poi', 9, 'Ratas por manzana', 'El número promedio de ratas por manzana es 5.', [PO('a)', 'Exactamente 5 ratas.', 5, EV.eq(5)), PO('b)', 'Más de 5 ratas.', 5, EV.gt(5))], tgp);
add('poi', 10, 'Cajero que se equivoca', 'La probabilidad de que un cajero dé mal el vuelto es 0.020; en un día asisten 246 clientes.', [
  PO('a)', 'Se equivoca exactamente 5 veces.', 4.92, EV.eq(5), { lamTex: '\\lambda=np=246(0.02)=4.92', bin: { n: 246, p: .02 } }),
  PO('b)', 'No se equivoca ninguna vez.', 4.92, EV.eq(0), { lamTex: '\\lambda=4.92', bin: { n: 246, p: .02 } })], tgp);

/* ===== Figuras en el enunciado y espacios muestrales agrupados (Est. 2) ===== */
{
  const D6 = [1, 2, 3, 4, 5, 6], RED = '#e03131', BLU = '#1c7ed6';
  const coins = n => { const om = []; for (let m = 0; m < (1 << n); m++) om.push(Array.from({ length: n }, (_, b) => (m >> (n - 1 - b)) & 1 ? 'A' : 'S').join('')); return om; };
  QF.fdp1 = () => FIG.row([FIG.die(2, { fill: '#fdeaea', stroke: RED, pip: RED }), FIG.die(6, { fill: '#e7f1fb', stroke: BLU, pip: BLU })], 'Dado rojo = 1.º · dado azul = 2.º → 36 resultados equiprobables.');
  QF.fdp3 = () => FIG.row([FIG.spinner([['Verde', '#b2f2bb'], ['Blanco', '#ffffff'], ['Rojo', '#ffa8a8']])], 'Tres partes iguales: $P(\\text{rojo})=\\tfrac13$ en cada giro.');
  QF.fdp4 = () => FIG.row([...Array(8).fill(0).map(() => FIG.ball('#b2f2bb', 'B', { s: 26 })), ...Array(4).fill(0).map(() => FIG.ball('#ffa8a8', 'M', { s: 26 }))], '8 buenos (B) y 4 malos (M); con reemplazo, $P(M)=\\tfrac4{12}=\\tfrac13$ en cada extracción.');
  QF.fdp8 = () => FIG.row([1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => FIG.die(v, { num: 1, sq: 1, s: 36, fill: '#fff9db', stroke: '#f08c00' })), '9 etiquetas; se sacan 2 sin reemplazo.');
  QF.fdp10 = () => FIG.row([FIG.coin('A'), FIG.coin('S')], 'Cada lanzamiento: águila o sol.');
  QF.esp15 = () => FIG.row([FIG.die(5, { fill: '#fdeaea', stroke: RED, pip: RED }), FIG.die(2), FIG.die(5, { fill: '#fdeaea', stroke: RED, pip: RED })], 'Ejemplo: salen dos «5» (en rojo) → gana §2,000.');
  QF.esp17 = () => FIG.row([...Array(3).fill(0).map(() => FIG.ball('#a5d8ff', '', { s: 28 })), ...Array(2).fill(0).map(() => FIG.ball('#ffffff', '', { s: 28 })), ...Array(5).fill(0).map(() => FIG.ball('#ffa8a8', '', { s: 28 }))], '3 azules · 2 blancas · 5 rojas (10 pelotas).');
  QF.esp18 = () => FIG.row([FIG.coin('A'), FIG.coin('S'), FIG.coin('A')], 'Tres monedas → $2^3=8$ resultados.');
  QF.esp30 = () => FIG.row([FIG.coin('A'), FIG.coin('S')], 'Se lanza hasta 3 veces; termina cuando aparece la cara elegida.');

  GV.fdp1 = ['*', ix => ix === 0
    ? FIG.grid(D6, D6, (i, j) => (i + 1) * (j + 1), { t: 'Los 36 resultados agrupados por el producto', corner: '×', gt: 'Casos por valor de X', kl: k => 'X=' + k, cap: 'Cada color es un valor de $X$; su número de casos entre 36 es $P(X=x)$.' })
    : FIG.grid(D6, D6, (i, j) => Math.max(i, j) + 1, { t: 'Los 36 resultados agrupados por el máximo', corner: 'máx', gt: 'Casos por valor de X', kl: k => 'X=' + k, cap: 'El máximo forma «escuadras»: $1,3,5,7,9,11$ casos.' })];
  GV.fdp3 = [0, () => { const C = ['V', 'B', 'R']; return FIG.grid(C, C, (i, j) => (i === 2) + (j === 2), { t: 'Los 9 resultados (1.er giro × 2.º giro) agrupados por X = número de rojos', corner: '', kl: k => 'X=' + k, gt: 'Casos por valor de X', show: (i, j) => C[i] + C[j] }); }];
  GV.fdp4 = [0, () => FIG.glist([['X = 0 (BB)', ['B B'], 0, ''], ['X = 1', ['B M', 'M B']], ['X = 2 (MM)', ['M M']]], { t: 'Resultados agrupados por número de malos', cap: 'Ojo: no son equiprobables; cada uno se pondera con $\\tfrac23$ (B) y $\\tfrac13$ (M).' })];
  GV.fdp5 = [0, () => FIG.glist([0, 1, 2, 3].map(k => [k + ' varón' + (k === 1 ? '' : 'es'), coins(3).map(x => x.replace(/A/g, 'V').replace(/S/g, 'M')).filter(x => x.split('V').length - 1 === k)]), { t: 'Los 8 resultados agrupados por número de varones (V)', cap: 'Cada resultado del mismo grupo tiene la misma probabilidad.' })];
  GV.fdp8 = [0, () => { const d = [1, 2, 3, 4, 5, 6, 7, 8, 9]; return FIG.grid(d, d, (i, j) => d[i] + d[j], { t: 'Las 36 parejas sin orden (solo la mitad superior) agrupadas por la suma', corner: '+', skip: (i, j) => j <= i, kl: k => 'X=' + k, gt: 'Casos por suma' }); }];
  GV.esp15 = [0, () => FIG.glist([['Ningún 5', 125, 0, '$5\\cdot5\\cdot5$'], ['Un 5', 75, 0, '$3\\cdot1\\cdot5\\cdot5$'], ['Dos 5', 15, 0, '$3\\cdot1\\cdot1\\cdot5$'], ['Tres 5', 1, 0, '$1\\cdot1\\cdot1$']], { t: 'Los 216 resultados de 3 dados agrupados por número de «5»', tot: 216, cap: 'El factor 3 cuenta en qué dado(s) cae el 5.' })];
  GV.esp18 = [0, () => FIG.glist([3, 2, 1, 0].map(k => [k + ' águila' + (k === 1 ? '' : 's'), coins(3).filter(x => x.split('A').length - 1 === k), k === 0]), { t: 'Los 8 resultados agrupados por número de águilas', cap: 'En rojo: 3 soles (cuando se paga).' })];
  GV.esp17 = [0, () => FIG.glist([['Azul (gana §60)', 3, 0, '●●●'], ['Blanca (gana §80)', 2, 0, '○○'], ['Roja (no gana)', 5, 0, '●●●●●']], { t: 'Las 10 pelotas agrupadas por premio', cap: 'Probabilidades: $\\tfrac3{10}$, $\\tfrac2{10}$, $\\tfrac5{10}$.' })];
}
applyFigs();

'use strict';
/* =====================================================================
   PÁGINA 0 · INICIO
   ===================================================================== */
PAGES.push({
  id: 'inicio', u: 'u0', ic: '🏠', t: 'Inicio', kick: 'Cuaderno de trabajo · 2026', title: 'Estadística 2: del azar a la inferencia', lead: 'Variables aleatorias, binomial y normal, distribuciones muestrales e inferencia: laboratorios que se mueven, teoría en ventanas y problemas que se resuelven paso a paso cuando tú lo decides.',
  chips: ['va'], tabs: [{
    id: 'main', t: 'Inicio', render(p) {
      const units = [
        { u: 'u1', n: 1, ic: '🎲', t: 'Modelos de probabilidad y sus aplicaciones', d: 'Variable aleatoria, FDP, esperanza, binomial, Poisson (complemento), variables continuas y normal.', c: 'sage', go: 'u1-va' },
        { u: 'u2', n: 2, ic: '🧪', t: 'Distribuciones muestrales', d: 'Población y muestra, variabilidad muestral, Teorema del Límite Central, media y proporción muestrales.', c: 'sky', go: 'u2-mue' },
        { u: 'u3', n: 3, ic: '🎯', t: 'Inferencia estadística', d: 'Intervalos de confianza y contraste de hipótesis para la media y la proporción.', c: 'amber', go: 'u3-ic' }];
      const nEx = BANK.length, nParts = sum(BANK.map(e => e.parts.length));
      p.innerHTML = `<div class="bento">
        <section class="pn s7 rv"><h3><span class="ico">🧭</span>¿Cómo se usa esta página?</h3>
          <div class="grid2" style="gap:12px">
            <div class="pn flat sage"><b>📖 Teoría en ventanas</b><p class="sub">Toca cualquier botón con 📖 para abrir el concepto sin salir de la página.</p></div>
            <div class="pn flat sky"><b>🧪 Laboratorios</b><p class="sub">Mueve $n$, $p$, $\\mu$, $\\sigma$ o los datos y mira cómo cambian tablas, gráficas y probabilidades.</p></div>
            <div class="pn flat amber"><b>🙈 Problemas ocultos</b><p class="sub">Primero ves sólo el enunciado. Cada inciso tiene su botón <i>Ver paso a paso</i>.</p></div><div class="pn flat"><b>🔢 Botón a/b</b><p class="sub">Cambia fracciones por decimales (2 cifras) y viceversa. Solo cambian las fracciones numéricas; las que tienen variables quedan como fracción.</p></div></div>
          <div class="row" style="margin-top:14px"><button class="btn go" data-act="nav" data-id="u1-va">▶ Empezar por el principio</button></div></section>
        <section class="pn dark s5 rv" style="text-align:center"><div id="cover-chart"></div><div class="grid3" style="gap:8px;margin-top:6px"><div><div class="big" data-cnt="${PAGES.length - 1}">0</div><small>páginas</small></div><div><div class="big" data-cnt="${nEx}">0</div><small>problemas</small></div><div><div class="big" data-cnt="${nParts}">0</div><small>incisos con solución</small></div></div></section>
        ${units.map(u => `<article class="pn unitcard s4 rv ${u.c}" data-u="${u.u}" data-act="nav" data-id="${u.go}"><span class="big">${u.n}</span><h3><span class="ico">${u.ic}</span>Unidad ${u.n}</h3><p><b>${u.t}</b></p><p class="sub">${u.d}</p><div class="mini-prog"><i></i></div><small class="cnt sub"></small></article>`).join('')}
        <section class="pn s8 rv"><h3><span class="ico">🗺️</span>Mapa de páginas</h3><div class="grid3" style="gap:10px">${PAGES.filter(x => x.id !== 'inicio').map(x => `<button class="btn" style="justify-content:flex-start" data-act="nav" data-id="${x.id}"><span>${x.ic}</span>${x.t}</button>`).join('')}</div></section>
        <section class="pn s12 rv"><h3><span class="ico">🆕</span>Qué cambió en esta versión (v2)</h3>
<p class="sub">Refactorización sobre el cuaderno original, con el Paquete Didáctico Ampliado (CCH 2024) como referencia.</p>
<ul>
<li><b>Regla empírica:</b> el valor “exacto” daba 0.00 % con μ = 100 y σ = 15; ahora da 68.27 %.</li>
<li><b>Campana de Características:</b> al apagar la comparación con N(50, 10) el rango ya no se aplasta; la campana se ve completa aunque μ o σ sean pequeñas.</li>
<li><b>Binomial 21d:</b> el inciso ahora dice n = 800 desde el primer paso (antes decía n = 9 y luego usaba N = 800). El resultado se mantiene: μ = 520 personas.</li>
<li><b>Tablas de llenado:</b> la tolerancia ya no se anulaba por un factor ×0.</li>
<li><b>Carga:</b> la página ya no se dibuja dos veces al abrir.</li>
<li><b>Botón a/b (fracción ⇄ decimal):</b> ahora también aparece en Variables continuas y Normal. Solo cambian las fracciones numéricas; las que tienen variables quedan como fracción.</li>
<li><b>9 pestañas nuevas “🔎 Profundización”</b> (una por tema, del Paquete Ampliado) y <b>📊 Apéndice</b> con tablas A1–A8 generadas automáticamente.</li>
<li><b>Mapa visual y errores comunes</b> en esta página, y <b>código de colores</b> con su nota de reconciliación.</li>
<li><b>Accesibilidad:</b> etiquetas para sliders, puntos de navegación y diagramas de Venn; aviso si KaTeX no carga y mensaje si JavaScript está desactivado.</li>
</ul></section>
<section class="pn s12 rv"><h3><span class="ico">🎨</span>Código de colores e iconos</h3>
<p class="sub">El mismo código del Paquete Didáctico. <b>⚠️ Reconciliación con este cuaderno:</b> aquí los <b>resultados finales ya se muestran en rojo</b> (estándar Aula Digital), así que el rojo tiene dos usos y no hay que confundirlos: el <b>rojo de la leyenda</b> es la <b>varianza</b> (siempre va con el símbolo $\\sigma^2$ o $Var(X)$); el <b>rojo de un resultado</b> es “este es el número final” (siempre va en recuadro, con ✓ o con la palabra Resultado). La varianza nunca aparece sola en rojo sin su símbolo. Además, <b>nunca es solo color</b>: cada color lleva su nombre o su símbolo escrito.</p>
<div class="grid2" style="gap:8px">
<div><span class="dotc" style="background:#1B4AA6"></span><b>Azul — media / esperanza</b> $\\mu$, $\\bar x$, $E[X]$: el centro, eje de simetría.</div>
<div><span class="dotc" style="background:#D64545"></span><b>Rojo — varianza</b> $\\sigma^2$, $Var(X)$: dispersión al cuadrado.</div>
<div><span class="dotc" style="background:#7C5CF0"></span><b>Morado — desviación estándar</b> $\\sigma$: vector flecha ↔ desde la media.</div>
<div><span class="dotc" style="background:#1F9D55"></span><b>Verde — probabilidad y resultado</b> $P(A)$, $p$: área o proporción favorable.</div>
<div><span class="dotc" style="background:#0c8599"></span><b>Turquesa — mediana / cuartiles y margen de error</b> $Me$, $Q_1$, $Q_3$ y $E$: posición, y el margen de error $E=z\\cdot se$ del intervalo de confianza.</div>
<div><span class="dotc" style="background:#C2185B"></span><b>Rosa — moda</b> $Mo$: el valor más frecuente.</div>
<div><span class="dotc" style="background:#f08c00"></span><b>Naranja — correlación / regresión</b> $r$, $\\hat y$ (Estadística 1).</div>
<div><span class="dotc" style="background:#f2c14e"></span><b>Amarillo — fórmula</b>: primero sola en recuadro, luego sustituida, luego resuelta paso a paso.</div>
<div><span class="dotc" style="background:#0F766E"></span><b>Teal — proporción muestral y errores</b> $\\hat p$, $\\alpha$, $\\beta$: $\\hat p$ es la proporción de la muestra; $\\alpha$ y $\\beta$ son las probabilidades de error tipo I y II.</div>
<div><span class="dotc" style="background:#7C5CF0"></span><b>Morado — error estándar</b> $s$, $\\sigma_{\\bar x}$, $\\sigma_{\\hat p}$: la desviación de un estimador; $s$ es la desviación estándar muestral.</div>
<div><span class="dotc" style="background:#1B4AA6"></span><b>Azul — parámetro de Poisson</b> $\\lambda$: el promedio de ocurrencias en Poisson (también es media y esperanza).</div>
<div><span class="dotc" style="background:#8A6D00"></span><b>Dorado — población y frecuencias</b> $N$, $f_i$: $N$ es el tamaño de la población; $f_i$ es la frecuencia del valor $x_i$.</div>
</div>
<p class="sub">📘 definición · 🧠 concepto · ✏️ ejemplo · ⚠️ error común · 📐 fórmula → sustitución → solución.</p></section>
<section class="pn s12 rv"><h3><span class="ico">🗺️</span>Mapa visual: si ves esto… piensa esto</h3>
<div class="tw"><table class="tb"><thead><tr><th>Si ves esto…</th><th>…piensa esto</th></tr></thead><tbody>
<tr><td>Tabla de valores sueltos $x$ con $P(X=x)$</td><td><b>FDP discreta</b>: verifica $\\sum P(x)=1$ y usa $F(x)=P(X\\le x)$.</td></tr>
<tr><td>$n$ fijo, $p$ constante, “¿cuántos éxitos?”</td><td><b>Binomial</b> $P(X=k)=\\binom nk p^k q^{n-k}$; no olvides $q=1-p$.</td></tr>
<tr><td>Curva y un intervalo $[a,b]$</td><td><b>Continua = área</b> bajo la densidad; $P(X=x)=0$ en un punto.</td></tr>
<tr><td>Campana con $\\mu$ y $\\sigma$</td><td><b>Normal</b>: estandariza $Z=\\frac{X-\\mu}{\\sigma}$ y lee $\\Phi(z)$.</td></tr>
<tr><td>$P(\\bar x\\dots)$ o $P(\\hat p\\dots)$</td><td><b>Distribución muestral</b>: usa el error estándar $\\sigma/\\sqrt n$, no $\\sigma$.</td></tr>
<tr><td>“Estima $\\mu$ o $p$” / “¿hay evidencia contra $H_0$?”</td><td><b>Inferencia</b>: IC = estimador $\\pm$ margen; contraste = $z$ y valor $p$ contra $\\alpha$.</td></tr>
</tbody></table></div></section>
<section class="pn s12 rv"><h3><span class="ico">⚠️</span>Errores comunes</h3>
<ul>
<li><b>Confundir $P(X=x)$ con $F(x)$:</b> $F(x)=P(X\\le x)$ acumula; $P(X=x)$ es solo el salto $F(x)-F(x^-)$.</li>
<li><b>Usar $\\sigma$ en vez de $\\sigma/\\sqrt n$</b> para probabilidades de $\\bar x$ o $\\hat p$: es el error más frecuente de la Unidad 2.</li>
<li><b>Decir “95 % de probabilidad” del intervalo ya calculado:</b> el 95 % es del procedimiento, no de ese intervalo concreto.</li>
<li><b>Olvidar $q=1-p$</b> en la binomial, o aplicar la binomial cuando $p$ cambia entre ensayos.</li>
<li><b>Leer la altura de la densidad como probabilidad:</b> en continuas $P(X=2)=0$; la probabilidad es el área.</li>
<li><b>Decir “se acepta $H_0$”:</b> en inferencia se <b>rechaza</b> o <b>no se rechaza</b>; no rechazar no demuestra que $H_0$ sea verdadera.</li>
</ul></section>
<section class="pn s4 rv"><h3><span class="ico">🧰</span>Consulta rápida</h3><div class="stack" style="gap:10px"><button class="btn" data-act="plan">📄 Plan de estudios</button><a class="btn" href="PDF/est2_ejercicios.pdf" download target="_blank" rel="noopener">⬇ Ejercicios (PDF)</a><button class="btn" data-act="formulas">🧮 Formulario</button><button class="btn" data-act="tablaz">📊 Tabla z</button><button class="btn" data-act="apendice">📊 Apéndice · Tablas</button><button class="btn" data-act="tablas-word">📊 Tablas exactas (Word)</button><p class="sub">📎 Los PDF de Ejercicios y Formulario deben acompañar a este archivo en la carpeta <b>PDF/</b>.</p></div></section></div>`;
      // portada: campana normal sobre barras binomiales (n = 20, p = 0.5)
      const n = 20, ps = binDist(n, .5), xs = ps.map((_, i) => i);
      $('#cover-chart', p).innerHTML = svgPmf(xs, ps, { w: 420, h: 200, norm: { mu: 10, sd: Math.sqrt(5) }, xt: 'binomial n = 20, p = 0.5 y su campana normal', yt: '' }).replace(/fill="#1c7ed6"/g, 'fill="#E7B8C6"');
      $$('[data-cnt]', p).forEach(el => countUp(el, +el.dataset.cnt, 1100));
      refreshProgress();
    }
  }]
});

'use strict';
/* =====================================================================
   U1 · VARIABLE ALEATORIA
   ===================================================================== */
const EXPS = {
  d2: { n: '🎲🎲 Dos dados', om: dice2().map(a => [a[0] + '·' + a[1], a]), vars: [['Suma', a => a[0] + a[1]], ['Producto', a => a[0] * a[1]], ['Máximo', a => Math.max(...a)], ['Mínimo', a => Math.min(...a)], ['Diferencia (valor absoluto)', a => Math.abs(a[0] - a[1])]] },
  c3: { n: '🪙🪙🪙 Tres monedas', om: coinsOmega(3).map(s => [s, s]), vars: [['Número de águilas', s => (s.match(/A/g) || []).length], ['Ganancia (1 águila: +$2 · 2: +$4 · 3: +$6 · 0: −$16)', s => ({ 0: -16, 1: 2, 2: 4, 3: 6 })[(s.match(/A/g) || []).length]]] },
  tet: { n: '🔺 Tetraedro (2 lanzamientos)', om: [1, 2, 3, 4].flatMap(a => [1, 2, 3, 4].map(b => [a + '·' + b, [a, b]])), vars: [['Suma de las caras', a => a[0] + a[1]], ['Máximo', a => Math.max(...a)]] }
};
PAGES.push({
  id: 'u1-va', u: 'u1', ic: '🔢', t: 'Variable aleatoria', kick: 'Unidad 1 · Modelos de probabilidad', title: 'Poner números al azar',
  lead: 'Una variable aleatoria convierte los resultados de un experimento en números. Elige un experimento, define la variable y mira cómo nace su distribución de probabilidad.',
  chips: ['va', 'fdp'],
  tabs: [
    { id: 'con', t: '1 · Concepto y ejemplos', render(p) {
      // ítem 11: vx() ya no es tabla vertical: rejilla simétrica (filas = etapas anteriores, columnas = última etapa)
      // ítem 17: la rejilla va seguida de las dos tablas de la FDP (Tabla 1 por resultado + Tabla 2 agrupada), con los mismos resultados y valores de X (fdpGrid reutiliza la misma cell)
      const vx = (rows, cols, cell, cap) => symGrid(rows, cols, cell, { cap }) + fdpGrid(rows, cols, cell);
      const nota = txt => `<details class="nota"><summary>💡 Nota: ¿por qué importa este ejemplo?</summary><p>${txt}</p></details>`; // ítem 1b: cerrada por defecto
      p.innerHTML = `<div class="stack onecol">
        <div class="pn rv"><h3><span class="ico">📐</span>¿Qué es? ${thBtn('va', 'Teoría')}</h3>
          <p>Una <b>variable aleatoria</b> es una función $X$ cuyo <b>dominio</b> es el espacio muestral $S$ y cuyo <b>recorrido</b> es un conjunto de números reales.</p>
          <div class="eqbox">$$X:S\\longrightarrow\\mathbb R$$</div>
          <p>Se clasifican en <b>discretas</b> (valores contables) y <b>continuas</b> (cualquier valor de un intervalo).</p></div>
        <div class="pn rv"><h3><span class="ico">🔺</span>Ejemplo 1 · Tetraedro</h3>
          <p>Un tetraedro con caras numeradas del 1 al 4 se lanza dos veces. $X$ = suma de los números. Los 16 resultados $(a,b)$ dan:</p>
          <div class="tw"><table class="tb"><tbody>${[1, 2, 3, 4].map(a => `<tr>${[1, 2, 3, 4].map(b => `<td>(${a},${b}) → <b>${a + b}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>
          ${fdpGrid([1, 2, 3, 4], [1, 2, 3, 4], (a, b) => ['(' + a + ',' + b + ')', a + b])}
          <p>Recorrido: $R_X=\\{2,3,4,5,6,7,8\\}$. <span class="sub">En un mismo espacio muestral se pueden definir variables aleatorias distintas.</span></p>${nota('La suma es la variable: cada pareja (a,b) es un resultado, pero varios resultados dan el mismo valor de $X$. Hay 16 parejas y solo 7 valores posibles, de 2 a 8.')}</div>
        <div class="pn rv"><h3><span class="ico">📝</span>Ejemplo 2 · Examen de 3 preguntas</h3>
          <p>Cada pregunta bien contestada (<b>g</b>) da +5 puntos y cada mal contestada (<b>p</b>) resta 2. $X$ = puntos obtenidos.</p>${vx(['gg', 'gp', 'pg', 'pp'], ['g', 'p'], (r, c) => { const s = r + c; return ['(' + [...s].join(',') + ')', [...s].reduce((t, ch) => t + (ch === 'g' ? 5 : -2), 0)]; }, 'Filas = 2 primeras preguntas · Columnas = 3.ª pregunta')}
          <p>Recorrido: $R_X=\\{15,\\,8,\\,1,\\,-6\\}$ (8 resultados, pero sólo 4 valores distintos de $X$).</p>${nota('La variable $X$ no cuenta aciertos, cuenta puntos: g vale +5 y p vale −2. Por eso hay 8 resultados pero solo 4 valores: 15, 8, 1 y −6.')}</div>
        <div class="pn amber rv"><h3><span class="ico">🥚</span>Ejemplo 3 · Huevos</h3>
          <p>Una canasta tiene dos huevos que pueden ser rojos (r) o blancos (b). Se revisan uno tras otro. $X$ = número de huevos rojos.</p>
          ${vx(['r', 'b'], ['r', 'b'], (r, c) => ['(' + r + ',' + c + ')', (r === 'r' ? 1 : 0) + (c === 'r' ? 1 : 0)], 'Filas = 1.er huevo · Columnas = 2.º huevo')}<p>$R_X=\\{0,1,2\\}$.</p>${nota('(r,b) y (b,r) son resultados distintos, pero $X$ vale 1 en los dos: $X$ agrupa resultados.')}</div>
        <div class="pn rv"><h3><span class="ico">🏭</span>Ejercicio · Artículos defectuosos</h3>
          <p>Se escogen 3 artículos de un proceso de manufactura; cada uno puede estar funcionando (f) o defectuoso (d). $X$ = número de artículos defectuosos.</p>
          ${vx(['ff', 'fd', 'df', 'dd'], ['f', 'd'], (r, c) => { const s = r + c; return ['(' + [...s].join(',') + ')', [...s].filter(ch => ch === 'd').length]; }, 'Filas = 2 primeros artículos · Columnas = 3.er artículo')}<p>$R_X=\\{0,1,2,3\\}$: el resultado $(f,f,f)$ también cuenta y tiene 0 defectuosos.</p>${nota('El resultado (f,f,f) también cuenta: $X=0$. Hay 8 resultados y $X$ toma 0, 1, 2 o 3.')}</div>
        <div class="pn gd rv"><h3><span class="ico">🪢</span>Discreta o continua</h3>
          <p><b>VAD:</b> valores <i>contables</i> (0, 1, 2…): número de águilas, de defectuosos, de llamadas.</p>
          <p><b>VAC:</b> cualquier valor de un intervalo. Entre 1 y 2 hay infinitos valores (1.9, 1.95, 1.999…): estatura, tiempo, peso.</p>
          <div class="note">Contar → discreta · Medir → continua</div></div></div>`;
    } },
    { id: 'lab', t: '2 · Laboratorio: de resultados a números', render(p) {
      let ek = 'd2', vi = 0;
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🧪</span>Elige el experimento y la variable ${thBtn('fdp', 'Teoría')}</h3>
        <div class="row" style="align-items:flex-end">${seg('exp', Object.entries(EXPS).map(([k, v]) => [k, v.n]), ek)}<label class="f" style="min-width:260px;flex:1">Variable aleatoria $X$<select id="xv"></select></label></div></div>
        <div class="gside" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">🧩</span>Resultados y valor de X</h3><div id="lv-o" class="omega"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📊</span>Distribución de X</h3><div id="lv-t"></div></div></div>
        <div class="pn rv" style="margin-top:18px" id="lv-g"></div>`;
      const dr = () => {
        const E = EXPS[ek], N = E.om.length, f = E.vars[vi][1], pr = E.om.map(([l, a]) => [l, f(a)]);
        const cnt = new Map(); pr.forEach(([, x]) => cnt.set(x, (cnt.get(x) || 0) + 1));
        const fd = fdpFrom(pr.map(([, x]) => [x, 1 / N]));
        const omEl = $('#lv-o', p);
        omEl.classList.add('sym');
        const splitLab = l => l.includes('·') ? l.split('·') : [l.slice(0, -1), l.slice(-1)];
        const rowLabs = [...new Set(pr.map(([l]) => splitLab(l)[0]))], colLabs = [...new Set(pr.map(([l]) => splitLab(l)[1]))];
        const byRC = {}; pr.forEach(([l, x], i) => { const [r, c] = splitLab(l); byRC[r + '|' + c] = [l, x, i]; });
        omEl.style.setProperty('--n', colLabs.length);
        omEl.innerHTML = `<div class="oh cn"></div>${colLabs.map(c => `<div class="oh">${c}</div>`).join('')}` + rowLabs.map(r => `<div class="oh">${r}</div>` + colLabs.map(c => { const v = byRC[r + '|' + c]; return `<span class="oc on" style="animation-delay:${v[2] * 8}ms" title="${v[0]}">${v[0]}<sup>→${v[1]}</sup></span>`; }).join('')).join('') + `<p class="sub" style="grid-column:1/-1">Filas = etapas anteriores · Columnas = última etapa. Cada ficha es un resultado con su valor de $X$.</p>`;
        $('#lv-t', p).innerHTML = tbl(['x', 'Casos', 'P(X = x)'], [...fd.xs.map(x => tr([fc(x, 3), cnt.get(x), `$${ftex(cnt.get(x), N)}$`])), tr(['<b>Σ</b>', `<b>${N}</b>`, '<b>1</b>'], 'sum')])
          + `<div class="row" style="margin-top:8px"><div class="kpi gd"><small>Valores de X</small><b>${fd.xs.length}</b></div><div class="kpi gd"><small>Recorrido</small><b style="font-size:1rem">${fc(fd.xs[0], 3)} … ${fc(fd.xs[fd.xs.length - 1], 3)}</b></div></div>`;
        $('#lv-g', p).innerHTML = `<h3><span class="ico">📈</span>Gráfica de la FDP</h3>${svgPmf(fd.xs, fd.ps, { vals: true, vd: 3, xt: 'x = ' + E.vars[vi][0].split('(')[0].trim().toLowerCase() })}<p class="sub">Cada barra es $P(X=x)$: la suma de las probabilidades de todos los resultados que dan ese valor. Las barras suman 1.</p>`;
        math(p);
      };
      const fill = () => { $('#xv', p).innerHTML = EXPS[ek].vars.map((v, i) => `<option value="${i}">${v[0]}</option>`).join(''); vi = 0; dr(); };
      SEGH.exp = v => { ek = v; fill(); }; $('#xv', p).onchange = e => { vi = +e.target.value; dr(); }; fill();
    } },
    { id: 'cla', t: '3 · ¿Discreta o continua?', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎯</span>Clasifica la variable</h3><div id="vq"></div></div>
        <div class="pn amber rv"><h3><span class="ico">💡</span>Pista</h3><p>Pregúntate: <b>¿cuento o mido?</b></p><ul><li>Si puedes <i>enumerar</i> los valores (0, 1, 2…) → <b>discreta</b>.</li><li>Si entre dos valores siempre puede haber otro → <b>continua</b>.</li></ul><p class="sub">Los datos continuos se redondean al registrarlos (180 cm), pero la variable en sí es continua.</p></div></div>`;
      quizWidget(p, 'vq', [
        ['Número de águilas en 5 lanzamientos', 'd', 'Se cuenta: 0, 1, …, 5.'], ['Estatura de un alumno del plantel', 'c', 'Se mide y puede tomar cualquier valor de un intervalo.'],
        ['Número de artículos defectuosos en una caja', 'd', 'Se cuenta.'], ['Tiempo que tarda un alumno en llegar al plantel', 'c', 'Tiempo: se mide.'],
        ['Número de llamadas que recibe un conmutador en una hora', 'd', 'Se cuenta.'], ['Peso de un paquete', 'c', 'Se mide.'],
        ['Número de alumnos ausentes en un grupo', 'd', 'Se cuenta.'], ['Temperatura del salón', 'c', 'Se mide.'],
        ['Suma de los puntos al lanzar dos dados', 'd', 'Valores 2, 3, …, 12.'], ['Distancia entre el plantel y tu casa', 'c', 'Se mide.']
      ], 'Discreta', 'Continua', 'd', 'c');
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · FUNCIÓN DE DISTRIBUCIÓN DE PROBABILIDAD (FDP) Y ACUMULADA
   ===================================================================== */
const nA = s => (s.match(/A|M|F/g) || []).length;
const CONS = {
  mon: { n: '🪙 3 monedas · ganancia', st: Array(3).fill([['A', .5], ['S', .5]]), x: s => ({ 0: -16, 1: 2, 2: 4, 3: 6 })[(s.match(/A/g) || []).length], tree: true,
    d: 'Se lanzan 3 monedas. Con 1 águila se ganan §2, con 2 águilas §4, con 3 águilas §6 y si no sale ninguna águila se pagan §16. $X$ = monto que se recibe.' },
  comp: { n: '🔧 3 componentes', st: Array(3).fill([['F', .7], ['D', .3]]), x: s => [...s].reduce((t, c) => t + (c === 'F' ? 10 : -4), 0),
    d: 'Se revisan 3 componentes. Cada uno funciona (F) con probabilidad 0.7 y gana §10; falla (D) con probabilidad 0.3 y pierde §4. $X$ = ganancia total.' },
  fam: { n: '👨‍👩‍👧 3 hijos', st: Array(3).fill([['M', .48], ['F', .52]]), x: s => (s.match(/M/g) || []).length,
    d: 'La probabilidad de que un hijo sea varón es 0.48 y de que sea mujer 0.52. En una familia de 3 hijos, $X$ = número de varones.' }
};
const CLS = {
  gat: { n: '🐱 Gatitos vendidos', xs: [0, 1, 2], ps: [.5, .3, .2], d: '$X$ = número de gatitos que se venden en un día.' },
  rep: { n: '📋 Tabla del repaso (con F dada)', xs: [-3, 0, 3, 6], ps: [.2, .2, .4, .2], d: 'Dada $F(x)$: 0 si $x<-3$; 0.2 si $-3\\le x<0$; 0.4 si $0\\le x<3$; 0.8 si $3\\le x<6$; 1 si $x\\ge6$. Los saltos de $F$ son las probabilidades.' }
};
PAGES.push({
  id: 'u1-fdp', u: 'u1', ic: '📊', t: 'Distribución de probabilidad', kick: 'Unidad 1 · Variables aleatorias discretas', title: 'La FDP y la distribución acumulada',
  lead: 'Construye la tabla de probabilidades de una variable aleatoria, comprueba que sea válida y calcula probabilidades con la función acumulada.',
  chips: ['fdp', 'acum', 'va'],
  tabs: [
    { id: 'def', t: '1 · ¿Es una FDP?', render(p) {
      const PRE = {
        a: { n: 'f(x) = (x² + 5)/50', xs: [1, 2, 3, 4, 5], ps: [1, 2, 3, 4, 5].map(x => (x * x + 5) / 50) },
        k: { n: 'Con k: k, 2k, 0.5k', xs: [1, 3, 5], ps: [1, 2, .5].map(c => c / 3.5) },
        t: { n: 'Probabilidades 0.25 y 0.50', xs: [0, 1, 2], ps: [.25, .5, .25] }
      };
      let key = 'a';
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">✅</span>Condiciones de una FDP ${thBtn('fdp', '¿Qué es la FDP?')} ${thBtn('fdp-uso', '¿Para qué sirve?')}</h3>
        <ol><li>Cada probabilidad está entre 0 y 1: $0\\le f(x)\\le1$.</li><li>La suma de todas es exactamente 1: $\\sum f(x)=1$.</li></ol>
        <div class="row">${seg('pre', Object.entries(PRE).map(([k, v]) => [k, v.n]), key)}</div><div id="fd-o" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">✍️</span>Pon a prueba tu tabla</h3><p class="sub">Escribe hasta 6 probabilidades y comprueba si forman una FDP.</p>
        <div id="fd-in" class="grid3" style="gap:8px">${Array.from({ length: 6 }, (_, i) => `<label class="f">$p_${i + 1}$<input type="number" step="any" data-pi="${i}" placeholder="—"></label>`).join('')}</div><div id="fd-r" style="margin-top:10px"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🧮</span>Encontrar el valor de $k$</h3>
        <p>Para que $\\begin{array}{c|ccc}x&1&3&5\\\\\\hline f(x)&k&2k&0.5k\\end{array}$ sea una FDP se necesita $k+2k+0.5k=1$, es decir $3.5k=1$, de donde $k=\\dfrac{1}{3.5}=\\dfrac{2}{7}$ y la tabla queda $\\dfrac27,\\dfrac47,\\dfrac17$ (suma 1).</p></div>`;
      const show = () => {
        const f = PRE[key], tot = sum(f.ps);
        $('#fd-o', p).innerHTML = tbl(['x', 'f(x)'], [...f.xs.map((x, i) => tr([x, key === 'k' ? `$${['\\frac{2}{7}', '\\frac{4}{7}', '\\frac{1}{7}'][i]}$ ≈ ${fc(f.ps[i], 4)}` : key === 'a' ? `$\\frac{${x * x + 5}}{50}$ = ${fc(f.ps[i], 3)}` : fc(f.ps[i], 3)])), tr(['<b>Σ</b>', `<b>${fc(tot, 4)}</b>`], 'sum')])
          + (Math.abs(tot - 1) < 1e-9 ? note(`La suma es 1 → <b>sí es una FDP</b>.`, 'okb') : note(`La suma es <b>${fc(tot, 4)}</b> (≠ 1) → <b>no es una FDP</b>.`, 'warn'));
        math(p);
      };
      SEGH.pre = v => { key = v; show(); };
      const chk = () => {
        const ps = $$('[data-pi]', p).map(i => parseFloat(String(i.value).replace(',', '.'))).filter(v => !Number.isNaN(v)), box = $('#fd-r', p);
        if (!ps.length) { box.innerHTML = ''; return; }
        const t = sum(ps), neg = ps.some(v => v < 0 || v > 1);
        box.innerHTML = neg ? note('Hay probabilidades fuera de [0, 1]: no es una FDP.', 'warn') : Math.abs(t - 1) < 1e-9 ? note(`Σ = ${fc(t, 6)} → <b>es una FDP</b> 🎉`, 'okb') : note(`Σ = ${fc(t, 6)} → <b>no es una FDP</b>. ${t < 1 ? 'Faltan ' + fc(1 - t, 6) : 'Sobran ' + fc(t - 1, 6)} para llegar a 1.`, 'warn');
      };
      $$('[data-pi]', p).forEach(i => i.oninput = chk); show();
    } },
    { id: 'con', t: '2 · Construir la FDP', render(p) {
      let ck = 'mon';
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🌳</span>Elige un experimento ${thBtn('fdp', '¿Qué es la FDP?')} ${thBtn('fdp-uso', '¿Para qué sirve?')}</h3><div class="row">${seg('cons', Object.entries(CONS).map(([k, v]) => [k, v.n]), ck)}</div><p id="cn-d" style="margin-top:10px"></p></div>
        <div class="gside" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">1️⃣</span>Resultados, probabilidad y X</h3><div id="cn-o"></div></div>
        <div class="stack"><div class="pn amber rv"><h3><span class="ico">2️⃣</span>Agrupar: la FDP</h3><div id="cn-t"></div></div></div></div>
        <div class="grid2" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">📈</span>Gráfica de la FDP</h3><div id="cn-g"></div></div><div class="pn rv"><h3><span class="ico">🪜</span>FDP acumulada</h3><div id="cn-a"></div></div></div>`;
      const dr = () => {
        const E = CONS[ck], out = enumSeq(E.st).map(([l, pr]) => [l, pr, E.x(l)]), f = fdpFrom(out.map(([, pr, x]) => [x, pr]));
        $('#cn-d', p).innerHTML = E.d; $('#cn-t', p).innerHTML = fdpTable(f, { mom: true });
        const byLab = {}; out.forEach(([l, pr, x]) => byLab[l] = [pr, x]);
        const lastC = E.st[E.st.length - 1].map(([a]) => a);
        const rowsC = enumSeq(E.st.slice(0, -1)).map(([l]) => l);
        $('#cn-o', p).innerHTML = symGrid(rowsC, lastC, (r, c) => { const l = r + c, [pr, x] = byLab[l]; return [l.split('').join(' '), x, `$P=${fc(pr, 4)}$`]; }, { cap: 'Filas = 2 primeras etapas · Columnas = 3.ª etapa. Probabilidad de cada resultado = producto de las ramas (los ensayos son independientes).' });
        $('#cn-g', p).innerHTML = svgPmf(f.xs, f.ps, { vals: true, vd: 3, xt: 'x' });
        $('#cn-a', p).innerHTML = svgStep(f.xs, f.F);
        $('#cn-t', p).innerHTML += `<div class="row" style="margin-top:8px"><div class="kpi gd"><small>$\\mu=E(X)$</small><b>${fc(f.mu, 4)}</b></div><div class="kpi gd"><small>σ²</small><b>${fc(f.varz, 4)}</b></div><div class="kpi gd"><small>σ</small><b>${fc(f.sd, 4)}</b></div></div>`;
        math(p);
      };
      SEGH.cons = v => { ck = v; dr(); }; dr();
    } },
    { id: 'acu', t: '3 · Acumulada F(x) y probabilidades', render(p) {
      let dk = 'gat';
      p.innerHTML = `<div class="pn rv"><h3><span class="ico">🪜</span>Función acumulada $F(x)=P(X\\le x)$ ${thBtn('acum', '¿Qué es F(x)?')} ${thBtn('acum-uso', '¿Para qué sirve?')}</h3><div class="row">${seg('acs', Object.entries(CLS).map(([k, v]) => [k, v.n]), dk)}</div><p id="ac-d" style="margin-top:10px"></p></div>
        <div class="gside" style="margin-top:18px"><div class="pn rv"><div id="ac-t"></div><div id="ac-g" style="margin-top:12px"></div><div class="row" style="margin-top:12px">${thBtn('intervalos', '🔎 ¿Qué significan los círculos? Intervalos')}</div></div>
        <div class="pn amber rv"><h3><span class="ico">🧮</span>Calculadora de probabilidades</h3>
          <div class="row"><label class="f" style="flex:1">Evento<select id="ac-op"><option value="le">P(X ≤ a)</option><option value="lt">P(X &lt; a)</option><option value="eq">P(X = a)</option><option value="ge">P(X ≥ a)</option><option value="gt">P(X &gt; a)</option><option value="ab">P(a &lt; X ≤ b)</option></select></label>${numIn('ac-a', 'a', 1)}${numIn('ac-b', 'b', 3)}</div><div id="ac-r" style="margin-top:12px"></div></div></div>`;
      const dr = () => {
        const D = CLS[dk], f = fdpFrom(D.xs.map((x, i) => [x, D.ps[i]]));
        $('#ac-d', p).innerHTML = D.d; $('#ac-t', p).innerHTML = fdpTable(f, { cum: true }); $('#ac-g', p).innerHTML = svgStep(f.xs, f.F);
        const a = nv(p, 'ac-a'), b = nv(p, 'ac-b'), op = $('#ac-op', p).value, P = fn => sum(f.xs.map((x, i) => fn(x) ? f.ps[i] : 0));
        const R = { le: [`P(X\\le ${fc(a, 3)})=F(${fc(a, 3)})`, P(x => x <= a + 1e-12)], lt: [`P(X<${fc(a, 3)})=F(${fc(a, 3)}^-)`, P(x => x < a - 1e-12)], eq: [`P(X=${fc(a, 3)})=F(${fc(a, 3)})-F(${fc(a, 3)}^-)`, P(x => Math.abs(x - a) < 1e-12)], ge: [`P(X\\ge ${fc(a, 3)})=1-P(X<${fc(a, 3)})`, P(x => x >= a - 1e-12)], gt: [`P(X>${fc(a, 3)})=1-F(${fc(a, 3)})`, P(x => x > a + 1e-12)], ab: [`P(${fc(a, 3)}<X\\le ${fc(b, 3)})=F(${fc(b, 3)})-F(${fc(a, 3)})`, P(x => x > a + 1e-12 && x <= b + 1e-12)] }[op];
        $('#ac-r', p).innerHTML = Number.isNaN(a) ? '' : `<div class="ans on" style="display:block">$${R[0]}=${fc(R[1], 4)}$</div><p class="sub">Los puntos rellenos son los valores de $F$; los huecos, el valor justo antes del salto.</p>`; math(p);
      };
      SEGH.acs = v => { dk = v; dr(); }; ['ac-op', 'ac-a', 'ac-b'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 1.1 — Construir una distribución y su tabla de cálculo</h3>
          <p><b>Variable aleatoria discreta:</b> toma valores aislados que se pueden contar (0, 1, 2, …). Su <b>distribución de probabilidad</b> es la tabla, gráfica o fórmula que da $P(X=x)$ para cada valor. La <b>esperanza</b> $E[X]=\\mu$ es el promedio a largo plazo si el experimento se repitiera muchísimas veces; $\\sigma$ es la distancia típica de los valores a $\\mu$.</p>
          <div class="eqbox">$E[X]=\\sum x\\cdot P(x)$ · $Var(X)=\\sum x^2\\cdot P(x)-(E[X])^2$ · $\\sigma=\\sqrt{Var(X)}$</div>
          <p class="sub">La tabla de cálculo siempre lleva las columnas $x$, $P(x)$, $x\\cdot P(x)$ y $x^2\\cdot P(x)$: sus sumas dan $1$, $E[X]$ y $E[X^2]$.</p></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — $X$ = águilas al lanzar 3 monedas</h3>
          <ol class="steps">
          <li><b>Paso 0 — Qué es $X$:</b> $X$ = número de águilas al lanzar 3 monedas. Espacio muestral: 8 resultados equiprobables, en rejilla 4×2 (filas = 2 primeras monedas · columnas = 3.ª moneda). $X$ toma $0,1,2,3$. ${symGrid(['AA', 'AS', 'SA', 'SS'], ['A', 'S'], (r, c) => { const s = r + c; return [s, (s.match(/A/g) || []).length]; })}${fdpGrid(['AA', 'AS', 'SA', 'SS'], ['A', 'S'], (r, c) => { const s = r + c; return [s.split('').join(' '), (s.match(/A/g) || []).length]; }, { only1: true })}</li>
          <li><b>Paso 1 — Construir la FDP (conteo):</b> $X=0$ sale 1 vez, $X=1$ 3 veces, $X=2$ 3 veces, $X=3$ 1 vez → $P(X=x)=\\frac{1}{8},\\frac{3}{8},\\frac{3}{8},\\frac{1}{8}$.</li>
          <li><b>Paso 2 — Tabla de cálculo:</b> columnas $x$, $P(x)$, $x\\cdot P(x)$, $x^2\\cdot P(x)$. La suma de $P(x)$ debe dar 1; la suma de $x\\cdot P(x)$ es $E[X]$; la suma de $x^2\\cdot P(x)$ es $E[X^2]$.</li>
          <li><b>Paso 3 — Esperanza:</b> $E[X]=\\sum x\\cdot P(x)=0+\\frac{3}{8}+\\frac{6}{8}+\\frac{3}{8}=\\frac{12}{8}=\\frac{3}{2}=1.50$.</li>
          <li><b>Paso 4 — $E[X^2]$:</b> $E[X^2]=0+\\frac{3}{8}+\\frac{12}{8}+\\frac{9}{8}=\\frac{24}{8}=3$.</li>
          <li><b>Paso 5 — Varianza (forma corta):</b> $Var(X)=E[X^2]-(E[X])^2=3-\\left(\\frac{3}{2}\\right)^2=3-\\frac{9}{4}=\\frac{3}{4}=0.75$.</li>
          <li><b>Paso 6 — Desviación estándar:</b> $\\sigma=\\sqrt{Var(X)}=\\frac{\\sqrt{3}}{2}\\approx 0.87$.</li>
          <li><b>Paso 7 — Interpretación y comprobación:</b> a la larga salen en promedio 1.5 águilas por intento, aunque en un solo intento nunca salga exactamente 1.5. Comprobación: $\\sum P(x)=1$ y es la binomial con $n=3$, $p=\\frac{1}{2}$: $np=\\frac{3}{2}$ y $npq=\\frac{3}{4}$ ✓.</li>
          </ol>
          <div class="tw"><table class="tb"><thead><tr><th>x</th><th>P(X = x)</th><th>x · P(x)</th><th>x² · P(x)</th></tr></thead><tbody>
          <tr><td>${xTag(0, [0, 1, 2, 3])}</td><td>$\\frac{1}{8}$</td><td>0</td><td>0</td></tr>
          <tr><td>${xTag(1, [0, 1, 2, 3])}</td><td>$\\frac{3}{8}$</td><td>$\\frac{3}{8}$</td><td>$\\frac{3}{8}$</td></tr>
          <tr><td>${xTag(2, [0, 1, 2, 3])}</td><td>$\\frac{3}{8}$</td><td>$\\frac{6}{8}$</td><td>$\\frac{12}{8}$</td></tr>
          <tr><td>${xTag(3, [0, 1, 2, 3])}</td><td>$\\frac{1}{8}$</td><td>$\\frac{3}{8}$</td><td>$\\frac{9}{8}$</td></tr>
          <tr><td><b>Σ</b></td><td><b>1</b></td><td><b>$\\frac{3}{2}$</b></td><td><b>3</b></td></tr>
          </tbody></table></div>
          <p>📐 <b>Fórmula → sustitución:</b> $E[X]=0+\\frac{3}{8}+\\frac{6}{8}+\\frac{3}{8}=\\frac{12}{8}=\\frac{3}{2}$ · $Var(X)=3-\\left(\\frac{3}{2}\\right)^2=3-\\frac{9}{4}=\\frac{3}{4}$.</p>
          <div class="ans on" style="display:block">✅ $E[X]=\\frac{3}{2}=1.50$ águilas · $Var(X)=\\frac{3}{4}=0.75$ · $\\sigma=\\frac{\\sqrt{3}}{2}\\approx 0.87$</div></div>
        <div class="pn rv"><h3><span class="ico">🎲</span>Ejemplo del programa — el máximo de dos dados</h3>
          <ol class="steps">
          <li><b>Paso 0 — Qué es $X$:</b> $X$ = el mayor de los dos dados. Cuadrícula de 36 resultados equiprobables; $X$ toma $1,2,3,4,5,6$.</li>
          <li><b>Paso 1 — Construir la FDP (conteo):</b> $X=x$ ocurre en $2x-1$ casillas (la fila y la columna del valor $x$, sin contar dos veces la casilla $(x,x)$) → $P(X=x)=\\frac{2x-1}{36}$: $\\frac{1}{36},\\frac{3}{36},\\frac{5}{36},\\frac{7}{36},\\frac{9}{36},\\frac{11}{36}$.</li>
          <li><b>Paso 2 — Tabla de cálculo:</b> columnas $x$, $P(x)$, $x\\cdot P(x)$, $x^2\\cdot P(x)$; sus sumas dan $1$, $E[X]$ y $E[X^2]$.</li>
          </ol>
          ${fdpGrid([1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6], (a, b) => ['(' + a + ', ' + b + ')', Math.max(a, b)], { only1: true })}
          <div class="tw"><table class="tb"><thead><tr><th>x</th><th>P(X = x)</th><th>x · P(x)</th><th>x² · P(x)</th></tr></thead><tbody>
          <tr><td>${xTag(1, [1, 2, 3, 4, 5, 6])}</td><td>$\\frac{1}{36}$</td><td>$\\frac{1}{36}$</td><td>$\\frac{1}{36}$</td></tr>
          <tr><td>${xTag(2, [1, 2, 3, 4, 5, 6])}</td><td>$\\frac{3}{36}$</td><td>$\\frac{6}{36}$</td><td>$\\frac{12}{36}$</td></tr>
          <tr><td>${xTag(3, [1, 2, 3, 4, 5, 6])}</td><td>$\\frac{5}{36}$</td><td>$\\frac{15}{36}$</td><td>$\\frac{45}{36}$</td></tr>
          <tr><td>${xTag(4, [1, 2, 3, 4, 5, 6])}</td><td>$\\frac{7}{36}$</td><td>$\\frac{28}{36}$</td><td>$\\frac{112}{36}$</td></tr>
          <tr><td>${xTag(5, [1, 2, 3, 4, 5, 6])}</td><td>$\\frac{9}{36}$</td><td>$\\frac{45}{36}$</td><td>$\\frac{225}{36}$</td></tr>
          <tr><td>${xTag(6, [1, 2, 3, 4, 5, 6])}</td><td>$\\frac{11}{36}$</td><td>$\\frac{66}{36}$</td><td>$\\frac{396}{36}$</td></tr>
          <tr><td><b>Σ</b></td><td><b>1</b></td><td><b>$\\frac{161}{36}$</b></td><td><b>$\\frac{791}{36}$</b></td></tr>
          </tbody></table></div>
          <ol class="steps" start="4">
          <li><b>Paso 3 — Esperanza:</b> $E[X]=\\frac{1+6+15+28+45+66}{36}=\\frac{161}{36}\\approx 4.47$ (cada sumando: $1\\cdot 1$, $2\\cdot 3$, $3\\cdot 5$, $4\\cdot 7$, $5\\cdot 9$, $6\\cdot 11$).</li>
          <li><b>Paso 4 — $E[X^2]$:</b> $E[X^2]=\\frac{1+12+45+112+225+396}{36}=\\frac{791}{36}\\approx 21.97$ (cada sumando: $1^2\\cdot 1$, $2^2\\cdot 3$, $3^2\\cdot 5$, $4^2\\cdot 7$, $5^2\\cdot 9$, $6^2\\cdot 11$).</li>
          <li><b>Paso 5 — Varianza (forma corta):</b> $Var(X)=E[X^2]-(E[X])^2=\\frac{791}{36}-\\left(\\frac{161}{36}\\right)^2=\\frac{2555}{1296}\\approx 1.97$.</li>
          <li><b>Paso 6 — Desviación estándar:</b> $\\sigma=\\sqrt{Var(X)}\\approx 1.40$.</li>
          <li><b>Paso 7 — Interpretación y comprobación:</b> en el programa, 600 lanzamientos dieron un promedio de 4.455 ≈ 4.46, muy cerca del 4.47 teórico: al repetir mucho, el promedio observado se acerca a $E[X]$ (aproximación frecuencial).</li>
          </ol>
          <p>📐 <b>Fórmula → sustitución:</b> $E[X]=\\frac{1+6+15+28+45+66}{36}=\\frac{161}{36}$ · $Var(X)=\\frac{791}{36}-\\left(\\frac{161}{36}\\right)^2=\\frac{2555}{1296}$.</p>
          <div class="ans on" style="display:block">✅ $E[X]=\\frac{161}{36}\\approx 4.47$ · $Var(X)\\approx 1.97$ · $\\sigma\\approx 1.40$</div></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · ESPERANZA, VARIANZA Y DESVIACIÓN ESTÁNDAR · JUEGOS
   ===================================================================== */
PAGES.push({
  id: 'u1-esp', u: 'u1', ic: '⚖️', t: 'Esperanza y desviación', kick: 'Unidad 1 · Parámetros de la FDP', title: 'Promedio a largo plazo y dispersión',
  lead: 'Calcula μ, σ² y σ de una variable aleatoria discreta, comprueba con simulaciones que la esperanza es el promedio a largo plazo y úsala para decidir si un juego conviene.',
  chips: ['esperanza', 'varianza'],
  tabs: [
    { id: 'par', t: '1 · μ, σ² y σ de una FDP', render(p) {
      const ini = [[-16, '0.125'], [2, '0.375'], [4, '0.375'], [6, '0.125'], ['', ''], ['', ''], ['', ''], ['', '']];
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧮</span>Calculadora de una FDP ${thBtn('esperanza', 'Esperanza')} ${thBtn('varianza', 'Varianza')}</h3>
        <p class="sub">Escribe los valores $x$ y sus probabilidades (puedes usar fracciones como 3/8). Se precarga el ejemplo de las 3 monedas.</p>
        <div class="tw"><table class="tb"><thead><tr><th>x</th><th>P(x)</th></tr></thead><tbody>${ini.map((r, i) => `<tr><td><input class="cell" data-x="${i}" value="${r[0]}" inputmode="decimal" placeholder="x"></td><td><input class="cell" data-p="${i}" value="${r[1]}" inputmode="decimal" placeholder="p"></td></tr>`).join('')}</tbody></table></div></div>
        <div class="pn amber rv"><h3><span class="ico">📋</span>Resultado</h3><div id="ep-r"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🔁</span>Con frecuencias: ¿cuándo aparece $N$?</h3>
          <p>Si trabajas con datos y frecuencias: $\\mu=\\dfrac{\\sum x_if_i}{N}$ y $\\sigma^2=\\dfrac{\\sum f_i(x_i-\\mu)^2}{N}$. Si conviertes cada frecuencia en probabilidad ($P(x_i)=f_i/N$), el $÷N$ ya está incluido y se usa $\\mu=\\sum x_iP(x_i)$ y $\\sigma^2=\\sum (x_i-\\mu)^2P(x_i)$.</p></div>`;
      const parse = s => { s = String(s).trim().replace(',', '.'); if (!s) return NaN; const m = s.match(/^(-?[\d.]+)\s*\/\s*([\d.]+)$/); return m ? +m[1] / +m[2] : parseFloat(s); };
      const dr = () => {
        const rows = $$('[data-x]', p).map(i => [parse(i.value), parse($(`[data-p="${i.dataset.x}"]`, p).value)]).filter(r => !Number.isNaN(r[0]) && !Number.isNaN(r[1]));
        const box = $('#ep-r', p); if (!rows.length) { box.innerHTML = '<p class="sub">Escribe algunos datos.</p>'; return; }
        const f = fdpFrom(rows), ok = Math.abs(f.tot - 1) < 1e-9;
        box.innerHTML = (ok ? note('Σ P(x) = 1 ✓', 'okb') : note(`Σ P(x) = ${fc(f.tot, 5)} ≠ 1: no es una FDP, revisa las probabilidades.`, 'warn')) + (ok ? `
          ${tbl(['x', 'P(x)', 'x·P(x)', '(x−μ)²·P(x)'], [...f.xs.map((x, i) => tr([fc(x, 4), fc(f.ps[i], 4), fc(x * f.ps[i], 4), fc((x - f.mu) ** 2 * f.ps[i], 4)])), tr(['<b>Σ</b>', '<b>1</b>', `<b>${fc(f.mu, 4)}</b>`, `<b>${fc(f.varz, 4)}</b>`], 'sum')])}
          <div class="eqbox">$\\mu=${fc(f.mu, 4)}$ · $E(X^2)=${fc(f.ex2, 4)}$ · $\\sigma^2=E(X^2)-\\mu^2=${fc(f.ex2, 4)}-${fc(f.mu * f.mu, 4)}=${fc(f.varz, 4)}$ · $\\sigma=${fc(f.sd, 4)}$</div>
          <div id="ep-g" style="margin-top:12px">${pmfWithMu(f.xs, f.ps, f.mu, { vals: true, vd: 3, xt: 'x', yt: 'P(X = x)' })}</div>
          <p class="sub">La línea roja es $\\mu$: el punto de equilibrio (balancín) de la distribución. Al cambiar un $x$ o una $p$, la línea se mueve: los valores con más probabilidad «tiran» más de $\\mu$ hacia ellos.</p>` : '');
        math(box);
      };
      $$('input.cell', p).forEach(i => i.oninput = dr); dr();
    } },
    { id: 'sim', t: '2 · Esperanza = promedio a largo plazo', render(p) {
      const f = fdpFrom(dice2().map(a => [Math.max(...a), 1 / 36])), N0 = 600, carta = [19, 49, 90, 103, 160, 179];
      let cnt = new Array(6).fill(0), n = 0;
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎲</span>Máximo de dos dados · simulación</h3>
        <p>$X$ = el mayor de los números al lanzar dos dados. ¿Cuál es el promedio de los valores que toma $X$? Lanza muchas veces y compáralo con la esperanza.</p>
        <div class="row"><button class="btn go" data-act="mx-go" data-n="1">Lanzar ×1</button><button class="btn" data-act="mx-go" data-n="10">×10</button><button class="btn" data-act="mx-go" data-n="100">×100</button><button class="btn" data-act="mx-go" data-n="1000">×1000</button><button class="btn" data-act="mx-go" data-n="0">↺ Reiniciar</button></div>
        <div id="mx-g" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📈</span>Comparación</h3><div id="mx-r"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">📒</span>El ejemplo de la carta (600 lanzamientos)</h3>
          <p>En 600 lanzamientos de 2 dados, el máximo fue 1 en 19 ocasiones, 2 en 49, 3 en 90, 4 en 103, 5 en 160 y 6 en 179:</p>
          ${tbl(['x', ...f.xs], [tr(['Frecuencia', ...carta]), tr(['Frec. relativa', ...carta.map(c => fc(c / N0, 4))]), tr(['P(X = x) teórica', ...f.ps.map((_, i) => `$\\frac{${2 * i + 1}}{36}$`)])])}
          <p>Promedio de los resultados: $\\dfrac{1(19)+2(49)+3(90)+4(103)+5(160)+6(179)}{600}=${fc(sum(carta.map((c, i) => c * (i + 1))) / N0, 4)}$</p>
          <p>Esperanza: $E(X)=1\\left(\\tfrac1{36}\\right)+2\\left(\\tfrac3{36}\\right)+3\\left(\\tfrac5{36}\\right)+4\\left(\\tfrac7{36}\\right)+5\\left(\\tfrac9{36}\\right)+6\\left(\\tfrac{11}{36}\\right)=\\dfrac{161}{36}=${fc(161 / 36, 4)}$</p>
          <div class="note">Las frecuencias relativas aproximan a las probabilidades; por eso el promedio simulado (4.455) se parece a $E(X)=4.472$. En la carta el valor se redondea a 4.47.</div></div>`;
      const dr = () => {
        const fr = cnt.map(c => n ? c / n : 0), avg = n ? sum(cnt.map((c, i) => c * (i + 1))) / n : 0;
        $('#mx-g', p).innerHTML = svgPmf([1, 2, 3, 4, 5, 6], fr, { vals: n > 0, vd: 3, yt: 'frecuencia relativa', xt: 'máximo', w: 520, h: 250 }).replace('</svg>', f.xs.map((x, i) => { const hh = 250; return ''; }).join('') + '</svg>');
        $('#mx-r', p).innerHTML = `<div class="row"><div class="kpi gd"><small>Lanzamientos</small><b>${n}</b></div><div class="kpi gd"><small>Promedio simulado</small><b>${n ? fc(avg, 4) : '—'}</b></div><div class="kpi"><small>E(X) teórica</small><b>${fc(f.mu, 4)}</b></div></div>
          ${n ? `<p class="sub">Diferencia: ${fc(Math.abs(avg - f.mu), 4)}. Con más lanzamientos la diferencia tiende a hacerse pequeña.</p>` : '<p class="sub">Pulsa «Lanzar».</p>'}
          ${tbl(['x', 'Frec. relativa', 'P(X = x)'], f.xs.map((x, i) => tr([x, n ? fc(cnt[i] / n, 3) : '—', fc(f.ps[i], 3)])))}`;
      };
      ACT['mx-go'] = el => { const k = +el.dataset.n; if (!k) { cnt = new Array(6).fill(0); n = 0; } for (let i = 0; i < k; i++) { const m = Math.max(1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)); cnt[m - 1]++; n++; } dr(); };
      dr();
    } },
    { id: 'jue', t: '3 · Juegos y decisiones', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎲</span>«Juan con suerte» ${thBtn('esperanza', 'Esperanza')}</h3>
          <p>Se tiran 3 dados y apuestas a un número (por ejemplo el 5). Si sale en <b>un</b> dado ganas §1,000; en <b>dos</b>, §2,000; en <b>tres</b>, §3,000; si no sale <b>ninguna vez</b>, pierdes §1,000. ¿Conviene apostar?</p>
          <div class="grid2"><label class="f">Premio por cada acierto (§)<input id="jg-w" type="number" value="1000" min="0"></label><label class="f">Pérdida si no sale (§)<input id="jg-l" type="number" value="1000" min="0"></label></div><div id="jg-t" style="margin-top:10px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧭</span>Regla de decisión</h3><ul><li>$E>0$ → <b>conviene</b>.</li><li>$E<0$ → <b>no conviene</b>.</li><li>$E=0$ → <b>juego justo</b>.</li></ul><div id="jg-v"></div>
          <div class="row" style="margin-top:8px"><button class="btn go" data-act="jg-play" data-n="1000">Jugar 1,000 veces</button></div><div id="jg-s" class="sub" style="margin-top:8px"></div></div></div>
        <div class="gside" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">⚖️</span>¿Cuánto pagar para que sea justo?</h3>
          <p>Una caja tiene 3 pelotas azules, 2 blancas y 5 rojas. Si sacas azul recibes §60, si es blanca §80 y si es roja nada. El juego es justo cuando lo que pagas es igual a la esperanza.</p>
          <label class="f"><span>Precio por jugar: §<b id="pl-pv">34</b></span><input id="pl-p" type="range" min="0" max="80" step="1" value="34"></label><div id="pl-r" style="margin-top:8px"></div></div>
        <div class="pn rv"><h3><span class="ico">🎟️</span>Una rifa</h3><p>100 boletos de §30; premios: uno de §1,000, cinco de §200 y diez de §50. Para una persona que compra <b>un</b> boleto:</p><div id="rf-t"></div></div></div>`;
      const calc = () => {
        const w = nv(p, 'jg-w') || 0, l = nv(p, 'jg-l') || 0, pr = [125, 75, 15, 1].map(c => c / 216), g = [-l, w, 2 * w, 3 * w], E = sum(g.map((v, i) => v * pr[i]));
        $('#jg-t', p).innerHTML = tbl(['g(x)', 'P(x)', 'g(x)·P(x)'], [...g.map((v, i) => tr([`§${fc(v, 0)}`, `$\\frac{${[125, 75, 15, 1][i]}}{216}$`, fc(v * pr[i], 2)])), tr(['<b>E</b>', '<b>1</b>', `<b>${fc(E, 2)}</b>`], 'sum')]);
        $('#jg-v', p).innerHTML = note(E > 1e-9 ? `E = §${fc(E, 2)} → <b>sí conviene</b>.` : E < -1e-9 ? `E = −§${fc(-E, 2)} → <b>no conviene</b>: en promedio se pierden §${fc(-E, 2)} por juego.` : 'E = 0 → <b>juego justo</b>.', E > 1e-9 ? 'okb' : 'warn');
        ACT['jg-play'] = el => { let t = 0; const N = +el.dataset.n; for (let i = 0; i < N; i++) { let k = 0; for (let d = 0; d < 3; d++) if (Math.random() < 1 / 6) k++; t += k ? k * w : -l; } $('#jg-s', p).innerHTML = `Después de ${N} juegos: promedio por juego = <b>§${fc(t / N, 2)}</b> (teórico §${fc(E, 2)}).`; };
        math(p);
      };
      ['jg-w', 'jg-l'].forEach(id => $('#' + id, p).oninput = calc); calc();
      const pl = () => { const pr = +$('#pl-p', p).value, E = (3 * 60 + 2 * 80) / 10; $('#pl-pv', p).textContent = pr;
        $('#pl-r', p).innerHTML = `<div class="eqbox">$E=60\\left(\\tfrac{3}{10}\\right)+80\\left(\\tfrac{2}{10}\\right)+0\\left(\\tfrac{5}{10}\\right)=${fc(E, 2)}$ · ganancia neta esperada $=${fc(E, 2)}-${pr}=${fc(E - pr, 2)}$</div>` + note(Math.abs(E - pr) < 1e-9 ? 'Pagando §34 el juego es <b>justo</b>.' : pr < E ? `Pagando menos de §34 le <b>conviene</b> al jugador (E neta = §${fc(E - pr, 2)}).` : `Pagando más de §34 <b>no conviene</b> (E neta = −§${fc(pr - E, 2)}).`, pr <= E ? 'okb' : 'warn'); math($('#pl-r', p)); };
      $('#pl-p', p).oninput = pl; pl();
      const f = fdpFrom([[0, 84 / 100], [50, 10 / 100], [200, 5 / 100], [1000, 1 / 100]]);
      $('#rf-t', p).innerHTML = tbl(['Premio g(x)', 'P(x)', 'g(x)·P(x)'], [...f.xs.map((x, i) => tr([`§${x}`, `$\\frac{${[84, 10, 5, 1][i]}}{100}$`, fc(x * f.ps[i], 2)])), tr(['<b>E (bruta)</b>', '<b>1</b>', `<b>${fc(f.mu, 2)}</b>`], 'sum')]) + `<p>Ganancia neta esperada $=${fc(f.mu, 2)}-30=\\mathbf{${fc(f.mu - 30, 2)}}$ por boleto (con 5 boletos: −§25; con los 100: −§500).</p>`; math($('#rf-t', p));
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 1.1 — Esperanza de una ganancia y aproximación frecuencial</h3>
          <p>Con una ganancia $g(x)$ (lo que ganas o pierdes en cada resultado), la esperanza es $E=\\sum g(x)\\cdot P(x)$. <b>Juego justo:</b> $E=0$ (a la larga no ganas ni pierdes). La esperanza es el <b>promedio a largo plazo</b>: si repites el juego muchísimas veces, el promedio de tus ganancias se acerca a $E$; en una sola jugada puede pasar cualquier cosa.</p>
          <div class="eqbox">$E[G]=\\sum g\\cdot P(g)$ · juego justo si $E[G]=0$</div>
          <p class="sub">⚠️ Error común: creer que $E[X]$ debe ser un valor que $X$ puede tomar. Con 3 monedas, $E[X]=1.5$ águilas… y 1.5 águilas no salen nunca en un intento.</p></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — ¿Es justo el juego?</h3>
          <p>Pagas §10 por lanzar dos dados. Si la suma es 7 recibes §50 (tu ganancia neta es §40); si no, pierdes los §10.</p>
          <p>📐 <b>Fórmula → sustitución:</b> $P(\\text{suma }7)=\\frac{6}{36}=\\frac{1}{6}$ · $E[G]=40\\cdot\\frac{1}{6}+(-10)\\cdot\\frac{5}{6}=\\frac{40}{6}-\\frac{50}{6}=-\\frac{10}{6}=-\\frac{5}{3}$.</p>
          <div class="ans on" style="display:block">✅ $E[G]=-\\frac{5}{3}\\approx -1.67$ pesos por juego: el juego <b>NO</b> es justo; a la larga pierdes §1.67 por partida.</div>
          <p>✓ Comprobación: para que fuera justo haría falta un premio neto de 50 pesos: $50\\cdot\\frac{1}{6}-10\\cdot\\frac{5}{6}=\\frac{50}{6}-\\frac{50}{6}=0$ ✓.</p>
          <p>💬 <b>Neto vs bruto:</b> el premio <b>neto</b> justo es 50 pesos (lo que ganas <i>además</i> de la entrada); el premio <b>bruto</b> justo es 60 pesos (50 netos + 10 de entrada), porque al ganar recuperas lo que pagaste para entrar.</p>
          <h4>🎲 Cuadrícula de las 36 parejas</h4>
          <div class="dgrid">${[1, 2, 3, 4, 5, 6].map(d1 => [1, 2, 3, 4, 5, 6].map(d2 => `<span class="dc${d1 + d2 === 7 ? ' hit' : ''}">${d1},${d2}</span>`).join('')).join('')}</div>
          <p class="sub">Las 6 casillas de suma 7 (naranja): (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). Las otras 30 están atenuadas: $P(\\text{suma }7)=\\frac{6}{36}=\\frac{1}{6}$.</p>
          <h4>📊 Barras de la ganancia, con $E[G]$</h4>
          <div style="margin-top:8px">${pmfWithMu([-10, 40], [5 / 6, 1 / 6], -5 / 3, { vals: true, vd: 3, xt: 'G', yt: 'P(G = g)', label: 'E[G] = -1.67' })}</div>
          <p class="sub">La barra de $G=40$ (ganar) mide $\\frac{1}{6}$ y la de $G=-10$ (perder) mide $\\frac{5}{6}$: la línea roja en $E[G]=-\\frac{5}{3}\\approx -1.67$ queda cerca de −10 porque perder es mucho más probable.</p>
          <h4>🎰 Simulación frecuencial</h4>
          <div class="row"><button class="btn sm" data-act="jg-sim" data-n="10">Jugar ×10</button><button class="btn sm" data-act="jg-sim" data-n="100">Jugar ×100</button><button class="btn sm" data-act="jg-reset">Reiniciar</button></div>
          <div id="jg-sim-r" class="sub" style="margin-top:8px">Aún no hay juegos simulados. La teoría dice $E[G]=-\\frac{5}{3}\\approx -1.67$.</div>
          <p>💬 Aclaración: la variable ganancia $G$ toma 40 con probabilidad $\\frac{1}{6}$ y $-10$ con probabilidad $\\frac{5}{6}$. La esperanza negativa significa que por juego se pierden en promedio $1.67$ pesos: el juego no conviene.</p></div>
        <div class="pn rv"><h3><span class="ico">🧮</span>La tabla de cálculo, siempre igual</h3>
          <p>Para cualquier FDP discreta arma las columnas $x$, $P(x)$, $x\\cdot P(x)$ y $x^2\\cdot P(x)$. Sus sumas son, en orden: $1$, $E[X]$ y $E[X^2]$. Luego $Var(X)=E[X^2]-(E[X])^2$ y $\\sigma=\\sqrt{Var(X)}$. Es el mismo procedimiento del ejemplo de las 3 monedas (pestaña de FDP) y del máximo de dos dados.</p>
          <h4>La tabla del juego</h4>
          <div class="tw"><table class="tb"><thead><tr><th>G (ganancia neta)</th><th>P(G)</th><th>G · P(G)</th></tr></thead><tbody>
          <tr><td>40</td><td>$\\frac{1}{6}$</td><td>$\\frac{40}{6}$</td></tr>
          <tr><td>-10</td><td>$\\frac{5}{6}$</td><td>$-\\frac{50}{6}$</td></tr>
          <tr><td><b>Σ</b></td><td><b>1</b></td><td><b>$-\\frac{5}{3}$</b></td></tr>
          </tbody></table></div>
          <p class="sub">Ganar: $40$ con probabilidad $\\frac{1}{6}$; perder: $-10$ con probabilidad $\\frac{5}{6}$. Suma: $\\frac{40}{6}-\\frac{50}{6}=-\\frac{10}{6}=-\\frac{5}{3}\\approx -1.67$.</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · DISTRIBUCIÓN BINOMIAL
   ===================================================================== */
/* evento sobre X: devuelve {pred, tex, val} para una distribución discreta con pmf(k) */
const EVT = {
  eq: (a) => ({ pred: k => k === a, tex: `P(X=${a})` }), le: a => ({ pred: k => k <= a, tex: `P(X\\le ${a})` }), lt: a => ({ pred: k => k < a, tex: `P(X<${a})` }),
  ge: a => ({ pred: k => k >= a, tex: `P(X\\ge ${a})` }), gt: a => ({ pred: k => k > a, tex: `P(X>${a})` }), ab: (a, b) => ({ pred: k => k >= a && k <= b, tex: `P(${a}\\le X\\le ${b})` })
};
const evtOpts = `<option value="eq">P(X = a)</option><option value="le">P(X ≤ a)</option><option value="lt">P(X &lt; a)</option><option value="ge">P(X ≥ a)</option><option value="gt">P(X &gt; a)</option><option value="ab">P(a ≤ X ≤ b)</option>`;
const getEvt = (op, a, b) => EVT[op](a, b);
PAGES.push({
  id: 'u1-bin', u: 'u1', ic: '🪙', t: 'Distribución binomial', kick: 'Unidad 1 · Modelos de probabilidad', title: 'Éxitos en n ensayos',
  lead: 'Deduce la fórmula binomial con monedas, explora cómo cambian la forma, la media y la desviación con n y p, y descubre cómo la binomial se va convirtiendo en una campana.',
  chips: ['binomial', 'combinaciones', 'algebra'],
  tabs: [
    { id: 'ded', t: '1 · Deducir la fórmula', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🪙</span>Águilas en $n$ lanzamientos ${thBtn('binomial', 'Teoría')} ${thBtn('binomial-conceptos', '📖 Conceptos y definiciones · ¿Cuándo se aplica?')}</h3>
        <div class="grid2"><label class="f"><span>Lanzamientos $n$: <b id="dn-v">4</b></span><input id="dn" type="range" min="2" max="6" value="4"></label><label class="f"><span>$p$ (éxito = águila): <b id="dp-v">0.5</b></span><input id="dp" type="range" min="0.1" max="0.9" step="0.1" value="0.5"></label></div>
        <div id="dd-t" style="margin-top:12px"></div></div>
        <div class="stack"><div class="pn amber rv"><h3><span class="ico">✅</span>¿Cumple las condiciones?</h3><ol><li>Hay $n$ repeticiones fijas.</li><li>Cada una: éxito o fracaso.</li><li>$p$ es la misma en cada una.</li><li>Son independientes.</li></ol><p class="sub">$X$ = número de éxitos.</p></div>
        <div class="pn gd rv"><h3><span class="ico">💡</span>La fórmula general</h3><div id="dd-f"></div>
          <h4>Ejemplo paso a paso (regla 9): $n=4$, $p=0.5$, $x=2$ águilas</h4>
          <p><b>Fórmula:</b></p>
          <div class="eqbox">$$P(X=x)=\\binom{n}{x}p^x q^{n-x}$$</div>
          <p><b>Sustitución</b> (cada símbolo con el mismo color que su valor):</p>
          <div class="eqbox">$$P(X=\\textcolor{#E4572E}{2})=\\binom{\\textcolor{#8A6D00}{4}}{\\textcolor{#E4572E}{2}}(\\textcolor{#0F766E}{0.5})^{\\textcolor{#E4572E}{2}}(\\textcolor{#C2185B}{0.5})^{2}=6\\cdot 0.0625=\\textcolor{#1F9D55}{0.375}$$</div>
          <p><b>De dónde sale cada elemento:</b></p>
          <ul><li><span style="color:#8A6D00"><b>$n=4$</b></span>: 4 lanzamientos de la moneda.</li>
          <li><span style="color:#E4572E"><b>$x=2$</b></span>: se preguntan 2 águilas.</li>
          <li><span style="color:#0F766E"><b>$p=0.5$</b></span>: probabilidad de águila en una moneda común.</li>
          <li><span style="color:#C2185B"><b>$q=1-0.5=0.5$</b></span>: probabilidad de sol en una moneda común.</li>
          <li>$\\binom{4}{2}=6$ formas de acomodar las 2 águilas: AASS, ASAS, ASSA, SAAS, SASA, SSAA.</li>
          <li>Cada forma tiene probabilidad $0.5^4=0.0625$ (regla del producto: $0.5\\cdot 0.5\\cdot 0.5\\cdot 0.5$).</li>
          <li><span style="color:#1F9D55"><b>Resultado: $0.375$</b></span> ($6\\cdot 0.0625$).</li></ul></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">🎯</span>¿Es binomial?</h3><div id="bq"></div></div>`;
      const dr = () => {
        const n = +$('#dn', p).value, pp = +$('#dp', p).value, q = 1 - pp; $('#dn-v', p).textContent = n; $('#dp-v', p).textContent = pp;
        const om = coinsOmega(n), rows = [];
        for (let x = 0; x <= n; x++) {
          const arr = om.filter(s => (s.match(/A/g) || []).length === x), c = Number(nCr(n, x)), one = pp ** x * q ** (n - x);
          rows.push(tr([x, `<span class="mono" style="font-size:.78rem">${arr.slice(0, 10).join(' ')}${arr.length > 10 ? ' …' : ''}</span>`, c, `$${fc(pp, 1)}^{${x}}\\cdot${fc(q, 1)}^{${n - x}}=${fc(one, 5)}$`, `<b>${fc(c * one, 5)}</b>`]));
        }
        rows.push(tr(['', '', `<b>${2 ** n}</b>`, '', `<b>${fc(1, 0)}</b>`], 'sum'));
        $('#dd-t', p).innerHTML = tbl(['x águilas', 'Formas de acomodarlas', 'Cuántas (C)', 'Prob. de UNA forma', 'P(X = x)'], rows) + '<p class="sub">Cada forma de acomodar las águilas tiene la misma probabilidad (regla del producto). Se multiplica por el número de formas, que se cuenta con combinaciones.</p>';
        $('#dd-f', p).innerHTML = `<p>Para $n$ repeticiones y $x$ éxitos:</p><div class="eqbox">$$P(X=x)=\\underbrace{\\binom{n}{x}}_{\\text{formas}}\\ \\underbrace{p^{x}q^{\\,n-x}}_{\\text{una forma}}$$</div><p class="sub">Con $n=${n}$, $p=${pp}$: $\\mu=np=${fc(n * pp, 3)}$ y $\\sigma=\\sqrt{npq}=${fc(Math.sqrt(n * pp * q), 4)}$.</p>`;
        math(p);
      };
      $('#dn', p).oninput = dr; $('#dp', p).oninput = dr; dr();
      quizWidget(p, 'bq', [
        ['Número de águilas en 10 lanzamientos de una moneda', 'y', 'Sí: n = 10, p = 0.5, independientes.'], ['Número de rojas al extraer 3 bolas de una urna pequeña SIN reemplazo', 'n', 'No: sin reemplazo p cambia en cada extracción (no son independientes).'],
        ['Número de alumnos que fuman en una muestra aleatoria de 6 (p = 0.25)', 'y', 'Sí (población grande, muestra aleatoria).'], ['Lanzar una moneda hasta que salga águila (número de lanzamientos)', 'n', 'No: n no es fijo.'],
        ['Número de preguntas acertadas al adivinar 15 preguntas de 4 opciones', 'y', 'Sí: n = 15, $p=\\frac{1}{4}$.'], ['Estatura de 5 alumnos elegidos al azar', 'n', 'No es conteo de éxitos: la estatura es continua.']
      ], 'Sí es binomial', 'No es binomial', 'y', 'n');
    } },
    { id: 'lab', t: '2 · Laboratorio y calculadora', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎛️</span>Parámetros ${thBtn('binomial', 'Teoría')}</h3>
        <div class="grid2"><label class="f"><span>$n$ = <b id="bn-v">10</b></span><input id="bn" type="range" min="1" max="60" value="10"></label><label class="f"><span>$p$ = <b id="bp-v">0.30</b></span><input id="bp" type="range" min="0.01" max="0.99" step="0.01" value="0.3"></label></div>
        <div class="row" style="margin-top:10px"><label class="f" style="flex:1">Evento<select id="be-op">${evtOpts}</select></label>${numIn('be-a', 'a', 3, { step: 1 })}${numIn('be-b', 'b', 5, { step: 1 })}</div>
        <div id="bn-g" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧮</span>Resultado</h3><div id="bn-r"></div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">📋</span>Tabla de la distribución</h3><div id="bn-t"></div></div>`;
      const dr = () => {
        const n = +$('#bn', p).value, pp = +$('#bp', p).value, q = 1 - pp; $('#bn-v', p).textContent = n; $('#bp-v', p).textContent = pp.toFixed(2);
        const a = Math.round(nv(p, 'be-a')), b = Math.round(nv(p, 'be-b')), op = $('#be-op', p).value, ev = getEvt(op, a, b), ps = binDist(n, pp), xs = ps.map((_, i) => i), P = sum(ps.map((v, k) => ev.pred(k) ? v : 0)), mu = n * pp, sd = Math.sqrt(n * pp * q);
        $('#bn-g', p).innerHTML = svgPmf(xs, ps, { hl: ev.pred, vals: true, vd: 3, xt: 'x (éxitos)' });
        let st = '';
        if (op === 'eq' && a >= 0 && a <= n) st = `<p>$b(${a};${n},${fc(pp, 2)})=\\binom{${n}}{${a}}(${fc(pp, 2)})^{${a}}(${fc(q, 2)})^{${n - a}}=${big(nCr(n, a))}\\cdot${fc(pp ** a, 6)}\\cdot${fc(q ** (n - a), 6)}$</p>`;
        $('#bn-r', p).innerHTML = `<div class="ans on" style="display:block">$${ev.tex}=${fc(P, 5)}$ <span class="sub">(${fc(P * 100, 2)} %)</span></div>${st}
          <div class="row" style="margin-top:8px"><div class="kpi gd"><small>$\\mu=np$</small><b>${fc(mu, 3)}</b></div><div class="kpi gd"><small>$\\sigma^2=npq$</small><b>${fc(n * pp * q, 3)}</b></div><div class="kpi gd"><small>$\\sigma=\\sqrt{npq}$</small><b>${fc(sd, 4)}</b></div></div>
          <p class="sub">Las barras resaltadas suman el valor del evento. $\\mu=np$ es el «centro» de la distribución.</p>`;
        $('#bn-t', p).innerHTML = tbl(['x', 'P(X = x)', 'P(X ≤ x)'], (() => { let c = 0; return xs.map((x, i) => { c += ps[i]; return tr([x, fc(ps[i], 5), fc(Math.min(1, c), 5)], ev.pred(x) ? 'hl' : ''); }); })());
        math(p);
      };
      ['bn', 'bp', 'be-op', 'be-a', 'be-b'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'for', t: '3 · De la binomial a la campana', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🔔</span>Aumenta $n$ y mira la forma</h3>
        <p>Al repetir más veces el experimento Bernoulli, el histograma se va suavizando hasta parecerse a una <b>campana de Gauss</b> con eje de simetría en $E(X)=np$.</p>
        <div class="row" style="align-items:flex-end"><div class="f">$p$ ${seg('fp', [[.05, '0.05'], [.5, '0.50'], [.95, '0.95']], .05)}</div><div class="f">$n$ ${seg('fn', [5, 20, 50, 100, 125, 150].map(v => [v, v]), 5)}</div><label class="f" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="fb-c" checked> Mostrar campana</label></div>
        <div id="fb-g" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🔍</span>Qué observar</h3><div id="fb-r"></div></div></div>`;
      let pp = .05, n = 5;
      const dr = () => {
        const ps = binDist(n, pp), mu = n * pp, sd = Math.sqrt(n * pp * (1 - pp)), lo = Math.max(0, Math.floor(mu - 5 * sd)), hi = Math.min(n, Math.ceil(mu + 5 * sd)), xs = [], pr = [];
        for (let k = lo; k <= hi; k++) { xs.push(k); pr.push(ps[k]); }
        $('#fb-g', p).innerHTML = svgPmf(xs, pr, { norm: $('#fb-c', p).checked ? { mu, sd } : null, xt: 'x', maxTicks: 14, vals: xs.length <= 14, vd: 2 });
        const ok = mu >= 10 && n * (1 - pp) >= 10;
        $('#fb-r', p).innerHTML = `<div class="row"><div class="kpi gd"><small>E(X) = np</small><b>${fc(mu, 2)}</b></div><div class="kpi gd"><small>σ</small><b>${fc(sd, 3)}</b></div></div>
          <p>${ok ? '✅ Con $np\\ge10$ y $nq\\ge10$ la campana ajusta muy bien.' : '⚠️ Todavía $np$ o $nq$ es menor que 10: la distribución es <b>sesgada</b> y la campana no ajusta bien.'}</p>
          <p class="sub">Con $p=0.05$ la distribución es sesgada a la derecha; con $p=0.95$, a la izquierda; con $p=0.5$ es simétrica aun con $n$ pequeña.</p>`; math(p);
      };
      SEGH.fp = v => { pp = +v; dr(); }; SEGH.fn = v => { n = +v; dr(); }; $('#fb-c', p).onchange = dr; dr();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 1.2 — Ensayos de Bernoulli, «a lo más» y «al menos»</h3>
          <p><b>Ensayo de Bernoulli:</b> experimento con solo dos resultados, éxito (probabilidad $p$) o fracaso ($q=1-p$). <b>Proceso binomial:</b> $n$ ensayos de Bernoulli independientes con la misma $p$; $X$ cuenta los éxitos. Condiciones: $n$ fijo, ensayos independientes, dos resultados, $p$ constante.</p>
          <div class="tw"><table class="tb"><thead><tr><th>Se dice…</th><th>Se escribe…</th><th>Se calcula…</th></tr></thead><tbody>
          <tr><td>exactamente 3</td><td>$P(X=3)$</td><td>un término</td></tr>
          <tr><td>a lo más 3 / no más de 3</td><td>$P(X\\le 3)$</td><td>$P(0)+P(1)+P(2)+P(3)$</td></tr>
          <tr><td>menos de 3</td><td>$P(X&lt;3)=P(X\\le 2)$</td><td>$P(0)+P(1)+P(2)$</td></tr>
          <tr><td>al menos 3 / 3 o más</td><td>$P(X\\ge 3)$</td><td>$1-P(X\\le 2)$</td></tr>
          <tr><td>más de 3</td><td>$P(X&gt;3)$</td><td>$1-P(X\\le 3)$</td></tr>
          <tr><td>entre 2 y 4 (inclusive)</td><td>$P(2\\le X\\le 4)$</td><td>$P(X\\le 4)-P(X\\le 1)$</td></tr>
          </tbody></table></div></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — $n=6$, $p=\\frac{1}{3}$, exactamente 2</h3>
          <p>La probabilidad de ganar cada ronda es $\\frac{1}{3}$, independiente de las demás. Se juegan 6 rondas. ¿Cuál es la probabilidad de ganar exactamente 2?</p>
          <p>📐 <b>Fórmula → sustitución:</b> $P(X=2)=\\binom 62\\cdot\\left(\\frac{1}{3}\\right)^2\\cdot\\left(\\frac{2}{3}\\right)^4=15\\cdot\\frac{1}{9}\\cdot\\frac{16}{81}$.</p>
          <div class="ans on" style="display:block">✅ $P(X=2)=\\frac{240}{729}=\\frac{80}{243}\\approx 0.33$</div>
          <p>✓ Comprobación: $E[X]=np=6\\cdot\\left(\\frac{1}{3}\\right)=2$: el valor más probable está junto a la media, como debe ser.</p></div>
        <div class="pn rv"><h3><span class="ico">📊</span>Ejemplo — «al menos» con la tabla acumulada ($n=10$, $p=0.30$)</h3>
          <p>El 30 % del alumnado usa bicicleta. Se eligen 10 al azar. $P(0)=(0.7)^{10}=0.0282$ · $P(1)=10(0.3)(0.7)^9=0.1211$ · $P(2)=45(0.3)^2(0.7)^8=0.2335$.</p>
          <p>📐 <b>Fórmula → sustitución:</b> $P(X\\le 2)=0.0282+0.1211+0.2335=0.3828$ (en el Apéndice A2: renglón $n=10$, $k=2$, columna $p=0.30$ → 0.3828, el mismo valor sin hacer cuentas).</p>
          <div class="ans on" style="display:block">✅ $P(X\\le 2)\\approx 0.38$ · $P(X\\ge 3)=1-0.3828=0.6172\\approx 0.62$</div>
          <p>💡 Observa: si $p&gt;0.5$ y la tabla no trae esa columna, usa la simetría: contar éxitos con $p$ equivale a contar fracasos con $q$. Por ejemplo, con $n=10$ y $p=0.8$, $P(X=8)=P(\\text{fracasos}=2)$ con $q=0.2$.</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · POISSON (complemento: está en tu problemario, no en la carta 2024)
   ===================================================================== */
PAGES.push({
  id: 'u1-poi', u: 'u1', ic: '📞', t: 'Poisson (complemento)', kick: 'Unidad 1 · Complemento del problemario', title: 'Eventos raros en un intervalo',
  lead: 'Llamadas por hora, accidentes por mes, ratas por manzana: la distribución de Poisson cuenta ocurrencias en un intervalo. Está en tu problemario aunque no figura en la carta descriptiva 2024.',
  chips: ['poisson'],
  tabs: [
    { id: 'mod', t: '1 · Modelo y calculadora', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎛️</span>Parámetro $\\lambda$ ${thBtn('poisson', 'Teoría')}</h3>
        <div class="grid2"><label class="f"><span>Tasa por hora: <b id="pl-t-v">4</b></span><input id="pl-t" type="range" min="1" max="20" step="0.5" value="4"></label><label class="f"><span>Minutos del intervalo: <b id="pl-m-v">30</b></span><input id="pl-m" type="range" min="5" max="120" step="5" value="30"></label></div>
        <div id="po-l" class="eqbox"></div>
        <div class="row"><label class="f" style="flex:1">Evento<select id="po-op">${evtOpts}</select></label>${numIn('po-a', 'a', 2, { step: 1 })}${numIn('po-b', 'b', 4, { step: 1 })}</div>
        <div id="po-g" style="margin-top:12px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧮</span>Resultado</h3><div id="po-r"></div></div></div>`;
      const dr = () => {
        const t = +$('#pl-t', p).value, m = +$('#pl-m', p).value, lam = t * m / 60; $('#pl-t-v', p).textContent = t; $('#pl-m-v', p).textContent = m;
        const a = Math.max(0, Math.round(nv(p, 'po-a'))), b = Math.round(nv(p, 'po-b')), op = $('#po-op', p).value, ev = getEvt(op, a, b), K = Math.max(12, Math.ceil(lam + 5 * Math.sqrt(lam))), xs = Array.from({ length: K + 1 }, (_, i) => i), ps = xs.map(k => poiPmf(k, lam));
        const P = op === 'eq' ? poiPmf(a, lam) : op === 'le' ? poiCdf(a, lam) : op === 'lt' ? poiCdf(a - 1, lam) : op === 'ge' ? 1 - poiCdf(a - 1, lam) : op === 'gt' ? 1 - poiCdf(a, lam) : poiCdf(b, lam) - poiCdf(a - 1, lam);
        $('#po-l', p).innerHTML = `$\\lambda=${t}\\ \\tfrac{\\text{eventos}}{\\text{hora}}\\times\\dfrac{${m}}{60}\\text{ h}=\\mathbf{${fc(lam, 3)}}$ eventos esperados en el intervalo.`;
        $('#po-g', p).innerHTML = svgPmf(xs, ps, { hl: ev.pred, vals: K <= 16, vd: 3, xt: 'x (ocurrencias)', maxTicks: 16 });
        $('#po-r', p).innerHTML = `<div class="ans on" style="display:block">$${ev.tex}=${fc(P, 5)}$ <span class="sub">(${fc(P * 100, 2)} %)</span></div>
          ${op === 'eq' ? `<p>$P(X=${a})=\\dfrac{e^{-${fc(lam, 3)}}(${fc(lam, 3)})^{${a}}}{${a}!}=${fc(P, 5)}$</p>` : ''}
          <p>Para «por lo menos» se usa el complemento: $P(X\\ge a)=1-P(X\\le a-1)$.</p>
          <div class="row"><div class="kpi gd"><small>$\\mu=\\lambda$</small><b>${fc(lam, 3)}</b></div><div class="kpi gd"><small>$\\sigma=\\sqrt{\\lambda}$</small><b>${fc(Math.sqrt(lam), 4)}</b></div></div>`; math(p);
      };
      ['pl-t', 'pl-m', 'po-op', 'po-a', 'po-b'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'apr', t: '2 · Binomial ≈ Poisson', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🔬</span>Aproximación ${thBtn('poisson', 'Teoría')}</h3>
        <p>Si $n$ es grande y $p$ es pequeña, $\\text{Bin}(n,p)\\approx\\text{Poisson}(\\lambda=np)$.</p>
        <div class="grid2"><label class="f"><span>$n$ = <b id="ap-n-v">100</b></span><input id="ap-n" type="range" min="10" max="500" step="10" value="100"></label><label class="f"><span>$p$ = <b id="ap-p-v">0.03</b></span><input id="ap-p" type="range" min="0.005" max="0.3" step="0.005" value="0.03"></label></div>
        <div id="ap-g" style="margin-top:12px"></div></div><div class="pn amber rv"><h3><span class="ico">📋</span>Comparación</h3><div id="ap-t"></div></div></div>`;
      const dr = () => {
        const n = +$('#ap-n', p).value, pp = +$('#ap-p', p).value, lam = n * pp; $('#ap-n-v', p).textContent = n; $('#ap-p-v', p).textContent = pp;
        const K = Math.min(n, Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam)))), xs = Array.from({ length: K + 1 }, (_, i) => i), pb = xs.map(k => binPmf(n, k, pp)), pq = xs.map(k => poiPmf(k, lam)), err = Math.max(...xs.map((_, i) => Math.abs(pb[i] - pq[i])));
        $('#ap-g', p).innerHTML = svgPmf(xs, pb, { xt: 'x', maxTicks: 14, overlay: pq }) + `<div class="legend"><span><i style="background:${COL.sky}"></i>Binomial (barras)</span><span><i style="background:${COL.coral}"></i>Poisson (línea)</span></div>`;
        $('#ap-t', p).innerHTML = tbl(['x', 'Binomial', 'Poisson', '|dif.|'], xs.slice(0, 9).map(k => tr([k, fc(pb[k], 5), fc(pq[k], 5), fc(Math.abs(pb[k] - pq[k]), 5)]))) + `<p>$\\lambda=np=${fc(lam, 2)}$ · diferencia máxima: <b>${fc(err, 5)}</b>. ${n >= 20 && pp <= .05 ? '✅ Se cumple la regla $n\\ge20$ y $p\\le0.05$.' : '⚠️ Fuera de la regla $n\\ge20$ y $p\\le0.05$: la aproximación empeora.'}</p>`; math(p);
      };
      ['ap-n', 'ap-p'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · VARIABLES CONTINUAS Y FUNCIÓN DE DENSIDAD
   ===================================================================== */
PAGES.push({
  id: 'u1-cont', u: 'u1', ic: '📏', t: 'Variables continuas', kick: 'Unidad 1 · Densidad de probabilidad', title: 'Probabilidad como longitud y como área',
  lead: 'Cuando la variable es continua, la probabilidad se calcula en intervalos: primero con longitudes (la llamada interceptada) y luego como área bajo una función de densidad.',
  chips: ['densidad', 'va'],
  tabs: [
    { id: 'tel', t: '1 · La llamada interceptada', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">☎️</span>Situación ${thBtn('densidad', 'Teoría')}</h3>
        <p>Una conversación telefónica dura <b>15 minutos</b>. La información comprometedora se dice en el intervalo $[s,e]$. La policía intercepta la llamada en un instante aleatorio $x$ y escucha todo <b>a partir de ese momento</b>.</p>
        <div class="grid2"><label class="f"><span>Inicia ($s$): <b id="tl-s-v">3</b> min</span><input id="tl-s" type="range" min="0" max="14" step="0.5" value="3"></label><label class="f"><span>Termina ($e$): <b id="tl-e-v">5</b> min</span><input id="tl-e" type="range" min="1" max="15" step="0.5" value="5"></label></div>
        <label class="f"><span>Instante en que la policía se conecta ($x$): <b id="tl-x-v">2</b> min</span><input id="tl-x" type="range" min="0" max="15" step="0.1" value="2"></label><div id="tl-g" style="margin-top:8px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📐</span>Probabilidades</h3><div id="tl-r"></div></div></div>`;
      const dr = () => {
        let s = +$('#tl-s', p).value, e = +$('#tl-e', p).value, x = +$('#tl-x', p).value; if (e <= s) { e = s + .5; $('#tl-e', p).value = e; }
        $('#tl-s-v', p).textContent = s; $('#tl-e-v', p).textContent = e; $('#tl-x-v', p).textContent = x;
        const W = 600, H = 120, X = t => 20 + t / 15 * (W - 40), cls = x <= s ? ['Escucha <b>toda</b> la información', COL.sage] : x < e ? ['Escucha <b>parte</b> de la información', COL.amber] : ['No escucha <b>nada</b> comprometedor', COL.coral];
        let g = `<rect x="${X(0)}" y="44" width="${X(15) - X(0)}" height="26" rx="6" fill="#fff" stroke="${COL.ink}" stroke-width="2"/><rect x="${X(s)}" y="44" width="${X(e) - X(s)}" height="26" fill="${COL.coral}" fill-opacity=".75" stroke="${COL.ink}" stroke-width="1.5"/><rect x="${X(x)}" y="74" width="${X(15) - X(x)}" height="10" rx="3" fill="${COL.sky}" fill-opacity=".8"/><line x1="${X(x)}" x2="${X(x)}" y1="30" y2="90" stroke="${COL.coral}" stroke-width="3"/>`;
        [0, 3, 5, 10, 15].concat([s, e]).filter((v, i, a) => a.indexOf(v) === i).forEach(t => g += `<text class="tk" x="${X(t)}" y="108" text-anchor="middle">${fc(t, 1)}</text>`);
        g += `<text class="lbl" x="${X(x)}" y="22" text-anchor="middle">x = ${fc(x, 1)}</text><text class="lbl" x="${(X(s) + X(e)) / 2}" y="62" text-anchor="middle" fill="#fff" style="fill:#fff">info</text>`;
        $('#tl-g', p).innerHTML = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg><p style="font-weight:700;color:${cls[1] === COL.amber ? '#8A6400' : COL.ink}">${cls[0]}</p><p class="sub">Azul = lo que se escucha desde el instante $x$; guinda = intervalo de la información.</p>`;
        const pa = s / 15, pp = (e - s) / 15, pn = (15 - e) / 15;
        $('#tl-r', p).innerHTML = tbl(['Evento', 'x debe caer en…', 'Probabilidad'], [tr(['Escucha <b>toda</b> la info', `$[0,${fc(s, 1)}]$`, `$\\frac{${fc(s, 1)}}{15}=${fc(pa, 4)}$`]), tr(['Escucha <b>parte</b>', `$(${fc(s, 1)},${fc(e, 1)})$`, `$\\frac{${fc(e - s, 1)}}{15}=${fc(pp, 4)}$`]), tr(['No escucha <b>nada</b>', `$[${fc(e, 1)},15]$`, `$\\frac{${fc(15 - e, 1)}}{15}=${fc(pn, 4)}$`]), tr(['<b>Σ</b>', '', `<b>${fc(pa + pp + pn, 4)}</b>`], 'sum')])
          + note(`¿Y que se conecte <b>exactamente</b> en $x=${fc(s, 1)}$? La longitud favorable es la de un punto = 0, así que <b>$P(X=x)=0$</b>.`, 'tip'); math($('#tl-r', p));
      };
      ['tl-s', 'tl-e', 'tl-x'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'den', t: '2 · Densidad y área', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🟪</span>Densidad uniforme en $[a,b]$ ${thBtn('densidad', 'Teoría')}</h3>
        <div class="grid2">${rng1('un-a', '$a$', 0, 10, 0)}${rng1('un-b', '$b$', 1, 20, 15)}${rng1('un-c', '$c$', 0, 20, 3)}${rng1('un-d', '$d$', 0, 20, 8)}</div><div id="un-g" style="margin-top:8px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧮</span>Resultado</h3><div id="un-r"></div></div></div>`;
      const dr = () => {
        let a = +$('#un-a', p).value, b = +$('#un-b', p).value, c = +$('#un-c', p).value, d = +$('#un-d', p).value; if (b <= a) { b = a + 1; $('#un-b', p).value = b; }
        if (d < c) { [c, d] = [d, c]; } ['a', 'b', 'c', 'd'].forEach(k => $('#un-' + k + '-v', p).textContent = { a, b, c, d }[k]);
        const W = 600, H = 220, X = lin(Math.min(a, c) - 1, Math.max(b, d) + 1, 40, W - 20), h = 1 / (b - a), Y = lin(0, h * 1.5, H - 40, 20), cc = Math.max(a, c), dd = Math.min(b, d), L = Math.max(0, dd - cc);
        let g = `<rect x="${X(a)}" y="${Y(h)}" width="${X(b) - X(a)}" height="${Y(0) - Y(h)}" fill="${COL.sky}" fill-opacity=".25" stroke="${COL.ink}" stroke-width="2"/>`;
        if (L > 0) g += `<rect x="${X(cc)}" y="${Y(h)}" width="${X(dd) - X(cc)}" height="${Y(0) - Y(h)}" fill="${COL.coral}" fill-opacity=".6"/>`;
        g += `<line class="ax" x1="30" x2="${W - 10}" y1="${Y(0)}" y2="${Y(0)}"/>` + [a, b, c, d].filter((v, i, ar) => ar.indexOf(v) === i).map(t => `<text class="tk" x="${X(t)}" y="${Y(0) + 16}" text-anchor="middle">${t}</text>`).join('') + `<text class="lbl" x="${X(a) + 6}" y="${Y(h) - 8}">f(x) = 1/${b - a} = ${fc(h, 4)}</text>`;
        $('#un-g', p).innerHTML = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica o diagrama">${g}</svg>`;
        $('#un-r', p).innerHTML = `<div class="eqbox">Área total $=(b-a)\\cdot\\dfrac{1}{b-a}=1$ ✓</div><div class="ans on" style="display:block">$P(${c}\\le X\\le ${d})=\\dfrac{${fc(L, 3)}}{${b - a}}=${fc(L / (b - a), 4)}$</div><p>Probabilidad = <b>área</b> = base × altura = $${fc(L, 3)}\\cdot${fc(h, 4)}$.</p><p>$f(x)=\\frac{1}{b-a}=\\frac{1}{${b - a}}\\approx ${fc(h, 4)}$</p><p class="sub">$P(X=${c})=0$ aunque $${c}$ sea un valor posible: un punto no tiene área. Por eso $P(c<X<d)=P(c\\le X\\le d)$.</p>`; math(p);
      };
      ['un-a', 'un-b', 'un-c', 'un-d'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 1.3 — Probabilidad como área con figuras geométricas</h3>
          <p>Una <b>función de densidad</b> $f(x)$ cumple $f(x)\\ge 0$ y <b>área total = 1</b>. La probabilidad de un intervalo es el <b>ÁREA</b> bajo $f$ sobre ese intervalo. Con figuras sencillas (rectángulos, triángulos, trapecios) se calcula con geometría, sin integrales. La altura $f(x)$ <b>NO</b> es una probabilidad.</p>
          <div class="eqbox">$P(a\\le X\\le b)=$ área bajo $f$ entre $a$ y $b$ · Uniforme: $f(x)=\\frac{1}{b-a}$</div></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo del programa — la llamada interceptada</h3>
          <p>Una conversación dura 15 minutos y la información comprometedora se dice en el intervalo $[3,5]$. La policía intercepta la llamada en un instante aleatorio $X$, uniforme en $[0,15]$.</p>
          <p>📐 <b>Fórmula → sustitución:</b> altura $=\\frac{1}{15}$ · $P(3\\le X\\le 5)=\\frac{5-3}{15}=\\frac{2}{15}$.</p>
          <div class="ans on" style="display:block">✅ $P=\\frac{2}{15}\\approx 0.13$</div>
          <p>Paso a paso: el área total debe ser $15\\cdot\\frac{1}{15}=1$ ✓; el área del rectángulo verde es base $2$ × altura $\\frac{1}{15}$.</p></div>
        <div class="pn rv"><h3><span class="ico">📐</span>Ejemplo — densidad triangular</h3>
          <p>El tiempo $X$ (horas) de una reparación tiene densidad triangular en $[0,4]$ con pico en $x=2$: $f(x)=x/4$ si $0\\le x\\le 2$ y $f(x)=(4-x)/4$ si $2\\le x\\le 4$.</p>
          <p>📐 <b>Fórmula → sustitución:</b> altura en el pico $f(2)=\\frac{2}{4}=\\frac{1}{2}$ · área total $=(4\\cdot\\frac{1}{2})/2=1$ ✓ · $P(X\\le 1)=(1\\cdot f(1))/2=(1\\cdot\\frac{1}{4})/2=\\frac{1}{8}$.</p>
          <div class="ans on" style="display:block">✅ $P(X\\le 1)=\\frac{1}{8}\\approx 0.13$ · $P(1\\le X\\le 3)=1-\\frac{1}{8}-\\frac{1}{8}=\\frac{3}{4}=0.75$</div>
          <p>💬 Interpretación: las reparaciones de alrededor de 2 horas son las más probables; 3 de cada 4 tardan entre 1 y 3 horas.</p>
          <p class="sub">⚠️ Error común: decir que $P(X=2)=\\frac{1}{2}$ porque esa es la altura de la curva: la altura NO es probabilidad; $P(X=2)=0$.</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U1 · DISTRIBUCIÓN NORMAL
   ===================================================================== */
const sl2 = (id, l, mn, mx, v, st) => rng1(id, l, mn, mx, v, st);
PAGES.push({
  id: 'u1-nor', u: 'u1', ic: '🔔', t: 'Distribución normal', kick: 'Unidad 1 · Modelos de probabilidad', title: 'La campana de Gauss',
  lead: 'Descubre cómo μ y σ mueven y deforman la campana, usa la regla empírica, estandariza cualquier normal y calcula probabilidades como áreas.',
  chips: ['normal', 'empirica', 'estandar'],
  tabs: [
    { id: 'car', t: '1 · Características', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎚️</span>Mueve $\\mu$ y $\\sigma$ ${thBtn('normal', 'Teoría')}</h3>
        <div class="grid2">${sl2('nc-m', '$\\mu$', 0, 100, 50, 1)}${sl2('nc-s', '$\\sigma$', 2, 20, 10, 0.5)}</div>
        <label class="f" style="flex-direction:row;align-items:center;gap:8px;margin-top:6px"><input type="checkbox" id="nc-c"> Comparar con la normal N(50, 10)</label><div id="nc-g" style="margin-top:6px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">✔️</span>Propiedades</h3><ol>
          <li>El eje de simetría está en la media: $x=\\mu=$ <b id="nc-a">50</b>.</li><li>De $\\mu$ al punto donde cambia la concavidad hay $\\sigma=$ <b id="nc-b">10</b> (puntos de inflexión en $\\mu\\pm\\sigma$).</li><li>Área total $=1$; de $\\mu$ hacia un lado, $0.5$.</li><li>Las mayores probabilidades están en intervalos centrados en $\\mu$; son igual de pequeñas a la derecha que a la izquierda.</li></ol><div id="nc-r"></div></div></div>`;
      const dr = () => {
        const mu = +$('#nc-m', p).value, sd = +$('#nc-s', p).value; $('#nc-m-v', p).textContent = mu; $('#nc-s-v', p).textContent = sd; $('#nc-a', p).textContent = mu; $('#nc-b', p).textContent = sd;
        const cmp = $('#nc-c', p).checked;
        $('#nc-g', p).innerHTML = svgBell({ mu, sd, range: cmp ? [Math.min(mu - 4 * sd, 10, 0), Math.max(mu + 4 * sd, 90)] : [mu - 4 * sd, mu + 4 * sd] /* v2: sin comparación el rango es solo mu±4σ */, shade: [[mu - sd, mu + sd, COL.coral, .45]], curve2: cmp ? { mu: 50, sd: 10 } : null, k: 3, zlab: false });
        $('#nc-r', p).innerHTML = `<p class="sub">Zona guinda: $\\mu\\pm\\sigma$ ≈ 68 % del área. Una $\\sigma$ pequeña da una campana alta y angosta (datos muy concentrados); una $\\sigma$ grande, baja y ancha.</p>`; math(p);
      };
      ['nc-m', 'nc-s', 'nc-c'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'emp', t: '2 · Regla empírica', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">📏</span>68 – 95 – 99.7 ${thBtn('empirica', 'Teoría')}</h3>
        <div class="grid3">${numIn('re-m', 'Media $\\mu$', 100)}${numIn('re-s', 'Desv. estándar $\\sigma$', 15, { min: 0.01 })}<div class="f">Intervalo ${seg('rek', [[1, '±1σ'], [2, '±2σ'], [3, '±3σ']], 1)}</div></div>
        <p class="sub">Valores ilustrativos: cámbialos por los de tu problema (estatura, talla de pie, tiempo, error de medición…).</p><div id="re-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📐</span>Resultado</h3><div id="re-r"></div></div></div>`;
      let k = 1;
      const dr = () => {
        const mu = nv(p, 're-m'), sd = nv(p, 're-s'); if (!(sd > 0)) return;
        const ex = normP(mu - k * sd, mu + k * sd, mu, sd), ap = [68, 95, 99.7][k - 1]; // v2: antes faltaban mu,sd y daba 0.00 %
        $('#re-g', p).innerHTML = svgBell({ mu, sd, shade: [[mu - k * sd, mu + k * sd, COL.coral, .5]], k: 3 });
        $('#re-r', p).innerHTML = `<div class="eqbox">$\\mu\\pm${k}\\sigma=${fc(mu, 2)}\\pm${fc(k * sd, 2)}\\ \\Rightarrow\\ [${fc(mu - k * sd, 2)},\\,${fc(mu + k * sd, 2)}]$</div>
          <div class="ans on" style="display:block">Regla empírica: ≈ <b>${ap} %</b> · exacto: ${fc(ex * 100, 2)} %</div>
          ${tbl(['Intervalo', 'Regla', 'Exacto'], [1, 2, 3].map(j => tr([`$\\mu\\pm${j}\\sigma$`, `${[68, 95, 99.7][j - 1]} %`, `${fc(normP(-j, j) * 100, 2)} %`], j === k ? 'hl' : '')))}
          <p>Fuera del intervalo queda ${fc((1 - ex) * 100, 2)} % (mitad en cada cola: ${fc((1 - ex) * 50, 2)} %).</p>`; math(p);
      };
      SEGH.rek = v => { k = +v; dr(); }; ['re-m', 're-s'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'std', t: '3 · Estandarizar y calcular', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🔁</span>De $X$ a $Z$ ${thBtn('estandar', 'Teoría')}</h3>
        <div class="grid2">${numIn('es-m', 'Media $\\mu$', 70)}${numIn('es-s', 'Desv. estándar $\\sigma$', 8, { min: 0.01 })}</div>
        <div class="row" style="margin-top:6px"><label class="f" style="flex:1">Evento<select id="es-op"><option value="lt">P(X &lt; a)</option><option value="gt">P(X &gt; a)</option><option value="ab">P(a &lt; X &lt; b)</option></select></label>${numIn('es-a', 'a', 62)}${numIn('es-b', 'b', 86)}</div>
        <div id="es-g1"></div><div id="es-g2"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🧮</span>Paso a paso</h3><div id="es-r"></div>
        <div class="row" style="margin-top:8px"><button class="btn" data-act="tablaz">📊 Abrir tabla z</button></div></div></div>`;
      const dr = () => {
        const mu = nv(p, 'es-m'), sd = nv(p, 'es-s'), a = nv(p, 'es-a'), b = nv(p, 'es-b'), op = $('#es-op', p).value; if (!(sd > 0) || [mu, a].some(Number.isNaN)) return;
        const za = (a - mu) / sd, zb = (b - mu) / sd, lo = op === 'lt' ? -1e9 : a, hi = op === 'gt' ? 1e9 : op === 'lt' ? a : b;
        const P = normP(lo, hi, mu, sd), zl = op === 'lt' ? -1e9 : za, zh = op === 'gt' ? 1e9 : op === 'lt' ? za : zb;
        $('#es-g1', p).innerHTML = `<p class="sub" style="margin-bottom:0">Normal original $X\\sim N(${fc(mu, 2)},${fc(sd, 2)})$</p>` + svgBell({ mu, sd, shade: [[lo, hi, COL.coral, .55]], k: 3, zlab: false, h: 200 });
        $('#es-g2', p).innerHTML = `<p class="sub" style="margin-bottom:0">Normal estándar $Z\\sim N(0,1)$ · misma área</p>` + svgBell({ mu: 0, sd: 1, shade: [[zl, zh, COL.coral, .55]], k: 3, h: 200 });
        const zt = z => `${fc(z, 2)}`;
        $('#es-r', p).innerHTML = (op === 'lt' ? `<p>$P(X<${fc(a, 2)})=P\\left(Z<\\dfrac{${fc(a, 2)}-${fc(mu, 2)}}{${fc(sd, 2)}}\\right)=P(Z<${zt(za)})=\\Phi(${zt(za)})$</p>` : op === 'gt' ? `<p>$P(X>${fc(a, 2)})=P(Z>${zt(za)})=1-\\Phi(${zt(za)})$</p>` : `<p>$z_a=\\dfrac{${fc(a, 2)}-${fc(mu, 2)}}{${fc(sd, 2)}}=${zt(za)}$ · $z_b=\\dfrac{${fc(b, 2)}-${fc(mu, 2)}}{${fc(sd, 2)}}=${zt(zb)}$</p><p>$P(a<X<b)=\\Phi(${zt(zb)})-\\Phi(${zt(za)})$</p>`)
          + `<div class="ans on" style="display:block">Probabilidad = <b>${fc(P, 4)}</b> (${fc(P * 100, 2)} %)</div>` + (op === 'ab' ? `<p class="sub">$\\Phi(${zt(zb)})=${fc(Phi(zb), 4)}$ y $\\Phi(${zt(za)})=${fc(Phi(za), 4)}$.</p>` : `<p class="sub">$\\Phi(${zt(za)})=${fc(Phi(za), 4)}$.</p>`); math(p);
      };
      ['es-m', 'es-s', 'es-op', 'es-a', 'es-b'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'inv', t: '4 · Valores a partir de una probabilidad', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">↩️</span>Inversa: ¿qué valor deja un área dada? ${thBtn('estandar', 'Teoría')}</h3>
        <p class="sub">Complemento útil para los valores críticos $z_{\\alpha/2}$ de la unidad 3.</p><div class="grid3">${numIn('iv-m', '$\\mu$', 0)}${numIn('iv-s', '$\\sigma$', 1, { min: 0.01 })}${numIn('iv-p', 'Área a la izquierda', 0.975, { min: 0.0001, max: 0.9999 })}</div><div id="iv-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📋</span>Resultado</h3><div id="iv-r"></div>${tbl(['Confianza', '$\\alpha$', '$z_{\\alpha/2}$'], [.90, .95, .99].map(c => tr([pct(c, 0), fc(1 - c, 2), `<b>${fc(zCrit(c), 3)}</b>`])))}</div></div>`;
      const dr = () => {
        const mu = nv(p, 'iv-m'), sd = nv(p, 'iv-s'), pr = nv(p, 'iv-p'); if (!(sd > 0) || !(pr > 0 && pr < 1)) return; const z = zInv(pr), x = mu + z * sd;
        $('#iv-g', p).innerHTML = svgBell({ mu, sd, shade: [[mu - 5 * sd, x, COL.coral, .5]], marks: [x], k: 3 });
        $('#iv-r', p).innerHTML = `<div class="ans on" style="display:block">$z=\\Phi^{-1}(${fc(pr, 4)})=${fc(z, 4)}$ · $x=\\mu+z\\sigma=${fc(x, 4)}$</div><p class="sub">Se lee en la tabla z «al revés»: se busca el área y se obtiene $z$.</p>`; math(p);
      };
      ['iv-m', 'iv-s', 'iv-p'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 1.4 — Lectura de la tabla Z en los tres casos</h3>
          <p>La tabla da $\\Phi(z)=P(Z\\le z)$, el área a la <b>izquierda</b>. Con un solo valor de la tabla se resuelven los tres casos (ejemplo con $z=1.25$, $\\Phi(1.25)=0.8944$):</p>
          <div class="tw"><table class="tb"><thead><tr><th>Se pide…</th><th>Se calcula…</th><th>Ejemplo</th></tr></thead><tbody>
          <tr><td>$P(Z\\le z)$ (cola izquierda)</td><td>$\\Phi(z)$ directo</td><td>$\\Phi(1.25)=0.8944$</td></tr>
          <tr><td>$P(Z\\ge z)$ (cola derecha)</td><td>$1-\\Phi(z)$</td><td>$1-0.8944=0.1056$</td></tr>
          <tr><td>$P(a\\le Z\\le b)$ (entre dos)</td><td>$\\Phi(b)-\\Phi(a)$</td><td>$\\Phi(1.25)-\\Phi(-0.50)=0.8944-0.3085=0.5859$</td></tr>
          </tbody></table></div>
          <p class="sub">Para $z$ negativo usa la simetría: $\\Phi(-z)=1-\\Phi(z)$.</p></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — regla empírica en contexto</h3>
          <p>Las estaturas de un grupo grande son aproximadamente normales con $\\mu=160$ cm y $\\sigma=8$ cm. ¿Qué porcentaje mide entre 152 y 176 cm?</p>
          <p>📐 <b>Fórmula → sustitución:</b> $152=160-1(8)=\\mu-\\sigma$ · $176=160+2(8)=\\mu+2\\sigma$.</p>
          <p>Paso 1: de $\\mu-\\sigma$ a $\\mu$: la mitad de 68.27 % = 34.135 %. Paso 2: de $\\mu$ a $\\mu+2\\sigma$: la mitad de 95.45 % = 47.725 %.</p>
          <div class="ans on" style="display:block">✅ $\\approx 81.86\\%$ (≈ 0.82) mide entre 152 y 176 cm</div>
          <p>✓ Comprobación con la tabla: $\\Phi(2.00)-\\Phi(-1.00)=0.9772-0.1587=0.8185$ ✓ (casi idéntico).</p></div>
        <div class="pn rv"><h3><span class="ico">🔁</span>Problema inverso (percentil) y aproximación a la binomial</h3>
          <p><b>Inverso:</b> se conoce el área y se busca el valor: se localiza el área DENTRO de la tabla, se lee $z$ y se “desestandariza” $x=\\mu+z\\cdot\\sigma$. Ejemplo: ¿qué puntaje se necesita para estar en el 10 % superior con $X\\sim N(500,100)$? Se busca $\\Phi(z)=0.90$ → $z=1.28$ → $x=500+1.28(100)=628$ puntos (percentil 90).</p>
          <p><b>Aproximación Binomial → Normal:</b> el 40 % prefiere estudiar de noche; en $n=50$, ¿$P(X\\ge 25)$? $\\mu=50\\left(\\frac{2}{5}\\right)=20$, $\\sigma=\\sqrt{12}\\approx 3.46$. Con corrección por continuidad, “25 o más” empieza en 24.5: $z=\\frac{24.5-20}{\\sqrt{12}}\\approx 1.30$ → $P(Z\\ge 1.30)=1-\\Phi(1.30)=1-0.9032=0.0968\\approx 0.10$ (el valor exacto binomial es 0.0978 ✓). Condiciones: $np\\ge 5$ y $nq\\ge 5$.</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U2 · POBLACIÓN, MUESTRA Y DISTRIBUCIÓN MUESTRAL
   ===================================================================== */
/* población ilustrativa (simulada con semilla fija): dinero que trae cada estudiante */
const POP60 = (() => { const r = rng(2026); return Array.from({ length: 60 }, () => Math.max(0, Math.round((20 + 180 * Math.pow(r(), 2.2)) / 5) * 5)); })();
const sdPop = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
const AGE = { xs: [15, 16, 17, 18], ps: [.2, .3, .2, .3] };
PAGES.push({
  id: 'u2-mue', u: 'u2', ic: '🧪', t: 'Población y muestra', kick: 'Unidad 2 · Distribuciones muestrales', title: 'De la población a la muestra',
  lead: 'Distingue parámetros y estadísticos, observa cómo cambian los resultados de muestra en muestra y construye a mano la distribución de la media muestral.',
  chips: ['poblacion', 'errorstd'],
  tabs: [
    { id: 'par', t: '1 · Parámetros y estadísticos', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧭</span>Parámetro o estadístico ${thBtn('poblacion', 'Teoría')}</h3><div id="pq"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📋</span>Resumen</h3>${tbl(['', 'Población', 'Muestra'], [tr(['Tamaño', '$N$', '$n$']), tr(['Media', '$\\mu$ (parámetro)', '$\\bar x$ (estadístico)']), tr(['Desv. estándar', '$\\sigma$', '$s$']), tr(['Proporción', '$p$', '$\\hat p=x/n$'])])}
          <ul><li>El <b>parámetro</b> es fijo (casi siempre desconocido).</li><li>El <b>estadístico</b> cambia de muestra en muestra: es una <b>variable aleatoria</b>.</li><li>En el <b>muestreo aleatorio simple</b> todos los elementos tienen la misma probabilidad de ser elegidos.</li></ul></div></div>`;
      quizWidget(p, 'pq', [
        ['El promedio de dinero de las 60 personas del grupo (todo el grupo es la población de interés)', 'p', 'Describe a toda la población: parámetro μ.'], ['El promedio de dinero de un equipo de 5 personas elegido al azar', 'e', 'Calculado con una muestra: estadístico $\\bar x$.'],
        ['La proporción de mujeres en las 25 personas de una muestra', 'e', 'Es $\\hat p$ de una muestra.'], ['La proporción real de mujeres en todo el plantel', 'p', 'Es $p$, un parámetro.'],
        ['La desviación estándar calculada con los datos de una muestra de 40 alumnos', 'e', 'Es $s$.'], ['El porcentaje de alumnos del CCH que usan transporte público (valor real, aunque desconocido)', 'p', 'Un valor real de la población, aunque no se conozca: parámetro.']
      ], 'Parámetro', 'Estadístico', 'p', 'e');
    } },
    { id: 'var', t: '2 · Variabilidad muestral', render(p) {
      const pop = POP60, mu = mean(pop), sd = sdPop(pop);
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">👥</span>Población (60 estudiantes, datos simulados) ${thBtn('poblacion', 'Teoría')}</h3>
        <p>Dinero que trae cada estudiante en el bolsillo. Son <b>datos ilustrativos</b> generados por computadora; puedes reemplazarlos por los de tu grupo.</p>
        <label class="f">Datos de la población (separados por espacio, coma o salto de línea)<textarea id="mv-ta" rows="3">${pop.join(' ')}</textarea></label><div id="mv-pp" style="margin-top:8px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🎛️</span>Muestreo</h3><div class="grid2"><label class="f">Muestras por tamaño<select id="mv-b"><option>20</option><option selected>100</option><option>500</option></select></label><label class="f">Umbral $\\hat p$: dinero ≥ <input id="mv-u" type="number" value="100"></label></div>
          <div class="row" style="margin-top:8px"><button class="btn go" data-act="mv-go">🎲 Tomar muestras</button></div><div id="mv-k" style="margin-top:8px"></div></div></div>
        <div class="grid2" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">5️⃣</span>Medias de muestras de tamaño 5</h3><div id="mv-g1" class="sub">Pulsa «Tomar muestras».</div></div><div class="pn rv"><h3><span class="ico">2️⃣5️⃣</span>Medias de muestras de tamaño 25</h3><div id="mv-g2" class="sub">Pulsa «Tomar muestras».</div></div></div>
        <div id="mv-n" style="margin-top:12px"></div>`;
      const getPop = () => { const a = $('#mv-ta', p).value.split(/[\s,;]+/).map(Number).filter(v => !Number.isNaN(v) && v !== null); return a.length >= 30 ? a : pop; };
      const showPop = () => { const a = getPop(); $('#mv-pp', p).innerHTML = `<div class="row"><div class="kpi gd"><small>N</small><b>${a.length}</b></div><div class="kpi gd"><small>μ</small><b>${fc(mean(a), 2)}</b></div><div class="kpi gd"><small>σ</small><b>${fc(sdPop(a), 2)}</b></div></div>`; };
      $('#mv-ta', p).oninput = showPop; showPop();
      ACT['mv-go'] = () => {
        const a = getPop(), B = +$('#mv-b', p).value, u = nv(p, 'mv-u'), m0 = mean(a), s0 = sdPop(a), pp = a.filter(v => v >= u).length / a.length, rg = [Math.min(...a) - 5, Math.max(...a) + 5], res = {};
        [5, 25].forEach(n => { const xb = [], ph = []; for (let i = 0; i < B; i++) { const s = shuf(a).slice(0, n); xb.push(mean(s)); ph.push(s.filter(v => v >= u).length / n); } res[n] = { xb, ph }; });
        [5, 25].forEach((n, i) => { const r = res[n]; $('#mv-g' + (i + 1), p).innerHTML = svgHistArr(r.xb, { range: rg, bins: 24, w: 480, h: 220, xt: 'media muestral x̄' }) + `<p class="sub">Media de las $\\bar x$: <b>${fc(mean(r.xb), 2)}</b> · desv. estándar de las $\\bar x$: <b>${fc(sdPop(r.xb), 2)}</b> · mín–máx: ${fc(Math.min(...r.xb), 1)} – ${fc(Math.max(...r.xb), 1)}</p>`; });
        $('#mv-k', p).innerHTML = `<div class="row"><div class="kpi gd"><small>μ (parámetro)</small><b>${fc(m0, 2)}</b></div><div class="kpi gd"><small>p (parámetro)</small><b>${fc(pp, 3)}</b></div></div>`;
        $('#mv-n', p).innerHTML = note(`<b>Observa:</b> las medias muestrales <b>no son iguales entre sí</b> ni a μ (= ${fc(m0, 2)}), pero se agrupan alrededor de μ. Con muestras de 25 la dispersión de las $\\bar x$ (≈ ${fc(sdPop(res[25].xb), 2)}) es <b>menor</b> que con muestras de 5 (≈ ${fc(sdPop(res[5].xb), 2)}). Con $\\hat p$ pasa lo mismo: la media de las $\\hat p$ ≈ ${fc(mean(res[25].ph), 3)} ≈ p = ${fc(pp, 3)}.`, 'tip'); math(p);
      };
    } },
    { id: 'dis', t: '3 · Distribución muestral exacta', render(p) {
      let n = 2;
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎂</span>Edades de una población ${thBtn('errorstd', 'Error estándar')}</h3>
        <p>En una población de estudiantes, $X$ = edad de un alumno elegido al azar:</p>${tbl(['x', '15', '16', '17', '18'], [tr(['$P(X=x)$', '0.2', '0.3', '0.2', '0.3'])])}<div id="ds-pm"></div></div>
        <div class="pn amber rv"><h3><span class="ico">🔢</span>Tamaño de la muestra</h3><div class="row">${seg('dsn', [[2, 'n = 2'], [3, 'n = 3']], 2)}</div><p class="sub">Muestreo aleatorio simple (con reemplazo: las extracciones son independientes).</p></div></div>
        <div class="grid2" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">👫</span>Todas las muestras posibles</h3><div id="ds-l"></div></div><div class="pn rv"><h3><span class="ico">✍️</span>Completa la distribución de $\\bar X$</h3><div id="ds-t"></div></div></div>
        <div class="pn rv" style="margin-top:18px" id="ds-c"></div>`;
      const f0 = fdpFrom(AGE.xs.map((x, i) => [x, AGE.ps[i]]));
      $('#ds-pm', p).innerHTML = `<div class="eqbox">$\\mu_X=${fc(f0.mu, 2)}$ · $E(X^2)=${fc(f0.ex2, 2)}$ · $\\sigma_X^2=${fc(f0.ex2, 2)}-${fc(f0.mu ** 2, 4)}=${fc(f0.varz, 2)}$</div>`;
      const dr = () => {
        const fm = sampMeanDist(AGE.xs, AGE.ps, n), outs = enumSeq(Array(n).fill(AGE.xs.map((x, i) => [x + ',', AGE.ps[i]]))).map(([l, pr]) => { const v = l.split(',').filter(Boolean).map(Number); return [v, pr]; });
        if (n === 2) {
          const pm = {}; outs.forEach(([v, pr]) => pm[v.join(',')] = pr);
          $('#ds-l', p).innerHTML = symGrid(AGE.xs, AGE.xs, (a, b) => [`(${a}, ${b})`, (a + b) / 2, `$P=${fc(pm[a + ',' + b], 4)}$`], { xlab: '\\bar x', xfmt: v => fc(v, 3), cap: 'Filas = 1.ª extracción · Columnas = 2.ª extracción. $\\bar x$ es la media de la pareja.' }) + `<p class="sub">${outs.length} muestras posibles. La probabilidad de cada una es el producto de las de sus elementos.</p>`;
        } else {
          $('#ds-l', p).innerHTML = `<div style="max-height:300px;overflow:auto">${tbl(['Muestra', '$\\bar x$', 'Probabilidad'], outs.map(([v, pr]) => tr([`(${v.join(', ')})`, fc(mean(v), 3), fc(pr, 4)])))}</div><p class="sub">${outs.length} muestras posibles. La probabilidad de cada una es el producto de las de sus elementos.</p>`;
        }
        $('#ds-t', p).innerHTML = fillTable('ft-ds' + n, ['$\\bar x$', '$P(\\bar X=\\bar x)$'], fm.xs.map((x, i) => [fc(x, 3), { a: fm.ps[i], d: 4, t: 0.0006 }]), {});
        $('#ds-c', p).innerHTML = `<h3><span class="ico">🔍</span>Conclusiones</h3><div class="grid2"><div><p>$\\mu_{\\bar X}=\\sum \\bar x\\,P(\\bar x)=${fc(fm.mu, 4)}$ → <b>igual a $\\mu_X=${fc(f0.mu, 2)}$</b>.</p><p>$\\sigma^2_{\\bar X}=${fc(fm.varz, 4)}$ y $\\dfrac{\\sigma_X^2}{n}=\\dfrac{${fc(f0.varz, 2)}}{${n}}=${fc(f0.varz / n, 4)}$ → <b>coinciden</b>.</p></div><div>${svgPmf(fm.xs, fm.ps, { xt: 'x̄', maxTicks: 12, vals: fm.xs.length <= 10, vd: 3, yt: 'P(X̄ = x̄)' })}</div></div>
          <div class="note">¿Entre qué se divide para obtener $\\sigma^2_{\\bar X}$? <b>Entre $n$</b>: $\\sigma^2_{\\bar X}=\\sigma^2_X/n$ y $\\sigma_{\\bar X}=\\sigma_X/\\sqrt n$ (error estándar). La media de las medias es $\\mu$.</div>`; math(p);
      };
      SEGH.dsn = v => { n = +v; dr(); }; dr();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 2.1 — Construir una distribución muestral exacta (ejemplo del programa)</h3>
          <p>La <b>distribución muestral</b> de un estimador es la distribución de probabilidad de todos los valores que puede tomar (por ejemplo $\\bar x$) en todas las muestras posibles del mismo tamaño. Muestra que los estimadores son variables aleatorias. Un <b>parámetro</b> ($\\mu$, $\\sigma$, $p$) es fijo y de la población; un <b>estadístico</b> ($\\bar x$, $s$, $\\hat p$) cambia de muestra en muestra.</p>
          <p>En una población de estudiantes, $X$ = edad toma los valores 15, 16, 17 y 18 con probabilidades 0.2, 0.3, 0.2 y 0.3. Se toman muestras aleatorias de $n=2$ (con reemplazo) y se calcula la media de cada muestra.</p>
          <p>📐 <b>Fórmula → sustitución (población):</b> $\\mu=15\\cdot\\frac{1}{5}+16\\cdot\\frac{3}{10}+17\\cdot\\frac{1}{5}+18\\cdot\\frac{3}{10}=3+4.8+3.4+5.4=16.6$ · $\\sigma^2=276.8-(16.6)^2=276.8-275.56=1.24$.</p>
          <div class="ans on" style="display:block">✅ $\\mu=\\frac{83}{5}=16.60$ años · $\\sigma^2=\\frac{31}{25}=1.24$ · $\\sigma\\approx 1.11$</div></div>
        <div class="pn rv"><h3><span class="ico">🧮</span>Distribución de $\\bar x$ con $n=2$</h3>
          <p>Hay $4\\times 4=16$ parejas ordenadas $(x_1,x_2)$. Como la selección es independiente: $P(x_1,x_2)=P(x_1)\\cdot P(x_2)$; por ejemplo $P(15,16)=(0.2)(0.3)=0.06$. Se agrupan las parejas con la misma media: $\\bar x=15.5$ sale con $(15,16)$ y $(16,15)$: $0.06+0.06=0.12$.</p>
          <div class="tw"><table class="tb"><thead><tr><th>x̄</th><th>P(x̄)</th><th>x̄ · P(x̄)</th></tr></thead><tbody>
          <tr><td>15.00</td><td>$\\frac{1}{25}=0.04$</td><td>0.6000</td></tr>
          <tr><td>15.50</td><td>$\\frac{3}{25}=0.12$</td><td>1.8600</td></tr>
          <tr><td>16.00</td><td>$\\frac{17}{100}=0.17$</td><td>2.7200</td></tr>
          <tr><td>16.50</td><td>$\\frac{6}{25}=0.24$</td><td>3.9600</td></tr>
          <tr><td>17.00</td><td>$\\frac{11}{50}=0.22$</td><td>3.7400</td></tr>
          <tr><td>17.50</td><td>$\\frac{3}{25}=0.12$</td><td>2.1000</td></tr>
          <tr><td>18.00</td><td>$\\frac{9}{100}=0.09$</td><td>1.6200</td></tr>
          <tr><td><b>Σ</b></td><td><b>1</b></td><td><b>16.6000</b></td></tr>
          </tbody></table></div>
          <p>📐 <b>Fórmula → sustitución:</b> $E[\\bar x]=16.6000$ · $Var(\\bar x)=\\frac{31}{50}=0.62$ · teoría: $Var(\\bar x)=\\frac{\\sigma^2}{n}=\\frac{1.24}{2}=0.62$ ✓.</p>
          <div class="ans on" style="display:block">✅ $E[\\bar x]=16.60=\\mu$ (insesgado) · $Var(\\bar x)=0.62=\\sigma^2/n$ · $\\sigma_{\\bar x}\\approx 0.79$, menor que $\\sigma\\approx 1.11$</div>
          <p>💬 Interpretación: las medias de muestras de dos estudiantes se concentran más cerca de 16.6 que las edades individuales: <b>promediar reduce la variabilidad</b>. La distribución de $\\bar x$ ya tiene forma de montaña aunque la población no la tenga. ✓ Comprobación: las 7 probabilidades de $\\bar x$ suman 1.</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U2 · TEOREMA DEL LÍMITE CENTRAL
   ===================================================================== */
PAGES.push({
  id: 'u2-tlc', u: 'u2', ic: '🎯', t: 'Teorema del Límite Central', kick: 'Unidad 2 · Distribuciones muestrales', title: 'El Teorema del Límite Central',
  lead: 'Comprueba con simulaciones que, sin importar la forma de la población, la media muestral se acerca a una normal; después úsalo para calcular probabilidades de $\\bar X$ y de $\\hat p$.',
  chips: ['tlc', 'errorstd'],
  tabs: [
    { id: 'sim', t: '1 · Simulación', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎲</span>Población y tamaño de muestra ${thBtn('tlc', 'Teoría')}</h3>
        <label class="f">Forma de la población<select id="tl-p">${Object.entries(POPS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('')}</select></label>
        <div class="grid2">${rng1('tl-n', 'Tamaño de muestra $n$', 1, 100, 1, 1)}<label class="f">Número de muestras<select id="tl-b"><option>200</option><option selected>1000</option><option>3000</option></select></label></div>
        <div class="row" style="margin-top:8px"><button class="btn go" data-act="tl-go">🎲 Simular</button><button class="btn" data-act="tl-seq">▶ Recorrer n = 1, 2, 5, 10, 30, 100</button></div><div id="tl-pg" style="margin-top:8px"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📊</span>Resultados</h3><div id="tl-k"></div></div></div>
        <div class="grid2" style="margin-top:18px"><div class="pn rv"><h3><span class="ico">🌍</span>Población</h3><div id="tl-g0" class="sub">Pulsa «Simular».</div></div><div class="pn rv"><h3><span class="ico">📈</span>Distribución de las medias $\\bar x$</h3><div id="tl-g1" class="sub">Pulsa «Simular».</div></div></div>
        <div id="tl-n2" style="margin-top:12px"></div>`;
      let timer = null;
      const run = n => {
        const P = POPS[$('#tl-p', p).value], B = +$('#tl-b', p).value, r = rng((Date.now() & 0xffff) + n), xb = [];
        for (let i = 0; i < B; i++) { let s = 0; for (let j = 0; j < n; j++) s += P.gen(r); xb.push(s / n); }
        const pop = Array.from({ length: 6000 }, () => P.gen(r)), se = P.sd / Math.sqrt(n);
        $('#tl-g0', p).innerHTML = svgHistArr(pop, { range: [P.lo, P.hi], bins: 28, w: 480, h: 220, xt: 'x (una observación)', col: COL.guindaM }) + `<p class="sub">μ = ${fc(P.mu, 3)} · σ = ${fc(P.sd, 3)}</p>`;
        const lo = P.mu - 4.2 * P.sd / Math.sqrt(Math.min(n, 30)) , hi = P.mu + 4.2 * P.sd / Math.sqrt(Math.min(n, 30));
        $('#tl-g1', p).innerHTML = svgHistArr(xb, { range: n === 1 ? [P.lo, P.hi] : [Math.max(lo, P.lo - 1), Math.min(hi, P.hi + 1)], bins: 28, w: 480, h: 220, xt: `media muestral x̄ (n = ${n})`, norm: { mu: P.mu, sd: se } }) + `<p class="sub">Curva coral: $N(\\mu,\\ \\sigma/\\sqrt n)$ teórica.</p>`;
        const m = mean(xb), s = sdPop(xb);
        $('#tl-k', p).innerHTML = `<div class="row"><div class="kpi gd"><small>n</small><b>${n}</b></div><div class="kpi gd"><small>media de las x̄</small><b>${fc(m, 3)}</b></div><div class="kpi gd"><small>μ</small><b>${fc(P.mu, 3)}</b></div></div>
          <div class="row" style="margin-top:6px"><div class="kpi gd"><small>desv. est. de las x̄</small><b>${fc(s, 3)}</b></div><div class="kpi gd"><small>$\\sigma/\\sqrt{n}$ teórico</small><b>${fc(se, 3)}</b></div><div class="kpi gd"><small>sesgo de las x̄</small><b>${fc(skewOf(xb), 2)}</b></div></div>`;
        $('#tl-n2', p).innerHTML = note(`<b>Observa:</b> la media de las $\\bar x$ siempre queda cerca de $\\mu$; su desviación estándar es ≈ $\\sigma/\\sqrt n$ (se reduce al crecer $n$); y la forma se parece cada vez más a la campana (el sesgo se acerca a 0). Una población muy sesgada necesita más $n$ que una simétrica. Los resultados son <b>simulaciones</b>: cambian ligeramente en cada corrida.`, 'tip'); math(p);
      };
      ACT['tl-go'] = () => { clearInterval(timer); run(+$('#tl-n', p).value); };
      ACT['tl-seq'] = () => { clearInterval(timer); const seq = [1, 2, 5, 10, 30, 100]; let i = 0; timer = setInterval(() => { if (!p.isConnected || i >= seq.length) { clearInterval(timer); return; } const n = seq[i++]; $('#tl-n', p).value = n; $('#tl-n-v', p).textContent = n; run(n); }, 1400); };
      $('#tl-n', p).oninput = () => { $('#tl-n-v', p).textContent = $('#tl-n', p).value; };
    } },
    { id: 'med', t: '2 · Probabilidades de la media', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧮</span>Calcular con el TLC ${thBtn('tlc', 'Teoría')}</h3>
        <div class="grid3">${numIn('tm-m', 'Media $\\mu$', 50)}${numIn('tm-s', 'Desv. estándar $\\sigma$', 12, { min: 0.01 })}${numIn('tm-n', 'Tamaño $n$', 36, { min: 1, step: 1 })}</div>
        <div class="row" style="margin-top:6px"><label class="f" style="flex:1">Evento<select id="tm-op"><option value="lt">P(x̄ &lt; a)</option><option value="gt" selected>P(x̄ &gt; a)</option><option value="ab">P(a &lt; x̄ &lt; b)</option></select></label>${numIn('tm-a', 'a', 52)}${numIn('tm-b', 'b', 54)}</div>
        <p class="sub">Valores ilustrativos: cámbialos por los de tu problema. Si la población no es normal, necesitas $n\\ge30$.</p><div id="tm-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">✍️</span>Paso a paso</h3><div id="tm-r"></div></div></div>`;
      const dr = () => {
        const mu = nv(p, 'tm-m'), sd = nv(p, 'tm-s'), n = nv(p, 'tm-n'), a = nv(p, 'tm-a'), b = nv(p, 'tm-b'), op = $('#tm-op', p).value;
        if (!(sd > 0) || !(n >= 1) || [mu, a].some(Number.isNaN)) return;
        const se = sd / Math.sqrt(n), za = (a - mu) / se, zb = (b - mu) / se, lo = op === 'lt' ? -1e9 : a, hi = op === 'gt' ? 1e9 : op === 'lt' ? a : b, P = normP(lo, hi, mu, se);
        $('#tm-g', p).innerHTML = svgBell({ mu, sd: se, shade: [[lo, hi, COL.coral, .55]], k: 3, zlab: false, h: 220, xt: 'x̄' });
        const f = fc;
        $('#tm-r', p).innerHTML = `<ol><li>Parámetros de $\\bar X$: $\\mu_{\\bar X}=${f(mu, 2)}$ y $\\sigma_{\\bar X}=\\dfrac{${f(sd, 2)}}{\\sqrt{${f(n, 0)}}}=${f(se, 4)}$ (error estándar).</li>
          <li>${op === 'lt' ? `$P(\\bar X<${f(a, 2)})=P\\left(Z<\\dfrac{${f(a, 2)}-${f(mu, 2)}}{${f(se, 4)}}\\right)=P(Z<${f(za, 2)})$` : op === 'gt' ? `$P(\\bar X>${f(a, 2)})=P(Z>${f(za, 2)})=1-\\Phi(${f(za, 2)})$` : `$P(${f(a, 2)}<\\bar X<${f(b, 2)})=P(${f(za, 2)}<Z<${f(zb, 2)})=\\Phi(${f(zb, 2)})-\\Phi(${f(za, 2)})$`}</li></ol>
          <div class="ans on" style="display:block">Probabilidad = <b>${f(P, 4)}</b> (${f(P * 100, 2)} %)</div>
          <p class="sub">Compara: para <i>una sola</i> observación, $P(X>${f(a, 2)})$ = ${f(normP(a, 1e9, mu, sd), 4)} (si $X$ fuera normal). El promedio de ${f(n, 0)} datos varía mucho menos que un dato.</p>`; math(p);
      };
      ['tm-m', 'tm-s', 'tm-n', 'tm-op', 'tm-a', 'tm-b'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'pro', t: '3 · Proporción muestral', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🥧</span>Distribución de $\\hat p$ ${thBtn('tlc', 'Teoría')}</h3>
        <div class="grid3">${numIn('tp-p', 'Proporción real $p$', 0.4, { min: 0.001, max: 0.999 })}${numIn('tp-n', 'Tamaño $n$', 100, { min: 1, step: 1 })}${numIn('tp-a', 'Umbral $a$', 0.45, { min: 0, max: 1 })}</div>
        <label class="f">Evento<select id="tp-op"><option value="gt" selected>P(p̂ &gt; a)</option><option value="lt">P(p̂ &lt; a)</option></select></label><div id="tp-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">✍️</span>Paso a paso</h3><div id="tp-r"></div></div></div>`;
      const dr = () => {
        const pr = nv(p, 'tp-p'), n = nv(p, 'tp-n'), a = nv(p, 'tp-a'), op = $('#tp-op', p).value; if (!(pr > 0 && pr < 1) || !(n >= 1) || Number.isNaN(a)) return;
        const q = 1 - pr, se = Math.sqrt(pr * q / n), z = (a - pr) / se, P = op === 'gt' ? 1 - Phi(z) : Phi(z), ok = n * pr >= 10 && n * q >= 10;
        $('#tp-g', p).innerHTML = svgBell({ mu: pr, sd: se, shade: [[op === 'gt' ? a : -1e9, op === 'gt' ? 1e9 : a, COL.coral, .55]], k: 3, zlab: false, h: 220, xt: 'p̂' });
        $('#tp-r', p).innerHTML = `<ol><li>Condición: $np=${fc(n * pr, 2)}$ y $nq=${fc(n * q, 2)}$ ${ok ? '→ ambos ≥ 10 ✔' : '→ <b>alguno es menor que 10: la aproximación normal no es confiable</b>'}.</li>
          <li>$\\hat p\\approx N\\left(p,\\sqrt{pq/n}\\right)$: $\\sigma_{\\hat p}=\\sqrt{\\dfrac{${fc(pr, 3)}\\cdot${fc(q, 3)}}{${fc(n, 0)}}}=${fc(se, 4)}$.</li>
          <li>$z=\\dfrac{${fc(a, 3)}-${fc(pr, 3)}}{${fc(se, 4)}}=${fc(z, 2)}$ → ${op === 'gt' ? `$P(\\hat p>${fc(a, 3)})=1-\\Phi(${fc(z, 2)})$` : `$P(\\hat p<${fc(a, 3)})=\\Phi(${fc(z, 2)})$`}</li></ol>
          <div class="ans on" style="display:block">Probabilidad ≈ <b>${fc(P, 4)}</b></div>${ok ? '' : note('Con $np<10$ ó $nq<10$ conviene usar la binomial exacta.', 'warn')}`; math(p);
      };
      ['tp-p', 'tp-n', 'tp-a', 'tp-op'].forEach(id => $('#' + id, p).oninput = dr); dr();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 2.2 — El TLC en acción y probabilidades de una cola</h3>
          <p><b>Teorema del Límite Central (TLC):</b> para muestras aleatorias de tamaño $n$ grande, la distribución de $\\bar x$ (y de $\\hat p$) es aproximadamente Normal, sin importar la forma de la población, con centro en el parámetro y error estándar que se reduce al crecer $n$ (se divide entre $\\sqrt n$).</p>
          <div class="tw"><table class="tb"><thead><tr><th></th><th>Media muestral x̄</th><th>Proporción muestral p̂</th></tr></thead><tbody>
          <tr><td><b>Centro</b></td><td>$E[\\bar x]=\\mu$</td><td>$E[\\hat p]=p$</td></tr>
          <tr><td><b>Error estándar</b></td><td>$\\sigma_{\\bar x}=\\sigma/\\sqrt n$</td><td>$\\sigma_{\\hat p}=\\sqrt{p(1-p)/n}$</td></tr>
          <tr><td><b>Condición Normal</b></td><td>población normal, o $n\\ge 30$</td><td>$np\\ge 5$ y $n(1-p)\\ge 5$</td></tr>
          <tr><td><b>Estandarizar</b></td><td>$z=(\\bar x-\\mu)/(\\sigma/\\sqrt n)$</td><td>$z=(\\hat p-p)/\\sqrt{p(1-p)/n}$</td></tr>
          </tbody></table></div>
          <p class="sub">Duplicar la precisión (partir el error estándar a la mitad) exige cuadruplicar $n$, porque va con $\\sqrt n$.</p></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — una cola para $\\bar x$</h3>
          <p>Las estaturas de un plantel tienen $\\mu=165$ cm y $\\sigma=8$ cm. Se elige una muestra aleatoria de $n=16$. ¿Cuál es la probabilidad de que su media supere 168 cm?</p>
          <p>📐 <b>Fórmula → sustitución:</b> $\\sigma_{\\bar x}=\\frac{8}{\\sqrt{16}}=\\frac{8}{4}=2$ · $z=\\frac{168-165}{2}=\\frac{3}{2}=1.50$ · $P(\\bar x&gt;168)=1-\\Phi(1.50)=1-0.9332=0.0668$.</p>
          <div class="ans on" style="display:block">✅ $P(\\bar x&gt;168)=0.0668\\approx 0.07$</div>
          <p>💬 Interpretación: solo en 7 de cada 100 muestras de 16 estudiantes la media superaría 168 cm. Para UN estudiante, en cambio, $P(X&gt;168)=1-\\Phi(0.375)\\approx 0.35$: los individuos varían mucho más que las medias.</p></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — una cola para $\\hat p$ (con fracciones)</h3>
          <p>El 30 % del alumnado usa transporte escolar ($p=\\frac{3}{10}$). En una muestra de $n=84$, ¿cuál es la probabilidad de que la proporción muestral sea menor que 0.20?</p>
          <p>📐 <b>Fórmula → sustitución:</b> $\\sigma_{\\hat p}=\\sqrt{\\frac{3}{10}\\cdot\\frac{7}{10}\\cdot\\frac{1}{84}}=\\sqrt{\\frac{21}{100}\\cdot\\frac{1}{84}}=\\sqrt{\\frac{1}{400}}=\\frac{1}{20}=0.05$ · $z=(0.20-0.30)/0.05=-2.00$ · $P(\\hat p&lt;0.20)=\\Phi(-2.00)=0.0228$.</p>
          <div class="ans on" style="display:block">✅ $P(\\hat p&lt;0.20)=0.0228\\approx 0.02$</div>
          <p>✓ Comprobación: por la regla empírica, quedar más de 2 errores estándar por debajo tiene probabilidad $(1-0.9545)/2\\approx 0.0228$ ✓.</p>
          <p class="sub">⚠️ Errores comunes: usar $\\sigma$ en vez de $\\sigma/\\sqrt n$ para probabilidades de $\\bar x$ (el más frecuente de la unidad) y olvidar la raíz: $\\sigma_{\\hat p}=p(1-p)/n$ (sin raíz) daría 0.0025 y un $z$ absurdo de −40.</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U3 · ESTIMACIÓN POR INTERVALOS
   ===================================================================== */
PAGES.push({
  id: 'u3-ic', u: 'u3', ic: '📐', t: 'Estimación e intervalos', kick: 'Unidad 3 · Inferencia estadística', title: 'Estimación puntual y por intervalo',
  lead: 'Estima una media o una proporción, interpreta correctamente el «nivel de confianza» con simulaciones y calcula el tamaño de muestra necesario.',
  chips: ['estimacion', 'ic'],
  tabs: [
    { id: 'tip', t: '1 · Estimar o contrastar', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧭</span>¿Qué tipo de inferencia es? ${thBtn('estimacion', 'Teoría')}</h3><div id="ti-q"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📋</span>Recuerda</h3><ul><li><b>Estimación puntual:</b> un solo número ($\\bar x$ para $\\mu$; $\\hat p$ para $p$).</li><li><b>Estimación por intervalo:</b> un rango con un nivel de confianza.</li><li><b>Contraste de hipótesis:</b> se verifica una afirmación sobre el parámetro.</li></ul>
          <div class="eqbox">Estimador ± margen de error</div></div></div>`;
      quizWidget(p, 'ti-q', [
        ['¿Cuál es la proporción de estudiantes del plantel que usan lentes? (nadie ha afirmado nada, se quiere un valor)', 'e', 'Se desconoce el parámetro y se busca un valor aproximado: estimación.'],
        ['Una empresa asegura que el 90 % de sus focos dura más de 1000 horas; se prueba una muestra para verificarlo', 'c', 'Hay una afirmación que se pone a prueba: contraste de hipótesis.'],
        ['Obtener un rango de valores para el tiempo medio de traslado a la escuela con 95 % de confianza', 'e', 'Es un intervalo de confianza: estimación.'],
        ['Decidir si la media de calificaciones de un grupo es mayor que 8, que es lo que dice el profesor', 'c', 'Se verifica una afirmación sobre μ: contraste.'],
        ['Calcular el promedio de una muestra y usarlo como aproximación de la media poblacional', 'e', 'Estimación puntual.']
      ], 'Estimación', 'Contraste', 'e', 'c');
    } },
    { id: 'cal', t: '2 · Calcular un intervalo', render(p) {
      let mode = 'm';
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧮</span>Intervalo de confianza ${thBtn('ic', 'Teoría')}</h3>
        <div class="row">${seg('icm', [['m', 'Media'], ['p', 'Proporción']], 'm')}</div><div id="ic-in" style="margin-top:8px"></div>
        <label class="f">Nivel de confianza<select id="ic-c"><option value="0.90">90 %</option><option value="0.95" selected>95 %</option><option value="0.99">99 %</option></select></label><div id="ic-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">✍️</span>Paso a paso</h3><div id="ic-r"></div></div></div>`;
      const inputs = () => {
        $('#ic-in', p).innerHTML = mode === 'm' ? `<div class="grid3">${numIn('ic-x', 'Media muestral $\\bar x$', 72.4)}${numIn('ic-s', 'Desv. estándar ($\\sigma$ ó $s$)', 9.5, { min: 0.01 })}${numIn('ic-n', 'Tamaño $n$', 50, { min: 2, step: 1 })}</div>` : `<div class="grid2">${numIn('ic-x', 'Éxitos $x$', 38, { min: 0, step: 1 })}${numIn('ic-n', 'Tamaño $n$', 120, { min: 1, step: 1 })}</div>`;
        ['ic-x', 'ic-s', 'ic-n'].forEach(id => { const e = $('#' + id, p); if (e) e.oninput = dr; }); dr();
      };
      const dr = () => {
        const conf = +$('#ic-c', p).value, n = nv(p, 'ic-n'), x = nv(p, 'ic-x'); if (!(n >= 1) || Number.isNaN(x)) return;
        let r, html;
        if (mode === 'm') {
          const s = nv(p, 'ic-s'); if (!(s > 0) || n < 2) return; r = ciMean(x, s, n, conf);
          html = `<ol><li>$z_{\\alpha/2}=${fc(r.z, 3)}$ (confianza ${fc(conf * 100, 0)} %).</li><li>Error estándar: $\\dfrac{${fc(s, 3)}}{\\sqrt{${fc(n, 0)}}}=${fc(r.se, 4)}$.</li><li>Margen de error: $E=${fc(r.z, 3)}\\cdot${fc(r.se, 4)}=${fc(r.E, 4)}$.</li><li>Intervalo: $${fc(x, 3)}\\pm${fc(r.E, 4)}$.</li></ol>`;
          if (n < 30) html += note('Con $n<30$ este método exige que la población sea aproximadamente normal y que se conozca $\\sigma$; si solo se conoce $s$ debe usarse la distribución $t$ (fuera del alcance de la carta).', 'warn');
        } else {
          if (x > n) return; r = ciProp(x, n, conf);
          html = `<ol><li>$\\hat p=\\dfrac{${fc(x, 0)}}{${fc(n, 0)}}=${fc(r.ph, 4)}$ · $z_{\\alpha/2}=${fc(r.z, 3)}$.</li><li>Error estándar: $\\sqrt{\\dfrac{\\hat p\\hat q}{n}}=\\sqrt{\\dfrac{${fc(r.ph, 4)}\\cdot${fc(1 - r.ph, 4)}}{${fc(n, 0)}}}=${fc(r.se, 4)}$.</li><li>Margen: $E=${fc(r.z, 3)}\\cdot${fc(r.se, 4)}=${fc(r.E, 4)}$.</li><li>Intervalo: $${fc(r.ph, 4)}\\pm${fc(r.E, 4)}$.</li></ol>`;
          if (r.np < 10 || r.nq < 10) html += note(`Condición $n\\hat p\\ge10$ y $n\\hat q\\ge10$ no se cumple ($n\\hat p=${fc(r.np, 1)}$, $n\\hat q=${fc(r.nq, 1)}$): el intervalo normal no es confiable.`, 'warn');
        }
        const pc = mode === 'm' ? 1 : 100;
        html += `<div class="ans on" style="display:block">IC ${fc(conf * 100, 0)} %: <b>(${fc(r.lo * (mode === 'p' ? 1 : 1), 4)} ,  ${fc(r.hi, 4)})</b>${mode === 'p' ? ` &nbsp;≈ (${fc(r.lo * 100, 2)} % , ${fc(r.hi * 100, 2)} %)` : ''}</div>
          <p class="sub">Interpretación: tenemos ${fc(conf * 100, 0)} % de confianza en que el valor real del parámetro está entre esos límites (el método acierta en ${fc(conf * 100, 0)} % de las muestras).</p>`;
        $('#ic-r', p).innerHTML = html;
        $('#ic-g', p).innerHTML = svgBell({ mu: mode === 'm' ? r.xb : r.ph, sd: r.se, shade: [[r.lo, r.hi, COL.coral, .5]], k: 3.5, zlab: false, h: 200, xt: mode === 'm' ? 'x̄' : 'p̂' }) + '<p class="sub">Distribución de $\\bar x$ (o $\\hat p$) con la zona del intervalo.</p>'; math(p);
      };
      $('#ic-c', p).oninput = dr; SEGH.icm = v => { mode = v; inputs(); }; inputs();
    } },
    { id: 'sim', t: '3 · ¿Qué significa 95 %?', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🎲</span>Simulación de intervalos ${thBtn('ic', 'Teoría')}</h3>
        <p>Población normal con $\\mu=100$ y $\\sigma=15$ (conocidos para la simulación). Se toman muestras y se construye un intervalo con cada una. <b>Datos simulados.</b></p>
        <div class="grid3">${numIn('is-n', 'Tamaño $n$', 25, { min: 2, step: 1 })}<label class="f">Confianza<select id="is-c"><option value="0.80">80 %</option><option value="0.90">90 %</option><option value="0.95" selected>95 %</option><option value="0.99">99 %</option></select></label><label class="f">Intervalos<select id="is-k"><option>50</option><option selected>100</option><option>200</option></select></label></div>
        <div class="row" style="margin-top:8px"><button class="btn go" data-act="is-go">🎲 Generar intervalos</button></div></div>
        <div class="pn amber rv"><h3><span class="ico">✅</span>Cobertura</h3><div id="is-k2" class="sub">Pulsa «Generar».</div></div></div>
        <div class="pn rv" style="margin-top:18px"><h3><span class="ico">📏</span>Intervalos (azul = contiene a μ, coral = no lo contiene)</h3><div id="is-g"></div></div><div id="is-nn" style="margin-top:12px"></div>`;
      ACT['is-go'] = () => {
        const n = nv(p, 'is-n'), conf = +$('#is-c', p).value, K = +$('#is-k', p).value; if (!(n >= 2)) return; const r = rng((Date.now() & 0xffff) + 7), z = zCrit(conf), items = [];
        for (let i = 0; i < K; i++) { let s = 0; for (let j = 0; j < n; j++) s += 100 + 15 * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); const xb = s / n, E = z * 15 / Math.sqrt(n); items.push({ lo: xb - E, hi: xb + E, ok: xb - E <= 100 && 100 <= xb + E }); }
        const good = items.filter(i => i.ok).length;
        $('#is-g', p).innerHTML = svgCI(items, 100, { tl: 'μ = 100' });
        $('#is-k2', p).innerHTML = `<div class="row"><div class="kpi gd"><small>Contienen a μ</small><b>${good} de ${K}</b></div><div class="kpi gd"><small>Cobertura observada</small><b>${fc(good / K * 100, 1)} %</b></div><div class="kpi gd"><small>Confianza nominal</small><b>${fc(conf * 100, 0)} %</b></div></div>`;
        $('#is-nn', p).innerHTML = note(`Cada intervalo es distinto porque cada muestra es distinta. El <b>parámetro μ no se mueve</b>: lo que varía es el intervalo. La cobertura observada anda cerca de ${fc(conf * 100, 0)} % (no exactamente: es una simulación). Con más confianza los intervalos son más largos; con mayor $n$, más cortos.`, 'tip'); math(p);
      };
    } },
    { id: 'tam', t: '4 · Tamaño de muestra', render(p) {
      let mode = 'p';
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🔢</span>¿Cuántos datos necesito? ${thBtn('ic', 'Teoría')}</h3>
        <div class="row">${seg('tmo', [['p', 'Proporción'], ['m', 'Media']], 'p')}</div><div id="tz-in" style="margin-top:8px"></div>
        <label class="f">Nivel de confianza<select id="tz-c"><option value="0.90">90 %</option><option value="0.95" selected>95 %</option><option value="0.99">99 %</option></select></label></div>
        <div class="pn amber rv"><h3><span class="ico">✍️</span>Resultado</h3><div id="tz-r"></div></div></div>`;
      const inputs = () => {
        $('#tz-in', p).innerHTML = mode === 'p' ? `<div class="grid2">${numIn('tz-e', 'Margen de error $E$ (ej. 0.03)', 0.03, { min: 0.0001 })}${numIn('tz-p', 'Proporción previa (0.5 si no hay dato)', 0.5, { min: 0.001, max: 0.999 })}</div>` : `<div class="grid2">${numIn('tz-e', 'Margen de error $E$', 2, { min: 0.0001 })}${numIn('tz-s', 'Desv. estándar $\\sigma$', 15, { min: 0.0001 })}</div>`;
        ['tz-e', 'tz-p', 'tz-s'].forEach(id => { const e = $('#' + id, p); if (e) e.oninput = dr; }); dr();
      };
      const dr = () => {
        const conf = +$('#tz-c', p).value, z = zCrit(conf), E = nv(p, 'tz-e'); if (!(E > 0)) return; let n0, f;
        if (mode === 'p') { const pp = nv(p, 'tz-p'); if (!(pp > 0 && pp < 1)) return; n0 = z * z * pp * (1 - pp) / (E * E); f = `n=\\dfrac{z^2\\,pq}{E^2}=\\dfrac{${fc(z, 3)}^2\\cdot${fc(pp, 3)}\\cdot${fc(1 - pp, 3)}}{${fc(E, 4)}^2}`; }
        else { const s = nv(p, 'tz-s'); if (!(s > 0)) return; n0 = (z * s / E) ** 2; f = `n=\\left(\\dfrac{z\\,\\sigma}{E}\\right)^2=\\left(\\dfrac{${fc(z, 3)}\\cdot${fc(s, 3)}}{${fc(E, 4)}}\\right)^2`; }
        $('#tz-r', p).innerHTML = `<div class="eqbox">$${f}=${fc(n0, 3)}$</div><div class="ans on" style="display:block">Se necesitan al menos <b>n = ${Math.ceil(n0 - 1e-9)}</b> (siempre se redondea <b>hacia arriba</b>).</div><p class="sub">Para reducir el margen a la mitad se necesita cuadruplicar $n$. Si no hay dato previo de $p$ se usa $p=0.5$, que da el mayor $n$ posible.</p>`; math(p);
      };
      $('#tz-c', p).oninput = dr; SEGH.tmo = v => { mode = v; inputs(); }; inputs();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 3.1 — Qué significa la confianza</h3>
          <p>Estimar es asignar un valor (estimación puntual: $\\bar x$, $\\hat p$) o un intervalo plausible para el parámetro. Un <b>intervalo de confianza (IC) del 95 %</b> significa que <b>el procedimiento acierta en el 95 % de las muestras repetidas</b>: NO es “95 % de probabilidad de que el parámetro esté en este intervalo concreto”.</p>
          <div class="eqbox">IC media: $\\bar x\\pm z\\cdot(\\sigma/\\sqrt n)$ · IC proporción: $\\hat p\\pm z\\cdot\\sqrt{\\hat p(1-\\hat p)/n}$</div>
          <p class="sub">Componentes: estimador ± margen de error. El margen <b>crece</b> con el nivel de confianza ($z$ mayor) y <b>decrece</b> con $n$ ($\\sqrt n$ en el denominador). Longitud del IC $=2\\times$ margen. Valores críticos usuales: 90 % → 1.645 · 95 % → 1.96 · 99 % → 2.576.</p></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — IC para la proporción (con fracciones)</h3>
          <p>En una encuesta aleatoria a 400 estudiantes, 160 dicen dormir menos de 6 horas. Construye el IC al 95 % para la proporción poblacional.</p>
          <p>📐 <b>Fórmula → sustitución:</b> $\\hat p=\\frac{160}{400}=\\frac{2}{5}=0.40$ · $\\sqrt{\\frac{2}{5}\\cdot\\frac{3}{5}\\cdot\\frac{1}{400}}=\\sqrt{\\frac{6}{10000}}=\\frac{\\sqrt{6}}{100}\\approx 0.0245$ · $E=1.96\\times 0.0245=0.0480$.</p>
          <div class="ans on" style="display:block">✅ IC 95 % para $p\\approx (0.35,\\ 0.45)$: entre 35.20 % y 44.80 %</div>
          <p>Condiciones: $n\\hat p=160\\ge 5$ y $n(1-\\hat p)=240\\ge 5$ ✓.</p></div>
        <div class="pn rv"><h3><span class="ico">📏</span>Tamaño de muestra y caso con $\\sigma$ desconocida</h3>
          <p>📐 <b>Fórmulas:</b> media $n=(z\\cdot\\sigma/E)^2$ · proporción $n=z^2\\cdot p(1-p)/E^2$ (siempre se redondea hacia <b>ARRIBA</b>).</p>
          <p>📐 <b>Sustitución:</b> media: $n=\\left(\\frac{1.96\\cdot 10}{2}\\right)^2=(9.8)^2=96.04\\to 97$ · proporción: $n=\\frac{(1.96)^2(0.5)(0.5)}{(0.05)^2}=\\frac{0.9604}{0.0025}=384.16\\to 385$ (sin información previa se usa $p=0.5$, el caso más desfavorable).</p>
          <div class="ans on" style="display:block">✅ $n=97$ (media, $E=2$, $\\sigma=10$, 95 %) · $n=385$ (proporción, $E=0.05$, 95 %)</div>
          <p>💡 Observa: para reducir el margen de error a la mitad hay que <b>CUADRUPLICAR</b> $n$, porque $E$ depende de $1/\\sqrt n$.</p>
          <p><b>Complemento ($\\sigma$ desconocida, muestra pequeña):</b> se usa $t$ de Student: $IC=\\bar x\\pm t(\\alpha/2, n-1)\\cdot s/\\sqrt n$. Ejemplo: $n=25$, $\\bar x=90$ min, $s=20$ min, 95 % → $gl=24$, $t=2.064$ (tabla $t$ del Apéndice), $\\frac{s}{\\sqrt{n}}=\\frac{20}{5}=4$, $E=2.064\\cdot 4=8.256$ → IC $\\approx (81.74,\\ 98.26)$ minutos. Con $z=1.96$ el margen sería 7.84: el de $t$ (8.26) es un poco mayor, porque además de la muestra se estima $\\sigma$.</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U3 · CONTRASTE DE HIPÓTESIS
   ===================================================================== */
const TAILS = { two: ['bilateral', '\\ne', 'dos colas'], right: ['cola derecha', '>', 'cola derecha'], left: ['cola izquierda', '<', 'cola izquierda'] };
PAGES.push({
  id: 'u3-ht', u: 'u3', ic: '⚖️', t: 'Contraste de hipótesis', kick: 'Unidad 3 · Inferencia estadística', title: 'Contraste de hipótesis',
  lead: 'Plantea $H_0$ y $H_1$, calcula el estadístico de prueba, decide con la región de rechazo o con el valor $p$ y redacta la conclusión.',
  chips: ['hipotesis', 'pvalor'],
  tabs: [
    { id: 'hip', t: '1 · Plantear hipótesis', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">✏️</span>Elige el tipo de contraste ${thBtn('hipotesis', 'Teoría')}</h3><div id="hp-q"></div></div>
        <div class="pn amber rv"><h3><span class="ico">📋</span>Reglas</h3><ul><li>$H_0$ siempre lleva el signo <b>=</b> (el valor que se pone a prueba).</li><li>«Es diferente de» → bilateral ($\\ne$).</li><li>«Es mayor / aumentó / supera» → cola derecha ($>$).</li><li>«Es menor / disminuyó / no llega a» → cola izquierda ($<$).</li></ul></div></div>`;
      quizWidget(p, 'hp-q', [
        ['Un fabricante dice que sus baterías duran 20 h en promedio; un alumno cree que dura <b>menos</b>.', 'left', '$H_0:\\mu=20$, $H_1:\\mu<20$ (cola izquierda).'],
        ['Se afirma que el 30 % de los alumnos usa bicicleta; se sospecha que el porcentaje <b>cambió</b> (no se dice en qué sentido).', 'two', '$H_0:p=0.30$, $H_1:p\\ne0.30$ (bilateral).'],
        ['Una campaña pretende <b>aumentar</b> la proporción de alumnos que reciclan, que antes era 0.25.', 'right', '$H_0:p=0.25$, $H_1:p>0.25$ (cola derecha).'],
        ['Se quiere verificar si la estatura media de un grupo es <b>distinta</b> de 1.65 m.', 'two', '$H_1:\\mu\\ne1.65$ (bilateral).'],
        ['Se sospecha que el tiempo medio de traslado <b>supera</b> los 40 min.', 'right', '$H_1:\\mu>40$ (cola derecha).']
      ], 'Bilateral ≠', 'Cola &gt; / &lt;', 'two', null, { opts: [['two', 'Bilateral (≠)'], ['right', 'Cola derecha (>)'], ['left', 'Cola izquierda (<)']] });
    } },
    { id: 'cal', t: '2 · Probar una hipótesis', render(p) {
      let kind = 'p', tail = 'right';
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">🧪</span>Prueba paso a paso ${thBtn('hipotesis', 'Teoría')}</h3>
        <div class="row">${seg('htk', [['p', 'Proporción'], ['m', 'Media']], 'p')}${seg('htt', [['two', '≠'], ['right', '>'], ['left', '<']], 'right')}</div>
        <div id="ht-in" style="margin-top:8px"></div>
        <label class="f">Nivel de significancia $\\alpha$<select id="ht-a"><option value="0.10">0.10</option><option value="0.05" selected>0.05</option><option value="0.01">0.01</option></select></label><div id="ht-g"></div></div>
        <div class="pn amber rv"><h3><span class="ico">✍️</span>Desarrollo</h3><div id="ht-r"></div></div></div>`;
      const inputs = () => {
        $('#ht-in', p).innerHTML = kind === 'p' ? `<div class="grid3">${numIn('ht-p0', '$p_0$ (valor de $H_0$)', 0.25, { min: 0.001, max: 0.999 })}${numIn('ht-x', 'Éxitos $x$', 36, { min: 0, step: 1 })}${numIn('ht-n', 'Tamaño $n$', 120, { min: 1, step: 1 })}</div>` : `<div class="grid2">${numIn('ht-m0', '$\\mu_0$ (valor de $H_0$)', 40)}${numIn('ht-xb', 'Media muestral $\\bar x$', 42.1)}${numIn('ht-s', 'Desv. estándar ($\\sigma$ ó $s$)', 8, { min: 0.01 })}${numIn('ht-n', 'Tamaño $n$', 49, { min: 2, step: 1 })}</div>`;
        ['ht-p0', 'ht-x', 'ht-n', 'ht-m0', 'ht-xb', 'ht-s'].forEach(id => { const e = $('#' + id, p); if (e) e.oninput = dr; }); dr();
      };
      const dr = () => {
        const al = +$('#ht-a', p).value, n = nv(p, 'ht-n'); if (!(n >= 1)) return; const sg = TAILS[tail][1]; let r, h0, h1, zf, ctx;
        if (kind === 'p') {
          const p0 = nv(p, 'ht-p0'), x = nv(p, 'ht-x'); if (!(p0 > 0 && p0 < 1) || Number.isNaN(x) || x > n) return; r = testProp(x, n, p0, al, tail);
          h0 = `p=${fc(p0, 3)}`; h1 = `p${sg}${fc(p0, 3)}`; zf = `z=\\dfrac{\\hat p-p_0}{\\sqrt{p_0q_0/n}}=\\dfrac{${fc(r.ph, 4)}-${fc(p0, 3)}}{\\sqrt{\\frac{${fc(p0, 3)}\\cdot${fc(1 - p0, 3)}}{${fc(n, 0)}}}}=\\dfrac{${fc(r.ph - p0, 4)}}{${fc(r.se, 4)}}=${fc(r.z, 3)}`;
          ctx = r.np0 < 10 || r.nq0 < 10 ? note(`Condición no satisfecha: $np_0=${fc(r.np0, 1)}$, $nq_0=${fc(r.nq0, 1)}$ (se pide ≥ 10). La aproximación normal no es confiable.`, 'warn') : '';
        } else {
          const m0 = nv(p, 'ht-m0'), xb = nv(p, 'ht-xb'), s = nv(p, 'ht-s'); if (!(s > 0) || [m0, xb].some(Number.isNaN)) return; r = testMean(xb, m0, s, n, al, tail);
          h0 = `\\mu=${fc(m0, 3)}`; h1 = `\\mu${sg}${fc(m0, 3)}`; zf = `z=\\dfrac{\\bar x-\\mu_0}{\\sigma/\\sqrt n}=\\dfrac{${fc(xb, 3)}-${fc(m0, 3)}}{${fc(s, 3)}/\\sqrt{${fc(n, 0)}}}=\\dfrac{${fc(xb - m0, 4)}}{${fc(r.se, 4)}}=${fc(r.z, 3)}`;
          ctx = n < 30 ? note('Con $n<30$ se requiere población normal y $\\sigma$ conocida; si solo se conoce $s$, usa la distribución $t$ (fuera de la carta).', 'warn') : '';
        }
        const zc = r.zc, shade = tail === 'two' ? [[-1e9, -Math.abs(zc), COL.coral, .6], [Math.abs(zc), 1e9, COL.coral, .6]] : tail === 'right' ? [[zc, 1e9, COL.coral, .6]] : [[-1e9, zc, COL.coral, .6]];
        $('#ht-g', p).innerHTML = svgBell({ mu: 0, sd: 1, shade, marks: [r.z], k: 3.6, zlab: false, h: 210, xt: 'z' }) + '<p class="sub">Coral: región de rechazo · línea punteada: $z$ calculado.</p>';
        const crit = tail === 'two' ? `\\pm${fc(Math.abs(zc), 3)}` : fc(zc, 3);
        $('#ht-r', p).innerHTML = `<ol><li><b>Hipótesis:</b> $H_0:${h0}$ · $H_1:${h1}$ (${TAILS[tail][0]}).</li><li><b>Significancia:</b> $\\alpha=${fc(al, 2)}$.</li><li><b>Estadístico:</b> $${zf}$.</li>
          <li><b>Valor crítico:</b> $z_c=${crit}$ → se rechaza $H_0$ si ${tail === 'two' ? '$|z|>' + fc(Math.abs(zc), 3) + '$' : tail === 'right' ? '$z>' + fc(zc, 3) + '$' : '$z<' + fc(zc, 3) + '$'}.</li>
          <li><b>Valor p:</b> $${tail === 'two' ? '2P(Z>|z|)' : tail === 'right' ? 'P(Z>z)' : 'P(Z<z)'}=${fc(r.pv, 4)}$ ${r.pv <= al ? '≤' : '>'} $${fc(al, 2)}$.</li></ol>
          <div class="ans on" style="display:block">${r.rej ? `<b>Se rechaza $H_0$.</b> Con $\\alpha=${fc(al, 2)}$ hay evidencia suficiente a favor de $H_1$.` : `<b>No se rechaza $H_0$.</b> Con $\\alpha=${fc(al, 2)}$ la muestra no da evidencia suficiente contra $H_0$ (no prueba que $H_0$ sea cierta).`}</div>${ctx}`; math(p);
      };
      $('#ht-a', p).oninput = dr; SEGH.htk = v => { kind = v; inputs(); }; SEGH.htt = v => { tail = v; dr(); }; inputs();
    } },
    { id: 'err', t: '3 · Errores y valor p', render(p) {
      p.innerHTML = `<div class="gside"><div class="pn rv"><h3><span class="ico">⚠️</span>Errores tipo I y II ${thBtn('hipotesis', 'Teoría')}</h3>
        <table class="tb"><thead><tr><th></th><th>$H_0$ es verdadera</th><th>$H_0$ es falsa</th></tr></thead><tbody><tr><td><b>Rechazo $H_0$</b></td><td class="bad">Error tipo I<br>prob. $=\\alpha$</td><td class="good">Decisión correcta</td></tr><tr><td><b>No rechazo $H_0$</b></td><td class="good">Decisión correcta</td><td class="bad">Error tipo II<br>prob. $=\\beta$</td></tr></tbody></table>
        <p class="sub">$\\alpha$ lo elige quien hace el estudio. Para un mismo $n$, bajar $\\alpha$ tiende a subir $\\beta$; aumentar $n$ reduce ambos.</p></div>
        <div class="pn amber rv"><h3><span class="ico">🔬</span>Explora el valor $p$ ${thBtn('pvalor', 'Teoría')}</h3>
          <div class="grid2">${rng1('ev-z', 'Estadístico $z$', -4, 4, 1.8, 0.05)}<div class="f">Tipo ${seg('evt', [['two', '≠'], ['right', '>'], ['left', '<']], 'right')}</div></div><label class="f">$\\alpha$<select id="ev-a"><option>0.10</option><option selected>0.05</option><option>0.01</option></select></label><div id="ev-g"></div><div id="ev-r"></div></div></div>`;
      let tail = 'right';
      const dr = () => {
        const z = +$('#ev-z', p).value, al = +$('#ev-a', p).value; $('#ev-z-v', p).textContent = z; const pv = pValue(z, tail), zc = critZ(al, tail);
        const sh = tail === 'two' ? [[-1e9, -Math.abs(z), COL.coral, .55], [Math.abs(z), 1e9, COL.coral, .55]] : tail === 'right' ? [[z, 1e9, COL.coral, .55]] : [[-1e9, z, COL.coral, .55]];
        $('#ev-g', p).innerHTML = svgBell({ mu: 0, sd: 1, shade: sh, marks: [z], k: 3.6, zlab: false, h: 200, xt: 'z' });
        $('#ev-r', p).innerHTML = `<div class="ans on" style="display:block">Valor $p$ = <b>${fc(pv, 4)}</b> (área guinda) · $z_c=${tail === 'two' ? '\\pm' + fc(Math.abs(zc), 3) : fc(zc, 3)}$ → ${pv <= al ? '<b>se rechaza $H_0$</b>' : '<b>no se rechaza $H_0$</b>'}</div><p class="sub">Ambos criterios (valor crítico y valor $p$) siempre dan la misma decisión.</p>`; math(p);
      };
      $('#ev-z', p).oninput = dr; $('#ev-a', p).oninput = dr; SEGH.evt = v => { tail = v; dr(); }; dr();
    } },
    { id: 'prof', t: '🔎 Profundización', render(p) {
      p.innerHTML = `<div class="stack">
        <div class="pn rv"><h3><span class="ico">📘</span>Profundización 3.2 — Hipótesis en 5 pasos, unilaterales y bilaterales</h3>
          <p>Un contraste enfrenta $H_0$ (hipótesis nula: el valor de referencia, “sin efecto”) contra $H_1$ (alternativa). Se calcula el estadístico de prueba estandarizando el estimador bajo $H_0$ y se rechaza $H_0$ si cae en la región de rechazo (probabilidad $\\alpha$ bajo $H_0$, típicamente 0.05) o, equivalente, si el valor $p&lt;\\alpha$. <b>No rechazar $H_0$ NO demuestra que $H_0$ sea verdadera.</b></p>
          <div class="tw"><table class="tb"><thead><tr><th>Afirmación en el problema</th><th>H₀</th><th>H₁</th><th>Tipo de prueba</th></tr></thead><tbody>
          <tr><td>“es diferente de”, “ha cambiado”</td><td>$\\mu=\\mu_0$</td><td>$\\mu\\ne\\mu_0$</td><td>bilateral (2 colas)</td></tr>
          <tr><td>“es mayor que”, “aumentó”, “supera”</td><td>$\\mu=\\mu_0$ (o $\\mu\\le\\mu_0$)</td><td>$\\mu&gt;\\mu_0$</td><td>unilateral derecha</td></tr>
          <tr><td>“es menor que”, “disminuyó”</td><td>$\\mu=\\mu_0$ (o $\\mu\\ge\\mu_0$)</td><td>$\\mu&lt;\\mu_0$</td><td>unilateral izquierda</td></tr>
          </tbody></table></div>
          <div class="tw"><table class="tb"><thead><tr><th>Valor crítico z</th><th>α = 0.10</th><th>α = 0.05</th><th>α = 0.01</th></tr></thead><tbody>
          <tr><td><b>Bilateral (±)</b></td><td>1.645</td><td>1.960</td><td>2.576</td></tr>
          <tr><td><b>Unilateral derecha</b></td><td>1.282</td><td>1.645</td><td>2.326</td></tr>
          <tr><td><b>Unilateral izquierda</b></td><td>−1.282</td><td>−1.645</td><td>−2.326</td></tr>
          </tbody></table></div>
          <p><b>Procedimiento en 5 pasos (úsalo siempre):</b> 1. Hipótesis: $H_0$ y $H_1$ (con el parámetro, nunca con $\\bar x$ o $\\hat p$). 2. Nivel $\\alpha$ y tipo de prueba → valor crítico. 3. Estadístico de prueba: $z=$ (estimador − valor de $H_0$)/error estándar. 4. Decisión: ¿cae en la región de rechazo? o ¿valor $p&lt;\\alpha$? 5. Conclusión en el contexto, con lenguaje cuidadoso.</p></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — unilateral derecha para la media</h3>
          <p>Un taller de técnicas de estudio dice que aumenta el promedio, que antes era $\\mu=7.0$ con $\\sigma=1.2$. Una muestra de $n=36$ egresados del taller tuvo $\\bar x=7.42$. ¿Hay evidencia al 5 %?</p>
          <p>📐 <b>Fórmula → sustitución:</b> $\\frac{\\sigma}{\\sqrt{n}}=\\frac{1.2}{\\sqrt{36}}=\\frac{1.2}{6}=0.2$ · $z=\\frac{7.42-7.0}{0.2}=\\frac{0.42}{0.2}=2.10$.</p>
          <p>Paso 1: $H_0:\\mu=7.0$ contra $H_1:\\mu&gt;7.0$ (“aumenta” → unilateral derecha). Paso 2: $\\alpha=0.05$ → crítico $z=1.645$. Paso 4: $2.10&gt;1.645$ → se rechaza $H_0$; valor $p=P(Z&gt;2.10)=1-0.9821=0.0179&lt;0.05$ ✓.</p>
          <div class="ans on" style="display:block">✅ Se rechaza $H_0$ ($z=2.10$, valor $p\\approx 0.02$): hay evidencia de que el promedio de quienes toman el taller es mayor que 7.0.</div></div>
        <div class="pn rv"><h3><span class="ico">✏️</span>Ejemplo — unilateral izquierda para la proporción</h3>
          <p>Una cafetería afirma que al menos 60 % del alumnado está satisfecho. En una muestra aleatoria de 150, 81 dijeron estar satisfechos. ¿Hay evidencia al 5 % de que la proporción es menor?</p>
          <p>📐 <b>Fórmula → sustitución:</b> $\\hat p=\\frac{81}{150}=\\frac{27}{50}=0.54$ · $\\sqrt{\\frac{0.6\\cdot 0.4}{150}}=\\sqrt{0.0016}=0.04$ · $z=(0.54-0.60)/0.04=-1.50$.</p>
          <p>Paso 1: $H_0:p=0.60$ contra $H_1:p&lt;0.60$ (unilateral izquierda); $\\alpha=0.05$ → crítico −1.645. Condiciones con $p_0$: $150(0.6)=90\\ge 5$ y $150(0.4)=60\\ge 5$ ✓. Paso 4: −1.50 no es menor que −1.645 (valor $p=\\Phi(-1.50)=0.0668&gt;0.05$) → <b>NO</b> se rechaza $H_0$.</p>
          <div class="ans on" style="display:block">✅ No se rechaza $H_0$ ($z=-1.50$, valor $p\\approx 0.07$)</div>
          <div class="tw"><table class="tb"><thead><tr><th>Decisión \\ Realidad</th><th>H₀ verdadera</th><th>H₀ falsa</th></tr></thead><tbody>
          <tr><td><b>Rechazar H₀</b></td><td>Error Tipo I (prob. α)</td><td>Decisión correcta (potencia)</td></tr>
          <tr><td><b>No rechazar H₀</b></td><td>Decisión correcta</td><td>Error Tipo II (prob. β)</td></tr>
          </tbody></table></div>
          <p class="sub">⚠️ Errores comunes: decir “se acepta $H_0$ y quedó demostrado”; elegir la dirección de $H_1$ DESPUÉS de ver los datos; escribir las hipótesis con el estimador ($H_0:\\bar x=\\dots$).</p></div>
      </div>`;
    } }
  ]
});

'use strict';
/* =====================================================================
   U4 · BANCO DE PROBLEMAS (tus ejercicios, con solución paso a paso)
   ===================================================================== */
const bankIds = (grp, filt) => BANK.filter(e => e.grp === grp && (!filt || filt(e))).map(e => e.id);
const bankTab = (id, t, ids, intro) => ({
  id, t, render(p) {
    const n = ids().length, parts = sum(ids().map(i => BANK.find(e => e.id === i).parts.length));
    p.innerHTML = `<div class="pn amber rv" style="margin-bottom:14px"><h3><span class="ico">🙈</span>${t}</h3><p>${intro}</p><p class="sub"><b>${n}</b> problemas · <b>${parts}</b> incisos. Pulsa <i>Ver paso a paso</i> en cada inciso; todas las respuestas se calculan por código.</p></div>${exList(ids())}`; math(p);
  }
});
PAGES.push({
  id: 'u4-banco', u: 'u4', ic: '📚', t: 'Banco de problemas', kick: 'Problemas · tus ejercicios resueltos', title: 'Banco de problemas',
  lead: 'Los ejercicios del cuadernillo y de tus problemarios, ahora con solución paso a paso revisada.',
  chips: ['fdp', 'esperanza', 'binomial', 'poisson'],
  tabs: [
    bankTab('fdp', 'FDP y variable aleatoria', () => [...bankIds('fdp'), ...bankIds('rev')], 'Ejemplos, tarea de FDP (5–14) y el repaso de la Unidad 1. La media, la varianza y la desviación estándar se obtienen de la tabla de la FDP.'),
    bankTab('esp', 'Esperanza matemática', () => bankIds('esp'), 'Problemas 15 a 32 del cuadernillo: juegos de azar, rifas, decisiones y FDP con valores monetarios.'),
    bankTab('bin', 'Binomial (25 ejercicios)', () => bankIds('bin', e => /^\d+$/.test(String(e.n))), 'Lista «Ejercicios de la distribución binomial». Siempre: identifica éxito, $n$, $p$, y aplica $P(X=x)=\\binom nx p^xq^{n-x}$.'),
    bankTab('prb', 'Problemario binomial', () => bankIds('bin', e => /^P/.test(String(e.n))), 'Problemario de abril 2025 (versión con cambios de datos respecto a la lista anterior).'),
    bankTab('poi', 'Poisson (complemento)', () => bankIds('poi'), 'Complemento: la carta 2024 no incluye Poisson, pero tu problemario sí. Cuando el modelo exacto es binomial, se compara con la aproximación.')
  ]
});

'use strict';
const R_ = String.raw;
const DL = [{ t: 'Formulario (PDF)', href: 'PDF/est2_formulario.pdf', pri: 1 }, { t: 'Ejercicios sin solución (PDF)', href: 'PDF/est2_ejercicios.pdf' }];
const FM = [
  { t: 'Variable aleatoria y FDP', ic: '🎯', c: '#1c7ed6', p: '#e7f1fb', f: [
    ['Función de probabilidad', R_`f(x)=P(X=x)`, '$X$: función del espacio muestral a los reales.'],
    ['Condiciones de una FDP', R_`0\le f(x)\le1\qquad \sum f(x)=1`],
    ['Acumulada', R_`F(x)=P(X\le x)=\sum_{t\le x}f(t)`],
    ['Salto de la acumulada', R_`P(X=x_k)=F(x_k)-F(x_{k-1})`]] },
  { t: 'Esperanza y varianza', ic: '⚖️', c: '#7048e8', p: '#efeafc', f: [
    ['Esperanza (media)', R_`\mu=E(X)=\sum x_i\,P(x_i)`],
    ['Con ganancias', R_`E=\sum g(x)\,P(x)`, 'Juego justo: $E=0$.'],
    ['Varianza', R_`\sigma^2=\sum (x_i-\mu)^2P(x_i)`],
    ['Varianza (forma corta)', R_`\sigma^2=\sum x_i^2P(x_i)-\mu^2=E(X^2)-\mu^2`],
    ['Desviación estándar', R_`\sigma=\sqrt{\sigma^2}`],
    ['Con frecuencias (aparece N)', R_`\mu=\frac{\sum x_if_i}{N}\qquad \sigma^2=\frac{\sum f_i(x_i-\mu)^2}{N}`, 'Con $P(x_i)=f_i/N$ ya no se divide entre $N$.']] },
  { t: 'Álgebra y conteo', ic: '🧩', c: '#0c8599', p: '#e3fafc', f: [
    ['Binomio al cuadrado', R_`(a\pm b)^2=a^2\pm2ab+b^2`],
    ['Combinaciones', R_`\binom nx=\frac{n!}{x!\,(n-x)!}`, R_`Propiedad: $\binom nx=\binom n{n-x}$.`],
    ['Teorema del binomio', R_`(p+q)^n=\sum_{x=0}^{n}\binom nx p^xq^{n-x}=1`]] },
  { t: 'Binomial', ic: '🪙', c: '#f08c00', p: '#fff4e0', f: [
    ['Probabilidad binomial', R_`P(X=x)=\binom nx p^x q^{\,n-x},\quad q=1-p`, '$n$ ensayos independientes, dos resultados, $p$ constante.'],
    ['Parámetros', R_`\mu=np\qquad \sigma^2=npq\qquad \sigma=\sqrt{npq}`],
    ['Un ensayo (Bernoulli)', R_`\mu=p\qquad \sigma^2=pq`],
    ['Al menos uno', R_`P(X\ge1)=1-q^n`]] },
  { t: 'Poisson', ic: '📨', c: '#2f9e44', p: '#e6f6ea', f: [
    ['Probabilidad de Poisson', R_`P(X=x)=\frac{e^{-\lambda}\lambda^x}{x!}`],
    ['Parámetros', R_`\mu=\sigma^2=\lambda`],
    ['Aproximación a la binomial', R_`\lambda=np`, '$n$ grande y $p$ pequeña.']] },
  { t: 'Normal', ic: '🔔', c: '#e03131', p: '#fdeaea', f: [
    ['Estandarización', R_`Z=\frac{X-\mu}{\sigma}`],
    ['Probabilidad entre dos valores', R_`P(a<X<b)=\Phi(z_b)-\Phi(z_a)`],
    ['Simetría', R_`\Phi(-z)=1-\Phi(z)`],
    ['Regla empírica', R_`\mu\pm\sigma\approx68\%\quad \mu\pm2\sigma\approx95\%\quad \mu\pm3\sigma\approx99.7\%`]] },
  { t: 'Muestreo e inferencia', ic: '🧪', c: '#495057', p: '#f1f3f5', f: [
    ['Error estándar', R_`\mu_{\bar X}=\mu\qquad \sigma_{\bar X}=\frac{\sigma}{\sqrt n}`, R_`TLC: $\bar X\approx N(\mu,\sigma/\sqrt n)$ si $n\ge30$.`],
    ['Proporción muestral', R_`\hat p\approx N\!\left(p,\sqrt{\frac{pq}{n}}\right)`, R_`Si $np\ge10$ y $nq\ge10$.`],
    ['IC para la media', R_`\bar x\pm z_{\alpha/2}\frac{\sigma}{\sqrt n}`, '$z$: 90 % → 1.645 · 95 % → 1.960 · 99 % → 2.576.'],
    ['IC para la proporción', R_`\hat p\pm z_{\alpha/2}\sqrt{\frac{\hat p\hat q}{n}}`],
    ['Tamaño de muestra', R_`n=\left(\frac{z\sigma}{E}\right)^2\qquad n=\frac{z^2pq}{E^2}`, 'Se redondea hacia arriba.'],
    ['Estadístico de prueba', R_`z=\frac{\bar x-\mu_0}{\sigma/\sqrt n}\qquad z=\frac{\hat p-p_0}{\sqrt{p_0q_0/n}}`, R_`Se rechaza $H_0$ si $p\le\alpha$.`]] }
];
/* ===== Formulario por secciones (cards + sombras) y descargas PDF ===== */
function formHTML() {
  const chips = `<div class="fm-bar"><div class="fm-chips"><button class="chip on" data-act="fmf" data-s="*">Todas</button>${FM.map((s, i) => `<button class="chip" data-act="fmf" data-s="${i}" style="--fc:${s.c}">${s.ic} ${s.t}</button>`).join('')}</div>
    <div class="fm-dl">${DL.map(d => `<a class="btn sm${d.pri ? ' pri' : ''}" href="${d.href}" download target="_blank" rel="noopener">⬇ ${d.t}</a>`).join('')}</div></div>`;
  const secs = FM.map((s, i) => `<section class="fsec" data-s="${i}" style="--fc:${s.c};--fp:${s.p}"><h4 class="fsec-h"><span>${s.ic}</span>${s.t}</h4><div class="fgrid">${s.f.map((f, k) => `<article class="fcard" style="--i:${k}"><b>${f[0]}</b><div class="fx">$$${f[1]}$$</div>${f[2] ? `<p class="sub">${f[2]}</p>` : ''}</article>`).join('')}</div></section>`).join('');
  return chips + `<p class="sub">📎 Los archivos PDF (Formulario y Ejercicios) deben acompañar a este HTML en la carpeta <b>PDF/</b>; si abres solo el HTML, los botones de descarga no funcionarán.</p><div class="fm-wrap">${secs}</div>`;
}
ACT.fmf = el => { const s = el.dataset.s; $$('.fm-chips .chip').forEach(c => c.classList.toggle('on', c === el)); $$('.fsec').forEach(x => x.hidden = !(s === '*' || x.dataset.s === s)); };

'use strict';
/* =====================================================================
   FORMULARIO y NOTAS DE REVISIÓN (ventanas)
   ===================================================================== */
const FORMULARIO = `
<div class="grid2" style="gap:14px">
<div class="pn flat"><h4>Variable aleatoria discreta y FDP</h4>
<p>$f(x)=P(X=x)$, $\\ 0\\le f(x)\\le1$, $\\ \\sum f(x)=1$.</p><p>Acumulada: $F(x)=P(X\\le x)=\\sum_{t\\le x}f(t)$; $\\ P(X=x_k)=F(x_k)-F(x_{k-1})$.</p></div>
<div class="pn flat"><h4>Esperanza, varianza y desviación</h4>
<p>$\\mu=E(X)=\\sum x\\,P(x)$</p><p>$\\sigma^2=\\sum (x-\\mu)^2P(x)=E(X^2)-\\mu^2$, con $E(X^2)=\\sum x^2P(x)$</p><p>$\\sigma=\\sqrt{\\sigma^2}$. Con una ganancia $g(x)$: $E=\\sum g(x)P(x)$. Juego justo: $E=0$.</p></div>
<div class="pn flat"><h4>Binomial $X\\sim B(n,p)$</h4>
<p>$P(X=x)=\\binom nx p^xq^{n-x}$, $\\ q=1-p$</p><p>$\\mu=np,\\ \\ \\sigma^2=npq,\\ \\ \\sigma=\\sqrt{npq}$</p><p class="sub">Condiciones: $n$ ensayos independientes, dos resultados, $p$ constante.</p></div>
<div class="pn flat"><h4>Poisson (complemento)</h4>
<p>$P(X=x)=\\dfrac{e^{-\\lambda}\\lambda^x}{x!}$, $\\ \\mu=\\sigma^2=\\lambda$</p><p>Aproxima a la binomial si $n$ es grande y $p$ pequeña: $\\lambda=np$.</p></div>
<div class="pn flat"><h4>Normal</h4>
<p>$X\\sim N(\\mu,\\sigma)$; $\\ Z=\\dfrac{X-\\mu}{\\sigma}$; $\\ P(a<X<b)=\\Phi(z_b)-\\Phi(z_a)$; $\\ \\Phi(-z)=1-\\Phi(z)$.</p><p>Regla empírica: $\\mu\\pm\\sigma\\approx68\\%$, $\\mu\\pm2\\sigma\\approx95\\%$, $\\mu\\pm3\\sigma\\approx99.7\\%$.</p></div>
<div class="pn flat"><h4>Distribución muestral (TLC)</h4>
<p>$\\mu_{\\bar X}=\\mu$, $\\ \\sigma_{\\bar X}=\\dfrac{\\sigma}{\\sqrt n}$ ; $\\ \\bar X\\approx N\\!\\left(\\mu,\\dfrac{\\sigma}{\\sqrt n}\\right)$ si $n\\ge30$.</p><p>$\\hat p\\approx N\\!\\left(p,\\sqrt{\\dfrac{pq}{n}}\\right)$ si $np\\ge10$ y $nq\\ge10$.</p></div>
<div class="pn flat"><h4>Intervalos de confianza</h4>
<p>Media: $\\bar x\\pm z_{\\alpha/2}\\dfrac{\\sigma}{\\sqrt n}$ · Proporción: $\\hat p\\pm z_{\\alpha/2}\\sqrt{\\dfrac{\\hat p\\hat q}{n}}$</p><p>$z_{\\alpha/2}$: 90 % → 1.645 · 95 % → 1.960 · 99 % → 2.576.</p><p>Tamaño de muestra: $n=\\left(\\dfrac{z\\sigma}{E}\\right)^2$ · $n=\\dfrac{z^2pq}{E^2}$ (redondear hacia arriba).</p></div>
<div class="pn flat"><h4>Contraste de hipótesis</h4>
<p>$z=\\dfrac{\\bar x-\\mu_0}{\\sigma/\\sqrt n}$ · $z=\\dfrac{\\hat p-p_0}{\\sqrt{p_0q_0/n}}$</p><p>Valor $p$: cola derecha $P(Z\\ge z)$, izquierda $P(Z\\le z)$, bilateral $2P(Z\\ge|z|)$. Se rechaza $H_0$ si $p\\le\\alpha$.</p><p>Error tipo I: rechazar $H_0$ verdadera (prob. $\\alpha$). Error tipo II: no rechazar $H_0$ falsa (prob. $\\beta$).</p></div>
</div>`;


'use strict';
/* =====================================================================
   ARRANQUE
   ===================================================================== */
/* ---------- Tabla z (área a la izquierda, Φ(z)) calculada con el modelo exacto ---------- */
function zTableHTML() {
  const cols = Array.from({ length: 10 }, (_, j) => j / 100);
  const head = ['z', ...cols.map(c => c.toFixed(2).slice(1) || '.00')];
  const rows = Array.from({ length: 35 }, (_, i) => { const z0 = i / 10; return tr([`<b>${z0.toFixed(1)}</b>`, ...cols.map(c => { const v = Phi(z0 + c); return `<span title="Φ(${(z0 + c).toFixed(2)})">${v.toFixed(4)}</span>`; })]); });
  return `<p class="sub">Área bajo la curva normal estándar <b>a la izquierda</b> de $z$: $\\Phi(z)=P(Z\\le z)$. Para $z$ negativo usa la simetría: $\\Phi(-z)=1-\\Phi(z)$. Se lee el renglón (z con un decimal) y la columna (segundo decimal). Valores calculados con el modelo normal exacto.</p>
    <div class="tw"><table class="tb ztab"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>
    <div class="tip">Ejemplo: $P(Z\\le 1.96)$ → renglón 1.9, columna .06 → <b>0.9750</b>. Por eso $z_{0.975}=1.96$ deja 95 % al centro.</div>`;
}
ACT.tablaz = () => openModal('Tabla de la normal estándar (z)', zTableHTML(), true);
ACT.formulas = () => openModal('Formulario por secciones', formHTML(), true);

/* ---------- Apéndice · Tablas de referencia (v2, generadas por JS) ---------- */
const T_CRIT = [[1, 6.314, 12.706, 63.657], [2, 2.920, 4.303, 9.925], [5, 2.015, 2.571, 4.032], [10, 1.812, 2.228, 3.169], [15, 1.753, 2.131, 2.947], [20, 1.725, 2.086, 2.845], [24, 1.711, 2.064, 2.797], [30, 1.697, 2.042, 2.750], ['∞', 1.645, 1.960, 2.576]];
function apxSegVal(segId, def) { const b = $('#dlg-b'); const on = b ? $('.seg[data-seg="' + segId + '"] button.on', b) : null; return on ? +on.dataset.v : def; }
function apxPVal(id, def) { const b = $('#dlg-b'); const el = b ? $('#' + id, b) : null; const v = el ? parseFloat(el.value) : def; return (isFinite(v) && v > 0 && v < 1) ? v : def; }
function apxBinRows(n, p, cum, markK) {
  const rows = [];
  for (let k = 0; k <= n; k++) { const v = cum ? binCdf(n, k, p) : binPmf(n, k, p); const mark = (markK != null && k === markK); rows.push(tr([mark ? `<b>★ ${k}</b>` : `<b>${k}</b>`, fc(v, 4), fc(v * 100, 2) + ' %'], mark ? 'hl' : '')); }
  return rows;
}
function apxDrawBin(suf) {
  const b = $('#dlg-b'); if (!b) return;
  const n = apxSegVal('apx' + suf + '-n', 10), p = apxPVal('apx' + suf + '-p', suf === '2' ? 0.3 : 0.5);
  const cum = suf === '2';
  const el = $('#apx' + suf + '-t', b); if (!el) return;
  el.innerHTML = `<p class="sub">$X\\sim B(${n}, ${fc(p, 2)})$ · $q=1-p=${fc(1 - p, 2)}$ · $\\mu=np=${fc(n * p, 2)}$ · $\\sigma=\\sqrt{npq}=${fc(Math.sqrt(n * p * (1 - p)), 2)}$</p>` + tbl([cum ? 'k · P(X ≤ k)' : 'k · P(X = k)', 'Probabilidad', '%'], apxBinRows(n, p, cum, (cum && n === 10 && Math.abs(p - 0.3) < 1e-9) ? 2 : null));
  math(el);
}
function apxDrawInv() {
  const b = $('#dlg-b'); if (!b) return;
  const el = $('#apx-inv', b); if (!el) return;
  const a = apxPVal('apx-area', 0.95);
  const z = zInv(a);
  el.innerHTML = `<div class="ans on" style="display:block">$\\Phi(z)=${fc(a, 4)}\\ \\Rightarrow\\ z=${fc(z, 4)}$</div><p class="sub">Para un intervalo central del 95 % busca el área 0.975 → $z=1.96$. Para el percentil 90 busca 0.90 → $z\\approx 1.28$.</p>`;
  math(el);
}
function apxRandTable() {
  const r = rng(2026); const rows = [];
  for (let i = 0; i < 10; i++) { const cells = []; for (let j = 0; j < 10; j++) cells.push(String(Math.floor(r() * 100)).padStart(2, '0')); rows.push(tr([`<b>${i + 1}</b>`, ...cells])); }
  return tbl(['Renglón', ...Array.from({ length: 10 }, (_, j) => 'C' + (j + 1))], rows);
}
function apxCombTable() {
  const head = ['n \\ k', ...Array.from({ length: 11 }, (_, j) => String(j))];
  const rows = [];
  for (let n = 0; n <= 10; n++) { const cells = [`<b>${n}</b>`]; for (let k = 0; k <= 10; k++) cells.push(k <= n ? String(nCr(n, k)) : '—'); rows.push(tr(cells)); }
  return tbl(head, rows);
}
/* ---------- ítem 9: Tablas exactas del Word (Apéndice del plan, solo Estadística II) ---------- */
const WORD_T = {"A1_n5": [["k", "p = 0,10", "p = 0,25", "p = 0,30", "p = 0,50", "p = 0,70"], ["0", "0.5905", "0.2373", "0.1681", "0.0312", "0.0024"], ["1", "0.3281", "0.3955", "0.3601", "0.1562", "0.0284"], ["2", "0.0729", "0.2637", "0.3087", "0.3125", "0.1323"], ["3", "0.0081", "0.0879", "0.1323", "0.3125", "0.3087"], ["4", "0.0005", "0.0146", "0.0283", "0.1562", "0.3601"], ["5", "0.0000", "0.0010", "0.0024", "0.0312", "0.1681"]], "A1_n10": [["k", "p = 0,10", "p = 0,25", "p = 0,30", "p = 0,50", "p = 0,70"], ["0", "0.3487", "0.0563", "0.0282", "0.0010", "0.0000"], ["1", "0.3874", "0.1877", "0.1211", "0.0098", "0.0001"], ["2", "0.1937", "0.2816", "0.2335", "0.0439", "0.0014"], ["3", "0.0574", "0.2503", "0.2668", "0.1172", "0.0090"], ["4", "0.0112", "0.1460", "0.2001", "0.2051", "0.0368"], ["5", "0.0015", "0.0584", "0.1029", "0.2461", "0.1029"], ["6", "0.0001", "0.0162", "0.0368", "0.2051", "0.2001"], ["7", "0.0000", "0.0031", "0.0090", "0.1172", "0.2668"], ["8", "0.0000", "0.0004", "0.0014", "0.0439", "0.2335"], ["9", "0.0000", "0.0000", "0.0001", "0.0098", "0.1211"], ["10", "0.0000", "0.0000", "0.0000", "0.0010", "0.0282"]], "A2_n10": [["k", "p = 0,10", "p = 0,25", "p = 0,30", "p = 0,50"], ["0", "0.3487", "0.0563", "0.0282", "0.0010"], ["1", "0.7361", "0.2440", "0.1493", "0.0107"], ["2", "0.9298", "0.5256", "0.3828", "0.0547"], ["3", "0.9872", "0.7759", "0.6496", "0.1719"], ["4", "0.9984", "0.9219", "0.8497", "0.3770"], ["5", "0.9999", "0.9803", "0.9527", "0.6230"], ["6", "1.0000", "0.9965", "0.9894", "0.8281"], ["7", "1.0000", "0.9996", "0.9984", "0.9453"], ["8", "1.0000", "1.0000", "0.9999", "0.9893"], ["9", "1.0000", "1.0000", "1.0000", "0.9990"], ["10", "1.0000", "1.0000", "1.0000", "1.0000"]], "A3": [["z", ".00", ".01", ".02", ".03", ".04", ".05", ".06", ".07", ".08", ".09"], ["0.0", "0.5000", "0.5040", "0.5080", "0.5120", "0.5160", "0.5199", "0.5239", "0.5279", "0.5319", "0.5359"], ["0.1", "0.5398", "0.5438", "0.5478", "0.5517", "0.5557", "0.5596", "0.5636", "0.5675", "0.5714", "0.5753"], ["0.2", "0.5793", "0.5832", "0.5871", "0.5910", "0.5948", "0.5987", "0.6026", "0.6064", "0.6103", "0.6141"], ["0.3", "0.6179", "0.6217", "0.6255", "0.6293", "0.6331", "0.6368", "0.6406", "0.6443", "0.6480", "0.6517"], ["0.4", "0.6554", "0.6591", "0.6628", "0.6664", "0.6700", "0.6736", "0.6772", "0.6808", "0.6844", "0.6879"], ["0.5", "0.6915", "0.6950", "0.6985", "0.7019", "0.7054", "0.7088", "0.7123", "0.7157", "0.7190", "0.7224"], ["0.6", "0.7257", "0.7291", "0.7324", "0.7357", "0.7389", "0.7422", "0.7454", "0.7486", "0.7517", "0.7549"], ["0.7", "0.7580", "0.7611", "0.7642", "0.7673", "0.7704", "0.7734", "0.7764", "0.7794", "0.7823", "0.7852"], ["0.8", "0.7881", "0.7910", "0.7939", "0.7967", "0.7995", "0.8023", "0.8051", "0.8078", "0.8106", "0.8133"], ["0.9", "0.8159", "0.8186", "0.8212", "0.8238", "0.8264", "0.8289", "0.8315", "0.8340", "0.8365", "0.8389"], ["1.0", "0.8413", "0.8438", "0.8461", "0.8485", "0.8508", "0.8531", "0.8554", "0.8577", "0.8599", "0.8621"], ["1.1", "0.8643", "0.8665", "0.8686", "0.8708", "0.8729", "0.8749", "0.8770", "0.8790", "0.8810", "0.8830"], ["1.2", "0.8849", "0.8869", "0.8888", "0.8907", "0.8925", "0.8944", "0.8962", "0.8980", "0.8997", "0.9015"], ["1.3", "0.9032", "0.9049", "0.9066", "0.9082", "0.9099", "0.9115", "0.9131", "0.9147", "0.9162", "0.9177"], ["1.4", "0.9192", "0.9207", "0.9222", "0.9236", "0.9251", "0.9265", "0.9279", "0.9292", "0.9306", "0.9319"], ["1.5", "0.9332", "0.9345", "0.9357", "0.9370", "0.9382", "0.9394", "0.9406", "0.9418", "0.9429", "0.9441"], ["1.6", "0.9452", "0.9463", "0.9474", "0.9484", "0.9495", "0.9505", "0.9515", "0.9525", "0.9535", "0.9545"], ["1.7", "0.9554", "0.9564", "0.9573", "0.9582", "0.9591", "0.9599", "0.9608", "0.9616", "0.9625", "0.9633"], ["1.8", "0.9641", "0.9649", "0.9656", "0.9664", "0.9671", "0.9678", "0.9686", "0.9693", "0.9699", "0.9706"], ["1.9", "0.9713", "0.9719", "0.9726", "0.9732", "0.9738", "0.9744", "0.9750", "0.9756", "0.9761", "0.9767"], ["2.0", "0.9772", "0.9778", "0.9783", "0.9788", "0.9793", "0.9798", "0.9803", "0.9808", "0.9812", "0.9817"], ["2.1", "0.9821", "0.9826", "0.9830", "0.9834", "0.9838", "0.9842", "0.9846", "0.9850", "0.9854", "0.9857"], ["2.2", "0.9861", "0.9864", "0.9868", "0.9871", "0.9875", "0.9878", "0.9881", "0.9884", "0.9887", "0.9890"], ["2.3", "0.9893", "0.9896", "0.9898", "0.9901", "0.9904", "0.9906", "0.9909", "0.9911", "0.9913", "0.9916"], ["2.4", "0.9918", "0.9920", "0.9922", "0.9925", "0.9927", "0.9929", "0.9931", "0.9932", "0.9934", "0.9936"], ["2.5", "0.9938", "0.9940", "0.9941", "0.9943", "0.9945", "0.9946", "0.9948", "0.9949", "0.9951", "0.9952"], ["2.6", "0.9953", "0.9955", "0.9956", "0.9957", "0.9959", "0.9960", "0.9961", "0.9962", "0.9963", "0.9964"], ["2.7", "0.9965", "0.9966", "0.9967", "0.9968", "0.9969", "0.9970", "0.9971", "0.9972", "0.9973", "0.9974"], ["2.8", "0.9974", "0.9975", "0.9976", "0.9977", "0.9977", "0.9978", "0.9979", "0.9979", "0.9980", "0.9981"], ["2.9", "0.9981", "0.9982", "0.9982", "0.9983", "0.9984", "0.9984", "0.9985", "0.9985", "0.9986", "0.9986"], ["3.0", "0.9987", "0.9987", "0.9987", "0.9988", "0.9988", "0.9989", "0.9989", "0.9989", "0.9990", "0.9990"], ["3.1", "0.9990", "0.9991", "0.9991", "0.9991", "0.9992", "0.9992", "0.9992", "0.9992", "0.9993", "0.9993"], ["3.2", "0.9993", "0.9993", "0.9994", "0.9994", "0.9994", "0.9994", "0.9994", "0.9995", "0.9995", "0.9995"], ["3.3", "0.9995", "0.9995", "0.9995", "0.9996", "0.9996", "0.9996", "0.9996", "0.9996", "0.9996", "0.9997"], ["3.4", "0.9997", "0.9997", "0.9997", "0.9997", "0.9997", "0.9997", "0.9997", "0.9997", "0.9997", "0.9998"]], "A4": [["Nivel", "z (normal)", "t (gl = 10)", "t (gl = 24)", "t (gl = 30)", "t (gl = ∞)"], ["90 %", "1,645", "1,812", "1,711", "1,697", "1,645"], ["95 %", "1,960", "2,228", "2,064", "2,042", "1,960"], ["99 %", "2,576", "3,169", "2,797", "2,750", "2,576"]], "A5": [["n \\ k", "0", "1", "2", "3", "4", "5"], ["0", "1", "0", "0", "0", "0", "0"], ["1", "1", "1", "0", "0", "0", "0"], ["2", "1", "2", "1", "0", "0", "0"], ["3", "1", "3", "3", "1", "0", "0"], ["4", "1", "4", "6", "4", "1", "0"], ["5", "1", "5", "10", "10", "5", "1"], ["6", "1", "6", "15", "20", "15", "6"], ["7", "1", "7", "21", "35", "35", "21"], ["8", "1", "8", "28", "56", "70", "56"], ["9", "1", "9", "36", "84", "126", "126"], ["10", "1", "10", "45", "120", "210", "252"]]};
function twTable(tid, rows, title) {
  const head = rows[0].map(h => `<th>${h}</th>`).join('');
  const body = rows.slice(1).map(r => `<tr>${r.map((c, j) => j === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join('')}</tr>`).join('');
  return `<h4>${title}</h4><div class="tw"><table class="tb twd" data-tid="${tid}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}
function twHi(tbl, cell) {
  const tr = cell.closest('tr'); if (!tr) return;
  const ci = [...tr.children].indexOf(cell), ri = [...tbl.rows].indexOf(tr);
  [...tbl.rows].forEach((row, i) => [...row.children].forEach((c, j) => {
    c.classList.toggle('hl-row', i === ri); c.classList.toggle('hl-col', j === ci); c.classList.toggle('hl-cell', i === ri && j === ci);
  }));
}
function twClear(tbl) { tbl.querySelectorAll('.hl-row,.hl-col,.hl-cell').forEach(c => c.classList.remove('hl-row', 'hl-col', 'hl-cell')); }
function twBar(tid, r, c, v) {
  const p = x => x.replace('p = ', 'p = ').replace(',', '.');
  if (tid === 'A1_5') return `A1 · n = 5, k = ${r}, ${p(c)} → ${v}`;
  if (tid === 'A1_10') return `A1 · n = 10, k = ${r}, ${p(c)} → ${v}`;
  if (tid === 'A2') return `A2 · n = 10, k = ${r}, ${p(c)} → ${v}`;
  if (tid === 'A3') return `A3 · z = ${(parseFloat(r) + parseFloat(c)).toFixed(2)} → Φ(z) = ${v}`;
  if (tid === 'A4') return `A4 · ${r}, ${c} → ${v}`;
  if (tid === 'A5') return `A5 · n = ${r}, k = ${c} → C(n,k) = ${v}`;
  return `${tid} · ${r}, ${c} → ${v}`;
}
function wireTablasWord(b) {
  const wrap = $('#tw-wrap', b), bar = $('#tw-bar', b); if (!wrap || !bar) return;
  const show = cell => {
    const tbl = cell.closest('table.twd'); if (!tbl) return;
    twHi(tbl, cell);
    if (cell.tagName !== 'TD') return;
    const tr = cell.closest('tr'), ci = [...tr.children].indexOf(cell);
    bar.textContent = twBar(tbl.dataset.tid, tr.children[0].textContent, tbl.rows[0].children[ci].textContent, cell.textContent);
  };
  wrap.addEventListener('mouseover', e => { const cell = e.target.closest('td,th'); if (cell && wrap.contains(cell)) show(cell); });
  wrap.addEventListener('click', e => { const cell = e.target.closest('td,th'); if (cell && wrap.contains(cell)) show(cell); });
  wrap.addEventListener('mouseleave', () => wrap.querySelectorAll('table.twd').forEach(twClear));
}
function tablasWordHTML() {
  const tabs = [['w1', 'A1 · n = 5'], ['w2', 'A1 · n = 10'], ['w3', 'A2 · n = 10'], ['w4', 'A3 · Normal'], ['w5', 'A4 · z y t'], ['w6', 'A5 · C(n,k)']];
  const pills = tabs.map(([u, l], i) => `<button class="plan-pill ${i ? '' : 'on'}" data-act="aptab" data-u="${u}" role="tab">${l}</button>`).join('');
  const pane = (u, on, html) => `<div class="plan-pane ${on ? 'on' : ''}" data-u="${u}">${html}</div>`;
  return `<p class="sub">Tablas <b>exactas del Word</b> del Plan de Estadística y Probabilidad I–II (solo Estadística II). Valores fijos: no se recalculan. A4 usa decimales con coma, tal como están en el Word.</p>
  <div id="tw-bar" class="twbar">Pasa el cursor sobre una celda para ver sus coordenadas (en móvil, toca una celda).</div>
  <div class="plan-pills" role="tablist">${pills}</div>
  <div id="tw-wrap">
  ${pane('w1', 1, twTable('A1_5', WORD_T.A1_n5, 'A1 · Binomial puntual $P(X=k)$ — $n=5$'))}
  ${pane('w2', 0, twTable('A1_10', WORD_T.A1_n10, 'A1 · Binomial puntual $P(X=k)$ — $n=10$'))}
  ${pane('w3', 0, twTable('A2', WORD_T.A2_n10, 'A2 · Binomial acumulada $P(X\\le k)$ — $n=10$'))}
  ${pane('w4', 0, twTable('A3', WORD_T.A3, 'A3 · Normal estándar $\\Phi(z)=P(Z\\le z)$'))}
  ${pane('w5', 0, twTable('A4', WORD_T.A4, 'A4 · Valores críticos $z$ y $t$'))}
  ${pane('w6', 0, twTable('A5', WORD_T.A5, 'A5 · Combinaciones $C(n,k)$'))}
  </div>`;
}
ACT['tablas-word'] = () => { openModal('📊 Apéndice · Tablas exactas (Word)', tablasWordHTML(), true); wireTablasWord($('#dlg-b')); };
function apendiceHTML() {
  const tabs = [['a1', 'A1 · Binomial puntual'], ['a2', 'A2 · Binomial acumulada'], ['a3', 'A3 · Normal estándar'], ['a4', 'A4 · Valores críticos'], ['a6', 'A6 · Combinaciones'], ['a7', 'A7 · Números aleatorios'], ['a8', 'A8 · Resumen']];
  const pills = tabs.map(([u, l], i) => `<button class="plan-pill ${i ? '' : 'on'}" data-act="aptab" data-u="${u}" role="tab">${l}</button>`).join('');
  const segN = suf => seg('apx' + suf + '-n', [[5, 'n = 5'], [8, 'n = 8'], [10, 'n = 10'], [12, 'n = 12'], [15, 'n = 15'], [20, 'n = 20']], 10);
  const pane = (u, on, html) => `<div class="plan-pane ${on ? 'on' : ''}" data-u="${u}">${html}</div>`;
  return `<p class="sub">Tablas generadas con las funciones del propio cuaderno ($binPmf$, $binCdf$, $\\Phi$, $zInv$, $C(n,k)$): si cambias $n$ o $p$, los valores se recalculan. La tabla z llega hasta $z=3.49$; para valores mayores usa el buscador inverso de A3.</p><div class="row"><button class="btn" data-act="tablas-word">📊 Tablas exactas (Word)</button></div>
  <div class="plan-pills" role="tablist">${pills}</div>
  ${pane('a1', 1, `<h4>A1 · Binomial puntual $P(X=k)$</h4><div class="row">${segN('')}${numIn('apx-p', 'p', 0.5, { min: 0.01, max: 0.99, step: 0.01 })}</div><div id="apx-t"></div>`)}
  ${pane('a2', 0, `<h4>A2 · Binomial acumulada $P(X\\le k)$</h4><p class="sub">Ejemplo del paquete: $n=10$, $p=0.30$ → $P(X\\le 2)=0.3828$ (fila ★). Con esa tabla, $P(X\\ge 3)=1-0.3828=0.6172$.</p><div class="row">${segN('2')}${numIn('apx2-p', 'p', 0.3, { min: 0.01, max: 0.99, step: 0.01 })}</div><div id="apx2-t"></div>`)}
  ${pane('a3', 0, `<h4>A3 · Normal estándar $\\Phi(z)=P(Z\\le z)$</h4><p class="sub">La tabla llega hasta $z=3.49$. Para $z$ negativo usa $\\Phi(-z)=1-\\Phi(z)$.</p><div class="row">${numIn('apx-area', 'Área a la izquierda Φ(z)', 0.95, { min: 0.001, max: 0.999, step: 0.001 })}</div><div id="apx-inv"></div>${zTableHTML()}`)}
  ${pane('a4', 0, `<h4>A4 · Valores críticos $z$ y $t$</h4><p class="sub">La tabla $t$ va junto con los valores $z$. $gl=n-1$.</p>${tbl(['Nivel', '90 %', '95 %', '99 %'], [tr(['<b>z</b>', '1.645', '1.960', '2.576'])])}${tbl(['gl', '90 %', '95 %', '99 %'], T_CRIT.map(r => tr([`<b>${r[0]}</b>`, ...r.slice(1).map(v => fc(v, 3))])))}<p class="sub">Ejemplo: IC al 95 % con $n=25$ y $\\sigma$ desconocida → $gl=24$, $t=2.064$ (renglón incluido en la tabla).</p>`)}
  ${pane('a6', 0, `<h4>A6 · Combinaciones $C(n,k)=\\frac{n!}{k!(n-k)!}$</h4><p class="sub">Simetría: $C(n,k)=C(n,n-k)$. Útil para la binomial: $C(10,5)=252$.</p>${apxCombTable()}`)}
  ${pane('a7', 0, `<h4>A7 · Números aleatorios (semilla fija 2026)</h4><p class="sub">Tabla reproducible: siempre salen los mismos números. Para un muestreo aleatorio simple: numera la población de 00 en adelante, lee de dos en dos dígitos, salta los repetidos y los que no correspondan a nadie, hasta completar la muestra.</p>${apxRandTable()}`)}
  ${pane('a8', 0, `<h4>A8 · Resumen</h4><p class="sub">Todo lo demás está en el Formulario y en la Tabla z del cuaderno.</p><div class="row"><button class="btn" data-act="formulas">🧮 Formulario</button><button class="btn" data-act="tablaz">📊 Tabla z</button><button class="btn" data-act="plan">📄 Plan de estudios</button></div><p class="sub">📎 Los PDF (Formulario y Ejercicios) deben acompañar a este HTML en la carpeta <b>PDF/</b>.</p>`)}`;
}
ACT.apendice = () => { openModal('📊 Apéndice · Tablas de referencia', apendiceHTML(), true); apxDrawBin(''); apxDrawBin('2'); apxDrawInv(); const b = $('#dlg-b'); [['apx-p', ''], ['apx2-p', '2'], ['apx-area', 'x']].forEach(([id, suf]) => { const el = $('#' + id, b); if (el) el.addEventListener('input', () => { if (suf === 'x') apxDrawInv(); else apxDrawBin(suf); }); }); };
ACT.aptab = el => { const u = el.dataset.u, b = $('#dlg-b'); $$('.plan-pill', b).forEach(x => x.classList.toggle('on', x.dataset.u === u)); $$('.plan-pane', b).forEach(x => x.classList.toggle('on', x.dataset.u === u)); b.scrollTop = 0; if (u === 'a1') apxDrawBin(''); if (u === 'a2') apxDrawBin('2'); if (u === 'a3') apxDrawInv(); };
SEGH['apx-n'] = () => apxDrawBin('');
SEGH['apx2-n'] = () => apxDrawBin('2');

/* ---------- Plan de estudios (carta descriptiva) en modal ---------- */
const PLAN_MAP = { 1: [['u1-va', 'u1-fdp', 'u1-esp'], ['u1-bin', 'u1-poi'], ['u1-cont'], ['u1-nor']], 2: [['u2-mue'], ['u2-tlc']], 3: [['u3-ic'], ['u3-ic'], ['u3-ht']] };
function planHTML(act) {
  const chips = ids => ids.map(id => { const q = PAGES.find(x => x.id === id); return q ? `<button class="chip l" data-act="pgo" data-id="${id}">${q.ic} ${q.t}</button>` : ''; }).join('');
  const pills = PLAN.map(u => `<button class="plan-pill ${u.n === act ? 'on' : ''}" data-act="ptab" data-u="${u.n}" role="tab">Unidad ${u.n} <small>${u.h} h</small></button>`).join('');
  const panes = PLAN.map(u => `<section class="plan-pane ${u.n === act ? 'on' : ''}" data-u="${u.n}" role="tabpanel">
    <h4 class="plan-u">Unidad ${u.n}. ${u.t}</h4>
    <p class="plan-meta"><b>Tiempo:</b> ${u.h} horas</p><p><b>Propósito:</b> ${u.prop}</p>
    <div class="tw plan-w"><table class="plan-t"><thead><tr><th>Aprendizajes</th><th>Temática</th><th>Actividades (estrategias sugeridas)</th></tr></thead><tbody>
    ${u.rows.map((r, i) => `<tr><td>${r[0]}</td><td>${r[1]}<div class="plan-go"><small>En el cuadernillo:</small> ${chips(PLAN_MAP[u.n][i] || [])}</div></td><td>${r[2]}</td></tr>`).join('')}
    </tbody></table></div>
    ${u.n === 1 ? `<p class="sub" style="margin-top:10px">Complemento del cuadernillo (fuera de la carta 2024): ${chips(['u1-poi'])} · problemas de práctica: ${chips(['u4-banco'])}</p>` : ''}
    ${u.n === 3 ? `<p class="sub" style="margin-top:10px">Problemas de práctica: ${chips(['u4-banco'])}</p>` : ''}
  </section>`).join('');
  return `<p class="sub">Estadística y Probabilidad II · CCH-UNAM (2024). Textos transcritos de las tablas del programa; la columna de estrategias sugeridas son las actividades.</p>
    <div class="plan-sum">${PLAN.map(u => `<div><b>${u.n}</b><span>${u.t}</span><em>${u.h} h</em></div>`).join('')}<div class="tot"><b>Σ</b><span>Total</span><em>${sum(PLAN.map(u => u.h))} h</em></div></div>
    <div class="plan-pills" role="tablist">${pills}</div>${panes}
    <div class="row plan-foot"><button class="btn" data-act="print">🖨️ Imprimir</button><span class="sp"></span><button class="btn pri" data-act="close">Cerrar</button></div>`;
}
ACT.plan = el => openModal('Estadística y Probabilidad II · Carta descriptiva', planHTML(+(el && el.dataset && el.dataset.u) || 1), true);
ACT.ptab = el => { const u = el.dataset.u, b = $('#dlg-b'); $$('.plan-pill', b).forEach(x => x.classList.toggle('on', x.dataset.u === u)); $$('.plan-pane', b).forEach(x => x.classList.toggle('on', x.dataset.u === u)); b.scrollTop = 0; };
ACT.pgo = el => { closeModal(); ACT.nav(el); };
ACT.print = () => window.print();
ACT.reset = () => {
  if (!confirm('¿Borrar tu avance, tus encuestas y tus datos guardados en este navegador?')) return;
  try { Object.keys(localStorage).filter(k => k.startsWith('cuadEst2:')).forEach(k => localStorage.removeItem(k)); } catch (e) { }
  location.hash = '#inicio'; location.reload();
};
window.addEventListener('DOMContentLoaded', () => {
  let modo = 'libreta'; try { modo = localStorage.getItem('cuadEst2:modo') || 'libreta'; } catch (e) { }
  setModo(modo === 'limpio' ? 'limpio' : 'libreta');
  const sc = document.getElementById('scrim'); if (sc) sc.addEventListener('click', closeRail);
  buildSearchIndex(); wireSearch('gsearch', 'gsearch-r'); wireSearch('gsearch2', 'gsearch2-r');
  window.addEventListener('resize', syncScrim);
  buildRail();
  // v2: antes se llamaba a route() dos veces (directo + por el cambio de hash). El cambio de hash ya dispara route() vía 'hashchange'; solo se llama directo si ya había hash.
  if (!location.hash) location.hash = '#inicio';
  else route();
});
document.addEventListener('DOMContentLoaded', () => { math(document.body); if (!window.renderMathInElement) { const m = document.querySelector('.main'), st = document.getElementById('stage'); if (m && st && !document.getElementById('katex-warn')) { const d = document.createElement('div'); d.id = 'katex-warn'; d.className = 'katex-warn'; d.setAttribute('role', 'alert'); d.innerHTML = '<b>⚠️ KaTeX no cargó</b> (revisa tu conexión a internet): las fórmulas se ven como texto $...$ en vez de fórmulas. Los laboratorios, las tablas y las soluciones siguen funcionando.'; m.insertBefore(d, st); } } }); // v2: aviso visible si KaTeX no carga; la página no se rompe


