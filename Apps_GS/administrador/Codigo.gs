/**
 * ADMINISTRADOR DE APPS GS · v1.0.0
 * Guarda en una hoja de cálculo las direcciones de todos los proyectos de Apps Script
 * y puede publicarlas en el Aula Digital (js/apps-gs.js en GitHub).
 *
 * Las contraseñas viven solo en la columna Password de «Hoja 1». El Aula las pide con doPost.
 *
 * Archivos: Codigo.gs + index.html. Se instala dentro de la hoja (ver README.md).
 * Dos implementaciones, ambas ejecutadas como «Yo»:
 *   - Administrador:        acceso «Solo yo».
 *   - Contraseñas del Aula: acceso «Cualquier persona» (solo responde a la contraseña maestra).
 */
const HOJA = 'Proyectos_GS';
const HISTORIAL = 'Historial_GS';
const CAMPOS = ['id', 'nombre', 'tipo', 'descripcion', 'estado', 'version', 'url', 'editor', 'hoja', 'carpeta',
  'directorio', 'usadoEn', 'icono', 'menu', 'llave', 'notas', 'actualizado'];
const ENC_HISTORIAL = ['fecha', 'id', 'campo', 'antes', 'despues'];
const CAMPOS_URL = ['url', 'editor', 'hoja', 'carpeta'];
const TIPOS = ['Apps Script', 'GitHub', 'Otro'];
const ESTADOS = ['Activo', 'En desarrollo', 'Obsoleto'];
const HOJA_CLAVES = 'Hoja 1';     // Nombre | Tipo | Password | URL: aquí viven las contraseñas
const PASSWORD_MD5 = 'cc66bc63aa72adbc8b22ff56c8d2c99d'; // contraseña maestra: el mismo valor que js/auth-config.js
const MAX_INTENTOS = 10;          // contraseñas incorrectas permitidas cada 15 minutos
const GITHUB = { repo: 'NequizUNAM/CCH-Docs', rama: 'main', archivo: 'js/apps-gs.js' };

/* ===== Menú de la hoja y página ===== */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Apps GS')
    .addItem('Preparar hojas', 'prepararHojas')
    .addItem('Agregar proyectos que falten de «' + HOJA_CLAVES + '»', 'agregarFaltantes')
    .addItem('Guardar token de GitHub', 'guardarToken')
    .addToUi();
}

function prepararHojas() {
  const ui = SpreadsheetApp.getUi();
  hoja_(HOJA, CAMPOS);
  hoja_(HISTORIAL, ENC_HISTORIAL);
  ui.alert('Listo: existen las hojas ' + HOJA + ' e ' + HISTORIAL + '.');
}

/** Agrega al administrador los proyectos que solo están en la hoja de contraseñas. */
function agregarFaltantes() {
  const proyectos = leer_().proyectos;
  const lista = filasClaves_().filas.filter(f => f.nombre && f.url && !proyectos.some(p => coincide_(p, f))).map(f => ({
    id: f.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60),
    nombre: f.nombre, tipo: /github/i.test(f.tipo) ? 'GitHub' : 'Apps Script', estado: 'Activo', url: f.url, clave: f.clave
  }));
  if (lista.length) conCandado_(() => { escribir_(lista.map(validar_)); });
  SpreadsheetApp.getUi().alert(lista.length ? 'Se agregaron ' + lista.length + ' proyectos.' : 'No falta ninguno.');
}

function guardarToken() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Token de GitHub', 'Pega el token (vacío para borrarlo):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const token = r.getResponseText().trim();
  const props = PropertiesService.getScriptProperties();
  if (token) props.setProperty('GITHUB_TOKEN', token); else props.deleteProperty('GITHUB_TOKEN');
  ui.alert(token ? 'Token guardado.' : 'Token borrado.');
}

function doGet() {
  verificar_();
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Administrador de Apps GS')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * El Aula envía la contraseña maestra y recibe { ok, claves: { id: contraseña } }.
 * Solo se entregan las de proyectos con «Mostrar llave» en Sí. Es la única función abierta al público.
 */
function doPost(e) {
  const responder = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const cache = CacheService.getScriptCache();
    const intentos = Number(cache.get('intentos') || 0);
    if (intentos >= MAX_INTENTOS) return responder({ ok: false, code: 'espera' });
    const datos = JSON.parse(e.postData.contents);
    if (md5_(String(datos.password || '')) !== PASSWORD_MD5) {
      cache.put('intentos', String(intentos + 1), 900);
      return responder({ ok: false, code: 'clave' });
    }
    const claves = {};
    leer_().proyectos.forEach(p => { if (p.llave === 'si' && p.clave) claves[p.id] = p.clave; });
    return responder({ ok: true, claves: claves });
  } catch (err) {
    console.error(err);
    return responder({ ok: false, code: 'error' });
  }
}

/* ===== Funciones que llama la página ===== */

function cargar() {
  verificar_();
  const sh = hoja_(HISTORIAL, ENC_HISTORIAL);
  const n = Math.min(300, sh.getLastRow() - 1);
  const historial = n > 0
    ? sh.getRange(sh.getLastRow() - n + 1, 1, n, ENC_HISTORIAL.length).getDisplayValues().reverse()
      .map(f => objeto_(ENC_HISTORIAL, f))
    : [];
  return {
    proyectos: leer_().proyectos,
    historial: historial,
    publicar: !!PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN')
  };
}

function guardar(proyecto) {
  return conCandado_(() => { escribir_([validar_(proyecto)]); });
}

/** Agrega o actualiza varios proyectos; un campo vacío no borra lo guardado. Si alguno no es válido, no escribe ninguno. */
function importar(proyectos) {
  verificar_();
  if (!Array.isArray(proyectos) || !proyectos.length) throw new Error('El respaldo no tiene proyectos.');
  return conCandado_(() => {
    const actuales = leer_().proyectos;
    escribir_(proyectos.map(p => {
      const v = validar_(p), antes = actuales.find(x => x.id === v.id);
      if (antes) CAMPOS.concat('clave').forEach(c => { if (!v[c]) v[c] = antes[c]; });
      return v;
    }));
  });
}

function eliminar(id) {
  return conCandado_(() => {
    const { sh, filas, proyectos } = leer_();
    const p = proyectos.find(x => x.id === id);
    if (!p) throw new Error('El proyecto ya no existe.');
    // Se guarda completo en el historial para poder recuperarlo.
    anotar_([[p.id, 'ELIMINADO', JSON.stringify(p), '']]);
    sh.deleteRow(filas[id]);
  });
}

/** Sube js/apps-gs.js a GitHub. El sitio se actualiza solo uno o dos minutos después. */
function publicar(texto) {
  verificar_();
  if (!/^\/\* [\s\S]*window\.AULA_APPS = \{[\s\S]*\};\s*$/.test(String(texto))) throw new Error('El archivo no tiene el formato esperado.');
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('Falta el token: en la hoja, menú Apps GS › Guardar token de GitHub.');
  const url = 'https://api.github.com/repos/' + GITHUB.repo + '/contents/' + GITHUB.archivo;
  const pedir = (u, extra) => UrlFetchApp.fetch(u, Object.assign({
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, muteHttpExceptions: true
  }, extra));

  const actual = pedir(url + '?ref=' + GITHUB.rama);
  if (actual.getResponseCode() !== 200) throw new Error('GitHub no encontró ' + GITHUB.archivo + ' (HTTP ' + actual.getResponseCode() + '). Revisa el token y que el archivo ya esté en el repositorio.');
  const r = pedir(url, {
    method: 'put', contentType: 'application/json',
    payload: JSON.stringify({
      message: 'Apps GS: direcciones actualizadas desde el administrador',
      content: Utilities.base64Encode(texto, Utilities.Charset.UTF_8),
      sha: JSON.parse(actual.getContentText()).sha, branch: GITHUB.rama
    })
  });
  if (r.getResponseCode() !== 200) throw new Error('GitHub no aceptó el cambio (HTTP ' + r.getResponseCode() + ').');
  return true;
}

/* ===== Internas (terminan en _: la página no puede llamarlas) ===== */

/** Solo el dueño, aunque por error se implemente con acceso para otras personas. */
function verificar_() {
  const activo = Session.getActiveUser().getEmail();
  if (!activo || activo !== Session.getEffectiveUser().getEmail()) throw new Error('Solo el dueño puede usar el administrador.');
}

function conCandado_(fn) {
  verificar_();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { fn(); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  return cargar();
}

function objeto_(claves, valores) {
  const o = {};
  claves.forEach((c, i) => { o[c] = String(valores[i] == null ? '' : valores[i]).trim(); });
  return o;
}

/** Abre la hoja o la crea; agrega al final las columnas que falten sin mover las demás. */
function hoja_(nombre, encabezados) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
  const actuales = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0] : [];
  const faltan = encabezados.filter(e => actuales.indexOf(e) < 0);
  if (faltan.length) {
    const sobran = actuales.length + faltan.length - sh.getMaxColumns();
    if (sobran > 0) sh.insertColumnsAfter(sh.getMaxColumns(), sobran);
    sh.getRange(1, actuales.length + 1, 1, faltan.length).setValues([faltan])
      .setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffffff');
    // Texto sin formato: así «1.0» no se convierte en 1.
    sh.getRange(1, actuales.length + 1, sh.getMaxRows(), faltan.length).setNumberFormat('@');
    sh.setFrozenRows(1);
  }
  return sh;
}

function leer_() {
  const sh = hoja_(HOJA, CAMPOS);
  const datos = sh.getDataRange().getDisplayValues();
  const enc = datos[0], filas = {}, proyectos = [];
  datos.slice(1).forEach((f, i) => {
    const p = objeto_(CAMPOS, CAMPOS.map(c => f[enc.indexOf(c)]));
    if (!p.id || filas[p.id]) return;
    filas[p.id] = i + 2;
    proyectos.push(p);
  });
  const claves = filasClaves_().filas;
  proyectos.forEach(p => { p.clave = (claves.find(f => coincide_(p, f)) || {}).clave || ''; });
  return { sh, enc, filas, proyectos };
}

/** Filas de la hoja de contraseñas y la posición de sus columnas. */
function filasClaves_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_CLAVES);
  if (!sh) throw new Error('No existe la hoja «' + HOJA_CLAVES + '».');
  const datos = sh.getDataRange().getDisplayValues(), col = {};
  [['nombre', 'nombre'], ['tipo', 'tipo'], ['clave', 'password'], ['url', 'url']].forEach(([k, t]) => {
    col[k] = datos[0].findIndex(x => x.trim().toLowerCase() === t);
    if (col[k] < 0) throw new Error('A la hoja «' + HOJA_CLAVES + '» le falta la columna ' + t + '.');
  });
  const filas = datos.slice(1).map((f, i) => ({
    fila: i + 2, nombre: f[col.nombre].trim(), tipo: f[col.tipo].trim(), clave: f[col.clave].trim(), url: f[col.url].trim()
  }));
  return { sh, col, filas };
}

/** Misma URL, o la página del Aula que usa el proyecto (así se anota el Paquete). */
function coincide_(p, f) {
  return !!f.url && (f.url === p.url || (/\.html$/.test(p.usadoEn) && f.url.endsWith('/' + p.usadoEn)));
}

/** Lleva a la hoja de contraseñas la contraseña y la URL que cambiaron. */
function sincronizarClave_(antes, n) {
  const { sh, col, filas } = filasClaves_();
  const f = filas.find(x => coincide_(antes || n, x));
  const poner = (fila, k, v) => sh.getRange(fila, col[k] + 1).setNumberFormat('@').setValue(celda_(v));
  if (f) {
    // Un proyecto nuevo sin contraseña no borra la que ya estaba anotada.
    if (f.clave !== n.clave && (antes || n.clave)) poner(f.fila, 'clave', n.clave);
    if (antes && f.url === antes.url && n.url && n.url !== f.url) poner(f.fila, 'url', n.url);
  } else if (n.clave) {
    if (!n.url) throw new Error('Para guardar la contraseña de «' + n.nombre + '» falta la URL de la aplicación.');
    const fila = sh.getLastRow() + 1;
    if (fila > sh.getMaxRows()) sh.insertRowAfter(sh.getMaxRows());
    poner(fila, 'nombre', n.nombre); poner(fila, 'tipo', n.tipo); poner(fila, 'clave', n.clave); poner(fila, 'url', n.url);
  }
}

function md5_(t) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, t, Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}

function validar_(p) {
  const v = objeto_(CAMPOS, CAMPOS.map(c => (p || {})[c]));
  if (!/^[a-z0-9][a-z0-9-]{1,59}$/.test(v.id)) throw new Error('El identificador «' + v.id + '» solo admite minúsculas, números y guiones.');
  if (!v.nombre) throw new Error('Falta el nombre de «' + v.id + '».');
  if (!v.tipo) v.tipo = 'Apps Script';
  if (TIPOS.indexOf(v.tipo) < 0) throw new Error('Tipo no válido en «' + v.nombre + '».');
  if (ESTADOS.indexOf(v.estado) < 0) throw new Error('Estado no válido en «' + v.nombre + '».');
  CAMPOS_URL.forEach(c => {
    if (v[c] && !/^https:\/\/[^\s"'<>]+$/.test(v[c])) throw new Error('La dirección «' + c + '» de «' + v.nombre + '» debe empezar con https://');
  });
  v.menu = v.menu === 'si' ? 'si' : 'no';
  v.llave = v.llave === 'si' ? 'si' : 'no';
  v.clave = String((p || {}).clave == null ? '' : p.clave).trim();
  return v;
}

/** Un texto que empieza con «=» se guardaría como fórmula; el espacio se quita al leer. */
function celda_(v) { return /^=/.test(v) ? ' ' + v : v; }

function escribir_(nuevos) {
  const { sh, enc, filas, proyectos } = leer_();
  const ahora = fecha_();
  const cambios = [];
  nuevos.forEach(n => {
    const antes = proyectos.find(x => x.id === n.id);
    const distintos = CAMPOS.filter(c => c !== 'actualizado' && c !== 'id' && (antes ? antes[c] : '') !== n[c]);
    const cambioClave = !!antes && antes.clave !== n.clave;
    if (antes && !distintos.length && !cambioClave) return;
    sincronizarClave_(antes, n);
    n.actualizado = ahora;
    const fila = antes ? filas[n.id] : sh.getLastRow() + 1;
    if (fila > sh.getMaxRows()) sh.insertRowAfter(sh.getMaxRows());
    CAMPOS.forEach(c => {
      if (antes && c !== 'actualizado' && distintos.indexOf(c) < 0) return;
      sh.getRange(fila, enc.indexOf(c) + 1).setNumberFormat('@').setValue(celda_(n[c]));
    });
    if (antes) distintos.forEach(c => cambios.push([n.id, c, antes[c], n[c]]));
    else cambios.push([n.id, 'CREADO', '', n.url]);
    if (cambioClave) cambios.push([n.id, 'clave', antes.clave, n.clave]);
  });
  anotar_(cambios);
}

function anotar_(cambios) {
  if (!cambios.length) return;
  const sh = hoja_(HISTORIAL, ENC_HISTORIAL), ahora = fecha_();
  const inicio = sh.getLastRow() + 1, faltan = inicio + cambios.length - 1 - sh.getMaxRows();
  if (faltan > 0) sh.insertRowsAfter(sh.getMaxRows(), faltan);
  sh.getRange(inicio, 1, cambios.length, ENC_HISTORIAL.length).setNumberFormat('@')
    .setValues(cambios.map(c => [ahora].concat(c.map(celda_))));
}

function fecha_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); }
