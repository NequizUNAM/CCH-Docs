# Nube del Laboratorio de Prompts

**Versión:** sin asignar · **Código:** falta copiarlo

Lo usa `Extras/prompts_lab.html` para guardar y recuperar la memoria de prompts entre dispositivos.

Esta ficha se dedujo de la página que usa el servicio. Falta confirmarla con el código.

- `GET ?key=…` devuelve `{ ok, data }`.
- `POST { key, data }` reemplaza toda la memoria.

## Contraseña

| | |
|---|---|
| Qué protege | La memoria de prompts. No es de una persona: la usa la página para conectarse |
| Dónde se guarda | En dos lugares: propiedad del script `CLAVE`, y `APP_KEY` en `Extras/prompts_lab.html` |
| Cómo se crea | En el editor: **Configuración del proyecto › Propiedades del script**, propiedad `CLAVE`. Copia el mismo valor en `APP_KEY` |
| Cómo se cambia | En los dos lugares. Después sube la página a GitHub |
| Dónde se anota | No se anota: `APP_KEY` es visible en la página, así que no la uses en ningún otro lugar |

Reglas generales: [Contraseñas de los proyectos](../README.md#contraseñas-de-los-proyectos).

La dirección está en `js/apps-gs.js` y se edita en el [administrador](../administrador/README.md).
