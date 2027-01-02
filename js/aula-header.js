/* ============================================================
   aula-header.js — header compartido de Aula Digital (solo JS)
   - Estado BLOQUEADO: solo marca + botón «Desbloquear» (el contenido de la página se ve normal).
   - Estado DESBLOQUEADO: desplegables con todas las páginas + botón «Bloquear».
   - La contraseña se comprueba como indica auth-config.js. El desbloqueo se guarda en sessionStorage,
     así que vale para todas las páginas de la pestaña hasta que se cierre.
   - El menú vive aquí (constante MENU): es la fuente única para el header y las tarjetas del index.
   - Campos de cada página: label, href, icon, desc (opcional), ext: true (se abre en otra pestaña),
     llave: 'id' del proyecto en apps-gs.js cuya contraseña se muestra con el botón de llave.
     Las contraseñas no están aquí: se piden a la hoja de cálculo al desbloquear.
   Uso en el index:  <script src="js/auth-config.js"></script><script src="js/apps-gs.js"></script><script src="js/aula-header.js"></script>
   Si la página está en una subcarpeta usa rutas relativas:
     <script src="../js/auth-config.js"></script><script src="../js/apps-gs.js"></script><script src="../js/aula-header.js"></script>
   El script detecta automáticamente su propio prefijo de ruta y ajusta todos los
   enlaces internos del menú para que funcionen desde cualquier nivel de directorio.
   ============================================================ */
(function () {
  const KEY = 'aula-unlocked';

  /* ===== DETECCIÓN AUTOMÁTICA DE PREFIJO DE RUTA =====
     Localiza la etiqueta <script> que cargó este archivo y extrae el prefijo
     (p. ej. "", "../", "../../") que antecede a "js/aula-header.js" en el atributo src.
     Esto permite que el MENU use rutas relativas a la raíz del proyecto y funcione
     correctamente desde index.html, Extras/, Programas_2024/, Cuadernillos/, etc. */
  const BASE = (function () {
    try {
      const scripts = document.querySelectorAll('script[src]');
      for (let i = scripts.length - 1; i >= 0; i--) {
        const src = scripts[i].getAttribute('src') || '';
        const match = src.match(/^(.*?)js\/aula-header\.js(\?.*)?$/);
        if (match) return match[1]; // e.g. "" | "../" | "../../"
      }
    } catch (e) { /* silent */ }
    return '';
  }());

  /* Resuelve un href del MENU aplicando el prefijo BASE si no es una URL absoluta */
  const resolveHref = href => /^(https?:)?\/\//i.test(href) ? href : BASE + href;
  /* ===== FUENTE ÚNICA DEL MENÚ =====
     Para agregar una página, añade una línea en "items" del grupo que corresponda.
     Todas las páginas y las tarjetas del index leen este objeto. */
  const MENU = {
    brand: { label: 'Aula Digital', icon: 'bi-mortarboard-fill', href: 'index.html' },
    groups: [
      { id: 'programas', label: 'Programas de Estudio 2024', short: 'Programas', icon: 'bi-journal-bookmark-fill', color: 'c-com', items: [
        { label: 'Programa Taller de Cómputo', href: 'Programas_2024/programa_taller_computo.html', icon: 'bi-laptop' },
        { label: 'Programa Cibernética 1', href: 'Programas_2024/programa_cibernetica1.html', icon: 'bi-cpu' },
        { label: 'Programa Cibernética 2', href: 'Programas_2024/programa_cibernetica2.html', icon: 'bi-motherboard' },
        { label: 'Programa Estadística 1', href: 'Programas_2024/programa_estadistica1.html', icon: 'bi-bar-chart-line' },
        { label: 'Programa Estadística 2', href: 'Programas_2024/programa_estadistica2.html', icon: 'bi-graph-up' },
        { label: 'Programa Matemáticas 1-4', href: 'Programas_2024/programa_matematicas1-4.html', icon: 'bi-calculator' },
        { label: 'Programa Cálculo 1-2', href: 'Programas_2024/programa_calculo1-2.html', icon: 'bi-infinity' },
        { label: 'Programa TLRIID 1-4', href: 'Programas_2024/programa_tlriid1-4.html', icon: 'bi-book', desc: 'Taller de Lectura, Redacción e Iniciación a la Investigación Documental' } ] },
      { id: 'cuadernillos', label: 'Cuadernillos', short: 'Cuadernillos', icon: 'bi-journal-text', color: 'c-cua', items: [
        { label: 'Cuadernillo Estadística 1', href: 'Cuadernillos/cuadernillo_estadistica1.html', icon: 'bi-bar-chart-line' },
        { label: 'Cuadernillo Estadística 2', href: 'Cuadernillos/cuadernillo_estadistica2.html', icon: 'bi-graph-up' } ] },
      { id: 'matematicas', label: 'Matemáticas', short: 'Matemáticas', icon: 'bi-calculator', color: 'c-mat', items: [
        { label: 'Los Números', href: 'Matematicas/los_numeros.html', icon: 'bi-hash' },
        { label: 'Fracciones', href: 'Matematicas/fracciones.html', icon: 'bi-pie-chart-fill' },
        { label: 'Variación directamente proporcional', href: 'Matematicas/variacion_proporcional.html', icon: 'bi-graph-up-arrow' },
        { label: 'Exponentes y Radicales', href: 'Matematicas/exponentes_radicales.html', icon: 'bi-superscript' },
        { label: 'Ángulos', href: 'Matematicas/angulos.html', icon: 'bi-rulers' },
        { label: 'Teorema de Pitágoras', href: 'Matematicas/pitagoras.html', icon: 'bi-triangle-half' } ] },
      { id: 'cibernetica', label: 'Cibernética', short: 'Cibernética', icon: 'bi-cpu', color: 'c-cib', items: [
        { label: 'Guía Taller de Cómputo', href: 'Cibernetica/taller_computo.html', icon: 'bi-pc-display' },
        { label: 'Precursores', href: 'Cibernetica/precursores.html', icon: 'bi-clock-history' },
        { label: 'Flujo Vivo: diagramas de flujo', href: 'Cibernetica/diagramas_flujo.html', icon: 'bi-diagram-2-fill' },
        { label: 'Circuitos eléctricos', href: 'Cibernetica/circuitos.html', icon: 'bi-lightning-charge-fill' },
        { label: 'Protoboard e Interconexiones', href: 'Cibernetica/protoboard.html', icon: 'bi-grid-3x3-gap-fill' },
        { label: 'Conversiones numéricas', href: 'Cibernetica/conversiones.html', icon: 'bi-123' },
        { label: 'Operaciones básicas binarios', href: 'Cibernetica/operaciones_basicas_binarios.html', icon: 'bi-calculator-fill' },
        { label: 'Compuertas lógicas', href: 'Cibernetica/compuertas_logicas.html', icon: 'bi-diagram-3-fill' },
        { label: 'Paquete Cibernética y Computación 2', href: 'Paquete/cibernetica-computacion2.html', icon: 'bi-box-seam-fill', llave: 'paquete-cibernetica2' },
        { label: 'Examen Cibernética', href: 'Cibernetica/examenes_cibernetica.html', icon: 'bi-file-earmark-check-fill' } ] },
      { id: 'estadistica', label: 'Estadística', short: 'Estadística', icon: 'bi-bar-chart-line', color: 'c-est', items: [
        { label: 'Distribución Muestral', href: 'Estadistica/distribucion_muestral.html', icon: 'bi-people-fill' },
        { label: 'Medidas de Dispersión', href: 'Estadistica/medidas_dispersion.html', icon: 'bi-arrows-expand' },
        { label: 'Amplitudes', href: 'Estadistica/amplitudes.html', icon: 'bi-distribute-horizontal' },
        { label: 'Cuartiles y Percentiles', href: 'Estadistica/cuartiles_percentiles.html', icon: 'bi-percent' },
        { label: 'Correlación Lineal', href: 'Estadistica/correlacion_lineal.html', icon: 'bi-graph-up' },
        { label: 'Probabilidad', href: 'Estadistica/probabilidad.html', icon: 'bi-dice-5-fill' },
        { label: 'Función de distribución de probabilidad', href: 'Estadistica/funcion_distribucion_probabilidad.html', icon: 'bi-bar-chart-line-fill' },
        { label: 'Distribución Binomial', href: 'Estadistica/distribucion_binomial.html', icon: 'bi-bar-chart-steps' },
        { label: 'Distribución Normal', href: 'Estadistica/distribucion_normal.html', icon: 'bi-activity' },
        { label: 'Proyectos finales EyP', href: 'Estadistica/proyectos_finales_eyp.html', icon: 'bi-journal-check' },
        { label: 'Examen Estadística', href: 'Estadistica/examenes_estadistica.html', icon: 'bi-file-earmark-check-fill' } ] },
      { id: 'extras', label: 'Extras', short: 'Extras', icon: 'bi-stars', color: 'c-ext', items: [
        { label: 'Página Asistencias', href: 'https://nequizunam.github.io/CCH-Page/', icon: 'bi-chat-square-text-fill', ext: true },
        { label: 'Guía CONAMAT', href: 'Extras/guia_conamat.html', icon: 'bi-trophy-fill' },
        { label: 'Tacur LibreOffice', href: 'Extras/libre_office.html', icon: 'bi-file-earmark-richtext-fill' },
        { label: 'Tacur IA Para PIA', href: 'Extras/tacur_ia-pia.html', icon: 'bi-chat-square-text-fill' },
        { label: 'Estilos Paginas Web', href: 'Extras/estilos_pagina_web.html', icon: 'bi-file-earmark-richtext-fill' },         
        { label: 'Prompts para Word', href: 'Extras/prompts_word.html', icon: 'bi-file-earmark-word-fill' },
        { label: 'Taller de prompts 3D', href: 'Extras/prompts_3d.html', icon: 'bi-badge-3d-fill' },
        { label: 'Laboratorio de Prompts', href: 'Extras/prompts_lab.html', icon: 'bi-chat-square-text-fill' },
        { label: 'Proyecto SILADIN: estrés', href: 'Extras/proyecto_siladin_estres.html', icon: 'bi-heart-pulse-fill' },
        { label: 'Tipos de modelos de IA', href: 'Extras/tipos_modelos_ia.html', icon: 'bi-cpu-fill', desc: 'Modelos rápidos y de razonamiento de Claude, Gemini y Copilot, con analogías animadas' },
        { label: 'Videos con IA', href: 'Extras/videos_ia.html', icon: 'bi-film', desc: 'Tipos de prompt para video y un estudio para armar el tuyo' } ] },
      /* Las direcciones de este grupo viven en js/apps-gs.js y se editan en Apps_GS/administrador */
      { id: 'apps', label: 'Páginas (Google Apps Script)', short: 'Apps GS', icon: 'bi-google', color: 'c-gs', apps: true,
        items: ((window.AULA_APPS || {}).apps || []).filter(a => a.menu === 'si' && a.url)
          .map(a => ({ label: a.nombre, href: a.url, icon: a.icono, ext: true, llave: a.llave === 'si' ? a.id : '', llaveHoja: true })) }
    ]
  };
  /* Contraseñas recibidas de la hoja; duran lo mismo que el desbloqueo */
  const KEY_CLAVES = 'aula-claves';
  const claves = () => { try { return JSON.parse(sessionStorage.getItem(KEY_CLAVES)) || {}; } catch (e) { return {}; } };
  const urlClaves = () => (((window.AULA_APPS || {}).apps || []).find(a => a.id === 'claves-aula') || {}).url || '';
  /* Pide las contraseñas a la hoja de cálculo. Si no responde, la llave ofrece el enlace a la hoja. */
  async function pedirClaves(password) {
    const url = urlClaves(); if (!url) return;
    try {
      const r = await (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ password }) })).json();
      if (r.ok && store.get()) sessionStorage.setItem(KEY_CLAVES, JSON.stringify(r.claves));
    } catch (e) { console.warn('No se pudieron leer las contraseñas de la hoja.', e); }
  }
  const store = {
    get: () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } },
    set: v => { try { v ? sessionStorage.setItem(KEY, '1') : [KEY, KEY_CLAVES].forEach(k => sessionStorage.removeItem(k)); } catch (e) { } }
  };
  /* PAGE: nombre del archivo actual para marcar el ítem activo en el menú.
     Se compara contra el href del MENU ya resuelto, por lo que siempre coincide. */
  const PAGE = location.pathname.split('/').pop() || 'index.html';
  const getMenu = () => MENU;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* linkAttrs aplica resolveHref para que todos los hrefs internos incluyan el prefijo BASE */
  const linkAttrs = i => `href="${esc(resolveHref(i.href))}"${i.ext ? ' target="_blank" rel="noopener noreferrer"' : ''}`;
  /* Botón de llave. En "Páginas (Google Apps Script)" (llaveHoja) abre directo la hoja de cálculo;
     en los demás grupos muestra la contraseña en un popover, o el enlace a la hoja si aún no se tiene. */
  const keyBtn = (i, cls = '') => {
    if (!i.llave) return '';
    const hoja = i.llaveHoja && (window.AULA_CONFIG || {}).hojaClaves;
    if (hoja) return `<a class="aula-key ${cls}" href="${esc(hoja)}" target="_blank" rel="noopener noreferrer" aria-label="Contraseña de ${esc(i.label)}: abrir la hoja de cálculo" title="Contraseña: abrir la hoja de cálculo"><i class="bi bi-key-fill" aria-hidden="true"></i></a>`;
    return `<button type="button" class="aula-key ${cls}" data-aula-pw="${esc(i.llave)}" aria-label="Ver la contraseña de ${esc(i.label)}" title="Contraseña"><i class="bi bi-key-fill"></i></button>`;
  };

  /* brandHTML también resuelve la ruta del enlace de inicio */
  const brandHTML = b => `<a class="navbar-brand fw-bold" href="${esc(resolveHref(b.href))}"><i class="bi ${b.icon} me-2"></i>${b.label}</a>`;

  function injectStyle() {
    if (document.getElementById('aula-header-style')) return;
    const st = document.createElement('style'); st.id = 'aula-header-style';
    st.textContent = `
      /* Fondo oscuro por defecto del header (v2.11.1). Especificidad 0: la regla propia de cada página manda. Videos con IA y
         Tipos de modelos no traían ninguna y su header quedaba transparente (letras blancas sobre el contenido). */
      :where(.app-navbar){background:linear-gradient(90deg,#0f172a,#1e293b);box-shadow:0 4px 14px rgba(0,0,0,.25)}
      .app-navbar .aula-dd{max-height:75vh;overflow-y:auto}
      .app-navbar .aula-dd li{display:flex;align-items:center;gap:.25rem}
      .app-navbar .aula-dd li > .dropdown-item{display:flex;align-items:center;gap:.5rem;flex:1;min-width:0}
      .app-navbar .aula-dd .ext{margin-left:auto;font-size:.75rem;opacity:.6}
      .app-navbar .aula-dd .dd-head{font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:#64748b;padding:.35rem .8rem .2rem}
      .aula-key{border:0;text-decoration:none;background:#fff4e0;color:#b45309;border-radius:8px;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}
      .aula-key:hover,.aula-key[aria-describedby]{background:#f08c00;color:#fff}
      .aula-key:focus-visible{outline:3px solid #f08c00;outline-offset:2px}
      .aula-pw-pop{font-size:.85rem}
      .aula-pw-pop .pw{font:700 1rem 'Courier New',monospace;background:#f1f5f9;border-radius:8px;padding:.25rem .5rem;display:inline-block;user-select:all}
      .aula-pw-pop .cp{border:0;background:#1e293b;color:#fff;border-radius:999px;font-size:.75rem;font-weight:700;padding:.2rem .7rem;margin-left:.35rem}
      @media (min-width:1200px){.app-navbar .navbar-nav .nav-link{padding-left:.55rem;padding-right:.55rem}}
      /* Solo celular: al desplazarse el header de Aula Digital (con su menú) se oculta por completo y solo se ve
         al inicio de la página; las barras de sección quedan arriba y se achican.
         html.aula-min lo pone compacto(); html.aula-pin, pinHeader(); --aula-hdr es la altura real del header. */
      @media (max-width:767.98px){
        html.aula-min #app-header .app-navbar{display:none}
        html.aula-pin :is(.sec-nav,.top-nav,.pills-wrap,.tabs-sticky){top:var(--aula-hdr,56px)!important;scrollbar-width:none}
        html.aula-pin :is(.sec-nav,.top-nav,.pills-wrap,.tabs-sticky)::-webkit-scrollbar{display:none}
        :is(.sec-nav,.top-nav,.pills-wrap,.tabs-sticky) :is(a,.nav-link,.in,.wrap,.nav){transition:font-size .2s ease,padding .2s ease}
        html.aula-min :is(.sec-nav,.top-nav) a{font-size:.74rem!important;padding:.32rem .65rem!important}
        html.aula-min .sec-nav :is(.in,.wrap){padding-top:.18rem!important;padding-bottom:.18rem!important}
        html.aula-min .sec-nav :is(.in,.wrap) a{padding:.18rem .6rem!important}
        html.aula-min .sec-nav .tools{padding:.1rem .4rem!important}
        html.aula-min .sec-nav .tools .btn{padding:.1rem .4rem;font-size:.72rem}
        html.aula-min .pills-wrap .nav{padding-top:.25rem!important;padding-bottom:.25rem!important}
        html.aula-min .pills-wrap .nav-link{font-size:.74rem;padding:.18rem .6rem!important}
        html.aula-min .pills-wrap .nav-link .n{width:1.15rem;height:1.15rem;font-size:.66rem}
        html.aula-min .tabs-sticky{padding-top:.2rem!important;padding-bottom:.2rem!important}
        html.aula-min .tabs-sticky .nav-link{font-size:.74rem;padding:.22rem .65rem}
        /* .ctl: barra de control de Probabilidad, Binomial, Normal, FDP y Fracciones (grupos + herramientas + secciones) */
        html.aula-pin .ctl{top:var(--aula-hdr,56px)!important}
        html.aula-min .ctl .ctl-row{padding-top:.2rem!important;padding-bottom:.1rem!important;gap:.3rem .4rem}
        html.aula-min .ctl .grp-bar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
        html.aula-min .ctl .grp-bar::-webkit-scrollbar{display:none}
        html.aula-min .ctl .grp-bar button{font-size:.72rem;padding:.14rem .6rem;white-space:nowrap;flex:0 0 auto}
        html.aula-min .ctl .tools .btn{font-size:.72rem!important;padding:.1rem .6rem!important}
        html.aula-min .ctl .pie-sw{font-size:.72rem;padding:.06rem .55rem;gap:.3rem}
        html.aula-min .ctl .pie-sw .form-check-input{width:2em;height:1.05em}
        :is(.ctl .grp-bar button,.ctl .tools .btn,.ctl .pie-sw){transition:font-size .2s ease,padding .2s ease}
      }
      @media (max-width:767.98px) and (prefers-reduced-motion:reduce){
        :is(.sec-nav,.top-nav,.pills-wrap,.tabs-sticky,.ctl) *{transition:none!important}
      }
    `;
    document.head.appendChild(st);
  }

  /* Activa los popovers de contraseña dentro de un contenedor (header o index) */
  function initKeys(root) {
    if (!window.bootstrap || !bootstrap.Popover) return;
    (root || document).querySelectorAll('[data-aula-pw]').forEach(b => {
      if (bootstrap.Popover.getInstance(b)) return;
      new bootstrap.Popover(b, {
        html: true, sanitize: false, trigger: 'click', placement: 'auto', container: 'body', customClass: 'aula-pw-pop',
        title: '<i class="bi bi-key-fill me-1"></i>Contraseña',
        content: () => {
          const c = claves()[b.dataset.aulaPw], hoja = (window.AULA_CONFIG || {}).hojaClaves;
          if (c) return `<span class="pw">${esc(c)}</span><button type="button" class="cp" data-aula-copy="${esc(c)}">Copiar</button>`;
          return 'Está en la hoja de cálculo.' + (hoja ? ` <a href="${esc(hoja)}" target="_blank" rel="noopener noreferrer">Abrir hoja</a>` : '');
        }
      });
    });
  }
  function closeKeys(except) {
    if (!window.bootstrap || !bootstrap.Popover) return;
    document.querySelectorAll('[data-aula-pw]').forEach(b => { if (b !== except) { const p = bootstrap.Popover.getInstance(b); if (p) p.hide(); } });
  }

  function render() {
    const box = document.getElementById('app-header'); if (!box) return;
    const unlocked = store.get();
    closeKeys();
    if (!unlocked) {
      box.innerHTML = `<nav class="navbar navbar-dark app-navbar sticky-top"><div class="container">${brandHTML(MENU.brand)}
        <button class="btn btn-outline-light rounded-pill fw-bold" type="button" data-unlock><i class="bi bi-lock-fill me-1"></i>Desbloquear</button></div></nav>`;
    } else {
      const groups = MENU.groups.map(g => {
        const hasActive = g.items.some(i => resolveHref(i.href).split('/').pop() === PAGE);
        const items = g.items.map(i => {
          const resolved = resolveHref(i.href);
          const isActive = resolved.split('/').pop() === PAGE;
          return `<li><a class="dropdown-item ${isActive ? 'active' : ''} ${i.disabled ? 'disabled' : ''}" ${linkAttrs(i)}><i class="bi ${i.icon || 'bi-dot'}"></i><span>${esc(i.label)}</span>${i.ext ? '<i class="bi bi-box-arrow-up-right ext" aria-hidden="true"></i>' : ''}</a>${keyBtn(i)}</li>`;
        }).join('');
        const auto = g.items.some(i => i.llave) ? ' data-bs-auto-close="outside"' : '';
        return `<li class="nav-item dropdown"><a class="nav-link dropdown-toggle ${hasActive ? 'active-group' : ''}" href="#" role="button" data-bs-toggle="dropdown"${auto} aria-expanded="false" title="${esc(g.label)}"><i class="bi ${g.icon} me-1"></i><span class="d-xl-none">${esc(g.label)}</span><span class="d-none d-xl-inline">${esc(g.short || g.label)}</span></a><ul class="dropdown-menu dropdown-menu-end aula-dd"><li class="dd-head">${esc(g.label)}</li>${items}</ul></li>`;
      }).join('');
      box.innerHTML = `<nav class="navbar navbar-expand-xl navbar-dark app-navbar sticky-top"><div class="container-fluid px-lg-4">${brandHTML(MENU.brand)}
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainMenu" aria-controls="mainMenu" aria-expanded="false" aria-label="Abrir menú"><span class="navbar-toggler-icon"></span></button>
        <div class="collapse navbar-collapse" id="mainMenu"><ul class="navbar-nav ms-auto mb-2 mb-xl-0 align-items-xl-center">${groups}
          <li class="nav-item ms-xl-2 my-1 my-xl-0"><a class="btn btn-sm btn-warning rounded-pill fw-bold" href="${esc(resolveHref('index.html#admin'))}" title="Administrador de Apps GS"><i class="bi bi-sliders me-1" aria-hidden="true"></i>Administrar</a></li>
          <li class="nav-item ms-xl-2"><button class="btn btn-sm btn-outline-light rounded-pill fw-bold" type="button" data-lock><i class="bi bi-unlock-fill me-1"></i>Bloquear</button></li></ul></div></div></nav>`;
      initKeys(box);
    }
    document.dispatchEvent(new CustomEvent('aula-auth', { detail: { unlocked } }));
  }

  /* MD5 (RFC 1321) en hexadecimal; el texto se toma como UTF-8. crypto.subtle no ofrece MD5. */
  function md5(text) {
    const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    const bytes = new TextEncoder().encode(text), n = bytes.length;
    const buf = new DataView(new ArrayBuffer(((n + 8) >> 6) * 64 + 64));
    bytes.forEach((b, i) => buf.setUint8(i, b));
    buf.setUint8(n, 0x80);
    buf.setUint32(buf.byteLength - 8, n * 8, true);
    let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
    for (let o = 0; o < buf.byteLength; o += 64) {
      let [a, b, c, d] = h;
      for (let i = 0; i < 64; i++) {
        const r = i >> 4;
        const f = r === 0 ? (b & c) | (~b & d) : r === 1 ? (d & b) | (~d & c) : r === 2 ? b ^ c ^ d : c ^ (b | ~d);
        const g = r === 0 ? i : r === 1 ? (5 * i + 1) % 16 : r === 2 ? (3 * i + 5) % 16 : (7 * i) % 16;
        const k = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
        const x = (a + f + k + buf.getUint32(o + g * 4, true)) | 0, s = S[r * 4 + i % 4];
        a = d; d = c; c = b; b = (b + ((x << s) | (x >>> (32 - s)))) | 0;
      }
      h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d].map(v => v | 0);
    }
    return h.map(v => [0, 8, 16, 24].map(k => ((v >>> k) & 255).toString(16).padStart(2, '0')).join('')).join('');
  }

  function ensureModal() {
    if (document.getElementById('unlockModal')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal fade" id="unlockModal" tabindex="-1" aria-labelledby="unlockTitle" aria-hidden="true"><div class="modal-dialog modal-dialog-centered modal-sm"><div class="modal-content">
        <form id="unlockForm" autocomplete="off">
          <div class="modal-header"><h5 class="modal-title fw-bold" id="unlockTitle"><i class="bi bi-lock-fill me-2 text-primary"></i>Desbloquear</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div>
          <div class="modal-body"><label for="unlockPass" class="form-label small fw-bold">Contraseña</label>
            <div class="input-group"><input type="password" class="form-control" id="unlockPass" autocomplete="off"><button class="btn btn-outline-secondary" type="button" id="unlockEye" aria-label="Mostrar u ocultar"><i class="bi bi-eye"></i></button></div>
            <div class="text-danger small fw-bold mt-2" id="unlockErr" hidden></div></div>
          <div class="modal-footer"><button type="submit" class="btn btn-primary rounded-pill px-4"><i class="bi bi-unlock-fill me-1"></i>Entrar</button></div>
        </form></div></div></div>`);
    const el = document.getElementById('unlockModal'), form = document.getElementById('unlockForm'), inp = document.getElementById('unlockPass'), err = document.getElementById('unlockErr');
    const modal = () => bootstrap.Modal.getOrCreateInstance(el);
    el.addEventListener('shown.bs.modal', () => inp.focus());
    el.addEventListener('hidden.bs.modal', () => { inp.value = ''; inp.type = 'password'; err.hidden = true; });
    document.getElementById('unlockEye').addEventListener('click', () => { inp.type = inp.type === 'password' ? 'text' : 'password'; });
    const fallo = t => { err.textContent = t; err.hidden = false; inp.select(); };
    form.addEventListener('submit', ev => {
      ev.preventDefault(); err.hidden = true;
      const cfg = window.AULA_CONFIG || {}, pass = inp.value;
      if (!cfg.passwordMd5) return fallo('No se encontró auth-config.js.');
      if (md5(pass) !== String(cfg.passwordMd5).trim().toLowerCase()) return fallo('Contraseña incorrecta.');
      store.set(true); modal().hide(); render(); pedirClaves(pass);
    });
  }

  /* Si la página tiene barra de secciones pegajosa (top:56px), el header también debe quedarse fijo;
     si no, se va con el scroll y deja un hueco de 56px sobre la barra.
     Barras conocidas: .sec-nav (casi todas), .top-nav (Circuitos, Protoboard), .pills-wrap (Videos con IA,
     Tipos de modelos) y .tabs-sticky (Proyectos finales). */
  const BARRAS = '.sec-nav,.top-nav,.pills-wrap,.tabs-sticky';
  function pinHeader() {
    if (!document.querySelector(BARRAS)) return;
    document.documentElement.classList.add('aula-pin');
    if (document.getElementById('aula-pin-style')) return;
    const st = document.createElement('style'); st.id = 'aula-pin-style';
    /* .sec-nav, .pills-wrap y .tabs-sticky se ven en todos los tamaños: header fijo siempre (v2.10.1 corrige el hueco
       de escritorio en Videos con IA, Tipos de modelos y Proyectos finales). .top-nav (Circuitos, Protoboard) solo
       existe debajo de 992 px (d-lg-none): ahí basta fijarlo en celular. */
    st.textContent = document.querySelector('.sec-nav,.pills-wrap,.tabs-sticky') ? '#app-header{position:sticky;top:0;z-index:1040}'
      : '@media (max-width:767.98px){#app-header{position:sticky;top:0;z-index:1040}}';
    document.head.appendChild(st);
  }

  /* Solo celular (menos de 768 px) y solo con header fijo: al bajar más de 100 px el header se oculta (html.aula-min) y vuelve
     a verse al regresar al inicio (menos de 8 px). El margen es mayor que la altura del header para que no parpadee
     cuando el navegador reacomoda el scroll. Con el menú abierto no se oculta.
     --aula-hdr guarda la altura real del header para que las barras de sección queden pegadas debajo.
     En escritorio no hace nada. */
  function compacto() {
    const html = document.documentElement, hdr = document.getElementById('app-header');
    /* Solo donde el header se queda fijo (páginas con barra de secciones); en las demás se va con el scroll. */
    if (!hdr || !window.matchMedia || !html.classList.contains('aula-pin')) return;
    const mq = matchMedia('(max-width: 767.98px)');
    let on = false, tick = false;
    const poner = v => { if (v !== on) { on = v; html.classList.toggle('aula-min', v); } };
    const menuAbierto = () => !!hdr.querySelector('.navbar-collapse.show,.navbar-collapse.collapsing');
    const barra = document.querySelector('.ctl,' + BARRAS);
    /* --aula-top: header + barra de secciones, para lo que se pega debajo de ambos (p. ej. la vista previa de Prompts 3D) */
    const medir = () => {
      html.style.setProperty('--aula-hdr', hdr.offsetHeight + 'px');
      if (barra) html.style.setProperty('--aula-top', (hdr.offsetHeight + barra.offsetHeight) + 'px');
    };
    const revisar = () => {
      tick = false;
      if (!mq.matches || menuAbierto()) return poner(false);
      const y = window.scrollY || html.scrollTop;
      if (!on && y > 100) poner(true); else if (on && y < 8) poner(false);
    };
    window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(revisar); } }, { passive: true });
    if (mq.addEventListener) mq.addEventListener('change', revisar); else if (mq.addListener) mq.addListener(revisar);
    hdr.addEventListener('show.bs.collapse', () => poner(false));
    hdr.addEventListener('hidden.bs.collapse', revisar);
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(medir); ro.observe(hdr); if (barra) ro.observe(barra); }
    else window.addEventListener('resize', medir);
    medir(); revisar();
  }

  function init() {
    injectStyle(); pinHeader(); ensureModal(); render(); compacto();
    document.addEventListener('click', e => {
      if (e.target.closest('[data-unlock]')) { if (window.bootstrap) bootstrap.Modal.getOrCreateInstance(document.getElementById('unlockModal')).show(); }
      if (e.target.closest('[data-lock]')) { store.set(false); render(); }
      const k = e.target.closest('[data-aula-pw]');
      if (k) { e.preventDefault(); e.stopPropagation(); closeKeys(k); }
      const c = e.target.closest('[data-aula-copy]');
      if (c) {
        const done = () => { c.textContent = '¡Copiada!'; setTimeout(() => { c.textContent = 'Copiar'; }, 1500); };
        try { navigator.clipboard.writeText(c.dataset.aulaCopy).then(done, () => { }); } catch (err) { }
        return;
      }
      if (!k && !e.target.closest('.popover')) closeKeys();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeKeys(); });
  }
  window.AulaHeader = { isUnlocked: store.get, getMenu, render, initKeys, keyBtn, md5 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
