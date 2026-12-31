# Fuentes de los programas de estudio

Las cartas descriptivas de `Programas_2024/` son transcripciones de los programas oficiales del CCH.

- **Página oficial:** https://www.cch.unam.mx/programasestudio
- **Carpeta de los PDF:** https://www.cch.unam.mx/sites/default/files/programas2024/
- **Copias locales:** `PDF/`, descargadas el 31-dic-2026

## Qué PDF corresponde a cada página

| Página del Aula | PDF oficial | Fecha del PDF en el sitio |
|---|---|---|
| `programa_taller_computo.html` | `TALLERCOMPUTO.pdf` | 05-ago-2024 |
| `programa_cibernetica1.html` y `programa_cibernetica2.html` | `CIBERNETICA_COMPUTACION_I_y_II.pdf` | 11-dic-2025 |
| `programa_estadistica1.html` y `programa_estadistica2.html` | `ESTADISTICA_PROBABILIDAD_I_II.pdf` | 05-ago-2024 |
| `programa_matematicas1-4.html` | `Matematicas_I_a_IV.pdf` | 09-ago-2024 |
| `programa_calculo1-2.html` | `CDI_I_II.pdf` | 10-abr-2025 |
| `programa_tlriid1-4.html` | `TLRIID_I_a_IV.pdf` | 09-ago-2024 |

El CCH puede reemplazar un PDF sin cambiarle el nombre. Por eso se compara el contenido, no la dirección.

## Cómo se obtiene cada texto

No hay registro de la herramienta con que se hicieron las cartas originales. Este método se comprobó
el 31-dic-2026: produce los mismos textos que ya están en las páginas.

En Git Bash (incluye `pdftotext`), desde esta carpeta:

```bash
python cartas.py texto CIBERNETICA_COMPUTACION_I_y_II.pdf 24 28
```

La página 24 del PDF es la que lleva impreso `| 24 |`: en los seis archivos coinciden ambos números.

| En el PDF | En el HTML |
|---|---|
| «Propósito» y «Tiempo» de la unidad | `<table class="cd-table cd-prop mb-3">` |
| «Aprendizajes», «Temática» y «Estrategias sugeridas» | `<table class="cd-table">`, una `<tr>` por fila y una `<td>` por columna |
| Cada párrafo o viñeta | un `<p>`; las viñetas empiezan con `•` |
| «Apertura», «Desarrollo», «Cierre», «Extra clase» | `<p><b>…</b></p>` antes de su texto |
| Página de donde salió la fila | `<div class="cd-pg">Programa, p. 24</div>` al final de la última celda |
| Fórmulas, gráficas y tablas dentro de las estrategias | imagen recortada del PDF, incrustada en base64 |

Todo va dentro de la ventana «Carta descriptiva» (`id` terminado en `cartaModal`). `../exportar-carta.js`
lee esos encabezados para exportar, así que no hay que cambiarles el nombre.

Al pasar el texto:

- Une las palabras cortadas con guion al final de la línea.
- El orden de lectura puede juntar viñetas o adelantar una columna: compáralo con el PDF abierto.
- Las fórmulas salen incompletas o desordenadas: cópialas viendo el PDF, no el texto extraído.
- Si una fila sigue en la página siguiente, cita el intervalo: `Programa, p. 53–55`.

## Cómo actualizar

1. `python cartas.py sitio` indica qué PDF cambiaron. Revisa también la página oficial: un plan nuevo puede
   publicarse en otra carpeta, y entonces hay que cambiar `URL` y `FUENTE` en `cartas.py`.
2. Descarga el PDF nuevo en `PDF/`, con el mismo nombre. El anterior queda en el historial de Git.
3. `python cartas.py cotejar programa_cibernetica1.html` lista lo que ya no coincide:
   - `PÁGINA`: el texto es igual, pero está en otra página que la citada.
   - `TEXTO`: el párrafo no aparece igual; el porcentaje es cuánto se parece.
4. Corrige el HTML y repite el paso 3.
5. Actualiza las fechas de este archivo.

`cotejar` parte del HTML: no avisa si el PDF tiene filas nuevas que faltan en la página. Para eso, lee las
páginas de la unidad con `texto`.

## Estado del cotejo (31-dic-2026)

| Página | Párrafos idénticos | Diferencias |
|---|---|---|
| Taller de Cómputo | 547 de 547 | Ninguna |
| TLRIID I a IV | 1218 de 1218 | Ninguna |
| Matemáticas I a IV | 655 de 656 | Fórmula |
| Estadística I | 148 de 149 | 1 párrafo, parecido del 99 % |
| Estadística II | 115 de 120 | Párrafos con símbolos (μ, x̄) |
| Cálculo I y II | 310 de 316 | Fórmulas |
| Cibernética I | 443 de 463 | 20 textos, y 8 párrafos que citan la p. 46 y están en la 48 |
| Cibernética II | 275 de 320 | 45 textos |

Las cartas de Cibernética I y II se editaron a mano el 30-nov-2026 (commits `136f40a`, `5ee5732`, `e995698` y
`7c50921`), pero ya tenían diferencias con este PDF desde antes. No copies el PDF encima sin revisar cada caso:
se perderían esas correcciones.
