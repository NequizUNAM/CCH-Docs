/* sw-registro.js · Activa sw.js (guarda librerías y estilos en el equipo para que el sitio abra rápido).
   Uso: <script src="../js/sw-registro.js" defer></script>   Autor: Pedro Nequiz · 2026 */
(function () {
  var me = document.currentScript;
  if (!me || !('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  var sw = new URL('../sw.js', me.src);
  addEventListener('load', function () {
    navigator.serviceWorker.register(sw.href, { scope: new URL('./', sw).pathname }).catch(function (e) { console.warn('[sw] no se pudo activar', e); });
  });
})();
