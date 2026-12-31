# Administrador de Apps GS

**Versión 1.2.0** · 31-dic-2026

Guarda en un solo lugar, para cada proyecto: URL de la aplicación, del editor, de la hoja y de la carpeta de Drive,
además de versión, estado, contraseñas y notas. Conserva los valores anteriores de cada campo, para recuperar una
dirección que se cambió por error.

## Cómo funciona

| | Desde el Aula | Desde la hoja de cálculo |
|---|---|---|
| Se abre en | `index.html#admin`, con la contraseña maestra | La URL `/exec` del administrador |
| Guarda en | Este navegador | Las hojas `Proyectos_GS` e `Historial_GS` |
| Contraseñas | No las maneja | En la columna `clave` de `Proyectos_GS` |
| «Guardar en el Aula» | Genera `js/apps-gs.js` para reemplazarlo | Puede subirlo directo a GitHub |

`js/apps-gs.js` es el único archivo del sitio con las direcciones. Lo leen el menú, los exámenes, el Paquete y el
Laboratorio de Prompts. Nunca incluye el editor, la hoja, la carpeta, la contraseña ni las notas.

Las hojas y sus columnas están descritas en [ESTRUCTURA.md](ESTRUCTURA.md).

## Instalación en la hoja

1. Abre la hoja «0.0-Enlaces a Páginas» y entra a **Extensiones › Apps Script**.
2. Pega `Codigo.gs`. Crea otro archivo de script, `Instalar`, y pega `Instalar.gs` (solo está en tu computadora). Crea
   un archivo HTML llamado `index` y pega `index.html`. Guarda.
3. Elige la función `crearEstructura`, pulsa **Ejecutar** y acepta los permisos. Crea las hojas, las columnas, las
   listas desplegables y los proyectos. Puedes repetirlo: no reemplaza lo que ya existe.
4. Implementa el administrador: **Implementar › Nueva implementación › Aplicación web**. Ejecutar como: **Yo**.
   Acceso: **Solo yo**.
5. Abre esa URL y comprueba que aparecen los proyectos.
6. Para agregar otro proyecto usa **Nuevo proyecto**, o escribe una fila en `Proyectos_GS` con un `id` que no exista.
7. Crea una **segunda** implementación del mismo script. Ejecutar como: **Yo**. Acceso: **Cualquier persona**.
   Antes, cambia la contraseña maestra: la de prueba estuvo publicada, y quien la conozca podría pedir las demás.
8. En el administrador, pega la primera URL en «Administrador de Apps GS» y la segunda en «Contraseñas del Aula».
   Pulsa **Guardar en el Aula** y sube `js/apps-gs.js`.

## Contraseña

| | |
|---|---|
| Qué protege | El modo desbloqueado del Aula y la entrega de las demás contraseñas. El administrador no usa contraseña: pide la cuenta de Google del dueño |
| Dónde se guarda | En dos lugares, con el mismo MD5: `passwordMd5` en `js/auth-config.js` y `PASSWORD_MD5` en `Codigo.gs` |
| Cómo se crea | Calcula su MD5 y pégalo en los dos lugares |
| Cómo se cambia | En los dos lugares. Después publica una **Nueva versión** de la implementación «Contraseñas del Aula» y sube `js/auth-config.js` a GitHub |
| Dónde se anota | No se anota en la hoja. Guárdala en un gestor de contraseñas |

Es la única contraseña que queda en el sitio. El MD5 es público: usa una contraseña larga.

Las de los demás proyectos están solo en la columna `clave` de `Proyectos_GS`. Al desbloquear, el Aula envía la maestra
al script, que devuelve solo las de proyectos con `llave` en `si`. Después de 10 errores espera 15 minutos. Mientras no
esté instalado, la llave del menú muestra un enlace a la hoja, que solo abre quien tenga permiso en Google. En «Páginas (Google Apps Script)» la llave siempre abre directo la hoja.

Reglas generales: [Contraseñas de los proyectos](../README.md#contraseñas-de-los-proyectos).

## Publicar directo en GitHub (opcional)

1. En GitHub: **Settings › Developer settings › Fine-grained tokens**. Solo el repositorio `CCH-Docs`, permiso
   **Contents: Read and write** y con fecha de caducidad.
2. En la hoja: **Apps GS › Guardar token de GitHub**. No lo escribas en el código ni en una celda.

`js/apps-gs.js` debe estar ya en la rama `main`. Después de publicar desde aquí, haz `git pull` en tu computadora.

## Seguridad

La contraseña maestra oculta el administrador en el Aula, pero no protege datos: el sitio es público y `js/apps-gs.js`
se puede leer sin ella. Por eso ahí no hay contraseñas ni enlaces privados.

`doPost` es la única función abierta al público. Las demás comprueban que quien las usa es el dueño.
Quien tenga acceso a la hoja puede ver las contraseñas: no la compartas.

## Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 1.2.0 | 31-dic-2026 | El administrador del Aula se abre dentro del index, después de desbloquear. Opciones con iconos |
| 1.1.0 | 31-dic-2026 | Las contraseñas pasan de «Hoja 1» a la columna `clave` de `Proyectos_GS`; «Hoja 1» se elimina |
| 1.0.0 | 31-dic-2026 | Primera versión, con `Instalar.gs` para crear la estructura de la hoja |
