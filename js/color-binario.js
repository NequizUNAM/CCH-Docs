/* =====================================================================
   js/color-binario.js · Un byte, muchas lecturas: letra, color y música
   Lo usa Cibernetica/conversiones.html (sección 7, <div id="color-binario">).
   · Rueda de color HSB con reglas de armonía (inspirada en Adobe Color)
   · Cada color son 3 bytes: sus 24 bits se encienden y se apagan
   · Una palabra en ASCII se vuelve colores y melodía (número de nota MIDI)
   · Reto: igualar un color solo con bits
   Sonido con la Web Audio API, sin archivos. Autor: Pedro Nequiz · 2026
   ===================================================================== */
(() => {
  const host = document.getElementById('color-binario'); if (!host) return;
  const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)], PI = Math.PI;
  const bin = (n, k = 8) => n.toString(2).padStart(k, '0'), hx = n => n.toString(16).toUpperCase().padStart(2, '0'), hex = c => '#' + c.map(hx).join('');
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rgb = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; };
  const hsv = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), d = M - Math.min(r, g, b), h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: h * 60, s: M ? d / M : 0, v: M }; };
  const lum = c => { const [r, g, b] = c.map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, tinta = c => lum(c) > .179 ? '#0f172a' : '#ffffff';
  const NOTAS = ['do', 'do♯', 're', 're♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'], nota = m => NOTAS[m % 12] + (Math.floor(m / 12) - 1), frec = m => 440 * 2 ** ((m - 69) / 12);
  const car = n => n === 32 ? 'espacio' : n > 32 && n < 127 ? String.fromCharCode(n) : n < 32 || n === 127 ? 'control' : 'fuera de ASCII';

  /* Reglas de armonía: giro en grados, factor de saturación y de brillo */
  const REGLAS = {
    analogo: ['Análogo', [[0], [18], [36], [-18], [-36]], 'Vecinos en la rueda: se ven tranquilos. En música son notas muy juntas.'],
    mono: ['Monocromático', [[0], [0, .7], [0, .4], [0, 1, .7], [0, 1, .45]], 'Un solo tono con distinta saturación y brillo: la misma nota en dos octavas.'],
    triada: ['Tríada', [[0], [120], [240], [120, 1, .65], [240, 1, .65]], 'Tres tonos cada 120°. Con 12 notas son saltos de 4 semitonos: un acorde aumentado.'],
    comp: ['Complementario', [[0], [180], [0, .55], [180, .55], [0, 1, .6]], 'Tonos opuestos (180°): máximo contraste. En música es el tritono, 6 semitonos.'],
    divid: ['Complementario dividido', [[0], [150], [210], [150, 1, .65], [210, 1, .65]], 'El color y los dos vecinos de su opuesto: contrasta sin chocar tanto.'],
    doble: ['Doble complementario', [[0], [30], [-30], [150], [210]], 'Dos vecinos de un lado y dos del otro: paleta rica; deja que un color domine.'],
    cuadro: ['Cuadrado', [[0], [90], [180], [270], [0, 1, .6]], 'Cuatro tonos cada 90°: saltos de 3 semitonos, un acorde disminuido.'],
    tonos: ['Tonos', [[0], [0, 1, .8], [0, 1, .6], [0, 1, .4], [0, 1, .22]], 'El mismo color, cada vez más oscuro.'],
    libre: ['Libre', null, 'Mueve cada punto por separado.']
  };
  let regla = 'triada', base = hsv([232, 89, 12]), libre = [], sel = 0, palabra = 'CCH', voz = null, turno = 0, meta = null, ptsReto = [0, 0, 0];
  const colores = () => regla === 'libre' ? libre : REGLAS[regla][1].map(([g, s = 1, v = 1], i) => ({ h: (base.h + g + 360) % 360, s: base.s * s, v: i ? Math.max(.05, base.v * v) : base.v })), RGB = c => rgb(c.h, c.s, c.v);
  const midiDe = c => 60 + Math.round(c.h / 30) % 12 - (c.v < .55 ? 12 : 0);

  const css = document.createElement('style'); css.textContent = `
  .cb .cj{background:#fff;border-radius:16px;box-shadow:var(--shadow-md);padding:1.1rem;height:100%;min-width:0}
  .cb h3{font-size:1.1rem;font-weight:800;margin:0 0 .6rem}
  .cb .chs{display:flex;flex-wrap:wrap;gap:.4rem}.cb .ch{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:.28rem .8rem;font-weight:600;font-size:.86rem}.cb .ch.on{background:#1e293b;border-color:#1e293b;color:#fff}
  .cb .rueda{position:relative;width:min(100%,330px);aspect-ratio:1;margin:0 auto;touch-action:none}.cb .rueda canvas{width:100%;height:100%;display:block;border-radius:50%;box-shadow:var(--shadow-md)}
  .cb .rueda svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .cb .pt{position:absolute;width:30px;height:30px;margin:-15px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #0f172a,0 4px 10px rgba(0,0,0,.35);cursor:grab;padding:0;touch-action:none}.cb .pt.b{width:38px;height:38px;margin:-19px}.cb .pt.on{box-shadow:0 0 0 4px #0f172a,0 4px 10px rgba(0,0,0,.35);z-index:3}
  .cb .mu{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-radius:14px;overflow:hidden;box-shadow:var(--shadow-sm)}
  .cb .mu button{border:0;min-height:112px;padding:.5rem .2rem;font-size:.78rem;font-weight:700;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:.1rem;transition:transform .15s}.cb .mu button.on{box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 6px #0f172a}.cb .suena{transform:translateY(-6px) scale(1.04)}
  .cb .by{display:grid;grid-template-columns:5.2rem minmax(0,1fr) 7.6rem;gap:.6rem;align-items:center;padding:.45rem 0;border-top:1px solid #e2e8f0}
  .cb .bits{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:.25rem}.cb .bit{border:0;border-radius:8px;background:#e9ecef;color:#495057;font:700 1rem 'Courier New',monospace;padding:.35rem 0;line-height:1.1}.cb .bit small{display:block;font:600 .6rem 'Segoe UI',Arial;opacity:.85}.cb .bit.on{background:var(--k);color:#fff}
  .cb .val{font-size:.84rem;text-align:right}.cb .val b{font-family:'Courier New',monospace;font-size:1rem}
  .cb .lec{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:.5rem}.cb .lec div{border-radius:12px;padding:.5rem .7rem;font-size:.76rem;font-weight:600}.cb .lec b{display:block;font-size:1.15rem;font-family:'Courier New',monospace;overflow-wrap:anywhere}
  .cb .fila{display:flex;flex-wrap:wrap;gap:.5rem}.cb .le{border:0;border-radius:14px;padding:.45rem .6rem;min-width:84px;text-align:center;font-size:.72rem;font-weight:700;transition:transform .15s;background:#f1f5f9;color:#1e293b}.cb .le b{display:block;font-size:1.4rem;line-height:1.2}.cb .le code{display:block;color:var(--c2);font-weight:700;font-size:.8rem}
  .cb .tri{border-radius:14px;padding:.6rem;display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}
  .cb .met{height:12px;border-radius:99px;background:#e2e8f0;overflow:hidden}.cb .met i{display:block;height:100%;background:#198754;transition:width .3s}
  .cb .mues{border-radius:14px;height:92px;display:grid;place-items:center;font-weight:800}
  .cb :focus-visible{outline:3px solid #fd7e14;outline-offset:2px}
  @media(max-width:575.98px){.cb .by{grid-template-columns:minmax(0,1fr) auto}.cb .by .bits{grid-column:1/-1;grid-row:2}.cb .mu button{font-size:.66rem;min-height:96px}.cb .cj{padding:.9rem}}
  @media(prefers-reduced-motion:reduce){.cb *{transition:none!important}}`; document.head.append(css);
  host.classList.add('cb');
  const CAN = [['R', 'Rojo', '#c92a2a'], ['G', 'Verde', '#2b8a3e'], ['B', 'Azul', '#1864ab']], bitsHTML = p => CAN.map(([k, n, c], i) => `<div class="by" style="--k:${c}"><b style="color:${c}">${n}</b><div class="bits" role="group" aria-label="Bits de ${n.toLowerCase()}">${[128, 64, 32, 16, 8, 4, 2, 1].map(v => `<button type="button" class="bit" data-${p}="${i},${v}" aria-pressed="false"><span>0</span><small>${v}</small></button>`).join('')}</div><div class="val" data-v${p}="${i}"></div></div>`).join('');
  host.innerHTML = `
  <div class="alert alert-primary border-0 rounded-4"><b>La computadora solo guarda ceros y unos.</b> El byte <span class="mono">01000011</span> es el número 67, la letra <b>C</b>, un rojo tenue o la nota sol4. Lo que cambia es <b>cómo lo lee el programa</b>.</div>
  <div class="row g-4">
    <div class="col-lg-5"><div class="cj"><h3><i class="bi bi-palette-fill me-1 text-danger"></i>Rueda de color</h3>
      <div class="rueda mb-3"><canvas width="440" height="440" role="img" aria-label="Rueda de color: el ángulo es el tono y la distancia al centro, la saturación"></canvas><svg viewBox="0 0 100 100" aria-hidden="true"></svg></div>
      <label class="fw-bold small w-100">Brillo<input type="range" class="form-range" id="cb-v" min="5" max="100"></label>
      <div class="chs mt-1" id="cb-reglas" role="group" aria-label="Regla de armonía">${Object.entries(REGLAS).map(([k, r]) => `<button type="button" class="ch" data-regla="${k}">${r[0]}</button>`).join('')}</div>
      <p class="small mb-0 mt-2" id="cb-regla"></p></div></div>
    <div class="col-lg-7"><div class="cj"><h3><i class="bi bi-toggles me-1 text-primary"></i>Cada color son 3 bytes (24 bits)</h3>
      <div class="mu mb-2" id="cb-mu"></div>
      <div id="cb-bits">${bitsHTML('b')}</div>
      <p class="small mono text-break mb-2 mt-2" id="cb-cuenta"></p>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary btn-sm rounded-pill fw-bold" id="cb-mel"><i class="bi bi-music-note-beamed me-1"></i>Oír la paleta</button>
        <button type="button" class="btn btn-outline-primary btn-sm rounded-pill fw-bold" id="cb-aco"><i class="bi bi-soundwave me-1"></i>Oír como acorde</button>
        <button type="button" class="btn btn-outline-dark btn-sm rounded-pill fw-bold" id="cb-not"><i class="bi bi-circle-half me-1"></i>Invertir los bits (NOT)</button>
        <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill fw-bold" id="cb-cop"><i class="bi bi-clipboard me-1"></i>Copiar CSS</button>
      </div>
      <p class="small text-muted mb-0 mt-2" id="cb-av" role="status">Toca un bit para encenderlo y mira cómo cambia el color.</p></div></div>
    <div class="col-12"><div class="cj"><h3><i class="bi bi-type me-1" style="color:var(--c10)"></i>De ASCII a color y a música</h3>
      <div class="row g-3 align-items-end mb-3"><div class="col-md-5"><label class="fw-bold small" for="cb-pal">Escribe una palabra (sin acentos)</label><input class="form-control form-control-lg mono" id="cb-pal" maxlength="24" autocomplete="off" spellcheck="false"></div>
        <div class="col-md-7"><div class="chs">${[['CCH', 'CCH'], ['UNAM', 'UNAM'], ['Goya!', 'Goya!'], ['@@ACCA@><<>@@>>', 'Himno a la alegría']].map(([v, n]) => `<button type="button" class="ch" data-pal="${v.replace(/</g, '&lt;').replace(/>/g, '&gt;')}">${n}</button>`).join('')}<button type="button" class="btn btn-success btn-sm rounded-pill fw-bold px-3" id="cb-toca"><i class="bi bi-play-fill me-1"></i>Tocar la palabra</button></div></div></div>
      <div class="fila mb-3" id="cb-letras"></div>
      <h3 class="mt-2">Cada 3 letras forman un color</h3><div class="fila mb-2" id="cb-tri"></div>
      <p class="small text-muted mb-3">Las letras usan solo los números del 65 al 122, por eso salen colores apagados. Si falta una letra, se completa con espacios (32).</p>
      <h3>El mismo byte, seis lecturas</h3><div class="lec" id="cb-lec"></div></div></div>
    <div class="col-12"><div class="cj"><h3><i class="bi bi-trophy-fill me-1 text-warning"></i>Reto: iguala el color con bits</h3>
      <div class="row g-3"><div class="col-md-4"><div class="row g-2"><div class="col-6"><div class="mues" id="cb-meta">Meta</div></div><div class="col-6"><div class="mues" id="cb-tuyo">El tuyo</div></div></div>
        <div class="d-flex justify-content-between small fw-bold mt-2"><span>Parecido</span><span id="cb-pct"></span></div><div class="met"><i></i></div><p class="small mt-2 mb-2" id="cb-pista" role="status"></p>
        <div class="d-flex gap-2 flex-wrap"><button type="button" class="btn btn-warning btn-sm rounded-pill fw-bold" id="cb-otro">Otro color</button><button type="button" class="btn btn-outline-secondary btn-sm rounded-pill fw-bold" id="cb-ayuda">Pista</button></div></div>
        <div class="col-md-8" id="cb-reto">${bitsHTML('r')}</div></div></div></div>
    <div class="col-12"><details class="cj"><summary class="fw-bold" style="cursor:pointer">¿Cómo se convierte un color en nota?</summary><ul class="mt-2 mb-0">
      <li><b>De letra a nota:</b> el código ASCII se usa como número de nota MIDI. La nota 69 es el la de 440 Hz y cada paso es un semitono: <span class="mono">f = 440 · 2^((n − 69) / 12)</span>.</li>
      <li><b>De color a nota:</b> la rueda tiene 360° y la escala 12 semitonos, así que cada 30° es una nota. Los colores oscuros suenan una octava más grave. Es una regla que elegimos para esta página: no hay una relación física entre un color y una nota.</li>
      <li><b>Rueda de luz:</b> aquí el opuesto del rojo es el cian, porque se mezcla luz (RGB). En pintura se enseña otra rueda, donde el opuesto del rojo es el verde. Adobe Color ofrece más reglas y modos: <a href="https://color.adobe.com/es/create/color-wheel" target="_blank" rel="noopener">color.adobe.com</a>.</li></ul></details></div>
  </div>`;

  /* ---------------- Rueda ---------------- */
  const cv = $('.rueda canvas'), cx = cv.getContext('2d'), N = cv.width, disco = (() => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N), R = N / 2; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i + .5 - R, b = R - j - .5, r = Math.hypot(a, b) / R; if (r > 1) continue; const [p, q, t] = rgb((Math.atan2(b, a) * 180 / PI + 360) % 360, Math.min(1, r), 1), k = (j * N + i) * 4; d.data[k] = p; d.data[k + 1] = q; d.data[k + 2] = t; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); return c; })();
  const pts = [0, 1, 2, 3, 4].map(i => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pt' + (i ? '' : ' b'); b.dataset.i = i; $('.rueda').append(b); return b; });
  function mover(i, h, s) { h = (h + 360) % 360; s = Math.max(0, Math.min(1, s)); if (regla === 'libre') libre[i] = { ...libre[i], h, s }; else { const [g, fs = 1] = REGLAS[regla][1][i]; base = { ...base, h: (h - g + 360) % 360, s: Math.min(1, s / fs) }; } sel = i; pinta(); }
  const lee = e => { const r = cv.getBoundingClientRect(), a = (e.clientX - r.left) / r.width * 2 - 1, b = 1 - (e.clientY - r.top) / r.height * 2; return [Math.atan2(b, a) * 180 / PI, Math.hypot(a, b)]; }; let ag = null;
  $('.rueda').addEventListener('pointerdown', e => { const p = e.target.closest('.pt'); if (p) { ag = +p.dataset.i; sel = ag; pinta(); } else { const [h, s] = lee(e); if (s > 1.02) return; ag = regla === 'libre' ? sel : 0; mover(ag, h, s); } e.preventDefault(); pts[ag].focus({ preventScroll: true }); $('.rueda').setPointerCapture(e.pointerId); });
  $('.rueda').addEventListener('pointermove', e => { if (ag !== null) { const [h, s] = lee(e); mover(ag, h, s); } }); ['pointerup', 'pointercancel'].forEach(t => $('.rueda').addEventListener(t, () => { if (ag !== null && t === 'pointerup') { audio() && tono(midiDe(colores()[ag]), .35); } ag = null; }));
  $('.rueda').addEventListener('keydown', e => { const p = e.target.closest('.pt'), d = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key]; if (!p || !d) return; e.preventDefault(); const i = +p.dataset.i, c = colores()[i]; mover(i, c.h + d[0], c.s + d[1]); });

  /* ---------------- Sonido ---------------- */
  let ac = null, sal; const audio = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sal = ac.createGain(); sal.gain.value = .5; const c = ac.createDynamicsCompressor(); sal.connect(c); c.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function tono(m, d = .4, v = .5, t = 0) { const a = ac.currentTime + t, g = ac.createGain(); g.gain.setValueAtTime(.0001, a); g.gain.linearRampToValueAtTime(v, a + .015); g.gain.exponentialRampToValueAtTime(.0001, a + d); g.connect(sal); [['triangle', 1, 1], ['sine', 2, .25]].forEach(([w, k, p]) => { const o = ac.createOscillator(), q = ac.createGain(); o.type = w; o.frequency.value = frec(m) * k; q.gain.value = p; o.connect(q); q.connect(g); o.start(a); o.stop(a + d + .05); }); }
  function secuencia(lista, els, paso = 380) { if (!audio()) return; const yo = ++turno; clearTimeout(voz); $$('.suena').forEach(x => x.classList.remove('suena')); let i = 0; (function f() { $$('.suena').forEach(x => x.classList.remove('suena')); if (yo !== turno || i >= lista.length) return; const e = els()[i]; e && e.classList.add('suena'); if (lista[i] !== null) tono(lista[i], paso / 1000 * 1.25); i++; voz = setTimeout(f, paso); })(); }

  /* ---------------- Pintar ---------------- */
  const bitsDe = (p, c) => { $$(`[data-${p}]`).forEach(b => { const [i, v] = b.dataset[p].split(',').map(Number), s = !!(c[i] & v); b.classList.toggle('on', s); b.setAttribute('aria-pressed', s); b.setAttribute('aria-label', `${CAN[i][1]}, bit de ${v}: ${s ? 1 : 0}`); b.firstChild.textContent = s ? 1 : 0; }); $$(`[data-v${p}]`).forEach(e => { const n = c[+e.dataset[p === 'b' ? 'vb' : 'vr']]; e.innerHTML = `<b class="txt-b10">${n}</b> = <b class="txt-b16">0x${hx(n)}</b>`; }); };
  function pinta() {
    const C = colores(), X = C.map(RGB), c = X[sel]; cx.clearRect(0, 0, N, N); cx.drawImage(disco, 0, 0); const v = C[sel].v; cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = `rgba(0,0,0,${(1 - v) * .85})`; cx.fillRect(0, 0, N, N); cx.globalCompositeOperation = 'source-over';
    const xy = k => [50 + Math.cos(k.h * PI / 180) * k.s * 46, 50 - Math.sin(k.h * PI / 180) * k.s * 46]; $('.rueda svg').innerHTML = C.map(k => { const [a, b] = xy(k); return `<line x1="50" y1="50" x2="${a}" y2="${b}" stroke="#fff" stroke-width=".9"/><line x1="50" y1="50" x2="${a}" y2="${b}" stroke="#0f172a" stroke-width=".35"/>`; }).join('');
    pts.forEach((p, i) => { const [a, b] = xy(C[i]); p.style.left = a + '%'; p.style.top = b + '%'; p.style.background = hex(X[i]); p.style.zIndex = i === sel ? 3 : i ? 1 : 2; p.classList.toggle('on', i === sel); p.setAttribute('aria-label', `Color ${i + 1}${i ? '' : ' (base)'}: ${hex(X[i])}. Flechas para moverlo`); });
    $('#cb-v').value = Math.round((regla === 'libre' ? C[sel].v : base.v) * 100); $$('[data-regla]').forEach(b => { const s = b.dataset.regla === regla; b.classList.toggle('on', s); b.setAttribute('aria-pressed', s); }); $('#cb-regla').textContent = REGLAS[regla][2];
    if ($('#cb-mu').children.length !== 5) $('#cb-mu').innerHTML = X.map((_, i) => `<button type="button" data-mu="${i}"></button>`).join(''); $$('[data-mu]').forEach((b, i) => { b.style.background = hex(X[i]); b.style.color = tinta(X[i]); b.classList.toggle('on', i === sel); b.setAttribute('aria-pressed', i === sel); b.innerHTML = `<span>${i ? '' : 'Base'}</span><span class="mono">${hex(X[i])}</span><span>♪ ${nota(midiDe(C[i]))}</span>`; });
    bitsDe('b', c); $('#cb-cuenta').innerHTML = `<span class="txt-b2">${c.map(n => bin(n)).join(' ')}</span> → <span class="txt-b10">${c.join(', ')}</span> → <span class="txt-b16">${hex(c)}</span>`;
  }
  let byte = 0; const codigos = () => [...palabra].map(l => l.charCodeAt(0));
  function lecturas() { const n = codigos()[byte] ?? 67, m = n < 128 ? n : null; $('#cb-lec').innerHTML = [['soft-b2', 'Binario', `<span class="txt-b2">${bin(n)}</span>`], ['soft-b10', 'Decimal', `<span class="txt-b10">${n}</span>`], ['soft-b16', 'Hexadecimal', `<span class="txt-b16">0x${hx(n)}</span>`], ['bg-light', 'Letra (ASCII)', esc(car(n))], ['', 'Rojo con esa intensidad', `${Math.round(n / 255 * 100)} %`, `background:rgb(${n},0,0);color:#fff`], ['soft-b8', 'Nota MIDI', m === null ? 'no existe' : `${nota(m)} <small style="font-size:.72rem">${frec(m).toFixed(1)} Hz</small>`]].map(([k, t, v, s]) => `<div class="${k}" style="${s || ''}">${t}<b>${v}</b></div>`).join(''); }
  function pintaPalabra() {
    const K = codigos(); byte = Math.max(0, Math.min(byte, K.length - 1)); $('#cb-letras').innerHTML = K.map((n, i) => `<button type="button" class="le" data-le="${i}" aria-label="Oír ${esc(car(n))}, nota ${nota(n)}"><b>${n === 32 ? '␣' : esc(String.fromCharCode(n))}</b><code>${bin(n)}</code>${n} · ${nota(n)}</button>`).join('') || '<span class="text-muted">Escribe al menos una letra.</span>';
    let h = ''; for (let i = 0; i < K.length; i += 3) { const c = [0, 1, 2].map(j => K[i + j] ?? 32); h += `<button type="button" class="tri border-0 fw-bold" data-tri="${c}" style="background:${hex(c)};color:${tinta(c)}" title="Llevar a la rueda"><span class="mono">${esc(c.map(n => n === 32 ? '␣' : String.fromCharCode(n)).join(''))}</span> → <span class="mono">${hex(c)}</span></button>`; } $('#cb-tri').innerHTML = h; lecturas();
  }
  const par = () => Math.max(0, 100 - Math.hypot(...meta.map((m, i) => m - ptsReto[i])) / Math.hypot(...meta.map(m => Math.max(m, 255 - m))) * 100);
  function pintaReto() { const p = par(), ok = meta.every((m, i) => m === ptsReto[i]); $('#cb-meta').style.cssText = `background:${hex(meta)};color:${tinta(meta)}`; $('#cb-tuyo').style.cssText = `background:${hex(ptsReto)};color:${tinta(ptsReto)}`; bitsDe('r', ptsReto); $('#cb-pct').textContent = (ok ? 100 : Math.min(99, Math.floor(p))) + ' %'; $('.met i').style.width = p + '%'; if (ok) { $('#cb-pista').innerHTML = `<b class="text-success">¡Exacto!</b> Era ${hex(meta)}.`; audio() && [60, 64, 67, 72].forEach((m, i) => tono(m, .5, .4, i * .1)); } }
  function nuevo() { const P = [0, 32, 64, 96, 128, 160, 192, 224]; do meta = [0, 1, 2].map(() => P[Math.random() * 8 | 0]); while (Math.max(...meta) < 96); ptsReto = [0, 0, 0]; $('#cb-pista').textContent = 'Solo necesitas los bits de 128, 64 y 32 de cada color.'; pintaReto(); }

  /* ---------------- Eventos ---------------- */
  const aviso = t => $('#cb-av').textContent = t;
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.regla) { if (d.regla === 'libre') libre = colores().map(c => ({ ...c })); else if (regla === 'libre') base = { ...libre[0] }; regla = d.regla; pinta(); }
    else if (d.mu) { sel = +d.mu; pinta(); audio() && tono(midiDe(colores()[sel]), .45); }
    else if (d.b) { const [i, v] = d.b.split(',').map(Number), c = RGB(colores()[sel]); c[i] ^= v; if (sel && regla !== 'libre') { libre = colores().map(x => ({ ...x })); regla = 'libre'; aviso('Cambié a «Libre» para respetar los bits exactos de este color.'); } const n = hsv(c); if (!n.s) n.h = colores()[sel].h; regla === 'libre' ? libre[sel] = n : base = n; pinta(); }
    else if (d.r) { const [i, v] = d.r.split(',').map(Number); ptsReto[i] ^= v; $('#cb-pista').textContent = ''; pintaReto(); }
    else if (d.pal) { palabra = d.pal; $('#cb-pal').value = palabra; byte = 0; pintaPalabra(); }
    else if (d.le) { byte = +d.le; lecturas(); audio() && codigos()[byte] > 32 && tono(codigos()[byte], .5); }
    else if (d.tri) { base = hsv(d.tri.split(',').map(Number)); if (regla === 'libre') regla = 'analogo'; sel = 0; pinta(); $('.rueda').scrollIntoView({ block: 'center' }); }
    else if (b.id === 'cb-mel') secuencia(colores().map(midiDe), () => $$('[data-mu]')); else if (b.id === 'cb-aco') { turno++; audio() && [...new Set(colores().map(midiDe))].forEach(m => tono(m, 1.6, .28)); }
    else if (b.id === 'cb-not') { const c = RGB(colores()[sel]), n = c.map(x => 255 - x); regla === 'libre' ? libre[sel] = hsv(n) : (base = hsv(n), sel = 0); aviso(`NOT ${hex(c)} = ${hex(n)}: cada 0 pasó a 1 y cada 1 a 0. El tono quedó del lado opuesto de la rueda.`); pinta(); }
    else if (b.id === 'cb-cop') { const t = ':root {\n' + colores().map((c, i) => `  --color-${i + 1}: ${hex(RGB(c))};`).join('\n') + '\n}'; navigator.clipboard ? navigator.clipboard.writeText(t).then(() => aviso('Paleta copiada como variables de CSS.'), () => aviso(t)) : aviso(t); }
    else if (b.id === 'cb-toca') secuencia(codigos().map(n => n === 32 ? null : n), () => $$('[data-le]'), 340); else if (b.id === 'cb-otro') nuevo(); else if (b.id === 'cb-ayuda') $('#cb-pista').innerHTML = `Rojo ${meta[0]}, verde ${meta[1]}, azul ${meta[2]}. Pásalos a binario.`;
  });
  $('#cb-v').addEventListener('input', e => { const v = e.target.value / 100; regla === 'libre' ? libre[sel] = { ...libre[sel], v } : base = { ...base, v }; pinta(); });
  $('#cb-pal').addEventListener('input', e => { const t = [...e.target.value].filter(l => l.charCodeAt(0) > 31 && l.charCodeAt(0) < 127).join(''); if (t !== e.target.value) e.target.value = t; palabra = t; pintaPalabra(); });
  $('#cb-pal').value = palabra; pinta(); pintaPalabra(); nuevo();
})();
