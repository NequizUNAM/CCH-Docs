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

Si cambia el código de acceso, hay que cambiarlo en el script (`ADMIN_CODE`) y su SHA-256 en la página (`ADMIN_HASH`).

La dirección está en `js/apps-gs.js` y se edita en el [administrador](../administrador/README.md).
