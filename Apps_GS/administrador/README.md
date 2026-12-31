# Administrador de Apps GS

**Versión 1.0.0** · 31-dic-2026

Guarda en un solo lugar, para cada proyecto: URL de la aplicación, del editor, de la hoja y de la carpeta de Drive,
además de versión, estado, contraseñas y notas. Conserva los valores anteriores de cada campo, para recuperar una
dirección que se cambió por error.

## Cómo funciona

| | Desde el Aula | Desde la hoja de cálculo |
|---|---|---|
| Se abre en | `Apps_GS/administrador/` | La URL `/exec` del administrador |
| Guarda en | Este navegador | Las hojas `Proyectos_GS` e `Historial_GS` |
| Contraseñas | No las maneja | En la columna `Password` de «Hoja 1» |
| «Guardar en el Aula» | Genera `js/apps-gs.js` para reemplazarlo | Puede subirlo directo a GitHub |

`js/apps-gs.js` es el único archivo del sitio con las direcciones. Lo leen el menú, los exámenes, el Paquete y el
Laboratorio de Prompts. Nunca incluye el editor, la hoja, la carpeta, la contraseña ni las notas.

## Instalación en la hoja

1. Abre la hoja «0.0-Enlaces a Páginas» y entra a **Extensiones › Apps Script**.
2. Pega `Codigo.gs`. Crea un archivo HTML llamado `index` y pega `index.html`. Guarda.
3. Recarga la hoja. En el menú **Apps GS** elige **Preparar hojas** y acepta los permisos.
4. Implementa el administrador: **Implementar › Nueva implementación › Aplicación web**. Ejecutar como: **Yo**.
   Acceso: **Solo yo**.
5. Abre esa URL y usa **Cargar respaldo** con `respaldo-inicial.json` (está en esta carpeta, solo en tu computadora).
6. En la hoja: **Apps GS › Agregar proyectos que falten de «Hoja 1»**.
7. Crea una **segunda** implementación del mismo script. Ejecutar como: **Yo**. Acceso: **Cualquier persona**.
   Antes, cambia la contraseña maestra: la de prueba estuvo publicada, y quien la conozca podría pedir las demás.
8. En el administrador, pega la primera URL en «Administrador de Apps GS» y la segunda en «Contraseñas del Aula».
   Pulsa **Guardar en el Aula** y sube `js/apps-gs.js`.

## Contraseñas

Están solo en la columna `Password` de «Hoja 1»; si cambias una ahí, el Aula la recibe en el siguiente desbloqueo.
Cada fila se relaciona con su proyecto por la URL. El administrador también puede editarlas y escribe en esa misma
hoja; si cambias la URL de un proyecto, actualiza ahí la columna `URL`.

La contraseña maestra es la única que queda en el sitio, como MD5: en `js/auth-config.js` y, con el mismo valor, en
`PASSWORD_MD5` de `Codigo.gs`. Al desbloquear, el Aula la envía al script, que devuelve solo las contraseñas de los
proyectos con «Mostrar llave en el menú» en Sí. Después de 10 errores espera 15 minutos. Mientras no esté instalado,
la llave del menú muestra un enlace a la hoja, que solo abre quien tenga permiso en Google.

## Publicar directo en GitHub (opcional)

1. En GitHub: **Settings › Developer settings › Fine-grained tokens**. Solo el repositorio `CCH-Docs`, permiso
   **Contents: Read and write** y con fecha de caducidad.
2. En la hoja: **Apps GS › Guardar token de GitHub**. No lo escribas en el código ni en una celda.

`js/apps-gs.js` debe estar ya en la rama `main`. Después de publicar desde aquí, haz `git pull` en tu computadora.

## Seguridad

`doPost` es la única función abierta al público. Las demás comprueban que quien las usa es el dueño.
Quien tenga acceso a la hoja puede ver las contraseñas: no la compartas.

## Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0.0 | 31-dic-2026 | Primera versión |
