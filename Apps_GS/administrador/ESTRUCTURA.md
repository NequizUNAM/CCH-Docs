# Estructura de la hoja de cálculo

Describe la hoja «0.0-Enlaces a Páginas», donde el administrador guarda los proyectos.

**Estructura 1.1** · 31-dic-2026. Es la que leen `Codigo.gs` e `Instalar.gs` 1.1.0.

| Hoja | Qué contiene |
|---|---|
| `Proyectos_GS` | Una fila por proyecto, con sus enlaces y su contraseña |
| `Historial_GS` | Los valores anteriores de cada dato |

## Reglas que no cambian

1. **Una fila por proyecto.** La fila 1 tiene los encabezados.
2. **El `id` nunca cambia.** Relaciona la hoja con el historial, el menú y las páginas del Aula.
3. **Los encabezados no se renombran.** El script busca cada columna por su nombre: puedes cambiarlas de lugar o
   agregar otras, pero si renombras una, el script crea otra vacía con el nombre original.
4. **Todo es texto.** Así la versión `1.0` no se convierte en `1`.
5. **Las contraseñas solo van en la columna `clave`.** Nunca en `notas`. Hay una por proyecto.

## `Proyectos_GS`

| Columna | Qué contiene | Valores | ¿Pública? |
|---|---|---|---|
| `id` | Identificador. Obligatorio | Minúsculas, números y guiones; de 2 a 60 caracteres | Sí |
| `nombre` | Nombre visible. Obligatorio | Texto | Sí |
| `tipo` | Dónde está hecho | `Apps Script`, `GitHub`, `Otro` | Sí |
| `descripcion` | Qué hace | Texto | Sí |
| `estado` | Situación actual. Obligatorio | `Activo`, `En desarrollo`, `Obsoleto` | Sí |
| `version` | Versión instalada | `MAYOR.MENOR.PARCHE` | Sí |
| `url` | Dirección que abre la aplicación | `https://…/exec` | Sí |
| `clave` | Registro de la contraseña. Cambiarla aquí no cambia la de la aplicación | Texto | No |
| `editor` | Editor de Apps Script | `https://…` | No |
| `hoja` | Hoja de cálculo del proyecto | `https://…` | No |
| `carpeta` | Carpeta de Drive | `https://…` | No |
| `directorio` | Carpeta en este repositorio | `Apps_GS/…` | Sí |
| `usadoEn` | Dónde se usa | Texto libre | Sí |
| `icono` | Ícono del menú | Nombre de Bootstrap Icons | Sí |
| `menu` | Si aparece en el menú del Aula | `si`, `no` | Sí |
| `llave` | Si el menú muestra su contraseña al desbloquear | `si`, `no` | Sí |
| `notas` | Notas privadas | Texto, sin contraseñas | No |
| `actualizado` | Último cambio. Lo escribe el script | `AAAA-MM-DD HH:MM` | No |

«Pública» significa que se copia a `js/apps-gs.js`, que cualquiera puede leer.

## `Historial_GS`

Una fila por cada campo que cambia. La escribe el script; no se edita a mano.

| Columna | Qué contiene |
|---|---|
| `fecha` | `AAAA-MM-DD HH:MM` |
| `id` | Proyecto |
| `campo` | Columna que cambió, o `CREADO`, `ELIMINADO` |
| `antes` | Valor anterior. En `ELIMINADO`, el proyecto completo |
| `despues` | Valor nuevo |

También guarda las contraseñas anteriores: es tan privada como `Proyectos_GS`. Los cambios hechos a mano en la hoja
no se anotan aquí; quedan en el historial de versiones de Google.

## Cómo cambiar la estructura en el futuro

1. Descarga un respaldo desde el administrador.
2. Cambia `CAMPOS` en `Codigo.gs` y en `index.html`. Una columna nueva se crea sola al final.
3. Decide si es pública. Si lo es, agrégala a `PUBLICOS` en `index.html`; si es privada, a `PRIVADOS`.
4. Actualiza este documento y agrega una fila al historial.

| Estructura | Fecha | Cambio |
|---|---|---|
| 1.1 | 31-dic-2026 | Columna `clave` en `Proyectos_GS`. Se elimina «Hoja 1», que relacionaba cada contraseña por la URL |
| 1.0 | 31-dic-2026 | Se crean `Proyectos_GS` e `Historial_GS`; las contraseñas siguen en «Hoja 1» |
