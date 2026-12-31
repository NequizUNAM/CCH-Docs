# Proyectos de Google Apps Script

Reúne los programas de Apps Script del Aula Digital: su documentación, su versión y sus direcciones.

- **Direcciones:** se editan en el [administrador](administrador/README.md). El sitio las lee de `js/apps-gs.js`.
- **Última revisión:** 31-dic-2026

## Proyectos

| Carpeta | Proyecto | Versión | Código | Para qué sirve |
|---|---|---|---|---|
| [`administrador/`](administrador/README.md) | Administrador de Apps GS | 1.0.0 | Completo | Guarda y publica las direcciones de todos los proyectos |
| `Asistencias-PAE/` | PAE · Asistencia | 1.0.0 | Completo | Asistencia con código del día, calificaciones y participaciones |
| [`Formulario_Constancias_PIA/`](Formulario_Constancias_PIA/README.md) | Constancias PIA | 4.0.0 | Completo | Entrega de constancias selladas y corrección de informes |
| [`Pagina_prompts/`](Pagina_prompts/README.md) | Página de prompts | Sin asignar | Archivos vacíos | Banco de prompts |
| [`catalogador-trayectoria/`](catalogador-trayectoria/README.md) | Catalogador de trayectoria CCH | Sin asignar | Falta | Trayectoria curricular |
| [`equipos-forms/`](equipos-forms/README.md) | Página de equipos | Sin asignar | Falta | Registro de equipos (obsoleta) |
| [`proyectos-siladin/`](proyectos-siladin/README.md) | Base de proyectos SILADIN Jóvenes | Sin asignar | Falta | Base de proyectos |
| [`examenes/`](examenes/README.md) | Exámenes | Sin asignar | Falta | Servidor de los exámenes en línea |
| [`paquete-cibernetica2/`](paquete-cibernetica2/README.md) | Paquete Cibernética 2 | Sin asignar | Falta | Servidor del Paquete y su panel |
| [`prompts-lab/`](prompts-lab/README.md) | Laboratorio de Prompts | Sin asignar | Falta | Memoria en la nube |

La versión de Constancias PIA es la que indica su código (v4). Asistencias PAE no traía número: 1.0.0 es el punto
de partida. Los proyectos sin código no tienen versión porque no hay qué versionar todavía.

## Versiones

`MAYOR.MENOR.PARCHE`: cambia el primero si se modifican las hojas o deja de ser compatible, el segundo si se agrega
una función y el tercero si solo se corrige algo. En cada cambio:

1. Copia aquí el código que quedó en Apps Script.
2. Sube el número en el comentario inicial de `Codigo.gs`, en el README del proyecto y en el administrador.
3. Anota el cambio en la tabla «Historial» del README.
4. En Apps Script usa **Implementar › Administrar implementaciones › Editar › Nueva versión**. Así se conserva la
   misma URL. «Nueva implementación» crea otra dirección, y es la causa más común de que se pierdan.

## Qué copiar en cada carpeta

- Los archivos `.gs` y `.html` del editor. Respeta el nombre que pide `HtmlService`: en PAE y PIA el archivo se llama
  `Index` en Apps Script, con mayúscula, aunque aquí sea `index.html`.
- `appsscript.json` (Configuración del proyecto › Mostrar el archivo de manifiesto): guarda permisos y zona horaria.

## El código no se sube a Git

El repositorio es público. `.gitignore` excluye el código de los proyectos, salvo los `README.md` y el administrador,
que no contiene claves. El README de `Asistencias-PAE` tampoco se sube, porque incluye números de cuenta de ejemplo.
Mientras tanto, el código solo existe en esta computadora y en Apps Script.
