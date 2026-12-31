# Proyectos de Google Apps Script

Reúne los programas de Apps Script del Aula Digital: su documentación, su versión y sus direcciones.

- **Direcciones:** se editan en el [administrador](administrador/README.md). El sitio las lee de `js/apps-gs.js`.
- **Última revisión:** 31-dic-2026

## Proyectos

| Carpeta | Proyecto | Versión | Código | Para qué sirve |
|---|---|---|---|---|
| [`administrador/`](administrador/README.md) | Administrador de Apps GS | 1.1.0 | Completo | Guarda y publica las direcciones de todos los proyectos |
| `Asistencias-PAE/` | PAE · Asistencia | 1.1.0 | Completo | Asistencia con código del día, calificaciones y participaciones |
| [`Formulario_Constancias_PIA/`](Formulario_Constancias_PIA/README.md) | Constancias PIA | 4.1.0 | Completo | Entrega de constancias selladas y corrección de informes |
| [`Pagina_prompts/`](Pagina_prompts/README.md) | Página de prompts | Sin asignar | Archivos vacíos | Banco de prompts |
| [`catalogador-trayectoria/`](catalogador-trayectoria/README.md) | Catalogador de trayectoria CCH | Sin asignar | Falta | Trayectoria curricular |
| [`equipos-forms/`](equipos-forms/README.md) | Página de equipos | Sin asignar | Falta | Registro de equipos (obsoleta) |
| [`proyectos-siladin/`](proyectos-siladin/README.md) | Base de proyectos SILADIN Jóvenes | Sin asignar | Falta | Base de proyectos |
| [`examenes/`](examenes/README.md) | Exámenes | Sin asignar | Falta | Servidor de los exámenes en línea |
| [`paquete-cibernetica2/`](paquete-cibernetica2/README.md) | Paquete Cibernética 2 | Sin asignar | Falta | Servidor del Paquete y su panel |
| [`prompts-lab/`](prompts-lab/README.md) | Laboratorio de Prompts | Sin asignar | Falta | Memoria en la nube |

La versión de Constancias PIA es la que indica su código. Asistencias PAE no traía número: 1.0.0 es el punto
de partida. Los proyectos sin código no tienen versión porque no hay qué versionar todavía.

## Versiones

`MAYOR.MENOR.PARCHE`: cambia el primero si se modifican las hojas o deja de ser compatible, el segundo si se agrega
una función y el tercero si solo se corrige algo. En cada cambio:

1. Copia aquí el código que quedó en Apps Script.
2. Sube el número en el comentario inicial de `Codigo.gs`, en el README del proyecto y en el administrador.
3. Anota el cambio en la tabla «Historial» del README.
4. En Apps Script usa **Implementar › Administrar implementaciones › Editar › Nueva versión**. Así se conserva la
   misma URL. «Nueva implementación» crea otra dirección, y es la causa más común de que se pierdan.

## Contraseñas de los proyectos

Cada README tiene un apartado «Contraseña» con los mismos cinco datos: qué protege, dónde se guarda, cómo se crea, cómo
se cambia y dónde se anota.

La columna `clave` de `Proyectos_GS` es un registro para no perderlas. **Cambiarla ahí no cambia la de la aplicación.**
Para crear o cambiar una:

1. Hazlo primero en el proyecto, como indica su README.
2. Comprueba que entras con la nueva y que la anterior ya no funciona.
3. Anótala en la columna `clave`.

Usa una distinta para cada proyecto, de 12 caracteres o más. Nunca las escribas en un README, en `notas` ni en archivos
que se suban a GitHub.

| Proyecto | Dónde se guarda | ¿Sigue el modelo? |
|---|---|---|
| PAE · Asistencia | Propiedad `ADMIN_PASSWORD` | Parcial: guarda el texto, no el SHA-256 |
| Constancias PIA | Propiedad `ADMIN_HASH` | Sí |
| Paquete Cibernética 2 | `ADMIN_CODE` en el script y `ADMIN_HASH` en la página | No: está en el código |
| Exámenes | Hoja del proyecto (alumnado) y script (administrador) | Por confirmar |
| Laboratorio de Prompts | Propiedad `CLAVE` y `APP_KEY` en la página | No aplica: es una clave de conexión |
| Página de equipos | Falta el código | Por confirmar |
| Catalogador, Página de prompts, SILADIN | Falta el código | Por confirmar |
| Administrador (maestra del Aula) | `js/auth-config.js` y `Codigo.gs`, como MD5 | No aplica: la comprueba el sitio |

Control Facturas no tiene carpeta aquí porque no es de Apps Script; su contraseña también está en `Proyectos_GS`.

### Modelo para proyectos nuevos o que se migren

La contraseña se guarda como SHA-256 en la propiedad del script `ADMIN_HASH`, nunca en el código:

```js
function cambiarPassword() {   // agrégala al menú de la hoja con onOpen
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Nueva contraseña', 'Mínimo 12 caracteres:', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const p = r.getResponseText().trim();
  if (p.length < 12) { ui.alert('Debe tener al menos 12 caracteres.'); return; }
  PropertiesService.getScriptProperties().setProperty('ADMIN_HASH', hash_(p));
  ui.alert('Contraseña guardada. Anótala en la columna clave de Proyectos_GS.');
}

function claveCorrecta_(texto) {   // sin contraseña creada, nadie entra
  const h = PropertiesService.getScriptProperties().getProperty('ADMIN_HASH');
  return !!h && hash_(String(texto || '').trim()) === h;
}

function hash_(t) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
```

Si el script no está dentro de una hoja, usa una función como `establecerContrasena` de
[Constancias PIA](Formulario_Constancias_PIA/README.md#contraseña). `login` debe limitar además los intentos fallidos.

## Qué copiar en cada carpeta

- Los archivos `.gs` y `.html` del editor. Respeta el nombre que pide `HtmlService`: en PAE y PIA el archivo se llama
  `Index` en Apps Script, con mayúscula, aunque aquí sea `index.html`.
- `appsscript.json` (Configuración del proyecto › Mostrar el archivo de manifiesto): guarda permisos y zona horaria.

## El código no se sube a Git

El repositorio es público. `.gitignore` excluye el código de los proyectos, salvo los `README.md` y el administrador,
que no contiene claves. El README de `Asistencias-PAE` tampoco se sube, porque incluye números de cuenta de ejemplo.
Mientras tanto, el código solo existe en esta computadora y en Apps Script.
