# Nube del Laboratorio de Prompts

**Versión:** sin asignar · **Código:** falta copiarlo

Lo usa `Extras/prompts_lab.html` para guardar y recuperar la memoria de prompts entre dispositivos.

Esta ficha se dedujo de la página que usa el servicio. Falta confirmarla con el código.

- `GET ?key=…` devuelve `{ ok, data }`.
- `POST { key, data }` reemplaza toda la memoria.
- La clave está en la propiedad `CLAVE` del script y debe coincidir con `APP_KEY` en la página.

La dirección está en `js/apps-gs.js` y se edita en el [administrador](../administrador/README.md).
