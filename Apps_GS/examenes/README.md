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

## Contraseña

| | |
|---|---|
| Qué protege | Cada examen, con una contraseña por parcial, y el panel del administrador |
| Dónde se guarda | Las de los exámenes, en la hoja del proyecto. La del administrador, en el script |
| Cómo se crea | La del administrador: por confirmar con el código. Las de los exámenes: en el panel, en los ajustes de cada parcial (mínimo 4 caracteres) |
| Cómo se cambia | Las de los exámenes, en el mismo panel; quien use la anterior recibe un aviso |
| Dónde se anota | Solo la del administrador, en la columna `clave` de `Proyectos_GS`, fila `examenes`. Las de los exámenes no se anotan |

Reglas generales: [Contraseñas de los proyectos](../README.md#contraseñas-de-los-proyectos).

La dirección está en `js/apps-gs.js` y se edita en el [administrador](../administrador/README.md).
