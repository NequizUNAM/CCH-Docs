// Recorta Bootstrap 5.3.3 a las clases que usa el sitio. Uso: npm i purgecss@6 && node tools/bootstrap-recorte.mjs . libs/bootstrap-5.3.3-aula/bootstrap.min.css
// Volver a correr si una página usa clases de Bootstrap nuevas. Autor: Pedro Nequiz · 2026
import { PurgeCSS } from 'purgecss';
import fs from 'fs';
const [,, root, out] = process.argv;  // node tools/bootstrap-recorte.mjs . libs/bootstrap-5.3.3-aula/bootstrap.min.css
const r = await new PurgeCSS().purge({
  content: [`${root}/**/*.html`, `${root}/js/**/*.js`, `${root}/Apps_GS/**/*.html`, `${root}/Programas_2024/*.js`, `${root}/libs/bootstrap-5.3.3/bootstrap.bundle.min.js`],
  css: [`${root}/libs/bootstrap-5.3.3/bootstrap.min.css`],
  defaultExtractor: c => c.match(/[A-Za-z0-9_:\/.-]+/g) || [],
  variables: false, keyframes: false, fontFace: false,
  safelist: { standard: [/^(bg|text|border|btn|btn-outline|alert|badge|text-bg|card|col|h|w|m|mt)-/, /^(show|showing|hiding|fade|active|disabled|collapsing|collapse|in|was-validated|is-valid|is-invalid)$/],
    greedy: [/modal/, /popover/, /tooltip/, /dropdown/, /offcanvas/, /carousel/, /toast/, /accordion/, /nav/, /tab/, /btn-close/, /spinner/, /placeholder/, /form-/, /input-group/, /visually-hidden/, /data-bs/, /popper/] }
});
fs.writeFileSync(out, r[0].css);
