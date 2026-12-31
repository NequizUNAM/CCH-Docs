# Portal de Constancias PIA

**Versión 4.1.1** · `Codigo.gs` e `index.html`, solo locales

El profesorado del Programa Institucional de Asesorías consulta y descarga sus constancias selladas, y la coordinación
administra los registros que llegan por un formulario de Google.

## Qué hace

**Profesorado**
- Entra con su RFC con homoclave (13 caracteres) y ve el estado de cada informe.
- Descarga la constancia cuando está «Disponible».
- Si el informe «Requiere corrección», ve por qué se devolvió y abre el formulario de Google para enviar otro PDF. No puede
  reemplazarlo desde el portal. Sí puede abrir el informe devuelto.
- Consulta enlaces agrupados por periodo.

**Coordinación** (con contraseña)
- Sube o reemplaza la constancia sellada; la anterior va a la papelera de Drive.
- Cambia estado y comentario, corrige el RFC y elimina registros.
- Ve cuántas veces volvió a subir cada profesor el mismo informe: la etiqueta azul «Vuelto a subir» abre todos sus envíos.
- Mueve a un histórico los registros de más de 60 días, con un botón o cada noche entre 2:00 y 3:00.

Estados: En proceso, Disponible, Disponible en plataforma, Requiere corrección y Recoger en Edificio W. Un informe por
corregir aparece como «Reemplazado» si la misma persona envió otro más reciente de la misma actividad. Para eso el RFC y
la actividad deben coincidir; si no, el profesor verá los dos registros.

## Datos

| Hoja | Contenido |
|---|---|
| Respuestas de formulario | Registros del formulario. Necesita las columnas Marca temporal, Nombre Completo y Actividad; usa además RFC y anexo |
| `Constancias_Selladas` | Seguimiento, 10 columnas (A–J). Se crea sola |
| `Enlaces` | Año, Nombre, Hipervínculo, Categoría. Se crea sola |
| `RESPALDO HISTORICO INFORMES` | Registros archivados. Se crea al respaldar |

Los PDF se guardan en Drive, en una carpeta por RFC. Las correcciones llegan como una respuesta nueva
del formulario. La carpeta «Informes corregidos por profesores» conserva las que se subieron con la versión 4.0.0.

## Instalación

1. Llena `CONFIG`: hoja de cálculo, carpeta de Drive y formulario. Revisa también los enlaces de `ACCESOS_ADMIN`.
2. Ejecuta `instalar`.
3. Escribe la contraseña en `establecerContrasena`, ejecútala y bórrala del código. Se guarda solo su SHA-256.
4. Opcional: ejecuta `activarRespaldoNocturno`. Para apagarlo, `desactivarRespaldoNocturno`.
5. Implementa como aplicación web, ejecutada como el dueño. El HTML debe llamarse `Index`.

Funciones que usa la página: `buscarConstancias`, `descargarConstancia`, `descargarInformeCorreccion`,
`listarEnlaces`, `iniciarSesion` y, con sesión, las de administración. La sesión dura 6 horas.

## Contraseña

| | |
|---|---|
| Qué protege | El panel de la coordinación. El profesorado entra con su RFC |
| Dónde se guarda | Propiedad del script `ADMIN_HASH`, como SHA-256 |
| Cómo se crea | En el editor: escríbela en `PASS`, dentro de `establecerContrasena`; ejecuta la función y bórrala del código |
| Cómo se cambia | Igual que al crearla. Se aplica de inmediato, sin volver a implementar |
| Dónde se anota | Columna `clave` de `Proyectos_GS`, fila `constancias-pia`. Es solo un registro: no cambia la de la aplicación |

Reglas generales: [Contraseñas de los proyectos](../README.md#contraseñas-de-los-proyectos).

## Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 4.1.1 | 31-dic-2026 | «Duplicado» pasa a «Vuelto a subir», en azul: es un contador, no un error. La tabla se recorre con el scroll de la página, sin uno propio |
| 4.1.0 | 31-dic-2026 | El profesor ya no sube el PDF corregido en el portal: ve el motivo y un botón al formulario. Se elimina `subirCorreccion` |
| 4.0.0 | 25-dic-2026 (fecha del archivo) | Primera versión documentada |
