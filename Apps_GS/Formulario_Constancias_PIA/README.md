# Portal de Constancias PIA

**Versión 4.0.0** · `Codigo.gs` (764 líneas) e `index.html`, solo locales

El profesorado del Programa Institucional de Asesorías consulta y descarga sus constancias selladas, y la coordinación
administra los registros que llegan por un formulario de Google.

## Qué hace

**Profesorado**
- Entra con su RFC con homoclave (13 caracteres) y ve el estado de cada informe.
- Descarga la constancia cuando está «Disponible».
- Si el informe «Requiere corrección», ve el comentario, descarga su PDF y sube otro de hasta 25 MB.
- Consulta enlaces agrupados por periodo.

**Coordinación** (con contraseña)
- Sube o reemplaza la constancia sellada; la anterior va a la papelera de Drive.
- Cambia estado y comentario, corrige el RFC, detecta duplicados y elimina registros.
- Mueve a un histórico los registros de más de 60 días, con un botón o cada noche entre 2:00 y 3:00.

Estados: En proceso, Disponible, Disponible en plataforma, Requiere corrección y Recoger en Edificio W. Un informe por
corregir aparece como «Reemplazado» si la misma persona envió otro más reciente de la misma actividad.

## Datos

| Hoja | Contenido |
|---|---|
| Respuestas de formulario | Registros del formulario. Necesita las columnas Marca temporal, Nombre Completo y Actividad; usa además RFC y anexo |
| `Constancias_Selladas` | Seguimiento, 10 columnas (A–J). Se crea sola |
| `Enlaces` | Año, Nombre, Hipervínculo, Categoría. Se crea sola |
| `RESPALDO HISTORICO INFORMES` | Registros archivados. Se crea al respaldar |

Los PDF se guardan en Drive, en una carpeta por RFC. Las correcciones van a «Informes corregidos por profesores».

## Instalación

1. Llena `CONFIG`: hoja de cálculo, carpeta de Drive y formulario. Revisa también los enlaces de `ACCESOS_ADMIN`.
2. Ejecuta `instalar`.
3. Escribe la contraseña en `establecerContrasena`, ejecútala y bórrala del código. Se guarda solo su SHA-256.
4. Opcional: ejecuta `activarRespaldoNocturno`. Para apagarlo, `desactivarRespaldoNocturno`.
5. Implementa como aplicación web, ejecutada como el dueño. El HTML debe llamarse `Index`.

Funciones que usa la página: `buscarConstancias`, `descargarConstancia`, `descargarInformeCorreccion`,
`subirCorreccion`, `listarEnlaces`, `iniciarSesion` y, con sesión, las de administración. La sesión dura 6 horas.

## Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 4.0.0 | 25-dic-2026 (fecha del archivo) | Primera versión documentada |
