/* ===== Estudio de videos con IA · v1.0.0 · 01-ene-2027 (vertical 9:16 por defecto) =====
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
      E('La ventana', 14, 'pov', 'acerca', 'Se escriben las líneas que crean un JFrame, le dan tamaño y lo hacen visible.', 'JFrame es la ventana. Le damos tamaño y la hacemos visible.', 'JFrame ventana = new JFrame("Colores");'),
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
      E('La solución paso a paso', 16, 'medio', 'fija', 'La fórmula se arma por partes: combinaciones de 4 en 2, luego las potencias, luego el producto.', 'Hay seis maneras de escoger las dos correctas. Seis por un dieciseisavo por nueve dieciseisavos da cincuenta y cuatro entre doscientos cincuenta y seis.', 'P(X=2) = 6 · (1/16) · (9/16) = 54/256'),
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
    piezas.forEach(p => { if (!cur || cur.d + p.d > h.max + 1e-9) { cur = { piezas: [], d: 0, t0: p.t0 }; clips.push(cur); } cur.piezas.push(p); cur.d += p.d; });
  } else piezas.forEach(p => clips.push({ piezas: [p], d: p.d, t0: p.t0 }));
  clips.forEach((c, k) => { c.n = k + 1; c.op = h.ops.find(o => o >= c.d - 1e-9) || h.max; });
  return clips;
}

/* ---------- Armado de prompts ---------- */
function fichaEstilo(st) {
  const L = [];
  L.push('Estilo: ' + (ESTILOS[st.estilo] || ESTILOS.plano2d) + '.');
  if (st.fondoBlanco) L.push('Fondo blanco limpio y luminoso, con buen contraste.');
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
  if (st.textoModo === 'ia' && palabras(e.texto) <= 4) return 'Texto en pantalla, grande y legible: "' + e.texto + '".';
  return 'Deja un recuadro blanco vacío y limpio en la parte superior para agregar el texto después, en edición.';
}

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
    L.push('');
    if (st.voz === 'ia' && p.narracion) L.push('Diálogo:', '- Narrador (español de México, ' + (TONOS[st.tono] || TONOS.cercano) + '): "' + p.narracion + '"');
    else L.push(audioLinea(st, ''));
    L.push('', '(En la herramienta elige seconds = ' + clip.op + ')');
    return { cab, texto: L.join('\n') };
  }
  // runway y kling: una sola frase larga por clip
  const tx = textoLinea(st, p.e);
  L.push(cap(camara(p.e.mov, MOVS, ingles)) + ', ' + camara(p.e.plano, PLANOS, ingles) + ': ' + p.e.accion.replace(/\.$/, '') + parte + '. ' +
    'Estilo ' + (ESTILOS[st.estilo] || ESTILOS.plano2d) + (st.fondoBlanco && !/fondo blanco/.test(ESTILOS[st.estilo] || '') ? ', fondo blanco limpio' : '') + '. ' +
    'Colores: ' + paletaTexto(st) + '.' + (st.personaje ? ' Personaje: ' + st.personaje + '.' : '') + (tx ? ' ' + tx : ''));
  if (clave === 'kling') L.push(audioLinea(st, p.narracion));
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
  st.escenas.forEach((e, i) => L.push((i + 1) + '. ' + e.titulo + ' (' + mmss(T[i].t0) + '–' + mmss(T[i].t1) + ', ' + Math.round(T[i].d) + ' s): ' + e.accion + (e.texto ? ' Fórmula o texto: ' + e.texto : '')));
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
function srt(st) {
  const T = tiempos(st), out = []; let n = 1;
  st.escenas.forEach((e, i) => {
    const frases = String(e.narracion || '').match(/[^.!?¿¡]+[.!?]*|[¿¡][^?!]+[?!]/g);
    if (!frases) return; const trozos = []; frases.map(f => f.trim()).filter(Boolean).forEach(f => { const w = f.split(/\s+/);
      for (let k = 0; k < w.length; k += 12) trozos.push(w.slice(k, k + 12).join(' ')); });
    const totalW = trozos.reduce((a, s) => a + palabras(s), 0) || 1; let t = T[i].t0;
    trozos.forEach(s => { const d = T[i].d * palabras(s) / totalW; out.push(n++ + '\n' + srtT(t) + ' --> ' + srtT(t + d) + '\n' + s + '\n'); t += d; });
  });
  return out.join('\n');
}
function textosEdicion(st) { const T = tiempos(st); return st.escenas.map((e, i) => e.texto ? mmss(T[i].t0) + ' → ' + e.texto : '').filter(Boolean).join('\n') || '(Sin textos en pantalla)'; }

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
  });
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
  L.push('## Voz', '', '```', guionVoz(st), '```', '', '## Textos para el editor', '', '```', textosEdicion(st), '```', '', '## Subtítulos (.srt)', '', '```', srt(st), '```', '', 'Autor: Pedro Nequiz · 2026');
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

function estadoDesde(ej) {
  return { version: '1.0', materia: ej.materia, tema: ej.tema, aprendizaje: ej.aprendizaje, tipo: ej.tipo, estilo: ej.estilo, paleta: ej.paleta,
    colores: PALETAS[ej.paleta].colores.map(c => c.slice()), fondoBlanco: true, formato: ej.formato || '9:16', herramienta: 'veo', ingles: true,
    voz: 'propia', tono: 'cercano', musica: 'suave', textoModo: 'edicion', personaje: ej.personaje || '', escenas: ej.escenas.map(e => Object.assign({}, e)) };
}
function escenasDeTipo(tipo, tema) {
  const b = (TIPOS[tipo] || TIPOS.pizarra).beats, d = Math.max(6, Math.round(60 / b.length));
  return b.map((t, i) => E(t, d, i === 0 || i === b.length - 1 ? 'general' : 'medio', i === 0 ? 'fija' : (i === b.length - 1 ? 'aleja' : 'acerca'), '',
    i === b.length - 1 ? '¿Qué harías tú con lo que acabas de ver?' : ''));
}

const API = { HERRAMIENTAS, TIPOS, ESTILOS, PLANOS, MOVS, PALETAS, EJEMPLOS, planClips, promptClip, promptNotebook, promptAvatar, promptManim,
  promptMaestro, guionVoz, srt, textosEdicion, revisar, medidor, todo, salida, estadoDesde, escenasDeTipo, tiempos, total, mmss, slug };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (typeof document === 'undefined') return;
window.VideoEstudio = API;

/* =====================================================================
   Interfaz
   ===================================================================== */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = 'aula-video-estudio';
const raiz = $('#estudio'); if (!raiz) return;
let st;
try { st = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { st = null; }
if (!st || !Array.isArray(st.escenas)) st = estadoDesde(EJEMPLOS[0]);

const opts = (obj, sel, nom) => Object.keys(obj).map(k => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(nom ? nom(obj[k], k) : obj[k]) + '</option>').join('');

function llenarFijos() {
  $('#ve-ejemplo').innerHTML = '<option value="">Elige un ejemplo…</option>' + EJEMPLOS.map(e => '<option value="' + e.id + '">' + esc(e.nombre) + '</option>').join('');
  $('#ve-tipo').innerHTML = opts(TIPOS, st.tipo, t => t.nombre);
  $('#ve-estilo').innerHTML = opts(ESTILOS, st.estilo, (v, k) => ESTILO_NOMBRE[k]);
  $('#ve-paleta').innerHTML = opts(PALETAS, st.paleta, p => p.nombre);
  $('#ve-herr').innerHTML = opts(HERRAMIENTAS, st.herramienta, h => h.nombre);
  $('#ve-tono').innerHTML = opts(TONOS, st.tono, (v, k) => k.charAt(0).toUpperCase() + k.slice(1));
}
function volcar() {
  ['materia', 'tema', 'aprendizaje', 'personaje', 'version'].forEach(k => { const el = $('#ve-' + k); if (el) el.value = st[k] || ''; });
  $('#ve-tipo').value = st.tipo; $('#ve-estilo').value = st.estilo; $('#ve-paleta').value = st.paleta; $('#ve-herr').value = st.herramienta;
  $('#ve-tono').value = st.tono; $('#ve-formato').value = st.formato; $('#ve-voz').value = st.voz; $('#ve-musica').value = st.musica;
  $('#ve-texto').value = st.textoModo; $('#ve-blanco').checked = !!st.fondoBlanco; $('#ve-ingles').checked = !!st.ingles;
  $('#ve-tipo-desc').textContent = (TIPOS[st.tipo] || TIPOS.pizarra).desc;
  pintaColores(); pintaEscenas(); salidaDiferida();
}
function pintaColores() {
  $('#ve-colores').innerHTML = st.colores.map((c, i) => '<div class="ve-color"><input type="color" value="' + esc(c[1]) + '" data-i="' + i + '" aria-label="Color ' + (i + 1) + '">' +
    '<input type="text" class="form-control form-control-sm" value="' + esc(c[0]) + '" data-n="' + i + '" aria-label="Qué representa el color ' + (i + 1) + '">' +
    '<button type="button" class="btn btn-sm btn-outline-secondary" data-q="' + i + '" aria-label="Quitar color">×</button></div>').join('') +
    (st.colores.length < 8 ? '<button type="button" class="btn btn-sm btn-outline-secondary mt-1" id="ve-color-mas">+ color</button>' : '');
}
function opcionesCam(tabla, sel) { return Object.keys(tabla).map(k => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(tabla[k][0]) + '</option>').join(''); }
function pintaEscenas() {
  const T = tiempos(st);
  $('#ve-escenas').innerHTML = st.escenas.map((e, i) => '<div class="ve-esc" data-e="' + i + '">' +
    '<div class="ve-esc-top"><span class="ve-num" style="background:' + colorEsc(i) + '">' + (i + 1) + '</span>' +
    '<input class="form-control form-control-sm fw-bold" data-f="titulo" value="' + esc(e.titulo) + '" aria-label="Título de la escena ' + (i + 1) + '">' +
    '<span class="ve-t mono" id="ve-t' + i + '">' + mmss(T[i].t0) + '–' + mmss(T[i].t1) + '</span></div>' +
    '<div class="ve-grid">' +
    '<label>Segundos<input type="number" min="2" max="120" step="1" class="form-control form-control-sm" data-f="duracion" value="' + esc(e.duracion) + '"></label>' +
    '<label>Plano<select class="form-select form-select-sm" data-f="plano">' + opcionesCam(PLANOS, e.plano) + '</select></label>' +
    '<label>Cámara<select class="form-select form-select-sm" data-f="mov">' + opcionesCam(MOVS, e.mov) + '</select></label></div>' +
    '<label class="w-100">Qué se ve (una acción)<textarea rows="2" class="form-control form-control-sm" data-f="accion">' + esc(e.accion) + '</textarea></label>' +
    '<label class="w-100">Narración<textarea rows="2" class="form-control form-control-sm" data-f="narracion">' + esc(e.narracion) + '</textarea></label>' +
    '<label class="w-100">Texto o fórmula en pantalla <span class="text-secondary">(se agrega en edición)</span><input class="form-control form-control-sm" data-f="texto" value="' + esc(e.texto) + '"></label>' +
    '<div class="ve-esc-bot"><button type="button" class="btn btn-sm btn-outline-secondary" data-a="sube" aria-label="Subir escena"' + (i ? '' : ' disabled') + '>↑</button>' +
    '<button type="button" class="btn btn-sm btn-outline-secondary" data-a="baja" aria-label="Bajar escena"' + (i < st.escenas.length - 1 ? '' : ' disabled') + '>↓</button>' +
    '<button type="button" class="btn btn-sm btn-outline-secondary" data-a="dup">Duplicar</button>' +
    '<button type="button" class="btn btn-sm btn-outline-danger" data-a="quita">Quitar</button></div></div>').join('');
}
const COLS = ['#1c7ed6', '#2b8a3e', '#e8590c', '#7048e8', '#c2255c', '#0e7490', '#a8327a', '#5c940d', '#1864ab', '#d9480f'];
const colorEsc = i => COLS[i % COLS.length];

let pesta = 'prompts', tSalida = null;
function salidaDiferida() { clearTimeout(tSalida); tSalida = setTimeout(pintaSalida, 160); guardar(); }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(st)); } catch (e) { /* sin espacio */ } }

function pintaSalida() {
  const tot = total(st), T = tiempos(st);
  st.escenas.forEach((e, i) => { const el = $('#ve-t' + i); if (el) el.textContent = mmss(T[i].t0) + '–' + mmss(T[i].t1); });
  // medidor
  const m = medidor(st);
  $('#ve-med-barra').style.width = m.pct + '%'; $('#ve-med-pct').textContent = m.pct + ' %';
  $('#ve-med-lista').innerHTML = m.ch.map(c => '<li class="' + (c[1] ? 'ok' : '') + '">' + (c[1] ? '✓ ' : '○ ') + esc(c[0]) + '</li>').join('');
  // línea de tiempo
  $('#ve-linea').innerHTML = st.escenas.map((e, i) => '<button type="button" class="ve-seg" data-s="' + i + '" style="flex:' + T[i].d + ';background:' + colorEsc(i) + '" title="' + esc((i + 1) + '. ' + e.titulo + ' · ' + mmss(T[i].t0) + '–' + mmss(T[i].t1)) + '"><span>' + (i + 1) + '</span></button>').join('');
  $('#ve-total').textContent = mmss(tot) + ' · ' + st.escenas.length + ' escenas';
  $('#ve-pant').classList.toggle('vert', st.formato === '9:16');
  const h = HERRAMIENTAS[st.herramienta] || HERRAMIENTAS.veo;
  $('#ve-herr-nota').textContent = h.nota;
  // avisos
  const av = revisar(st);
  $('#ve-avisos').innerHTML = av.length ? av.map(a => '<li class="' + a[0] + '">' + esc(a[1]) + '</li>').join('') : '<li class="ok">Todo en orden para generar.</li>';
  // salida
  let html = '';
  if (pesta === 'prompts') {
    const bl = salida(st);
    if (h.tipo === 'clips') html += '<p class="small text-secondary mb-2">' + bl.length + ' clips para ' + esc(h.nombre) + '. Genera cada uno, elige la mejor toma y únelos en tu editor. La ficha de estilo se repite en cada clip para que se vean iguales.</p>';
    html += bl.map((b, k) => bloque(b.cab, b.texto, 'p' + k)).join('');
  } else if (pesta === 'voz') {
    html += '<p class="small text-secondary mb-2">Lee este texto para grabar tu voz; las marcas de tiempo dicen cuándo entra cada parte.</p>' + bloque('Texto para grabar la narración', guionVoz(st), 'v');
    html += bloque('Subtítulos (.srt)', srt(st), 's', true);
  } else if (pesta === 'edicion') {
    html += '<p class="small text-secondary mb-2">Agrega estos textos y fórmulas en tu editor (CapCut, Canva, Clipchamp o DaVinci Resolve), no en la IA de video.</p>' + bloque('Textos y fórmulas con su tiempo de entrada', textosEdicion(st), 'x');
  } else html += bloque('Prompt maestro para revisar el guion con un chatbot', promptMaestro(st), 'm');
  $('#ve-salida').innerHTML = html;
}
function bloque(cab, texto, id, srtBtn) {
  return '<div class="ve-bloque"><div class="ve-bloque-cab"><b>' + esc(cab) + '</b><span class="d-flex gap-1">' +
    (srtBtn ? '<button type="button" class="btn btn-sm btn-outline-secondary" data-bajar="srt">Descargar .srt</button>' : '') +
    '<button type="button" class="btn btn-sm btn-primary" data-copiar="' + id + '">Copiar</button></span></div><pre class="ve-pre" id="ve-o-' + id + '">' + esc(texto) + '</pre></div>';
}
function copiar(texto, btn) {
  const listo = () => { const o = btn.textContent; btn.textContent = '¡Copiado!'; setTimeout(() => { btn.textContent = o; }, 1400); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(listo, () => viejo());
  else viejo();
  function viejo() { const t = document.createElement('textarea'); t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); listo(); } catch (e) { /* nada */ } t.remove(); }
}
function bajar(nombre, texto, tipo) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo || 'text/plain;charset=utf-8' }));
  a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const nombreArchivo = ext => 'video-' + slug(st.tema) + ' v' + (st.version || '1.0') + '.' + ext;

/* Reproducción del guion (vista previa de tiempos) */
let rep = null;
function reproducir() {
  if (rep) { detener(); return; }
  const T = tiempos(st), tot = total(st), rapido = +$('#ve-vel').value || 1, t0 = performance.now();
  $('#ve-play').textContent = '■ Detener';
  const paso = () => {
    const t = (performance.now() - t0) / 1000 * rapido;
    if (t >= tot) { detener(); return; }
    const i = T.findIndex(x => t < x.t1);
    $('#ve-cabeza').style.left = (100 * t / tot) + '%';
    const e = st.escenas[i];
    $('#ve-pant').innerHTML = '<div class="ve-pant-t mono">' + mmss(t) + ' · escena ' + (i + 1) + '</div><div class="ve-pant-tit" style="color:' + colorEsc(i) + '">' + esc(e.titulo) + '</div>' +
      '<div class="ve-pant-acc">' + esc(e.accion || '—') + '</div>' + (e.texto ? '<div class="ve-pant-tx">' + esc(e.texto) + '</div>' : '') + '<div class="ve-pant-nar">«' + esc(e.narracion || '…') + '»</div>';
    document.querySelectorAll('.ve-seg').forEach((s, k) => s.classList.toggle('on', k === i));
    rep = requestAnimationFrame(paso);
  };
  rep = requestAnimationFrame(paso);
}
function detener() { if (rep) cancelAnimationFrame(rep); rep = null; $('#ve-play').textContent = '▶ Reproducir el guion'; $('#ve-cabeza').style.left = '0';
  document.querySelectorAll('.ve-seg').forEach(s => s.classList.remove('on')); }

/* Eventos */
function enlazar() {
  const campos = { materia: 'materia', tema: 'tema', aprendizaje: 'aprendizaje', personaje: 'personaje', version: 'version' };
  Object.keys(campos).forEach(k => $('#ve-' + k).addEventListener('input', ev => { st[campos[k]] = ev.target.value; salidaDiferida(); }));
  $('#ve-tipo').addEventListener('change', ev => { st.tipo = ev.target.value; $('#ve-tipo-desc').textContent = TIPOS[st.tipo].desc; salidaDiferida(); });
  $('#ve-tipo-esc').addEventListener('click', () => { if (!confirm('¿Reemplazar tus escenas por la estructura de «' + TIPOS[st.tipo].nombre + '»?')) return;
    st.escenas = escenasDeTipo(st.tipo, st.tema); pintaEscenas(); salidaDiferida(); });
  [['estilo', 'estilo'], ['herr', 'herramienta'], ['tono', 'tono'], ['formato', 'formato'], ['voz', 'voz'], ['musica', 'musica'], ['texto', 'textoModo']]
    .forEach(([id, k]) => $('#ve-' + id).addEventListener('change', ev => { st[k] = ev.target.value; salidaDiferida(); }));
  $('#ve-blanco').addEventListener('change', ev => { st.fondoBlanco = ev.target.checked; salidaDiferida(); });
  $('#ve-ingles').addEventListener('change', ev => { st.ingles = ev.target.checked; salidaDiferida(); });
  $('#ve-paleta').addEventListener('change', ev => { st.paleta = ev.target.value; st.colores = PALETAS[st.paleta].colores.map(c => c.slice()); pintaColores(); salidaDiferida(); });
  $('#ve-colores').addEventListener('input', ev => { const t = ev.target;
    if (t.dataset.i != null) st.colores[+t.dataset.i][1] = t.value; if (t.dataset.n != null) st.colores[+t.dataset.n][0] = t.value; salidaDiferida(); });
  $('#ve-colores').addEventListener('click', ev => { const t = ev.target;
    if (t.id === 've-color-mas') { st.colores.push(['nuevo color', '#495057']); pintaColores(); salidaDiferida(); }
    else if (t.dataset.q != null) { st.colores.splice(+t.dataset.q, 1); pintaColores(); salidaDiferida(); } });
  $('#ve-escenas').addEventListener('input', ev => { const t = ev.target, box = t.closest('.ve-esc'); if (!box || !t.dataset.f) return;
    const e = st.escenas[+box.dataset.e]; e[t.dataset.f] = t.dataset.f === 'duracion' ? num(t.value, 6) : t.value; salidaDiferida(); });
  $('#ve-escenas').addEventListener('change', ev => { const t = ev.target, box = t.closest('.ve-esc'); if (!box || !t.dataset.f || t.tagName !== 'SELECT') return;
    st.escenas[+box.dataset.e][t.dataset.f] = t.value; salidaDiferida(); });
  $('#ve-escenas').addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const i = +b.closest('.ve-esc').dataset.e, a = b.dataset.a, L = st.escenas;
    if (a === 'sube' && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]];
    else if (a === 'baja' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
    else if (a === 'dup') L.splice(i + 1, 0, Object.assign({}, L[i]));
    else if (a === 'quita') { if (L.length <= 1) return; L.splice(i, 1); }
    pintaEscenas(); salidaDiferida(); });
  $('#ve-mas').addEventListener('click', () => { st.escenas.push(E('Escena nueva', 8, 'medio', 'fija', '', '')); pintaEscenas(); salidaDiferida();
    const u = document.querySelector('.ve-esc:last-child textarea'); if (u) u.focus(); });
  $('#ve-repartir').addEventListener('click', () => { const obj = +prompt('¿Cuántos segundos quieres que dure el video?', Math.round(total(st)));
    if (!(obj > 0)) return; const tot = total(st); st.escenas.forEach(e => { e.duracion = Math.max(2, Math.round(num(e.duracion, 6) * obj / tot)); }); pintaEscenas(); salidaDiferida(); });
  $('#ve-ejemplo').addEventListener('change', ev => { const ej = EJEMPLOS.find(x => x.id === ev.target.value); if (!ej) return;
    const h = st.herramienta; st = estadoDesde(ej); st.herramienta = h; llenarFijos(); volcar(); ev.target.value = ''; });
  $('#ve-nuevo').addEventListener('click', () => { if (!confirm('¿Empezar un video en blanco? Se borra el guion actual de este equipo.')) return;
    st = estadoDesde({ materia: '', tema: '', aprendizaje: '', tipo: 'pizarra', estilo: 'pizarra', paleta: 'estadistica', escenas: escenasDeTipo('pizarra', '') }); llenarFijos(); volcar(); });
  $('#ve-tabs').addEventListener('click', ev => { const b = ev.target.closest('[data-p]'); if (!b) return; pesta = b.dataset.p;
    document.querySelectorAll('#ve-tabs [data-p]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); }); pintaSalida(); });
  $('#ve-salida').addEventListener('click', ev => { const c = ev.target.closest('[data-copiar]'); if (c) { copiar($('#ve-o-' + c.dataset.copiar).textContent, c); return; }
    if (ev.target.closest('[data-bajar="srt"]')) bajar(nombreArchivo('srt'), srt(st)); });
  $('#ve-bajar').addEventListener('click', () => bajar(nombreArchivo('md'), todo(st), 'text/markdown;charset=utf-8'));
  $('#ve-play').addEventListener('click', reproducir);
  $('#ve-linea').addEventListener('click', ev => { const s = ev.target.closest('.ve-seg'); if (!s) return; const el = document.querySelector('.ve-esc[data-e="' + s.dataset.s + '"]');
    if (el) { el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); el.classList.add('brilla'); setTimeout(() => el.classList.remove('brilla'), 1200); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { detener(); guardar(); } });
}

llenarFijos(); volcar(); enlazar();
})();
