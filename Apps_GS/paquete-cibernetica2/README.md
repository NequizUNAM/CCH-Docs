# Servidor del Paquete Cibernética y Computación 2

**Versión:** sin asignar · **Código:** falta copiarlo

Lo usa `Paquete/cibernetica-computacion2.html`. Si no hay conexión, la página guarda los datos en el navegador y los
envía después, en grupos de 40.

Esta ficha se dedujo de la página que usa el servicio. Falta confirmarla con el código.

| Petición | Qué hace |
|---|---|
| `POST action=save` | Guarda registros en las hojas Sesiones, Eventos, Reactivos, Examenes y Encuestas |
| `GET action=dashboard` | Devuelve los datos del panel, con código de acceso |
| `POST action=reset` | Vacía las cinco hojas, con código; puede crear antes una copia |

## Contraseña

| | |
|---|---|
| Qué protege | El panel de métricas y el vaciado de datos |
| Dónde se guarda | En dos lugares: `ADMIN_CODE` en `Code.gs`, y su SHA-256 en `ADMIN_HASH` de `Paquete/cibernetica-computacion2.html` |
| Cómo se crea | Escríbela en `ADMIN_CODE` y pon su SHA-256 en la página |
| Cómo se cambia | En los dos lugares. Después publica una **Nueva versión** del script y sube la página a GitHub |
| Dónde se anota | Columna `clave` de `Proyectos_GS`, fila `paquete-cibernetica2`. Es solo un registro: no cambia la de la aplicación |

Por confirmar con el código del script. El SHA-256 de la página es público: usa una contraseña larga.

Reglas generales: [Contraseñas de los proyectos](../README.md#contraseñas-de-los-proyectos).

La dirección está en `js/apps-gs.js` y se edita en el [administrador](../administrador/README.md).
