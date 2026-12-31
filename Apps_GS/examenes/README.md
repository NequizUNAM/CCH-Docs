# Servidor de los exámenes

**Versión:** sin asignar · **Código:** falta copiarlo

Lo usan `Cibernetica/examenes_cibernetica.html` y `Estadistica/examenes_estadistica.html`. Es el mismo servicio para las
dos: Estadística agrega `materia: 'est'` a cada petición.

Esta ficha se dedujo de la página que usa el servicio. Falta confirmarla con el código.

Recibe `POST` con JSON (`Content-Type: text/plain`) y responde `{ ok, code, … }`.

| Acción | Qué hace |
|---|---|
| `login` | Valida la clave del examen o la del administrador |
| `start` | Registra el inicio: parcial, nombre, cuenta, grupo y semilla |
| `progress` | Guarda el avance y las salidas de la ventana; avisa si el profesor cerró el examen |
| `submit` | Entrega el examen |
| `admin_*` | Panel: `data`, `cfg`, `cfgexamen`, `setclave`, `abierto`, `reloj`, `liberar`, `cerrar` |

La dirección está en `js/apps-gs.js` y se edita en el [administrador](../administrador/README.md).
