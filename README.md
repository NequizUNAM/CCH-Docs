# Aula Digital CCH - UNAM | Documentación Técnica y Control de Versiones

> **Repositorio:** `CCH-Docs`  
> **Institución:** Escuela Nacional Colegio de Ciencias y Humanidades — UNAM  
> **Versión General:** `v2.11.1` (Header de Aula Digital con fondo oscuro también en Videos con IA y Tipos de modelos)  
> **Fecha de Auditoría:** 17 de Noviembre de 2026 · **Última actualización:** 1 de Enero de 2027  
> **Estado Global:** Producción / En Mantenimiento Evolutivo  

---

## 1. Resumen Ejecutivo y Alcance del Proyecto

El proyecto **CCH-Docs (Aula Digital)** es un entorno web interactivo de recursos educativos abiertos diseñado para apoyar el aprendizaje y la evaluación en las asignaturas de **Matemáticas**, **Cibernética y Computación**, **Estadística y Probabilidad**, los nuevos **Programas de Estudio 2024** y proyectos de investigación docente (**SILADIN**, talleres de IA y recursos formativos) en el Colegio de Ciencias y Humanidades de la UNAM.

Este archivo `README.md` constituye la **fuente oficial de especificaciones técnicas, auditoría de componentes y control de versiones archivo por archivo**. Su propósito es servir como bitácora permanente para dar seguimiento, auditar dependencias, coordinar mejoras y documentar cambios futuros con precisión.

### Métricas Generales del Repositorio
- **Páginas HTML Totales:** 48 páginas autónomas
- **Scripts Nucleares Compartidos:** 3 archivos (`js/auth-config.js`, `js/aula-header.js`, `js/aula-datos.js`)
- **Documentos de Soporte PDF:** 5 archivos en `Cuadernillos/PDF/`
- **Integración con Google Apps Script:** 6 aplicaciones externas integradas al menú global
- **Peso total en código HTML/JS:** ~9.8 MB

---

## 2. Arquitectura de Software y Estándares Técnicos

El repositorio está construido bajo un enfoque **JAMstack / Single Page Application descentralizada**: no requiere un backend dinámico en Node/PHP para su funcionamiento didáctico básico, lo que le permite servirse de manera ultra-rápida desde cualquier servidor estático (como GitHub Pages o Apache XAMPP local).

### 2.1 Módulos Nucleares de JavaScript

1. **`js/auth-config.js` (Configuración de Entorno en Cliente):**
   - Define el objeto global `window.AULA_CONFIG`.
   - Guarda el hash MD5 de la contraseña maestra y la dirección de la hoja con las demás contraseñas.
   - *Nota de seguridad:* Al ejecutarse en cliente, actúa como barrera de acceso visual/pedagógica para el alumno, no como cifrado de nivel bancario.

2. **`js/aula-header.js` (Cabecera Global y Menú Centralizado):**
   - **Fuente Única de Verdad (`MENU`):** Contiene la taxonomía completa de páginas, agrupadas por disciplina con sus etiquetas, rutas relativas, iconos de Bootstrap Icons y credenciales específicas si aplican.
   - **Gestión de Estado:** Maneja el estado `aula-unlocked` en `sessionStorage` para desbloquear el menú en todas las pestañas de la sesión.
   - **Renderizado Dinámico:** Dibuja el navbar superior en `#app-header` (con soporte para sticky nav y compatibilidad con barras secundarias `.sec-nav`).
   - **Popovers de Contraseñas:** Permite a los docentes o alumnos autorizados ver y copiar contraseñas de páginas protegidas (con retroalimentación táctil '¡Copiada!').
   - **Header compacto en celular (v2.10.0):** solo en pantallas de menos de 768 px y solo donde el header se queda fijo (páginas con barra de secciones `.sec-nav`, `.top-nav`, `.pills-wrap`, `.tabs-sticky` o `.ctl`). Al bajar más de 100 px se pone `html.aula-min`: el header de Aula Digital (con el menú hamburguesa) se oculta por completo y las pestañas de sección suben al borde y bajan a 0.74rem; solo al volver al inicio de la página (menos de 8 px) el header aparece otra vez. Con el menú abierto no se oculta. La altura real se guarda en `--aula-hdr` (y header + barra en `--aula-top`) para que la barra quede pegada debajo. En escritorio y tableta no cambia nada. `.pills-wrap` y `.tabs-sticky` dejan el header fijo en todos los tamaños (v2.10.1), y `.top-nav`, que solo existe debajo de 992 px, lo deja fijo en celular.

3. **`js/aula-datos.js` (Motor de Persistencia Reactiva en LocalStorage):**
   - Proporciona un canal reactivo de guardado automático para entradas de usuario (tablas numéricas, inputs, selects, radios, checkboxes).
   - Almacena datos bajo el namespace `aula-datos:<nombre-de-pagina>` en `localStorage`.
   - Incorpora sincronización automática con *debounce* (350 ms), salvado seguro en eventos `pagehide` y `visibilitychange`, y botón flotante UI (*chip*) para restablecer datos a sus valores iniciales.

4. **`js/aula-3d.js` (Vista 3D opcional de las gráficas, v1.0.0):**
   - Se agrega con `<script src="../js/aula-3d.js" data-3d="SELECTOR"></script>`; `data-3d` indica qué gráficas SVG de la página pueden verse en 3D.
   - Botón flotante «2D | 3D» (abajo a la izquierda). Por defecto todo está en 2D; la elección dura mientras la pestaña esté abierta (`sessionStorage`).
   - Three.js r188 (`libs/three-0.188.0/`, local) se descarga solo al pasar a 3D, así que en 2D la página no carga nada extra.
   - Convierte el SVG original en una escena 3D (barras, áreas, curvas, puntos y textos) que se gira con el dedo o el mouse, y se reconstruye sola cuando la página redibuja la gráfica. Al volver a 2D se muestra el SVG original intacto.
   - Excepción para páginas que son 3D por naturaleza: `<script src="../js/aula-3d.js" data-3d-precarga></script>` carga Three.js desde el inicio y lo entrega con `Aula3D.three()`. Hoy ninguna página de CCH-Docs lo usa.
   - Páginas con 3D: `Estadistica/distribucion_binomial.html` y `Estadistica/distribucion_normal.html` (`svg.ch`), `Estadistica/funcion_distribucion_probabilidad.html` (`svg.chs`) y `Estadistica/medidas_dispersion.html` (`svg.chart-svg`).

5. **`js/3d/` (Modelos 3D interactivos):**
   - `visor.js` es el visor compartido: luces, sombras, rotación, pantalla completa y vista VR. Descarga Three.js solo cuando el modelo se muestra.
   - `precursores.js`, `protoboard.js` y `taller.js` contienen los modelos de esas páginas de Cibernética. `estudio-prompts.js` es para `Extras/prompts_3d.html`, y `docencia-3d.js` le suma los 17 modelos de «Ejemplos docencia» (se descarga con Three.js, nunca antes).

6. **Módulos de una sola página:** `js/flujo-vivo.js` (diagramas de flujo), `js/color-binario.js` (color y música en `Cibernetica/conversiones.html`) y `js/estilos-web.js` (9 estilos y armador en `Extras/estilos_pagina_web.html`) y `js/videos-ia.js` (estudio de videos en `Extras/videos_ia.html`).

7. **Header compacto en páginas con header propio (v2.10.0):** Programas 2024, Cuadernillos, Guía CONAMAT, Prompt Lab, Proyecto SILADIN, Paquete de Cibernética II, exámenes e inicio (barra de filtros). Cada página lleva un bloque `<style id="hdr-min-css">` dentro de `@media (max-width:767.98px)` y un script corto `<script id="hdr-min-js">` (el mismo en todas) que pone `html.hdr-min` al bajar más de 72 px y lo quita al volver arriba. No carga archivos extra.

### 2.2 Dependencias y Librerías Externas (CDN)
- **Bootstrap 5.3.x:** Estructura de maquetación, rejilla responsive, modales, popovers y scrollspy.
- **Bootstrap Icons 1.11.x:** Iconografía vectorial en cabeceras y tarjetas.
- **KaTeX 0.16.9:** Renderizado tipográfico ultra-rápido de fórmulas matemáticas y ecuaciones en sintaxis LaTeX.
- **Chart.js:** Graficación en lienzo HTML5 canvas (histogramas, curvas de densidad, regresión lineal, dispersión).
- **Fuentes:** `libs/fuentes-aula/` sirve desde el sitio `Inter`, `Space Grotesk`, `JetBrains Mono`, `Caveat`, `Fraunces`, `Source Sans 3` y `Archivo` (cuadernillos, programas y paquete). Solo `Extras/` sigue pidiendo Google Fonts.
- **Recortes propios (v2.1.0):** `libs/bootstrap-5.3.3-aula/` (Bootstrap solo con las clases del sitio, se regenera con `tools/bootstrap-recorte.mjs`) y `libs/bootstrap-icons-1.11.3-aula/` (solo los íconos que usa el sitio, se regenera con `tools/iconos-recorte.py`). Si una página nueva usa una clase o un ícono que no estaba, vuelve a correr el script correspondiente.
- **Service worker:** `sw.js` (activado por `js/sw-registro.js` en cada página) guarda en el equipo librerías, estilos, código y fuentes. Las páginas `.html` y el código propio de `js/` (incluido el menú de `js/aula-header.js`) siempre se piden primero a la red, así una página nueva aparece en el inicio desde la primera visita. Para borrar lo guardado en todos los equipos, cambia `VERSION` en `sw.js`.

---

## 3. Matriz General de Control de Versiones e Integración

| ID | Archivo / Ruta | Módulo / Categoría | Tamaño | Versión | Header Global | Motor Datos | KaTeX / Chart | Estado |
|---|---|---|---|---|:---:|:---:|:---:|---|
| 01 | `Programas_2024/programa_taller_computo.html` | Programas de Estudio 2024 | 388.3 KB | v1.0.0 | No (Autónomo) | - | KaTeX, Chart.js | Estable |
| 02 | `Programas_2024/programa_cibernetica1.html` | Programas de Estudio 2024 | 360.8 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 03 | `Programas_2024/programa_cibernetica2.html` | Programas de Estudio 2024 | 314.7 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 04 | `Programas_2024/programa_estadistica1.html` | Programas de Estudio 2024 | 223.6 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 05 | `Programas_2024/programa_estadistica2.html` | Programas de Estudio 2024 | 214.7 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 06 | `Programas_2024/programa_matematicas1-4.html` | Programas de Estudio 2024 | 750.9 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 07 | `Programas_2024/programa_calculo1-2.html` | Programas de Estudio 2024 | 437.5 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 08 | `Programas_2024/programa_tlriid1-4.html` | Programas de Estudio 2024 | 577.6 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 09 | `Cuadernillos/cuadernillo_estadistica1.html` | Cuadernillos | 359.4 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 10 | `Cuadernillos/cuadernillo_estadistica2.html` | Cuadernillos | 463.6 KB | v1.0.0 | No (Autónomo) | - | KaTeX | Estable |
| 11 | `Matematicas/los_numeros.html` | Matemáticas | 151.2 KB | v1.0.0 | Sí | - | - | Estable |
| 12 | `Matematicas/fracciones.html` | Matemáticas | 148.9 KB | v1.0.0 | Sí | - | - | Estable |
| 13 | `Matematicas/variacion_proporcional.html` | Matemáticas | 135.4 KB | v1.0.0 | Sí | - | - | Estable |
| 14 | `Matematicas/exponentes_radicales.html` | Matemáticas | 110.0 KB | v1.0.0 | Sí | - | - | Estable |
| 15 | `Matematicas/angulos.html` | Matemáticas | 148.5 KB | v1.0.0 | Sí | - | - | Estable |
| 16 | `Matematicas/pitagoras.html` | Matemáticas | 163.4 KB | v1.0.0 | Sí | - | KaTeX | Estable |
| 17 | `Cibernetica/taller_computo.html` | Cibernética | 299.9 KB | v1.0.0 | Sí | - | - | Estable |
| 18 | `Cibernetica/precursores.html` | Cibernética | 116.5 KB | v1.0.0 | Sí | - | - | Estable |
| 19 | `Cibernetica/circuitos.html` | Cibernética | 103.2 KB | v1.0.0 | Sí | - | Chart.js | Estable |
| 20 | `Cibernetica/protoboard.html` | Cibernética | 60.9 KB | v1.0.0 | Sí | - | KaTeX | Estable |
| 21 | `Cibernetica/conversiones.html` | Cibernética | 77.2 KB | v1.0.0 | Sí | - | - | Estable |
| 22 | `Cibernetica/operaciones_basicas_binarios.html` | Cibernética | 176.0 KB | v1.0.0 | Sí | - | - | Estable |
| 23 | `Cibernetica/compuertas_logicas.html` | Cibernética | 121.9 KB | v1.0.0 | Sí | - | KaTeX | Estable |
| 24 | `Paquete/cibernetica-computacion2.html` | Cibernética | 353.0 KB | v1.0.0 | No (Autónomo) | - | - | Estable |
| 25 | `Cibernetica/examenes_cibernetica.html` | Cibernética | 288.0 KB | v1.0.0 | No (Autónomo) | - | - | Estable |
| 26 | `Estadistica/distribucion_muestral.html` | Estadística | 125.2 KB | v1.0.0 | Sí | Sí | Chart.js | Estable |
| 27 | `Estadistica/medidas_dispersion.html` | Estadística | 120.7 KB | v1.0.0 | Sí | Sí | Chart.js | Estable |
| 28 | `Estadistica/amplitudes.html` | Estadística | 161.2 KB | v1.0.0 | Sí | Sí | - | Estable |
| 29 | `Estadistica/cuartiles_percentiles.html` | Estadística | 179.4 KB | v1.0.0 | Sí | Sí | - | Estable |
| 30 | `Estadistica/correlacion_lineal.html` | Estadística | 133.2 KB | v1.0.0 | Sí | Sí | - | Estable |
| 31 | `Estadistica/probabilidad.html` | Estadística | 248.8 KB | v1.0.0 | Sí | Sí | Chart.js | Estable |
| 32 | `Estadistica/funcion_distribucion_probabilidad.html` | Estadística | 249.4 KB | v1.0.0 | Sí | Sí | Chart.js | Estable |
| 33 | `Estadistica/distribucion_binomial.html` | Estadística | 289.8 KB | v1.0.0 | Sí | Sí | Chart.js | Estable |
| 34 | `Estadistica/distribucion_normal.html` | Estadística | 181.3 KB | v1.0.0 | Sí | Sí | - | Estable |
| 35 | `Estadistica/proyectos_finales_eyp.html` | Estadística | 78.1 KB | v1.0.0 | Sí | - | - | Estable |
| 36 | `Estadistica/examenes_estadistica.html` | Estadística | 199.9 KB | v1.0.0 | No (Autónomo) | - | - | Estable |
| 37 | `Extras/guia_conamat.html` | Extras | 736.9 KB | v1.0.0 | No (Autónomo) | - | Chart.js | Estable |
| 38 | `Extras/libre_office.html` | Extras | 113.1 KB | v1.0.0 | No (Autónomo) | - | - | Estable |
| 39 | `Extras/tacur_ia-pia.html` | Extras | 31.9 KB | v1.0.0 | No (Autónomo) | - | - | Estable |
| 40 | `Extras/estilos_pagina_web.html` | Extras | 131.2 KB | v1.2.1 | No (Autónomo) | - | - | Estable |
| 41 | `Extras/prompts_lab.html` | Extras | 73.8 KB | v1.0.0 | No (Autónomo) | - | - | Estable |
| 42 | `Extras/proyecto_siladin_estres.html` | Extras | 179.5 KB | v1.0.0 | Sí | - | - | Estable |
| 43 | `Extras/prompts_word.html` | Extras | 111.9 KB | v1.1.0 | Sí | - | - | Estable |
| 44 | `Extras/prompts_3d.html` | Extras | 170.3 KB | v1.3.0 | Sí | - | Three.js | Estable |
| 45 | `Cibernetica/diagramas_flujo.html` | Cibernética | 27.4 KB | v1.0.0 | Sí | - | - | Estable |
| 46 | `Extras/tipos_modelos_ia.html` | Extras | 73.3 KB | v1.0.0 | Sí | - | - | Nueva |
| 47 | `Extras/videos_ia.html` | Extras | 52.1 KB | v1.1.0 | Sí | - | - | Nueva |
| 48 | `index.html` | Principal | 26.6 KB | v2.0.0 | Sí | - | - | Estable |

---

## 4. Especificaciones Técnicas Detalladas por Archivo

### Módulo: PRINCIPAL (1 Página)

#### `index.html`
- **Título en Navegador:** Aula Digital - Inicio
- **Encabezado Principal (`<h1>`):** Aula Digital By Nequiz
- **Versión:** `v2.0.0` | **Última Modificación:** `2027-01-01` | **Peso:** `26.6 KB` (9.0 KB comprimido)
- **Objetivo Pedagógico:** Página de aterrizaje que centraliza el acceso a todos los recursos del Aula Digital, ordenados por secciones y subgrupos, con buscador en tiempo real y métricas de contenido.
- **Orden del inicio (v2.0.0):** la constante `ORDEN` acomoda lo que ya está en `MENU` de `aula-header.js` (no duplica páginas, solo las busca por su `href`):
  1. **Materias:** Matemáticas (Los números → Fracciones → Exponentes y radicales → Variación proporcional → Ángulos → Pitágoras); Cibernética (Cibernética I: Precursores, Conversiones, Operaciones binarias, Compuertas, Circuitos, Protoboard, Flujo Vivo · Taller de Cómputo · Paquete y examen); Estadística (Estadística I: Amplitudes, Dispersión, Cuartiles, Correlación, Probabilidad · Estadística II: FDP, Binomial, Normal, Muestral · Proyectos y examen).
  2. **Programas y cuadernillos:** Programas 2024 (Matemáticas 1-4, Cálculo, Estadística 1 y 2, Cibernética 1 y 2, Taller de Cómputo, TLRIID) y Cuadernillos.
  3. **Extras:** Inteligencia artificial y prompts · Cursos TACUR · Proyectos y guías · Otros sitios (CCH-Page), con una descripción corta por página.
  4. **Páginas (Google Apps Script):** igual que antes, en el orden de `js/apps-gs.js`, con llaves y «Administrar proyectos».
  - Cada grupo es una tarjeta a todo lo ancho; adentro, las páginas van en columnas (1 en celular, hasta 4 en escritorio). Los chips siguen el mismo orden.
  - Una página nueva de `MENU` que no esté en `ORDEN` aparece igual, al final de su tarjeta («Otras páginas»); un grupo nuevo aparece en «Más contenido». Para ubicarla en su subgrupo, agrégala a `ORDEN`.
- **Funcionalidades e Interactividad:** Buscador con resaltado (también busca por nombre de subgrupo, p. ej. «estadística ii»), filtro por chips, administrador de Apps GS en `#admin`, popovers de contraseñas de las páginas con llave.
- **Persistencia de Estado:** Lee el estado de desbloqueo desde sessionStorage (aula-unlocked) administrado por aula-header.js.
- **Seguridad / Control de Acceso:** Todo el contenido se muestra hasta ingresar la contraseña global (auth-config.js). Desde v2.0.0 ya no hay enlaces visibles sin desbloquear.
- **Funciones Clave en Código:** `ORDEN`, `SECCIONES`, `tarjeta()`, `renderHome()`, `renderTools()`
- **Estilo:** siempre tema claro (`color-scheme: light`); pie con «Autor: Pedro Nequiz · 2026».

### Módulo: PROGRAMAS DE ESTUDIO 2024 (8 Páginas)

Los PDF oficiales, cómo se obtiene cada texto y cómo actualizarlo están en [`Programas_2024/fuentes/`](Programas_2024/fuentes/README.md).

#### `Programas_2024/programa_taller_computo.html`
- **Título en Navegador:** Cuadernillo de Taller de Cómputo
- **Encabezado Principal (`<h1>`):** Taller de CómputoCuadernillo interactivo de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `388.3 KB`
- **Objetivo Pedagógico:** Cuadernillo interactivo de repaso alineado al programa 2024 de Taller de Cómputo (primer semestre) del CCH-UNAM.
- **Funcionalidades e Interactividad:** Módulos de aprendizajes por unidad, generador de ejercicios de hojas de cálculo, diagramación de hardware/software, simulador interactivo de gráficos con Chart.js, visualizador de fórmulas KaTeX, generador dinámico de código QR para compartir secciones.
- **Persistencia de Estado:** Almacena progreso y respuestas de laboratorio en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre dentro del sitio.
- **Funciones Clave en Código:** `drawChart()`, `initUI()`, `INIT()`, `render()`, `labGen()`, `renderLearn()`, `evaluate()`, `renderVD()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, Búsqueda y uso de información en internet, Hardware y software, Solución de problemas con la hoja electrónica de cálculo, Multimedia
- **Diagnóstico de Auditoría / Notas de Control:** Utiliza barra de navegación contextual .pbar con enlaces a los demás programas 2024.

#### `Programas_2024/programa_cibernetica1.html`
- **Título en Navegador:** Cuadernillo de Cibernética I
- **Encabezado Principal (`<h1>`):** Cibernética y Computación ICuadernillo interactivo de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `360.8 KB`
- **Objetivo Pedagógico:** Cuadernillo interactivo para Cibernética y Computación I (quinto semestre), abarcando teoría general de sistemas, retroalimentación, binario, álgebra booleana, compuertas y primeros pasos en Java.
- **Funcionalidades e Interactividad:** Simuladores de lazo cerrado/abierto (feedback loop) en SVG animado, conversor paso a paso de binario/decimal, generador aleatorio de tablas de verdad y expresiones booleanas, visualizador de diagramas de flujo y plantillas de código Java con resaltado de sintaxis, generador QR modal.
- **Persistencia de Estado:** Progreso de ejercicios y tema claro/oscuro en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `initUI()`, `step()`, `renderLearn()`, `drawFlow()`, `reset()`, `draw()`, `renderQR()`, `drawQR()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, La cibernética, Representación de información en sistema binario y álgebra de Boole, Metodología de solución de problemas e introducción a la programación en Java, Fuentes consultadas
- **Diagnóstico de Auditoría / Notas de Control:** Incluye selector de tema claro/oscuro (data-bs-theme) y navegación .pbar.

#### `Programas_2024/programa_cibernetica2.html`
- **Título en Navegador:** Cuadernillo de Cibernética II
- **Encabezado Principal (`<h1>`):** Cibernética y Computación IICuadernillo interactivo de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `314.7 KB`
- **Objetivo Pedagógico:** Cuadernillo interactivo para Cibernética y Computación II (sexto semestre), enfocado en Programación Orientada a Objetos (POO) en Java, estructuras de control, herencia, encapsulamiento y polimorfismo.
- **Funcionalidades e Interactividad:** Laboratorios interactivos de clases y objetos, simulador de traza de ejecución de ciclos y condicionales, diagramas de jerarquía de clases interactivos, generador de ejercicios de código Java con validación inmediata, modal de guía rápida y QR.
- **Persistencia de Estado:** Avance de lecciones guardado en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `initUI()`, `renderLearn()`, `draw()`, `renderQR()`, `drawQR()`, `gen()`, `initQR()`, `initPbar()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, Fundamentos de programación orientada a objetos con Java, Estructuras de control de secuencia en Java, Herencia y polimorfismo, Interfaz gráfica de usuario
- **Diagnóstico de Auditoría / Notas de Control:** Excelente nivel de diseño editorial; cuenta con scroll spy integrado de Bootstrap 5.

#### `Programas_2024/programa_estadistica1.html`
- **Título en Navegador:** Cuadernillo de Estadística I
- **Encabezado Principal (`<h1>`):** Estadística y Probabilidad ICuadernillo interactivo de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `223.6 KB`
- **Objetivo Pedagógico:** Cuadernillo interactivo para Estadística y Probabilidad I, abordando estadística descriptiva unidimensional, tablas de frecuencias, medidas de tendencia central y dispersión, datos bivariados y nociones de probabilidad.
- **Funcionalidades e Interactividad:** Generador de diagramas de caja y bigotes (boxplot) interactivos en canvas, tablas dinámicas de cálculo de medias ponderadas y varianzas, calculador de probabilidad frecuencial, generador aleatorio de ejercicios con botón 'Nuevo ejercicio'.
- **Persistencia de Estado:** Guarda respuestas en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `draw()`, `renderQR()`, `drawQR()`, `initUI()`, `boxplot()`, `renderLearn()`, `initPbar()`, `scatterPlot()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, Análisis de información estadística para una variable, Datos bivariados, Azar y probabilidad, Fuentes consultadas
- **Diagnóstico de Auditoría / Notas de Control:** Utiliza KaTeX para la renderización de fórmulas de sumatorias, desviaciones y combinatorias.

#### `Programas_2024/programa_estadistica2.html`
- **Título en Navegador:** Cuadernillo de Estadística II
- **Encabezado Principal (`<h1>`):** Estadística y Probabilidad IICuadernillo interactivo de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `214.7 KB`
- **Objetivo Pedagógico:** Cuadernillo interactivo para Estadística y Probabilidad II, enfocado en modelos de probabilidad (binomial, normal), distribuciones muestrales y pruebas de hipótesis / inferencia estadística.
- **Funcionalidades e Interactividad:** Calculadora de áreas bajo la curva normal estándar (Z) con visualización interactiva, resolución guiada paso a paso de contrastes de hipótesis (Z y t), simulador de muestreo, generador de ejercicios aleatorios.
- **Persistencia de Estado:** Respuestas y avances guardados en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `draw()`, `renderQR()`, `normalSteps()`, `initUI()`, `testSteps()`, `drawQR()`, `renderLearn()`, `initPbar()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, Modelos de probabilidad y sus aplicaciones, Distribuciones muestrales, Inferencia estadística, Fuentes consultadas
- **Diagnóstico de Auditoría / Notas de Control:** Implementa resolución algorítmica de problemas inferenciales con verificación de pasos.

#### `Programas_2024/programa_matematicas1-4.html`
- **Título en Navegador:** Cuadernillos de Matemáticas I a IV
- **Encabezado Principal (`<h1>`):** Matemáticas I a IVCuadernillos interactivos de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `750.9 KB`
- **Objetivo Pedagógico:** Compendio y cuadernillo integral de Matemáticas I a IV (álgebra elemental, variación proporcional, funciones lineales, ecuaciones cuadráticas, geometría euclidiana y trigonometría).
- **Funcionalidades e Interactividad:** Generador de ejercicios algebraicos y geométricos con render KaTeX en tiempo real, trazador de funciones en canvas, resolución de sistemas de ecuaciones lineales 2x2 y 3x3, ejercicios paso a paso de factorización y leyes de exponentes.
- **Persistencia de Estado:** Estado de avances y ejercicios resueltos en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `initUI()`, `genTex()`, `drawPrims()`, `generalForm()`, `renderLearn()`, `solve2Steps()`, `niceStep()`, `draw()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, El significado de los números y sus operaciones básicas, Variación directamente proporcional y funciones lineales, Ecuaciones de primer grado con una incógnita, Sistemas de ecuaciones lineales
- **Diagnóstico de Auditoría / Notas de Control:** Documento extenso (750.9 KB); reúne 4 semestres curriculares en una sola aplicación.

#### `Programas_2024/programa_calculo1-2.html`
- **Título en Navegador:** Cuadernillo de Cálculo Diferencial e Integral I y II
- **Encabezado Principal (`<h1>`):** Cálculo Diferencial e Integral I y IICuadernillo interactivo de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `437.5 KB`
- **Objetivo Pedagógico:** Cuadernillo interactivo para Cálculo Diferencial e Integral I y II (quinto y sexto semestre), que trata procesos infinitos, noción de límite, derivada, razones de cambio, optimización e integral definida.
- **Funcionalidades e Interactividad:** Aproximación gráfica interactiva al límite (epsilon-delta), trazador de rectas tangentes y derivadas en canvas, cálculo simbólico de derivadas algebraicas paso a paso, aproximación por sumas de Riemann con ajuste dinámico de particiones.
- **Persistencia de Estado:** Avance de unidades y configuración en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `initUI()`, `renderLearn()`, `niceStep()`, `heroCalc2()`, `draw()`, `renderQR()`, `drawQR()`, `sqrtSimp()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, Procesos infinitos y la noción de límite, El concepto de derivada: variación y razón de cambio, Derivada de funciones algebraicas, Comportamiento gráfico y problemas de optimización
- **Diagnóstico de Auditoría / Notas de Control:** Diseño editorial de alta fidelidad con tipografía matemática cuidada y KaTeX.

#### `Programas_2024/programa_tlriid1-4.html`
- **Título en Navegador:** Cuadernillo del TLRIID I a IV
- **Encabezado Principal (`<h1>`):** Taller de Lectura, Redacción e Iniciación a la Investigación Documental I a IVCuadernillo interactivo de repaso
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-03 15:35` | **Peso:** `577.6 KB`
- **Objetivo Pedagógico:** Cuadernillo interactivo para el Taller de Lectura, Redacción e Iniciación a la Investigación Documental (TLRIID) I a IV.
- **Funcionalidades e Interactividad:** Módulos de análisis de textos argumentativos, narrativos e informativos, evaluador de citas en formato APA/UNAM, organizadores gráficos interactivos, fichas de trabajo dinámicas con generador de referencias bibliográficas.
- **Persistencia de Estado:** Guarda apuntes y ejercicios de redacción en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `initUI()`, `stepsLab()`, `render()`, `labGeneros()`, `renderLearn()`, `niceStep()`, `draw()`, `renderQR()`
- **Estructura de Secciones (`<h2>`):** Aprendizajes y temática, Literaturas del yo. Relato personal, Lectura extensiva de géneros literarios narrativos. Reseña descriptiva, Nota informativa y géneros periodísticos de opinión. Comentario libre, Artículo de divulgación científica. Monografía
- **Diagnóstico de Auditoría / Notas de Control:** Archivo de 577.6 KB con gran acervo de lecturas modelo y rúbricas de evaluación integradas.

### Módulo: CUADERNILLOS (2 Páginas)

#### `Cuadernillos/cuadernillo_estadistica1.html`
- **Título en Navegador:** Cuaderno de Estadística 1 · Aula Digital
- **Encabezado Principal (`<h1>`):** ${p.title || p.t}
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-17 15:09` | **Peso:** `359.4 KB`
- **Objetivo Pedagógico:** Cuaderno de trabajo digital e interactivo de Estadística 1 diseñado con arquitectura de aplicación web completa tipo SPA (Single Page Application).
- **Funcionalidades e Interactividad:** Navegación lateral tipo 'Rail' con control de avance por lecciones, barra de búsqueda transversal de contenidos, indicadores de progreso con checkpoints dinámicos, formulario de consulta rápida en modal, visualizador integrado y descargador de PDFs de ejercicios complementarios.
- **Persistencia de Estado:** Guarda avance por tema, ejercicios completados y notas en localStorage con botón para reiniciar avance.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `step()`, `render()`, `groupedSteps()`, `niceStep()`, `draw()`, `drawerMode()`, `contingency()`, `nextStep()`
- **Estructura de Secciones (`<h2>`):** Ruta de aprendizaje
- **Diagnóstico de Auditoría / Notas de Control:** Estructura moderna en cuadrícula CSS (Space Grotesk + Inter). Incluye enlaces directos a los PDFs locales de la carpeta PDF/.

#### `Cuadernillos/cuadernillo_estadistica2.html`
- **Título en Navegador:** Cuaderno de Estadística 2 · Aula Digital
- **Encabezado Principal (`<h1>`):** ${p.title || p.t}
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-17 15:04` | **Peso:** `463.6 KB`
- **Objetivo Pedagógico:** Cuaderno digital e interactivo de Estadística 2 complementario con arquitectura SPA para probabilidad avanzada e inferencia estadística.
- **Funcionalidades e Interactividad:** Navegación por unidades en barra lateral retráctil, simuladores de distribuciones continuas y discretas, calculadora de intervalos de confianza, banco de ejercicios interactivos con validación inmediata, visor de apéndices y formularios.
- **Persistencia de Estado:** Avance de lecciones y estado de ejercicios en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `svgStep()`, `drawsNoRepl()`, `render()`, `niceStep()`, `draw()`, `drawerMode()`, `apxDrawBin()`, `quizWidget()`
- **Estructura de Secciones (`<h2>`):** Estructura modular directa
- **Diagnóstico de Auditoría / Notas de Control:** El archivo HTML más grande de cuadernillos (463.6 KB). Vincula a PDF/est2_ejercicios.pdf y PDF/est2_formulario.pdf.

### Módulo: MATEMÁTICAS (6 Páginas)

#### `Matematicas/los_numeros.html`
- **Título en Navegador:** Matemáticas - Los números
- **Encabezado Principal (`<h1>`):** Los números
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `151.2 KB`
- **Objetivo Pedagógico:** Unidad interactiva sobre conjuntos numéricos: números naturales, enteros, racionales, irracionales y reales, jerarquía de operaciones y recta numérica.
- **Funcionalidades e Interactividad:** Visualizador interactivo de conjuntos numéricos en diagrama de Venn/cajas jerárquicas, recta numérica interactiva con desplazamiento y zoom, generador de retos de jerarquía de operaciones con árbol sintáctico de evaluación paso a paso.
- **Persistencia de Estado:** No requiere guardado persistente de datos.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderQ()`, `renderGrid()`, `renderCat()`, `renderS11()`, `renderSets()`, `initPops()`, `renderNI()`, `renderClos()`
- **Estructura de Secciones (`<h2>`):** ${title}
- **Diagnóstico de Auditoría / Notas de Control:** Totalmente responsive con estilos unificados del portal.

#### `Matematicas/fracciones.html`
- **Título en Navegador:** Matemáticas - Fracciones
- **Encabezado Principal (`<h1>`):** Fracciones
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `148.9 KB`
- **Objetivo Pedagógico:** Laboratorio interactivo de operaciones con fracciones (suma, resta, multiplicación, división, equivalencias y simplificación con MCD/mcm).
- **Funcionalidades e Interactividad:** Representación visual gráfica dinámica de fracciones (pasteles/sectores circulares y barras rectangulares en canvas/SVG), calculadora interactiva con explicación paso a paso del mínimo común múltiplo, ejercicios autoevaluables con retroalimentación instantánea.
- **Persistencia de Estado:** Puntuación de ejercicios en sesión.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `showSteps()`, `solverInit()`, `simpLines()`, `navInit()`, `stepper()`, `draw()`, `s3simp()`, `checkAns()`
- **Estructura de Secciones (`<h2>`):** ¿Qué es una fracción?, Tipos de fracciones, Fracciones equivalentes y simplificación, Comparar y ordenar fracciones, Suma y resta de fracciones
- **Diagnóstico de Auditoría / Notas de Control:** Excelente recurso visual para afianzar conceptos abstractos de fracciones.

#### `Matematicas/variacion_proporcional.html`
- **Título en Navegador:** Matemáticas - Variación proporcional
- **Encabezado Principal (`<h1>`):** Variación proporcional
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `135.4 KB`
- **Objetivo Pedagógico:** Estudio interactivo de la variación directamente proporcional, proporcionalidad inversa, constante de proporcionalidad k y su representación tabular y gráfica.
- **Funcionalidades e Interactividad:** Generador de tablas de datos proporcionales con slider para modificar k, trazador dinámico de la recta y = kx y la hipérbola y = k/x, simulador de situaciones cotidianas (velocidad, costo, rendimiento).
- **Persistencia de Estado:** Estado de simulación en memoria.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderDet()`, `renderProb()`, `renderForm()`, `renderS7()`, `renderG2E()`, `renderS5()`, `renderD3c()`, `renderMach()`
- **Estructura de Secciones (`<h2>`):** ${title}
- **Diagnóstico de Auditoría / Notas de Control:** Gráficos fluidos que sincronizan la tabla numérica con la pendiente geométrica en tiempo real.

#### `Matematicas/exponentes_radicales.html`
- **Título en Navegador:** Matemáticas - Leyes de Exponentes y Radicales
- **Encabezado Principal (`<h1>`):** Exponentes y Radicales
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `110.0 KB`
- **Objetivo Pedagógico:** Dominio de las leyes de los exponentes enteros y fraccionarios, y propiedades fundamentales de los radicales.
- **Funcionalidades e Interactividad:** Selector interactivo de leyes (producto de potencias, cociente, potencia de potencia, exponente negativo y fraccionario) con demostración aritmética visual, generador de ejercicios algebraicos con dificultad graduable y solución paso a paso.
- **Persistencia de Estado:** Puntaje de autoevaluación temporal.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `mmRender()`, `renderLaw()`, `advCheck()`, `renderEx()`, `simpRoot()`, `solverRun()`, `lawSteps()`, `renderSheets()`
- **Estructura de Secciones (`<h2>`):** ${n}${l.title}$${l.f}$
- **Diagnóstico de Auditoría / Notas de Control:** Formulación matemática precisa; diseño ligero (110 KB).

#### `Matematicas/angulos.html`
- **Título en Navegador:** Matemáticas - Ángulos y geometría
- **Encabezado Principal (`<h1>`):** Ángulos, triángulos y circunferencia
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `148.5 KB`
- **Objetivo Pedagógico:** Guía y simulador geométrico interactivo de clasificación de ángulos, rectas paralelas cortadas por una secante y ángulos en polígonos.
- **Funcionalidades e Interactividad:** Transportador interactivo virtual para medir y construir ángulos arrastrando vértices, simulador interactivo de ángulos correspondientes, alternos internos/externos con codificación de color, generador de problemas para hallar ángulos incógnitos.
- **Persistencia de Estado:** Estado de interacción temporal.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderCE()`, `renderGL()`, `renderT3()`, `renderForm()`, `renderS7()`, `drawPair()`, `renderS5()`, `renderC2()`
- **Estructura de Secciones (`<h2>`):** ${title}
- **Diagnóstico de Auditoría / Notas de Control:** Interacción táctil y de ratón muy fluida con elementos SVG/canvas.

#### `Matematicas/pitagoras.html`
- **Título en Navegador:** Matemáticas - Pitágoras y Trigonometría del Triángulo
- **Encabezado Principal (`<h1>`):** Pitágoras y Trigonometría
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `163.4 KB`
- **Objetivo Pedagógico:** Laboratorio didáctico del Teorema de Pitágoras y trigonometría elemental en el triángulo rectángulo (sen, cos, tan).
- **Funcionalidades e Interactividad:** Demostración geométrica interactiva dinámica de a² + b² = c² mediante áreas de cuadrados adyacentes, manipulador de catetos interactivo con cálculo automático de hipotenusa y razones trigonométricas, banco de problemas contextualizados (escaleras, sombras, distancias).
- **Persistencia de Estado:** Sin persistencia local.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `updLegend()`, `mmRender()`, `update()`, `viewRedraw()`, `mmCheck()`, `step()`, `renderTab()`, `drawPlot()`
- **Estructura de Secciones (`<h2>`):** ${t}
- **Diagnóstico de Auditoría / Notas de Control:** Renderiza fórmulas con KaTeX; incluye demostraciones visuales de Euclides y Bhaskara.

### Módulo: CIBERNÉTICA (10 Páginas)

#### `Cibernetica/diagramas_flujo.html`
- **Título en Navegador:** Flujo Vivo · Diagramas de flujo que se ejecutan
- **Encabezado Principal (`<h1>`):** Flujo Vivo: diagramas que se ejecutan
- **Versión:** `v1.1.0` | **Última Modificación:** `2026-12-31` | **Peso:** `28.1 KB` + `js/flujo-vivo.js` `76.7 KB`
- **Objetivo Pedagógico:** Crear diagramas de flujo, ejecutarlos paso a paso y detectar flujos incompletos.
- **Funcionalidades e Interactividad:** 8 símbolos arrastrables que se unen, ejecución animada con ventanas en las decisiones y entradas, variables, prueba de escritorio, revisión automática, 7 ejemplos, 3 retos, y guardar o exportar (JSON, PNG, texto y CSV).
- **Modo estudio:** el taller llena la ventana. Se abre con el botón o con `#estudio` al final de la dirección. El menú «Ver» muestra u oculta Símbolos, Editar, Ejecución, Revisión, Guía y Prueba de escritorio.
- **Persistencia de Estado:** localStorage `aula-flujo-vivo` (diagrama) y `aula-flujo-estudio` (paneles visibles).
- **Seguridad / Control de Acceso:** Integrado con aula-header.js. Las instrucciones se interpretan sin `eval`.
- **Funciones Clave en Código:** `analiza()`, `valor()`, `sentencias()`, `trazo()`, `revisa()`, `inicia()`, `sincroniza()`, `seccion()`
- **Diagnóstico de Auditoría / Notas de Control:** Para agregar ejemplos edita `EJ`; para retos, `RETO`.
- **Orden de carga (v1.1.0):** primero el texto y los colores (Bootstrap e íconos recortados `-aula` y el estilo propio en `<head>`; la barra superior tiene un fondo reservado mientras llega el menú). Después, con `defer` y sin detener el dibujo: `js/flujo-vivo.js` (el taller), Bootstrap JS, `auth-config.js`, `apps-gs.js` y `aula-header.js`. El confeti ya no se descarga al abrir: `flujo-vivo.js` lo pide cuando la página está quieta, o al terminar un diagrama si aún no llegaba; con movimiento reducido no se descarga nunca. Pie «Autor: Pedro Nequiz · 2026» (oculto en modo estudio).

#### `Cibernetica/taller_computo.html`
- **Título en Navegador:** Taller de Cómputo · Guía interactiva
- **Encabezado Principal (`<h1>`):** Taller de Cómputo
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `299.9 KB`
- **Objetivo Pedagógico:** Guía interactiva exhaustiva para la asignatura de Taller de Cómputo del CCH.
- **Funcionalidades e Interactividad:** Simuladores de arquitectura de Von Neumann, identificación de componentes de hardware (CPU, RAM, buses, periféricos), simulador de hojas de cálculo con evaluación de fórmulas básicas (SUMA, PROMEDIO, SI), módulos de ética digital y seguridad en línea.
- **Persistencia de Estado:** Progreso en sesión.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `draw()`, `renderQ()`, `renderGl()`, `mountQuiz()`, `step()`, `redraw()`, `render()`, `renderIdx()`
- **Estructura de Secciones (`<h2>`):** ${s.title}, Glosario, Examen final de práctica, ${u.t}
- **Diagnóstico de Auditoría / Notas de Control:** Página extensa (299.9 KB) con múltiples recursos interactivos y gráficos SVG.

#### `Cibernetica/precursores.html`
- **Título en Navegador:** Precursores de la Computación y la Cibernética
- **Encabezado Principal (`<h1>`):** Precursores de la computación y la cibernética
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `116.5 KB`
- **Objetivo Pedagógico:** Línea del tiempo y museo interactivo de los personajes históricos precursores de la computación y la cibernética.
- **Funcionalidades e Interactividad:** Línea de tiempo horizontal y vertical interactiva con filtros por época (antigüedad, mecánica, electrónica, moderna), tarjetas biográficas emergentes con aportaciones clave (Pascal, Leibniz, Babbage, Lovelace, Turing, Wiener, Von Neumann), cuestionario interactivo de trivia histórica.
- **Persistencia de Estado:** Resultados de trivia en sesión.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderTL()`, `presetZoom()`, `drawRel()`, `drawG()`, `step()`, `renderLit()`, `init()`, `renderPeople()`
- **Estructura de Secciones (`<h2>`):** Línea del tiempo, Perfiles y aporte principal, Red de conexiones, Mapa de lugares, Convivencia con poetas, escritores e historiadores
- **Diagnóstico de Auditoría / Notas de Control:** Diseño muy visual y dinámico; navegación cronológica fluida.

#### `Cibernetica/circuitos.html`
- **Título en Navegador:** Cibernética - Circuitos Eléctricos
- **Encabezado Principal (`<h1>`):** Circuitos Eléctricos
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `103.2 KB`
- **Objetivo Pedagógico:** Simulador y laboratorio didáctico de circuitos eléctricos fundamentales (ley de Ohm, circuitos en serie, paralelo y mixtos).
- **Funcionalidades e Interactividad:** Simulador interactivo de circuito con ajuste de voltaje (V) y resistencia (R), cálculo en vivo de corriente (I) y potencia (P), visualización dinámica del flujo de electrones e intensidad de iluminación de bombillas mediante Chart.js y canvas, calculador de resistencia equivalente.
- **Persistencia de Estado:** Configuración en sesión.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `drawChart()`, `ledCalc()`, `drawWave()`, `updateUnits()`, `updateACcalc()`, `drawLoop()`, `updateWater()`, `drawWater()`
- **Estructura de Secciones (`<h2>`):** La analogía del agua, Voltaje, corriente y resistencia, Corriente directa (CD) y alterna (CA), Ley de Ohm, Resistencias y código de colores
- **Diagnóstico de Auditoría / Notas de Control:** Excelente implementación gráfica del flujo de corriente con animación en tiempo real.

#### `Cibernetica/protoboard.html`
- **Título en Navegador:** Cibernética - La Protoboard e Interconexiones
- **Encabezado Principal (`<h1>`):** La Protoboard e Interconexiones
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `60.9 KB`
- **Objetivo Pedagógico:** Guía práctica y visual sobre el funcionamiento interno de la tablilla de pruebas (protoboard), buses de alimentación y pistas de nodos.
- **Funcionalidades e Interactividad:** Simulador interactivo donde el alumno puede hacer clic en orificios para visualizar la continuidad interna de las pistas (buses horizontales vs pistas verticales), herramienta de cableado virtual de componentes simples (LEDs, resistencias, fuentes).
- **Persistencia de Estado:** Sin persistencia.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `simMetrics()`, `drawCircuit()`, `drawBoard()`, `toggleSim()`, `simData()`, `calc()`, `renderQuiz()`, `tutRender()`
- **Estructura de Secciones (`<h2>`):** Anatomía y Probador de Continuidad, Los Componentes del Ensamblaje, Simulador de Conexión Real, Laboratorio Virtual de Conexiones, Guía de Ensamblaje Paso a Paso
- **Diagnóstico de Auditoría / Notas de Control:** Ayuda a evitar errores típicos de cortocircuito en las prácticas presenciales de laboratorio.

#### `Cibernetica/conversiones.html`
- **Título en Navegador:** Cibernética - Conversiones Numéricas
- **Encabezado Principal (`<h1>`):** Conversiones Numéricas
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `77.2 KB`
- **Objetivo Pedagógico:** Entorno de aprendizaje interactivo para conversiones numéricas entre bases: binaria, decimal, octal y hexadecimal.
- **Funcionalidades e Interactividad:** Conversor universal multidireccional en tiempo real, desglose paso a paso del método de divisiones sucesivas y del método de potencias posicionales, generador de ejercicios de conversión aleatorios con validación y pista.
- **Persistencia de Estado:** Puntaje de práctica en sesión.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `checkAnswer()`, `renderBaseCards()`, `renderAllActSolutions()`, `stepsToDecimal()`, `actCalc()`, `resetAll()`, `stepsGroup()`, `resetSets()`
- **Estructura de Secciones (`<h2>`):** 1. Conoce cada sistema, 2. Tabla de equivalencias interactiva, 3. Conversor en vivo, 3.5. Simulador de Interruptores y Focos (Bitwise Switch Panel), 4. Mapa de métodos
- **Diagnóstico de Auditoría / Notas de Control:** Código optimizado y muy didáctico (77.2 KB).

#### `Cibernetica/operaciones_basicas_binarios.html`
- **Título en Navegador:** Operaciones básicas binarios
- **Encabezado Principal (`<h1>`):** Operaciones básicas binarios
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `176.0 KB`
- **Objetivo Pedagógico:** Laboratorio de aritmética binaria: suma binaria con acarreo (carry), resta con préstamo (borrow), multiplicación y complemento a 2.
- **Funcionalidades e Interactividad:** Calculadora aritmética binaria interactiva con vista de acarreos columna por columna, simulador de suma en complemento a dos para representar negativos, práctica guiada donde el alumno debe ingresar cada dígito del resultado y verificar.
- **Persistencia de Estado:** Sin almacenamiento local.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `genEx()`, `stepsD2B()`, `renderTheorem()`, `stepsMul()`, `renderOp()`, `stepsDiv()`, `stepsB2X()`, `stepsSubC2()`
- **Estructura de Secciones (`<h2>`):** Teorema fundamental de la numeración, Reglas de las operaciones básicas, Suma binaria, Resta binaria, Multiplicación binaria
- **Diagnóstico de Auditoría / Notas de Control:** Desglose gráfico columna por columna idéntico al procedimiento manual en papel.

#### `Cibernetica/compuertas_logicas.html`
- **Título en Navegador:** Cibernética - Compuertas Lógicas y Álgebra de Boole
- **Encabezado Principal (`<h1>`):** Compuertas Lógicas y Álgebra de Boole
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-03 15:35` | **Peso:** `121.9 KB`
- **Objetivo Pedagógico:** Estudio teórico-práctico de las compuertas lógicas básicas (NOT, AND, OR, NAND, NOR, XOR, XNOR) y simplificación de funciones booleanas.
- **Funcionalidades e Interactividad:** Simulador interactivo con interruptores booleanos (0/1) y LEDs indicadores de salida en tiempo real, generador interactivo de tablas de verdad, visualización de símbolos estándar ANSI/IEEE y símbolos europeos, evaluador de expresiones booleanas con KaTeX.
- **Persistencia de Estado:** Estado de compuertas en memoria.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `kxRender()`, `kgInit()`, `kpRender()`, `kmSolve()`, `drawNode()`, `evalLaw()`, `drawDiagramSVG()`, `wzInit()`
- **Estructura de Secciones (`<h2>`):** 1. Catálogo de Compuertas Lógicas, 2. Álgebra de Boole, Operadores y Leyes, 3. Generador de Diagramas y Simulador, 4. Tabla de Verdad y Simplificación Paso a Paso, 5. Mapas de Karnaugh (K-Maps)
- **Diagnóstico de Auditoría / Notas de Control:** Altamente didáctico para la Unidad 2 de Cibernética I.

#### `Paquete/cibernetica-computacion2.html`
- **Título en Navegador:** Cibernética y Computación II
- **Encabezado Principal (`<h1>`):** Cibernética y Computación II
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-05 14:55` | **Peso:** `353.0 KB`
- **Objetivo Pedagógico:** Guía y paquete didáctico integral interactivo para el examen extraordinario de Cibernética y Computación II (UNAM-CCH Oriente).
- **Funcionalidades e Interactividad:** Macro-guía con 4183 líneas de código estructurada en módulos temáticos con más de 20 laboratorios interactivos (simulación de autómatas, compilador visual Java simulado, trazas de arrays, simulador de grafos de flujo, cuestionarios interactivos de autoevaluación), barra de progreso de lectura y modo examen.
- **Persistencia de Estado:** Guarda respuestas en memoria de sesión/localStorage.
- **Seguridad / Control de Acceso:** Protegido con contraseña, registrada en la hoja de cálculo.
- **Funciones Clave en Código:** `step()`, `render()`, `toggle()`, `reset()`, `draw()`, `check()`, `initPops()`, `segInit()`
- **Estructura de Secciones (`<h2>`):** Ruta de estudio#ruta, Lenguaje de programación orientada a objetos con Java#u1, Estructuras de control de secuencia en Java#u2, Polimorfismo, constructores, colaboración y herencia de clases#u3, Interfaz gráfica de usuario#u4
- **Diagnóstico de Auditoría / Notas de Control:** Es una de las guías más completas del proyecto. No tiene #app-header, sino su propia cabecera institucional UNAM con azul (#003B7A) y oro.

#### `Cibernetica/examenes_cibernetica.html`
- **Título en Navegador:** Examen Cibernética 1
- **Encabezado Principal (`<h1>`):** Usa una computadora
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-05 16:17` | **Peso:** `288.0 KB`
- **Objetivo Pedagógico:** Sistema integral de evaluación y exámenes en línea para la asignatura de Cibernética 1.
- **Funcionalidades e Interactividad:** Puerta de acceso de seguridad (gate screen), temporizador regresivo estricto con alertas visuales, navegación por cuadrícula de preguntas con marcado de dudas (flag), clasificación taxonómica de reactivos según Bloom (Recordar, Comprender, Aplicar, Analizar, Evaluar, Crear), calificación automática, revisión detallada de errores y estadísticas de desempeño.
- **Persistencia de Estado:** Almacena progreso de examen activo y resultados en localStorage.
- **Seguridad / Control de Acceso:** Protegido por pantalla de acceso (gate), bloquea copia y selección de texto (user-select:none) para evitar trampas, meta noindex.
- **Funciones Clave en Código:** `procCheck()`, `cbRender()`, `ttCheck()`, `renderFin()`, `renderAdmin()`, `draw()`, `init()`, `updateProgress()`
- **Estructura de Secciones (`<h2>`):** Reglas del examen, ${sec.t}, Preguntas que estuvieron mal (${bad.length} de ${ex.filter(q => !q.bonus).length}), Configuración · ${EXAMS[p].titulo}, ${EXAMS[p].titulo}
- **Diagnóstico de Auditoría / Notas de Control:** Sistema de exámenes completamente desacoplado del header público para garantizar condiciones de examen controladas.

### Módulo: ESTADÍSTICA (11 Páginas)

#### `Estadistica/distribucion_muestral.html`
- **Título en Navegador:** Estadística - Distribución de frecuencias con datos agrupados
- **Encabezado Principal (`<h1>`):** Distribución de frecuencias con datos agrupados
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-13 15:31` | **Peso:** `125.2 KB`
- **Objetivo Pedagógico:** Laboratorio didáctico para el tratamiento de datos agrupados en intervalos de clase, distribuciones muestrales y teorema del límite central.
- **Funcionalidades e Interactividad:** Constructor dinámico de tablas de frecuencias con cálculo automático de marcas de clase (Xi), frecuencias absolutas (fi), relativas, acumuladas y porcentuales; graficador de histograma y polígono de frecuencias con Chart.js; sincronización y enlace reactivo de datos con aula-datos.js.
- **Persistencia de Estado:** Integración completa con aula-datos.js: guarda tablas y valores ingresados en localStorage.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderReal()`, `drawChart()`, `update()`, `renderViz()`, `initPops()`, `drawViz()`, `renderMeasures()`, `renderTable()`
- **Estructura de Secciones (`<h2>`):** Tus datos, Tamaño del intervalo (instructivo), Tabla de distribución de frecuencias, Intervalos animados con tus datos, Media, mediana y moda
- **Diagnóstico de Auditoría / Notas de Control:** Permite reiniciar datos con un solo clic mediante el chip de AulaDatos.

#### `Estadistica/medidas_dispersion.html`
- **Título en Navegador:** Estadística - Medidas de Dispersión
- **Encabezado Principal (`<h1>`):** Medidas de Dispersión
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-04 14:55` | **Peso:** `120.7 KB`
- **Objetivo Pedagógico:** Cálculo y comprensión conceptual de las medidas de dispersión: rango, desviación media, varianza poblacional/muestral, desviación estándar y coeficiente de variación.
- **Funcionalidades e Interactividad:** Ingreso interactivo de conjuntos de datos con cálculo dinámico e instantáneo de todos los estadísticos de dispersión, desglose visual de desviaciones individuales respecto a la media, gráfica comparativa de dispersión con Chart.js, persistencia reactiva.
- **Persistencia de Estado:** Integración completa con aula-datos.js (guarda tablas y listas en localStorage).
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderReal()`, `drawChart()`, `renderForm()`, `update()`, `initPops()`, `genFi()`, `renderTiles()`, `renderDetail()`
- **Estructura de Secciones (`<h2>`):** Límites y número de clases, Tamaño del intervalo (instructivo), Tabla de cálculo y resultados, Gráfica
- **Diagnóstico de Auditoría / Notas de Control:** Explica la diferencia matemática entre el divisor N y n-1 (corrección de Bessel).

#### `Estadistica/amplitudes.html`
- **Título en Navegador:** Estadística - Amplitudes de Clase
- **Encabezado Principal (`<h1>`):** Amplitudes de clase
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:05` | **Peso:** `161.2 KB`
- **Objetivo Pedagógico:** Determinación y cálculo de amplitudes de clase, número de intervalos (regla de Sturges k = 1 + 3.322 log n) y límites reales para tablas de frecuencias.
- **Funcionalidades e Interactividad:** Calculadora automatizada de rango (R), intervalos (k) y amplitud (c), generador interactivo de intervalos abiertos/cerrados, tabla dinámica con verificación de cobertura de datos mínimos y máximos, integración con persistencia local.
- **Persistencia de Estado:** Integración con aula-datos.js.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderReal()`, `update()`, `initPops()`, `genW()`, `renderManIndex()`, `renderWStatus()`, `renderAmpTbl()`, `drawViz()`
- **Estructura de Secciones (`<h2>`):** Límites y número de clases, Tabla de frecuencias, Amplitud: fórmula y cómo calcularla, Media, mediana y moda con la amplitud, Manual
- **Diagnóstico de Auditoría / Notas de Control:** Guarda automáticamente cualquier modificación que el estudiante haga en los datos de prueba.

#### `Estadistica/cuartiles_percentiles.html`
- **Título en Navegador:** Matemáticas - Cuartiles y percentiles
- **Encabezado Principal (`<h1>`):** Cuartiles, percentiles y regla empírica
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:05` | **Peso:** `179.4 KB`
- **Objetivo Pedagógico:** Cálculo, interpretación y representación de medidas de posición no central: cuartiles (Q1, Q2, Q3), deciles y percentiles para datos agrupados y no agrupados.
- **Funcionalidades e Interactividad:** Algoritmo de cálculo por interpolación lineal para datos en intervalos, generador interactivo de diagrama de caja (boxplot) con identificación de valores atípicos (outliers), tabla de frecuencias vinculada con persistencia de estado.
- **Persistencia de Estado:** Integración con aula-datos.js.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderForm()`, `renderAllData()`, `renderST()`, `renderC8()`, `renderS6()`, `renderS4()`, `plot()`, `renderS2()`
- **Estructura de Secciones (`<h2>`):** ${title}
- **Diagnóstico de Auditoría / Notas de Control:** Muestra la fórmula aplicada paso a paso con los valores sustituidos en tiempo real.

#### `Estadistica/correlacion_lineal.html`
- **Título en Navegador:** Estadística - Correlación lineal
- **Encabezado Principal (`<h1>`):** Correlación lineal
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-13 15:31` | **Peso:** `133.2 KB`
- **Objetivo Pedagógico:** Análisis bivariado: diagrama de dispersión, coeficiente de correlación lineal de Pearson (r), covarianza y recta de regresión por mínimos cuadrados (y = mx + b).
- **Funcionalidades e Interactividad:** Editor dinámico de pares de datos (X, Y), cálculo simultáneo de sumatorias, visualización interactiva del diagrama de dispersión con la recta ajustada en canvas, estimador de predicción de Y dado X.
- **Persistencia de Estado:** Integración con aula-datos.js.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderForm()`, `update()`, `renderDataFoot()`, `initPops()`, `renderS6()`, `initRectaInteractiva()`, `renderSums()`, `renderPred()`
- **Estructura de Secciones (`<h2>`):** Tus datos: pares (x, y), Covarianza, Coeficiente de correlación de Pearson ($r$), Pendiente ($m$), Ordenada al origen ($b$)
- **Diagnóstico de Auditoría / Notas de Control:** Permite importar y restablecer conjuntos de datos bivariados estándar.

#### `Estadistica/probabilidad.html`
- **Título en Navegador:** Estadística - Probabilidad
- **Encabezado Principal (`<h1>`):** Probabilidad
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:05` | **Peso:** `248.8 KB`
- **Objetivo Pedagógico:** Estudio interactivo de la probabilidad clásica, frecuencial y subjetiva, diagramas de árbol, reglas de adición y multiplicación, y probabilidad condicional.
- **Funcionalidades e Interactividad:** Simulador de lanzamientos aleatorios masivos (dados, monedas, urnas) para ilustrar la ley de los grandes números mediante Chart.js, constructor dinámico de diagramas de Venn para eventos mutuamente excluyentes y no excluyentes, calculadora de probabilidad condicional con teorema de Bayes.
- **Persistencia de Estado:** Integración con aula-datos.js.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `unSim()`, `monSim()`, `switchesInit()`, `revealInit()`, `navInit()`, `renderAll()`, `reset()`, `draw()`
- **Estructura de Secciones (`<h2>`):** Experimento, espacio muestral Ω y vectores, Eventos y probabilidad clásica, Enfoques de la probabilidad, Tablas de contingencia y reglas básicas, Diagrama de árbol
- **Diagnóstico de Auditoría / Notas de Control:** Simulación Monte Carlo en vivo con miles de iteraciones sin congelar la interfaz.

#### `Estadistica/funcion_distribucion_probabilidad.html`
- **Título en Navegador:** Estadística - Función de distribución de probabilidad
- **Encabezado Principal (`<h1>`):** Función de distribución de probabilidad
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:05` | **Peso:** `249.4 KB`
- **Objetivo Pedagógico:** Variables aleatorias discretas, funciones de probabilidad P(X=x), función de distribución acumulada F(x), esperanza matemática E(X) y varianza.
- **Funcionalidades e Interactividad:** Constructor interactivo de distribuciones de probabilidad discretas con validación de axiomas (suma de P(x) = 1), cálculo automático de valor esperado y varianza, graficador de función escalonada y bastones con Chart.js, persistencia de variables.
- **Persistencia de Estado:** Integración con aula-datos.js.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `lgReset()`, `navInit()`, `eventsInit()`, `pqCalc()`, `quizOf()`, `renderAll()`
- **Estructura de Secciones (`<h2>`):** Problema guiado: del enunciado a la FDP, Recordando: función, dominio, codominio y rango, Intervalos abiertos y cerrados: círculo vacío ○ y relleno ●, Variable aleatoria: una regla que convierte resultados en números, ¿Cuándo una tabla es una FDP? Condiciones y la constante k
- **Diagnóstico de Auditoría / Notas de Control:** Alerta visual en caso de que la suma de probabilidades no sea exactamente 1.

#### `Estadistica/distribucion_binomial.html`
- **Título en Navegador:** Estadística - Distribución binomial
- **Encabezado Principal (`<h1>`):** Distribución binomial
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:05` | **Peso:** `289.8 KB`
- **Objetivo Pedagógico:** Modelo binomial de probabilidad B(n, p): experimentos de Bernoulli, combinaciones, probabilidades puntuales y acumuladas.
- **Funcionalidades e Interactividad:** Calculadora binomial interactiva con control de n (ensayos) y p (éxito), visualización del histograma binomial en tiempo real con Chart.js, cálculo de mu = np y sigma = sqrt(npq), resolución paso a paso de problemas comunes ('al menos k', 'a lo sumo k').
- **Persistencia de Estado:** Integración con aula-datos.js.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `navInit()`, `sd2Calc()`, `niceStep()`, `phSimR()`, `eventsInit()`, `smReset()`, `sbInit()`, `renderAll()`
- **Estructura de Secciones (`<h2>`):** Principios de conteo: multiplicar y sumar, Factorial: ordenar n elementos, Permutaciones: el orden importa, Combinaciones: el orden NO importa, ¿Permutación o combinación? Tú decides
- **Diagnóstico de Auditoría / Notas de Control:** Una de las herramientas más potentes y solicitadas por alumnos de Estadística II (289.8 KB).

#### `Estadistica/distribucion_normal.html`
- **Título en Navegador:** Estadística - Distribución normal
- **Encabezado Principal (`<h1>`):** Distribución normal
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:05` | **Peso:** `181.3 KB`
- **Objetivo Pedagógico:** Distribución normal estándar N(0, 1) y general N(mu, sigma): campana de Gauss, estandarización Z = (X-mu)/sigma, cálculo de áreas y aplicaciones.
- **Funcionalidades e Interactividad:** Simulador interactivo de la campana de Gauss donde el alumno sombrea regiones (cola izquierda, cola derecha, entre dos valores), cálculo de probabilidad exacta con algoritmo numérico, regla empírica 68-95-99.7 interactiva, generador de problemas inversos (dada el área encontrar Z o X).
- **Persistencia de Estado:** Integración con aula-datos.js.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `navInit()`, `eventsInit()`, `niceStep()`, `renderAll()`, `solve()`
- **Estructura de Secciones (`<h2>`):** La campana nace de la binomial, Del histograma a la curva de densidad, Anatomía de la campana: μ, σ y áreas, La regla empírica: 68 – 95 – 99.7, Normal estándar y la tabla Z
- **Diagnóstico de Auditoría / Notas de Control:** Evita el uso de tablas impresas de Z al proporcionar el valor y la gráfica en tiempo real.

#### `Estadistica/proyectos_finales_eyp.html`
- **Título en Navegador:** Proyectos finales EyP
- **Encabezado Principal (`<h1>`):** Proyecto final de Estadística y Probabilidad
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-10-27 15:04` | **Peso:** `78.1 KB`
- **Objetivo Pedagógico:** Plataforma de presentación, rúbricas, especificaciones y lineamientos para los proyectos finales de investigación de Estadística y Probabilidad I y II.
- **Funcionalidades e Interactividad:** Guía estructurada del protocolo de investigación escolar (planteamiento del problema, diseño de encuesta, muestreo, análisis descriptivo/inferencial, conclusiones), vistas diferenciadas por semestre (EyP I vs EyP II), formularios de consulta y descarga de formatos.
- **Persistencia de Estado:** Estado de pestañas en sesión.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** Scripts estándar
- **Estructura de Secciones (`<h2>`):** Estadística y Probabilidad I, Estadística y Probabilidad II, Acceso, ¿En qué consiste?, Datos obligatorios de la portada
- **Diagnóstico de Auditoría / Notas de Control:** Diseño claro y ordenado para consulta estudiantil durante el cierre de semestre.

#### `Estadistica/examenes_estadistica.html`
- **Título en Navegador:** Examen de Estadística
- **Encabezado Principal (`<h1>`):** Usa una computadora
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-05 16:17` | **Peso:** `199.9 KB`
- **Objetivo Pedagógico:** Sistema integral de evaluación y exámenes cronometrados para la asignatura de Estadística y Probabilidad.
- **Funcionalidades e Interactividad:** Puerta de acceso con validación de matrícula y grupo, temporizador configurable con opción oculta, cuadrícula de seguimiento de preguntas, preguntas de opción múltiple y respuesta numérica calculada con tolerancias de redondeo, retroalimentación detallada y reporte de calificación.
- **Persistencia de Estado:** Almacena progreso y examen activo en localStorage.
- **Seguridad / Control de Acceso:** Protegido por pantalla de acceso (gate), bloquea copia y selección de texto (user-select:none), meta noindex.
- **Funciones Clave en Código:** `procCheck()`, `renderFin()`, `renderAdmin()`, `init()`, `updateProgress()`, `renderTabs()`, `renderMalas()`
- **Estructura de Secciones (`<h2>`):** Reglas del examen, ${sec.t}, Preguntas que estuvieron mal (${bad.length} de ${ex.length}), Configuración · ${EXAMS[p].titulo}, ${EXAMS[p].titulo}
- **Diagnóstico de Auditoría / Notas de Control:** Alineado con el sistema de cibernética para estandarizar evaluaciones en laboratorio.

### Módulo: EXTRAS (10 Páginas)

#### `Extras/videos_ia.html`
- **Título en Navegador:** Creación de videos con IA: tipos de prompt y estudio · Aula Digital CCH
- **Encabezado Principal (`<h1>`):** Creación de videos con IA: tipos de prompt y estudio
- **Versión:** `v1.1.0` | **Última Modificación:** `2027-01-01` | **Peso:** `52.1 KB` + `js/videos-ia.js` `101.4 KB`
- **Objetivo Pedagógico:** Enseñar a crear videos educativos con IA: cómo se arma un video por escenas, qué tipos de prompt hay, qué funciona y qué falla, qué herramientas existen y cómo diseñar un video que enseñe en bachillerato.
- **Funcionalidades e Interactividad:** Siete secciones en nav-pills: (1) la idea, con el flujo guion → escenas → prompts → tomas → edición; (2) 12 tipos de prompt con estructura y ejemplo para copiar, y anatomía interactiva de un prompt; (3) editor de video (v1.1.0): barra con ejemplos, formato 9:16 o 16:9 y herramienta; panel de herramientas (proyecto, narrativa, estilo, audio, medios, exportar); visor en lienzo que reproduce un guion animado o tus clips con transiciones, movimientos de cámara, textos y subtítulos; propiedades del clip (duración, plano, cámara, transición, acción, narración con contador, texto con límite por formato, posición, sonido, recorte de inicio y fin, encuadre, silenciar); línea de tiempo con pistas de video, texto, guion, voz, sonido, música y clips de la herramienta, cursor, zoom, dividir, duplicar y estirar escenas arrastrando; con funciones del navegador: cargar videos, imágenes y audio (guardados en IndexedDB), grabar la voz con el micrófono desde el cursor y exportar el video con MediaRecorder (MP4 o WebM según el navegador, en tiempo real, 720p o 1080p). Antes era un formulario: datos del video, 6 diseños narrativos, estilo, formato (vertical 9:16 para celular por defecto, u horizontal 16:9), paleta editable, personaje, voz, texto en pantalla y escenas editables (tiempo, plano, cámara, acción, narración, texto); arma los prompts para 8 herramientas (Veo 3.1 con marcas de tiempo, Sora 2, Runway, Kling, NotebookLM, avatar, Manim y prompt maestro para chatbot), parte las escenas en clips según la duración máxima de cada herramienta, línea de tiempo con vista previa, medidor de avance, avisos antes de generar, texto para grabar la voz, subtítulos .srt y descarga de todo en .md con su versión; 10 ejemplos de CCH-Programas; (4) tabla de qué falla y qué hacer; (5) herramientas al 1 de enero de 2027; (6) principios de Mayer y Guo aplicados, y sugerencias para los videos de CCH-Programas; (7) referencias.
- **Cómo agregar ejemplos:** en `js/videos-ia.js`, copiar un objeto de `EJEMPLOS` y cambiar sus campos; para otra herramienta, agregarla en `HERRAMIENTAS` (con `max` y `ops` si hace clips).
- **Carga:** recortes `libs/bootstrap-5.3.3-aula/` y `libs/bootstrap-icons-1.11.3-aula/` (todas sus clases e íconos ya estaban), sin librerías extra ni Google Fonts; animaciones solo con CSS en la sección abierta, respeta «reducir movimiento». Scripts con `defer` y `js/sw-registro.js`. El editor (`js/videos-ia.js`) se descarga solo al abrir la sección 3. Comprimido: página 15 KB y editor 31 KB.
- **Persistencia de Estado:** guion en localStorage `aula-video-estudio`; videos, imágenes y audios en IndexedDB `aula-video-medios`, solo en ese navegador.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `planClips()`, `promptClip()`, `promptNotebook()`, `promptManim()`, `promptMaestro()`, `srt()`, `revisar()`, `medidor()`
- **Estructura de Secciones (`<h2>`):** Cómo se hace un video con IA, Tipos de prompt para video, Estudio, Qué funciona y qué falla, Herramientas, Videos que enseñan, Referencias
- **Revisión de contenido:** avisa cuando una escena se amontona (texto en pantalla de más de 36 caracteres en 9:16 o 60 en 16:9, más de cinco elementos en una toma, menos de 3 s con texto o voz, narración que no cabe a 2.5 palabras por segundo, paleta de más de cinco colores). Los 10 ejemplos pasan la revisión y sus cálculos están comprobados.
- **Límites del navegador:** la exportación dura lo mismo que el video y necesita la pestaña al frente; el recorte es por escena (no hay efectos de color ni varias capas de video a la vez).
- **Diagnóstico de Auditoría / Notas de Control:** Fondo blanco y footer «Autor: Pedro Nequiz · 2026». Datos de herramientas consultados el 1 de enero de 2027; revisar las referencias porque los modelos y planes cambian seguido. Las funciones de armado no tocan el DOM y se pueden probar con Node.


#### `Extras/prompts_3d.html`
- **Título en Navegador:** Taller de prompts 3D
- **Encabezado Principal (`<h1>`):** Taller de prompts 3D: del cuadro al hiperrealismo
- **Versión:** `v1.3.0` | **Última Modificación:** `2027-01-01` | **Peso:** `170.3 KB` (60 KB comprimido) + `js/3d/estudio-prompts.js` `45.4 KB` y `js/3d/docencia-3d.js` `13.6 KB`, los dos solo con Three.js
- **Objetivo Pedagógico:** Aprender a pedir objetos 3D a una IA, de un dibujo plano a un objeto realista, y entender cuánto pesa cada mejora.
- **Funcionalidades e Interactividad:** 38 ejemplos con vista previa, checklist que arma el prompt, medidor de peso, 12 sonidos, 28 librerías con su licencia, 18 tipos de diseño 3D, 16 páginas open source para analizar y glosario de 60 términos.
  - **Efectos realistas (v1.3.0):** grupo nuevo del checklist con 13 capas: humo o vapor, fuego, gotas de condensación, desgaste de uso, tela o terciopelo (sheen), metal cepillado (anisotropía), mate de verdad (diffuseRoughness), arcoíris en el vidrio (dispersion), piso que refleja, luz de una foto real (HDRI de Poly Haven, 1.5 MB en el medidor), rayos de luz, acabado de foto y aire caliente que ondula. Con vista previa: humo (shader con dos capas de ruido hecho por código, sin archivos; sale de la taza o de la chimenea), tela, metal cepillado, mate y arcoíris en el vidrio. En «Por etapas» van en su propio mensaje.
  - **Plantillas (v1.2.0):** 13 escenas armadas (café recién hecho, foto de producto, maqueta para la clase, diorama isométrico, juguete de plastilina, vitrina de vidrio y metal, simulación con física, escena espacial, presentar tu página, ligera para celular, plano de alambre, historia con scroll y mundo de bloques). «Usar» carga objeto, capas (con sus requisitos), estilo 3D, sonidos y forma de entrega en el constructor. «Mis plantillas» guarda lo que armaste, y se exporta e importa en JSON. «Escena base» descarga un HTML con Three.js 0.188 listo para cambiar la pieza.
  - **Modo estudio (v1.2.0):** botón «Modo estudio» o `#estudio` en la dirección. Capas a la izquierda, vista al centro y prompt a la derecha; «Capas» y «Prompt» muestran u ocultan cada panel. En celular, vista arriba y una pestaña abajo. Esc o Atrás lo cierran. Mueve los mismos elementos del constructor (no los copia), así que todo sigue sincronizado.
  - **Ejemplos docencia (v1.2.0):** 17 elementos sencillos de CCH-Programas en pestañas por asignatura (Estadística I y II, Cibernética I y II, Matemáticas), ordenados de básico a avanzado. Cada uno trae su aprendizaje del Programa 2024, su diseño, lo que se puede tocar, ideas para la clase y su prompt en tres niveles que siguen la escalera del constructor. «Ver en 3D» lo abre en el modo estudio; es cuando se descarga Three.js. Usa los colores de CCH-Programas (f azul `#1565C0`, resultados rojo `#e03131`, a, b y c azul, verde y ocre, fila verde y columna morada en Karnaugh).
- **Persistencia de Estado:** localStorage `aula-prompt-3d` (constructor), `aula-prompt-3d-plantillas` (Mis plantillas, hasta 40) y `aula-prompt-3d-estudio` (paneles del modo estudio en computadora).
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Diagnóstico de Auditoría / Notas de Control:** Three.js se descarga solo al pasar a 3D, al llegar a la galería o al abrir un ejemplo en 3D; las plantillas muestran su miniatura 3D solo si la librería ya se descargó. Los objetos están en `OBJ`, los de docencia en `DOCE`. Pie «Autor: Pedro Nequiz · 2026».

#### `Extras/guia_conamat.html`
- **Título en Navegador:** Guía CONAMAT UNAM
- **Encabezado Principal (`<h1>`):** Mi avance
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-04 14:53` | **Peso:** `736.9 KB`
- **Objetivo Pedagógico:** Guía de estudio interactiva basada en el temario CONAMAT para el examen de ingreso a licenciatura de la UNAM.
- **Funcionalidades e Interactividad:** Macro-guía (736.9 KB) con temario completo organizado por materias (Aritmética, Álgebra, Geometría, Trigonometría, Geometría Analítica, Cálculo Diferencial e Integral), simulador interactivo de reactivos tipo examen con temporizador, registro de avance porcentual por materia, gráficas de rendimiento con Chart.js.
- **Persistencia de Estado:** Guarda porcentaje de avance, banco de respuestas y estadísticas en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `draw()`, `simulatorView()`, `unitQuizCard()`, `bindUnitQuiz()`, `simple()`, `bindSimulator()`, `startQuiz()`
- **Estructura de Secciones (`<h2>`):** Buscar en la guía, Materias, Mi avance, Cómo usar esta guía, ${s.n}
- **Diagnóstico de Auditoría / Notas de Control:** Contiene CSS embebido masivo (Bootstrap inlined). Se detectó etiqueta <title> colocada dentro de <body>.

#### `Extras/libre_office.html`
- **Título en Navegador:** Curso LibreOffice para docentes
- **Encabezado Principal (`<h1>`):** Uso de LibreOffice para la elaboración de materiales didácticos y recursos educativos digitales
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-03 15:35` | **Peso:** `113.1 KB`
- **Objetivo Pedagógico:** Curso-taller en línea para el profesorado del CCH sobre el uso pedagógico de la suite LibreOffice (Writer, Calc, Impress, Math) para la creación de materiales educativos digitales.
- **Funcionalidades e Interactividad:** Ruta formativa de 5 sesiones de trabajo, glosario interactivo de conceptos clave, tabla de atajos de teclado con buscador, cuestionarios de autoevaluación por sesión con retroalimentación, guías de práctica descargables.
- **Persistencia de Estado:** Avance de lecciones y respuestas guardadas en localStorage.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `draw()`, `quiz()`, `renderDoc()`, `renderConcepts()`, `renderShortcuts()`, `renderGuide()`, `renderSession()`, `renderEx()`
- **Estructura de Secciones (`<h2>`):** Datos generales, Ruta de las cinco sesiones, Conceptos clave, Atajos de teclado, Laboratorio: seguimiento académico
- **Diagnóstico de Auditoría / Notas de Control:** Paleta visual verde institucional de LibreOffice / Calc con diseño modular.

#### `Extras/tacur_ia-pia.html`
- **Título en Navegador:** IA, para el PIA · Taller de recursos interactivos
- **Encabezado Principal (`<h1>`):** Convierte una actividad tuya en un recurso interactivo
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-13 18:09` | **Peso:** `31.9 KB`
- **Objetivo Pedagógico:** Taller docente 'IA, para el PIA' enfocado en convertir actividades docentes convencionales en recursos interactivos utilizando inteligencia artificial y prompts pedagógicos.
- **Funcionalidades e Interactividad:** Ruta interactiva de 4 etapas: formatos y operaciones intelectuales, taxonomía de métodos de prompt (cadena de pensamiento, pocos ejemplos, rol, desglose de tareas), taller guiado paso a paso con área de pruebas para generar recursos.
- **Persistencia de Estado:** Estado de interacción en memoria.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `acDraw()`, `acInit()`
- **Estructura de Secciones (`<h2>`):** Ruta del curso, Formatos y operaciones intelectuales, Métodos de prompt, adaptados a la docencia, Taller paso a paso, Ejercicios
- **Diagnóstico de Auditoría / Notas de Control:** Se detectó script externo inyectado de un bloqueador de anuncios (AdGuard) en la cabecera que debe removerse en la próxima iteración.

#### `Extras/estilos_pagina_web.html`
- **Título en Navegador:** Estilos de página web — Galería visual y prompts
- **Encabezado Principal (`<h1>`):** Estilos de página web, vistos — no solo descritos.
- **Versión:** `v1.2.1` | **Última Modificación:** `2027-01-01` | **Peso:** `131.2 KB` + `js/estilos-web.js` `68.1 KB`
- **Iconos (v1.2.0):** apagados por defecto. El interruptor «Iconos» del encabezado los enciende (se recuerda en localStorage `aula-estilos-iconos`). Apagado: la página no muestra iconos (salvo Cerrar del cuadro del prompt), se ocultan «6. Iconos» y «Familias de iconos», no se pide nada a Iconify y todos los prompts piden una página sin iconos. Encendido: cada uno de los 24 estilos suma al prompt su combinación de iconos (familia que imita, trazo, tamaño, color y reglas de accesibilidad, dibujados como SVG en línea); cada plantilla del armador sugiere una familia ligera y los iconos de sus tarjetas, y hay 7 combinaciones listas (plantilla + estilo + familia + letras).
- **Armador (v1.1.0):** construye una página real con 12 plantillas, 29 elementos, 14 animaciones, 11 familias de iconos y 25 librerías para el prompt. Se guarda en localStorage `aula-estilos-armador`.
- **Objetivo Pedagógico:** Galería visual interactiva con 24 estilos de diseño web y sus respectivos prompts para generación asistida por IA.
- **Funcionalidades e Interactividad:** Previsualizador interactivo de estilos con posibilidad de inyectar prompt propio, tabla comparativa de ventajas y casos de uso, generador de prompts optimizados para Google Gemini / Claude para auditoría y validación de interfaces.
- **Persistencia de Estado:** Sin persistencia local.
- **Seguridad / Control de Acceso:** Acceso libre.
- **Funciones Clave en Código:** `renderIcons()`, `renderLab()`
- **Estructura de Secciones (`<h2>`):** Previsualiza tu página con tu propio prompt, Comparativa rápida: ¿cuál elijo?, Cómo está construido cada prompt, Prompt para Gemini: revisión y validación
- **Diagnóstico de Auditoría / Notas de Control:** CSS puro sin frameworks externos; utiliza únicamente Google Fonts (Space Grotesk, Fraunces, Poppins).

#### `Extras/prompts_lab.html`
- **Título en Navegador:** Prompt Lab · Diseño web interactivo
- **Encabezado Principal (`<h1>`):** Prompt Lab
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-03 15:35` | **Peso:** `73.8 KB`
- **Objetivo Pedagógico:** Herramienta 'Prompt Lab' para análisis, optimización y prueba de prompts orientados a la creación de páginas web y aplicaciones didácticas interactivas.
- **Funcionalidades e Interactividad:** Analizador sintáctico y semántico de prompts que detecta componentes faltantes (rol, contexto, restricciones, diseño, interactividad), generador de recomendaciones de mejora, repositorio de manuales de buenas prácticas, historial y memoria de prompts analizados.
- **Persistencia de Estado:** Historial y progreso guardados en localStorage.
- **Seguridad / Control de Acceso:** Carga scripts de autenticación.
- **Funciones Clave en Código:** `renderManuals()`, `renderResult()`, `renderProgress()`, `renderMemory()`, `init()`, `renderModal()`, `renderAll()`
- **Estructura de Secciones (`<h2>`):** Analiza tu prompt, Tu progreso, Manuales, Memoria
- **Diagnóstico de Auditoría / Notas de Control:** Paleta UNAM (azul #00205B y oro #E8A900). No contiene <div id='app-header'></div> en el DOM.

#### `Extras/prompts_word.html`
- **Título en Navegador:** Prompts para documentos Word · Aula Digital
- **Encabezado Principal (`<h1>`):** Prompts para documentos Word
- **Versión:** `v1.1.0` | **Última Modificación:** `2027-01-01` | **Peso:** `111.9 KB`
- **Objetivo Pedagógico:** Enseñar a pedir a una IA documentos de Word con estructura real (estilos, índice, campos, tablas y ecuaciones nativas).
- **Funcionalidades e Interactividad:** Constructor de prompt con checklist de 52 elementos, 17 plantillas que se copian o se cargan en el constructor, hoja interactiva, bibliotecas con código de ejemplo, lista de revisión, mensajes de corrección y diccionario con buscador.
- **Animaciones (v1.1.0):** cinco animaciones con botones de anterior, reproducir/pausa y siguiente: «Se ven igual» (formato a mano contra Título 1: panel de navegación, índice y cambio de estilo), «Así se arma tu prompt» (los 8 bloques del prompt y de dónde sale cada uno), «Ver cómo se arma la hoja» en Anatomía (las 11 partes una por una, con su explicación a la derecha), «Cómo pedirlo bien» (el ejemplo preciso entra al verse y se marcan sus palabras clave) y «Ctrl + E y F9» en Revisar (índice escrito a mano contra campo TOC). En el constructor, las líneas que agrega cada cambio se resaltan en amarillo. Solo CSS y código propio, sin librerías: arrancan al verse, se pausan fuera de pantalla y con «reducir movimiento» no se mueven solas.
- **Persistencia de Estado:** El prompt en curso se guarda en localStorage (`aula-prompt-word`).
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `prompt()`, `extra()`, `calcula()`, `pinta()`, `cfg()`, `cards()`, `detalle()`, `dic()`
- **Estructura de Secciones (`<h2>`):** La idea, Constructor, Plantillas, Anatomía, Cómo pedirlo, Bibliotecas, Revisa y corrige, Qué IA usar, Diccionario, Fuentes
- **Diagnóstico de Auditoría / Notas de Control:** Para agregar elementos edita `GRUPOS`; para agregar plantillas, `PLANT`; para otra animación usa `Demo(raíz, pasos, opciones)` y para las palabras marcadas de «Cómo pedirlo bien», `CLAVE`. Las versiones de bibliotecas y la tabla de IA se consultaron el 2026-12-31 y conviene revisarlas.

#### `Extras/proyecto_siladin_estres.html`
- **Título en Navegador:** Proyectos SILADIN · CCH Oriente
- **Encabezado Principal (`<h1>`):** 
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-11-04 19:40` | **Peso:** `179.5 KB`
- **Objetivo Pedagógico:** Portal de investigación científica y laboratorio estadístico del proyecto SILADIN CCH Oriente: 'Relación entre estrés académico, funciones cognitivas y desempeño académico'.
- **Funcionalidades e Interactividad:** Presentación del protocolo institucional, integrantes del equipo de trabajo, marco teórico de neurocognición y estrés, laboratorio de datos interactivo con cálculo de correlaciones de Pearson/Spearman, análisis de variables agrupadas y bitácora de seguimiento.
- **Persistencia de Estado:** Bitácoras y estado guardados en localStorage.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `renderCorr()`, `renderPend()`, `renderLogs()`, `drawSteps()`, `renderGrouped()`, `renderCons()`, `initReveal()`, `renderTeam()`
- **Estructura de Secciones (`<h2>`):** El proyecto, Equipo de trabajo, Fundamento teórico, Laboratorio de datos, Cronograma y avance
- **Diagnóstico de Auditoría / Notas de Control:** Articula la docencia con la investigación experimental SILADIN.

#### `Extras/tipos_modelos_ia.html`
- **Título en Navegador:** Tipos de modelos de IA con ejemplos · Aula Digital CCH
- **Encabezado Principal (`<h1>`):** Tipos de modelos de IA con ejemplos
- **Versión:** `v1.0.0` | **Última Modificación:** `2026-12-31` | **Peso:** `73.3 KB`
- **Objetivo Pedagógico:** Explicar los tipos de modelos de IA (rápidos, equilibrados y de razonamiento a fondo) de Claude, Gemini y Copilot, desde lenguaje popular hasta lo técnico, con analogías.
- **Funcionalidades e Interactividad:** Cinco secciones en nav-pills de Bootstrap: (1) siete analogías animadas en 2D (tokens como Lego, contexto como mochila, temperatura como dial con softmax real, tamaño como biblioteca, alucinaciones, herramientas, velocidad y costo); (2) laboratorio con niño, adolescente y adulto: menú de instrucciones de ejemplo (hoja de Excel, operación matemática, palabra en fichas tipo Scrabble), checklist de ocho casillas que va sumando elementos y animación de «recibir la instrucción» (pulso con ondas; dura más mientras más razona); (3) tablas de modelos por empresa; (4) grafo interactivo del recorrido de una instrucción y dos gráficas (dato real de Anthropic e ilustrativa de esfuerzo); (5) referencias.
- **Cómo agregar ejemplos:** en el script, copiar un objeto de la lista `EJEMPLOS` y cambiar `id`, `titulo`, `instruccion`, `herramientas`, `pensar`, `resultado` y `nota`. El menú y la animación se arman solos.
- **Carga:** usa los recortes `libs/bootstrap-5.3.3-aula/` y `libs/bootstrap-icons-1.11.3-aula/` (todas sus clases e íconos ya estaban en ellos), sin librerías extra ni Google Fonts; animaciones solo con CSS y SVG, que corren únicamente en la sección abierta. Respeta «reducir movimiento» del sistema. Scripts con `defer` y `js/sw-registro.js`.
- **Persistencia de Estado:** Ninguna.
- **Seguridad / Control de Acceso:** Integrado con aula-header.js.
- **Funciones Clave en Código:** `pintaTemp()`, `construir()`, `pintar()`, `darInstruccion()`, `pintaEsf()`
- **Estructura de Secciones (`<h2>`):** Siete analogías, Pensar rápido o pensar despacio, Los modelos hoy, Técnico, Referencias
- **Diagnóstico de Auditoría / Notas de Control:** Fondo blanco y footer «Autor: Pedro Nequiz · 2026». Datos de modelos consultados en diciembre de 2026; revisar las referencias porque los nombres cambian seguido.

---

## 5. Cuadernillos de Ejercicios y Formularios en PDF

Ubicados en la carpeta `Cuadernillos/PDF/`, estos documentos impresos/digitales sirven como material de apoyo oficial vinculado a los cuadernillos interactivos:

| Archivo PDF | Tamaño | Páginas Asociadas | Descripción del Contenido |
|---|---|---|---|
| `est1_datos_ordenados.pdf` | 131.9 KB | `cuadernillo_estadistica1.html` | Tablas de datos numéricos ordenados para prácticas de aula y cálculo manual. |
| `est1_ejercicios.pdf` | 1.18 MB | `cuadernillo_estadistica1.html` | Problemario exhaustivo de ejercicios prácticos de Estadística y Probabilidad I. |
| `est1_formulario.pdf` | 599.9 KB | `cuadernillo_estadistica1.html` | Formulario oficial condensado de Estadística y Probabilidad I. |
| `est2_ejercicios.pdf` | 1.25 MB | `cuadernillo_estadistica2.html` | Problemario oficial de ejercicios prácticos de Estadística y Probabilidad II. |
| `est2_formulario.pdf` | 539.5 KB | `cuadernillo_estadistica2.html` | Formulario y tablas de distribuciones (Z, t, binomial) de Estadística II. |

---

## 6. Integración con Google Apps Script

Las direcciones están en `js/apps-gs.js` y se editan en [`Apps_GS/administrador/`](Apps_GS/administrador/README.md). El código de cada proyecto se reúne en [`Apps_GS/`](Apps_GS/README.md); no se sube a Git porque el sitio es público.

El menú global en `js/aula-header.js` enlaza 6 soluciones web desarrolladas en **Google Apps Script** para procesos de gestión escolar y seguimiento académico:

1. **Catalogador de trayectoria CCH:** Herramienta de visualización del mapa curricular del alumno.
2. **PAE · Asistencia (formulario CCH):** Sistema de control de asistencias para el Programa de Apoyo al Egreso.
3. **Página de equipos (Forms):** Plataforma para registro de equipos de trabajo.
4. **Página de Constancias PIA:** Generador y validador de constancias para el Programa de Iniciación a la Actividad Académica.
5. **Página de prompts:** Banco institucional de prompts para docentes y alumnos.
6. **Base de proyectos SILADIN Jóvenes:** Repositorio y seguimiento de proyectos de investigación científica escolar.

---

## 7. Hallazgos de la Auditoría Técnica y Recomendaciones

Durante la inspección de los 43 archivos se identificaron hallazgos clave que deben considerarse al dar seguimiento o realizar actualizaciones:

### 7.1 Hallazgos Identificados
1. **Disparidad en la Cabecera Global (`js/aula-header.js`):**
   - 28 páginas tienen integrado el header global con `#app-header`, `js/auth-config.js` y `js/aula-header.js`.
   - Las 8 páginas de `Programas_2024/` utilizan su propia barra `.pbar` y no incluyen un botón directo para regresar al `index.html` general.
   - Los 2 `Cuadernillos/` utilizan una arquitectura de aplicación independiente con riel lateral (`.rail`), idónea para lectura inmersiva.
   - Las páginas de evaluación (`Cibernetica/examenes_cibernetica.html`, `Estadistica/examenes_estadistica.html`) omiten deliberadamente el header para mantener un entorno de examen seguro y cronometrado.

2. **Scripts de Terceros Inyectados por Bloqueadores:**
   - En `Extras/tacur_ia-pia.html` (líneas 5-6) se identificó un tag `<script src='//local.adguard.org?...'>` inyectado por un software de filtrado local durante una descarga. **Recomendación:** Eliminar estas dos líneas para mantener el código limpio e independiente de redes locales.

3. **Estructura HTML en `Extras/guia_conamat.html`:**
   - Se identificó que las etiquetas `<title>` y los `<link>` tipográficos se encuentran ubicados dentro del bloque `<body>`. Aunque los navegadores modernos lo renderizan correctamente, se aconseja reubicarlos dentro de `<head>` para optimizar el estándar W3C.

4. **Potencial de Expansión de `js/aula-datos.js`:**
   - Actualmente, `js/aula-datos.js` se explota al máximo en las páginas de **Estadística** (distribución muestral, medidas de dispersión, amplitudes, cuartiles, correlación, probabilidad, binomial, normal). Este mismo mecanismo puede extenderse fácilmente a las páginas de **Matemáticas** y **Cibernética** para que los alumnos no pierdan sus ejercicios al recargar la página.

---

## 8. Protocolo para Control de Versiones y Solicitud de Cambios

Para dar seguimiento ordenado a futuras modificaciones, se establece el siguiente estándar:

### 8.1 Nomenclatura de Versiones (SemVer)
- **MAJOR (`vX.0.0`):** Reestructuración integral del sitio, cambio de programas de estudio UNAM o rediseño completo de arquitectura.
- **MINOR (`v1.X.0`):** Inclusión de una nueva página didáctica, nuevo módulo temático, o integración de simuladores interactivos adicionales.
- **PATCH (`v1.0.X`):** Corrección de erratas en fórmulas, ajustes de CSS/responsive, corrección de tolerancias en calculadoras o actualización de enlaces.

### 8.2 Formato Recomendado para Solicitar Cambios
Al solicitar un cambio sobre cualquier archivo de este repositorio, especificar:
```markdown
Solicitud de Cambio:
- Archivo destino: [p. ej. correlacion_lineal.html]
- Sección / Elemento: [p. ej. Calculadora de regresión lineal]
- Descripción del cambio: [p. ej. Agregar cálculo del coeficiente de determinación R²]
- Impacto en persistencia: [¿Afecta aula-datos.js? Sí/No]
- Versión resultante: [p. ej. v1.1.0]
```

---

### 8.3 Registro Histórico de Versiones (Changelog)

- **v2.11.1 (01-Ene-2027):**
  - `js/aula-header.js`: el header compartido trae su fondo oscuro por defecto (`:where(.app-navbar)`, sin especificidad, así que la regla de cada página sigue mandando). Videos con IA, Tipos de modelos y el administrador de Apps GS no definían fondo, y el header se veía transparente: «Aula Digital» en blanco sobre fondo blanco y, ya fijo, el contenido se veía detrás al bajar.

- **v2.11.0 (01-Ene-2027):**
  - `index.html` v2.0.0: se quitó la sección «Extras: direcciones directas» (las 10 páginas siguen en la tarjeta Extras y en el menú Extras). El inicio se reordenó en Materias → Programas y cuadernillos → Extras → Apps GS, con subgrupos (Cibernética I, Estadística I y II, IA y prompts, Cursos TACUR…) y páginas en el orden del programa. Tarjetas a todo lo ancho con columnas. Chips en el mismo orden. Se agregó el pie «Autor: Pedro Nequiz · 2026» y `color-scheme: light`.
  - Sin cambios en `js/aula-header.js`, en las contraseñas ni en `sw.js` (las páginas .html ya se piden primero a la red). +1.2 KB comprimido, sin peticiones nuevas.

- **v2.10.1 (01-Ene-2027):**
  - `js/aula-header.js`: en escritorio, Videos con IA, Tipos de modelos y Proyectos finales dejaban un hueco de 56 px sobre sus pestañas pegajosas, porque el header se iba con el scroll. Ahora el header se queda fijo en esas páginas en todos los tamaños, como en las que tienen `.sec-nav`. Celular y las demás páginas sin cambios.

- **v2.10.0 (01-Ene-2027):**
  - `js/aula-header.js`: en celular el header de Aula Digital (con el menú hamburguesa) se oculta por completo al bajar y solo se ve al inicio de la página; las barras de sección suben al borde y se achican (texto de 0.86–0.9rem a 0.74rem; la barra pasa de ~47 px a ~30 px). Lo fijo arriba pasa de ~104 px a ~30 px. En Probabilidad, Binomial, Normal, FDP y Fracciones la barra de control (`.ctl`) también se achica y los grupos quedan en una sola fila con desplazamiento.
  - Corrección en celular: Circuitos, Protoboard, Videos con IA, Tipos de modelos y Proyectos finales tenían su barra pegajosa a 56 px del borde con el header ya fuera de la pantalla, así que dejaba un hueco por el que se veía el contenido. Ahora el header se queda fijo en celular al inicio y la barra va pegada debajo (o al borde cuando el header se oculta). Se ocultó la barra de desplazamiento horizontal de esas pestañas.
  - Headers propios compactos en celular (`hdr-min`): barra de programas y menú de los 8 Programas 2024 (98 px → 62 px), Cuadernillos I y II, Guía CONAMAT, Prompt Lab, Proyecto SILADIN (con `ResizeObserver` para `--barH`), Paquete de Cibernética II, exámenes de Estadística y Cibernética, y la barra de filtros del inicio.
  - `Extras/prompts_3d.html`: la vista previa pegajosa del celular usa `--aula-top` para quedar justo debajo de las pestañas.
  - Escritorio y tableta sin cambios.

- **v2.9.0 (01-Ene-2027):**
  - `Extras/prompts_3d.html` v1.3.0: grupo «Efectos realistas» en el constructor (13 capas, 5 con vista previa), plantilla «Café recién hecho» con vapor, y fuentes de la técnica de humo y de MeshPhysicalMaterial.
  - `js/3d/estudio-prompts.js`: vapor con ShaderMaterial y textura de ruido periódica generada una sola vez (128 × 256); sheen, anisotropía, diffuseRoughness y dispersion en los materiales.

- **v2.8.0 (01-Ene-2027):**
  - `Extras/prompts_3d.html` v1.2.0: plantillas (12 escenas, Mis plantillas con exportar e importar, y escena base en HTML), modo estudio a pantalla completa (`#estudio`) y sección «Ejemplos docencia» con 17 elementos de CCH-Programas en pestañas, de básico a avanzado, con su prompt por nivel. Se agregó el pie de autor y se renumeraron las secciones (ahora 13).
  - `js/3d/docencia-3d.js` v1.0.0: modelos de los ejemplos de docencia (dado, histograma, caja y bigotes, moneda, tablero de Galton, campana, byte de focos, compuerta AND, diagrama de flujo, Karnaugh, clase y objetos, arreglo, herencia, ventana Swing, fracciones, Pitágoras y círculo unitario).

- **v2.7.1 (01-Ene-2027):**
  - `Extras/estilos_pagina_web.html` v1.2.1: siempre tema claro con fondo blanco, aunque el celular o la computadora estén en modo oscuro (se quitaron los estilos de `prefers-color-scheme: dark` y `color-scheme` queda en `light`). La página no tiene botón de tema oscuro propio.

- **v2.7.0 (01-Ene-2027):**
  - `Extras/estilos_pagina_web.html` v1.2.0 y `js/estilos-web.js`: interruptor «Iconos» en el encabezado, apagado por defecto. Con él apagado no se ven iconos, se ocultan las secciones de iconos, no se descargan muestras y los prompts piden no usar iconos.
  - Combinaciones con iconos: una por cada estilo en su prompt, una familia sugerida e iconos propios por plantilla del armador, y 7 combinaciones listas. El prompt del armador nombra los iconos que usa la página y pide solo esa librería.
  - Revisión: las versiones de las 11 familias existen y los 12 iconos de cada una también. Iconoir quedaba encima de la línea del texto (corregido). Si no hay icono, las tarjetas ya no dejan el cuadro vacío, la tabla escribe «Sí» y el video dice «Aquí va tu video».
  - Pie «Autor: Pedro Nequiz · 2026» agregado. +4.5 KB comprimido entre los dos archivos.

- **v2.6.0 (01-Ene-2027):**
  - `Extras/prompts_word.html` v1.1.0: animaciones que explican. «Se ven igual, pero Word no los trata igual» y «Así se arma tu prompt» en La idea; resaltado amarillo de las líneas nuevas en Tu prompt; «Ver cómo se arma la hoja» en Anatomía; el ejemplo preciso con sus palabras clave marcadas en Cómo pedirlo bien; «Por qué la revisión empieza con Ctrl + E y F9» en Revisar.
  - Sin librerías ni peticiones nuevas: +5.4 KB comprimido. Cada animación arranca al verse, se pausa fuera de pantalla o con la pestaña oculta, y con «reducir movimiento» se avanza solo con los botones.
  - Pie «Autor: Pedro Nequiz · 2026» agregado.

- **v2.5.0 (01-Ene-2027):**
  - `index.html` v1.1.0: nueva sección «Extras: direcciones directas», visible sin desbloquear, con el enlace y la dirección completa de las 10 páginas de Extras (Videos con IA, Tipos de modelos de IA, Taller de prompts 3D, Prompts para Word, Estilos de página web, Laboratorio de Prompts, Tacur IA para el PIA, Tacur LibreOffice, Guía CONAMAT y Proyecto SILADIN). Al agregar una página a Extras, se agrega ahí y en `js/aula-header.js`.

- **v2.4.0 (01-Ene-2027):**
  - `Extras/videos_ia.html` v1.1.0: el estudio pasa a ser un editor de video (línea de tiempo con pistas, visor, propiedades del clip y herramientas) que escribe los prompts mientras editas. Carga videos, imágenes y audio, recorta inicio y fin, graba tu voz y exporta con MediaRecorder. Formato vertical 9:16 por defecto.
  - Revisión para que nada se amontone: límites de texto por formato, elementos por toma, duración mínima y narración por segundo. Subtítulos de hasta 8 palabras en vertical; Veo junta como máximo tres tomas por clip.
  - `sw.js` (VERSION `aula-20270101`): el código de `js/` también se pide primero a la red. Antes el menú del inicio podía mostrar la versión guardada y no aparecían las páginas nuevas de Extras hasta la segunda visita.

- **v2.3.0 (01-Ene-2027):**
  - Nueva página `Extras/videos_ia.html` («Creación de videos con IA: tipos de prompt y estudio») con su script `js/videos-ia.js` y su entrada en el menú Extras de `js/aula-header.js`.
  - El estudio arma prompts por clip para Veo 3.1, Sora 2, Runway y Kling, la instrucción para NotebookLM, el guion para avatar, el prompt de Manim y un prompt maestro, más voz, subtítulos .srt y textos para el editor. Incluye los 10 videos propuestos de CCH-Programas como ejemplos.

- **v2.2.1 (31-Dic-2026):**
  - **Carga de `Cibernetica/diagramas_flujo.html` (Flujo Vivo v1.1.0):**
    - Usa los recortes `libs/bootstrap-5.3.3-aula/` y `libs/bootstrap-icons-1.11.3-aula/` en vez de las librerías completas. Al recorte de Bootstrap se le agregó a mano `.ms-lg-auto` (la única clase de la página que le faltaba); los íconos ya estaban todos.
    - Todo el código va con `defer` (antes Bootstrap JS, `auth-config`, `apps-gs` y `aula-header` detenían la lectura de la página) y `flujo-vivo.js` corre primero.
    - Confeti diferido: se pide en segundo plano cuando la página ya cargó (`requestIdleCallback`), nunca con movimiento reducido.
    - Precarga de la fuente de íconos recortada y fondo reservado para la barra superior, para que no brinque el contenido.
    - Medido comprimido (gzip, como lo entrega GitHub Pages): lo que el navegador espera antes de pintar baja de 52.7 KB a 36.7 KB; todo lo necesario para que el taller funcione, de 252 KB a 141 KB (la fuente de íconos pasa de 130 KB a 42 KB); el confeti (6.9 KB) llega después.
    - Pie «Autor: Pedro Nequiz · 2026» agregado.

- **v2.2.0 (31-Dic-2026):**
  - Nueva página `Extras/tipos_modelos_ia.html` («Tipos de modelos de IA con ejemplos») y su entrada en el menú Extras de `js/aula-header.js`.

- **v2.1.0 (31-Dic-2026):**
  - **Auditoría de carga:**
    - Fuente de íconos recortada a los 652 íconos que usa el sitio: de 127 KB a 40 KB (`libs/bootstrap-icons-1.11.3-aula/`). Todas las páginas usan esta versión.
    - Un solo Bootstrap 5.3.3 en todo el sitio (antes 5.3.2 y 5.3.3) y su CSS recortado: de 227 KB a 153 KB (`libs/bootstrap-5.3.3-aula/`).
    - KaTeX, Chart.js, SweetAlert2, Leaflet, html2canvas y confetti salen de `<head>` en 8 páginas, para que se pinten antes de descargarlas.
    - Cuadernillos, programas y paquete de Cibernética II usan fuentes servidas desde el sitio (`libs/fuentes-aula/`), sin conectarse a Google. Las fórmulas de los cuadernillos se dibujan al terminar de leer la página, sin esperar a las fuentes.
    - El código de `cuadernillo_estadistica1`, `cuadernillo_estadistica2` y `cibernetica-computacion2` pasa a su propio `.js` junto al HTML, para que el navegador lo guarde.
    - Nuevo `sw.js` + `js/sw-registro.js`: la segunda visita toma librerías, estilos y fuentes del equipo.
  - **Páginas y contenido nuevos:**
    - Páginas nuevas: `Cibernetica/diagramas_flujo.html` (Flujo Vivo, con modo estudio), `Extras/prompts_3d.html` (con tipos de diseño 3D, páginas open source y nomenclatura) y `Extras/prompts_word.html`. Usan las librerías completas, no los recortes.
    - Modelos 3D interactivos en Precursores, Protoboard y Taller de Cómputo, con carga al mostrarse.
    - `Cibernetica/conversiones.html`: sección 7, un byte leído como letra, color y música.
    - `Extras/estilos_pagina_web.html`: 9 estilos más y un armador de páginas.
    - Fuente de íconos regenerada con los que usan estas páginas: de 652 a 692 íconos.

- **v2.0.0 (31-Dic-2026):**
  - Las páginas de la raíz pasan a `Matematicas/`, `Cibernetica/` y `Estadistica/`, y los scripts compartidos a `js/`. En la raíz solo quedan `index.html` y `404.html`.
  - `404.html` redirige las direcciones anteriores (p. ej. `/fracciones.html`) a su nueva carpeta en GitHub Pages.
  - La contraseña maestra se compara por hash MD5. Las de las apps salen del sitio: el menú las pide a la hoja de cálculo al desbloquearse.
  - `Programas_2024/fuentes/`: PDF oficiales del CCH, guía de actualización y verificador `cartas.py`.
  - Nueva carpeta `Apps_GS/` con un directorio por cada proyecto de Google Apps Script.
  - `js/apps-gs.js` es la fuente única de las direcciones de Apps Script, con un administrador que puede guardarlas en una hoja de cálculo.

- **v1.1.0 (26-Dic-2026):**
  - Nuevo módulo `js/aula-3d.js` con botón 2D/3D (2D por defecto) y Three.js r188 servido desde `libs/three-0.188.0/` con carga diferida.
  - Vista 3D en las gráficas de Binomial, Normal, Función de distribución de probabilidad y Medidas de dispersión.
  - Auditoría de carga (Estadística I y II, Cibernética II): Prism 1.29.0 servido desde `libs/prism-1.29.0/` en `Paquete/cibernetica-computacion2.html` (antes desde cdnjs) y laboratorios de `programa_estadistica1/2` y `programa_cibernetica2` armados por turnos de ~40 ms para que la página termine de cargar antes.

- **v1.0.0 (17-Nov-2026):**
  - Auditoría técnica completa de las 43 páginas HTML del repositorio.
  - Catalogación detallada de especificaciones, funciones interactivas y librerías externas.
  - Mapeo de persistencia en cliente (`js/aula-datos.js`) y sistema de navegación (`js/aula-header.js`).
  - Creación del `README.md` técnico para control de versiones permanente.
