/* ============================================================
   auth-config.js — configuración de acceso (solo JS, sin servidor)
   Las contraseñas de las apps NO están en el sitio: viven en la hoja de cálculo.
   passwordMd5 es el hash de la contraseña maestra, que desbloquea el menú. Para cambiarla, en la
   consola del index ejecuta AulaHeader.md5('nueva contraseña') y pega aquí el resultado; ponlo
   también en PASSWORD_MD5 de Apps_GS/administrador/Codigo.gs.
   hojaClaves es solo la dirección: quien no tenga permiso en Google no puede abrirla.
   ============================================================ */
window.AULA_CONFIG = {
  passwordMd5: "cc66bc63aa72adbc8b22ff56c8d2c99d",
  hojaClaves: "https://docs.google.com/spreadsheets/d/1NOkZA6_12SC7YPTNTWsLeph3OHDOaXbb4A19jpCyDvg/edit"
};
