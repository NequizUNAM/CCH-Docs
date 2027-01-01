/* ===== Estudio de videos con IA · v1.1.0 · 01-ene-2027: editor de video (línea de tiempo, visor, recorte, voz, exportar) + prompts =====
   Página: Extras/videos_ia.html. Arma, a partir de un guion por escenas, los prompts
   para cada herramienta de video (Veo, Sora, Runway, Kling, NotebookLM, avatares,
   Manim o un chatbot), el texto para grabar la voz, los subtítulos .srt y un
   prompt maestro. Todo corre en el navegador; se guarda en localStorage
   «aula-video-estudio». Las funciones de armado no tocan el DOM, así que también
   se pueden probar con Node (module.exports al final).
   Para agregar un ejemplo: copia un objeto de EJEMPLOS y cambia sus campos.
   Autor: Pedro Nequiz · 2026 */
(function () {
'use strict';

/* ---------- Catálogos ---------- */
const HERRAMIENTAS = {
  veo:    { nombre: 'Google Veo 3.1 (Flow o Gemini)', tipo: 'clips', max: 8, ops: [4, 6, 8], audio: true,
            nota: 'Clips de 4, 6 u 8 s con sonido. Acepta marcas de tiempo [00:00-00:02] para varias tomas dentro de un clip.' },
  sora:   { nombre: 'OpenAI Sora 2', tipo: 'clips', max: 12, ops: [4, 8, 12], audio: true,
            nota: 'Clips de 4, 8, 12, 16 o 20 s. La duración se elige fuera del prompt; los clips cortos obedecen mejor.' },
  runway: { nombre: 'Runway (Gen-4.5)', tipo: 'clips', max: 10, ops: [5, 10], audio: false,
            nota: 'Fórmula cámara + escena + acción + detalles. Una sola acción y un solo movimiento de cámara por clip.' },
  kling:  { nombre: 'Kling', tipo: 'clips', max: 10, ops: [5, 10], audio: true,
            nota: 'Clips cortos de 5 o 10 s. Misma fórmula que Runway; describe el movimiento con verbos claros.' },
  nblm:   { nombre: 'NotebookLM (resumen en video)', tipo: 'enfoque',
            nota: 'No pide escenas: parte de tus fuentes (PDF, notas) y de una instrucción de enfoque.' },
  avatar: { nombre: 'Presentador con avatar (HeyGen, Synthesia)', tipo: 'guion',
            nota: 'Un presentador digital lee el guion escena por escena. Usa tu propio avatar o uno de la biblioteca.' },
  manim:  { nombre: 'Animación matemática con código (Manim)', tipo: 'codigo',
            nota: 'Un chatbot escribe el código en Python; las fórmulas salen exactas porque se escriben en LaTeX.' },
  chat:   { nombre: 'Plan con un chatbot (Claude, Gemini, ChatGPT)', tipo: 'plan',
            nota: 'Un prompt maestro para que el chatbot revise el guion y escriba los prompts de cada clip.' }
};

const TIPOS = {
  pizarra:   { nombre: 'Pizarra paso a paso', desc: 'Un procedimiento que se dibuja y se resuelve frente al alumno.',
               beats: ['Gancho: la pregunta del día', 'Lo que hay que saber antes', 'Paso 1', 'Paso 2', 'Paso 3', 'Resultado', 'Pregunta para ti'] },
  historia:  { nombre: 'Historia con personaje', desc: 'Un personaje tiene un problema cotidiano y el tema lo resuelve.',
               beats: ['El personaje y su problema', 'Intenta sin el método', 'Descubre la idea', 'Aplica el método', 'Resuelve el problema', 'Pregunta para ti'] },
  reto:      { nombre: 'Reto o misterio', desc: 'Empieza con un enigma; el alumno intenta antes de ver la respuesta.',
               beats: ['El misterio', 'Pausa: inténtalo tú', 'Pista', 'La solución paso a paso', 'Por qué funciona', 'Nuevo reto'] },
  concepto:  { nombre: 'Animación de concepto', desc: 'Una metáfora visual explica una idea abstracta.',
               beats: ['La idea en una frase', 'La metáfora visual', 'De la metáfora al término', 'Ejemplo', 'Resumen'] },
  laboratorio: { nombre: 'Demostración o laboratorio', desc: 'Pantalla, código o circuito que se arma en vivo.',
               beats: ['Qué vamos a construir', 'Material o pantalla inicial', 'Paso 1', 'Paso 2', 'Lo probamos', 'Qué cambiarías tú'] },
  presentador: { nombre: 'Presentador a cámara', desc: 'Alguien explica de frente, con apoyos visuales a un lado.',
               beats: ['Saludo y pregunta', 'Idea central', 'Ejemplo con apoyo visual', 'Error común', 'Cierre y tarea'] }
};

const ESTILOS = {
  pizarra:  'ilustración tipo pizarra blanca: trazos de marcador negro dibujados a mano sobre fondo blanco, con acentos de color',
  plano2d:  'animación 2D plana (flat design), formas simples, contornos limpios, fondo blanco',
  papel:    'animación de papel recortado (paper cut-out) con sombras suaves, sobre fondo blanco',
  juguete:  '3D suave tipo juguete de plastilina (claymation), iluminación de estudio suave, fondo blanco',
  pantalla: 'grabación de pantalla limpia: editor o aplicación con tema claro, cursor visible, letra grande',
  realista: 'video realista en un salón de clases luminoso, luz natural de ventana'
};
const ESTILO_NOMBRE = { pizarra: 'Pizarra blanca a mano', plano2d: 'Animación 2D plana', papel: 'Papel recortado',
  juguete: '3D suave tipo juguete', pantalla: 'Pantalla o código', realista: 'Realista en el salón' };

const PLANOS = {
  general: ['plano general', 'wide shot'], medio: ['plano medio', 'medium shot'], primer: ['primer plano', 'close-up'],
  detalle: ['plano detalle', 'extreme close-up'], cenital: ['toma cenital desde arriba', 'top-down overhead shot'],
  hombro: ['por encima del hombro', 'over-the-shoulder shot'], pov: ['punto de vista del alumno', 'POV shot']
};
const MOVS = {
  fija: ['cámara fija', 'static locked-off camera'], acerca: ['acercamiento lento', 'slow push-in'],
  aleja: ['alejamiento lento', 'slow pull-out'], paneo: ['paneo suave a la derecha', 'slow pan right'],
  lateral: ['travelling lateral', 'tracking shot'], grua: ['subida de grúa', 'crane up'], orbita: ['órbita lenta alrededor', 'slow orbit']
};

const PALETAS = {
  compuertas: { nombre: 'Cibernética: compuertas', colores: [['AND, verde azulado', '#0E7490'], ['OR, magenta', '#A8327A'], ['NOT y literal negado, rojo', '#C0392B'], ['literal afirmado, azul', '#1F5FA8'], ['variable que se elimina, gris', '#868E96']] },
  bases:      { nombre: 'Cibernética: sistemas numéricos', colores: [['binario, azul', '#0D6EFD'], ['octal, verde', '#198754'], ['decimal, morado', '#6F42C1'], ['hexadecimal, naranja', '#FD7E14']] },
  estadistica:{ nombre: 'Estadística (sugerida)', colores: [['datos, azul', '#1C7ED6'], ['frecuencias, verde', '#2B8A3E'], ['probabilidad, naranja', '#E8590C'], ['resultado, morado', '#7048E8']] },
  java:       { nombre: 'Java (sugerida)', colores: [['palabras clave, morado', '#7048E8'], ['tipos de dato, azul', '#1C7ED6'], ['texto, verde', '#2B8A3E'], ['errores, rojo', '#C92A2A']] },
  propia:     { nombre: 'Personalizada', colores: [['color 1', '#1C7ED6'], ['color 2', '#2B8A3E'], ['color 3', '#E8590C']] }
};

const TRANSICIONES = { corte: 'Corte directo', fundido: 'Fundido desde blanco', disolver: 'Disolvencia', barrido: 'Barrido lateral', zoom: 'Zoom de entrada' };
const POSICIONES = { arriba: 'parte superior', centro: 'centro', abajo: 'parte inferior' };
const LIMITE_TEXTO = { '9:16': 36, '16:9': 60 };   // caracteres que caben en pantalla sin amontonarse

const TONOS = { cercano: 'cercano y tranquilo, como un profesor que platica', entusiasta: 'entusiasta y con energía', calmado: 'pausado y claro, para seguir cada paso' };

/* ---------- Ejemplos (los diez videos de CCH-Programas) ---------- */
const E = (titulo, duracion, plano, mov, accion, narracion, texto) => ({ titulo, duracion, plano, mov, accion, narracion, texto: texto || '' });
const EJEMPLOS = [
  { id: 'karnaugh', nombre: 'Cib I · Mapas de Karnaugh paso a paso', materia: 'Cibernética y Computación I', tema: 'Mapas de Karnaugh de tres variables',
    aprendizaje: 'Simplifica una función booleana de tres variables agrupando unos en el mapa de Karnaugh.',
    tipo: 'pizarra', estilo: 'plano2d', paleta: 'compuertas', formato: '9:16',
    escenas: [
      E('Gancho', 8, 'general', 'fija', 'Una tabla de verdad larga aparece sobre fondo blanco y se sacude un poco, como si pesara mucho.', '¿Esta función de ocho renglones se puede escribir con una fórmula corta? Hoy lo hacemos con un mapa.', '¿Se puede escribir más corta?'),
      E('La tabla de verdad', 12, 'medio', 'acerca', 'Tabla de verdad de A, B y C con la columna F; los unos de los renglones 0, 4, 5, 6 y 7 se iluminan uno por uno.', 'Esta es la función F. Vale uno en los renglones cero, cuatro, cinco, seis y siete.', 'F = Σm(0, 4, 5, 6, 7)'),
      E('El mapa y el código Gray', 12, 'medio', 'fija', 'Se dibuja una cuadrícula de dos filas y cuatro columnas; arriba aparecen los encabezados 00, 01, 11 y 10 y a la izquierda 0 y 1.', 'El mapa tiene una fila por cada valor de A y una columna por cada par B C. Las columnas van en código Gray: entre vecinas solo cambia un bit.', 'BC: 00 · 01 · 11 · 10'),
      E('Los unos pasan al mapa', 14, 'medio', 'fija', 'Cada uno sale de la tabla y vuela a su casilla del mapa, con una pausa corta entre uno y otro.', 'Pasamos cada uno a su casilla. Fíjate de qué fila y de qué columna sale cada uno.'),
      E('Grupo de la fila', 14, 'primer', 'acerca', 'Un rectángulo del color de la fila rodea los cuatro unos de la fila A = 1; las letras B y C se ponen grises y se tachan.', 'Los cuatro unos de la fila de A igual a uno forman un grupo. Dentro del grupo B y C cambian, así que se eliminan. Queda solo A.', 'Grupo de fila → A'),
      E('Grupo de la columna', 14, 'primer', 'acerca', 'Un rectángulo rodea los dos unos de la columna 00; entra la letra B con barra en rojo, después la letra C con barra en rojo.', 'Los dos unos de la columna cero cero forman otro grupo. Ahí A cambia y se elimina; B y C valen cero, así que quedan negadas.', 'Grupo de columna → B̄ C̄'),
      E('Fórmula final', 10, 'medio', 'fija', 'Los dos grupos brillan a la vez y se acomodan en una sola fórmula en el centro de la pizarra.', 'Juntamos los dos grupos con una suma: F es igual a A más B negada por C negada.', 'F = A + B̄ C̄'),
      E('Pregunta para ti', 6, 'general', 'aleja', 'El mapa queda quieto con un signo de interrogación grande a un lado.', 'Ahora tú: si el renglón dos también valiera uno, ¿qué grupo nuevo harías?', '¿Y si m2 también vale 1?')
    ] },
  { id: 'compuertas', nombre: 'Cib I · Compuertas AND, OR y NOT', materia: 'Cibernética y Computación I', tema: 'Compuertas lógicas AND, OR y NOT con su tabla de verdad',
    aprendizaje: 'Relaciona cada compuerta lógica con su tabla de verdad.', tipo: 'concepto', estilo: 'plano2d', paleta: 'compuertas', formato: '9:16',
    escenas: [
      E('La idea en una frase', 8, 'general', 'fija', 'Dos interruptores y un foco sobre fondo blanco; el foco parpadea.', 'Una compuerta decide si el foco prende según cómo estén los interruptores.'),
      E('AND: interruptores en serie', 14, 'medio', 'acerca', 'Dos interruptores en fila; el foco solo prende cuando los dos se suben.', 'En la compuerta AND el foco prende solo si A y B están en uno.', 'AND: 1 solo si A = 1 y B = 1'),
      E('OR: interruptores en paralelo', 14, 'medio', 'acerca', 'Dos interruptores lado a lado; el foco prende con cualquiera de los dos.', 'En la OR basta con que uno de los dos esté en uno.', 'OR: 1 si A = 1 o B = 1'),
      E('NOT: el inversor', 10, 'medio', 'fija', 'Un solo interruptor; al subirlo el foco se apaga y al bajarlo se prende.', 'La NOT invierte: si entra uno sale cero, si entra cero sale uno.', 'NOT: sale lo contrario'),
      E('Resumen con tablas', 10, 'general', 'aleja', 'Las tres compuertas quedan en fila, cada una con su color y su tabla pequeña debajo.', 'Tres compuertas, tres reglas, cada una con su color. ¿Qué compuerta usarías para que el foco prenda con cualquiera de dos botones?')
    ] },
  { id: 'bases', nombre: 'Cib I · Binario, decimal y hexadecimal', materia: 'Cibernética y Computación I', tema: 'Conversión entre binario, decimal y hexadecimal',
    aprendizaje: 'Convierte un número entre los sistemas binario, decimal y hexadecimal.', tipo: 'reto', estilo: 'plano2d', paleta: 'bases', formato: '9:16',
    escenas: [
      E('El misterio', 8, 'general', 'fija', 'Tres tarjetas de colores boca abajo; se voltea la primera y muestra el número 45.', 'Estas tres tarjetas dicen lo mismo en tres idiomas. Ya vimos el 45. ¿Qué dirán las otras dos?', '45 = ? = ?'),
      E('Pausa: inténtalo tú', 6, 'medio', 'fija', 'Un reloj de arena pequeño se vacía junto a las tarjetas.', 'Pausa el video y trata de escribirlo en binario.'),
      E('Divisiones entre dos', 16, 'medio', 'acerca', 'Una escalera de divisiones entre 2 baja a partir de 45; los residuos quedan marcados en azul.', 'Dividimos entre dos y guardamos cada residuo. Leídos de abajo hacia arriba forman uno cero uno uno cero uno.', '45 = 101101₂'),
      E('De binario a hexadecimal', 14, 'medio', 'fija', 'Los seis bits se separan en dos grupos de cuatro, completando con ceros a la izquierda; cada grupo se vuelve naranja.', 'Para pasar a hexadecimal agrupamos de cuatro en cuatro: cero cero uno cero es dos, y uno uno cero uno es trece, que se escribe D.', '0010 1101 → 2D₁₆'),
      E('Nuevo reto', 6, 'general', 'aleja', 'Las tres tarjetas quedan volteadas; aparece una cuarta tarjeta boca abajo.', '¿Te atreves con el 100? Escríbelo en los tres sistemas.', '¿Y el 100?')
    ] },
  { id: 'flujo', nombre: 'Cib I · Diagramas de flujo', materia: 'Cibernética y Computación I', tema: 'Diagramas de flujo: del problema al algoritmo',
    aprendizaje: 'Construye el diagrama de flujo de un problema sencillo.', tipo: 'historia', estilo: 'papel', paleta: 'java', formato: '9:16',
    escenas: [
      E('El personaje y su problema', 8, 'medio', 'fija', 'Una alumna de papel recortado mira una app del clima que marca 25 grados Celsius y un amigo que solo entiende Fahrenheit.', 'Sofía quiere decirle a su amigo qué tan caluroso está, pero él solo entiende grados Fahrenheit.'),
      E('Intenta sin el método', 8, 'primer', 'fija', 'Sofía llena una hoja de cuentas desordenadas y se rasca la cabeza.', 'Hacer la cuenta cada vez es cansado. Mejor escribimos los pasos una sola vez.'),
      E('Descubre la idea', 12, 'medio', 'acerca', 'Aparecen las figuras del diagrama de flujo: óvalo de inicio, paralelogramo de entrada, rectángulo de proceso y óvalo de fin.', 'Cada figura tiene un trabajo: empezar, pedir datos, calcular y mostrar.'),
      E('Aplica el método', 16, 'medio', 'lateral', 'Las figuras se unen con flechas de arriba abajo y el número 25 viaja por ellas.', 'Entra veinticinco, lo multiplicamos por nueve quintos y le sumamos treinta y dos.', 'F = (9/5)·C + 32'),
      E('Resuelve el problema', 8, 'medio', 'fija', 'Al final del diagrama sale una tarjeta con el número 77 y el amigo sonríe.', 'Nueve quintos de veinticinco son cuarenta y cinco; más treinta y dos, setenta y siete grados.', '25 °C = 77 °F'),
      E('Pregunta para ti', 6, 'general', 'aleja', 'El diagrama completo queda en pantalla con una casilla vacía de entrada.', '¿Qué cambiarías en el diagrama para convertir de Fahrenheit a Celsius?')
    ] },
  { id: 'clases', nombre: 'Cib II · Clases y objetos en Java', materia: 'Cibernética y Computación II', tema: 'Clases y objetos en Java con un ejemplo cotidiano',
    aprendizaje: 'Distingue entre una clase y sus objetos, con atributos y métodos.', tipo: 'concepto', estilo: 'plano2d', paleta: 'java', formato: '9:16',
    escenas: [
      E('La idea en una frase', 8, 'general', 'fija', 'Un molde de galletas y varias galletas de colores distintos sobre una mesa blanca.', 'Una clase es el molde; los objetos son las galletas que salen de él.'),
      E('La metáfora visual', 12, 'medio', 'acerca', 'El molde se vuelve una ficha de alumno con tres espacios: nombre, grupo y promedio.', 'La clase Alumno dice qué datos tiene todo alumno: nombre, grupo y promedio.'),
      E('De la metáfora al término', 14, 'pov', 'fija', 'Un editor de código con tema claro muestra la clase Alumno con sus atributos y un método.', 'Esos datos se llaman atributos. Lo que el alumno sabe hacer, como presentarse, es un método.', 'class Alumno { String nombre; ... }'),
      E('Ejemplo', 14, 'pov', 'fija', 'En el método main se crean dos objetos con new y cada uno imprime su presentación.', 'Con new sacamos dos alumnos del mismo molde: cada uno con sus propios datos.', 'new Alumno("Ana", 101)'),
      E('Resumen', 6, 'general', 'aleja', 'El molde y las dos fichas quedan juntos.', 'Un molde, muchos objetos. ¿Qué otro atributo le pondrías a Alumno?')
    ] },
  { id: 'swing', nombre: 'Cib II · Ventana con Swing', materia: 'Cibernética y Computación II', tema: 'Armar una ventana con Swing, un botón y un evento',
    aprendizaje: 'Crea una interfaz gráfica con JFrame, JButton y un ActionListener.', tipo: 'laboratorio', estilo: 'pantalla', paleta: 'java', formato: '9:16',
    escenas: [
      E('Qué vamos a construir', 6, 'general', 'fija', 'Una ventanita con un botón cambia de color de fondo cada vez que se presiona.', 'Vamos a construir esta ventana: un botón que cambia el color.'),
      E('Pantalla inicial', 8, 'pov', 'fija', 'Editor de código con tema claro y un archivo CambiaColor.java vacío.', 'Empezamos con un archivo vacío llamado CambiaColor.'),
      E('La ventana', 14, 'pov', 'acerca', 'Se escriben las líneas que crean un JFrame, le dan tamaño y lo hacen visible.', 'JFrame es la ventana. Le damos tamaño y la hacemos visible.', 'new JFrame("Colores")'),
      E('El botón y su evento', 16, 'pov', 'acerca', 'Se agrega un JButton y un addActionListener; la línea del evento se resalta.', 'El botón escucha: cuando lo presionas, corre el código del evento y cambia el color.', 'boton.addActionListener(e -> ...)'),
      E('Lo probamos', 8, 'medio', 'fija', 'La ventana corre y el fondo cambia de blanco a azul y a verde con cada clic.', 'Corremos el programa y listo, cada clic cambia el color.'),
      E('Qué cambiarías tú', 6, 'general', 'aleja', 'La ventana queda quieta junto al código completo.', 'Reto: ¿puedes agregar un segundo botón que regrese al blanco?')
    ] },
  { id: 'frecuencias', nombre: 'Est I · Tabla de frecuencias', materia: 'Estadística y Probabilidad I', tema: 'Tabla de distribución de frecuencias paso a paso',
    aprendizaje: 'Construye una tabla de frecuencias absoluta, relativa y acumulada.', tipo: 'pizarra', estilo: 'pizarra', paleta: 'estadistica', formato: '9:16',
    escenas: [
      E('Gancho', 8, 'general', 'fija', 'Una lista desordenada de veinte números del 0 al 4 llena la pizarra blanca.', 'Preguntamos a veinte alumnos cuántos hermanos tienen. ¿Cómo leemos esto rápido?'),
      E('Conteo', 14, 'medio', 'acerca', 'Se dibujan palitos de conteo junto a cada valor 0, 1, 2, 3 y 4.', 'Contamos cuántas veces sale cada valor: tres, ocho, seis, dos y uno.', 'f: 3, 8, 6, 2, 1'),
      E('Frecuencia relativa', 14, 'medio', 'fija', 'Junto a cada conteo aparece una fracción sobre 20.', 'La frecuencia relativa divide entre el total: tres veinteavos, ocho veinteavos, y así.', 'fr = f / 20'),
      E('Frecuencia acumulada', 12, 'medio', 'fija', 'Una columna se va llenando sumando hacia abajo: 3, 11, 17, 19, 20.', 'La acumulada va sumando: tres, once, diecisiete, diecinueve y veinte.', 'F: 3, 11, 17, 19, 20'),
      E('Pregunta para ti', 6, 'general', 'aleja', 'La tabla completa queda en la pizarra con un renglón resaltado.', '¿Qué fracción de los alumnos tiene dos hermanos o menos?')
    ] },
  { id: 'enfoques', nombre: 'Est I · Enfoques de la probabilidad', materia: 'Estadística y Probabilidad I', tema: 'Enfoques de la probabilidad: clásico, frecuencial y subjetivo',
    aprendizaje: 'Distingue los enfoques clásico, frecuencial y subjetivo de la probabilidad.', tipo: 'historia', estilo: 'papel', paleta: 'estadistica', formato: '9:16',
    escenas: [
      E('El personaje y su problema', 8, 'medio', 'fija', 'Un alumno de papel recortado sostiene un dado y duda antes de apostar en un juego de mesa.', 'Diego quiere saber qué tan probable es sacar un tres. Hay tres maneras de pensarlo.'),
      E('Enfoque clásico', 12, 'primer', 'acerca', 'El dado muestra sus seis caras en fila y una se resalta.', 'Si todas las caras valen lo mismo, es una de seis: un sexto.', 'P = 1/6'),
      E('Enfoque frecuencial', 14, 'medio', 'fija', 'Un marcador cuenta cien lanzamientos; el tres salió dieciocho veces.', 'Si lanzamos cien veces y el tres sale dieciocho, la estimamos en dieciocho centésimos.', 'P ≈ 18/100'),
      E('Enfoque subjetivo', 10, 'medio', 'fija', 'Diego cruza los dedos y aparece una nube de pensamiento con un número.', 'El subjetivo es la confianza de una persona, sin hacer cuentas. Sirve cuando no se puede repetir el experimento.'),
      E('Pregunta para ti', 6, 'general', 'aleja', 'Los tres enfoques quedan en tres tarjetas de colores.', '¿Qué enfoque usarías para la probabilidad de que llueva mañana?')
    ] },
  { id: 'esperanza', nombre: 'Est II · Esperanza de una variable discreta', materia: 'Estadística y Probabilidad II', tema: 'Esperanza de una variable aleatoria discreta',
    aprendizaje: 'Calcula la esperanza de una variable aleatoria discreta.', tipo: 'pizarra', estilo: 'pizarra', paleta: 'estadistica', formato: '9:16',
    escenas: [
      E('Gancho', 8, 'general', 'fija', 'Tres monedas giran en el aire sobre la pizarra blanca.', 'Si lanzas tres monedas, ¿cuántas águilas esperas en promedio?'),
      E('Los valores posibles', 12, 'medio', 'acerca', 'Una tabla con X = 0, 1, 2, 3 y sus probabilidades 1/8, 3/8, 3/8, 1/8.', 'X cuenta las águilas. Puede valer cero, uno, dos o tres, con estas probabilidades.', 'P(X): 1/8, 3/8, 3/8, 1/8'),
      E('Multiplicar y sumar', 16, 'medio', 'fija', 'Cada valor se multiplica por su probabilidad y los productos se suman en fracciones.', 'Multiplicamos cada valor por su probabilidad: cero, tres octavos, seis octavos y tres octavos. Sumados dan doce octavos.', 'E(X) = 0 + 3/8 + 6/8 + 3/8 = 12/8'),
      E('Resultado', 8, 'primer', 'fija', 'Doce octavos se simplifica al final a tres medios y aparece 1.5.', 'Doce octavos son tres medios, es decir, uno punto cinco águilas en promedio.', 'E(X) = 3/2 = 1.5'),
      E('Pregunta para ti', 6, 'general', 'aleja', 'Las tres monedas quedan quietas junto al resultado.', '¿Y con cuatro monedas? Haz la tabla y compara.')
    ] },
  { id: 'binomial', nombre: 'Est II · Distribución binomial', materia: 'Estadística y Probabilidad II', tema: 'Distribución binomial con un ejemplo del salón',
    aprendizaje: 'Calcula probabilidades con la distribución binomial.', tipo: 'reto', estilo: 'plano2d', paleta: 'estadistica', formato: '9:16',
    escenas: [
      E('El misterio', 8, 'general', 'fija', 'Un examen de cuatro preguntas con cuatro opciones cada una; un alumno contesta al azar.', 'Si contestas al azar cuatro preguntas de cuatro opciones, ¿qué tan probable es atinarle a dos exactas?'),
      E('Pausa: inténtalo tú', 6, 'medio', 'fija', 'Un reloj de arena se vacía junto al examen.', 'Pausa y piensa: ¿cuánto vale la probabilidad de atinar una sola pregunta?'),
      E('Los ingredientes', 12, 'medio', 'acerca', 'Aparecen n = 4, p = 1/4 y q = 3/4 en tarjetas de colores.', 'Hay cuatro intentos, atinar vale un cuarto y fallar tres cuartos.', 'n = 4, p = 1/4, q = 3/4'),
      E('La solución paso a paso', 16, 'medio', 'fija', 'La fórmula se arma por partes: combinaciones de 4 en 2, luego las potencias, luego el producto.', 'Hay seis maneras de escoger las dos correctas. Seis por un dieciseisavo por nueve dieciseisavos da cincuenta y cuatro entre doscientos cincuenta y seis.', 'P(X=2) = 6·(1/16)·(9/16) = 54/256'),
      E('Resultado', 8, 'primer', 'fija', 'La fracción se simplifica al final y aparece el decimal.', 'Simplificado, veintisiete entre ciento veintiocho: más o menos veintiún por ciento.', '27/128 ≈ 0.21'),
      E('Nuevo reto', 6, 'general', 'aleja', 'El examen queda en pantalla con la palabra «ninguna» resaltada.', '¿Cuál es la probabilidad de no atinarle a ninguna?')
    ] }
];

/* ---------- Utilidades ---------- */
const palabras = s => (String(s || '').trim().match(/\S+/g) || []).length;
const mmss = t => { t = Math.round(t); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const srtT = t => { const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + ',' + String(ms % 1000).padStart(3, '0'); };
const slug = s => String(s || 'video').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'video';
const num = (v, d) => { const n = +v; return isFinite(n) && n > 0 ? n : d; };

function camara(clave, tabla, ingles) { const t = tabla[clave] || Object.values(tabla)[0]; return ingles ? t[0] + ' (' + t[1] + ')' : t[0]; }
function paletaTexto(st) { const p = st.colores && st.colores.length ? st.colores : PALETAS.compuertas.colores;
  return p.filter(c => c[1]).map(c => c[0] + ' ' + c[1].toUpperCase()).join('; '); }

/* Reparte un texto en n partes por palabras (para narraciones de escenas partidas). */
function partir(texto, n) {
  const w = String(texto || '').trim().split(/\s+/).filter(Boolean); if (n <= 1 || !w.length) return [w.join(' ')];
  const out = [], tam = Math.ceil(w.length / n); for (let i = 0; i < n; i++) out.push(w.slice(i * tam, (i + 1) * tam).join(' ')); return out;
}

/* Tiempos de cada escena */
function tiempos(st) { let t = 0; return st.escenas.map(e => { const d = num(e.duracion, 6); const r = { t0: t, t1: t + d, d }; t += d; return r; }); }
function total(st) { return st.escenas.reduce((a, e) => a + num(e.duracion, 6), 0); }

/* Parte las escenas en clips según la herramienta.
   Veo: junta escenas seguidas en un mismo clip de hasta 8 s (con marcas de tiempo).
   Las demás: un clip por escena; si la escena es más larga que el máximo, se parte. */
function planClips(st, clave) {
  const h = HERRAMIENTAS[clave]; if (!h || h.tipo !== 'clips') return [];
  const T = tiempos(st), piezas = [];
  st.escenas.forEach((e, i) => { const n = Math.ceil(T[i].d / h.max - 1e-9), d = T[i].d / n, narr = partir(e.narracion, n);
    for (let k = 0; k < n; k++) piezas.push({ i, e, parte: k + 1, partes: n, d, t0: T[i].t0 + k * d, narracion: narr[k] || '' }); });
  const clips = [];
  if (clave === 'veo') {
    let cur = null;
    piezas.forEach(p => { if (!cur || cur.d + p.d > h.max + 1e-9 || cur.piezas.length >= 3) { cur = { piezas: [], d: 0, t0: p.t0 }; clips.push(cur); } cur.piezas.push(p); cur.d += p.d; });
  } else piezas.forEach(p => clips.push({ piezas: [p], d: p.d, t0: p.t0 }));
  clips.forEach((c, k) => { c.n = k + 1; c.op = h.ops.find(o => o >= c.d - 1e-9) || h.max; });
  return clips;
}

/* ---------- Armado de prompts ---------- */
function fichaEstilo(st) {
  const L = [];
  const est = ESTILOS[st.estilo] || ESTILOS.plano2d;
  L.push('Estilo: ' + est + (st.fondoBlanco && !/fondo blanco/.test(est) ? ', sobre fondo blanco limpio' : '') + ', con buen contraste.');
  L.push('Paleta fija (usar siempre estos colores para los mismos conceptos): ' + paletaTexto(st) + '.');
  if (st.personaje) L.push('Personaje (igual en todas las tomas): ' + st.personaje + '.');
  L.push('Formato ' + (st.formato === '9:16' ? 'vertical 9:16 para celular: lo importante al centro, con margen arriba y abajo' : 'horizontal 16:9') + '.');
  return L.join('\n');
}
function audioLinea(st, narr) {
  if (st.voz === 'ia' && narr) return 'Narrador en español de México, tono ' + (TONOS[st.tono] || TONOS.cercano) + ', dice: "' + narr + '"';
  if (st.musica === 'ninguna') return 'Audio: ambiente muy suave de salón silencioso.';
  return 'Audio: música instrumental suave y tranquila de fondo' + (st.voz === 'propia' ? ' (la voz se graba aparte).' : '.');
}
function textoLinea(st, e) {
  if (!e.texto) return '';
  const zona = POSICIONES[e.textoPos] || POSICIONES.arriba;
  if (st.textoModo === 'ia' && palabras(e.texto) <= 4 && !/[=/^√Σ∫·]/.test(e.texto)) return 'Texto en pantalla, grande y legible, en la ' + zona + ': "' + e.texto + '".';
  return 'Deja un recuadro blanco vacío y limpio en la ' + zona + ' para agregar el texto después, en edición.';
}
function sfxLinea(e) { return e.sfx ? 'SFX: ' + e.sfx + '.' : ''; }
function inicioLinea(p) { return p.parte === 1 && (p.e.transicion === 'fundido' || p.e.transicion === 'disolver') ? 'La toma empieza y termina con el fondo despejado, para unirla con un fundido en edición.' : ''; }

function promptClip(st, clip, clave, ingles) {
  const h = HERRAMIENTAS[clave], L = [];
  const cab = 'Clip ' + clip.n + ' · ' + mmss(clip.t0) + '–' + mmss(clip.t0 + clip.d) + ' del video · duración sugerida ' + clip.op + ' s';
  if (clave === 'veo') {
    L.push(fichaEstilo(st), '');
    let t = 0;
    clip.piezas.forEach(p => {
      const a = t, b = t + p.d; t = b;
      const parte = etiquetaParte(p);
      L.push('[' + mmss(a) + '-' + mmss(b) + '] ' + cap(camara(p.e.plano, PLANOS, ingles)) + ', ' + camara(p.e.mov, MOVS, ingles) + '. ' + p.e.accion + parte);
      const tx = textoLinea(st, p.e); if (tx) L.push(tx);
      const ini = inicioLinea(p); if (ini) L.push(ini);
      const fx = sfxLinea(p.e); if (fx) L.push(fx);
      L.push(audioLinea(st, p.narracion));
    });
    return { cab, texto: L.join('\n') };
  }
  const p = clip.piezas[0], parte = etiquetaParte(p);
  if (clave === 'sora') {
    L.push(fichaEstilo(st), '');
    L.push('Escena: toma de un video educativo para bachillerato sobre «' + (st.tema || 'el tema') + '»' + (p.e.titulo ? ', momento «' + p.e.titulo + '»' : '') + '.', '');
    L.push('Cinematografía:', 'Plano: ' + camara(p.e.plano, PLANOS, ingles), 'Movimiento: ' + camara(p.e.mov, MOVS, ingles),
      'Iluminación: suave y pareja, con sombras muy ligeras.', '');
    L.push('Acciones:', '- ' + p.e.accion + parte);
    const tx = textoLinea(st, p.e); if (tx) L.push('- ' + tx);
    const ini = inicioLinea(p); if (ini) L.push('- ' + ini);
    L.push('');
    if (st.voz === 'ia' && p.narracion) L.push('Diálogo:', '- Narrador (español de México, ' + (TONOS[st.tono] || TONOS.cercano) + '): "' + p.narracion + '"');
    else L.push(audioLinea(st, ''));
    if (p.e.sfx) L.push('Sonido: ' + p.e.sfx + '.');
    L.push('', '(En la herramienta elige seconds = ' + clip.op + ')');
    return { cab, texto: L.join('\n') };
  }
  // runway y kling: una sola frase larga por clip
  const tx = textoLinea(st, p.e);
  L.push(cap(camara(p.e.mov, MOVS, ingles)) + ', ' + camara(p.e.plano, PLANOS, ingles) + ': ' + p.e.accion.replace(/\.$/, '') + parte + '. ' +
    'Estilo ' + (ESTILOS[st.estilo] || ESTILOS.plano2d) + (st.fondoBlanco && !/fondo blanco/.test(ESTILOS[st.estilo] || '') ? ', fondo blanco limpio' : '') + '. ' +
    'Colores: ' + paletaTexto(st) + '.' + (st.personaje ? ' Personaje: ' + st.personaje + '.' : '') + (tx ? ' ' + tx : ''));
  if (clave === 'kling') { if (p.e.sfx) L.push(sfxLinea(p.e)); L.push(audioLinea(st, p.narracion)); }
  return { cab, texto: L.join('\n') };
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const etiquetaParte = p => p.partes < 2 ? '' : (p.parte === 1 ? ' (parte 1 de ' + p.partes + ': el inicio de la acción)' : ' (parte ' + p.parte + ' de ' + p.partes + ': continúa la misma toma)');

function promptNotebook(st) {
  const L = ['Configuración en NotebookLM (Studio > Resumen en video):',
    '- Formato: ' + (total(st) <= 75 ? 'Breve (unos 60 segundos)' : 'Explicativo'),
    '- Idioma: Español (México)',
    '- Estilo visual: ' + (st.estilo === 'pizarra' ? 'Pizarra (Whiteboard)' : 'Personalizado: ' + (ESTILOS[st.estilo] || ESTILOS.plano2d) + (st.fondoBlanco ? ', fondo blanco' : '')),
    '- Fuentes que conviene subir: tu cuadernillo o apuntes del tema (PDF), el programa de estudio 2024 de la materia y, si tienes, tus ejercicios resueltos.', '',
    'Instrucción de enfoque (pégala en el cuadro «¿En qué debe centrarse?»):',
    'Explica «' + (st.tema || 'el tema') + '» para alumnos de bachillerato del CCH-UNAM (15 a 18 años)' + (st.materia ? ', materia ' + st.materia : '') + '.',
    'Aprendizaje: ' + (st.aprendizaje || '(escribe el aprendizaje)'),
    'Sigue este orden:'];
  st.escenas.forEach((e, i) => L.push((i + 1) + '. ' + e.titulo + ': ' + (e.narracion || e.accion)));
  L.push('Usa un tono ' + (TONOS[st.tono] || TONOS.cercano) + '. Muestra los procedimientos con fracciones paso a paso y simplifica solo al final. Usa los mismos colores para los mismos conceptos: ' + paletaTexto(st) + '.');
  L.push('Termina con una pregunta para que el alumno la resuelva por su cuenta.');
  return L.join('\n');
}
function promptAvatar(st) {
  const T = tiempos(st), L = ['Guion para presentador con avatar · ' + (st.tema || 'video') + ' · ' + (st.formato === '9:16' ? 'vertical 9:16' : 'horizontal 16:9'),
    'Voz: español de México, tono ' + (TONOS[st.tono] || TONOS.cercano) + '. Fondo: ' + (st.fondoBlanco ? 'blanco limpio' : 'salón luminoso') + '. Colores de apoyo: ' + paletaTexto(st) + '.', ''];
  st.escenas.forEach((e, i) => { L.push('Escena ' + (i + 1) + ' (' + mmss(T[i].t0) + '–' + mmss(T[i].t1) + ') · ' + e.titulo);
    L.push('  Avatar: ' + (i === 0 ? 'de frente, saluda con la mano' : 'a un lado, señala el apoyo visual'));
    L.push('  Apoyo visual: ' + e.accion); if (e.texto) L.push('  Texto en pantalla: ' + e.texto);
    if (e.transicion && e.transicion !== 'corte') L.push('  Entrada: ' + TRANSICIONES[e.transicion].toLowerCase());
    L.push('  Dice: ' + (e.narracion || '(escribe la narración)'), ''); });
  return L.join('\n');
}
function promptManim(st) {
  const T = tiempos(st), L = ['Escribe un programa en Python con Manim Community (versión estable actual) que genere una animación de ' + Math.round(total(st)) + ' segundos sobre «' + (st.tema || 'el tema') + '», para alumnos de bachillerato.',
    'Requisitos:',
    '- Fondo blanco (config.background_color = WHITE) y texto en color oscuro; ' + (st.formato === '9:16' ? 'resolución vertical 1080x1920.' : 'resolución 1920x1080.'),
    '- Colores fijos por concepto: ' + paletaTexto(st) + '.',
    '- Todas las fórmulas con MathTex, exactamente como se indican; los procedimientos en fracciones, y se simplifica solo en el último paso.',
    '- Una clase Scene por escena, con self.wait() para que cada una dure lo indicado, y comentarios en español.',
    '- Que los elementos entren con retraso uno por uno (Write, FadeIn, LaggedStart), sin encimarse y con letra grande.', '', 'Escenas:'];
  st.escenas.forEach((e, i) => L.push((i + 1) + '. ' + e.titulo + ' (' + mmss(T[i].t0) + '–' + mmss(T[i].t1) + ', ' + Math.round(T[i].d) + ' s, entrada: ' + (TRANSICIONES[e.transicion] || TRANSICIONES.corte).toLowerCase() + '): ' + e.accion + (e.texto ? ' Fórmula o texto (' + (POSICIONES[e.textoPos] || POSICIONES.arriba) + '): ' + e.texto : '')));
  L.push('', 'Al final dime el comando para renderizar todo en calidad alta y cómo unir las escenas en un solo video.');
  return L.join('\n');
}
function promptMaestro(st) {
  const T = tiempos(st), L = ['Actúa como productor de videos educativos para bachillerato (CCH-UNAM).',
    'Quiero un video de ' + Math.round(total(st)) + ' segundos, ' + (st.formato === '9:16' ? 'vertical 9:16' : 'horizontal 16:9') + ', tipo «' + (TIPOS[st.tipo] || TIPOS.pizarra).nombre + '».',
    'Materia: ' + (st.materia || '—') + '. Tema: ' + (st.tema || '—') + '. Aprendizaje: ' + (st.aprendizaje || '—') + '.',
    'Estilo: ' + (ESTILOS[st.estilo] || ESTILOS.plano2d) + (st.fondoBlanco ? ', fondo blanco' : '') + '. Paleta fija: ' + paletaTexto(st) + '.',
    'Reglas: una idea por escena; una acción y un movimiento de cámara por clip; describe lo que sí quieres ver (no uses «no» ni «sin» en las descripciones); las fórmulas y textos largos se agregan en edición; procedimientos con fracciones y simplificación solo al final.', '',
    'Este es mi guion:'];
  st.escenas.forEach((e, i) => L.push((i + 1) + '. [' + mmss(T[i].t0) + '–' + mmss(T[i].t1) + '] ' + e.titulo + ' · Se ve: ' + e.accion + ' · Narración: ' + (e.narracion || '—') + (e.texto ? ' · Texto: ' + e.texto : '')));
  L.push('', 'Haz tres cosas:',
    '1. Revisa el guion: ¿cada escena tiene una sola idea, la narración cabe en su tiempo (unas 2.5 palabras por segundo) y los cálculos son correctos? Corrige lo que haga falta.',
    '2. Escribe un prompt por clip para ' + (HERRAMIENTAS[st.herramienta] && HERRAMIENTAS[st.herramienta].tipo === 'clips' ? HERRAMIENTAS[st.herramienta].nombre : 'Google Veo 3.1') + ', repitiendo en cada uno la misma ficha de estilo y paleta.',
    '3. Dame una lista de textos y fórmulas para agregar en el editor, con su tiempo de entrada.');
  return L.join('\n');
}

/* Texto para grabar y subtítulos */
function guionVoz(st) { const T = tiempos(st); return st.escenas.map((e, i) => '[' + mmss(T[i].t0) + '] ' + (e.narracion || '')).join('\n'); }
/* Subtítulos: frases de hasta 8 palabras (una o dos líneas en vertical), repartidas en el tiempo de la escena. */
function cues(st) {
  const T = tiempos(st), out = [], maxW = st.formato === '16:9' ? 12 : 8;
  st.escenas.forEach((e, i) => {
    const frases = String(e.narracion || '').match(/[¿¡]?[^.!?¿¡]+[.!?]*/g);
    if (!frases) return; const trozos = [];
    frases.map(f => f.trim()).filter(Boolean).forEach(f => {
      // primero se corta en las comas; solo una cláusula muy larga se parte por número de palabras
      const clas = f.match(/[^,;:]+[,;:]?/g).map(c => c.trim()).filter(Boolean); let cur = [];
      const suelta = () => { if (cur.length) trozos.push(cur.join(' ')); cur = []; };
      clas.forEach(c => { const w = c.split(/\s+/);
        if (w.length > maxW) { suelta(); const n = Math.ceil(w.length / maxW), tam = Math.ceil(w.length / n); for (let k = 0; k < w.length; k += tam) trozos.push(w.slice(k, k + tam).join(' ')); }
        else if (cur.length + w.length > maxW) { suelta(); cur = w; } else cur = cur.concat(w); });
      suelta(); });
    const totalW = trozos.reduce((a, s) => a + palabras(s), 0) || 1; let t = T[i].t0;
    trozos.forEach(s => { const d = T[i].d * palabras(s) / totalW; out.push({ t0: t, t1: t + d, texto: s }); t += d; });
  });
  return out;
}
function srt(st) { return cues(st).map((c, k) => (k + 1) + '\n' + srtT(c.t0) + ' --> ' + srtT(c.t1) + '\n' + c.texto + '\n').join('\n'); }
function textosEdicion(st) {
  const T = tiempos(st), L = [];
  st.escenas.forEach((e, i) => {
    const partes = ['Escena ' + (i + 1) + ' «' + e.titulo + '»', 'entra con ' + (TRANSICIONES[e.transicion] || TRANSICIONES.corte).toLowerCase()];
    if (e.texto) partes.push('texto en la ' + (POSICIONES[e.textoPos] || POSICIONES.arriba) + ': ' + e.texto);
    if (e.sfx) partes.push('sonido: ' + e.sfx);
    if (e.media) partes.push('clip «' + e.media.nombre + '» de ' + (+e.inicio || 0).toFixed(1) + ' a ' + (+e.fin || 0).toFixed(1) + ' s');
    L.push(mmss(T[i].t0) + '–' + mmss(T[i].t1) + ' · ' + partes.join(' · '));
  });
  L.push('Música: ' + (st.musicaArchivo ? '«' + st.musicaArchivo.nombre + '»' : (st.musica === 'ninguna' ? 'solo ambiente' : 'instrumental suave')) + ', debajo de la voz.');
  return L.join('\n');
}

/* Cuenta cuántas cosas distintas pide una toma. Las listas cortas («A, B y C», «0, 4, 5 y 7») cuentan como una. */
function elementos(t) {
  const s = String(t || '').replace(/\b[\wÁÉÍÓÚáéíóúñ]{1,3}(\s*,\s*[\wÁÉÍÓÚáéíóúñ]{1,3})*\s+(y|o)\s+[\wÁÉÍÓÚáéíóúñ]{1,3}\b/g, 'X');
  return s.split(/[,;]|\by\b|\be\b/).filter(x => x.trim().split(/\s+/).length >= 2).length;
}
/* Revisión: avisos antes de generar */
function revisar(st) {
  const av = [], T = tiempos(st), tot = total(st), h = HERRAMIENTAS[st.herramienta];
  if (!st.escenas.length) av.push(['bad', 'Agrega al menos una escena.']);
  if (tot > 360) av.push(['warn', 'El video dura ' + mmss(tot) + '. Los videos de más de 6 minutos se ven menos completos; considera partirlo en dos.']);
  st.escenas.forEach((e, i) => {
    const n = i + 1, wps = palabras(e.narracion) / T[i].d;
    if (!String(e.accion || '').trim()) av.push(['bad', 'Escena ' + n + ': falta describir qué se ve.']);
    if (wps > 2.7) av.push(['warn', 'Escena ' + n + ': la narración no cabe en ' + Math.round(T[i].d) + ' s (unas ' + Math.ceil(palabras(e.narracion) / 2.5) + ' s para leerla con calma). Alarga la escena o recorta el texto.']);
    if (/\b(no|sin|nunca|evita)\b/i.test(e.accion || '')) av.push(['warn', 'Escena ' + n + ': la descripción usa «no» o «sin». Las herramientas de video siguen mejor lo que sí quieres ver.']);
    if (/\b(luego|después|entonces|y después)\b/i.test(e.accion || '') && h && (st.herramienta === 'runway' || st.herramienta === 'kling')) av.push(['warn', 'Escena ' + n + ': tiene varias acciones seguidas. En ' + h.nombre.split(' (')[0] + ' conviene una acción por clip; pártela en dos escenas.']);
    if (e.texto && st.textoModo === 'ia' && palabras(e.texto) > 4) av.push(['warn', 'Escena ' + n + ': el texto en pantalla es largo; la IA lo escribirá con errores. Se dejará un espacio para agregarlo en edición.']);
    if (e.texto && /[=/^√Σ∫]/.test(e.texto) && st.textoModo === 'ia') av.push(['warn', 'Escena ' + n + ': las fórmulas se agregan en edición o con Manim; la IA de video no las escribe bien.']);
    const lim = LIMITE_TEXTO[st.formato] || 36;
    if (e.texto && e.texto.length > lim) av.push(['warn', 'Escena ' + n + ': el texto en pantalla tiene ' + e.texto.length + ' caracteres y en ' + st.formato + ' se amontona (caben unos ' + lim + '). Deja solo la fórmula o la palabra clave, o pártelo en dos escenas.']);
    const elems = elementos(e.accion);
    if (elems > 5) av.push(['warn', 'Escena ' + n + ': la descripción junta ' + elems + ' elementos en una toma. Para que no se amontone, deja tres o cuatro y pasa el resto a otra escena.']);
    if (T[i].d < 3 && (e.narracion || e.texto)) av.push(['warn', 'Escena ' + n + ': dura menos de 3 s; casi no da tiempo de leer ni de escuchar.']);
    if (T[i].d > 20 && !e.media) av.push(['info', 'Escena ' + n + ': dura ' + Math.round(T[i].d) + ' s. Las escenas largas cansan; considera partirla en dos con el botón «Dividir».']);
    if (e.media && !(+e.fin > +e.inicio)) av.push(['bad', 'Escena ' + n + ': el recorte del clip no es válido (el final debe ser mayor que el inicio).']);
  });
  if ((st.colores || []).length > 5) av.push(['warn', 'La paleta tiene ' + st.colores.length + ' colores. Con 3 a 5 el video se ve ordenado y las tomas combinan mejor.']);
  const ult = st.escenas[st.escenas.length - 1];
  if (ult && !/[?¿]/.test(ult.narracion || '')) av.push(['info', 'Sugerencia: termina con una pregunta para el alumno; ayuda a que practique lo que vio.']);
  if (st.voz === 'ia' && h && h.tipo === 'clips' && !h.audio) av.push(['info', h.nombre + ' no genera voz: graba la narración aparte con el texto de la pestaña «Voz y subtítulos».']);
  return av;
}

/* Medidor: qué tan completo está el guion */
function medidor(st) {
  const ch = [
    ['Tipo de video', !!st.tipo], ['Tema', !!String(st.tema || '').trim()], ['Aprendizaje', !!String(st.aprendizaje || '').trim()],
    ['Estilo visual', !!st.estilo], ['Paleta de colores', !!(st.colores && st.colores.length)], ['Voz y tono', !!st.voz],
    ['Tres escenas o más', st.escenas.length >= 3], ['Cada escena dice qué se ve', st.escenas.length > 0 && st.escenas.every(e => String(e.accion || '').trim())],
    ['Narración en cada escena', st.escenas.length > 0 && st.escenas.every(e => String(e.narracion || '').trim())],
    ['Cierra con una pregunta', !!st.escenas.length && /[?¿]/.test(st.escenas[st.escenas.length - 1].narracion || '')]
  ];
  const ok = ch.filter(c => c[1]).length; return { pct: Math.round(100 * ok / ch.length), ch };
}

/* Todo junto para descargar */
function todo(st) {
  const h = HERRAMIENTAS[st.herramienta] || HERRAMIENTAS.veo, L = ['# ' + (st.tema || 'Video') + ' · v' + (st.version || '1.0'), '', 'Materia: ' + (st.materia || '—'), 'Aprendizaje: ' + (st.aprendizaje || '—'),
    'Tipo: ' + (TIPOS[st.tipo] || TIPOS.pizarra).nombre + ' · Duración: ' + mmss(total(st)) + ' · Herramienta: ' + h.nombre, '', '## Prompts', ''];
  salida(st).forEach(b => { L.push('### ' + b.cab, '', '```', b.texto, '```', ''); });
  L.push('## Voz', '', '```', guionVoz(st), '```', '', '## Lista de edición', '', '```', textosEdicion(st), '```', '', '## Subtítulos (.srt)', '', '```', srt(st), '```', '', 'Autor: Pedro Nequiz · 2026');
  return L.join('\n');
}
function salida(st) {
  const clave = st.herramienta, h = HERRAMIENTAS[clave] || HERRAMIENTAS.veo;
  if (h.tipo === 'clips') return planClips(st, clave).map(c => promptClip(st, c, clave, st.ingles));
  if (clave === 'nblm') return [{ cab: 'NotebookLM · configuración e instrucción de enfoque', texto: promptNotebook(st) }];
  if (clave === 'avatar') return [{ cab: 'Guion para el presentador', texto: promptAvatar(st) }];
  if (clave === 'manim') return [{ cab: 'Prompt para que un chatbot escriba el código Manim', texto: promptManim(st) }];
  return [{ cab: 'Prompt maestro para un chatbot', texto: promptMaestro(st) }];
}

function normaliza(st) {
  st.escenas.forEach((e, i) => { if (!TRANSICIONES[e.transicion]) e.transicion = i === 0 ? 'fundido' : 'corte'; if (e.sfx == null) e.sfx = '';
    if (!POSICIONES[e.textoPos]) e.textoPos = 'arriba'; if (!e.encuadre) e.encuadre = 'llenar'; });
  if (!st.formato) st.formato = '9:16'; if (!st.exp) st.exp = { subtitulos: true, textos: true, calidad: '720' };
  if (st.volVideo == null) st.volVideo = 1; if (st.volVoz == null) st.volVoz = 1; if (st.volMusica == null) st.volMusica = 0.25;
  return st;
}
function estadoDesde(ej) {
  return normaliza({ version: '1.0', materia: ej.materia, tema: ej.tema, aprendizaje: ej.aprendizaje, tipo: ej.tipo, estilo: ej.estilo, paleta: ej.paleta,
    colores: PALETAS[ej.paleta].colores.map(c => c.slice()), fondoBlanco: true, formato: ej.formato || '9:16', herramienta: 'veo', ingles: true,
    voz: 'propia', tono: 'cercano', musica: 'suave', textoModo: 'edicion', personaje: ej.personaje || '', escenas: ej.escenas.map(e => Object.assign({}, e)) });
}
function escenasDeTipo(tipo, tema) {
  const b = (TIPOS[tipo] || TIPOS.pizarra).beats, d = Math.max(6, Math.round(60 / b.length));
  return b.map((t, i) => E(t, d, i === 0 || i === b.length - 1 ? 'general' : 'medio', i === 0 ? 'fija' : (i === b.length - 1 ? 'aleja' : 'acerca'), '',
    i === b.length - 1 ? '¿Qué harías tú con lo que acabas de ver?' : ''));
}

const API = { HERRAMIENTAS, TIPOS, ESTILOS, PLANOS, MOVS, PALETAS, EJEMPLOS, TRANSICIONES, POSICIONES, normaliza, cues, planClips, promptClip, promptNotebook, promptAvatar, promptManim,
  promptMaestro, guionVoz, srt, textosEdicion, revisar, medidor, todo, salida, estadoDesde, escenasDeTipo, tiempos, total, mmss, slug };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (typeof document === 'undefined') return;
window.VideoEstudio = API;


/* =====================================================================
   Editor de video (v1.1.0)
   Línea de tiempo con pistas, visor en lienzo, propiedades del clip y
   prompts que se escriben solos mientras editas. Con funciones del
   navegador, sin servidor: cargar clips e imágenes, recortar inicio y fin,
   grabar tu voz, música y exportar con MediaRecorder (WebM o MP4, según el
   navegador). Los archivos se guardan en este equipo (IndexedDB).
   ===================================================================== */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = 'aula-video-estudio';
const raiz = $('#editor'); if (!raiz) return;
const reduceMov = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Estado ---------- */
let st;
try { st = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { st = null; }
if (!st || !Array.isArray(st.escenas) || !st.escenas.length) st = estadoDesde(EJEMPLOS[0]); else normaliza(st);
let sel = 0, tAct = 0, pps = 9, panel = 'proyecto', pesta = 'clip', jugando = false, vel = 1, exportando = null, grabando = null;
const COLS = ['#1c7ed6', '#2b8a3e', '#e8590c', '#7048e8', '#c2255c', '#0e7490', '#a8327a', '#5c940d', '#1864ab', '#d9480f'];
const colorEsc = i => COLS[i % COLS.length];
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(st)); } catch (e) { /* sin espacio */ } }

/* ---------- Archivos en el equipo (IndexedDB) ---------- */
const URLS = {}, ELEM = {};
const idb = {
  db: null,
  abrir() { if (this.db) return Promise.resolve(this.db); return new Promise((ok, mal) => { if (!window.indexedDB) return mal(new Error('sin IndexedDB'));
    const r = indexedDB.open('aula-video-medios', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(this.db = r.result); r.onerror = () => mal(r.error); }); },
  op(modo, f) { return this.abrir().then(db => new Promise((ok, mal) => { const tx = db.transaction('m', modo), q = f(tx.objectStore('m')); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => mal(tx.error); })); },
  put(id, b) { return this.op('readwrite', s => s.put(b, id)).catch(() => null); },
  get(id) { return this.op('readonly', s => s.get(id)).catch(() => null); },
  del(id) { return this.op('readwrite', s => s.delete(id)).catch(() => null); }
};
if (!Array.isArray(st.medios)) st.medios = [];
const idNuevo = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function urlDe(id) { return URLS[id] || ''; }
function restaurarMedios() {
  const ids = st.medios.map(m => m.id).concat(st.vozArchivo ? [st.vozArchivo.id] : [], st.musicaArchivo ? [st.musicaArchivo.id] : []);
  return Promise.all(ids.map(id => idb.get(id).then(b => { if (b) URLS[id] = URL.createObjectURL(b); }))).then(() => { pintaTodo(); });
}
function leerDuracion(url, tipo) {
  return new Promise(ok => { if (tipo === 'imagen') { const im = new Image(); im.onload = () => ok({ dur: 0, w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => ok({ dur: 0 }); im.src = url; return; }
    const m = document.createElement(tipo === 'audio' ? 'audio' : 'video'); m.preload = 'metadata'; m.muted = true;
    m.onloadedmetadata = () => ok({ dur: isFinite(m.duration) ? m.duration : 0, w: m.videoWidth, h: m.videoHeight }); m.onerror = () => ok({ dur: 0 }); m.src = url; });
}
function agregarArchivo(file) {
  const tipo = /^image\//.test(file.type) ? 'imagen' : /^audio\//.test(file.type) ? 'audio' : /^video\//.test(file.type) ? 'video' : '';
  if (!tipo) return Promise.resolve(null);
  const id = idNuevo(); URLS[id] = URL.createObjectURL(file);
  return leerDuracion(URLS[id], tipo).then(info => { idb.put(id, file); return { id, nombre: file.name, tipo, dur: +(info.dur || 0).toFixed(2), w: info.w || 0, h: info.h || 0 }; });
}

/* ---------- Elementos de medios para el visor ---------- */
function elem(id, tipo) {
  if (ELEM[id]) return ELEM[id];
  const m = document.createElement(tipo === 'imagen' ? 'img' : tipo === 'audio' ? 'audio' : 'video');
  if (tipo !== 'imagen') { m.preload = 'auto'; m.playsInline = true; m.crossOrigin = 'anonymous'; m.addEventListener('seeked', () => { if (!jugando) dibuja(tAct); }); }
  else m.addEventListener('load', () => dibuja(tAct));
  m.src = urlDe(id); ELEM[id] = m; return m;
}

/* ---------- Tiempo ---------- */
function escenaEn(t) { const T = tiempos(st); let i = T.findIndex(x => t < x.t1); if (i < 0) i = T.length - 1; return { i, T, lt: t - T[i].t0 }; }
function fijaMedia(e) { if (!e.media) return; const m = st.medios.find(x => x.id === e.media.id); const dur = m ? m.dur : 0;
  if (e.media.tipo === 'video') { e.inicio = Math.max(0, Math.min(+e.inicio || 0, dur ? dur - 0.5 : 9999)); e.fin = Math.max(e.inicio + 0.5, Math.min(+e.fin || dur || e.inicio + 5, dur || 9999));
    e.duracion = +(e.fin - e.inicio).toFixed(2); } }

/* ---------- Construcción del editor ---------- */
const opts = (obj, selv, nom) => Object.keys(obj).map(k => '<option value="' + k + '"' + (k === selv ? ' selected' : '') + '>' + esc(nom ? nom(obj[k], k) : obj[k]) + '</option>').join('');
const camOpts = (tabla, selv) => Object.keys(tabla).map(k => '<option value="' + k + '"' + (k === selv ? ' selected' : '') + '>' + esc(tabla[k][0]) + '</option>').join('');
const ESTILO_NOM = { pizarra: 'Pizarra blanca a mano', plano2d: 'Animación 2D plana', papel: 'Papel recortado', juguete: '3D suave tipo juguete', pantalla: 'Pantalla o código', realista: 'Realista en el salón' };
const PANELES = [['proyecto', '🎬', 'Proyecto'], ['narrativa', '🧭', 'Narrativa'], ['estilo', '🎨', 'Estilo'], ['audio', '🔊', 'Audio'], ['medios', '🗂️', 'Medios'], ['exportar', '⬇️', 'Exportar']];
const tipoExport = () => { if (!window.MediaRecorder) return ''; const c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return c.find(x => { try { return MediaRecorder.isTypeSupported(x); } catch (e) { return false; } }) || ''; };

raiz.innerHTML =
'<div class="ed-bar">' +
  '<select class="form-select form-select-sm" id="ed-ejemplo" aria-label="Cargar un ejemplo"><option value="">📂 Abrir un ejemplo…</option>' + EJEMPLOS.map(e => '<option value="' + e.id + '">' + esc(e.nombre) + '</option>').join('') + '</select>' +
  '<button type="button" class="btn btn-sm btn-outline-secondary" id="ed-nuevo">Nuevo</button>' +
  '<span class="ed-seg" role="group" aria-label="Formato"><button type="button" data-fmt="9:16">▯ 9:16</button><button type="button" data-fmt="16:9">▭ 16:9</button></span>' +
  '<select class="form-select form-select-sm" id="ed-herr" aria-label="Herramienta de video para los prompts">' + opts(HERRAMIENTAS, st.herramienta, h => '✍️ Prompts para ' + h.nombre) + '</select>' +
  '<span class="ms-auto d-flex gap-1"><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-md">Guion .md</button><button type="button" class="btn btn-sm btn-primary" id="ed-exp-top">⏺ Exportar video</button></span>' +
'</div>' +
'<div class="ed-grid">' +
  '<aside class="ed-tools" aria-label="Herramientas"><div class="ed-rail" role="tablist">' + PANELES.map(p => '<button type="button" role="tab" data-panel="' + p[0] + '" title="' + p[2] + '"><span>' + p[1] + '</span><small>' + p[2] + '</small></button>').join('') + '</div><div class="ed-panel" id="ed-panel"></div></aside>' +
  '<section class="ed-visor" aria-label="Visor"><div class="ed-lienzo-w" id="ed-lienzo-w"><canvas id="ed-lienzo" width="720" height="1280" aria-label="Vista previa del video"></canvas></div>' +
    '<div class="ed-ctrl"><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-ini" aria-label="Al inicio">⏮</button><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-ant" aria-label="Escena anterior">◀</button>' +
    '<button type="button" class="btn btn-sm btn-primary" id="ed-play" aria-label="Reproducir">▶</button><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-sig" aria-label="Escena siguiente">▶▶</button>' +
    '<span class="mono small" id="ed-tiempo">00:00 / 00:00</span><select class="form-select form-select-sm" id="ed-vel" aria-label="Velocidad" style="width:auto"><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></div></section>' +
  '<aside class="ed-props" aria-label="Propiedades del clip"><div id="ed-props"></div></aside>' +
'</div>' +
'<div class="ed-tl"><div class="ed-tl-bar"><button type="button" class="btn btn-sm btn-primary" id="ed-mas">+ Escena</button><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-dividir">✂ Dividir en el cursor</button>' +
  '<button type="button" class="btn btn-sm btn-outline-secondary" id="ed-dup">Duplicar</button><button type="button" class="btn btn-sm btn-outline-danger" id="ed-quita">Quitar</button>' +
  '<span class="ms-auto d-flex gap-1 align-items-center"><span class="small text-secondary mono" id="ed-total"></span><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-zm" aria-label="Alejar la línea de tiempo">−</button><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-zp" aria-label="Acercar la línea de tiempo">+</button></span></div>' +
  '<div class="ed-tl-scroll" id="ed-tl-scroll"><div class="ed-tl-in" id="ed-tl"></div></div></div>' +
'<div class="ed-out"><div class="ed-out-izq"><div class="ve-caja"><div class="d-flex justify-content-between"><b class="small">Qué tan completo está</b><b class="small" id="ve-med-pct"></b></div><div class="ve-med"><i id="ve-med-barra"></i></div><ul id="ve-med-lista"></ul></div>' +
  '<div class="ve-caja"><b class="small d-block mb-1">Revisión antes de generar</b><ul id="ve-avisos"></ul></div></div>' +
  '<div class="ve-caja ed-out-der"><div class="ve-tabs" id="ve-tabs" role="tablist">' +
  [['clip', 'Prompt del clip'], ['todos', 'Todos los prompts'], ['voz', 'Voz y subtítulos'], ['edicion', 'Lista de edición'], ['maestro', 'Prompt maestro']].map((x, k) => '<button type="button" data-p="' + x[0] + '" role="tab"' + (k ? '' : ' class="active"') + '>' + x[1] + '</button>').join('') +
  '</div><div id="ve-salida" aria-live="polite"></div></div></div>';

const lienzo = $('#ed-lienzo'), ctx = lienzo.getContext ? lienzo.getContext('2d') : null;

/* ---------- Paneles de herramientas ---------- */
function pintaPanel() {
  document.querySelectorAll('.ed-rail [data-panel]').forEach(b => { b.classList.toggle('on', b.dataset.panel === panel); b.setAttribute('aria-selected', b.dataset.panel === panel); });
  let h = '';
  if (panel === 'proyecto') h = '<h3>Proyecto</h3>' + campo('Materia', '<input class="form-control form-control-sm" data-g="materia">') + campo('Tema', '<input class="form-control form-control-sm" data-g="tema">') +
    campo('Aprendizaje', '<textarea rows="3" class="form-control form-control-sm" data-g="aprendizaje"></textarea>') + campo('Versión', '<input class="form-control form-control-sm" data-g="version" style="max-width:100px">');
  else if (panel === 'narrativa') h = '<h3>Diseño narrativo</h3>' + campo('Tipo de video', '<select class="form-select form-select-sm" data-g="tipo">' + opts(TIPOS, st.tipo, t => t.nombre) + '</select>') +
    '<p class="small text-secondary mt-1">' + esc((TIPOS[st.tipo] || TIPOS.pizarra).desc) + '</p><button type="button" class="btn btn-sm btn-outline-secondary" id="ed-estr">Usar la estructura de este tipo</button>' +
    '<p class="small text-secondary mt-2 mb-0">Estructura: ' + esc((TIPOS[st.tipo] || TIPOS.pizarra).beats.join(' → ')) + '.</p>';
  else if (panel === 'estilo') h = '<h3>Estilo</h3>' + campo('Estilo visual', '<select class="form-select form-select-sm" data-g="estilo">' + opts(ESTILOS, st.estilo, (v, k) => ESTILO_NOM[k]) + '</select>') +
    '<div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" id="ed-blanco"' + (st.fondoBlanco ? ' checked' : '') + '><label class="form-check-label small" for="ed-blanco">Fondo blanco</label></div>' +
    campo('Paleta', '<select class="form-select form-select-sm" data-g="paleta">' + opts(PALETAS, st.paleta, p => p.nombre) + '</select>') +
    '<div id="ed-colores">' + st.colores.map((c, i) => '<div class="ve-color"><input type="color" value="' + esc(c[1]) + '" data-ci="' + i + '" aria-label="Color ' + (i + 1) + '"><input class="form-control form-control-sm" value="' + esc(c[0]) + '" data-cn="' + i + '" aria-label="Qué representa el color ' + (i + 1) + '"><button type="button" class="btn btn-sm btn-outline-secondary" data-cq="' + i + '" aria-label="Quitar color">×</button></div>').join('') + '</div>' +
    (st.colores.length < 8 ? '<button type="button" class="btn btn-sm btn-outline-secondary mt-1" id="ed-color-mas">+ color</button>' : '') +
    campo('Personaje (se repite igual en cada clip)', '<textarea rows="2" class="form-control form-control-sm" data-g="personaje" placeholder="Sofía, 16 años, cabello negro recogido, sudadera azul marino"></textarea>') +
    '<div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" id="ed-ingles"' + (st.ingles ? ' checked' : '') + '><label class="form-check-label small" for="ed-ingles">Términos de cámara también en inglés</label></div>';
  else if (panel === 'audio') h = '<h3>Audio</h3>' +
    campo('Narración en los prompts', '<select class="form-select form-select-sm" data-g="voz"><option value="propia">La grabo yo (recomendado)</option><option value="ia">Que la genere la IA</option><option value="ninguna">Sin narración</option></select>') +
    campo('Tono', '<select class="form-select form-select-sm" data-g="tono">' + opts(TONOS, st.tono, (v, k) => k.charAt(0).toUpperCase() + k.slice(1)) + '</select>') +
    campo('Música en los prompts', '<select class="form-select form-select-sm" data-g="musica"><option value="suave">Instrumental suave</option><option value="ninguna">Solo ambiente</option></select>') +
    '<hr><b class="small">Tu voz</b><p class="small text-secondary mb-1">Graba desde el cursor mientras corre el video, o carga un audio. Con audífonos no se cuela el sonido.</p>' +
    '<div class="d-flex flex-wrap gap-1"><button type="button" class="btn btn-sm ' + (grabando ? 'btn-danger' : 'btn-outline-danger') + '" id="ed-grabar">' + (grabando ? '■ Detener grabación' : '🎙️ Grabar desde el cursor') + '</button>' +
    '<label class="btn btn-sm btn-outline-secondary mb-0">Cargar audio<input type="file" accept="audio/*" id="ed-voz-arch" hidden></label></div>' +
    (st.vozArchivo ? '<p class="small mt-1 mb-0">🎙️ ' + esc(st.vozArchivo.nombre) + ' · ' + st.vozArchivo.dur.toFixed(1) + ' s desde ' + mmss(st.vozArchivo.offset || 0) + (urlDe(st.vozArchivo.id) ? '' : ' <b class="text-danger">(falta el archivo en este equipo)</b>') + ' <button type="button" class="btn btn-sm btn-outline-secondary" id="ed-voz-quita">Quitar</button></p>' : '') +
    rango('Volumen de tu voz', 'volVoz') +
    '<hr><b class="small">Música</b><div class="d-flex flex-wrap gap-1 mt-1"><label class="btn btn-sm btn-outline-secondary mb-0">Cargar música<input type="file" accept="audio/*" id="ed-mus-arch" hidden></label>' +
    (st.musicaArchivo ? '<button type="button" class="btn btn-sm btn-outline-secondary" id="ed-mus-quita">Quitar «' + esc(st.musicaArchivo.nombre) + '»</button>' : '') + '</div>' + rango('Volumen de la música', 'volMusica') + rango('Volumen de los clips', 'volVideo');
  else if (panel === 'medios') h = '<h3>Medios</h3><p class="small text-secondary mb-1">Videos e imágenes de tu equipo. Se quedan guardados solo en este navegador.</p>' +
    '<label class="btn btn-sm btn-primary mb-2">+ Cargar videos o imágenes<input type="file" accept="video/*,image/*" multiple id="ed-medios-arch" hidden></label>' +
    (st.medios.filter(m => m.tipo !== 'audio').map(m => '<div class="ed-medio"><span>' + (m.tipo === 'video' ? '🎞️' : '🖼️') + '</span><div><b>' + esc(m.nombre) + '</b><small>' + (m.tipo === 'video' ? m.dur.toFixed(1) + ' s · ' : '') + (m.w ? m.w + '×' + m.h : '') + (urlDe(m.id) ? '' : ' · falta el archivo') + '</small>' +
      '<span class="d-flex flex-wrap gap-1 mt-1"><button type="button" class="btn btn-sm btn-outline-secondary" data-mput="' + m.id + '">En la escena ' + (sel + 1) + '</button><button type="button" class="btn btn-sm btn-outline-secondary" data-mnew="' + m.id + '">Escena nueva</button><button type="button" class="btn btn-sm btn-outline-danger" data-mdel="' + m.id + '" aria-label="Quitar ' + esc(m.nombre) + '">×</button></span></div></div>').join('') || '<p class="small text-secondary">Aún no cargas archivos. Sin archivos, el editor arma un guion animado con tus escenas.</p>');
  else if (panel === 'exportar') { const tp = tipoExport();
    h = '<h3>Exportar</h3>' + (tp ? '<p class="small text-secondary mb-1">Tu navegador exporta en <b>' + (tp.indexOf('mp4') >= 0 ? 'MP4' : 'WebM') + '</b>. La exportación corre en tiempo real: un video de ' + mmss(total(st)) + ' tarda eso en grabarse. Deja esta pestaña al frente.</p>' : '<p class="small text-danger">Este navegador no puede grabar video (MediaRecorder). Usa Chrome, Edge, Firefox o Safari recientes.</p>') +
    campo('Calidad', '<select class="form-select form-select-sm" id="ed-cal"><option value="720"' + (st.exp.calidad === '720' ? ' selected' : '') + '>720p (rápido, ligero)</option><option value="1080"' + (st.exp.calidad === '1080' ? ' selected' : '') + '>1080p</option></select>') +
    '<div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" id="ed-exp-sub"' + (st.exp.subtitulos ? ' checked' : '') + '><label class="form-check-label small" for="ed-exp-sub">Subtítulos dentro del video</label></div>' +
    '<div class="form-check form-switch"><input class="form-check-input" type="checkbox" id="ed-exp-tx"' + (st.exp.textos ? ' checked' : '') + '><label class="form-check-label small" for="ed-exp-tx">Textos y fórmulas de cada escena</label></div>' +
    '<button type="button" class="btn btn-sm btn-primary mt-2" id="ed-exp"' + (tp ? '' : ' disabled') + '>' + (exportando ? '■ Detener' : '⏺ Exportar video') + '</button>' +
    '<div class="ve-med mt-2"><i id="ed-exp-barra"></i></div><p class="small text-secondary mt-1 mb-0" id="ed-exp-msg"></p>' +
    '<p class="small text-secondary mt-2 mb-0">También puedes descargar los subtítulos (.srt) en la pestaña «Voz y subtítulos» para tu editor.</p>'; }
  $('#ed-panel').innerHTML = h;
  document.querySelectorAll('#ed-panel [data-g]').forEach(el => { el.value = st[el.dataset.g] == null ? '' : st[el.dataset.g]; });
}
function campo(et, ctl) { return '<label class="ed-campo"><span>' + et + '</span>' + ctl + '</label>'; }
function rango(et, k) { return '<label class="ed-campo"><span>' + et + ' · <b data-rv="' + k + '">' + Math.round(st[k] * 100) + ' %</b></span><input type="range" class="form-range" min="0" max="1" step="0.05" value="' + st[k] + '" data-vol="' + k + '"></label>'; }

/* ---------- Propiedades del clip ---------- */
function pintaProps() {
  sel = Math.max(0, Math.min(sel, st.escenas.length - 1));
  const e = st.escenas[sel], T = tiempos(st), m = e.media ? st.medios.find(x => x.id === e.media.id) : null;
  const w = palabras(e.narracion), seg = Math.ceil(w / 2.5);
  let h = '<div class="ed-props-cab"><span class="ve-num" style="background:' + colorEsc(sel) + '">' + (sel + 1) + '</span><input class="form-control form-control-sm fw-bold" data-f="titulo" value="' + esc(e.titulo) + '" aria-label="Título de la escena">' +
    '<span class="mono small text-secondary">' + mmss(T[sel].t0) + '–' + mmss(T[sel].t1) + '</span></div>';
  if (e.media) {
    h += '<div class="ed-clipinfo">' + (e.media.tipo === 'video' ? '🎞️' : '🖼️') + ' <b>' + esc(e.media.nombre) + '</b>' + (urlDe(e.media.id) ? '' : ' <span class="text-danger">falta el archivo</span>') + ' <button type="button" class="btn btn-sm btn-outline-secondary" data-pa="sinmedio">Quitar</button></div>';
    if (e.media.tipo === 'video' && m) h += '<div class="ed-rec"><b class="small">✂ Recorte</b><div class="ve-grid2">' +
      '<label>Inicio (s)<input type="number" step="0.1" min="0" max="' + m.dur + '" class="form-control form-control-sm" data-f="inicio" value="' + (+e.inicio).toFixed(1) + '"></label>' +
      '<label>Fin (s)<input type="number" step="0.1" min="0" max="' + m.dur + '" class="form-control form-control-sm" data-f="fin" value="' + (+e.fin).toFixed(1) + '"></label></div>' +
      '<div class="ed-recbar" aria-hidden="true"><i style="left:' + (100 * e.inicio / m.dur) + '%;width:' + (100 * (e.fin - e.inicio) / m.dur) + '%"></i></div>' +
      '<div class="d-flex gap-1 mt-1"><button type="button" class="btn btn-sm btn-outline-secondary" data-pa="inicio-aqui">Inicio en el cursor</button><button type="button" class="btn btn-sm btn-outline-secondary" data-pa="fin-aqui">Fin en el cursor</button></div>' +
      '<div class="form-check form-switch mt-1"><input class="form-check-input" type="checkbox" data-f="silencio" id="ed-sil"' + (e.silencio ? ' checked' : '') + '><label class="form-check-label small" for="ed-sil">Silenciar el audio del clip</label></div></div>';
    h += '<div class="ve-grid2"><label>Encuadre<select class="form-select form-select-sm" data-f="encuadre"><option value="llenar"' + (e.encuadre === 'llenar' ? ' selected' : '') + '>Llenar (recorta orillas)</option><option value="ajustar"' + (e.encuadre === 'ajustar' ? ' selected' : '') + '>Ajustar (bordes blancos)</option></select></label></div>';
  }
  h += '<div class="ve-grid3"><label>Segundos<input type="number" min="1" max="120" step="0.5" class="form-control form-control-sm" data-f="duracion" value="' + e.duracion + '"' + (e.media && e.media.tipo === 'video' ? ' disabled title="La marca el recorte"' : '') + '></label>' +
    '<label>Plano<select class="form-select form-select-sm" data-f="plano">' + camOpts(PLANOS, e.plano) + '</select></label>' +
    '<label>Cámara<select class="form-select form-select-sm" data-f="mov">' + camOpts(MOVS, e.mov) + '</select></label></div>' +
    '<label class="ed-campo"><span>Transición de entrada</span><select class="form-select form-select-sm" data-f="transicion">' + opts(TRANSICIONES, e.transicion) + '</select></label>' +
    '<label class="ed-campo"><span>Qué se ve (una acción)</span><textarea rows="3" class="form-control form-control-sm" data-f="accion">' + esc(e.accion) + '</textarea></label>' +
    '<label class="ed-campo"><span>Narración · <b id="ed-nar-c" class="' + (seg > T[sel].d + 0.5 ? 'text-danger' : '') + '">' + w + ' palabras, unos ' + seg + ' s de ' + Math.round(T[sel].d) + '</b></span><textarea rows="3" class="form-control form-control-sm" data-f="narracion">' + esc(e.narracion) + '</textarea></label>' +
    '<div class="ve-grid2"><label>Texto o fórmula <span id="ed-tx-c" class="small"></span><input class="form-control form-control-sm" data-f="texto" value="' + esc(e.texto) + '"></label>' +
    '<label>Posición<select class="form-select form-select-sm" data-f="textoPos">' + opts(POSICIONES, e.textoPos, (v, k) => k.charAt(0).toUpperCase() + k.slice(1)) + '</select></label></div>' +
    '<label class="ed-campo"><span>Sonido o efecto</span><input class="form-control form-control-sm" data-f="sfx" value="' + esc(e.sfx) + '" placeholder="el marcador rechina suave en la pizarra"></label>' +
    '<div class="d-flex flex-wrap gap-1 mt-2"><button type="button" class="btn btn-sm btn-outline-secondary" data-pa="izq"' + (sel ? '' : ' disabled') + '>← Mover</button><button type="button" class="btn btn-sm btn-outline-secondary" data-pa="der"' + (sel < st.escenas.length - 1 ? '' : ' disabled') + '>Mover →</button></div>';
  $('#ed-props').innerHTML = h; contadorTexto();
}
function contadorTexto() { const e = st.escenas[sel], el = $('#ed-tx-c'); if (!el) return; const lim = LIMITE_TEXTO[st.formato] || 36, n = (e.texto || '').length;
  el.textContent = n ? '· ' + n + '/' + lim : ''; el.className = 'small ' + (n > lim ? 'text-danger fw-bold' : 'text-secondary'); }

/* ---------- Línea de tiempo ---------- */
const ETQ = 96;
function pintaLinea() {
  const T = tiempos(st), tot = total(st), W = ETQ + Math.max(tot * pps + 40, 300), h = HERRAMIENTAS[st.herramienta];
  let r = '<div class="tl-regla" id="tl-regla" style="width:' + W + 'px"><span class="tl-et"></span>';
  const paso = pps >= 14 ? 1 : pps >= 7 ? 5 : 10;
  for (let s = 0; s <= tot + 0.01; s += paso) r += '<i style="left:' + (ETQ + s * pps) + 'px" class="' + (s % (paso * 2) === 0 || paso >= 5 ? 'may' : '') + '">' + (s % (paso >= 5 ? paso : 5) === 0 ? mmss(s) : '') + '</i>';
  r += '</div>';
  const pista = (cls, et, cont) => '<div class="tl-pista ' + cls + '" style="width:' + W + 'px"><span class="tl-et">' + et + '</span>' + cont + '</div>';
  const blq = (i, cls, txt, extra, tit) => '<button type="button" class="tl-b ' + cls + (i === sel ? ' sel' : '') + '" data-s="' + i + '" style="left:' + (ETQ + T[i].t0 * pps) + 'px;width:' + Math.max(6, T[i].d * pps - 2) + 'px;' + (extra || '') + '" title="' + esc(tit || txt) + '">' + txt + '</button>';
  const vid = st.escenas.map((e, i) => blq(i, 'tl-v', '<b>' + (i + 1) + '</b> ' + (e.media ? (e.media.tipo === 'video' ? '🎞️ ' : '🖼️ ') : '') + esc(e.titulo), 'background:' + colorEsc(i), (i + 1) + '. ' + e.titulo + ' · ' + mmss(T[i].t0) + '–' + mmss(T[i].t1)).replace('</button>', '<span class="tl-asa" data-asa="' + i + '" aria-hidden="true"></span></button>')).join('');
  const trn = st.escenas.map((e, i) => e.transicion !== 'corte' ? '<span class="tl-tr" style="left:' + (ETQ + T[i].t0 * pps - 7) + 'px" title="' + esc(TRANSICIONES[e.transicion]) + '">' + ({ fundido: '◐', disolver: '◑', barrido: '⇢', zoom: '⤢' }[e.transicion]) + '</span>' : '').join('');
  const lim = LIMITE_TEXTO[st.formato] || 36;
  const txt = st.escenas.map((e, i) => e.texto ? blq(i, 'tl-t' + (e.texto.length > lim ? ' mal' : ''), esc(e.texto)) : '').join('');
  const nar = st.escenas.map((e, i) => e.narracion ? blq(i, 'tl-n' + (palabras(e.narracion) / T[i].d > 2.7 ? ' mal' : ''), '🗣️ ' + esc(e.narracion)) : '').join('');
  const sfx = st.escenas.map((e, i) => e.sfx ? blq(i, 'tl-s', '🔔 ' + esc(e.sfx)) : '').join('');
  const voz = st.vozArchivo ? '<span class="tl-b tl-a" style="left:' + (ETQ + (st.vozArchivo.offset || 0) * pps) + 'px;width:' + Math.max(6, st.vozArchivo.dur * pps) + 'px">🎙️ ' + esc(st.vozArchivo.nombre) + '</span>' : '';
  const mus = '<span class="tl-b tl-m" style="left:' + ETQ + 'px;width:' + Math.max(6, tot * pps - 2) + 'px">🎵 ' + esc(st.musicaArchivo ? st.musicaArchivo.nombre : (st.musica === 'ninguna' ? 'Solo ambiente' : 'Instrumental suave (en el prompt)')) + '</span>';
  let clips = '';
  if (h && h.tipo === 'clips') planClips(st, st.herramienta).forEach(c => { clips += '<span class="tl-b tl-c" style="left:' + (ETQ + c.t0 * pps) + 'px;width:' + Math.max(6, c.d * pps - 2) + 'px" title="Clip ' + c.n + ' · ' + c.op + ' s">' + c.n + '</span>'; });
  $('#ed-tl').style.width = W + 'px';
  $('#ed-tl').innerHTML = r + pista('', '🎞️ Video', vid + trn) + pista('', '🔤 Texto', txt) + pista('', '🗣️ Guion', nar) + pista('', '🎙️ Tu voz', voz) + pista('', '🔔 Sonido', sfx) + pista('', '🎵 Música', mus) +
    (clips ? pista('', '✍️ Clips IA', clips) : '') + '<div class="tl-cab" id="tl-cab" style="left:' + (ETQ + tAct * pps) + 'px"></div>';
  $('#ed-total').textContent = mmss(tot) + ' · ' + st.escenas.length + ' escenas' + (clips ? ' · ' + planClips(st, st.herramienta).length + ' clips de ' + h.nombre.split(' (')[0] : '');
}
function mueveCabeza() { const c = $('#tl-cab'); if (c) c.style.left = (ETQ + tAct * pps) + 'px';
  $('#ed-tiempo').textContent = mmss(tAct) + ' / ' + mmss(total(st)); }

/* ---------- Visor (lienzo): guion animado o tus clips ---------- */
function ajusteLienzo() { const v = st.formato === '9:16', q = exportando ? (st.exp.calidad === '1080' ? 1080 : 720) : 540;
  const w = v ? q : Math.round(q * 16 / 9), hh = v ? Math.round(q * 16 / 9) : q;
  if (lienzo.width !== w || lienzo.height !== hh) { lienzo.width = w; lienzo.height = hh; }
  $('#ed-lienzo-w').classList.toggle('vert', v); }
function envolver(c, texto, maxW) { const w = String(texto || '').split(/\s+/), L = []; let lin = '';
  w.forEach(p => { const pr = lin ? lin + ' ' + p : p; if (c.measureText(pr).width > maxW && lin) { L.push(lin); lin = p; } else lin = pr; }); if (lin) L.push(lin); return L; }
function caja(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
function movCam(e, p) { // transformación de cámara sobre imágenes y guion animado
  const k = ease(p); switch (e.mov) { case 'acerca': return { s: 1 + 0.12 * k, x: 0, y: 0 }; case 'aleja': return { s: 1.12 - 0.12 * k, x: 0, y: 0 };
    case 'paneo': case 'lateral': return { s: 1.1, x: (k - 0.5) * -0.08, y: 0 }; case 'grua': return { s: 1.1, x: 0, y: (0.5 - k) * -0.08 }; case 'orbita': return { s: 1.08, x: Math.sin(k * Math.PI) * 0.03, y: 0, r: (k - 0.5) * 0.04 };
    default: return { s: 1, x: 0, y: 0 }; } }
function dibuja(t) {
  if (!ctx) return; ajusteLienzo();
  const W = lienzo.width, H = lienzo.height, u = Math.min(W, H) / 100, { i, T, lt } = escenaEn(t), e = st.escenas[i], p = T[i].d ? lt / T[i].d : 0;
  ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  // entrada (transición)
  const te = reduceMov ? 1 : ease(lt / 0.6);
  let alfa = 1, dx = 0, zs = 1;
  if (e.transicion === 'fundido' || e.transicion === 'disolver') alfa = e.transicion === 'fundido' ? te : 0.25 + 0.75 * te;
  else if (e.transicion === 'barrido') dx = (1 - te) * W;
  else if (e.transicion === 'zoom') zs = 1.25 - 0.25 * te;
  ctx.globalAlpha = alfa; ctx.translate(W / 2 + dx, H / 2); ctx.scale(zs, zs); ctx.translate(-W / 2, -H / 2);
  const m = e.media && urlDe(e.media.id) ? elem(e.media.id, e.media.tipo) : null;
  if (m && (e.media.tipo === 'imagen' ? m.complete && m.naturalWidth : m.readyState >= 2)) {
    const mw = m.videoWidth || m.naturalWidth, mh = m.videoHeight || m.naturalHeight, f = e.encuadre === 'ajustar' ? Math.min(W / mw, H / mh) : Math.max(W / mw, H / mh);
    const cm = e.media.tipo === 'imagen' && !reduceMov ? movCam(e, p) : { s: 1, x: 0, y: 0 };
    ctx.save(); ctx.translate(W / 2 + cm.x * W, H / 2 + cm.y * H); if (cm.r) ctx.rotate(cm.r); ctx.scale(cm.s, cm.s);
    ctx.drawImage(m, -mw * f / 2, -mh * f / 2, mw * f, mh * f); ctx.restore();
  } else dibujaGuion(e, i, p, W, H, u);
  ctx.restore(); ctx.save();
  // texto en pantalla
  if (e.texto && (!exportando || st.exp.textos)) {
    const fs = (st.formato === '9:16' ? 6.4 : 5.2) * u; ctx.font = '700 ' + fs + 'px "Segoe UI", Roboto, Arial, sans-serif';
    const L = envolver(ctx, e.texto, W * 0.84), lh = fs * 1.25, bh = L.length * lh + fs * 0.8, bw = Math.min(W * 0.9, Math.max(...L.map(x => ctx.measureText(x).width)) + fs * 1.2);
    const y = e.textoPos === 'centro' ? (H - bh) / 2 : e.textoPos === 'abajo' ? H * 0.70 - bh : H * 0.08;
    ctx.globalAlpha = reduceMov ? 1 : ease((lt - 0.4) / 0.5);
    const mal = e.texto.length > (LIMITE_TEXTO[st.formato] || 36);
    ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.strokeStyle = !exportando && mal ? '#c92a2a' : (st.colores[0] ? st.colores[0][1] : '#1c7ed6'); ctx.lineWidth = u * 0.6;
    caja(ctx, (W - bw) / 2, y, bw, bh, u * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; L.forEach((x, k) => ctx.fillText(x, W / 2, y + fs * 0.4 + k * lh));
  }
  // subtítulos
  if (!exportando || st.exp.subtitulos) { const cu = cuesCache().find(c => t >= c.t0 && t < c.t1);
    if (cu) { const fs = (st.formato === '9:16' ? 4.6 : 3.6) * u; ctx.globalAlpha = 1; ctx.font = '600 ' + fs + 'px "Segoe UI", Roboto, Arial, sans-serif';
      const L = envolver(ctx, cu.texto, W * 0.86), lh = fs * 1.3, y0 = H * (st.formato === '9:16' ? 0.86 : 0.88) - L.length * lh;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      L.forEach((x, k) => { const w = ctx.measureText(x).width + fs * 0.8; ctx.fillStyle = 'rgba(15,23,42,.82)'; caja(ctx, (W - w) / 2, y0 + k * lh - fs * 0.12, w, lh, fs * 0.25); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(x, W / 2, y0 + k * lh + fs * 0.08); }); } }
  ctx.restore();
}
function dibujaGuion(e, i, p, W, H, u) { // cuadro de guion animado cuando la escena no tiene archivo
  const cm = reduceMov ? { s: 1, x: 0, y: 0 } : movCam(e, p);
  ctx.save(); ctx.translate(W / 2 + cm.x * W, H / 2 + cm.y * H); if (cm.r) ctx.rotate(cm.r); ctx.scale(cm.s, cm.s); ctx.translate(-W / 2, -H / 2);
  const col = st.colores.map(c => c[1]); const bw = W / Math.max(1, col.length);
  col.forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(k * bw, 0, bw + 1, u * 1.4); });
  ctx.fillStyle = colorEsc(i); ctx.font = '800 ' + 4.4 * u + 'px "Segoe UI", Roboto, Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const x0 = W * 0.08; ctx.fillText('Escena ' + (i + 1) + ' · ' + e.titulo, x0, H * 0.24, W * 0.84);
  ctx.fillStyle = '#475569'; ctx.font = '600 ' + 3 * u + 'px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('📷 ' + camara(e.plano, PLANOS) + ' · ' + camara(e.mov, MOVS), x0, H * 0.24 + 6 * u, W * 0.84);
  ctx.fillStyle = '#1e293b'; ctx.font = '400 ' + 3.6 * u + 'px "Segoe UI", Roboto, Arial, sans-serif';
  envolver(ctx, e.accion || 'Describe qué se ve en esta escena.', W * 0.84).slice(0, st.formato === '9:16' ? 9 : 5).forEach((x, k) => ctx.fillText(x, x0, H * 0.24 + 12 * u + k * 5 * u));
  ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = u * 0.4; ctx.setLineDash([u * 1.5, u * 1.2]); ctx.strokeRect(W * 0.05, H * 0.2, W * 0.9, H * 0.52); ctx.setLineDash([]);
  ctx.restore();
}
let _cues = null; const cuesCache = () => _cues || (_cues = cues(st));

/* ---------- Reproducción ---------- */
let raf = null, tPrev = 0, escActual = -1, AC = null, destGrab = null;
function audioCtx() { if (AC) return AC; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); destGrab = AC.createMediaStreamDestination(); return AC; }
const ganancias = {};
function conecta(m, id, volK) { const ac = audioCtx(); if (!ac || ganancias[id]) return; try { const src = ac.createMediaElementSource(m), g = ac.createGain(); src.connect(g); g.connect(ac.destination); g.connect(destGrab); ganancias[id] = { g, volK }; } catch (x) { /* ya conectado */ } }
function volumenes() { Object.keys(ganancias).forEach(id => { const o = ganancias[id]; o.g.gain.value = (st[o.volK] == null ? 1 : st[o.volK]) * (o.mute ? 0 : 1); }); }
function sincroniza(t, forzar) {
  const { i, T, lt } = escenaEn(t), e = st.escenas[i];
  Object.keys(ELEM).forEach(id => { const m = ELEM[id]; if (m.tagName === 'VIDEO' && !(e.media && e.media.id === id && e.media.tipo === 'video')) { try { m.pause(); } catch (x) { /* nada */ } } });
  if (e.media && e.media.tipo === 'video' && urlDe(e.media.id)) { const m = elem(e.media.id, 'video'); conecta(m, e.media.id, 'volVideo'); if (ganancias[e.media.id]) ganancias[e.media.id].mute = !!e.silencio;
    const quiero = (+e.inicio || 0) + lt; m.playbackRate = vel;
    if (forzar || Math.abs(m.currentTime - quiero) > 0.3) { try { m.currentTime = quiero; } catch (x) { /* aún sin datos */ } }
    if (jugando && m.paused) m.play().catch(() => {}); if (!jugando && !m.paused) m.pause(); }
  [['vozArchivo', 'volVoz'], ['musicaArchivo', 'volMusica']].forEach(([k, vk]) => { const a = st[k]; if (!a || !urlDe(a.id)) return; const m = elem(a.id, 'audio'); conecta(m, a.id, vk); m.playbackRate = vel;
    let quiero = t - (a.offset || 0); if (k === 'musicaArchivo' && a.dur) quiero = quiero % a.dur; const dentro = quiero >= 0 && quiero < (a.dur || 1e9) && !(grabando && k === 'vozArchivo');
    if (dentro && (forzar || Math.abs(m.currentTime - quiero) > 0.3)) { try { m.currentTime = quiero; } catch (x) { /* nada */ } }
    if (jugando && dentro && m.paused) m.play().catch(() => {}); if ((!jugando || !dentro) && !m.paused) m.pause(); });
  volumenes(); if (i !== escActual) { escActual = i; if (!exportando) marcaSel(i); }
}
function marcaSel(i) { if (i === sel) return; sel = i; document.querySelectorAll('.tl-b[data-s]').forEach(b => b.classList.toggle('sel', +b.dataset.s === i)); pintaProps(); pintaSalida(); }
function bucle(now) {
  const dt = Math.min(0.1, (now - tPrev) / 1000); tPrev = now; tAct += dt * vel;
  const tot = total(st); if (tAct >= tot) { tAct = tot; pausa(); if (exportando) terminaExport(); else if (grabando) paraGrabar(); dibuja(Math.max(0, tot - 0.001)); mueveCabeza(); return; }
  sincroniza(tAct, false); dibuja(tAct); mueveCabeza();
  if (exportando) { const b = $('#ed-exp-barra'); if (b) b.style.width = (100 * tAct / tot) + '%'; }
  raf = requestAnimationFrame(bucle);
}
function play() { if (jugando) return; if (tAct >= total(st) - 0.05) tAct = 0; jugando = true; const ac = audioCtx(); if (ac && ac.state === 'suspended') ac.resume();
  $('#ed-play').textContent = '⏸'; tPrev = performance.now(); sincroniza(tAct, true); raf = requestAnimationFrame(bucle); }
function pausa() { jugando = false; if (raf) cancelAnimationFrame(raf); raf = null; $('#ed-play').textContent = '▶'; sincroniza(tAct, true); }
function busca(t) { tAct = Math.max(0, Math.min(t, total(st))); sincroniza(tAct, true); dibuja(tAct); mueveCabeza(); }

/* ---------- Exportar (MediaRecorder) ---------- */
let rec = null, trozos = [];
function exporta() {
  if (exportando) { terminaExport(true); return; }
  const tipo = tipoExport(); if (!tipo || !lienzo.captureStream) { msgExp('Este navegador no puede grabar el lienzo.'); return; }
  pausa(); exportando = { tipo }; ajusteLienzo(); busca(0);
  const ac = audioCtx(); if (ac && ac.state === 'suspended') ac.resume();
  [st.vozArchivo, st.musicaArchivo].forEach((a, k) => { if (a && urlDe(a.id)) conecta(elem(a.id, 'audio'), a.id, k ? 'volMusica' : 'volVoz'); });
  st.escenas.forEach(e => { if (e.media && e.media.tipo === 'video' && urlDe(e.media.id)) conecta(elem(e.media.id, 'video'), e.media.id, 'volVideo'); });
  const flujo = lienzo.captureStream(30); if (destGrab) destGrab.stream.getAudioTracks().forEach(tr => flujo.addTrack(tr));
  trozos = []; rec = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: st.exp.calidad === '1080' ? 8e6 : 4e6 });
  rec.ondataavailable = ev => { if (ev.data && ev.data.size) trozos.push(ev.data); };
  rec.onstop = () => { const b = new Blob(trozos, { type: tipo.split(';')[0] }); if (exportando && exportando.cancelado) { msgExp('Exportación detenida.'); } else { bajar(nombreArchivo(tipo.indexOf('mp4') >= 0 ? 'mp4' : 'webm'), b); msgExp('Listo: se descargó ' + nombreArchivo(tipo.indexOf('mp4') >= 0 ? 'mp4' : 'webm') + ' (' + (b.size / 1048576).toFixed(1) + ' MB).'); }
    exportando = null; ajusteLienzo(); dibuja(tAct); pintaPanel(); };
  rec.start(500); msgExp('Grabando… no cambies de pestaña.'); pintaPanel(); play();
}
function terminaExport(cancelar) { if (!exportando) return; if (cancelar) exportando.cancelado = true; pausa(); try { rec && rec.state !== 'inactive' && rec.stop(); } catch (x) { exportando = null; } }
function msgExp(t) { const m = $('#ed-exp-msg'); if (m) m.textContent = t; }

/* ---------- Grabar tu voz ---------- */
let recVoz = null;
function grabaVoz() {
  if (grabando) { paraGrabar(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { alert('Este navegador no puede grabar audio.'); return; }
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(mic => {
    const tp = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(x => MediaRecorder.isTypeSupported(x)) || ''; const partes = [];
    recVoz = new MediaRecorder(mic, tp ? { mimeType: tp } : undefined); grabando = { t0: tAct, mic };
    recVoz.ondataavailable = ev => { if (ev.data.size) partes.push(ev.data); };
    recVoz.onstop = () => { mic.getTracks().forEach(x => x.stop()); const b = new Blob(partes, { type: (tp || 'audio/webm').split(';')[0] }), id = idNuevo(), t0 = grabando ? grabando.t0 : 0;
      grabando = null; URLS[id] = URL.createObjectURL(b); idb.put(id, b);
      leerDuracion(URLS[id], 'audio').then(info => { const dur = info.dur || Math.max(0.5, tAct - t0); if (st.vozArchivo) { idb.del(st.vozArchivo.id); delete ELEM[st.vozArchivo.id]; }
        st.vozArchivo = { id, nombre: 'Voz grabada ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }), tipo: 'audio', dur, offset: t0 }; cambio(true); }); };
    recVoz.start(); pintaPanel(); play();
  }).catch(() => alert('No se pudo usar el micrófono. Revisa el permiso del navegador.'));
}
function paraGrabar() { if (!grabando) return; pausa(); try { recVoz.stop(); } catch (x) { grabando = null; } pintaPanel(); }

/* ---------- Salida: prompts en vivo ---------- */
function pintaSalida() {
  _cues = null;
  const m = medidor(st); $('#ve-med-barra').style.width = m.pct + '%'; $('#ve-med-pct').textContent = m.pct + ' %';
  $('#ve-med-lista').innerHTML = m.ch.map(c => '<li class="' + (c[1] ? 'ok' : '') + '">' + (c[1] ? '✓ ' : '○ ') + esc(c[0]) + '</li>').join('');
  const av = revisar(st); $('#ve-avisos').innerHTML = av.length ? av.map(a => '<li class="' + a[0] + '">' + esc(a[1]) + '</li>').join('') : '<li class="ok">Todo en orden: nada se amontona y cada escena tiene su tiempo.</li>';
  const h = HERRAMIENTAS[st.herramienta] || HERRAMIENTAS.veo; let html = '';
  if (pesta === 'clip') {
    if (h.tipo === 'clips') { const cl = planClips(st, st.herramienta).filter(c => c.piezas.some(p => p.i === sel));
      html = '<p class="small text-secondary mb-2">Escena ' + (sel + 1) + ' → ' + cl.length + (cl.length === 1 ? ' clip' : ' clips') + ' de ' + esc(h.nombre) + '. ' + esc(h.nota) + '</p>' + cl.map(c => { const b = promptClip(st, c, st.herramienta, st.ingles); return bloque(b.cab, b.texto, 'c' + c.n); }).join(''); }
    else html = '<p class="small text-secondary mb-2">' + esc(h.nota) + '</p>' + salida(st).map((b, k) => bloque(b.cab, b.texto, 'a' + k)).join('');
  } else if (pesta === 'todos') { const bl = salida(st); html = '<p class="small text-secondary mb-2">' + bl.length + (bl.length === 1 ? ' bloque' : ' bloques') + ' para ' + esc(h.nombre) + '. La ficha de estilo se repite en cada clip para que las tomas combinen.</p>' + bl.map((b, k) => bloque(b.cab, b.texto, 'p' + k)).join(''); }
  else if (pesta === 'voz') html = bloque('Texto para grabar la narración', guionVoz(st), 'v') + bloque('Subtítulos (.srt)', srt(st), 's', true);
  else if (pesta === 'edicion') html = '<p class="small text-secondary mb-2">Decisiones de edición por escena: transición, texto, sonido y recorte. Sirve si terminas el video en otro editor.</p>' + bloque('Lista de edición', textosEdicion(st), 'x');
  else html = bloque('Prompt maestro para revisar el guion con un chatbot', promptMaestro(st), 'm');
  $('#ve-salida').innerHTML = html;
}
function bloque(cab, texto, id, srtBtn) {
  return '<div class="ve-bloque"><div class="ve-bloque-cab"><b>' + esc(cab) + '</b><span class="d-flex gap-1">' + (srtBtn ? '<button type="button" class="btn btn-sm btn-outline-secondary" data-bajar="srt">Descargar .srt</button>' : '') +
    '<button type="button" class="btn btn-sm btn-primary" data-copiar="' + id + '">Copiar</button></span></div><pre class="ve-pre" id="ve-o-' + id + '">' + esc(texto) + '</pre></div>';
}
function copiar(texto, btn) { const listo = () => { const o = btn.textContent; btn.textContent = '¡Copiado!'; setTimeout(() => { btn.textContent = o; }, 1400); };
  const viejo = () => { const t = document.createElement('textarea'); t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); listo(); } catch (e) { /* nada */ } t.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(listo, viejo); else viejo(); }
function bajar(nombre, datos, tipo) { const b = datos instanceof Blob ? datos : new Blob([datos], { type: tipo || 'text/plain;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b);
  a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
const nombreArchivo = ext => 'video-' + slug(st.tema) + ' v' + (st.version || '1.0') + '.' + ext;

/* ---------- Cambios ---------- */
let tSal = null;
function cambio(todo) { guardar(); _cues = null; if (todo) { pintaLinea(); pintaProps(); pintaPanel(); } else pintaLinea(); clearTimeout(tSal); tSal = setTimeout(pintaSalida, 140); if (!jugando) dibuja(tAct); mueveCabeza(); }
function pintaTodo() { document.querySelectorAll('.ed-seg [data-fmt]').forEach(b => b.classList.toggle('on', b.dataset.fmt === st.formato)); $('#ed-herr').value = st.herramienta;
  pintaPanel(); pintaProps(); pintaLinea(); pintaSalida(); dibuja(tAct); mueveCabeza(); }
function nuevaEscena(base) { const e = Object.assign({ titulo: 'Escena nueva', duracion: 6, plano: 'medio', mov: 'fija', accion: '', narracion: '', texto: '', transicion: 'corte', sfx: '', textoPos: 'arriba', encuadre: 'llenar' }, base || {}); return e; }
function ponMedio(i, id) { const m = st.medios.find(x => x.id === id); if (!m) return; const e = st.escenas[i]; e.media = { id: m.id, nombre: m.nombre, tipo: m.tipo };
  if (m.tipo === 'video') { e.inicio = 0; e.fin = Math.min(m.dur || e.duracion, m.dur ? m.dur : 9999); fijaMedia(e); } }

/* ---------- Eventos ---------- */
$('#ed-ejemplo').addEventListener('change', ev => { const ej = EJEMPLOS.find(x => x.id === ev.target.value); ev.target.value = ''; if (!ej) return;
  if (!confirm('¿Abrir el ejemplo «' + ej.nombre + '»? Se reemplazan las escenas actuales (tus archivos cargados se quedan en Medios).')) return;
  const keep = { herramienta: st.herramienta, medios: st.medios, formato: st.formato }; st = Object.assign(estadoDesde(ej), keep); sel = 0; busca(0); cambio(true); });
$('#ed-nuevo').addEventListener('click', () => { if (!confirm('¿Empezar un video nuevo? Se borra el guion de este equipo (tus archivos se quedan en Medios).')) return;
  const keep = { herramienta: st.herramienta, medios: st.medios, formato: st.formato }; st = Object.assign(estadoDesde({ materia: '', tema: '', aprendizaje: '', tipo: 'pizarra', estilo: 'pizarra', paleta: 'estadistica', escenas: escenasDeTipo('pizarra', '') }), keep); normaliza(st); sel = 0; busca(0); cambio(true); });
document.querySelector('.ed-seg').addEventListener('click', ev => { const b = ev.target.closest('[data-fmt]'); if (!b) return; st.formato = b.dataset.fmt; pintaTodo(); guardar(); });
$('#ed-herr').addEventListener('change', ev => { st.herramienta = ev.target.value; cambio(false); });
$('#ed-md').addEventListener('click', () => bajar(nombreArchivo('md'), todo(st), 'text/markdown;charset=utf-8'));
$('#ed-exp-top').addEventListener('click', () => { panel = 'exportar'; pintaPanel(); exporta(); });
document.querySelector('.ed-rail').addEventListener('click', ev => { const b = ev.target.closest('[data-panel]'); if (!b) return; panel = b.dataset.panel; pintaPanel(); });
const P = $('#ed-panel');
P.addEventListener('input', ev => { const t = ev.target;
  if (t.dataset.g) { st[t.dataset.g] = t.value; if (t.dataset.g === 'tipo') pintaPanel(); cambio(false); }
  else if (t.dataset.ci != null) { st.colores[+t.dataset.ci][1] = t.value; cambio(false); }
  else if (t.dataset.cn != null) { st.colores[+t.dataset.cn][0] = t.value; cambio(false); }
  else if (t.dataset.vol) { st[t.dataset.vol] = +t.value; const v = P.querySelector('[data-rv="' + t.dataset.vol + '"]'); if (v) v.textContent = Math.round(+t.value * 100) + ' %'; volumenes(); guardar(); } });
P.addEventListener('change', ev => { const t = ev.target;
  if (t.dataset.g === 'paleta') { st.colores = PALETAS[st.paleta].colores.map(c => c.slice()); pintaPanel(); cambio(false); }
  else if (t.dataset.g) { st[t.dataset.g] = t.value; if (t.dataset.g === 'tipo') pintaPanel(); cambio(false); }
  else if (t.id === 'ed-blanco') { st.fondoBlanco = t.checked; cambio(false); } else if (t.id === 'ed-ingles') { st.ingles = t.checked; cambio(false); }
  else if (t.id === 'ed-cal') { st.exp.calidad = t.value; guardar(); } else if (t.id === 'ed-exp-sub') { st.exp.subtitulos = t.checked; guardar(); } else if (t.id === 'ed-exp-tx') { st.exp.textos = t.checked; guardar(); }
  else if (t.id === 'ed-medios-arch') { Promise.all([...t.files].map(agregarArchivo)).then(ms => { ms.filter(Boolean).forEach(m => st.medios.push(m)); cambio(true); }); }
  else if (t.id === 'ed-voz-arch' && t.files[0]) agregarArchivo(t.files[0]).then(m => { if (!m) return; m.offset = 0; st.vozArchivo = m; cambio(true); });
  else if (t.id === 'ed-mus-arch' && t.files[0]) agregarArchivo(t.files[0]).then(m => { if (!m) return; st.musicaArchivo = m; cambio(true); }); });
P.addEventListener('click', ev => { const t = ev.target.closest('button'); if (!t) return;
  if (t.id === 'ed-estr') { if (!confirm('¿Reemplazar tus escenas por la estructura de «' + TIPOS[st.tipo].nombre + '»?')) return; st.escenas = escenasDeTipo(st.tipo, st.tema); normaliza(st); sel = 0; cambio(true); }
  else if (t.id === 'ed-color-mas') { st.colores.push(['nuevo color', '#495057']); pintaPanel(); cambio(false); }
  else if (t.dataset.cq != null) { st.colores.splice(+t.dataset.cq, 1); pintaPanel(); cambio(false); }
  else if (t.id === 'ed-grabar') grabaVoz();
  else if (t.id === 'ed-voz-quita') { idb.del(st.vozArchivo.id); st.vozArchivo = null; cambio(true); }
  else if (t.id === 'ed-mus-quita') { idb.del(st.musicaArchivo.id); st.musicaArchivo = null; cambio(true); }
  else if (t.id === 'ed-exp') exporta();
  else if (t.dataset.mput) { ponMedio(sel, t.dataset.mput); cambio(true); }
  else if (t.dataset.mnew) { st.escenas.splice(sel + 1, 0, nuevaEscena({ titulo: 'Clip ' + (st.escenas.length + 1) })); sel++; ponMedio(sel, t.dataset.mnew); cambio(true); }
  else if (t.dataset.mdel) { const id = t.dataset.mdel; if (!confirm('¿Quitar este archivo del editor?')) return; st.medios = st.medios.filter(m => m.id !== id); st.escenas.forEach(e => { if (e.media && e.media.id === id) delete e.media; }); idb.del(id); cambio(true); } });
const PR = $('#ed-props');
PR.addEventListener('input', ev => { const t = ev.target, f = t.dataset.f; if (!f) return; const e = st.escenas[sel];
  if (f === 'silencio') e.silencio = t.checked; else if (f === 'duracion') e.duracion = Math.max(1, +t.value || 6); else if (f === 'inicio' || f === 'fin') { e[f] = +t.value || 0; return; } else e[f] = t.value;
  if (f === 'narracion') { const w = palabras(e.narracion), s = Math.ceil(w / 2.5), d = tiempos(st)[sel].d, c = $('#ed-nar-c'); c.textContent = w + ' palabras, unos ' + s + ' s de ' + Math.round(d); c.className = s > d + 0.5 ? 'text-danger' : ''; }
  if (f === 'texto') contadorTexto(); cambio(false); });
PR.addEventListener('change', ev => { const t = ev.target, f = t.dataset.f; if (!f) return; const e = st.escenas[sel];
  if (f === 'inicio' || f === 'fin') { e[f] = +t.value || 0; fijaMedia(e); cambio(true); busca(tiempos(st)[sel].t0); }
  else if (t.tagName === 'SELECT') { e[f] = t.value; cambio(false); } else if (f === 'duracion') cambio(true); });
PR.addEventListener('click', ev => { const b = ev.target.closest('[data-pa]'); if (!b) return; const e = st.escenas[sel], a = b.dataset.pa, L = st.escenas, T = tiempos(st), lt = tAct - T[sel].t0;
  if (a === 'izq' && sel > 0) { [L[sel - 1], L[sel]] = [L[sel], L[sel - 1]]; sel--; }
  else if (a === 'der' && sel < L.length - 1) { [L[sel + 1], L[sel]] = [L[sel], L[sel + 1]]; sel++; }
  else if (a === 'sinmedio') delete e.media;
  else if (a === 'inicio-aqui' && lt > 0 && lt < T[sel].d) { e.inicio = +e.inicio + lt; fijaMedia(e); }
  else if (a === 'fin-aqui' && lt > 0 && lt < T[sel].d) { e.fin = +e.inicio + lt; fijaMedia(e); }
  cambio(true); });
$('#ed-mas').addEventListener('click', () => { st.escenas.splice(sel + 1, 0, nuevaEscena()); sel++; cambio(true); const a = PR.querySelector('[data-f="accion"]'); if (a) a.focus(); });
$('#ed-dup').addEventListener('click', () => { st.escenas.splice(sel + 1, 0, JSON.parse(JSON.stringify(st.escenas[sel]))); sel++; cambio(true); });
$('#ed-quita').addEventListener('click', () => { if (st.escenas.length <= 1) return; if (!confirm('¿Quitar la escena ' + (sel + 1) + ' «' + st.escenas[sel].titulo + '»?')) return; st.escenas.splice(sel, 1); sel = Math.max(0, sel - 1); cambio(true); });
$('#ed-dividir').addEventListener('click', () => { const { i, T, lt } = escenaEn(tAct), e = st.escenas[i];
  if (lt < 1 || T[i].d - lt < 1) { alert('Pon el cursor de la línea de tiempo dentro de la escena, a más de un segundo de sus orillas.'); return; }
  const a = JSON.parse(JSON.stringify(e)), b = JSON.parse(JSON.stringify(e)), w = String(e.narracion || '').split(/\s+/).filter(Boolean), k = Math.round(w.length * lt / T[i].d);
  a.narracion = w.slice(0, k).join(' '); b.narracion = w.slice(k).join(' '); b.titulo = e.titulo + ' (2)'; b.transicion = 'corte';
  if (e.media && e.media.tipo === 'video') { a.fin = +e.inicio + lt; b.inicio = +e.inicio + lt; fijaMedia(a); fijaMedia(b); } else { a.duracion = +lt.toFixed(1); b.duracion = +(T[i].d - lt).toFixed(1); }
  st.escenas.splice(i, 1, a, b); sel = i + 1; cambio(true); });
$('#ed-zm').addEventListener('click', () => { pps = Math.max(3, pps / 1.4); pintaLinea(); });
$('#ed-zp').addEventListener('click', () => { pps = Math.min(40, pps * 1.4); pintaLinea(); });
$('#ed-play').addEventListener('click', () => { if (exportando) return; jugando ? pausa() : play(); });
$('#ed-ini').addEventListener('click', () => busca(0));
$('#ed-ant').addEventListener('click', () => { const { i, T } = escenaEn(tAct); const j = tAct - T[i].t0 > 0.5 ? i : Math.max(0, i - 1); busca(T[j].t0); marcaSel(j); });
$('#ed-sig').addEventListener('click', () => { const { i, T } = escenaEn(tAct); const j = Math.min(T.length - 1, i + 1); busca(T[j].t0); marcaSel(j); });
$('#ed-vel').addEventListener('change', ev => { vel = +ev.target.value || 1; sincroniza(tAct, true); });
/* línea de tiempo: elegir, mover el cursor y estirar la escena */
const TL = $('#ed-tl');
let arrastre = null;
TL.addEventListener('pointerdown', ev => {
  const asa = ev.target.closest('.tl-asa');
  if (asa) { const i = +asa.dataset.asa, e = st.escenas[i]; arrastre = { i, x0: ev.clientX, d0: tiempos(st)[i].d, fin0: +e.fin || 0 }; asa.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
  const b = ev.target.closest('.tl-b[data-s]'); const r = TL.getBoundingClientRect(), t = (ev.clientX - r.left - ETQ) / pps;
  if (ev.target.closest('.tl-et')) return;
  if (b) { const i = +b.dataset.s; if (i !== sel) { sel = i; pintaProps(); pintaSalida(); document.querySelectorAll('.tl-b[data-s]').forEach(x => x.classList.toggle('sel', +x.dataset.s === i)); } }
  if (t >= 0) { busca(t); arrastre = { cursor: true }; TL.setPointerCapture(ev.pointerId); }
});
TL.addEventListener('pointermove', ev => { if (!arrastre) return;
  if (arrastre.cursor) { const r = TL.getBoundingClientRect(); busca((ev.clientX - r.left - ETQ) / pps); return; }
  const e = st.escenas[arrastre.i], dd = (ev.clientX - arrastre.x0) / pps;
  if (e.media && e.media.tipo === 'video') { e.fin = arrastre.fin0 + dd; fijaMedia(e); } else e.duracion = Math.max(1, Math.round((arrastre.d0 + dd) * 2) / 2);
  pintaLinea(); });
const sueltaTL = () => { if (arrastre && !arrastre.cursor) cambio(true); arrastre = null; };
TL.addEventListener('pointerup', sueltaTL); TL.addEventListener('pointercancel', sueltaTL);
/* salida */
$('#ve-tabs').addEventListener('click', ev => { const b = ev.target.closest('[data-p]'); if (!b) return; pesta = b.dataset.p;
  document.querySelectorAll('#ve-tabs [data-p]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); }); pintaSalida(); });
$('#ve-salida').addEventListener('click', ev => { const c = ev.target.closest('[data-copiar]'); if (c) { copiar($('#ve-o-' + c.dataset.copiar).textContent, c); return; }
  if (ev.target.closest('[data-bajar="srt"]')) bajar(nombreArchivo('srt'), srt(st)); });
/* teclado: espacio reproduce; flechas cambian de escena (fuera de los campos) */
document.addEventListener('keydown', ev => { if (!raiz.offsetParent || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (ev.code === 'Space') { ev.preventDefault(); $('#ed-play').click(); } else if (ev.key === 'ArrowRight' && ev.altKey) $('#ed-sig').click(); else if (ev.key === 'ArrowLeft' && ev.altKey) $('#ed-ant').click(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !exportando && !grabando) { pausa(); guardar(); } });

pintaTodo(); restaurarMedios();
})();
