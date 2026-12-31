/* Código de cibernetica-computacion2.html, separado del HTML para que el navegador lo guarde y no lo vuelva a compilar en cada visita. Autor: Pedro Nequiz · 2026 */
const R = String.raw;
/* ---------- Fragmentos de código para reactivos ---------- */
const C_MAYOR3_G = R`import _____(a)_____;
public _____(b)_____ MayorDeTresNumeros {
    public static void main(String[] args) _____(c)_____
        Scanner teclado = new _____(d)_____(System.in);
        // Solicitar los tres números al usuario
        System.out.print("Ingrese el primer número: ");
        _____(e)_____ num1 = teclado.nextInt();
        System.out.print("Ingrese el segundo número: ");
        int num2 = teclado.nextInt();
        _____(f)_____
        int num3 = teclado.nextInt();
        int mayor;
        if (num1 >= num2 && num1 >= num3) {
            mayor = num1;
        } else if (num2 >= num1 && num2 >= num3) {
            mayor = num2;
        } else {
            _____(g)_____
        }
        _____(h)_____
        System.out.println("El número mayor es: " + mayor);
        teclado.close();
    _____(i)_____
}`;
const C_PERSONA = R`class Persona {
    private _____(a)_____;
    public void _____(b)_____ {
        this.nombre = nombre;
    }
    public _____(c)_____ {
        return nombre;
    }
}
public class Main {
    public static void main(String[] args) {
        Persona persona1 = new Persona();
        _____(d)_____
        System.out.println("El nombre es: " + _____(e)_____
    }
}`;
const C_TECLEA = R`import java.util._____(a)_____;
public class TecleaNombre {
    public static void main(String[] args) {
        Scanner teclado = new Scanner(_____(b)_____);
        String nombre;
        int edad;
        System.out.println("Teclea tu nombre: ");
        nombre = teclado._____(c)_____();
        System.out.println("Ingresa tu edad: ");
        edad = teclado._____(d)_____();
        System.out.println("Hola " + nombre + ", tu edad es: " + edad);
    }
}`;
const C_MAYOR3 = R`        int mayor;
        _____(a)_____ (num1 >= num2 && num1 >= num3) {
            mayor = num1;
        } _____(b)_____ (num2 >= num1 && num2 >= num3) {
            mayor = num2;
        } _____(c)_____ {
            mayor = num3;
        }`;
const C_EDAD = R`public class MenorMayor {
    public static void main(String[] args)
    {
        int edad;
        Scanner teclado = new Scanner(System.in);
        System.out.print("Ingresa tu edad: ");
        edad = teclado.nextInt();
        _____(a)_____ (edad >= 18)
        _____(b)_____
            System.out.print("Eres mayor de edad");
        } _____(c)_____ {
            System.out.print("Eres menor de edad"); }
    _____(d)_____
}`;
const C_APROB = R`        double calificacion = teclado.nextDouble();
        _____(a)_____ (calificacion >= 6.0) _____(b)_____
            System.out.println("El estudiante ha aprobado.");
        } _____(c)_____ {
            System.out.println("El estudiante ha reprobado.");
        _____(d)_____
        teclado.close();
    _____(e)_____
}`;
const C_CALC = R`        if (opcion >= 1 && opcion <= 4) {
            // ...lectura de num1 y num2...
            _____(a)_____ (opcion) {
                case 1:
                    System.out.println("Resultado: " + (num1 + num2));
                    break;
                _____(b)_____ 2:
                    System.out.println("Resultado: " + (num1 - num2));
                    break;
                case 3:
                    System.out.println("Resultado: " + (num1 * num2));
                    _____(c)_____;
                _____(d)_____ 4:
                    if (num2 != 0) {
                        System.out.println("Resultado: " + (num1 / num2));
                    } else {
                        System.out.println("Error: No se puede dividir entre 0.");
                    }
                    _____(e)_____;
            }`;
const C_DOWHILE = R`        int sum = 0, count = 0, num;
        _____(a)_____ {
            System.out.print("Ingresa un número positivo (negativo para terminar): ");
            num = teclado.nextInt();
            if (num >= 0) {
                sum += num;
                count++;
            }
        } _____(b)_____ (num >= 0);`;
const C_ESTUD = R`class Estudiante _____(a)_____ Persona {
    private ArrayList<Materia> materias;
    public _____(b)_____(String nombre) {
        _____(c)_____(nombre);
        this.materias = new ArrayList<>();
    }
    public void agregarMateria(_____(d)_____ materia) {
        materias.add(materia);
    }
    public void mostrarMaterias() {
        for (Materia materia : materias) {
            System.out.println(materia.getNombre() + " - Profesor: "
                + materia.getProfesor().getNombre()
                + " | Calificación: " + materia._____(e)_____());
        }
    }
}`;
const C_COMP = R`import javax.swing.*;
public class EjercicioComponentes {
    public static void main(String[] args) {
        // Crear un campo de texto para ingresar un nombre
        __(a)__ nombre = new __(a)__ ("Ingrese su nombre");
        // Crear un área de texto para escribir una dirección
        __(b)__ direccion = new __(b)__ (5, 20);
        // Crear una lista desplegable con opciones de países
        String[] paises = {"Colombia", "Argentina", "México", "España"};
        __(c)__ <String> pais = new __(c)__ (paises);
    }
}`;
const C_POSTRE_IF = R`if (postreSeleccionado.equals("Pastel")) { precio = 5; }
if (postreSeleccionado.equals("Helado")) { precio = 30; }
if (postreSeleccionado.equals("Galleta")) { precio = 15; }
if (postreSeleccionado.equals("Flan")) { precio = 40; }`;
const C_SETGET = R`a)  public int getCalificacion() { return calificacion; }
    public void setCalificacion(int numero) { this.calificacion = new numero; }

b)  public int getCalificacion() { return calificacion; }
    public void setCalificacion(int numero) { this.calificacion = numero; }

c)  public int getCalificacion(int numero) { return calificacion; }
    public void setCalificacion() { this.calificacion = numero; }

d)  public int getCalificacion() { this.calificacion; }
    public void setCalificacion(int numero) { this.calificacion = numero; }`;

const MOCK_POSTRES = `<div class="jframe" style="max-width:520px"><div class="bar"><span class="ic"></span>Selecciona tu postre<span class="ctl">—&nbsp;□&nbsp;✕</span></div><div class="body" style="font-size:.8rem;display:grid;gap:6px">
<div>Elige un postre: ○ Helado ○ Duraznos en almíbar ◉ Fresas con crema <b style="color:var(--rojo)">← I</b></div>
<div>Elige tus toppings: ☑ Chispas de chocolate <b style="color:var(--rojo)">← II</b> ☐ Nuez ☑ Lechera</div>
<div class="hrow"><span class="swbtn">Confirmar Pedido</span><b style="color:var(--rojo)">← III</b><span class="swfield" style="flex:1">Tu postre: Fresas con crema…</span></div>
<div style="text-align:right"><b style="color:var(--rojo)">IV → la ventana completa</b></div></div></div>`;
const MOCK_3VENT = `<div class="hrow" style="align-items:flex-start">
<div><div class="mono small">1</div><div class="jframe" style="width:140px"><div class="bar"><span class="ic"></span><span class="ctl">— □ ✕</span></div><div class="body" style="height:80px;display:grid;place-items:center;color:#3a57c4;font-family:var(--f-mono);font-size:.75rem">Computacion</div></div></div>
<div><div class="mono small">2</div><div class="jframe" style="width:140px"><div class="bar"><span class="ic"></span>Ejemplo<span class="ctl">— □ ✕</span></div><div class="body" style="height:80px"></div></div></div>
<div><div class="mono small">3</div><div class="jframe" style="width:140px"><div class="bar"><span class="ic"></span><span class="ctl">— □ ✕</span></div><div class="body" style="height:80px;display:flex;align-items:flex-end;justify-content:flex-end"><span class="swbtn" style="font-size:.7rem">Finalizar</span></div></div></div></div>
<div class="small" style="margin-top:6px">a) JFrame: contiene todos los demás componentes; base de la ventana. · b) JButton: permite realizar una acción al hacer clic. · c) JLabel: muestra texto o imágenes estáticas.</div>`;
const rr = (w, a) => `<svg viewBox="0 0 400 400" style="width:180px;height:180px;background:#fff;border:1px solid var(--line);border-radius:6px"><g stroke="#e2e6ef">${[50,100,150,200,250,300,350].map(v=>`<line x1="${v}" y1="0" x2="${v}" y2="400"/><line x1="0" y1="${v}" x2="400" y2="${v}"/>`).join('')}</g><rect x="50" y="50" width="${w}" height="${w}" rx="${a/2}" fill="#0000ff"/><text x="4" y="14" font-size="14" fill="#586178">(0,0)</text></svg>`;

/* ---------- Banco de reactivos (Parte II) y autoevaluaciones (Parte I) ----------
   a = índice de la opción correcta (0 = A); nota = aclaración que se muestra al responder. */
const BANK = [
// ===== UNIDAD 1 =====
{id:"1.1.1",u:1,s:"Banco",q:"Son identificadores predefinidos que tienen un significado específico, generalmente corresponden a nombres de instrucciones del lenguaje y no se pueden utilizar como variables en un programa.",o:["Comentarios","Identificadores","Palabras reservadas","Sentencias"],a:2,e:"Las palabras reservadas (class, if, int, new…) tienen significado fijo para el compilador."},
{id:"1.1.2",u:1,s:"Banco",q:"Propiedad que, sin límite de longitud, es común a Métodos, Clases, Constantes y Variables:",o:["Sentencia","Operadores","Comentarios","Identificadores"],a:3,e:"Todos ellos se nombran con identificadores, que en Java no tienen límite de longitud."},
{id:"1.1.3",u:1,s:"Banco",q:"Es un tipo de error que, a la vista del programador, es invisible, ya que ocurre a causa de un programa mal diseñado:",o:["De denegación","Lógico","Inversor","Sintáctico"],a:1,e:"El error lógico compila y se ejecuta, pero produce resultados incorrectos. El sintáctico lo detecta el compilador."},
{id:"1.1.4",u:1,s:"Banco",q:"¿Qué símbolo es obligatorio para indicar el final de una instrucción o sentencia completa en Java?",o:["Punto y coma ( ; )","Dos puntos ( : )","Doble diagonal //","Llave de cierre }"],a:0,e:"Cada sentencia simple termina con punto y coma."},
{id:"1.1.5",u:1,s:"Banco",q:"¿Cuál de las siguientes opciones NO es un tipo de dato primitivo en Java, sino una clase para manejar cadenas de caracteres?",o:["int","double","boolean","String"],a:3,e:"String es una clase de java.lang; los 8 primitivos son byte, short, int, long, float, double, char y boolean."},
{id:"1.1.6",u:1,s:"Banco",q:"Para guardar la estatura (1.75) o un promedio (8.5), ¿qué tipo primitivo se utiliza?",o:["int","char","long","double"],a:3,e:"double almacena números reales con unos 15 dígitos de precisión."},
{id:"1.1.7",u:1,s:"Banco",q:"El método que debe existir dentro de alguna clase y que la JVM reconoce como punto de inicio de la ejecución es:",o:["El método getter","El método void","El método return","El método main()"],a:3,e:"public static void main(String[] args) es el punto de entrada."},
{id:"1.1.8",u:1,s:"Banco",q:'¿Qué muestra System.out.println("2025" + "2"); considerando que + concatena cadenas?',o:["2027","2025","20252","Error sintáctico"],a:2,e:"Ambos operandos son String, así que + los une: \"20252\"."},
{id:"1.1.9",u:1,s:"Banco",q:"La sintaxis de un comentario de una sola línea en Java comienza con:",o:["/*","//","#","/**"],a:1,e:"/* … */ es multilínea y /** … */ es Javadoc. # no es comentario en Java."},
{id:"1.1.10",u:1,s:"Banco",q:"Palabras con función especial que definen la estructura del código y controlan el flujo, y que no pueden usarse como nombres de variables, clases o métodos:",o:["Comentarios","Atributos","Sentencias","Palabras reservadas"],a:3,e:"Son las palabras reservadas o keywords."},
{id:"1.1.11",u:1,s:"Banco",q:"¿Cuáles afirmaciones describen reglas correctas para identificadores válidos en Java?",list:["I. Deben comenzar con un dígito.","II. No pueden contener espacios ni acentos.","III. Java sí distingue entre mayúsculas y minúsculas.","IV. No pueden ser una palabra reservada.","V. Tienen un límite estricto de 15 caracteres."],o:["I, II y III","I, III y V","II, III y IV","I, II y IV"],a:2,e:"No pueden iniciar con dígito y no tienen límite de longitud (4 a 15 es solo recomendación).",nota:"Precisión: Java técnicamente acepta letras acentuadas (Unicode) y el signo $ en identificadores; la regla «sin acentos» es una buena práctica del curso."},
{id:"1.2.12",u:1,s:"Banco",q:"Es una propiedad de los objetos que lo distingue de los demás, dentro de la programación orientada a objetos.",o:["Identidad","Métodos","Atributo","Comportamiento"],a:0,e:"La identidad hace único a cada objeto aunque tenga los mismos valores que otro."},
{id:"1.2.13",u:1,s:"Banco",q:"Recurso de programación que sirve para crear objetos, en virtud de que describe sus datos y sus acciones:",o:["Clase","Lenguaje","Declaración","Identificador"],a:0,e:"La clase es la plantilla de atributos y métodos."},
{id:"1.2.14",u:1,s:"Banco",q:"El mecanismo de la POO que protege los datos de una clase evitando accesos no autorizados se logra al usar la palabra reservada:",o:["public","protected","private","default"],a:2,e:"private oculta el atributo; se accede mediante getters y setters (encapsulamiento)."},
{id:"1.2.15",u:1,s:"Banco",q:"Propiedad de la POO que muestra solo lo necesario del objeto y oculta los detalles, definiendo atributos y métodos esenciales:",o:["Abstracción","Instanciación","Herencia","Polimorfismo"],a:0,e:"Abstraer es quedarse con lo esencial de la entidad."},
{id:"1.3.16",u:1,s:"Banco",q:"¿Cuál es el método que permite obtener el valor de un atributo privado desde fuera de la clase?",o:["setter","super","getter","main"],a:2,e:"El getter (método de acceso) devuelve el valor."},
{id:"1.3.17",u:1,s:"Banco",q:"Elige la forma correcta de declarar los métodos set y get.",code:C_SETGET,o:["a","b","c","d"],a:1,e:"En b) el getter devuelve el atributo y el setter asigna el parámetro."},
{id:"1.3.18",u:1,s:"Banco",q:"El uso de Métodos representa una ventaja en la programación, porque…",o:["Los nombres con los que se nombran no son palabras reservadas.","Aceptan nombres de personas o cosas del entorno del usuario.","El código se reutiliza y facilita que los programas sean modulares.","Son componentes autónomos que pueden recibir parámetros numéricos."],a:2,e:"Modularidad y reutilización son las dos ventajas que señala la guía."},
{id:"1.3.19",u:1,s:"Banco",q:"El método especial para modificar o asignar el valor de un atributo privado comienza, por convención, con el prefijo:",o:["set","this","new","get"],a:0,e:"setNombre, setEdad… (es convención, no obligación del compilador)."},
{id:"1.4.20",u:1,s:"Banco",q:"Es la clase que permite la entrada de datos (interacción entre el usuario y el programa):",o:["Clase principal","Clase de datos","Método System.in","Clase Scanner"],a:3,e:"Scanner de java.util. System.in es el flujo de entrada que recibe, no una clase ni un método."},
{id:"1.4.21",u:1,s:"Banco",q:"Ordena los segmentos para instanciar un objeto de la clase Scanner:",list:["i) new","ii) nombre_objeto","iii) Scanner(System.in)","iv) Scanner","v) ="],o:["[ii] [v] [iv] [i] [iii]","[iii] [ii] [v] [i] [iv]","[iv] [v] [i] [ii] [iii]","[iv] [ii] [v] [i] [iii]"],a:3,e:"Scanner nombre_objeto = new Scanner(System.in);"},
{id:"G1.1-a",u:1,s:"Guía",q:"Autoevaluación 1.1 · Relaciona: I Comentarios, II Bibliotecas, III Identificadores, IV Palabras reservadas, V Sentencias, VI Tipos primitivos, VII Bloque de código, VIII Operadores, IX Expresiones.",list:["a) Símbolos que realizan una operación sobre valores","b) Instrucciones que realizan una acción","c) Palabras con significado especial","d) Clases reutilizables, p. ej. java.util.Scanner","e) Instrucciones entre llaves","f) Texto que el compilador ignora","g) Nombres de variables, métodos o clases","h) int, double, boolean, char","j) Secuencia de operadores, variables y métodos que devuelve un valor"],o:["I:a II:c III:d IV:e V:g VI:f VII:d VIII:b IX:j","I:j II:i III:g IV:c V:b VI:a VII:e VIII:d IX:e","I:i II:a III:c IV:b V:j VI:h VII:e VIII:b IX:d","I:f II:d III:g IV:c V:b VI:h VII:e VIII:a IX:j"],a:3,e:"Cada concepto con su definición directa; i) es un distractor."},
{id:"G1.1-b",u:1,s:"Guía",q:"Autoevaluación 1.1 · Completa el programa que identifica el mayor de tres números.",list:["1 int · 2 class · 3 Scanner · 4 // Mostrar el resultado · 5 java.util.Scanner","6 { · 7 } · 8 nextInt · 9 mayor = num3 · 10 System.out.print(\"Ingrese el tercer número: \");"],code:C_MAYOR3_G,o:["a:5 b:2 c:6 d:3 e:1 f:10 g:9 h:4 i:7","a:1 b:3 c:5 d:7 e:2 f:4 g:8 h:6 i:5","a:5 b:2 c:3 d:6 e:10 f:1 g:4 h:9 i:7","a:7 b:5 c:3 d:6 e:9 f:4 g:10 h:8 i:1"],a:0,e:"import java.util.Scanner; public class …; { ; new Scanner; int num1; print del tercer número; mayor = num3; comentario; } de main."},
{id:"G1.2",u:1,s:"Guía",q:"Autoevaluación 1.2 · ¿Clase (b) o Atributo (a)?",list:["I. Plantilla que define estructura y comportamiento de los objetos","II. Característica o propiedad de un objeto","III. Representa los datos que almacenan el estado de un objeto","IV. Define las características que hacen único a cada objeto","V. Es como un «plano» para crear objetos","VI. Variable que se declara dentro de una clase","VII. Los objetos se crean a partir de ella","VIII. También se conocen como variables de instancia o campos"],o:["I:a II:b III:b IV:a V:b VI:a VII:b VIII:a","I:b II:a III:a IV:a V:b VI:a VII:b VIII:a","I:a II:a III:a IV:b V:a VI:b VII:b VIII:a","I:b II:a III:b IV:a V:b VI:a VII:b VIII:a"],a:1,e:"Plantilla, plano y «se crean a partir de ella» son la clase; lo demás describe atributos."},
{id:"G1.3",u:1,s:"Guía",q:"Autoevaluación 1.3 · Completa el programa Persona (setter y getter).",list:["1 persona1.setNombre(\"Ana\");  2 String getNombre()  3 String nombre;  4 persona1.getNombre());  5 setNombre(String nombre)"],code:C_PERSONA,o:["a:5 b:3 c:1 d:4 e:2","a:3 b:5 c:2 d:1 e:4","a:3 b:4 c:1 d:2 e:5","a:5 b:3 c:1 d:2 e:4"],a:1,e:"private String nombre; public void setNombre(String nombre); public String getNombre(); se asigna \"Ana\" y luego se imprime con el getter."},
{id:"G1.4-a",u:1,s:"Guía",q:"Autoevaluación 1.4 · Relaciona: I Scanner, II nextInt, III nextDouble, IV nextLine, V setValor, VI getValor.",list:["a) Obtiene el valor de un atributo","b) Lee un párrafo completo","c) Asigna un valor a un atributo","d) Lee un entero","e) Lee un decimal","f) Clase que lee datos de teclado o archivos","g) Lee una línea completa"],o:["I:f II:d III:e IV:g V:c VI:a","I:f II:e III:a IV:b V:c VI:d","I:f II:e III:d IV:c V:b VI:a","I:a II:c III:e IV:g V:b VI:d"],a:0,e:"nextLine lee una línea (no un párrafo); b) es distractor."},
{id:"G1.4-b",u:1,s:"Guía",q:"Autoevaluación 1.4 · Completa TecleaNombre.",list:["1 nextLine · 2 nextInt · 3 System.in · 4 nextDouble · 5 Scanner"],code:C_TECLEA,o:["a:2 b:1 c:3 d:5","a:4 b:1 c:2 d:3","a:5 b:3 c:1 d:2","a:4 b:5 c:2 d:1"],a:2,e:"import java.util.Scanner; new Scanner(System.in); nextLine() para el nombre; nextInt() para la edad."},
// ===== UNIDAD 2 =====
{id:"2.1.1",u:2,s:"Banco",q:"Completa para que el programa identifique al mayor de tres números.",list:["1 else · 2 else if · 3 if · 4 } · 5 {"],code:C_MAYOR3,o:["a:3 b:1 c:3","a:5 b:3 c:1","a:3 b:2 c:1","a:5 b:1 c:3"],a:2,e:"a) if, b) else if, c) else."},
{id:"2.1.2",u:2,s:"Banco",q:"Completa el programa que determina si eres mayor o menor de edad.",list:["1 else · 2 if · 3 } · 4 { · 5 else if"],code:C_EDAD,o:["a:3 b:1 c:3 d:4","a:4 b:3 c:1 d:2","a:3 b:2 c:1 d:4","a:2 b:4 c:1 d:3"],a:3,e:"if (edad >= 18) { … } else { … } y se cierra el main con }."},
{id:"2.1.3",u:2,s:"Banco",q:"Completa el programa que determina si un estudiante aprueba o reprueba.",list:["1 { · 2 if · 3 } · 4 else · 5 if else · 6 else if"],code:C_APROB,o:["a:3 b:1 c:3 d:4 e:2","a:2 b:1 c:4 d:3 e:3","a:3 b:2 c:1 d:4 e:3","a:2 b:4 c:1 d:3 e:3"],a:1,e:"if ( … ) { … } else { … } } — «if else» no existe en Java."},
{id:"2.2.4",u:2,s:"Banco",q:"Completa la calculadora con la estructura de selección.",list:["1 else if · 2 case · 3 switch · 4 break · 5 if · 6 else"],code:C_CALC,o:["a:3 b:2 c:4 d:2 e:4","a:2 b:1 c:4 d:3 e:3","a:3 b:2 c:1 d:4 e:3","a:2 b:4 c:1 d:3 e:3"],a:0,e:"switch (opcion), case 2, break, case 4, break."},
{id:"2.3.5",u:2,s:"Banco",q:"¿Cuál es la sintaxis de la sentencia repetitiva for?",o:["for {inicialización; condición; incremento}","for (incremento; condición; inicialización)","for (inicialización; condición; incremento)","for [incremento; condición; inicialización]"],a:2,e:"Paréntesis y el orden inicialización; condición; actualización."},
{id:"2.3.6",u:2,s:"Banco",q:"¿Qué sucede si no se cumple inicialmente la condición de la sentencia for?",o:["Termina su ejecución.","Entra en un ciclo infinito.","No se ejecuta el ciclo.","Se detiene temporalmente."],a:2,e:"La condición se evalúa antes de la primera vuelta: el cuerpo se ejecuta 0 veces."},
{id:"2.3.7",u:2,s:"Banco",q:"¿Cuál es la diferencia principal entre un for y un while en Java?",o:["for solo se usa con números, while con booleanos.","for es preferible cuando se conoce el número de iteraciones.","while siempre itera al menos una vez.","Ambos son intercambiables sin efectos diferentes."],a:1,e:"Quien itera al menos una vez es do-while, no while."},
{id:"2.3.8",u:2,s:"Banco",q:"¿Cómo optimizarías un for para reducir iteraciones si conoces el rango de valores?",o:["Incrementando siempre de uno en uno.","Utilizando una estructura if en cada iteración.","Ajustando el valor de incremento y el límite superior.","Colocando la condición fuera del bloque del bucle."],a:2,e:"Por ejemplo, i += 2 para recorrer solo pares."},
{id:"2.3.9",u:2,s:"Banco",q:"¿Cuáles son los elementos que conforman un bucle for?",o:["Declaración, iteración, prueba, condición.","Inicio, fin, condición, incremento.","Inicio, declaración, final, comparación.","Inicialización, condición, actualización."],a:3,e:"Las tres partes del encabezado: inicialización; condición; actualización."},
{id:"2.4.10",u:2,s:"Banco",q:"Relaciona sobre el bucle while: I Inicialización, II Condición de entrada, III Bucle infinito, IV Incremento, V Salida del bucle.",list:["a. while (i <= 10)","b. Cuando la condición lógica sea falsa","c. No termina: no hay incremento o decremento","d. i = 0;","e. i==","f. i++"],o:["I:a II:c III:b IV:e V:d","I:d II:a III:c IV:f V:b","I:c II:a III:b IV:f V:e","I:a II:c III:e IV:b V:d"],a:1,e:"i = 0 inicializa; while (i <= 10) es la condición; i++ incrementa; se sale cuando la condición es falsa."},
{id:"2.5.11",u:2,s:"Banco",q:"Completa la estructura do-while del programa PromedioPositivos.",list:["1 { · 2 } · 3 while · 4 do"],code:C_DOWHILE,o:["a:1 b:2","a:2 b:1","a:3 b:2","a:4 b:3"],a:3,e:"do { … } while (num >= 0);"},
{id:"2.6.12",u:2,s:"Banco",q:"¿Qué es un arreglo en Java?",o:["Una variable que puede cambiar de tipo durante la ejecución.","Una secuencia de datos del mismo tipo almacenados bajo un solo nombre.","Un método para almacenar varios tipos de datos diferentes.","Un archivo externo que contiene datos."],a:1,e:"Mismo tipo, un nombre, acceso por índice."},
{id:"2.6.13",u:2,s:"Banco",q:"¿Qué índice tiene el primer elemento de un arreglo?",o:["0","1","-1","El valor que se le asigne"],a:0,e:"Los índices van de 0 a length − 1."},
{id:"2.6.14",u:2,s:"Banco",q:"Relaciona: I Declarar un arreglo unidimensional, II Acceder a un elemento, III Declarar uno bidimensional de 3×3, IV Inicializar uno de 3 enteros, V ¿Qué es un bidimensional?, VI Acceder a un elemento de una matriz.",list:["a. int[][] matriz = new int[3][3];","b. Espacio con filas y columnas","c. int[] arreglo = new int[5];","d. System.out.println(arreglo[])","e. int[] arreglo = new int[]{1, 2, 3}","f. System.out.println(arreglo[2]);","g. matriz[1][2]"],o:["I:c II:f III:a IV:e V:b VI:g","I:a II:f III:b IV:c V:g VI:d","I:b II:d III:e IV:f V:c VI:a","I:f II:a III:d IV:g V:b VI:c"],a:0,e:"d. no compila: arreglo[] sin índice."},
{id:"2.7.15",u:2,s:"Banco",q:"En la declaración int[] n = {10, 20, 30, 40, 50}; ¿qué valor tiene n[2]?",o:["10","20","30","40"],a:2,e:"n[0]=10, n[1]=20, n[2]=30."},
{id:"2.7.16",u:2,s:"Banco",q:"¿Cuál declara correctamente una matriz de enteros de 3 filas × 2 columnas?",o:["int matriz = new int[3,2];","int[][] matriz = new int[3][2];","int matriz[][] = new int[3,2];","int matriz[3][2] = new int[][];"],a:1,e:"Java usa un par de corchetes por dimensión; la coma no es válida."},
{id:"2.7.17",u:2,s:"Banco",q:"¿Cuál es una inicialización válida de una matriz de 2 filas × 3 columnas?",o:["int matriz = { {1, 2, 3}, {4, 5, 6} };","int[][] matriz = { {1, 2, 3}, {4, 5, 6} };","int[][] matriz = new int[2][3] { {1, 2, 3}, {4, 5, 6} };","int[][] matriz = new int[2,3] { {1, 2, 3}, {4, 5, 6} };"],a:1,e:"No se puede dar tamaño y lista inicializadora al mismo tiempo."},
{id:"2.7.18",u:2,s:"Banco",q:"Con int[][] matriz = { {10, 20, 30}, {40, 50, 60} }; ¿qué instrucción accede al valor 50?",o:["System.out.println(matriz[2][1]);","System.out.println(matriz[2,2]);","System.out.println(matriz[1][1]);","System.out.println(matriz(1)(1));"],a:2,e:"50 está en la fila 1, columna 1. matriz[2][1] lanzaría ArrayIndexOutOfBoundsException."},
{id:"2.8.19",u:2,s:"Banco",q:"¿Cuál es correcta para crear una matriz de 3 filas y 4 columnas?",o:["int matriz[3,4];","int matriz[][] = new int[3][4];","int matriz = new int(3)(4);","matriz int[3][4];"],a:1,e:"Los corchetes pueden ir después del nombre: int matriz[][]."},
{id:"2.8.20",u:2,s:"Banco",q:"Si una matriz tiene 2 filas y 3 columnas, ¿cuántos elementos contiene?",o:["5","6","4","8"],a:1,e:"2 × 3 = 6."},
// ===== UNIDAD 3 =====
{id:"3.1.1",u:3,s:"Banco",q:"¿Qué es el polimorfismo en Java?",o:["La capacidad de una clase para tener diferentes constructores en un mismo objeto.","La capacidad de una clase para tener diferentes usos de un mismo método.","La capacidad de una clase para tener diferentes variables en un mismo método.","La capacidad de una clase para tener diferentes atributos en un mismo objeto."],a:1,e:"Un mismo método con comportamientos distintos según el objeto."},
{id:"3.1.2",u:3,s:"Banco",q:"En Java, un constructor es un método que se debe llamar cuando se…",o:["destruye un objeto.","crea un objeto.","llama a otro método.","llama a un método estático."],a:1,e:"new invoca al constructor al crear el objeto."},
{id:"3.1.3",u:3,s:"Banco",q:"¿Qué es el polimorfismo de constructores en Java?",o:["Tener diferentes constructores con el mismo nombre.","Tener diferentes constructores con diferentes modificadores de acceso.","Tener diferentes constructores con diferentes tipos de retorno.","Tener diferentes constructores con diferentes parámetros."],a:3,e:"Los constructores se distinguen por su lista de parámetros. Los constructores no tienen tipo de retorno.",nota:"El nombre técnico de esto es sobrecarga de constructores."},
{id:"3.1.4",u:3,s:"Banco",q:"Se utiliza para indicar que un método de una subclase está sobrescribiendo un método de su superclase.",o:["extends","super","@Override","println();"],a:2,e:"@Override es una anotación verificada por el compilador."},
{id:"3.1.5",u:3,s:"Banco",q:"El método especial utilizado para crear e inicializar objetos de una clase se llama ________.",o:["constructor","método main","atributo","getter()"],a:0,e:"Tiene el mismo nombre de la clase."},
{id:"3.1.6",u:3,s:"Banco",q:"En Java, el polimorfismo permite que ________ puedan tener distintas implementaciones en las subclases.",o:["los métodos","los paquetes","las interfaces gráficas","los bucles"],a:0,e:"La subclase sobrescribe el método heredado."},
{id:"3.1.7",u:3,s:"Banco",q:"Ordena los pasos para implementar constructores con polimorfismo.",list:["I. Crear clases hijas que hereden de la clase padre.","II. Crear objetos de las clases hijas en main.","III. Crear una clase padre con un constructor que inicialice atributos.","IV. Llamar al constructor del padre desde las hijas usando super."],o:["III, I, IV, II","I, III, IV, II","IV, I, III, II","II, I, III, IV"],a:0,e:"Padre → hijas → super(...) → objetos en main."},
{id:"3.3.8",u:3,s:"Banco",q:"Relaciona cada segmento de código con su descripción.",list:["I. class Cliente { String nombre; }","II. public void facturar(Tienda t, double venta) { }","III. class Tienda { Cliente cliente; Producto producto; }","IV. public void comprar(Producto p, Cliente c) { }","V. class Producto { double precio; int stock; }","—","a) Método que asocia un Producto con un Cliente en una compra","b) Clase que almacena los productos disponibles","c) Clase que gestiona la relación entre Cliente y Producto","d) Clase que almacena información del Cliente","e) Método que asocia un Producto con su stock","f) Método que asocia las transacciones de ventas de la tienda"],o:["I:c II:a III:b IV:e V:f","I:d II:f III:c IV:a V:b","I:c II:a III:d IV:e V:b","I:d II:f III:c IV:a V:e"],a:1,e:"Cliente guarda datos del cliente; Tienda relaciona; comprar(p, c) asocia producto y cliente."},
{id:"3.3.9",u:3,s:"Banco",q:"En Java, un objeto puede enviar mensajes a otro objeto a través de ________.",o:["métodos","constructores","variables locales","variables públicas"],a:0,e:"Enviar un mensaje = invocar un método del otro objeto."},
{id:"3.3.10",u:3,s:"Banco",q:"¿Cuándo ocurre la comunicación entre clases?",o:["Cuando un objeto llama a un método de otro objeto.","Cuando se crean múltiples variables dentro de una clase.","Cuando se declaran todos los atributos como privados.","Cuando una clase no tiene constructor."],a:0,e:"Ej.: veterinaria.atenderMascota(mascota)."},
{id:"3.3.11",u:3,s:"Banco",q:"Selecciona los elementos que intervienen en la comunicación entre clases.",list:["I. Métodos","II. Objetos","III. Interfaces gráficas","IV. Atributos","V. Comentarios"],o:["I – II – IV","II – III – IV","I – III – V","I – IV – V"],a:0,e:"Objetos que llaman métodos y comparten atributos."},
{id:"3.4.12",u:3,s:"Banco",q:"Relaciona: I clase hija, II clase padre, III modificador que permite a las hijas acceder a atributos del padre, IV palabra para indicar herencia, V método que inicializa los atributos del padre desde la hija.",list:["a) protected","b) new","c) extends","d) subclase","e) super();","f) superclase"],o:["I:d II:f III:c IV:a V:e","I:f II:d III:a IV:c V:b","I:d II:f III:a IV:c V:e","I:f II:d III:b IV:c V:a"],a:2,e:"subclase, superclase, protected, extends, super()."},
{id:"3.4.13",u:3,s:"Banco",q:"¿Qué es la herencia en la programación orientada a objetos?",o:["Un mecanismo que permite que una clase hija reutilice atributos y métodos de una clase padre.","Un método especial para inicializar los objetos de una clase.","Una forma de declarar variables dentro de un método.","Un proceso que impide la reutilización del código."],a:0,e:"La opción B describe al constructor."},
{id:"3.4.14",u:3,s:"Banco",q:"La clase de la cual otra clase hereda atributos y métodos se llama ________.",o:["superclase","subclase","interfaz","objeto"],a:0,e:"También clase padre o clase base."},
{id:"3.4.15",u:3,s:"Banco",q:"Relaciona el ejemplo con su tipo: I Persona, II Estudiante, III GetPersona(), IV Materia.",list:["a) Subclase","b) Superclase","c) No es una clase","d) Clase independiente"],o:["I:b II:a III:c IV:d","I:a II:b III:d IV:c","I:d II:a III:c IV:b","I:b II:c III:a IV:d"],a:0,e:"GetPersona() es un método; Materia no hereda de Persona."},
{id:"3.5.16",u:3,s:"Banco",q:"Completa la clase Estudiante.",list:["1 getCalificacion · 2 extends · 3 Materia · 4 Estudiante · 5 String · 6 super"],code:C_ESTUD,o:["a:6 b:4 c:1 d:3 e:2","a:2 b:3 c:6 d:5 e:1","a:6 b:4 c:1 d:5 e:2","a:2 b:4 c:6 d:3 e:1"],a:3,e:"extends, constructor Estudiante, super(nombre), parámetro Materia, getCalificacion()."},
{id:"3.5.17",u:3,s:"Banco",q:"Ordena los pasos para implementar herencia en Java.",list:["I. Crear las clases hijas (subclases).","II. Definir los atributos y métodos comunes.","III. Crear la clase padre (superclase).","IV. Usar la palabra clave extends para heredar."],o:["I, II, III, IV","II, I, III, IV","III, II, I, IV","IV, I, II, III"],a:2,e:"Primero el padre con lo común, después las hijas con extends."},
{id:"3.5.18",u:3,s:"Banco",q:"Estudiante hereda de Persona los atributos nombre y edad y agrega promedio y número de cuenta. ¿Qué representa Persona?",o:["La superclase, ya que proporciona los atributos generales.","La subclase, ya que hereda los atributos de Estudiante.","Un objeto independiente sin relación.","Una clase abstracta sin atributos."],a:0,e:"Persona es la clase padre."},
{id:"3.5.19",u:3,s:"Banco",q:"Relaciona cada clase con su función en Gestión de Calificaciones: I Persona, II Estudiante, III Profesor, IV Materia.",list:["a. Atributos comunes como nombre y edad","b. Hereda de Persona y almacena calificaciones","c. Hereda de Persona y enseña una materia","d. Guarda la relación entre profesor y estudiante"],o:["I:a II:b III:c IV:d","I:b II:a III:d IV:c","I:d II:b III:a IV:c","I:c II:a III:b IV:d"],a:0,e:"Coincide con el diagrama de clases del aprendizaje 3.5."},
{id:"3.5.20",u:3,s:"Banco",q:"Selecciona tres características que identifican a la herencia en Java.",list:["I. Uso de la palabra extends","II. Creación de una clase hija","III. Eliminación de atributos comunes","IV. Reutilización de código"],o:["I – II – IV","I – III – IV","II – III – IV","I – II – III"],a:0,e:"La herencia no elimina atributos: los comparte."},
// ===== UNIDAD 4 =====
{id:"4.1.1",u:4,s:"Banco",q:"Generalmente, una GUI se monta sobre una ________, que funge como ________ principal con los componentes de la ________ ________ ________.",o:["interfaz · contenedor · interfaz · gráfica · de usuario","interfaz · contenedor · ventana · de usuario · gráfica","ventana · contenedor · interfaz · gráfica · de usuario","clase · interfaz · ventana · gráfica · de usuario"],a:2,e:"La ventana (JFrame) es el contenedor principal."},
{id:"4.1.2",u:4,s:"Banco",q:"Elige el orden correcto de la jerarquía de herencia de las clases (de la más específica a Object):",o:["Frame → Window → Component → Container → Object","Frame → Window → Container → Component → Object","Window → Frame → Container → Component → Object","Window → Frame → Component → Container → Object"],a:1,e:"Frame extiende Window, que extiende Container, que extiende Component, que extiende Object."},
{id:"4.1.3",u:4,s:"Banco",q:"«La clase Swing en Java ________ notablemente la dependencia de los primeros componentes nativos de Java con la plataforma».",o:["redujo","mejoró","omitió","despejó"],a:0,e:"Swing está escrita en Java (componentes ligeros)."},
{id:"4.1.4",u:4,s:"Banco",q:"Una GUI es la parte de los ______ conformada por todos los ______ ______, que propician la interacción ______–sistemas.",o:["gráficos · programas · elementos · usuarios","programas · elementos · gráficos · códigos","gráficos · elementos · códigos · usuarios","programas · elementos · gráficos · usuarios"],a:3,e:"Programas, elementos gráficos, usuarios."},
{id:"4.2.5",u:4,s:"Banco",q:"Elige el método que no pertenece a la clase JFrame:",o:["setVisible","setText","setTitle","setSize"],a:1,e:"setText es de JLabel, JButton o JTextField."},
{id:"4.2.6",u:4,s:"Banco",q:"Elige el parámetro correcto del método setVisible de JFrame:",o:["stringTitle","Boolean","Int Ancho","intOperation"],a:1,e:"setVisible(boolean b): true o false (tipo primitivo boolean)."},
{id:"4.2.7",u:4,s:"Banco",q:"Elige los parámetros que se aplican al método setBounds:",o:["0,0,500,450","Color.blue","Null false","setSize"],a:0,e:"setBounds(x, y, ancho, alto)."},
{id:"4.2.8",u:4,s:"Banco",q:"Elige el método que no aplica a la clase JLabel:",o:["setForeground","setFont","setLayout","setNull"],a:3,e:"setNull no existe en la API de Swing."},
{id:"4.3.9",u:4,s:"Banco",q:"Para un programa donde un JButton cambie el color de la ventana, ¿cuál es la declaración correcta?",o:["private JButton botonColor","JButton botonColor private","private botonColor JButton","private JButton Color"],a:0,e:"modificador tipo nombre;"},
{id:"4.3.10",u:4,s:"Banco",q:"Elige el método que no aplica al componente JButton:",o:["setBounds","addActionListener","button = new JButton","AddActionOpen(True)"],a:3,e:"AddActionOpen no existe."},
{id:"4.3.11",u:4,s:"Banco",q:"Completa: formulario1._______(0,0,100,200);",o:["Bounds","setBounds","BoundsTrue","setSize"],a:1,e:"Cuatro argumentos: posición y tamaño. setSize solo recibe ancho y alto."},
{id:"4.3.12",u:4,s:"Banco",q:"Si se desea crear un formulario a partir de una clase ya existente, ¿cuál es la línea correcta?",o:["formulario1 formulario2 = new formulario2()","formulario2 formulario1() = new formulario2","formulario1 formulario2 = new formulario1()","formulario2 formulario1() = new formulario2()"],a:2,e:"Tipo nombre = new Tipo(); el tipo y el constructor deben coincidir."},
{id:"4.4.13",u:4,s:"Banco",q:"¿Cuál es la característica principal del componente JTextField?",o:["Permite ingresar más de una línea de texto.","Una vez que se ingresa un texto, ya no admite adiciones.","Permite ingresar una sola línea de texto.","El texto que se muestra no es modificable."],a:2,e:"Varias líneas es JTextArea."},
{id:"4.4.14",u:4,s:"Banco",q:"Elige, del componente JTextField, el método que no aplica:",o:["setText","setColumns","setColor","setForeground"],a:2,e:"setColor es de Graphics; el color del texto se cambia con setForeground."},
{id:"4.4.15",u:4,s:"Banco",q:"Elige, del componente JTextArea, el método que no aplica:",o:["setText","setColor","setLineWrap","setEditable"],a:1,e:"setColor no existe en JTextArea."},
{id:"4.4.16",u:4,s:"Banco",q:"Elige, del componente JComboBox, el método que no aplica:",o:["getSelectedItem","addItem","removeItem","countItem"],a:3,e:"El conteo se obtiene con getItemCount()."},
{id:"4.5.17",u:4,s:"Banco",q:"¿Cuál es la línea correcta para implementar un componente JLabel?",o:["JLabel lblLista = new JLabel(Options)","JLabel lblLista = new JLabel(\"Opciones\")","new JLabel lblLista = JLabel(\"Opciones\")","JLabel lblLista new = JLabel(\"Opciones\")"],a:1,e:"El texto va entre comillas porque es un String."},
{id:"4.5.18",u:4,s:"Banco",q:"¿Cuál es la línea correcta para implementar un componente JTextArea?",o:["JTextArea txtDetalle new JTextArea(20,30)","JTextArea new = txtDetalle JTextArea(20,30)","JTextArea txtDetalle = new JTextArea(20,30)","JTextDetalle = txtArea new JTextArea(20,30)"],a:2,e:"Filas y columnas: JTextArea(20, 30)."},
{id:"4.5.19",u:4,s:"Banco",q:"Elige la codificación correcta para implementar una acción del botón btnCalcular:",o:["btnCalcular.addActionListener(ActionListener()","btnCalcular.addActionListener(new Action()","btnCalcular.addActionListener(new ActionListener()","ButtonAction btnCalcular (new ActionListener()"],a:2,e:"Se crea una clase anónima: new ActionListener() { … }."},
{id:"4.5.20",u:4,s:"Banco",q:"En este código los condicionales son independientes. Para optimizarlo como una sola condición múltiple, ¿qué se debe hacer?",code:C_POSTRE_IF,o:["Agregar la sentencia else","Agregar un punto entre postre y seleccionado","Reemplazar los if siguientes por else if","Reemplazar la sentencia if por la sentencia else"],a:2,e:"Encadenar con else if: al encontrar coincidencia ya no se evalúan las demás."},
{id:"4.6.21",u:4,s:"Banco",q:"Es un elemento individual forzosamente agrupado dentro de varias opciones:",o:["JMenuButton","JMenu Option","JMenuBar","JMenuItem"],a:3,e:"JMenuItem vive dentro de un JMenu."},
{id:"4.6.22",u:4,s:"Banco",q:"¿Qué componente contiene los menús en la parte superior de una ventana?",o:["JMenu","JMenuBar","JMenuItem","JMenuFrame"],a:1,e:"Se asigna con frame.setJMenuBar(barra)."},
{id:"4.6.23",u:4,s:"Banco",q:"¿Qué clase permite agrupar varios JMenuItem dentro de una sola categoría?",o:["JMenu","JMenuBar","JMenuItem","JMenuOption"],a:0,e:"Ej.: el menú Archivo agrupa Abrir, Guardar, Salir."},
{id:"4.6.24",u:4,s:"Banco",q:"Ordena las sentencias para mostrar un menú con dos opciones:",list:["I) JMenuItem itemOp1 = new JMenuItem(\"Opción 1\");","II) JMenuBar menuBar = new JMenuBar();","III) JMenuItem itemOp2 = new JMenuItem(\"Opción 2\");","IV) JMenu menuOpciones = new JMenu(\"Opciones\");"],o:["IV, II, I, III","II, IV, I, III","I, III, II, IV","IV, I, III, IV"],a:1,e:"Barra, menú, elementos."},
{id:"4.6.25",u:4,s:"Banco",q:"¿Qué método se utiliza para añadir un menú a la barra de menú?",o:["addMenu()","setMenu()","add(JMenu)","attachMenu()"],a:2,e:"menuBar.add(menuArchivo);"},
{id:"4.6.26",u:4,s:"Banco",q:"Relaciona: I JMenuBar, II JMenu, III JMenuItem.",list:["a. Elemento individual dentro de un menú","b. Permite ejecutar una acción o procedimiento","c. Barra en la que se alojan los menús","d. Contenedor que agrupa JMenuItem y se despliega"],o:["I:c II:d III:a","I:a II:b III:c","I:d II:c III:a","I:c II:b III:a"],a:0,e:"Barra, menú desplegable, opción."},
{id:"4.7.27",u:4,s:"Banco",q:"¿Qué componente permite seleccionar varias opciones a la vez?",o:["JComboBox","JRadioButton","JMenuItem","JCheckBox"],a:3,e:"Cada casilla es independiente."},
{id:"4.7.28",u:4,s:"Banco",q:"¿Qué componente permite seleccionar solo una opción dentro de un grupo?",o:["JCheckBox","JRadioButton","JButton","JMenu"],a:1,e:"Agrupado en un ButtonGroup."},
{id:"4.7.29",u:4,s:"Banco",q:"¿Qué clase agrupa varios JRadioButton para permitir una sola selección?",o:["ButtonSet","ButtonGroup","RadioCollection","RadioGroup"],a:1,e:"ButtonGroup grupo = new ButtonGroup(); grupo.add(opcionA);"},
{id:"4.7.30",u:4,s:"Banco",q:"¿Qué método comprueba si un JCheckBox está seleccionado?",o:["isPressed()","isChecked()","isSelected()","isActivated()"],a:2,e:"Heredado de AbstractButton."},
{id:"4.7.31",u:4,s:"Banco",q:"¿Qué propiedad gráfica comparten JCheckBox y JRadioButton?",o:["Ambos pueden tener íconos","Ambos se heredan de JMenu","Ambos requieren un JFrame exclusivo","Ambos sólo admiten selección múltiple"],a:0,e:"Ambos heredan de JToggleButton → AbstractButton, que admite íconos."},
{id:"4.7.32",u:4,s:"Banco",q:"Clasifica los elementos de la imagen: a) JButton, b) JCheckBox, c) JRadioButton, d) JFrame, e) JPanel.",mock:MOCK_POSTRES,o:["I:e II:d III:a IV:b","I:a II:b III:e IV:c","I:c II:b III:a IV:d","I:a II:b III:e IV:d"],a:2,e:"I es un botón de opción, II una casilla, III un botón y IV la ventana."},
{id:"4.8.33",u:4,s:"Banco",q:"Mediante ________ cambiamos el color con el que dibujamos una línea, un texto o rellenamos una figura en el contexto gráfico g.",o:["drawRect","drawLine","setColor","drawRoundRect"],a:2,e:"g.setColor(Color.RED); antes de dibujar."},
{id:"4.8.34",u:4,s:"Banco",q:"La clase ________ proporciona métodos para dibujar, rellenar, pintar imágenes y escribir texto en pantalla.",o:["setColor","Graphics","drawRect","drawRoundRect"],a:1,e:"java.awt.Graphics."},
{id:"4.8.35",u:4,s:"Banco",q:"Para dibujar una línea recta se llama a la función…",o:["setColor","drawLine","drawRect","drawRoundRect"],a:1,e:"drawLine(x1, y1, x2, y2)."},
{id:"4.8.36",u:4,s:"Banco",q:"Un rectángulo se define por su esquina superior izquierda, anchura y altura. ¿Qué sentencia lo dibuja?",o:["setColor","Graphics","drawRect","drawRoundRect"],a:2,e:"drawRect(x, y, width, height)."},
{id:"4.8.37",u:4,s:"Banco",q:"Para dibujar un ____________ se requiere un arreglo de puntos.",o:["Círculo","Rectángulo","Cuadro","Polígono"],a:3,e:"drawPolygon(int[] x, int[] y, int n)."},
{id:"4.8.38",u:4,s:"Banco",q:"Relaciona: I setColor, II drawLine, III drawRect, IV drawRoundRect, V drawOval, VI drawPolygon.",list:["a. Polígono con coordenadas de vértices","b. Óvalo dentro de un rectángulo delimitador","c. Rectángulo con esquinas redondeadas","d. Rectángulo relleno","e. Línea entre (x1,y1) y (x2,y2)","f. Cambia el color de dibujo","g. Rectángulo con ancho y alto desde (x,y)"],o:["I:b II:g III:c IV:a V:b VI:d","I:a II:c III:b IV:c V:d VI:g","I:f II:e III:g IV:c V:b VI:a","I:c II:d III:c IV:g V:b VI:a"],a:2,e:"d. describe fillRect, que no está en la lista."},
{id:"4.9.39",u:4,s:"Banco",q:"Es un requisito que, como parámetro, se necesita para colocar adecuadamente una figura geométrica:",o:["Clase Graphics","Coordenadas","Pixels","Height"],a:1,e:"La posición (x, y) ubica la figura."},
{id:"4.9.40",u:4,s:"Banco",q:"En g2d.fillRoundRect(25,40,150,100,50,50), ¿qué argumento corresponde al ancho de la figura?",o:["50","150","100","40"],a:1,e:"(x, y, width, height, arcWidth, arcHeight): el tercero es el ancho."},
{id:"4.9.41",u:4,s:"Banco",q:"Selecciona las sentencias que dibujan la siguiente figura:",mock:rr(250,25),o:["setColor(Color.blue); fillRoundRect(50,50,300,300,25,25);","setColor(Color.blue); fillRoundRect(50,300,50,50,50,50);","setColor(Color.blue); fillRoundRect(50,50,250,250,25,25);","setColor(Color.blue); fillRoundRect(50,300,250,250,300,300);"],a:2,e:"Empieza en (50,50) y mide 250 × 250 (llega hasta 300 en cada eje)."},
{id:"4.9.42",u:4,s:"Banco",q:"¿Qué método rellena una figura poligonal cerrada con color?",o:["fillPolygon()","drawPolygon()","fillRect()","drawRect()"],a:0,e:"draw solo dibuja el contorno."},
{id:"4.9.43",u:4,s:"Banco",q:"¿Qué método dibuja y rellena un círculo u óvalo sólido?",o:["drawOval()","fillRect()","fillOval()","fillPolygon()"],a:2,e:"fillOval(x, y, w, h): si w == h es un círculo."},
{id:"4.9.44",u:4,s:"Banco",q:"Relaciona: I fillRect, II fillRoundRect, III fillOval, IV fillPolygon.",list:["a. Rectángulo con ancho y alto desde (x,y)","b. Óvalo relleno dentro de un rectángulo delimitador","c. Rectángulo redondeado relleno","d. Rectángulo relleno con el color actual","e. Polígono relleno con coordenadas de vértices"],o:["I:d II:c III:b IV:e","I:a II:b III:c IV:d","I:e II:c III:b IV:a","I:b II:e III:d IV:c"],a:0,e:"a. describe drawRect (sin relleno)."},
{id:"G4.1",u:4,s:"Guía",q:"Autoevaluación 4.1 · I ¿Qué clase crea una ventana? II ¿Qué componente permite ingresar datos? III ¿Qué significa AWT? IV ¿Qué define mejor una GUI? V ¿Cuál es un contenedor?",list:["I: a) JFrame b) JPanel c) JButton d) JLabel","II: a) JLabel b) JTextField c) JComboBox d) JButton","III: a) Advanced Window Toolkit b) Abstract Window Toolkit c) Application Window Tools d) Abstract Widget Technology","IV: a) clases para consola b) herramientas para páginas web c) componentes visuales para la interacción d) instrucciones en segundo plano","V: a) Botón b) Etiqueta c) Panel d) Campo de texto"],o:["I:c II:b III:a IV:c V:a","I:b II:a III:a IV:b V:a","I:a II:b III:b IV:c V:c","I:a II:a III:c IV:c V:b"],a:2,e:"JFrame, JTextField, Abstract Window Toolkit, componentes visuales, Panel."},
{id:"G4.3",u:4,s:"Guía",q:"Autoevaluación 4.3 · Relaciona cada imagen con su clase.",mock:MOCK_3VENT,o:["1:b 2:a 3:c","1:c 2:a 3:b","1:a 2:c 3:b","1:a 2:b 3:c"],a:1,e:"1 muestra un texto (JLabel), 2 una ventana vacía (JFrame), 3 un botón (JButton)."},
{id:"G4.4",u:4,s:"Guía",q:"Autoevaluación 4.4 · Completa con la clase correcta: 1 JButton, 2 JComboBox, 3 JTextArea, 4 JTextField.",code:C_COMP,o:["a:3 b:4 c:1","a:4 b:2 c:3","a:1 b:2 c:3","a:4 b:3 c:2"],a:3,e:"Campo de una línea, área de varias líneas (5 filas × 20 columnas), lista desplegable."},
];

/* ---------- Exámenes ---------- */
const SIM = [
{q:"Son identificadores predefinidos con significado específico que no se pueden utilizar como variables.",o:["Comentarios","Identificadores","Palabras reservadas","Sentencias"],a:2},
{q:"El método ________ (método de acceso) permite obtener el valor de un atributo privado desde fuera de la clase.",o:["setter","super","getter","main"],a:2},
{q:"Elige la forma correcta de declarar los métodos set y get.",code:C_SETGET,o:["a","b","c","d"],a:1},
{q:"Es una propiedad de los objetos que lo distingue de los demás.",o:["Identidad","Comportamiento","Atributo","Método"],a:0},
{q:"Es la clase que permite la entrada de datos entre el usuario y el programa.",o:["Clase principal","Clase de datos","Método System.in","Clase Scanner"],a:3},
{q:"Identifica la salida si num1 = 2 y num2 = 2.",code:R`if (num1 % num2 == 0) {
    System.out.println(num1 + " es divisible por " + num2);
} else {
    System.out.println(num1 + " no es divisible por " + num2);
}`,o:["El resultado es 0.","2 es divisible por 2.","El resultado es 2.","2 no es divisible por 2."],a:1},
{q:"Salida del pseudocódigo si promedio = 8 y Nombre = \"Sandra\".",code:R`Si (promedio >= 6) {
    Escribir(n.getNombre() + " es un alumno(a) aprobado(a)");
    Si (promedio >= 9) {
        Escribir(" tiene derecho a una Beca");
    }
} sino {
    Escribir(n.getNombre() + " es un alumno(a) NO Aprobado(a)");
}`,o:["Sandra es un alumno(a) NO Aprobado(a)","Sandra tiene derecho a una Beca.","Sandra es un alumno(a) aprobado(a)","Sandra es un alumno(a) aprobado(a) tiene derecho a una Beca."],a:2},
{q:"Ordena la estructura del programa Operaciones según el orden de ejecución, siendo main el primero: I atributos e import · II main · III métodos Suma/Resta · IV switch con la operación · V getters y setters · VI método Opcion().",o:["II, I, III, VI, IV, V","II, V, IV, VI, I, III","II, V, III, VI, I, IV","II, I, V, VI, IV, III"],a:3},
{q:"Determina la salida del código.",code:R`public class CicloFor {
    public static void main(String args[]) {
        for (int i = 1; i <= 10; i--) { System.out.println(i); }
    }
}`,o:["Imprime 1, 2, 3, …, 10","El ciclo no termina, es infinito.","Imprime 10, 9, …, 1","Error de sintaxis."],a:1,nota:"Precisión: i decrece hasta −2 147 483 648 y al restar 1 se desborda a 2 147 483 647, que ya no es ≤ 10. El ciclo sí termina, pero tras unos 2 mil millones de vueltas; en la práctica se comporta como infinito."},
{q:"¿Qué segmento imprime correctamente la tabla del 5?",code:R`int numero = 5, i, tabla;
a) for (i = 1; i = 10; i++)   b) for (i = 1; i >= 10; i++)
c) for (i = 1; i <= 10; i++)  d) for (i = 1; i < 10; i++)
   { tabla = numero * i; System.out.println(numero + "*" + i + "=" + tabla); }`,o:["a","b","c","d"],a:2},
{q:"Sintaxis correcta para instanciar un Scanner que lea del teclado.",o:["Scanner teclado Scanner(System.in);","Scanner teclado = new Scanner(System.in);","Scanner new = teclado Scanner(System.in);","Scanner teclado = new Scanner();"],a:1},
{q:"Contador con valor inicial 0; while (contador.getValor() < 10) { mostrarValor(); incrementar(); }. ¿Qué afirmaciones son correctas?",o:["Se llama Main · valor entero · inicia en 1 · get entero · imprime 1 a 10","Se llama Contador · valor entero · inicia en 1 · set entero · imprime 1 a 10","Se llama Contador · valor entero · inicia en 0 · get entero · imprime 0 a 9","Se llama Contador · valor racional · inicia en 0 · get racional · imprime 0 a 9"],a:2},
{q:"Estructura repetitiva que se ejecuta al menos una vez porque la condición se verifica al final.",o:["for","while","do-while","switch"],a:2},
{q:"Sintaxis correcta para almacenar 5 enteros en un arreglo llamado numeros.",o:["char[] numeros = {1, 2, 3, 4, 5}","int[] numeros = [10, 20, 30, 40, 50}];","int[] numeros = {\"a\", \"b\", \"c\", \"d\", \"e\"};","int[] numeros = {10, 20, 30, 40, 50};"],a:3},
{q:"¿En qué segmento hay colaboración entre las clases Dueño y Mascota?",o:["Dueño guarda String nombreMascota","Dueño imprime el texto fijo \"Firulais\"","Dueño tiene un atributo Mascota mascota y usa mascota.getNombre()","Dueño tiene nombre y edad"],a:2},
{q:"Asocia: I clase hija, II palabra para herencia, III ventaja de la herencia, IV clase padre. (a protected, b reutilización de código, c subclase, d extends, e superclase)",o:["I:e II:a III:b IV:c","I:c II:e III:b IV:a","I:d II:e III:b IV:c","I:c II:d III:b IV:e"],a:3},
{q:"¿Qué es una Interfaz Gráfica de Usuario (GUI)?",o:["Instrucciones para manipular bases de datos","Un sistema operativo basado en Java","Una colección de componentes visuales (botones, ventanas, cuadros de texto) para interactuar con la aplicación","Un archivo con código fuente sin elementos visuales"],a:2},
{q:"Relaciona con a) javax.swing o b) java.awt: I componentes ligeros, II JButton/JLabel/JFrame, III depende del SO, IV mayor personalización, V usa componentes nativos.",o:["I:b II:b III:a IV:b V:a","I:a II:a III:b IV:a V:b","I:a II:b III:a IV:b V:a","I:b II:a III:b IV:a V:b"],a:1},
{q:"Completa: ____ para cambiar el tamaño de la ventana, ____ para el título, en JLabel ____ para el texto y en JButton ____ para el color de fondo.",o:["preferredSize, title, getText, defaultColor","setSize, setTitle, setText, setBackground","setSize, setText, setTitle, setBackground","preferredSize, setTitle, setText, defaultColor"],a:1},
{q:"Ordena para calcular el área de un cuadrado con GUI: I area = lado * lado; II double lado, area; III jLabelArea.setText(Double.toString(area)); IV lado = Double.parseDouble(jTextlado.getText());",o:["III, I, IV, II","II, I, III, IV","III, IV, II, I","II, IV, I, III"],a:3},
{q:"Ordena para mostrar un menú con dos opciones: I itemOp1, II JMenuBar, III itemOp2, IV JMenu.",o:["IV, II, I, III","II, IV, I, III","I, III, II, IV","IV, I, III, IV"],a:1},
{q:"Selecciona las sentencias que dibujan la figura.",mock:rr(300,50),o:["fillRoundRect(50,50,350,350,50,50)","fillRoundRect(50,50,50,50,350,350)","fillRoundRect(50,50,300,300,50,50)","fillRoundRect(50,350,300,300,350,50)"],a:2},
];
const M2 = [
{q:"Propiedad que, sin límite de longitud, es común a Métodos, Clases, Constantes y Variables:",o:["Sentencia","Operadores","Comentarios","Identificadores","Palabra reservada"],a:3},
{q:"El uso de Métodos representa una ventaja porque…",o:["Sus nombres no son palabras reservadas.","Aceptan nombres de personas o cosas.","El código se reutiliza y los programas son modulares.","Son componentes autónomos con parámetros numéricos.","Modifican el lenguaje máquina de un archivo."],a:2},
{q:"Orden para instanciar un Scanner: i new · ii nombre_objeto · iii Scanner(System.in) · iv Scanner · v =",o:["[ii] [v] [iv] [i] [iii]","[iii] [ii] [v] [i] [iv]","[iv] [v] [i] [ii] [iii]","[iii] [i] [v] [ii] [iv]","[iv] [ii] [v] [i] [iii]"],a:4},
{q:"Recurso que sirve para crear objetos porque describe sus datos y acciones:",o:["Clase","Lenguaje","Declaración","Identificador","Instanciador"],a:0},
{q:"Error invisible a la vista del programador, causado por un programa mal diseñado:",o:["De denegación","Lógico","Inversor","Sintáctico","De ejecución"],a:1},
{q:"¿Qué imprime main?",code:R`public String realizarOperacion(int opcion, int valor1, int valor2) {
    String resultado = "";
    switch (opcion) {
        case 1: resultado = "Suma: " + (valor1 + valor2); break;
        case 2: resultado = "Resta: " + (valor1 - valor2); break;
        case 3: resultado = "Multiplicación: " + (valor1 * valor2); break;
        case 4:
            if (valor2 != 0) resultado = "División: " + ((double) valor1 / valor2);
            else resultado = "Error: División por cero";
            break;
        default: resultado = "Opción inválida";
    }
    return resultado;
}
// main:
System.out.println(miCalculadora.realizarOperacion(3, 10, 5));
System.out.println(miCalculadora.realizarOperacion(4, 20, 4));`,o:["Multiplicación: 50 / Error: División por cero","División: 5.0 / Multiplicación: 50","Multiplicación: 50 / División: 5.0","División: 50 / Multiplicación: 5.0","Multiplicación: 50 / Opción inválida"],a:2},
{q:"¿En qué casos se recomienda la estructura for?",o:["Cuando el ciclo debe ejecutarse al menos una vez y el fin es incierto.","Cuando se desconoce el número de repeticiones.","Sin valor inicial ni final conocido.","Cuando conocemos la cantidad de veces que se ejecutará el bloque."],a:3},
{q:"Palabras reservadas de Java para estructuras repetitivas:",o:["Package, JavaApplication, Class","String, double, float","for, while, do-while","if, switch, case"],a:2},
{q:"Ordena según la lógica de do-while para incrementar i de 1 a 10: a do{ · b int n=10; · c i++; · d while (i<=n); · e int i=1; · f }",o:["1:b 2:e 3:a 4:c 5:d 6:f","1:b 2:e 3:a 4:c 5:f 6:d","1:a 2:b 3:e 4:c 5:d 6:f","1:a 2:b 3:e 4:c 5:f 6:d"],a:1},
{q:"Programa Votaciones: ____ (edad >= 18) { «Puedes votar» } ____ { «Aún no puedes votar» }",o:["for, then","while, do","switch, case","if, else"],a:3},
{q:"Código donde la clase B hereda de A: I) public class B super A{ · II) public class super A extends B{ · III) public class B extends A{ · IV) public class A extends B{",o:["II","IV","III","I"],a:2},
{q:"Dos ventajas de la herencia en la POO:",o:["Control y depuración del código","Manejo de atributos y métodos","Uso y sobrecarga de métodos","Reutilización y fácil mantenimiento del código"],a:3},
{q:"Relación correcta en la jerarquía Persona / Profesor / Estudiante:",o:["persona: superclase · profesor: subclase · estudiante: subclase","todas superclase","todas subclase","persona: subclase · profesor y estudiante: superclase"],a:0},
{q:"¿Qué es el polimorfismo en Java?",o:["Diferentes constructores en un mismo objeto.","Diferentes usos de un mismo método.","Diferentes variables en un mismo método.","Diferentes atributos en un mismo objeto."],a:1},
{q:"Modificador que permite acceder a los atributos de la clase padre desde las hijas:",o:["public","private","protected","super"],a:2},
{q:"Plataforma que sirve como soporte de Swing:",o:["Abstract Window Technology","Application Window Technology","Advanced Window Toolkit","Abstract Window Toolkit","Application Window Toolkit"],a:3},
{q:"Componente Swing que permite al usuario ingresar datos:",o:["JTextLabel","JTextBox","JTextButton","JTextField","JTextFrame"],a:3},
{q:"Elemento individual forzosamente agrupado dentro de varias opciones:",o:["JMenuItem","JMenuOption","JMenuBar","JMenuField","JMenuButton"],a:0},
{q:"Requisito que, como parámetro, se necesita para colocar una figura geométrica:",o:["Clase Graphics","Pixels","Height","DrawColor","Coordenadas"],a:4},
{q:"En g2d.fillRoundRect(250, 50, 150, 100, 30, 40), ¿qué argumento es el ancho?",o:["50","150","100","40","30"],a:1},
];
const M3 = [
{q:"Identificadores predefinidos con significado específico que no se pueden usar como variables.",o:["Comentarios","Identificadores","Palabras reservadas","Sentencias","Variable"],a:2},
{q:"El método ________ (método de acceso) permite obtener el valor de un atributo privado.",o:["setter","super","getter","main","dupper"],a:2},
{q:"Elige la forma correcta de declarar los métodos set y get.",code:C_SETGET,o:["a","b","c","d"],a:1},
{q:"Es una propiedad de los objetos que lo distingue de los demás.",o:["Identidad","Comportamiento","Atributo","Método","Variable"],a:0},
{q:"Clase que permite la entrada de datos.",o:["Clase principal","Clase de datos","Método System.in","Clase Scanner","Clase Math"],a:3},
{q:"Propiedad sin límite de longitud común a Métodos, Clases, Constantes y Variables:",o:["Sentencia","Operadores","Comentarios","Identificadores","Palabra reservada"],a:3},
{q:"El uso de Métodos es una ventaja porque…",o:["Sus nombres no son reservados.","Aceptan nombres del entorno del usuario.","El código se reutiliza y los programas son modulares.","Reciben parámetros numéricos.","Modifican el lenguaje máquina."],a:2},
{q:"Orden para instanciar un Scanner: i new · ii nombre_objeto · iii Scanner(System.in) · iv Scanner · v =",o:["[ii] [v] [iv] [i] [iii]","[iii] [ii] [v] [i] [iv]","[iv] [v] [i] [ii] [iii]","[iii] [i] [v] [ii] [iv]","[iv] [ii] [v] [i] [iii]"],a:4},
{q:"Mayor de tres números (1 else, 2 else if, 3 if, 4 }, 5 {).",code:C_MAYOR3,o:["a:3 b:1 c:3","a:5 b:3 c:1","a:3 b:2 c:1","a:5 b:1 c:3","a:1 b:3 c:3"],a:2},
{q:"Mayor o menor de edad (1 else, 2 if, 3 }, 4 {, 5 else if).",code:C_EDAD,o:["a:3 b:1 c:3 d:4","a:4 b:3 c:1 d:2","a:3 b:2 c:1 d:4","a:2 b:4 c:1 d:3","a:1 b:2 c:3 d:4"],a:3},
{q:"Aprueba o reprueba (1 {, 2 if, 3 }, 4 else, 5 if else, 6 else if).",code:C_APROB,o:["a:3 b:1 c:3 d:4 e:2","a:2 b:1 c:4 d:3 e:3","a:3 b:2 c:1 d:4 e:3","a:2 b:4 c:1 d:3 e:3","a:4 b:3 c:2 d:1 e:5"],a:1},
{q:"Calculadora con switch (1 else if, 2 case, 3 switch, 4 break, 5 if, 6 else).",code:C_CALC,o:["a:3 b:2 c:4 d:2 e:4","a:2 b:1 c:4 d:3 e:3","a:3 b:2 c:1 d:4 e:3","a:2 b:4 c:1 d:3 e:3"],a:0},
{q:"¿Cuál es la sintaxis de la sentencia for?",o:["for {inicialización; condición; incremento}","for (incremento; condición; inicialización)","for (inicialización; condición; incremento)","for [incremento; condición; inicialización]","for [incremento; incremento; inicialización]"],a:2},
{q:"¿Qué sucede si no se cumple inicialmente la condición del for?",o:["Termina su ejecución.","Entra en un ciclo infinito.","No se ejecuta el ciclo.","Se detiene temporalmente.","Se repite infinitamente."],a:2},
{q:"Diferencia principal entre for y while:",o:["for solo con números, while con booleanos.","for es preferible cuando se conoce el número de iteraciones.","while siempre itera al menos una vez.","Son intercambiables sin efectos diferentes.","Son iguales."],a:1},
{q:"¿Qué es el polimorfismo en Java?",o:["Diferentes constructores en un mismo objeto.","Diferentes usos de un mismo método.","Diferentes variables en un mismo método.","Diferentes atributos en un mismo objeto.","Ser permutable."],a:1},
{q:"Un constructor es un método que se debe llamar cuando se…",o:["destruye un objeto.","crea un objeto.","llama a otro método.","llama a un método estático.","método dinámico."],a:1},
{q:"Un objeto envía mensajes a otro a través de…",o:["métodos","constructores","variables locales","variables públicas","variables enteras"],a:0},
{q:"¿Qué es la herencia en la POO?",o:["Mecanismo para que una clase hija reutilice atributos y métodos del padre.","Método especial para inicializar objetos.","Forma de declarar variables en un método.","Proceso que impide reutilizar código.","Serie de pasos medibles."],a:0},
{q:"Ordena los pasos para implementar herencia: I crear clase padre · II definir atributos y métodos comunes · III crear clases hijas · IV usar extends.",o:["I, II, III, IV","II, I, III, IV","III, II, I, IV","IV, I, II, III"],a:0},
{q:"Estudiante hereda de Persona nombre y edad. ¿Qué representa Persona?",o:["La superclase, ya que proporciona los atributos generales.","La subclase.","Un objeto independiente.","Una clase abstracta sin atributos.","Una clase Scanner."],a:0},
{q:"Parámetro correcto del método setVisible de JFrame:",o:["stringTitle","Boolean","Int Ancho","intOperation","Double"],a:1},
{q:"Parámetros del método setBounds:",o:["0,0,500,450","Color.blue","Null false","setSize","Size"],a:0},
{q:"Declaración del botón que cambia el color de la ventana:",o:["private JButton botonColor","JButton botonColor private","private botonColor JButton","private JButton Color","color JLabel"],a:0},
{q:"Crear un formulario a partir de otro ya existente:",o:["formulario1 formulario2 = new formulario2()","formulario2 formulario1() = new formulario2","formulario2 formulario1 = new formulario2()","formulario2 formulario1() = new formulario2()","formulario formulario() = new formulario2()"],a:2},
{q:"Característica principal de JTextField:",o:["Más de una línea de texto.","No admite adiciones.","Una sola línea de texto.","Texto no modificable.","Texto infinito."],a:2},
{q:"Línea correcta para implementar un JLabel:",o:["JLabel lblLista = new Jlabel(Options)","JLabel lblLista = new JLabel(\"Opciones\")","new JLabel lblLista = Jlabel(\"Opciones\")","JLabel lblLista new = Jlabel(\"Opciones\")","Jlabel(\"Opciones\") new = JLabel lblLista"],a:1},
{q:"Elemento individual forzosamente agrupado dentro de varias opciones:",o:["JMenuButton","JMenu Option","JMenuBar","JMenuField","JMenuItem"],a:4},
{q:"Componente que contiene los menús en la parte superior de la ventana:",o:["JMenu","JMenuBar","JMenuItem","JMenuFrame","JMenuContainer"],a:1},
{q:"Clase que agrupa varios JMenuItem en una sola categoría:",o:["JMenu","JMenuBar","JMenuItem","JMenuOption","JMenuContainer"],a:0},
];
const EXAMS = {
  sim:{t:"Simulador de examen extraordinario (= Modelo 1)",q:SIM,scale:[[12,5],[14,6],[16,7],[18,8],[21,9],[22,10]]},
  m2:{t:"Examen Modelo 2 · 2025-2 EZ",q:M2,scale:[[10,5],[12,6],[14,7],[16,8],[18,9],[20,10]]},
  m3:{t:"Examen Modelo 3 · EB 2026-1",q:M3,scale:[[15,5],[17,6],[19,7],[22,8],[25,9],[27,9.5],[30,10]]},
};


/* ---------- Índice de códigos ---------- */
const CODES = [
["1.1","Organización general (Persona)","#a1-1"],["1.2","Clase Carro con atributos","#a1-2"],["1.2","El mayor de tres números","#a1-4"],["1.3","Clase Persona, setter y getter","#a1-3"],["1.4","Teclea tu nombre y edad","#a1-4"],
["2.1","Ej. 1 y 2 · Divisibilidad if / if-else","#a2-1"],["2.1","Ej. 3 · Comparación if-else anidada","#a2-1"],["2.2","Ej. 4 · Calificación con switch","#a2-2"],["2.2","Calculadora","#a2-2"],["2.3–2.5","Ej. 5–7 · Tabla con for, while, do-while","#a2-3"],["2.7","Ej. 8 · Arreglo unidimensional","#a2-6"],["2.9","Ej. 9 · Arreglo bidimensional","#a2-8"],["2.10","Proyecto final GestionCalif","#a2-10"],
["3.1","Polimorfismo Mascota y sonidos","#a3-1"],["3.2","Colaboración Dueño-Mascota-Veterinaria","#a3-2"],["3.3","Gestión de Biblioteca","#a3-2"],["3.4–3.5","Herencia y Gestión de Calificaciones","#a3-4"],
["4.2–4.3","JFrame, JLabel, JButton · Formulario2","#a4-2"],["4.4–4.5","Tienda de Postres","#a4-4"],["4.6","Menú Archivo / Editar","#a4-6"],["4.7","App de Postres","#a4-6"],["4.8–4.9","Graphics: dibujos y rellenos","#a4-8"],["4.10","Tableta digital","#a4-8"],["4.11","Máquina de dulces","#a4-8"],
];

/* =========================================================
   CONFIGURACIÓN · sesión, cola sin conexión y métricas
   ========================================================= */
const CONFIG = {
  // Pega aquí la URL del Web App de Google Apps Script (termina en /exec).
  // Mientras esté vacía, todo se guarda solo en este navegador.
  ENDPOINT: ((window.AULA_APPS || { apps: [] }).apps.find(a => a.id === 'paquete-cibernetica2') || {}).url || "https://script.google.com/macros/s/AKfycbynO2rHltyPkOdZqkjpCcCMs5izaKWOPYoqIyXW9bLBSpmgq-4zLgyfXCQ1PFF7dxaB/exec",
  IDLE_MIN: 5,             // minutos sin actividad (o con la página cerrada) para volver a pedir los datos
  MAX_HOURS: 2,            // horas que se conserva la sesión desde la última actividad
  HEARTBEAT_S: 15,         // cada cuánto se marca "sigo aquí"
  FLUSH_S: 20,             // cada cuánto se reintenta enviar lo pendiente
  BATCH: 40,               // registros por envío
  // SHA-256 del código de acceso al panel (para la vista local sin conexión).
  // El código está en la hoja de cálculo. Si cambia, cámbialo también en Code.gs (ADMIN_CODE).
  ADMIN_HASH: "ad7ebd5dd8ff35977b2861a9fd08dbb78af77c3c8878f48e152939516458fa96",
  APP: "ciber2-guia",
};
const ICO = (n, cls) => `<svg class="ic${cls ? " " + cls : ""}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const K = { session: "c2:session", metrics: "c2:metrics", survey: "c2:survey", exam: "c2:exam", flags: "c2:flags", outbox: "c2:outbox", archive: "c2:archive", answers: "ciber2:ans" };
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const uid = p => p + "-" + (window.crypto && crypto.randomUUID ? crypto.randomUUID().slice(0, 18) : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const stamp = t => { try { return new Date(t || Date.now()).toLocaleString("sv-SE", { timeZone: "America/Mexico_City" }); } catch (e) { return new Date(t || Date.now()).toISOString().replace("T", " ").slice(0, 19); } };
const SECTION_NAMES = { inicio: "Inicio", ruta: "Ruta de estudio", u1: "Unidad 1", u2: "Unidad 2", u3: "Unidad 3", u4: "Unidad 4", reactivos: "Reactivos", examen: "Examen", encuesta: "Encuesta", codigos: "Códigos", creditos: "Créditos" };

/* ---------- Copia local de todo lo registrado (para el panel sin conexión) ---------- */
const Archive = {
  all() { return LS.get(K.archive, []); },
  add(rec) {
    let a = this.all();
    if (rec.sheet === "Sesiones") a = a.filter(r => !(r.sheet === "Sesiones" && r.id === rec.id));
    a.push({ sheet: rec.sheet, id: rec.id, row: rec.row });
    if (a.length > 3000) a = a.slice(-3000);
    LS.set(K.archive, a);
  },
};

/* ---------- Cola de envío: se guarda primero y se manda cuando hay conexión ---------- */
const Outbox = {
  busy: false, _t: null,
  q() { return LS.get(K.outbox, []); },
  push(rec) {
    rec.ts = Date.now();
    if (rec.row && !rec.row.ID) rec.row.ID = rec.id;
    let q = this.q();
    if (rec.sheet === "Sesiones") q = q.filter(r => !(r.sheet === "Sesiones" && r.id === rec.id));
    q.push(rec);
    if (q.length > 1500) q = q.slice(-1500);
    LS.set(K.outbox, q); Archive.add(rec); this.soon();
  },
  soon() { clearTimeout(this._t); this._t = setTimeout(() => this.flush(), 2500); },
  async flush() {
    if (this.busy || !CONFIG.ENDPOINT || !navigator.onLine) return;
    const batch = this.q().slice(0, CONFIG.BATCH); if (!batch.length) return;
    this.busy = true; let more = false;
    try {
      const r = await fetch(CONFIG.ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "save", app: CONFIG.APP, records: batch }) });
      const j = await r.json();
      if (j && j.ok) {
        const sent = new Set(batch.map(b => b.id + "|" + b.ts));
        const rest = this.q().filter(r => !sent.has(r.id + "|" + r.ts));
        LS.set(K.outbox, rest); more = rest.length > 0;
      }
    } catch (e) { /* sin conexión o servidor ocupado: se reintenta después, sin avisar */ }
    this.busy = false;
    if (more) setTimeout(() => this.flush(), 800);
  },
  beacon() {
    if (!CONFIG.ENDPOINT || !navigator.sendBeacon) return;
    const q = this.q(); if (!q.length) return;
    try { navigator.sendBeacon(CONFIG.ENDPOINT, new Blob([JSON.stringify({ action: "save", app: CONFIG.APP, records: q.slice(0, CONFIG.BATCH) })], { type: "text/plain;charset=utf-8" })); } catch (e) {}
  },
};

/* ---------- Métricas de la sesión ---------- */
const newMetrics = () => ({ secs: {}, seen: [], labs: [], rq: { n: 0, ok: 0 }, ex: [], sv: false, active: 0 });
let M = LS.get(K.metrics, null) || newMetrics();
const saveM = () => LS.set(K.metrics, M);

function sessionRow(s, m, estado, last) {
  const best = m.ex.filter(e => e.estado !== "Cerrado sin finalizar").reduce((b, e) => Math.max(b, e.cal), 0);
  return { sheet: "Sesiones", id: s.id, row: {
    "ID": s.id, "Inicio": stamp(s.start), "Última actividad": stamp(last || s.lastSeen || Date.now()),
    "Nombre": s.nombre, "Cuenta": s.cuenta, "Perfil": s.perfil, "Estado": estado,
    "Dispositivo": s.device, "Navegador": s.browser, "Pantalla": s.screen,
    "Duración activa (min)": +(m.active / 60).toFixed(1),
    "Secciones vistas": m.seen.map(x => SECTION_NAMES[x] || x).join(", "), "Núm. secciones": m.seen.length,
    "Tiempo por sección (s)": JSON.stringify(m.secs), "Laboratorios usados": m.labs.length,
    "Reactivos contestados": m.rq.n, "Aciertos reactivos": m.rq.ok, "% aciertos": m.rq.n ? Math.round(m.rq.ok / m.rq.n * 100) : "",
    "Exámenes presentados": m.ex.length, "Mejor calificación": best || "", "Encuesta enviada": m.sv ? "Sí" : "No",
  } };
}

/* ---------- Sesión: dura 2 horas; tras 5 minutos de inactividad se vuelve a pedir el registro ---------- */
const norm = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const Session = (function () {
  let s = LS.get(K.session, null);
  const since = () => s && s.lastSeen ? Date.now() - s.lastSeen : Infinity;
  const hardExpired = () => !s || since() > CONFIG.MAX_HOURS * 3600000;
  const idle = () => !s || since() > CONFIG.IDLE_MIN * 60000;
  function wipe() { [K.session, K.metrics, K.survey, K.exam, K.flags, K.answers].forEach(k => LS.del(k)); s = null; M = newMetrics(); }
  function end(estado) {
    if (!s) return;
    Outbox.push(sessionRow(s, M, estado, s.lastSeen));
    Outbox.push(evRow("fin_sesion", "", estado, Math.round((s.lastSeen - s.start) / 1000)));
    wipe();
  }
  function evRow(evento, seccion, detalle, valor) {
    return { sheet: "Eventos", id: uid("ev"), row: { "ID": "", "Fecha": stamp(), "Sesión": s ? s.id : "", "Nombre": s ? s.nombre : "", "Cuenta": s ? s.cuenta : "", "Evento": evento, "Sección": seccion || "", "Detalle": detalle || "", "Valor": valor ?? "" } };
  }
  function lock(motivo) { if (!s || s.locked) return; s.locked = true; LS.set(K.session, s); Outbox.push(evRow("bloqueo", "", motivo || "Inactividad", CONFIG.IDLE_MIN)); }
  // Al cargar: más de 2 horas → la sesión termina; más de 5 minutos → se bloquea y pide los datos
  if (s && hardExpired()) end("Expirada");
  else if (s && idle()) lock("Regresó después de " + CONFIG.IDLE_MIN + " min");
  function device() {
    const ua = navigator.userAgent;
    const dev = /iPad|Tablet/i.test(ua) ? "Tableta" : /Mobi|Android|iPhone/i.test(ua) ? "Celular" : "Computadora";
    const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Otro";
    return { device: dev, browser: br, screen: screen.width + "×" + screen.height };
  }
  function start(data) {
    s = Object.assign({ id: uid("ses"), start: Date.now(), lastSeen: Date.now(), visits: 1, locked: false }, data, device());
    M = newMetrics(); saveM(); LS.set(K.session, s);
    Outbox.push(sessionRow(s, M, "Activa"));
    Outbox.push(evRow("inicio_sesion", "", s.perfil, ""));
    return s;
  }
  return {
    get: () => s,
    locked: () => !!(s && s.locked),
    valid: () => !!s && !s.locked && !hardExpired(),
    hardExpired, idle, lock, end,
    // Mismo nombre y número → continúa la misma sesión; distinto → termina la anterior y empieza otra
    enter(data) {
      if (s && norm(s.nombre) === norm(data.nombre) && norm(s.cuenta) === norm(data.cuenta)) {
        s.locked = false; s.perfil = data.perfil; s.visits = (s.visits || 1) + 1; s.lastSeen = Date.now(); LS.set(K.session, s);
        Outbox.push(evRow("reanudacion", "", "Mismos datos", s.visits)); Outbox.push(sessionRow(s, M, "Activa"));
        return "same";
      }
      const had = !!s; if (had) end("Cambio de usuario");
      start(data); return had ? "switched" : "new";
    },
    touch() { if (!s || s.locked) return; s.lastSeen = Date.now(); LS.set(K.session, s); },
    event(evento, seccion, detalle, valor) { if (s) Outbox.push(evRow(evento, seccion, detalle, valor)); },
    row(estado) { if (s) Outbox.push(sessionRow(s, M, estado || "Activa")); },
  };
})();

/* ---------- Registro de actividad usado por los módulos de la página ---------- */
const Track = {
  dirty: false,
  reactivo(q, i) {
    const s = Session.get(); if (!s) return;
    M.rq.n++; if (i === q.a) M.rq.ok++; saveM(); this.dirty = true;
    const L = "ABCDE";
    Outbox.push({ sheet: "Reactivos", id: uid("rq"), row: { "ID": "", "Fecha": stamp(), "Sesión": s.id, "Nombre": s.nombre, "Cuenta": s.cuenta, "Reactivo": q.id, "Unidad": "U" + q.u, "Tipo": q.s === "Banco" ? "Banco de reactivos" : "Autoevaluación", "Respuesta": L[i], "Correcta": L[q.a], "Acierto": i === q.a ? "Sí" : "No" } });
  },
  event: (...a) => Session.event(...a),
};

/* =================== utilidades =================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const hl = el => { try { if (window.Prism) Prism.highlightElement(el); } catch (e) {} };
const setCode = (el, txt) => { el.textContent = txt; hl(el); };
const store = {
  get(k, d) { try { const v = localStorage.getItem("ciber2:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("ciber2:" + k, JSON.stringify(v)); } catch (e) {} }
};
function out(el, html, cls) { const d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; el.appendChild(d); el.scrollTop = el.scrollHeight; }
function segInit(seg, cb) { seg.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("button", seg).forEach(x => x.classList.toggle("on", x === b)); cb(b); }); }
const bump = el => { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); };

/* =================== responsivo: acordeones, menú móvil y botón flotante =================== */
const MQ = matchMedia("(max-width:760px)");
const Responsive = (function () {
  function setOpen(apr, on) { apr.classList.toggle("open", on); $(".apr-head", apr).setAttribute("aria-expanded", String(on)); }
  // Aprendizajes: cabecera + cuerpo plegable (solo se pliega en celular; en escritorio todo visible)
  $$(".apr").forEach((apr, i) => {
    const head = $(".apr-head", apr), body = document.createElement("div");
    body.className = "apr-body"; body.id = (apr.id || "apr" + i) + "-body";
    while (head.nextSibling) body.appendChild(head.nextSibling);
    apr.appendChild(body);
    head.setAttribute("role", "button"); head.tabIndex = 0; head.setAttribute("aria-controls", body.id); head.setAttribute("aria-expanded", "false");
    const ch = document.createElement("span"); ch.className = "chev"; ch.textContent = "▾"; ch.setAttribute("aria-hidden", "true"); head.appendChild(ch);
    const toggle = () => { if (MQ.matches) setOpen(apr, !apr.classList.contains("open")); };
    head.addEventListener("click", e => { if (!e.target.closest("a")) toggle(); });
    head.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  });
  $$("section.unit").forEach(s => { const a = $(".apr", s); if (a) setOpen(a, true); });
  // Conceptos clave plegables en celular
  $$("dl.terms").forEach(dl => {
    const prev = dl.previousElementSibling;
    if (prev && prev.tagName === "H3" && /Conceptos/.test(prev.textContent)) prev.classList.add("acc-src");
    const b = document.createElement("button"); b.type = "button"; b.className = "acc-toggle"; b.setAttribute("aria-expanded", "false");
    b.innerHTML = 'Conceptos clave <span class="chev" aria-hidden="true">▾</span>';
    dl.classList.add("collapsed"); dl.before(b);
    b.addEventListener("click", () => { const closed = dl.classList.toggle("collapsed"); b.setAttribute("aria-expanded", String(!closed)); });
  });
  // En celular, los bloques de código empiezan cerrados
  if (MQ.matches) $$("details.code[open]").forEach(d => d.open = false);

  // Abrir el aprendizaje que contiene un destino
  function reveal(target) { if (!target) return; const a = target.closest(".apr"); if (a && MQ.matches) setOpen(a, true); const d = target.matches && target.matches("details") ? target : null; if (d) d.open = true; }
  addEventListener("hashchange", () => { try { reveal($(location.hash)); } catch (e) {} });
  if (location.hash) { try { reveal($(location.hash)); } catch (e) {} }

  // Menú móvil con subsecciones
  const mnav = $("#mnav"), btn = $("#menu-btn"), list = $("#mnav-list");
  list.innerHTML = $$("#nav .top-link").map((a, gi) => {
    const href = a.getAttribute("href"), sec = $(href), subs = sec ? $$(".apr", sec) : [];
    const sub = subs.length ? `<ul class="mnav-sub" id="mn-sub-${gi}" hidden>${subs.map(p => `<li><a href="#${p.id}"><b>${esc($(".apr-head .n", p).textContent)}</b><span>${esc($(".apr-head h3", p).textContent)}</span></a></li>`).join("")}</ul>` : "";
    return `<div class="mnav-group"><div class="mnav-row"><a href="${href}" data-top="1">${a.innerHTML}</a>${subs.length ? `<button type="button" aria-expanded="false" aria-controls="mn-sub-${gi}" aria-label="Ver aprendizajes de ${esc(a.textContent)}">▾</button>` : ""}</div>${sub}</div>`;
  }).join("");
  function openMenu(on) {
    mnav.classList.toggle("open", on); document.body.classList.toggle("mnav-open", on); btn.setAttribute("aria-expanded", String(on));
    document.body.style.overflow = on ? "hidden" : "";
    if (on) { const cur = $("#nav .top-link.on"); $$(".mnav-row a", list).forEach(a => a.classList.toggle("on", cur && a.getAttribute("href") === cur.getAttribute("href"))); const f = $(".mnav-row a.on", list) || $(".mnav-row a", list); f && f.focus({ preventScroll: true }); }
  }
  btn.addEventListener("click", () => openMenu(!mnav.classList.contains("open")));
  $("#mnav-scrim").addEventListener("click", () => openMenu(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && mnav.classList.contains("open")) { openMenu(false); btn.focus(); } });
  list.addEventListener("click", e => {
    const t = e.target.closest("button");
    if (t) { const ul = $("#" + t.getAttribute("aria-controls")); const on = t.getAttribute("aria-expanded") !== "true"; t.setAttribute("aria-expanded", String(on)); ul.hidden = !on; return; }
    const a = e.target.closest("a"); if (!a) return;
    reveal($(a.getAttribute("href"))); openMenu(false);
  });
  MQ.addEventListener ? MQ.addEventListener("change", e => { if (!e.matches) openMenu(false); }) : null;

  // Botón flotante: volver al inicio (solo celular)
  const fab = $("#fab-top");
  // Aparece solo al desplazarse hacia arriba (lejos del inicio) y se oculta al bajar
  let lastY = scrollY, upDist = 0, ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, dy = y - lastY; lastY = y;
    if (y < 300) { upDist = 0; fab.classList.remove("show"); return; }
    if (dy > 0) { upDist = 0; fab.classList.remove("show"); }
    else if (dy < 0) { upDist -= dy; if (upDist > 40) fab.classList.add("show"); }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  fab.addEventListener("click", () => { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); $(".brand").focus({ preventScroll: true }); });
  return { setOpen, reveal };
})();

/* =================== navegación =================== */
(function nav() {
  const links = $$("#nav .top-link"); const secs = links.map(a => $(a.getAttribute("href")));
  const prog = $("#progress");
  function onScroll() {
    const y = window.scrollY + 120; let cur = 0;
    secs.forEach((s, i) => { if (s && s.offsetTop <= y) cur = i; });
    links.forEach((a, i) => a.classList.toggle("on", i === cur));
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + "%";
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();

/* =================== copiar código =================== */
function addCopy(pre) {
  if (pre.querySelector(".copy")) return;
  const b = document.createElement("button"); b.className = "copy"; b.type = "button"; b.textContent = "copiar";
  b.addEventListener("click", () => {
    const t = pre.querySelector("code").innerText;
    const done = () => { b.textContent = "copiado"; setTimeout(() => b.textContent = "copiar", 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, () => sel());
    else sel();
    function sel() { const r = document.createRange(); r.selectNodeContents(pre.querySelector("code")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Ctrl+C"; }
  });
  pre.appendChild(b);
}
$$("pre").forEach(addCopy);

/* =================== U1 · Perro =================== */
(function dog() {
  const items = [["orejas", "int", "2", 1], ["patas", "int", "4", 1], ["cola", "int", "1", 1], ["raza", "String", "\"Mestizo\"", 0], ["ladrar()", "m", "Guau", 1], ["moverCola()", "m", "", 0], ["comer()", "m", "", 0]];
  const box = $("#dog-chips"), code = $("#dog-code");
  function render() {
    box.innerHTML = items.map((it, i) => `<button type="button" class="btn sm ${it[3] ? "solid" : ""}" data-i="${i}">${esc(it[0])} · ${it[1] === "m" ? "método" : "atributo"}</button>`).join("");
    const at = items.filter(i => i[3] && i[1] !== "m"), me = items.filter(i => i[3] && i[1] === "m");
    let s = "public class Perro {\n    // Atributos (características)\n";
    at.forEach(a => s += `    private ${a[1]} ${a[0]} = ${a[2]};\n`);
    s += "\n    // Métodos (acciones)\n";
    me.forEach(m => { const n = m[0].replace("()", ""); s += `    public void ${n}() {\n        System.out.println("${m[2] || "El perro va a " + n}");\n    }\n`; });
    s += "}";
    setCode(code, s);
  }
  box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const it = items[+b.dataset.i]; it[3] = !it[3]; render(); });
  $("#dog-add").addEventListener("click", () => {
    let v = $("#dog-new").value.trim().replace(/\s+/g, ""); if (!v) return;
    if (/\(\)$/.test(v)) items.push([v, "m", "", 1]); else items.push([v, "String", "\"\"", 1]);
    $("#dog-new").value = ""; render();
  });
  render();
})();

/* =================== U1 · visibilidad =================== */
(function vis() {
  const rows = ["La misma clase", "Otra clase del mismo paquete", "Subclase en otro paquete", "Cualquier clase de otro paquete"];
  const m = { public: [1, 1, 1, 1], protected: [1, 1, 1, 0], default: [1, 1, 0, 0], private: [1, 0, 0, 0] };
  const tb = $("#vis-tbl tbody");
  function r(k) { tb.innerHTML = rows.map((t, i) => `<tr><td>${t}</td><td>${m[k][i] ? '<span class="ok-t">✔ sí</span>' : '<span class="bad-t">✘ no</span>'}</td></tr>`).join(""); }
  segInit($("#vis-seg"), b => r(b.dataset.m)); r("public");
})();

/* =================== U1 · print / println =================== */
(function pp() {
  const words = ["Amigo", "IsThe", "Best"], st = [1, 1, 1];
  const box = $("#pp-lines"), o = $("#pp-out");
  function render() {
    box.innerHTML = words.map((w, i) => `<div class="hrow mono small"><span>System.out.</span><select data-i="${i}" aria-label="método línea ${i + 1}"><option value="1" ${st[i] ? "selected" : ""}>println</option><option value="0" ${st[i] ? "" : "selected"}>print</option></select><span>("${w}");</span></div>`).join("");
    let s = ""; words.forEach((w, i) => s += w + (st[i] ? "\n" : ""));
    o.textContent = s;
  }
  box.addEventListener("change", e => { st[+e.target.dataset.i] = +e.target.value; render(); });
  render();
})();

/* =================== U1 · identificadores y palabras reservadas =================== */
const KW = ["abstract", "assert", "boolean", "break", "byte", "case", "catch", "char", "class", "const", "continue", "default", "do", "double", "else", "enum", "extends", "final", "finally", "float", "for", "goto", "if", "implements", "import", "instanceof", "int", "interface", "long", "native", "new", "package", "private", "protected", "public", "return", "short", "static", "strictfp", "super", "switch", "synchronized", "this", "throw", "throws", "transient", "try", "void", "volatile", "while"];
const LIT = ["true", "false", "null"];
$("#kw-chips").innerHTML = KW.map(k => `<span class="chip kw">${k}</span>`).join("") + LIT.map(k => `<span class="chip lit">${k}</span>`).join("");
(function ident() {
  const inp = $("#id-in");
  function check() {
    const v = inp.value;
    const rules = [
      ["No está vacío", v.length > 0],
      ["No empieza con un dígito", !/^[0-9]/.test(v)],
      ["Solo letras, dígitos o guion bajo (sin espacios)", /^[A-Za-z0-9_]*$/.test(v) && !/\s/.test(v)],
      ["Sin acentos ni ñ (buena práctica del curso)", !/[áéíóúÁÉÍÓÚñÑüÜ]/.test(v)],
      ["No es palabra reservada ni literal", !KW.includes(v) && !LIT.includes(v)],
      ["Longitud recomendada de 4 a 15 caracteres", v.length >= 4 && v.length <= 15],
    ];
    const ok = rules.slice(0, 5).every(r => r[1]);
    $("#id-rules").innerHTML = rules.map((r, i) => `<li class="${r[1] ? "ok" : "bad"}">${r[0]}${i === 5 ? " <span class='muted'>(solo recomendación)</span>" : ""}</li>`).join("");
    $("#id-res").innerHTML = ok ? `<span class="ok-t">✔ int ${esc(v)} = 0;</span> es un identificador válido` : `<span class="bad-t">✘ ${esc(v) || "(vacío)"}</span> no compila como identificador`;
  }
  inp.addEventListener("input", check); check();
})();

/* =================== U1 · bits =================== */
$("#bits").innerHTML = [["byte", 8], ["short", 16], ["char", 16], ["int", 32], ["float", 32], ["long", 64], ["double", 64]].map(([n, b]) => `<div class="b"><code>${n}</code><div class="bar"><i data-w="${b / 64 * 100}" style="width:${b / 64 * 100}%"></i></div><span class="mono small">${b} bits</span></div>`).join("");

/* =================== U1 · operadores =================== */
(function ops() {
  const A = $("#op-a"), B = $("#op-b"), T = $("#op-t");
  function fmt(x, t) { if (typeof x === "boolean") return String(x); if (!isFinite(x)) return isNaN(x) ? "NaN" : (x > 0 ? "Infinity" : "-Infinity"); if (t === "double") { const s = String(+x.toPrecision(15)); return /[.eE]/.test(s) ? s : s + ".0"; } return String(x); }
  function run() {
    const t = T.value; let a = +A.value || 0, b = +B.value || 0;
    if (t === "int") { a = Math.trunc(a); b = Math.trunc(b); }
    const rows = [["a + b", a + b], ["a - b", a - b], ["a * b", a * b]];
    let note = "";
    if (t === "int") {
      if (b === 0) { rows.push(["a / b", "ArithmeticException: / by zero"], ["a % b", "ArithmeticException"]); note = "Dividir enteros entre 0 lanza una excepción en tiempo de ejecución."; }
      else { rows.push(["a / b", Math.trunc(a / b)], ["a % b", a % b]); note = `<b>División entera:</b> ${a} / ${b} = ${Math.trunc(a / b)}, se descarta la parte decimal. Cambia a <code>double</code> para obtener ${fmt(a / b, "double")}.`; }
    } else { rows.push(["a / b", a / b], ["a % b", a % b]); note = "Con <code>double</code> la división conserva decimales; dividir entre 0.0 da Infinity o NaN."; }
    rows.push(["a > b", a > b], ["a == b", a === b], ["a != b", a !== b], ["(a > 0) && (b > 0)", a > 0 && b > 0], ['"" + a + b', "\"" + fmt(a, t) + fmt(b, t) + "\""], ["a + b + \"\"", "\"" + fmt(a + b, t) + "\""]);
    $("#op-tbl tbody").innerHTML = rows.map(r => `<tr><td><code>${esc(r[0])}</code></td><td class="num">${typeof r[1] === "string" ? esc(r[1]) : fmt(r[1], t)}</td></tr>`).join("");
    $("#op-note").innerHTML = note + ' Observa las dos últimas filas: <code>+</code> se evalúa de izquierda a derecha y en cuanto aparece un String concatena.';
  }
  [A, B, T].forEach(e => e.addEventListener("input", run)); run();
  let dato = 25; const D = $("#inc-dato"), U = $("#inc-used"), M = $("#inc-msg");
  $("#inc-post").addEventListener("click", () => { U.textContent = dato; bump(U); setTimeout(() => { dato++; D.textContent = dato; bump(D); }, 350); M.innerHTML = `<code>x = dato++;</code> → x recibe ${dato}, después dato vale ${dato + 1}.`; });
  $("#inc-pre").addEventListener("click", () => { dato++; D.textContent = dato; bump(D); setTimeout(() => { U.textContent = dato; bump(U); }, 350); M.innerHTML = `<code>x = ++dato;</code> → dato vale ${dato} y x recibe ${dato}.`; });
  $("#inc-reset").addEventListener("click", () => { dato = 25; D.textContent = 25; U.textContent = "—"; });
})();

/* =================== U1 · sopa de letras =================== */
function wordSearch(gridEl, listEl, words, N) {
  const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let G, placed, found, start = null, cur = [];
  function build() {
    for (let attempt = 0; attempt < 60; attempt++) {
      G = Array.from({ length: N }, () => Array(N).fill("")); placed = []; let ok = true;
      for (const w0 of [...words].sort((a, b) => b.length - a.length)) {
        const w = w0.replace(/\s/g, ""); let done = false;
        for (let t = 0; t < 300 && !done; t++) {
          const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]]; const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
          const r = Math.floor(Math.random() * N), c = Math.floor(Math.random() * N);
          const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
          if (er < 0 || er >= N || ec >= N) continue;
          let fit = true; for (let k = 0; k < w.length; k++) { const ch = G[r + dr * k][c + dc * k]; if (ch && ch !== w[k]) { fit = false; break; } }
          if (!fit) continue;
          const cells = []; for (let k = 0; k < w.length; k++) { G[r + dr * k][c + dc * k] = w[k]; cells.push((r + dr * k) * N + c + dc * k); }
          placed.push({ w: w0, cells }); done = true;
        }
        if (!done) { ok = false; break; }
      }
      if (ok) break;
    }
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!G[r][c]) G[r][c] = L[Math.floor(Math.random() * 26)];
    found = new Set();
    gridEl.style.gridTemplateColumns = `repeat(${N},26px)`;
    gridEl.innerHTML = G.flat().map((ch, i) => `<span data-i="${i}">${ch}</span>`).join("");
    listEl.innerHTML = placed.map(p => `<span data-w="${p.w}">${p.w}</span>`).join("");
  }
  function line(a, b) {
    const ar = Math.floor(a / N), ac = a % N, br = Math.floor(b / N), bc = b % N;
    const dr = Math.sign(br - ar), dc = Math.sign(bc - ac), len = Math.max(Math.abs(br - ar), Math.abs(bc - ac));
    if (!(ar === br || ac === bc || Math.abs(br - ar) === Math.abs(bc - ac))) return [a];
    return Array.from({ length: len + 1 }, (_, k) => (ar + dr * k) * N + ac + dc * k);
  }
  function paint() { $$("span", gridEl).forEach(s => s.classList.toggle("sel", cur.includes(+s.dataset.i))); }
  function finish() {
    const key = cur.join(","), rev = [...cur].reverse().join(",");
    placed.forEach(p => { const k = p.cells.join(","); if ((k === key || k === rev) && !found.has(p.w)) { found.add(p.w); p.cells.forEach(i => gridEl.children[i].classList.add("found")); $(`[data-w="${p.w}"]`, listEl).classList.add("done"); } });
    cur = []; start = null; paint();
  }
  gridEl.addEventListener("pointerdown", e => { const s = e.target.closest("span"); if (!s) return; e.preventDefault(); if (start !== null && cur.length === 1 && +s.dataset.i !== start) { cur = line(start, +s.dataset.i); paint(); finish(); return; } start = +s.dataset.i; cur = [start]; paint(); });
  gridEl.addEventListener("pointermove", e => { if (start === null || !(e.buttons & 1)) return; const s = document.elementFromPoint(e.clientX, e.clientY); if (!s || !s.dataset || s.dataset.i === undefined || s.parentElement !== gridEl) return; cur = line(start, +s.dataset.i); paint(); });
  addEventListener("pointerup", () => { if (start !== null && cur.length > 1) finish(); });
  build(); return build;
}
const ws1 = wordSearch($("#ws1"), $("#ws1-list"), ["COMENTARIOS", "IDENTIFICADORES", "SENTENCIAS", "OPERADORES", "EXPRESIONES", "ATRIBUTOS", "ABSTRACCION", "IDENTIDAD", "ENCAPSULAMIENTO", "BLOQUE", "PRIMITIVOS", "BIBLIOTECAS"], 16);
$("#ws1-new").addEventListener("click", ws1);

/* =================== U1 · Carro, getter/setter, Scanner =================== */
(function car() {
  let n = 0; const objs = $("#car-objs"), o = $("#car-out");
  $("#car-new").addEventListener("click", () => {
    n++; const m = $("#car-marca").value || "null", mo = $("#car-modelo").value || "null", c = $("#car-color").value || "null";
    const d = document.createElement("button"); d.type = "button"; d.className = "var-box"; d.style.cursor = "pointer"; d.style.background = "var(--bg)";
    d.innerHTML = `<span class="k">carro${n} : Carro</span><span class="small" style="padding:4px 8px;text-align:left">marca = "${esc(m)}"<br>modelo = "${esc(mo)}"<br>color = "${esc(c)}"</span>`;
    d.addEventListener("click", () => { out(o, `<span class="dim">carro${n}.mostrarDetalles();</span>`); out(o, `Marca: ${esc(m)}\nModelo: ${esc(mo)}\nColor: ${esc(c)}`); });
    objs.appendChild(d); bump(d);
    out(o, `<span class="in">Carro carro${n} = new Carro();</span>  <span class="dim">// toca el objeto para llamar mostrarDetalles()</span>`);
  });
  $("#car-new").click();
})();
(function gs() {
  let val = null; const V = $("#gs-val"), o = $("#gs-out");
  $("#gs-set").addEventListener("click", () => { val = $("#gs-in").value; V.textContent = `"${val}"`; bump(V); out(o, `<span class="in">persona1.setNombre("${esc(val)}");</span> <span class="dim">// this.nombre = nombre;</span>`); });
  $("#gs-get").addEventListener("click", () => { out(o, `<span class="in">System.out.println("El nombre es: " + persona1.getNombre());</span>`); out(o, `El nombre es: ${val === null ? "null" : esc(val)}`); });
})();
(function sc() {
  const o = $("#sc-out");
  function run() {
    o.innerHTML = ""; const n = $("#sc-n").value, e = $("#sc-e").value.trim();
    out(o, "Teclea tu nombre: "); out(o, esc(n), "in"); out(o, "Ingresa tu edad: "); out(o, esc(e), "in");
    if (!/^[-+]?\d+$/.test(e)) out(o, `Exception in thread "main" java.util.InputMismatchException\n  <span class="dim">nextInt() no puede convertir "${esc(e)}" a int</span>`, "err");
    else out(o, `Hola ${esc(n)}, tu edad es: ${parseInt(e, 10)}`, "ok");
  }
  $("#sc-run").addEventListener("click", run); run();
  const rq = () => { const v = +$("#rq-in").value; const r = Math.sqrt(v); $("#rq-out").textContent = `La raíz cuadrada de ${Number.isInteger(v) ? v + ".0" : v} es: ${isNaN(r) ? "NaN" : r}`; $("#rq-out").style.color = isNaN(r) ? "var(--rojo)" : "var(--verde)"; };
  $("#rq-in").addEventListener("input", rq); rq();
})();

/* =================== U2 · diagramas de flujo =================== */
const FC = (function () {
  const svg = $("#fc-svg"); let timer = null;
  const N = (id, t, x, y, k = "proc", w = 120, h = 38) => ({ id, t, x, y, k, w, h });
  const L = {
    if: { nodes: [N("S", "Inicio", 150, 25, "term", 90), N("R", "leer n", 150, 85, "io"), N("D", "n > 0 ?", 150, 170, "dec", 130, 64), N("P", "\"positivo\"", 290, 260, "proc", 110), N("E", "Fin", 150, 390, "term", 90)],
      edges: [["S-R", [[150, 44], [150, 66]]], ["R-D", [[150, 104], [150, 138]]], ["D-P", [[215, 170], [290, 170], [290, 241]], "V"], ["D-E", [[150, 202], [150, 371]], "F"], ["P-E", [[290, 279], [290, 390], [195, 390]]]] },
    ifelse: { nodes: [N("S", "Inicio", 150, 25, "term", 90), N("R", "leer n", 150, 85, "io"), N("D", "n % 2 == 0 ?", 150, 170, "dec", 140, 64), N("P", "\"par\"", 285, 260, "proc", 100), N("Q", "\"impar\"", 45, 260, "proc", 80), N("E", "Fin", 150, 390, "term", 90)],
      edges: [["S-R", [[150, 44], [150, 66]]], ["R-D", [[150, 104], [150, 138]]], ["D-P", [[220, 170], [285, 170], [285, 241]], "V"], ["D-Q", [[80, 170], [45, 170], [45, 241]], "F"], ["P-E", [[285, 279], [285, 390], [195, 390]]], ["Q-E", [[45, 279], [45, 390], [105, 390]]]] },
    anid: { nodes: [N("S", "Inicio", 150, 22, "term", 90), N("R", "leer n", 150, 75, "io"), N("D", "n < 0 ?", 150, 150, "dec", 120, 58), N("P", "\"negativo\"", 290, 215, "proc", 110), N("D2", "n > 0 ?", 150, 255, "dec", 120, 58), N("P2", "\"positivo\"", 290, 320, "proc", 110), N("Q", "\"cero\"", 45, 320, "proc", 80), N("E", "Fin", 150, 400, "term", 90)],
      edges: [["S-R", [[150, 41], [150, 56]]], ["R-D", [[150, 94], [150, 121]]], ["D-P", [[210, 150], [290, 150], [290, 196]], "V"], ["D-D2", [[150, 179], [150, 226]], "F"], ["D2-P2", [[210, 255], [290, 255], [290, 301]], "V"], ["D2-Q", [[90, 255], [45, 255], [45, 301]], "F"], ["P-E", [[345, 215], [352, 215], [352, 400], [195, 400]]], ["P2-E", [[290, 339], [290, 400]]], ["Q-E", [[45, 339], [45, 400], [105, 400]]]] },
    for: { nodes: [N("S", "Inicio", 150, 25, "term", 90), N("I", "int i = 1", 150, 85), N("D", "i <= n ?", 150, 165, "dec", 120, 60), N("B", "print(i)", 150, 250), N("U", "i++", 150, 320), N("E", "Fin", 150, 400, "term", 90)],
      edges: [["S-I", [[150, 44], [150, 66]]], ["I-D", [[150, 104], [150, 135]]], ["D-B", [[150, 195], [150, 231]], "V"], ["B-U", [[150, 269], [150, 301]]], ["U-D", [[90, 320], [30, 320], [30, 165], [90, 165]]], ["D-E", [[210, 165], [300, 165], [300, 400], [195, 400]], "F"]] },
    dowhile: { nodes: [N("S", "Inicio", 150, 25, "term", 90), N("I", "int i = 1", 150, 85), N("B", "print(i)", 150, 155), N("U", "i++", 150, 220), N("D", "i <= n ?", 150, 305, "dec", 120, 60), N("E", "Fin", 150, 400, "term", 90)],
      edges: [["S-I", [[150, 44], [150, 66]]], ["I-B", [[150, 104], [150, 136]]], ["B-U", [[150, 174], [150, 201]]], ["U-D", [[150, 239], [150, 275]]], ["D-B", [[90, 305], [30, 305], [30, 155], [90, 155]], "V"], ["D-E", [[150, 335], [150, 381]], "F"]] },
  };
  L.while = JSON.parse(JSON.stringify(L.for)); L.while.nodes[2].t = "while (i <= n)"; L.while.nodes[2].w = 140;
  const CODE = {
    if: `if (n > 0) {\n    System.out.println("positivo");\n}\n// si es falso, no se imprime nada`,
    ifelse: `if (n % 2 == 0) {\n    System.out.println("par");\n} else {\n    System.out.println("impar");\n}`,
    anid: `// PruebaCompuesta\nif (numero < 0) {\n    System.out.println("negativo");\n} else if (numero > 0) {\n    System.out.println("positivo");\n} else {\n    System.out.println("cero");\n}`,
    for: `for (int i = 1; i <= n; i++) {\n    System.out.println(i);\n}`,
    while: `int i = 1;\nwhile (i <= n) {\n    System.out.println(i);\n    i++;\n}`,
    dowhile: `int i = 1;\ndo {\n    System.out.println(i);\n    i++;\n} while (i <= n);   // la condición va al final`,
  };
  let k = "if";
  function draw() {
    const s = L[k]; let h = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#9aa6bd"/></marker></defs>`;
    s.edges.forEach(([id, pts, lab]) => { h += `<polyline id="e-${id}" class="fc-e" points="${pts.map(p => p.join(",")).join(" ")}" marker-end="url(#ah)"/>`; if (lab) { const p = pts[0], q = pts[1]; h += `<text class="fc-l" x="${(p[0] + q[0]) / 2 + 5}" y="${(p[1] + q[1]) / 2 - 5}">${lab}</text>`; } });
    s.nodes.forEach(n => {
      const { x, y, w, h: hh } = n; let shape;
      if (n.k === "dec") shape = `<polygon points="${x},${y - hh / 2} ${x + w / 2},${y} ${x},${y + hh / 2} ${x - w / 2},${y}"`;
      else if (n.k === "io") shape = `<polygon points="${x - w / 2 + 10},${y - hh / 2} ${x + w / 2 + 10},${y - hh / 2} ${x + w / 2 - 10},${y + hh / 2} ${x - w / 2 - 10},${y + hh / 2}"`;
      else shape = `<rect x="${x - w / 2}" y="${y - hh / 2}" width="${w}" height="${hh}" rx="${n.k === "term" ? hh / 2 : 5}"`;
      h += `<g id="n-${n.id}">${shape} class="fc-node ${n.k === "dec" ? "dec" : ""}"/><text class="fc-t" x="${x}" y="${y + 4}" text-anchor="middle">${esc(n.t)}</text></g>`;
    });
    svg.innerHTML = h; setCode($("#fc-code"), CODE[k]);
    $("#fc-lbl").textContent = "n =";
  }
  function steps(n) {
    const S = [];
    const add = (node, edge, o) => S.push({ node, edge, o });
    if (k === "if") { add("S"); add("R", "S-R"); add("D", "R-D"); if (n > 0) { add("P", "D-P", "positivo"); add("E", "P-E"); } else add("E", "D-E"); }
    if (k === "ifelse") { add("S"); add("R", "S-R"); add("D", "R-D"); if (n % 2 === 0) { add("P", "D-P", "par"); add("E", "P-E"); } else { add("Q", "D-Q", "impar"); add("E", "Q-E"); } }
    if (k === "anid") { add("S"); add("R", "S-R"); add("D", "R-D"); if (n < 0) { add("P", "D-P", "negativo"); add("E", "P-E"); } else { add("D2", "D-D2"); if (n > 0) { add("P2", "D2-P2", "positivo"); add("E", "P2-E"); } else { add("Q", "D2-Q", "cero"); add("E", "Q-E"); } } }
    if (k === "for" || k === "while") { add("S"); add("I", "S-I"); let i = 1; add("D", "I-D"); let guard = 0; while (i <= n && guard++ < 12) { add("B", "D-B", String(i)); add("U", "B-U"); i++; add("D", "U-D"); } add("E", "D-E"); }
    if (k === "dowhile") { add("S"); add("I", "S-I"); let i = 1, guard = 0, first = true; do { add("B", first ? "I-B" : "D-B", String(i)); first = false; add("U", "B-U"); i++; add("D", "U-D"); } while (i <= n && guard++ < 12); add("E", "D-E"); }
    return S;
  }
  function run() {
    clearInterval(timer); draw(); const o = $("#fc-out"); o.innerHTML = "";
    let n = parseInt($("#fc-val").value, 10); if (isNaN(n)) n = 0;
    if ((k === "for" || k === "while" || k === "dowhile") && n > 12) { n = 12; out(o, "// n se limitó a 12 para la animación", "dim"); }
    const S = steps(n); let i = 0;
    const tick = () => {
      $$(".fc-node", svg).forEach(e => e.classList.remove("hot")); $$(".fc-t", svg).forEach(e => e.classList.remove("hot"));
      if (i >= S.length) { clearInterval(timer); return; }
      const st = S[i++]; const g = $("#n-" + st.node, svg);
      if (g) { g.firstElementChild.classList.add("hot"); g.lastElementChild.classList.add("hot"); }
      if (st.edge) { const e = $("#e-" + st.edge, svg); if (e) e.classList.add("hot"); }
      if (st.o) out(o, st.o);
      if (st.node === "E") out(o, k === "dowhile" && n < 1 ? "// do-while ejecutó el cuerpo una vez aunque la condición era falsa" : "// fin", "dim");
    };
    tick(); timer = setInterval(tick, matchMedia("(prefers-reduced-motion: reduce)").matches ? 60 : 520);
  }
  segInit($("#fc-seg"), b => { k = b.dataset.k; $("#fc-val").value = { if: 7, ifelse: 7, anid: 0, for: 4, while: 4, dowhile: 0 }[k]; run(); });
  $("#fc-run").addEventListener("click", run);
  draw(); run();
})();

/* =================== U2 · divisible =================== */
(function dv() {
  const f = () => { const a = parseInt($("#dv-a").value, 10), b = parseInt($("#dv-b").value, 10), el = $("#dv-else").checked, o = $("#dv-out"); o.innerHTML = "";
    out(o, `<span class="dim">${a} % ${b} = ${b === 0 ? "?" : a % b}</span>`);
    if (b === 0) { out(o, "Exception in thread \"main\" java.lang.ArithmeticException: / by zero", "err"); return; }
    if (a % b === 0) out(o, `${a} es divisible por ${b}`, "ok"); else if (el) out(o, `${a} no es divisible por ${b}`); else out(o, "(sin salida: el if simple no tiene rama else)", "dim"); };
  ["#dv-a", "#dv-b", "#dv-else"].forEach(s => $(s).addEventListener("input", f)); f();
})();

/* =================== U2 · switch =================== */
(function sw() {
  const lines = ["switch (nota) {", "    case 9, 10: System.out.println(\"Excelente.\");", "        break;", "    case 8 : System.out.println(\"Notable.\");", "        break;", "    case 6, 7 : System.out.println(\"Acredito.\");", "        break;", "    case 0,1,2,3,4,5 : System.out.println(\"No acredito.\");", "        break;", "    default:", "        System.out.println(\"no es posible esta nota.\");", "}", "System.out.println(\"Final de programa.\");"];
  const outs = { 1: "Excelente.", 3: "Notable.", 5: "Acredito.", 7: "No acredito.", 10: "no es posible esta nota." };
  const T = $("#sw-trace"), O = $("#sw-out");
  function run() {
    const n = +$("#sw-n").value, nb = $("#sw-brk").checked; $("#sw-o").textContent = n;
    const start = n >= 9 && n <= 10 ? 1 : n === 8 ? 3 : n >= 6 && n <= 7 ? 5 : n >= 0 && n <= 5 ? 7 : 9;
    const hot = new Set([0]); const res = [];
    for (let i = start; i < 11; i++) { if ([2, 4, 6, 8].includes(i)) { if (nb) continue; hot.add(i); break; } hot.add(i); if (outs[i]) res.push(outs[i]); }
    hot.add(12); res.push("Final de programa.");
    T.innerHTML = lines.map((l, i) => `<div class="ln ${i === start ? "hot" : hot.has(i) ? "pass" : ""}" style="${nb && [2, 4, 6, 8].includes(i) ? "text-decoration:line-through;opacity:.4" : ""}">${esc(l)}</div>`).join("");
    O.innerHTML = ""; out(O, `Introduzca la calificación (1 - 10), pulse enter: <span class="in">${n}</span>`); res.forEach(r => out(O, r));
  }
  $("#sw-n").addEventListener("input", run); $("#sw-brk").addEventListener("change", run); run();
})();

/* =================== U2 · ciclos =================== */
(function loops() {
  let k = "for", timer = null, S = [], pos = 0;
  const T = $("#lp-trace"), O = $("#lp-out");
  const code = { for: ["for (i = 1; i <= 10; i++) {", "    tabla = numero * i;", "    System.out.println(numero + \"*\" + i + \"=\" + tabla);", "}"], while: ["i = 1;", "while (i <= 10) {", "    tabla = numero * i;", "    System.out.println(numero + \"*\" + i + \"=\" + tabla);", "    i = i + 1;", "}"], dowhile: ["i = 1;", "do {", "    tabla = numero * i;", "    System.out.println(numero + \"*\" + i + \"=\" + tabla);", "    i = i + 1;", "} while (i <= 10);"] };
  function src() { const s = +$("#lp-i").value, lim = +$("#lp-lim").value; return code[k].map(l => l.replace("i = 1", "i = " + s).replace(/<= 10/, "<= " + lim)); }
  function build() {
    const n = +$("#lp-n").value || 0, i0 = +$("#lp-i").value || 0, lim = Math.min(+$("#lp-lim").value || 0, i0 + 30);
    S = []; let i = i0, v = 0;
    const cond = k === "for" ? 0 : k === "while" ? 1 : 5, body = k === "for" ? [1, 2] : [2, 3], upd = k === "for" ? 0 : 4, init = k === "for" ? 0 : 0;
    S.push({ l: init, i, t: "–", v, o: null });
    if (k !== "dowhile") {
      while (true) { S.push({ l: cond, i, t: S[S.length - 1].t, v, c: i <= lim }); if (!(i <= lim)) break; const t = n * i; v++; S.push({ l: body[0], i, t, v }); S.push({ l: body[1], i, t, v, o: `${n}*${i}=${t}` }); i++; S.push({ l: upd, i, t, v }); }
    } else {
      do { const t = n * i; v++; S.push({ l: 1, i, t, v }); S.push({ l: body[0], i, t, v }); S.push({ l: body[1], i, t, v, o: `${n}*${i}=${t}` }); i++; S.push({ l: 4, i, t, v }); S.push({ l: cond, i, t, v, c: i <= lim }); } while (i <= lim);
    }
    pos = 0; O.innerHTML = ""; T.innerHTML = src().map(l => `<div class="ln">${esc(l)}</div>`).join("");
  }
  function show(st) {
    $$(".ln", T).forEach((e, j) => e.classList.toggle("hot", j === st.l));
    const vi = $("#lp-vi"), vt = $("#lp-vt");
    if (vi.textContent != st.i) { vi.textContent = st.i; bump(vi); } vt.textContent = st.t; $("#lp-vv").textContent = st.v;
    if (st.c !== undefined) out(O, `// ¿${st.i} <= ${$("#lp-lim").value}? ${st.c}`, "dim");
    if (st.o) out(O, st.o);
  }
  function step() { if (pos === 0 && !S.length) build(); if (pos >= S.length) { clearInterval(timer); return false; } show(S[pos++]); return true; }
  function run() { clearInterval(timer); build(); timer = setInterval(() => { if (!step()) clearInterval(timer); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 20 : 140); }
  segInit($("#lp-seg"), b => { k = b.dataset.k; run(); });
  $("#lp-run").addEventListener("click", run);
  $("#lp-step").addEventListener("click", () => { clearInterval(timer); if (pos >= S.length || !S.length) build(); step(); });
  ["#lp-n", "#lp-i", "#lp-lim"].forEach(s => $(s).addEventListener("change", () => { clearInterval(timer); build(); }));
  build(); run();
})();

/* =================== U2 · arreglos =================== */
(function arr() {
  const c = [-45, 6, 0, 72, 1543, -89, 0, 62, -3, 1, 6453, 78];
  const box = $("#ar-cells"), o = $("#ar-out");
  box.innerHTML = c.map((v, i) => `<div class="cell" data-i="${i}"><div class="v">${v}</div><div class="i">c[${i}]</div></div>`).join("");
  const hot = i => $$(".cell", box).forEach((e, j) => e.classList.toggle("hot", j === i));
  function go(i) { o.innerHTML = ""; out(o, `<span class="in">System.out.println(c[${i}]);</span>`); if (i < 0 || i >= c.length) { hot(-1); out(o, `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index ${i} out of bounds for length ${c.length}`, "err"); } else { hot(i); out(o, String(c[i]), "ok"); } }
  box.addEventListener("click", e => { const d = e.target.closest(".cell"); if (d) { $("#ar-i").value = d.dataset.i; go(+d.dataset.i); } });
  $("#ar-go").addEventListener("click", () => go(parseInt($("#ar-i").value, 10)));
  let t = null;
  $("#ar-walk").addEventListener("click", () => { clearInterval(t); o.innerHTML = ""; out(o, "for (int i = 0; i < c.length; i++)", "in"); let i = 0; let s = 0; t = setInterval(() => { if (i >= c.length) { clearInterval(t); hot(-1); out(o, `// suma de los ${c.length} elementos = ${s}`, "dim"); return; } hot(i); s += c[i]; out(o, `c[${i}] = ${c[i]}`); i++; }, 260); });
  go(2);
})();

/* =================== U2 · matriz =================== */
(function mx() {
  const box = $("#mx"), o = $("#mx-out");
  function render() {
    const r = +$("#mx-r").value, c = +$("#mx-c").value; $("#mx-ro").textContent = r; $("#mx-co").textContent = c;
    box.style.gridTemplateColumns = `repeat(${c},46px)`;
    let h = ""; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) h += `<button type="button" class="mcell" data-r="${i}" data-c="${j}">${50 + i * c + j + 1}</button>`;
    box.innerHTML = h; o.innerHTML = ""; out(o, `<span class="in">int[][] tabla = new int[${r}][${c}];</span>`); out(o, `tabla.length = ${r} filas · tabla[0].length = ${c} columnas · ${r}×${c} = ${r * c} elementos`);
  }
  box.addEventListener("click", e => { const b = e.target.closest(".mcell"); if (!b) return; const i = +b.dataset.r, j = +b.dataset.c, c = +$("#mx-c").value;
    $$(".mcell", box).forEach(x => { x.classList.toggle("hot", x === b); x.classList.toggle("r", +x.dataset.r === i && x !== b); x.classList.toggle("c", +x.dataset.c === j && x !== b); });
    o.innerHTML = ""; out(o, `<span class="in">tabla[${i}][${j}]</span> = ${b.textContent}`); out(o, `fila ${i}, columna ${j} · posición relativa = (${i}·${c} + ${j})·4 = ${(i * c + j) * 4} bytes`, "dim"); });
  ["#mx-r", "#mx-c"].forEach(s => $(s).addEventListener("input", render)); render();
})();

/* =================== U2 · GestionCalif =================== */
(function gc() {
  const cal = [], o = $("#gc-out"), cells = $("#gc-cells");
  const fmt = x => Number.isInteger(x) ? x + ".0" : String(x);
  function paint() { cells.innerHTML = Array.from({ length: 5 }, (_, i) => `<div class="cell"><div class="v">${i < cal.length ? fmt(cal[i]) : "0.0"}</div><div class="i">[${i}]</div></div>`).join(""); }
  $$("[data-gc]").forEach(b => b.addEventListener("click", () => {
    const op = +b.dataset.gc; out(o, `Seleccione una opción: <span class="in">${op}</span>`);
    if (op === 1) { if (cal.length < 5) { const v = parseFloat($("#gc-in").value); out(o, `Ingrese la calificación: <span class="in">${v}</span>`); cal.push(v); paint(); bump(cells.children[cal.length - 1]); } else out(o, "No se pueden ingresar más calificaciones.", "err"); }
    if (op === 2) { out(o, "Calificaciones registradas:"); cal.forEach((v, i) => out(o, `Calificación ${i + 1}: ${fmt(v)}`)); }
    if (op === 3) { if (!cal.length) out(o, "No hay calificaciones registradas.", "err"); else out(o, "El promedio de las calificaciones es: " + (cal.reduce((a, b) => a + b, 0) / cal.length), "ok"); }
    if (op === 4) { if (!cal.length) out(o, "No hay calificaciones registradas.", "err"); else { out(o, "Mayor calificación: " + fmt(Math.max(...cal)), "ok"); out(o, "Menor calificación: " + fmt(Math.min(...cal)), "ok"); } }
    if (op === 5) { out(o, "Saliendo del programa...", "dim"); cal.length = 0; setTimeout(() => { o.innerHTML = ""; menu(); paint(); }, 1200); }
  }));
  const menu = () => out(o, "\nMenú de opciones:\n1. Ingresar calificaciones\n2. Mostrar calificaciones\n3. Calcular promedio\n4. Mostrar mayor y menor calificación\n5. Salir", "dim");
  [6, 7, 8, 9, 6].forEach(v => cal.push(v)); menu(); paint(); out(o, "// precargadas como en la Figura 36: 6, 7, 8, 9, 6 · promedio 7.2", "dim");
})();

/* =================== U3 · polimorfismo =================== */
(function pm() {
  const svg = $("#pm-svg"), o = $("#pm-out");
  function draw(sel) {
    const box = (x, y, n, m, on) => `<g><rect x="${x}" y="${y}" width="140" height="62" rx="6" fill="${on ? "var(--azul)" : "var(--bg)"}" stroke="var(--azul)" stroke-width="1.8"/><text x="${x + 70}" y="${y + 20}" text-anchor="middle" font-weight="700" fill="${on ? "#fff" : "var(--azul)"}" font-size="13">${n}</text><line x1="${x}" x2="${x + 140}" y1="${y + 28}" y2="${y + 28}" stroke="${on ? "#fff" : "var(--line)"}"/><text x="${x + 70}" y="${y + 47}" text-anchor="middle" font-family="var(--f-mono)" font-size="11" fill="${on ? "var(--oro-2)" : "var(--muted)"}">${m}</text></g>`;
    svg.innerHTML = `<path d="M180 66 V84 M80 84 H280 M80 84 V100 M280 84 V100" stroke="var(--muted)" fill="none" stroke-width="1.5"/><polygon points="173,66 187,66 180,56" fill="var(--bg)" stroke="var(--muted)"/>` +
      box(110, 4, "Mascota", "hacerSonido()", sel === "Mascota") + box(10, 100, "Perro", $("#pm-ov").checked ? "@Override hacerSonido()" : "(hereda)", sel === "Perro") + box(210, 100, "Gato", $("#pm-ov").checked ? "@Override hacerSonido()" : "(hereda)", sel === "Gato");
  }
  function run() {
    const t = $("#pm-type").value, n = $("#pm-name").value || "Fido", ov = $("#pm-ov").checked; draw(t);
    const msg = t === "Perro" && ov ? "El perro hace 'Guau'..." : t === "Gato" && ov ? "El gato hace 'miau'..." : "Esta mascota hace un sonido...";
    out(o, `<span class="in">Mascota m = new ${t}("${esc(n)}"${t === "Mascota" ? "" : t === "Perro" ? ', "Labrador"' : ', "si"'}); m.hacerSonido();</span>`); out(o, msg, "ok");
    if (t !== "Mascota" && !ov) out(o, `// sin @Override, ${t} usa el método heredado de Mascota`, "dim");
  }
  $("#pm-run").addEventListener("click", run); ["#pm-type", "#pm-ov"].forEach(s => $(s).addEventListener("change", () => draw($("#pm-type").value)));
  draw("Perro"); run();
})();

/* =================== U3 · veterinaria =================== */
(function vet() {
  const svg = $("#vet-svg"), o = $("#vet-out"); let st;
  const reset = () => { st = { Luna: false, Michi: false }; o.innerHTML = ""; out(o, "🐾 Bienvenido a la Veterinaria Patitas Felices"); draw(); };
  function draw(active) {
    const b = (id, x, y, t, s, on) => `<g id="v-${id}"><rect x="${x}" y="${y}" width="150" height="54" rx="7" fill="${on ? "var(--oro-soft)" : "var(--bg)"}" stroke="${on ? "var(--oro)" : "var(--azul)"}" stroke-width="1.8"/><text x="${x + 75}" y="${y + 22}" text-anchor="middle" font-weight="700" fill="var(--azul)" font-size="13">${t}</text><text x="${x + 75}" y="${y + 40}" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="var(--f-mono)">${s}</text></g>`;
    svg.innerHTML = `<path id="p1" d="M85 64 V150" stroke="var(--line)" stroke-width="2" fill="none"/><path id="p2" d="M160 37 H220" stroke="var(--line)" stroke-width="2" fill="none"/><path id="p3" d="M295 64 V150 H160" stroke="var(--line)" stroke-width="2" fill="none" stroke-dasharray="5 5"/>` +
      `<text x="92" y="112" font-size="10" fill="var(--muted)">agregación</text><text x="168" y="30" font-size="10" fill="var(--muted)">asociación</text><text x="200" y="168" font-size="10" fill="var(--muted)">atenderMascota(m)</text>` +
      b("d", 10, 10, "Dueño", active === "Ana" ? "Ana" : "Carlos", false) + b("v", 220, 10, "Veterinaria", "Patitas Felices", false) +
      b("m", 10, 150, "Mascota", (active === "Ana" ? "Michi" : "Luna") + (st[active === "Ana" ? "Michi" : "Luna"] ? " · enferma" : " · sana"), st[active === "Ana" ? "Michi" : "Luna"]) +
      `<circle id="msg" r="7" fill="var(--rojo)" opacity="0"/>`;
  }
  function travel(path, cb) {
    const p = $("#" + path, svg), c = $("#msg", svg); if (!p || !c) { cb && cb(); return; } const L = p.getTotalLength(); let t0 = null; c.setAttribute("opacity", 1);
    const f = ts => { if (!t0) t0 = ts; const k = Math.min(1, (ts - t0) / 700); const pt = p.getPointAtLength(L * k); c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); if (k < 1) requestAnimationFrame(f); else { c.setAttribute("opacity", 0); cb && cb(); } };
    requestAnimationFrame(f);
  }
  function llevar(d, m) {
    draw(d); out(o, ` ->${d} lleva a ${m} a la veterinaria.`);
    travel("p2", () => travel("p3", () => { if (st[m]) { out(o, `   Atendiendo a ${m} en Veterinaria Patitas Felices...`); st[m] = false; out(o, `:) ${m} ha sido curado.`, "ok"); } else out(o, `:) ${m} está sano y no necesita atención.`, "ok"); draw(d); }));
  }
  $("#vet-1").addEventListener("click", () => { st.Luna = true; draw("Carlos"); travel("p1"); out(o, ":( Luna se ha enfermado.", "err"); });
  $("#vet-2").addEventListener("click", () => llevar("Carlos", "Luna"));
  $("#vet-3").addEventListener("click", () => llevar("Ana", "Michi"));
  $("#vet-r").addEventListener("click", reset); reset();
})();

/* =================== U3 · biblioteca =================== */
(function lib() {
  const libros = [{ t: "El Principito", d: true }, { t: "Cien años de soledad", d: true }], users = ["Carlos", "María"];
  const box = $("#lib"), o = $("#lib-out");
  function render() {
    box.innerHTML = libros.map((l, i) => `<div class="card" style="display:grid;gap:8px"><div class="hrow"><b style="color:var(--azul)">📘 ${l.t}</b><span class="mono small ${l.d ? "ok-t" : "bad-t"}">disponible = ${l.d}</span></div><div class="hrow">${users.map(u => `<button class="btn sm" data-b="${i}" data-u="${u}" data-a="p">${u}.pedirLibro()</button><button class="btn sm gold" data-b="${i}" data-u="${u}" data-a="d">${u}.devolverLibro()</button>`).join("")}</div></div>`).join("");
  }
  box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const l = libros[+b.dataset.b], u = b.dataset.u;
    if (b.dataset.a === "p") { out(o, `\n ${u} solicita en préstamo el libro: ${l.t}`); if (l.d) { l.d = false; out(o, `✅ Libro prestado con éxito: ${l.t}`, "ok"); } else out(o, `⚠ El libro '${l.t}' se encuentra en préstamo.`, "err"); }
    else { out(o, `\n ${u} devuelve el libro: ${l.t}`); l.d = true; out(o, `↩ Libro devuelto: ${l.t}`, "ok"); }
    render(); });
  render();
})();

/* =================== U3 · herencia =================== */
(function inh() {
  const C = { Persona: { p: null, a: ["nombre", "apaterno", "amaterno", "edad"], x: 115, y: 10 }, Estudiante: { p: "Persona", a: ["numcuenta", "promedio"], x: 10, y: 140 }, Profesor: { p: "Persona", a: ["numempleado", "sueldo"], x: 220, y: 140 } };
  const svg = $("#inh-svg");
  function draw(sel) {
    let h = `<path d="M85 140 V120 H295 V140 M190 120 V92" stroke="var(--muted)" stroke-width="1.6" fill="none"/><polygon points="183,92 197,92 190,80" fill="var(--bg)" stroke="var(--muted)"/>`;
    for (const [n, c] of Object.entries(C)) { const on = n === sel; h += `<g data-c="${n}" style="cursor:pointer"><rect x="${c.x}" y="${c.y}" width="150" height="${n === "Persona" ? 70 : 76}" rx="7" fill="${on ? "var(--azul)" : "var(--bg)"}" stroke="var(--azul)" stroke-width="1.8"/><text x="${c.x + 75}" y="${c.y + 20}" text-anchor="middle" font-weight="700" font-size="13" fill="${on ? "#fff" : "var(--azul)"}">${n}</text><text x="${c.x + 75}" y="${c.y + 40}" text-anchor="middle" font-size="10.5" font-family="var(--f-mono)" fill="${on ? "#dfe8f6" : "var(--muted)"}">${c.a.slice(0, 2).join(", ")}</text><text x="${c.x + 75}" y="${c.y + 56}" text-anchor="middle" font-size="10.5" font-family="var(--f-mono)" fill="${on ? "#dfe8f6" : "var(--muted)"}">${c.a.slice(2).join(", ")}</text></g>`; }
    svg.innerHTML = h;
    const c = C[sel], inherited = c.p ? C[c.p].a : [];
    $("#inh-info").innerHTML = `<b>${sel}</b>${c.p ? ` <code>extends ${c.p}</code> · ${sel} <em>es una</em> ${c.p}` : " · superclase"}<br>` + inherited.map(a => `<span class="chip" style="color:var(--oro);border-color:var(--oro)">${a}</span> `).join("") + c.a.map(a => `<span class="chip kw">${a}</span> `).join("");
  }
  svg.addEventListener("click", e => { const g = e.target.closest("[data-c]"); if (g) draw(g.dataset.c); });
  draw("Estudiante");
})();
(function gm() {
  const mats = [{ n: "Biología", p: "Rubén Andrade Ruiz", c: 8.5 }, { n: "Matemáticas", p: "María Méndez Solís", c: 9.8 }], o = $("#gm-out");
  out(o, "Estudiante estudiante = new Estudiante(\"Rocío Estrada\");", "in");
  $("#gm-add").addEventListener("click", () => { const m = { n: $("#gm-mat").value, p: $("#gm-prof").value, c: +$("#gm-cal").value }; mats.push(m); out(o, `estudiante.agregarMateria(new Materia("${esc(m.n)}", profesor, ${m.c}));  // materias.size() = ${mats.length}`, "in"); });
  $("#gm-show").addEventListener("click", () => { out(o, "\n📚 Materias y calificaciones de Rocío Estrada:"); mats.forEach(m => out(o, `📝 ${esc(m.n)} - Profesor: ${esc(m.p)} | Calificación: ${m.c}`)); });
})();
$("#emoji-tbl").innerHTML = [["👤", "Persona", "\\uD83D\\uDC64"], ["📚", "Libros", "\\uD83D\\uDCDA"], ["📝", "Nota con lápiz", "\\uD83D\\uDCDD"], ["👨‍🏫", "Profesor", "\\uD83D\\uDC68\\u200D\\uD83C\\uDFEB"], ["📌", "Tachuela", "\\uD83D\\uDCCC"], ["🐾", "Huellas de patas", "\\uD83D\\uDC3E"], ["🏥", "Hospital", "\\uD83C\\uDFE5"], ["💉", "Jeringa", "\\uD83D\\uDC89"], ["🐶", "Perro", "\\uD83D\\uDC36"], ["🐱", "Gato", "\\uD83D\\uDC31"], ["👨‍⚕️", "Hombre profesional de la salud (usado como veterinario)", "\\uD83D\\uDC68\\u200D\\u2695\\uFE0F"], ["🔍", "Lupa", "\\uD83D\\uDD0D"]].map(r => `<tr><td style="font-size:1.4rem">${r[0]}</td><td>${r[1]}</td><td class="num">${r[2]}</td></tr>`).join("");

/* =================== U4 · jerarquía Swing =================== */
(function swh() {
  const P = { Object: null, Component: "Object", Container: "Component", Window: "Container", Frame: "Window", Dialog: "Window", JFrame: "Frame", JDialog: "Dialog", JComponent: "Container", JTextComponent: "JComponent", JTextField: "JTextComponent", JTextArea: "JTextComponent", JComboBox: "JComponent", JLabel: "JComponent", JMenuBar: "JComponent", JPanel: "JComponent", AbstractButton: "JComponent", JButton: "AbstractButton", JMenuItem: "AbstractButton", JMenu: "JMenuItem", JToggleButton: "AbstractButton", JCheckBox: "JToggleButton", JRadioButton: "JToggleButton" };
  const pos = { Object: [70, 20], Component: [70, 70], Container: [70, 120], Window: [70, 185], Frame: [20, 245], Dialog: [120, 245], JFrame: [20, 305], JDialog: [120, 305], JComponent: [250, 120], JTextComponent: [400, 30], JTextField: [455, 80], JTextArea: [455, 125], JComboBox: [400, 170], JLabel: [400, 210], JMenuBar: [400, 250], JPanel: [300, 210], AbstractButton: [260, 300], JButton: [400, 300], JMenuItem: [260, 350], JMenu: [260, 398], JToggleButton: [400, 350], JCheckBox: [345, 398], JRadioButton: [455, 398] };
  const svg = $("#sw-svg"); const awt = ["Object", "Component", "Container", "Window", "Frame", "Dialog"];
  function draw(sel) {
    const chain = []; let c = sel; while (c) { chain.push(c); c = P[c]; }
    let h = "";
    for (const [n, p] of Object.entries(P)) if (p) { const a = pos[n], b = pos[p]; const on = chain.includes(n) && chain.includes(p); h += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${on ? "var(--rojo)" : "#c3cbdb"}" stroke-width="${on ? 2.6 : 1.2}"/>`; }
    for (const [n, [x, y]] of Object.entries(pos)) { const on = chain.includes(n), w = n.length * 7.2 + 14; h += `<g data-n="${n}" style="cursor:pointer"><rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="5" fill="${on ? "var(--azul)" : awt.includes(n) ? "var(--oro-soft)" : "var(--azul-soft)"}" stroke="${awt.includes(n) ? "var(--oro)" : "var(--azul-2)"}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-family="var(--f-mono)" fill="${on ? "#fff" : "var(--ink)"}">${n}</text></g>`; }
    svg.innerHTML = h;
    $("#sw-chain").innerHTML = chain.map((x, i) => `<span style="color:${awt.includes(x) ? "var(--oro)" : "var(--azul)"}">${x}</span>`).join(" → ") + `<br><span class="muted">oro = java.awt · azul = javax.swing</span>`;
  }
  svg.addEventListener("click", e => { const g = e.target.closest("[data-n]"); if (g) draw(g.dataset.n); });
  draw("JCheckBox");
})();

/* =================== U4 · Formulario2, Tienda, Menú, Postres =================== */
$$("#f2 .swbtn").forEach(b => b.addEventListener("click", () => { const c = { VERDE: "#00ff00", ROJO: "#ff0000", AZUL: "#0000ff" }[b.dataset.c]; $("#f2").style.background = c; $("#f2-lbl").textContent = b.dataset.c; $("#f2-lbl").style.color = b.dataset.c === "AZUL" ? "#fff" : "#000"; }));
(function tienda() {
  const pr = { Pastel: 5, Helado: 30, Galleta: 15, Flan: 40 }, ta = $("#tp-out");
  $("#tp-add").addEventListener("click", () => { const n = $("#tp-n").value, p = $("#tp-p").value; ta.value += `Cliente: ${n}\nPostre: ${p}\nCosto: $${pr[p]}\n--------------------\n`; ta.scrollTop = ta.scrollHeight; });
})();
(function menubar() {
  const mb = $("#mb"), body = $("#mb-body");
  mb.addEventListener("click", e => {
    const top = e.target.closest(".jmenu > button");
    if (top) { const m = top.parentElement, open = !m.classList.contains("open"); $$(".jmenu", mb).forEach(x => { x.classList.remove("open"); $(".items", x).hidden = true; }); if (open) { m.classList.add("open"); $(".items", m).hidden = false; } return; }
    const it = e.target.closest(".items button"); if (!it) return;
    $$(".jmenu", mb).forEach(x => { x.classList.remove("open"); $(".items", x).hidden = true; });
    body.textContent = it.dataset.exit ? "System.exit(0); // la aplicación se cerraría" : `JMenuItem "${it.textContent}" seleccionado → actionPerformed()`;
  });
  document.addEventListener("click", e => { if (!e.target.closest("#mb")) $$(".jmenu", mb).forEach(x => { x.classList.remove("open"); $(".items", x).hidden = true; }); });
})();
$("#pp-go").addEventListener("click", () => { const r = $('input[name="pp"]:checked'); const t = $$(".tpg").filter(c => c.checked).map(c => c.value); $("#pp-order-out").value = `Tu postre: ${r ? r.value : "Ninguno seleccionado"}\nToppings: ${t.join(", ")}`; });
$("#pp-go").click();

/* =================== U4 · Graphics =================== */
(function gfx() {
  const cv = $("#gx"), g = cv.getContext("2d");
  const COL = { BLUE: "#0000ff", RED: "#ff0000", GREEN: "#00c000", ORANGE: "#ffc800", MAGENTA: "#ff00ff", BLACK: "#000000" };
  const M = {
    drawLine: ["x1", 50, "y1", 30, "x2", 150, "y2", 30], drawRect: ["x", 50, "y", 50, "width", 100, "height", 60], drawRoundRect: ["x", 50, "y", 130, "width", 100, "height", 60, "arcWidth", 20, "arcHeight", 20], drawOval: ["x", 50, "y", 200, "width", 80, "height", 80], drawPolygon: ["dx", 0, "dy", 0],
    fillRect: ["x", 50, "y", 50, "width", 150, "height", 100], fillRoundRect: ["x", 250, "y", 50, "width", 150, "height", 100, "arcWidth", 30, "arcHeight", 30], fillOval: ["x", 50, "y", 200, "width", 150, "height", 100], fillPolygon: ["dx", 0, "dy", 0],
  };
  const sel = $("#gx-m"); sel.innerHTML = Object.keys(M).map(k => `<option>${k}</option>`).join("");
  let vals = {}, extra = null;
  function grid() {
    g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = "#eef1f6"; g.lineWidth = 1; for (let i = 0; i <= 420; i += 10) { g.beginPath(); g.moveTo(i + .5, 0); g.lineTo(i + .5, 340); g.stroke(); g.beginPath(); g.moveTo(0, i + .5); g.lineTo(420, i + .5); g.stroke(); }
    g.strokeStyle = "#d3d9e5"; for (let i = 0; i <= 420; i += 50) { g.beginPath(); g.moveTo(i + .5, 0); g.lineTo(i + .5, 340); g.stroke(); g.beginPath(); g.moveTo(0, i + .5); g.lineTo(420, i + .5); g.stroke(); }
    g.fillStyle = "#8a93a8"; g.font = "10px JetBrains Mono, monospace"; for (let i = 50; i < 420; i += 50) { g.fillText(i, i + 2, 10); if (i < 340) g.fillText(i, 2, i - 2); }
    g.fillStyle = "#c8102e"; g.fillText("(0,0)", 3, 22); g.beginPath(); g.moveTo(380, 330); g.lineTo(410, 330); g.strokeStyle = "#c8102e"; g.stroke(); g.fillText("x→", 384, 324); g.beginPath(); g.moveTo(410, 290); g.lineTo(410, 330); g.stroke(); g.fillText("y↓", 396, 288);
  }
  function rr(x, y, w, h, aw, ah) { const rx = Math.min(aw / 2, w / 2), ry = Math.min(ah / 2, h / 2); g.beginPath(); g.ellipse ? (g.moveTo(x + rx, y), g.lineTo(x + w - rx, y), g.ellipse(x + w - rx, y + ry, rx, ry, 0, -Math.PI / 2, 0), g.lineTo(x + w, y + h - ry), g.ellipse(x + w - rx, y + h - ry, rx, ry, 0, 0, Math.PI / 2), g.lineTo(x + rx, y + h), g.ellipse(x + rx, y + h - ry, rx, ry, 0, Math.PI / 2, Math.PI), g.lineTo(x, y + ry), g.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, Math.PI * 1.5)) : g.rect(x, y, w, h); g.closePath(); }
  function shape(m, v, col) {
    g.strokeStyle = g.fillStyle = col; g.lineWidth = 1.5; const fill = m.startsWith("fill");
    if (m === "drawLine") { g.beginPath(); g.moveTo(v.x1, v.y1); g.lineTo(v.x2, v.y2); g.stroke(); return; }
    if (/Rect$/.test(m) && !/Round/.test(m)) { fill ? g.fillRect(v.x, v.y, v.width, v.height) : g.strokeRect(v.x + .5, v.y + .5, v.width, v.height); return; }
    if (/RoundRect/.test(m)) { rr(v.x, v.y, v.width, v.height, v.arcWidth, v.arcHeight); fill ? g.fill() : g.stroke(); return; }
    if (/Oval/.test(m)) { g.beginPath(); g.ellipse(v.x + v.width / 2, v.y + v.height / 2, Math.max(.1, v.width / 2), Math.max(.1, v.height / 2), 0, 0, Math.PI * 2); fill ? g.fill() : g.stroke(); return; }
    if (/Polygon/.test(m)) { const P = polyPts(m, v); g.beginPath(); P.x.forEach((x, i) => i ? g.lineTo(x, P.y[i]) : g.moveTo(x, P.y[i])); g.closePath(); fill ? g.fill() : g.stroke(); }
  }
  const polyPts = (m, v) => m === "fillPolygon" ? { x: [250, 320, 400].map(a => a + v.dx), y: [300, 200, 250].map(a => a + v.dy) } : { x: [50, 100, 150].map(a => a + v.dx), y: [300, 250, 300].map(a => a + v.dy) };
  function javaCall(m, v) {
    if (/Polygon/.test(m)) { const P = polyPts(m, v); return `int[] xPoints = {${P.x.join(", ")}};\nint[] yPoints = {${P.y.join(", ")}};\ng.${m}(xPoints, yPoints, 3);`; }
    return `g.${m}(${Object.values(v).join(", ")});`;
  }
  function sliders() {
    const m = sel.value, d = M[m]; vals = {}; let h = "";
    for (let i = 0; i < d.length; i += 2) { const k = d[i], v = d[i + 1]; vals[k] = v; const mx = k.startsWith("d") && k.length === 2 ? 60 : /^(y|y1|y2|height)$/.test(k) ? 340 : 420, mn = k.startsWith("d") && k.length === 2 ? -60 : 0; h += `<div class="slider-row"><label for="sl-${k}" class="mono">${k}</label><input type="range" id="sl-${k}" min="${mn}" max="${mx}" value="${v}" data-k="${k}"><output class="mono">${v}</output></div>`; }
    $("#gx-sl").innerHTML = h; extra = null; paint();
  }
  function paint() {
    grid();
    if (extra) extra.forEach(([m, v, c]) => shape(m, v, COL[c]));
    const m = sel.value; shape(m, vals, COL[$("#gx-c").value]);
    setCode($("#gx-code"), `g.setColor(Color.${$("#gx-c").value});\n` + javaCall(m, vals));
  }
  $("#gx-sl").addEventListener("input", e => { const k = e.target.dataset.k; if (!k) return; vals[k] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; paint(); });
  sel.addEventListener("change", sliders); $("#gx-c").addEventListener("change", paint);
  cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); const x = Math.round((e.clientX - r.left) * cv.width / r.width), y = Math.round((e.clientY - r.top) * cv.height / r.height); $("#gx-pos").textContent = `x = ${x}, y = ${y}  (y crece hacia abajo)`; });
  $("#gx-ex1").addEventListener("click", () => { sel.value = "drawLine"; sliders(); extra = [["drawRect", { x: 50, y: 50, width: 100, height: 60 }, "BLUE"], ["drawRoundRect", { x: 50, y: 130, width: 100, height: 60, arcWidth: 20, arcHeight: 20 }, "GREEN"], ["drawOval", { x: 50, y: 200, width: 80, height: 80 }, "ORANGE"], ["drawPolygon", { dx: 0, dy: 0 }, "MAGENTA"]]; $("#gx-c").value = "RED"; paint(); setCode($("#gx-code"), "g.setColor(Color.RED);     g.drawLine(50, 30, 150, 30);\ng.setColor(Color.BLUE);    g.drawRect(50, 50, 100, 60);\ng.setColor(Color.GREEN);   g.drawRoundRect(50, 130, 100, 60, 20, 20);\ng.setColor(Color.ORANGE);  g.drawOval(50, 200, 80, 80);\ng.setColor(Color.MAGENTA); g.drawPolygon(x, y, 3); // x={50,100,150} y={300,250,300}"); });
  $("#gx-ex2").addEventListener("click", () => { sel.value = "fillRect"; sliders(); extra = [["fillRoundRect", { x: 250, y: 50, width: 150, height: 100, arcWidth: 30, arcHeight: 30 }, "BLUE"], ["fillOval", { x: 50, y: 200, width: 150, height: 100 }, "BLUE"], ["fillPolygon", { dx: 0, dy: 0 }, "BLUE"]]; $("#gx-c").value = "BLUE"; paint(); setCode($("#gx-code"), "g2d.setColor(Color.BLUE);\ng2d.fillRect(50, 50, 150, 100);\ng2d.fillRoundRect(250, 50, 150, 100, 30, 30);\ng2d.fillOval(50, 200, 150, 100);\nint[] xPoints = {250, 320, 400};\nint[] yPoints = {300, 200, 250};\ng2d.fillPolygon(xPoints, yPoints, 3);"); });
  sliders(); $("#gx-ex1").click();
})();

/* =================== U4 · Tableta =================== */
(function tab() {
  const cv = $("#tab"), g = cv.getContext("2d"), STEP = 10; let x = 200, y = 130, pts = [[x, y]];
  function paint() { g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = "#000"; g.lineWidth = 2; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.fillStyle = "#c8102e"; g.fillRect(x - 3, y - 3, 6, 6); $("#tab-st").textContent = `x=${x} y=${y} · points.size()=${pts.length}`; }
  function key(k) { if (k === "ArrowUp") y -= STEP; else if (k === "ArrowDown") y += STEP; else if (k === "ArrowLeft") x -= STEP; else if (k === "ArrowRight") x += STEP; else return false; x = Math.max(0, Math.min(cv.width, x)); y = Math.max(0, Math.min(cv.height, y)); pts.push([x, y]); paint(); return true; }
  cv.addEventListener("keydown", e => { if (key(e.key)) e.preventDefault(); });
  $$("[data-k]", cv.closest(".lab")).forEach(b => b.addEventListener("click", () => key(b.dataset.k)));
  $("#tab-clr").addEventListener("click", () => { pts = [[x, y]]; paint(); });
  ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowUp", "ArrowUp", "ArrowRight", "ArrowRight", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowLeft"].forEach(k => key(k));
})();

/* =================== U4 · Máquina expendedora =================== */
(function me() {
  let din = 0; const grid = $("#me-grid"), msg = $("#me-msg");
  const cells = [["$1", "m", 1], ["$2", "m", 2], ["$5", "m", 5], ["$10", "m", 10], [], [], [], [], ["DESPACHAR A ($3)", "p", 3], ["DESPACHAR B ($5)", "p", 5], ["DESPACHAR C ($7)", "p", 7], [], ["Reiniciar", "r", 0], [], [], []];
  grid.innerHTML = cells.map((c, i) => c.length ? `<button class="swbtn" data-i="${i}" style="font-size:.72rem;padding:6px 2px">${c[0]}</button>` : "<span></span>").join("");
  const upd = () => { $("#me-din").textContent = `Dinero ingresado: $${din}`; $("#me-sal").textContent = `Saldo actual: $${din}`; };
  grid.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const [t, k, v] = cells[+b.dataset.i];
    if (k === "m") { if (din + v > 10) { msg.style.color = "var(--rojo)"; msg.textContent = "No puedes ingresar más de $10"; } else { din += v; msg.style.color = "var(--azul)"; msg.textContent = `Ingresaste ${t}`; } }
    if (k === "p") { if (din >= v) { din -= v; msg.style.color = "var(--verde)"; msg.textContent = `Producto despachado. Cambio disponible: $${din}`; } else { msg.style.color = "var(--rojo)"; msg.textContent = "Saldo insuficiente"; } }
    if (k === "r") { din = 0; msg.textContent = "Saldo reiniciado"; msg.style.color = "var(--muted)"; }
    upd(); });
})();

/* =================== Reactivos =================== */
const RQ = (function () {
  const list = $("#qlist"); let fu = "0", fs = "all", order = BANK.map((_, i) => i);
  let ans = store.get("ans", {});
  const L = "ABCDE";
  function qHTML(q) {
    const st = ans[q.id];
    let h = `<article class="q ${st !== undefined ? (st === q.a ? "ok" : "bad") : ""}" data-id="${q.id}"><div class="q-top"><span class="id">${q.s === "Banco" ? "Reactivo " + q.id : q.id.replace("G", "Autoeval. ")}</span><span class="src">U${q.u} · ${q.s === "Banco" ? "banco" : "autoevaluación"}</span></div>`;
    h += `<div class="q-text">${esc(q.q)}${q.list ? `<ul class="list">${q.list.map(l => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}</div>`;
    if (q.code) h += `<pre style="border-radius:8px;margin-bottom:10px"><code class="language-java">${esc(q.code)}</code></pre>`;
    if (q.mock) h += `<div class="mock">${q.mock}</div>`;
    h += `<div class="opts">${q.o.map((o, i) => `<button type="button" class="opt ${st !== undefined && i === q.a ? "right" : ""} ${st !== undefined && st === i && i !== q.a ? "wrong" : ""}" data-i="${i}" ${st !== undefined ? "disabled" : ""}><span class="l">${L[i]})</span><span class="t">${esc(o)}</span></button>`).join("")}</div>`;
    h += `<div class="fb"><span class="verdict">${st === q.a ? ICO("check-c") + "Correcto." : ICO("x-c") + "Incorrecto. La respuesta es " + L[q.a] + "."}</span> ${esc(q.e || "")}${q.nota ? `<div class="note" style="margin-top:8px"><b>Nota:</b> ${esc(q.nota)}</div>` : ""}</div></article>`;
    return h;
  }
  function render() {
    const qs = order.map(i => BANK[i]).filter(q => (fu === "0" || q.u === +fu) && (fs === "all" || q.s === fs));
    list.innerHTML = qs.map(qHTML).join("");
    $$("pre", list).forEach(p => { hl(p.querySelector("code")); addCopy(p); });
    score(qs);
  }
  function score(qs) {
    qs = qs || BANK.filter(q => (fu === "0" || q.u === +fu) && (fs === "all" || q.s === fs));
    const done = qs.filter(q => ans[q.id] !== undefined), ok = done.filter(q => ans[q.id] === q.a);
    $("#rq-score").textContent = `${ok.length} aciertos · ${done.length} / ${qs.length} contestados`;
    $("#rq-meter").style.width = (qs.length ? ok.length / qs.length * 100 : 0) + "%";
    avance();
  }
  list.addEventListener("click", e => {
    const b = e.target.closest(".opt"); if (!b || b.disabled) return;
    const art = b.closest(".q"), q = BANK.find(x => x.id === art.dataset.id), i = +b.dataset.i;
    ans[q.id] = i; store.set("ans", ans);
    $$(".opt", art).forEach((o, j) => { o.disabled = true; if (j === q.a) o.classList.add("right"); });
    if (i !== q.a) b.classList.add("wrong");
    art.classList.add(i === q.a ? "ok" : "bad");
    art.querySelector(".verdict").innerHTML = i === q.a ? ICO("check-c") + "Correcto." : ICO("x-c") + "Incorrecto. La respuesta es " + L[q.a] + ".";
    score();
    Track.reactivo(q, i);
  });
  segInit($("#rq-u"), b => { fu = b.dataset.u; render(); });
  segInit($("#rq-s"), b => { fs = b.dataset.s; render(); });
  $("#rq-shuffle").addEventListener("click", () => { order.sort(() => Math.random() - .5); render(); });
  $("#rq-reset").addEventListener("click", () => { Track.event("reactivos_reiniciados", "Reactivos", "", Object.keys(ans).length); ans = {}; store.set("ans", ans); order = BANK.map((_, i) => i); render(); });
  function avance() {
    $("#avance tbody").innerHTML = [1, 2, 3, 4].map(u => { const qs = BANK.filter(q => q.u === u), d = qs.filter(q => ans[q.id] !== undefined), ok = d.filter(q => ans[q.id] === q.a); const p = qs.length ? Math.round(ok.length / qs.length * 100) : 0; return `<tr><td><a href="#u${u}">Unidad ${u}</a></td><td class="num">${d.length} / ${qs.length}</td><td class="num">${ok.length}</td><td><div class="hrow" style="flex-wrap:nowrap"><div class="meter" style="width:120px"><i style="width:${p}%"></i></div><span class="num">${p}%</span></div></td></tr>`; }).join("");
  }
  render();
  return { render };
})();
$("#st-react").textContent = BANK.length;

/* =================== Índice de códigos =================== */
$("#code-idx").innerHTML = CODES.map(c => `<tr><td class="num">${c[0]}</td><td>${c[1]}</td><td><a href="${c[2]}">ver ${c[2]}</a></td></tr>`).join("");

/* abrir el <details> de código al llegar por enlace */
addEventListener("hashchange", () => { const t = $(location.hash); if (t) { const d = t.querySelector("details.code"); if (d) d.open = true; } });

/* resaltar todo el código estático */
if (window.Prism) Prism.highlightAll();

/* =========================================================
   INTERFAZ · modales Bootstrap, sesión, examen, encuesta,
   aparición al hacer scroll y panel de métricas
   ========================================================= */

/* ---------- Ayudas para Bootstrap (con respaldo si el CDN no carga) ---------- */
const hasBS = () => !!(window.bootstrap && bootstrap.Modal);
function Modal(id, opts) {
  const el = document.getElementById(id);
  if (hasBS()) return bootstrap.Modal.getOrCreateInstance(el, opts || {});
  if (!el._fb) el._fb = {
    show() { if (el.classList.contains("show")) return; el.style.display = "block"; el.removeAttribute("aria-hidden"); el.setAttribute("aria-modal", "true"); el.setAttribute("role", "dialog");
      const b = document.createElement("div"); b.className = "modal-backdrop fade show"; document.body.appendChild(b); el._bd = b; document.body.classList.add("modal-open");
      requestAnimationFrame(() => { el.classList.add("show"); el.dispatchEvent(new Event("shown.bs.modal")); }); },
    hide() { if (!el.classList.contains("show")) return; el.classList.remove("show"); el.style.display = "none"; el.setAttribute("aria-hidden", "true"); el.removeAttribute("aria-modal"); if (el._bd) el._bd.remove();
      if (!document.querySelector(".modal.show")) document.body.classList.remove("modal-open"); el.dispatchEvent(new Event("hidden.bs.modal")); },
  };
  return el._fb;
}
document.addEventListener("click", e => {
  if (hasBS()) return;
  const d = e.target.closest('[data-bs-dismiss="modal"]'); if (d) { const m = d.closest(".modal"); if (m) Modal(m.id).hide(); return; }
  const t = e.target.closest('[data-bs-toggle="dropdown"]');
  $$(".dropdown-menu.show").forEach(x => { if (!t || x !== t.nextElementSibling) x.classList.remove("show"); });
  if (t) { e.preventDefault(); const m = t.nextElementSibling; m.classList.toggle("show"); t.setAttribute("aria-expanded", m.classList.contains("show")); }
});
let toastTimer;
// Al abrir cualquier ventana (examen, encuesta, panel) se retira el aviso para que no tape nada
function hideToast() { const t = $("#toast"); if (window.bootstrap && bootstrap.Toast) { const i = bootstrap.Toast.getInstance(t); if (i) i.hide(); } t.classList.remove("show"); }
document.addEventListener("show.bs.modal", hideToast);
$("#menu-btn").addEventListener("click", hideToast);
function toast(msg) {
  const t = $("#toast"); $("#toast-body").textContent = msg;
  if (window.bootstrap && bootstrap.Toast) { bootstrap.Toast.getOrCreateInstance(t, { delay: 3800 }).show(); return; }
  t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 3800);
}
const firstName = n => (n || "").trim().split(/\s+/)[0] || "";
const initials = n => (n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();

/* ---------- Menús por unidad (dropdown) y píldoras de apartados (nav-pills) ---------- */
(function apartados() {
  ["u1", "u2", "u3", "u4"].forEach((u, k) => {
    const sec = $("#" + u), aprs = $$(".apr", sec);
    const items = aprs.map(a => ({ id: a.id, n: $(".apr-head .n", a).textContent, t: $(".apr-head h3", a).textContent }));
    const menu = $(`.dropdown-menu[data-unit="${u}"]`);
    menu.innerHTML = `<li><a class="dropdown-item all" href="#${u}">Ver toda la Unidad ${k + 1}</a></li><li><hr class="dropdown-divider"></li>` + items.map(i => `<li><a class="dropdown-item" href="#${i.id}"><b>${esc(i.n)}</b><span>${esc(i.t)}</span></a></li>`).join("");
    const pills = document.createElement("nav");
    pills.className = "nav nav-pills apr-pills"; pills.setAttribute("aria-label", "Apartados de la Unidad " + (k + 1));
    pills.innerHTML = items.map(i => `<a class="nav-link" href="#${i.id}" data-apr="${i.id}"><b>${esc(i.n)}</b>${esc(i.t.length > 34 ? i.t.slice(0, 32) + "…" : i.t)}</a>`).join("");
    const head = $(".unit-head", sec); const terms = head.nextElementSibling;
    head.after(pills);
  });
  // Al elegir un apartado: abrir su acordeón (en celular) y cerrar el menú
  document.addEventListener("click", e => {
    const a = e.target.closest(".dropdown-item[href^='#'], .apr-pills .nav-link"); if (!a) return;
    const t = $(a.getAttribute("href")); if (t && typeof Responsive !== "undefined") Responsive.reveal(t);
    Track.event("navegacion", "", a.textContent.trim().slice(0, 60), a.closest(".apr-pills") ? "píldora" : "menú");
  });
  // Píldora activa según el apartado visible
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id, link = $(`.apr-pills .nav-link[data-apr="${id}"]`); if (!link) return;
      const bar = link.parentElement; $$(".nav-link", bar).forEach(l => l.classList.toggle("active", l === link));
      bar.scrollTo({ left: link.offsetLeft - 40, behavior: "smooth" });
    }), { rootMargin: "-35% 0px -55% 0px" });
    $$(".apr").forEach(a => io.observe(a));
  }
})();

/* ---------- Aparición progresiva al hacer scroll ---------- */
(function reveal() {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sel = [".hero-grid > *", ".stats > div", ".unit-head", "dl.terms > div", ".apr", "#ruta-cards > .card", ".ex-rules > .card", ".tbl-wrap", ".cred-grid > div", "#codigos .grid2 > div"];
  const els = []; sel.forEach(s => $$(s).forEach((el, i) => { if (!els.includes(el)) { el.classList.add("rv"); el.style.setProperty("--d", i % 6); els.push(el); } }));
  const vh = innerHeight;
  els.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) el.classList.add("in"); });
  document.documentElement.classList.add("rv-on");
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  els.forEach(el => { if (!el.classList.contains("in")) io.observe(el); });
  // Si se salta por enlace, mostrar todo lo que quede arriba
  addEventListener("hashchange", () => setTimeout(() => els.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }), 400));
})();

/* ---------- Encabezado con el usuario ---------- */
function paintUser() {
  const s = Session.get(), dd = $("#user-dd"), mn = $("#mn-user");
  if (!s) { dd.hidden = true; mn.innerHTML = ""; return; }
  dd.hidden = false;
  $("#user-ini").textContent = initials(s.nombre); $("#user-name").textContent = firstName(s.nombre);
  $("#user-meta").textContent = `${s.nombre} · ${s.cuenta}`;
  mn.innerHTML = `<span class="avatar">${esc(initials(s.nombre))}</span><span><b>${esc(s.nombre)}</b><br><span class="mono small muted">${esc(s.cuenta)}</span></span><button class="btn sm" type="button" data-logout>Salir</button><button class="mn-survey" type="button" data-survey>${ICO("star")}<span class="sv-lbl">Responder la encuesta</span></button>`;
  try { Survey.paintCta(); } catch (e) { /* aún no se inicializa */ }
}
function logout() { Session.end("Cerrada por el usuario"); Outbox.beacon(); Outbox.flush().finally(() => location.reload()); setTimeout(() => location.reload(), 1500); }
$("#user-logout").addEventListener("click", logout);
$("#mn-user").addEventListener("click", e => {
  if (e.target.closest("[data-logout]")) logout();
  if (e.target.closest("[data-survey]")) { $("#mnav").classList.remove("open"); document.body.classList.remove("mnav-open"); $("#menu-btn").setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; Survey.open("menú móvil"); }
});
$("#mn-top").addEventListener("click", () => { $("#mnav").classList.remove("open"); $("#menu-btn").setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; scrollTo({ top: 0, behavior: "smooth" }); });

/* ---------- Modal de inicio de sesión ---------- */
const Login = (function () {
  const f = $("#loginForm"), nom = $("#lg-nombre"), cta = $("#lg-cuenta"), doc = $("#lg-docente");
  // Nombre: solo letras (con acentos y ñ), espacios, apóstrofo y guion; nada de números
  const okNom = () => /^\p{L}[\p{L}'-]+(\s+\p{L}[\p{L}'-]*)+$/u.test(nom.value.trim()) && nom.value.trim().split(/\s+/).filter(w => w.length >= 2).length >= 2;
  const okCta = () => /^[A-Za-z0-9]{6,10}$/.test(cta.value);
  nom.addEventListener("input", () => { const v = nom.value.replace(/[^\p{L}\s'-]/gu, "").replace(/\s{2,}/g, " ").replace(/^\s+/, "").slice(0, 80); if (v !== nom.value) nom.value = v; });
  function check() { nom.classList.toggle("is-invalid", !okNom()); cta.classList.toggle("is-invalid", !okCta()); return okNom() && okCta(); }
  cta.addEventListener("input", () => { const v = cta.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 10); if (v !== cta.value) cta.value = v; });
  [nom, cta].forEach(i => i.addEventListener("input", () => { if (i.classList.contains("is-invalid")) check(); }));
  const small = ["de", "del", "la", "las", "los", "y"];
  const pretty = v => v.trim().split(/\s+/).map((w, i) => { const lw = w.toLocaleLowerCase("es-MX"); return i && small.includes(lw) ? lw : lw.charAt(0).toLocaleUpperCase("es-MX") + lw.slice(1); }).join(" ");
  f.addEventListener("submit", e => {
    e.preventDefault(); if (!check()) { (okNom() ? cta : nom).focus(); return; }
    const data = { nombre: pretty(nom.value), cuenta: cta.value.replace(/[\s-]/g, ""), perfil: doc.checked ? "Docente" : "Alumno(a)" };
    const r = Session.enter(data);
    if (r === "switched") { LS.set(K.flags, { welcome: true }); location.reload(); return; }
    Modal("loginModal").hide(); lastAct = Date.now();
    if (r === "same") { paintUser(); Survey.paintCta(); toast(`¡Hola de nuevo, ${firstName(data.nombre)}! Continuamos donde te quedaste.`); Survey.resume(); Exam.boot(); }
    else { afterLogin(true); toast(`¡Hola, ${firstName(data.nombre)}! Tu sesión está activa.`); }
  });
  $("#loginModal").addEventListener("shown.bs.modal", () => nom.focus());
  function rol() {
    const d = doc.checked;
    $("#lg-cuenta-lbl").textContent = d ? "Número de trabajador" : "Número de cuenta";
    cta.placeholder = "De 6 a 10 caracteres";
  }
  $$("#lg-switch input").forEach(r => r.addEventListener("change", rol));
  function reset() { f.reset(); $("#lg-alumno").checked = true; rol(); nom.classList.remove("is-invalid"); cta.classList.remove("is-invalid"); }
  return {
    open() {
      reset();
      const others = $$(".modal.show").filter(m => m.id !== "loginModal");
      others.forEach(m => Modal(m.id).hide());
      setTimeout(() => Modal("loginModal", { backdrop: "static", keyboard: false }).show(), others.length ? 380 : 0);
    },
  };
})();

/* ---------- Inactividad: 5 minutos sin usar la página vuelven a pedir los datos ---------- */
let lastAct = Date.now();
["pointerdown", "keydown", "wheel", "touchstart", "scroll", "input"].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
function checkIdle() {
  if (!Session.get() || Session.locked()) return;
  if ($("#examModal").classList.contains("show")) { lastAct = Date.now(); }   // durante el examen no se bloquea
  if (Date.now() - lastAct > CONFIG.IDLE_MIN * 60000) { Session.lock("Inactividad"); paintUser(); Login.open(); return; }
  Session.touch();
}

/* ---------- Seguimiento: secciones, tiempo, laboratorios y código copiado ---------- */
const Tracker = (function () {
  const ids = Object.keys(SECTION_NAMES), vis = {};
  let current = "inicio", lastRow = 0;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { es.forEach(en => vis[en.target.id] = en.isIntersecting ? en.intersectionRatio * en.target.offsetHeight : 0); let best = current, bv = -1; for (const k in vis) if (vis[k] > bv) { bv = vis[k]; best = k; } current = best; seen(current); }, { threshold: [0, .1, .25, .5, .75] });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
  function seen(id) { if (!Session.get() || !id || M.seen.includes(id)) return; M.seen.push(id); saveM(); Track.dirty = true; Track.event("seccion", SECTION_NAMES[id] || id, "Primera visita", ""); }
  setInterval(() => {
    if (document.visibilityState !== "visible" || !Session.get() || document.querySelector(".modal.show#loginModal")) return;
    M.secs[current] = (M.secs[current] || 0) + 1; M.active++;
    if (M.active % 5 === 0) saveM();
  }, 1000);
  setInterval(() => { if (document.visibilityState === "visible") checkIdle(); }, CONFIG.HEARTBEAT_S * 1000);
  setInterval(() => { if (Session.get() && (Track.dirty || Date.now() - lastRow > 60000)) { saveM(); Session.row("Activa"); Track.dirty = false; lastRow = Date.now(); } }, 30000);
  // Laboratorios usados (primera interacción de cada uno en la sesión)
  document.addEventListener("pointerdown", lab, true); document.addEventListener("keydown", lab, true);
  function lab(e) {
    const l = e.target.closest && e.target.closest(".lab"); if (!l || !Session.get()) return;
    const name = l.dataset.label || "laboratorio"; if (M.labs.includes(name)) return;
    M.labs.push(name); saveM(); Track.dirty = true;
    const sec = l.closest("section"); Track.event("laboratorio", sec ? SECTION_NAMES[sec.id] || sec.id : "", name, "");
  }
  document.addEventListener("click", e => {
    const c = e.target.closest(".copy"); if (!c) return;
    const f = c.closest("details") && $(".file", c.closest("details")); Track.event("copiar_codigo", "", f ? f.textContent : "fragmento", "");
  });
  return { get current() { return current; } };
})();

/* ---------- Cierre de página, regreso y reconexión ---------- */
function onLeave() { if (!Session.get() || Session.locked()) return; Session.touch(); saveM(); Session.row("Página cerrada o en segundo plano"); Outbox.beacon(); }
addEventListener("pagehide", onLeave);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") { onLeave(); return; }
  // Volvió a la pestaña: más de 2 horas → termina; más de 5 minutos → pide de nuevo los datos
  if (Session.get() && !Session.locked()) {
    if (Session.hardExpired()) { Session.end("Expirada"); location.reload(); return; }
    if (Session.idle()) { Session.lock("Regresó después de " + CONFIG.IDLE_MIN + " min"); paintUser(); Login.open(); return; }
    lastAct = Date.now(); Session.touch();
  }
  Outbox.flush();
});
addEventListener("online", () => Outbox.flush());
setInterval(() => Outbox.flush(), CONFIG.FLUSH_S * 1000);

/* ---------- Examen en modal (modo concentración) ---------- */
const Exam = (function () {
  let key = "sim", E, D = null, timer = null, finished = false;
  const L = "abcde", modal = () => Modal("examModal", { backdrop: "static", keyboard: false });
  segInit($("#ex-sel"), b => { key = b.dataset.e; $("#ex-min").value = { sim: 60, m2: 50, m3: 80 }[key]; });
  const save = () => LS.set(K.exam, D);
  function start() {
    E = EXAMS[key]; finished = false;
    const min = Math.max(1, +$("#ex-min").value || 60);
    D = { id: uid("ex"), key, resp: Array(E.q.length).fill(null), cur: 0, start: Date.now(), deadline: Date.now() + min * 60000, min };
    save(); Track.event("examen_inicio", "Examen", E.t, min); open();
  }
  function open() { E = EXAMS[D.key]; finished = false; $("#examTitle").textContent = E.t; $("#examKicker").textContent = E.q.length + " preguntas · modo concentración"; render(); tick(); clearInterval(timer); timer = setInterval(tick, 1000); modal().show(); }
  function tick() {
    if (!D || finished) return;
    const left = Math.max(0, Math.round((D.deadline - Date.now()) / 1000)), t = $("#ex-t");
    t.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`; t.parentElement.classList.toggle("low", left < 300);
    if (left <= 0) finish("Tiempo agotado");
  }
  function counts() { const ans = D.resp.filter(r => r !== null).length, ok = D.resp.filter((r, i) => r === E.q[i].a).length; return { ans, ok }; }
  function grade(ok) { let g = E.scale[E.scale.length - 1][1]; for (const [max, cal] of E.scale) if (ok <= max) { g = cal; break; } return g; }
  function render() {
    const q = E.q[D.cur], m = $("#ex-main"), c = counts();
    $("#ex-count").textContent = finished ? `${c.ok} aciertos de ${E.q.length}` : `${c.ans} de ${E.q.length} contestadas`;
    $("#ex-bar").style.width = (finished ? 100 : c.ans / E.q.length * 100) + "%";
    $("#ex-nav").innerHTML = E.q.map((qq, i) => { let k = ""; if (finished) k = D.resp[i] === qq.a ? "ok" : "bad"; else if (D.resp[i] !== null) k = "ans"; return `<button type="button" class="${k} ${i === D.cur ? "cur" : ""}" data-i="${i}" aria-label="Pregunta ${i + 1}">${i + 1}</button>`; }).join("");
    let h = finished ? m.dataset.res || "" : "";
    h += `<article class="q ${finished ? (D.resp[D.cur] === q.a ? "ok" : "bad") : ""}"><div class="q-top"><span class="id">Pregunta ${D.cur + 1} de ${E.q.length}</span></div><div class="q-text">${esc(q.q)}</div>`;
    if (q.code) h += `<pre style="border-radius:8px;margin-bottom:10px"><code class="language-java">${esc(q.code)}</code></pre>`;
    if (q.mock) h += `<div class="mock">${q.mock}</div>`;
    h += `<div class="opts">${q.o.map((o, i) => { const sel = D.resp[D.cur] === i; const cls = finished ? (i === q.a ? "right" : sel ? "wrong" : "") : ""; return `<button type="button" class="opt ${cls}" data-i="${i}" ${finished ? "disabled" : ""} aria-pressed="${sel}" style="${sel && !finished ? "border-color:var(--azul);background:var(--azul-soft)" : ""}"><span class="l">${L[i]})</span><span class="t">${esc(o)}</span></button>`; }).join("")}</div>`;
    if (finished) h += `<div class="fb" style="display:block"><span class="verdict">${D.resp[D.cur] === q.a ? ICO("check-c") + "Correcto." : ICO("x-c") + "Respuesta correcta: " + L[q.a] + "."}</span>${q.nota ? `<div class="note" style="margin-top:8px"><b>Nota:</b> ${esc(q.nota)}</div>` : ""}</div>`;
    h += `</article>`;
    m.innerHTML = h; m.parentElement.parentElement.classList.toggle("ex-done", finished);
    $$("pre", m).forEach(p => { hl(p.querySelector("code")); addCopy(p); });
    // Pie del examen: «Finalizar y enviar» aparece solo en la última pregunta; la ✕ cierra en cualquier momento
    const last = D.cur === E.q.length - 1, pend = E.q.length - c.ans, step = $("#ex-step");
    $("#ex-prev").disabled = D.cur === 0;
    $("#ex-next").hidden = last;
    $("#ex-fin").hidden = !finished && !last;
    $("#ex-fin").innerHTML = finished ? `${ICO("x")}<span>Cerrar</span>` : `${ICO("send")}<span>Finalizar y enviar</span>`;
    if (!finished && last) { step.className = pend ? "ex-pend" : "ex-pend ok"; step.innerHTML = pend ? `${ICO("alert")}Te faltan ${pend} sin contestar` : `${ICO("check-c")}Todas contestadas`; }
    else { step.className = "ex-step"; step.textContent = finished ? "Modo revisión" : `Pregunta ${D.cur + 1} de ${E.q.length}`; }
  }
  $("#ex-nav").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; D.cur = +b.dataset.i; save(); render(); $("#ex-main").scrollIntoView({ block: "start" }); });
  $("#ex-main").addEventListener("click", e => { const b = e.target.closest(".opt"); if (!b || finished) return; D.resp[D.cur] = +b.dataset.i; save(); render(); });
  $("#ex-prev").addEventListener("click", () => { if (D.cur > 0) { D.cur--; save(); render(); } });
  $("#ex-next").addEventListener("click", () => { if (D.cur < E.q.length - 1) { D.cur++; save(); render(); } });
  $("#ex-fin").addEventListener("click", () => { if (finished) modal().hide(); else finish("Finalizado"); });
  $("#ex-x").addEventListener("click", () => {
    if (!finished && D) { record("Cerrado sin finalizar"); Track.event("examen_cerrado", "Examen", E.t, counts().ans); paintResume(); }
    clearInterval(timer); modal().hide();
  });
  $("#examModal").addEventListener("hidden.bs.modal", () => { clearInterval(timer); if (finished) { D = null; paintHistory(); Survey.promptOnce("examen"); } });
  function record(estado) {
    const s = Session.get(); if (!s || !D) return;
    const c = counts(), cal = grade(c.ok), mins = +((Math.min(Date.now(), D.deadline) - D.start) / 60000).toFixed(1);
    M.ex.push({ t: EXAMS[D.key].t, cal, ok: c.ok, n: E.q.length, ans: c.ans, estado, at: Date.now() }); saveM(); Track.dirty = true;
    Outbox.push({ sheet: "Examenes", id: uid("exr"), row: { "ID": "", "Fecha": stamp(), "Sesión": s.id, "Nombre": s.nombre, "Cuenta": s.cuenta, "Examen": EXAMS[D.key].t, "Estado": estado, "Preguntas": E.q.length, "Contestadas": c.ans, "Aciertos": c.ok, "Calificación": cal, "Duración (min)": mins, "Respuestas": D.resp.map((r, i) => (i + 1) + ":" + (r === null ? "-" : L[r].toUpperCase())).join(" ") } });
    Session.row("Activa");
    return { c, cal };
  }
  function finish(how) {
    if (finished || !D) return;
    clearInterval(timer);
    const { c, cal } = record(how); finished = true; LS.del(K.exam);
    $("#ex-t").textContent = how === "Tiempo agotado" ? "00:00" : "✓";
    const blank = E.q.length - c.ans;
    $("#ex-main").dataset.res = `<div class="result ${cal >= 6 ? "pass" : "fail"}"><div><span class="ib ${cal >= 6 ? "green" : "red"}">${ICO(cal >= 6 ? "check-c" : "alert")}</span><div class="grade">${cal}</div></div><div><b>${c.ok} de ${E.q.length} aciertos</b>${blank ? ` · ${blank} sin contestar` : ""}${how === "Tiempo agotado" ? " · se agotó el tiempo" : ""}<br><span class="small muted">Escala: ${E.scale.map((s, i) => `${i ? E.scale[i - 1][0] + 1 : 0}–${s[0]} → ${s[1]}`).join(" · ")}</span><br><span class="small">Tu resultado quedó registrado. Revisa cada pregunta con los números: verde acierto, rojo error.</span></div></div>`;
    D.cur = 0; render(); paintResume();
    if (!$("#examModal").classList.contains("show")) { D = null; paintHistory(); }
  }
  function paintResume() {
    const box = $("#ex-resume"), d = LS.get(K.exam, null);
    if (!d || finished || d.deadline <= Date.now()) { box.hidden = true; return; }
    const left = Math.round((d.deadline - Date.now()) / 60000);
    box.hidden = false; box.innerHTML = `<b>Tienes un examen sin terminar:</b> ${esc(EXAMS[d.key].t)} · ${d.resp.filter(r => r !== null).length} de ${d.resp.length} contestadas · quedan unos ${left} min. <button class="btn sm solid" type="button" id="ex-continue" style="margin-left:8px">Continuar examen</button>`;
    $("#ex-continue").addEventListener("click", () => { D = LS.get(K.exam, null); if (D && D.deadline > Date.now()) open(); else paintResume(); });
  }
  function paintHistory() {
    const a = $("#ex-area"), list = M.ex.slice().reverse();
    a.innerHTML = list.length ? `<h4 style="margin-top:6px">Tus intentos en esta sesión</h4><div class="ex-history">${list.map(x => `<div class="hist"><span class="g">${x.cal}</span><span><b>${esc(x.t)}</b><br><span class="small muted">${x.ok} de ${x.n} aciertos · ${x.ans} contestadas · ${esc(x.estado)}</span></span><span class="small muted mono">${new Date(x.at).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}</span></div>`).join("")}</div>` : `<p class="muted small">El Modelo 1 del paquete es idéntico al simulador de la Parte I.</p>`;
  }
  $("#ex-start").addEventListener("click", () => { if (!Session.valid()) { Login.open(); return; } start(); });
  function boot() {
    D = LS.get(K.exam, null);
    if (D && D.deadline <= Date.now()) { E = EXAMS[D.key]; finished = false; finish("Tiempo agotado"); D = null; }
    else D = null;
    paintResume(); paintHistory();
  }
  return { boot };
})();

/* ---------- Encuesta de satisfacción ---------- */
const Survey = (function () {
  const QS = [["p1", "Claridad", "¿Qué tan clara te resultó la explicación de los temas?"], ["p2", "Laboratorios", "¿Qué tan útiles fueron los laboratorios interactivos para entender Java?"], ["p3", "Preparación", "¿Qué tan preparado(a) te sientes para el examen extraordinario?"]];
  const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
  const words = ["", "Nada", "Poco", "Regular", "Bastante", "Mucho"];
  $("#sv-questions").innerHTML = QS.map(([k, , t]) => `<fieldset class="sv-q" id="sv-${k}"><legend>${t}<span class="sv-val" id="sv-${k}-v"></span></legend><div class="stars">${[5, 4, 3, 2, 1].map(v => `<input type="radio" name="${k}" id="${k}-${v}" value="${v}"><label for="${k}-${v}" title="${v} · ${words[v]}"><span class="visually-hidden">${v} de 5, ${words[v]}</span>${star}</label>`).join("")}</div><div class="sv-scale"><span>1 · Nada</span><span>5 · Mucho</span></div></fieldset>`).join("");
  const draft = () => LS.get(K.survey, { opened: false, sent: false });
  function load() { const d = draft(); QS.forEach(([k]) => { if (d[k]) { const r = $(`#${k}-${d[k]}`); if (r) r.checked = true; $(`#sv-${k}-v`).textContent = `${d[k]} · ${words[d[k]]}`; } }); $("#sv-com").value = d.com || ""; $("#sv-len").textContent = ($("#sv-com").value || "").length; }
  function persist() { const d = draft(); QS.forEach(([k]) => { const r = $(`input[name="${k}"]:checked`); d[k] = r ? +r.value : null; if (r) { $(`#sv-${k}-v`).textContent = `${r.value} · ${words[r.value]}`; $("#sv-" + k).classList.remove("missing"); } }); d.com = $("#sv-com").value; LS.set(K.survey, d); paintCta(); }
  $("#surveyForm").addEventListener("change", persist);
  $("#sv-com").addEventListener("input", () => { $("#sv-len").textContent = $("#sv-com").value.length; persist(); });
  function open(origin) {
    if (!Session.valid()) { Login.open(); return; }
    const d = draft(); if (d.sent) { toast("Ya enviaste tu encuesta. ¡Gracias!"); return; }
    d.opened = true; LS.set(K.survey, d); load();
    $("#sv-hello").textContent = `${firstName(Session.get().nombre)}, califica del 1 (nada) al 5 (mucho). Tus respuestas se guardan mientras escribes.`;
    Modal("surveyModal").show(); Track.event("encuesta_abierta", "Encuesta", origin || "botón", "");
  }
  $("#surveyForm").addEventListener("submit", e => {
    e.preventDefault(); persist(); const d = draft(), s = Session.get(); if (!s) return;
    const miss = QS.filter(([k]) => !d[k]); $("#sv-err").hidden = !miss.length;
    QS.forEach(([k]) => $("#sv-" + k).classList.toggle("missing", !d[k]));
    if (miss.length) { $("#sv-" + miss[0][0]).scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const vals = QS.map(([k]) => d[k]);
    Outbox.push({ sheet: "Encuestas", id: uid("sv"), row: { "ID": "", "Fecha": stamp(), "Sesión": s.id, "Nombre": s.nombre, "Cuenta": s.cuenta, "Perfil": s.perfil, "Claridad": vals[0], "Laboratorios": vals[1], "Preparación": vals[2], "Promedio": +(vals.reduce((a, b) => a + b, 0) / 3).toFixed(2), "Comentarios": (d.com || "").trim(), "Secciones vistas": M.seen.map(x => SECTION_NAMES[x] || x).join(", "), "Reactivos contestados": M.rq.n, "Exámenes": M.ex.length } });
    d.sent = true; LS.set(K.survey, d); M.sv = true; saveM(); Session.row("Activa");
    Modal("surveyModal").hide(); paintCta(); toast(`¡Gracias, ${firstName(s.nombre)}! Recibimos tu encuesta.`);
  });
  // Sin sección en la página: el estado se refleja en las opciones del menú (escritorio y celular)
  function paintCta() {
    const d = draft(), txt = d.sent ? "Encuesta enviada" : (d.p1 || d.p2 || d.p3 || d.com) ? "Continuar la encuesta" : "Responder la encuesta";
    $$(".sv-lbl").forEach(e => e.textContent = txt);
    $$("#user-survey,[data-survey]").forEach(b => { b.disabled = !!d.sent; b.classList.toggle("done", !!d.sent); });
  }
  $("#user-survey").addEventListener("click", () => open("menú de usuario"));
  // Mostrarla al terminar: al llegar al cierre de la página con actividad registrada
  function promptOnce(origin) {
    const f = LS.get(K.flags, {}), d = draft();
    if (f.svPrompted || d.sent || !Session.valid() || document.querySelector(".modal.show")) return;
    f.svPrompted = true; LS.set(K.flags, f); setTimeout(() => open(origin), 500);
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && (M.rq.n >= 5 || M.ex.some(x => x.estado !== "Cerrado sin finalizar") || (M.seen.length >= 8 && M.active >= 300))) promptOnce("final de la página"); }), { threshold: 0.4 });
    io.observe(document.getElementById("creditos"));
  }
  return { open, promptOnce, paintCta, resume() { const d = draft(); if (d.opened && !d.sent && (d.p1 || d.p2 || d.p3 || d.com)) setTimeout(() => open("regreso"), 900); } };
})();

/* ---------- Panel de métricas (código de acceso) ---------- */
const Admin = (function () {
  let code = "", data = null, source = "", sheetUrl = "", toPanel = false, pops = [];
  const SHEETS = ["Sesiones", "Eventos", "Reactivos", "Examenes", "Encuestas"];
  const PIE = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#9aa3b2"];   // 7 categorías + «Otras»
  const L = "ABCDE";
  /* Abrir: desde el pie de página o desde el modal inicial, sin obligar a iniciar sesión */
  function openLogin() {
    $("#adm-code").value = ""; $("#adm-code").classList.remove("is-invalid"); toPanel = false;
    const login = $("#loginModal").classList.contains("show");
    if (login) Modal("loginModal").hide();
    setTimeout(() => Modal("adminLogin").show(), login ? 380 : 0);
  }
  $("#admin-btn").addEventListener("click", openLogin);
  $("#login-admin").addEventListener("click", openLogin);
  $("#adminLogin").addEventListener("shown.bs.modal", () => $("#adm-code").focus());
  const backToLogin = () => { if (!Session.valid() && !document.querySelector(".modal.show")) Login.open(); };
  $("#adminLogin").addEventListener("hidden.bs.modal", () => { if (!toPanel) backToLogin(); });
  $("#adminPanel").addEventListener("hidden.bs.modal", () => { killPops(); backToLogin(); });

  async function sha(t) { try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); } catch (e) { return ""; } }
  function local() { const g = {}; SHEETS.forEach(s => g[s] = []); Archive.all().forEach(r => { if (g[r.sheet]) g[r.sheet].push(r.row); }); return g; }
  async function load() {
    if (CONFIG.ENDPOINT && navigator.onLine) {
      try {
        const r = await fetch(CONFIG.ENDPOINT + "?action=dashboard&code=" + encodeURIComponent(code));
        const j = await r.json();
        if (j && j.ok) { data = j.data; sheetUrl = j.url || ""; source = "Google Sheets · " + new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }); return true; }
        if (j && j.error === "codigo") return false;
      } catch (e) {}
    }
    if (await sha(code) !== CONFIG.ADMIN_HASH) return false;
    data = local(); sheetUrl = ""; source = CONFIG.ENDPOINT ? "Sin conexión · datos de este dispositivo" : "Vista local · datos de este dispositivo"; return true;
  }
  $("#adminForm").addEventListener("submit", async e => {
    e.preventDefault(); code = $("#adm-code").value.trim(); $("#adm-go").disabled = true; $("#adm-go").textContent = "Verificando…";
    const ok = await load(); $("#adm-go").disabled = false; $("#adm-go").textContent = "Entrar";
    if (!ok) { $("#adm-code").classList.add("is-invalid"); return; }
    toPanel = true; Modal("adminLogin").hide(); render(); setTimeout(() => Modal("adminPanel").show(), 300);
  });
  $("#dash-refresh").addEventListener("click", async () => { await Outbox.flush(); if (await load()) render(); });

  /* ---------- cálculos ---------- */
  const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? null : n; };
  const avg = a => { const v = a.map(num).filter(x => x !== null); return v.length ? v.reduce((p, c) => p + c, 0) / v.length : null; };
  const f1 = x => x === null ? "—" : (Math.round(x * 10) / 10).toLocaleString("es-MX");
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  function countBy(rows, key) { const m = {}; rows.forEach(r => { const k = r[key]; if (k !== "" && k != null) m[k] = (m[k] || 0) + 1; }); return m; }
  const short = (t, n = 90) => { t = String(t || ""); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
  // Dificultad del banco: intentos, errores y la respuesta equivocada más elegida por reactivo
  function bankDifficulty(Rq) {
    const m = {};
    Rq.forEach(r => { const id = r["Reactivo"]; if (!id) return; const x = m[id] || (m[id] = { id, n: 0, err: 0, wrong: {} }); x.n++; if (r["Acierto"] !== "Sí") { x.err++; x.wrong[r["Respuesta"]] = (x.wrong[r["Respuesta"]] || 0) + 1; } });
    return Object.values(m).map(x => { const q = BANK.find(b => b.id === x.id); const w = Object.entries(x.wrong).sort((a, b) => b[1] - a[1])[0]; return Object.assign(x, { label: (q && q.s !== "Banco" ? "Autoeval. " : "Reactivo ") + x.id.replace("G", ""), unit: q ? "U" + q.u : "", text: q ? q.q : "", correct: q ? L[q.a] : "", wrongTop: w ? w[0] + " (" + w[1] + ")" : "—", rate: pct(x.err, x.n) }); });
  }
  // Dificultad de los exámenes: se reconstruye con la columna «Respuestas» (1:A 2:- …)
  function examDifficulty(Ex) {
    const m = {};
    Ex.forEach(r => {
      const key = Object.keys(EXAMS).find(k => EXAMS[k].t === r["Examen"]); if (!key) return;
      const E = EXAMS[key], short = { sim: "Simulador", m2: "Modelo 2", m3: "Modelo 3" }[key];
      String(r["Respuestas"] || "").split(/\s+/).forEach(tok => {
        const [i, a] = tok.split(":"); const q = E.q[+i - 1]; if (!q || !a) return;
        const id = key + "-" + i, x = m[id] || (m[id] = { id, label: short + " · P" + i, text: q.q, correct: L[q.a], n: 0, err: 0, blank: 0, wrong: {} });
        x.n++; if (a === "-") { x.err++; x.blank++; } else if (a !== L[q.a]) { x.err++; x.wrong[a] = (x.wrong[a] || 0) + 1; }
      });
    });
    return Object.values(m).map(x => { const w = Object.entries(x.wrong).sort((a, b) => b[1] - a[1])[0]; return Object.assign(x, { wrongTop: w ? w[0] + " (" + w[1] + ")" : "—", rate: pct(x.err, x.n) }); });
  }

  /* ---------- piezas visuales ---------- */
  const pop = (title, body) => `data-bs-toggle="popover" data-bs-trigger="hover focus" data-bs-placement="auto" data-bs-html="true" data-bs-title="${esc(title)}" data-bs-content="${esc(body)}" tabindex="0"`;
  function hbars(obj, max, fmt, opt = {}) {
    let e = Object.entries(obj); if (opt.sort !== false) e.sort((a, b) => b[1] - a[1]); e = e.slice(0, 12);
    if (!e.length) return `<div class="dash-empty">Aún no hay datos.</div>`;
    const m = max || Math.max(...e.map(x => x[1]), 1);
    return e.map(([k, v]) => `<div class="hbar ${opt.cls || ""}" ${pop(k, (opt.info ? opt.info(k, v) : "") || `Valor: <b>${fmt ? fmt(v) : v}</b>`)}><span class="lab-t">${esc(k)}</span><span class="track"><i style="width:${Math.max(1, v / m * 100)}%"></i></span><span class="v">${fmt ? fmt(v) : v}</span></div>`).join("");
  }
  function vbars(labels, vals, unit) {
    const m = Math.max(...vals, 1);
    if (!vals.some(v => v)) return `<div class="dash-empty">Aún no hay datos.</div>`;
    return `<div class="vbars">${vals.map((v, i) => `<div class="col" ${pop(labels[i], `<b>${v}</b> ${unit}`)}><span>${v || ""}</span><i style="height:${v / m * 100}%"></i></div>`).join("")}</div><div class="vlabels">${labels.map(l => `<span>${esc(l)}</span>`).join("")}</div>`;
  }
  // Pastel de errores: las 7 preguntas con más errores y el resto agrupado en «Otras»
  function pie(items, what) {
    const withErr = items.filter(x => x.err > 0).sort((a, b) => b.err - a.err || b.rate - a.rate);
    if (!withErr.length) return `<div class="dash-empty">Todavía no hay respuestas incorrectas registradas.</div>`;
    let slices = withErr.slice(0, 7);
    const rest = withErr.slice(7);
    if (rest.length) slices = slices.concat([{ label: "Otras " + rest.length + " " + what, err: rest.reduce((s, x) => s + x.err, 0), n: rest.reduce((s, x) => s + x.n, 0), other: true }]);
    const total = slices.reduce((s, x) => s + x.err, 0);
    let a0 = -Math.PI / 2, paths = "";
    const info = x => x.other ? `Agrupa las preguntas restantes.<br><b>${x.err}</b> errores en ${x.n} intentos.` : `${esc(short(x.text, 140))}<br><br>Errores: <b>${x.err}</b> de ${x.n} intentos (<b>${x.rate}%</b>)<br>Correcta: <b>${x.correct}</b> · Más elegida por error: <b>${esc(x.wrongTop)}</b>${x.blank ? `<br>Sin contestar: ${x.blank}` : ""}`;
    slices.forEach((x, i) => {
      const frac = x.err / total, a1 = a0 + frac * Math.PI * 2, large = frac > .5 ? 1 : 0;
      const p = (a) => [100 + 92 * Math.cos(a), 100 + 92 * Math.sin(a)].map(v => v.toFixed(2)).join(" ");
      const d = slices.length === 1 ? "M100 8 A92 92 0 1 1 99.99 8 Z" : `M100 100 L${p(a0)} A92 92 0 ${large} 1 ${p(a1)} Z`;
      paths += `<path d="${d}" fill="${PIE[x.other ? 7 : i]}" ${pop(x.label, info(x))} aria-label="${esc(x.label)}: ${Math.round(frac * 100)}% de los errores"></path>`;
      a0 = a1;
    });
    const top = slices[0];
    const legend = slices.map((x, i) => `<li ${pop(x.label, info(x))}><span class="sw" style="background:${PIE[x.other ? 7 : i]}"></span><span class="nm">${esc(x.label)}</span><span class="pc">${Math.round(x.err / total * 100)}%</span></li>`).join("");
    return `<div class="pie-wrap"><svg class="pie" viewBox="0 0 200 200" role="img" aria-label="Distribución de errores">${paths}<circle cx="100" cy="100" r="44" fill="var(--bg)"/><text x="100" y="98" text-anchor="middle" font-size="22" fill="var(--rojo)">${top.other ? "" : top.rate + "%"}</text><text x="100" y="118" text-anchor="middle" font-size="9.5" fill="var(--muted)" style="font-family:var(--f-body);font-weight:600">${top.other ? "" : "error en la 1.ª"}</text></svg><ul class="legend">${legend}</ul></div>`;
  }
  function table(name, rows) {
    if (!rows.length) return `<div class="dash-empty">La hoja «${name}» todavía no tiene registros.</div>`;
    const cols = Object.keys(rows[0]); const list = rows.slice().reverse().slice(0, 400);
    return `<div class="hrow" style="margin-bottom:8px"><input type="text" class="form-control" data-filter="${name}" placeholder="Buscar en ${name} (nombre, cuenta, sección…)" aria-label="Buscar en ${name}" style="max-width:380px"><span class="small muted">${rows.length} registros${rows.length > 400 ? " · se muestran los 400 más recientes" : ""}</span></div><div class="dash-table"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${list.map(r => `<tr>${cols.map(c => `<td title="${esc(r[c] ?? "")}">${esc(r[c] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function killPops() { pops.forEach(p => { try { p.dispose(); } catch (e) {} }); pops = []; }
  function initPops() {
    killPops();
    $$('#dash [data-bs-toggle="popover"]').forEach(el => {
      if (window.bootstrap && bootstrap.Popover) pops.push(new bootstrap.Popover(el, { container: "body", sanitize: true, customClass: "dash-pop" }));
      else el.title = (el.dataset.bsTitle || "") + " — " + (el.dataset.bsContent || "").replace(/<[^>]+>/g, " ");
    });
  }

  /* ---------- tablero ---------- */
  function render() {
    const d = data || {}; SHEETS.forEach(s => d[s] = d[s] || []);
    const S = d.Sesiones, Ev = d.Eventos, Rq = d.Reactivos, Ex = d.Examenes, Sv = d.Encuestas;
    const users = new Set(S.map(r => r["Cuenta"]).filter(Boolean)).size;
    const okRq = Rq.filter(r => r["Acierto"] === "Sí").length;
    const exFin = Ex.filter(r => r["Estado"] !== "Cerrado sin finalizar");
    const pend = Outbox.q().length;
    $("#dash-src").textContent = source;
    const sheetLink = $("#dash-sheet"); if (sheetLink) { sheetLink.hidden = !sheetUrl; if (sheetUrl) sheetLink.href = sheetUrl; }
    const secc = countBy(Ev.filter(r => r["Evento"] === "seccion"), "Sección");
    const unit = {}, unitInfo = {}; ["U1", "U2", "U3", "U4"].forEach(u => { const r = Rq.filter(x => x["Unidad"] === u); if (r.length) { const ok = r.filter(x => x["Acierto"] === "Sí").length; unit[u] = pct(ok, r.length); unitInfo[u] = `<b>${ok}</b> aciertos de ${r.length} respuestas`; } });
    const sat = {}; ["Claridad", "Laboratorios", "Preparación"].forEach(k => { const a = avg(Sv.map(r => r[k])); if (a !== null) sat[k] = Math.round(a * 100) / 100; });
    const grades = ["5", "6", "7", "8", "9", "9.5", "10"]; const gc = grades.map(g => exFin.filter(r => String(r["Calificación"]) === g).length);
    const days = []; for (let i = 13; i >= 0; i--) { const dt = new Date(Date.now() - i * 864e5); days.push(dt.toLocaleDateString("sv-SE", { timeZone: "America/Mexico_City" })); }
    const perDay = days.map(dd => S.filter(r => String(r["Inicio"]).slice(0, 10) === dd).length);
    const labs = countBy(Ev.filter(r => r["Evento"] === "laboratorio"), "Detalle");
    const perfil = countBy(S, "Perfil"), dev = countBy(S, "Dispositivo");
    const bank = bankDifficulty(Rq), exq = examDifficulty(Ex);
    const hardest = bank.concat(exq).filter(x => x.n >= 2).sort((a, b) => b.rate - a.rate || b.err - a.err).slice(0, 10);
    const hardObj = {}; const hardInfo = {}; hardest.forEach(x => { hardObj[x.label] = x.rate; hardInfo[x.label] = `${esc(short(x.text, 140))}<br><br><b>${x.err}</b> errores de ${x.n} intentos · correcta: <b>${x.correct}</b> · más elegida por error: <b>${esc(x.wrongTop)}</b>`; });
    $("#dash").innerHTML = `<div id="reset-zone"></div>
      <div class="kpis">
        <div class="kpi" ${pop("Usuarios distintos", "Personas diferentes según su número de cuenta o de trabajador.")}><span class="ib blue">${ICO("users")}</span><b>${users}</b><span>usuarios distintos</span><small>${S.length} sesiones</small></div>
        <div class="kpi" ${pop("Tiempo activo", "Minutos con la página visible y en uso, promedio por sesión.")}><span class="ib blue">${ICO("clock")}</span><b>${f1(avg(S.map(r => r["Duración activa (min)"])))}</b><span>min activos por sesión</span><small>promedio</small></div>
        <div class="kpi" ${pop("Reactivos", `<b>${okRq}</b> correctos de ${Rq.length} respuestas del banco y las autoevaluaciones.`)}><span class="ib blue">${ICO("list")}</span><b>${Rq.length}</b><span>reactivos contestados</span><small>${pct(okRq, Rq.length)}% de aciertos</small></div>
        <div class="kpi" ${pop("Exámenes", `${exFin.length} finalizados o con tiempo agotado · ${Ex.length - exFin.length} cerrados sin finalizar.`)}><span class="ib yellow">${ICO("target")}</span><b>${exFin.length}</b><span>exámenes finalizados</span><small>calificación promedio ${f1(avg(exFin.map(r => r["Calificación"])))}</small></div>
        <div class="kpi" ${pop("Encuestas", "Promedio de las tres preguntas, de 1 a 5.")}><span class="ib yellow">${ICO("star")}</span><b>${Sv.length}</b><span>encuestas</span><small>satisfacción ${f1(avg(Sv.map(r => r["Promedio"])))} de 5</small></div>
        <div class="kpi" ${pop("Eventos de uso", `Visitas a secciones, laboratorios, navegación, bloqueos y más. <b>${pend}</b> registros esperan envío en este dispositivo.`)}><span class="ib red">${ICO("activity")}</span><b>${Ev.length}</b><span>eventos de uso</span><small>${pend} pendientes en este dispositivo</small></div>
      </div>
      <div class="charts">
        <div class="chart-card"><h4>${ICO("pie", "red")}¿Qué reactivo se les complica más?</h4><p>Reparto de las respuestas incorrectas del banco y las autoevaluaciones. Pasa el cursor o toca una parte para ver la pregunta.</p>${pie(bank, "reactivos")}</div>
        <div class="chart-card"><h4>${ICO("pie", "red")}¿Qué pregunta del examen se les complica más?</h4><p>Reparto de los errores en el simulador y los modelos (sin contestar cuenta como error).</p>${pie(exq, "preguntas")}</div>
        <div class="chart-card wide"><h4>${ICO("alert", "red")}Preguntas con mayor porcentaje de error</h4><p>Solo preguntas con al menos 2 intentos.</p>${hbars(hardObj, 100, v => v + "%", { cls: "err", info: k => hardInfo[k] })}</div>
        <div class="chart-card"><h4>${ICO("check-c")}Aciertos por unidad</h4><p>Porcentaje de reactivos correctos.</p>${hbars(unit, 100, v => v + "%", { sort: false, info: k => unitInfo[k] })}</div>
        <div class="chart-card"><h4>${ICO("pin")}Visitas por sección</h4><p>Primeras visitas registradas en cada sesión.</p>${hbars(secc, 0, null, { info: (k, v) => `<b>${v}</b> sesiones visitaron ${esc(k)}` })}</div>
        <div class="chart-card"><h4>${ICO("chart-line")}Sesiones por día</h4><p>Últimos 14 días (hora de la Ciudad de México).</p>${vbars(days.map(x => x.slice(8) + "/" + x.slice(5, 7)), perDay, "sesiones")}</div>
        <div class="chart-card"><h4>${ICO("bars")}Calificaciones de examen</h4><p>Exámenes finalizados o con tiempo agotado.</p>${vbars(grades, gc, "exámenes")}</div>
        <div class="chart-card"><h4>${ICO("star")}Satisfacción por pregunta</h4><p>Promedio de 1 a 5.</p>${hbars(sat, 5, v => v.toFixed(2), { sort: false, info: (k, v) => `Promedio de <b>${v.toFixed(2)}</b> en ${Sv.length} encuestas` })}</div>
        <div class="chart-card"><h4>${ICO("flask")}Laboratorios más usados</h4><p>Primer uso de cada laboratorio por sesión.</p>${hbars(labs, 0, null, { info: (k, v) => `<b>${v}</b> sesiones lo usaron` })}</div>
        <div class="chart-card"><h4>${ICO("users")}Perfil</h4><p>Sesiones por tipo de usuario.</p>${hbars(perfil, 0, null, { info: (k, v) => `<b>${v}</b> sesiones · ${pct(v, S.length)}%` })}</div>
        <div class="chart-card"><h4>${ICO("device")}Dispositivo</h4><p>Sesiones por tipo de equipo.</p>${hbars(dev, 0, null, { info: (k, v) => `<b>${v}</b> sesiones · ${pct(v, S.length)}%` })}</div>
      </div>
      <h3 style="margin-top:24px">Registros</h3>
      <ul class="nav nav-tabs" role="tablist">${SHEETS.map((s, i) => `<li role="presentation"><button class="nav-link ${i ? "" : "active"}" id="tab-${s}" data-bs-toggle="tab" data-bs-target="#pane-${s}" type="button" role="tab" aria-controls="pane-${s}" aria-selected="${!i}">${s} <span class="mono small">${d[s].length}</span></button></li>`).join("")}</ul>
      <div class="tab-content">${SHEETS.map((s, i) => `<div class="tab-pane ${i ? "" : "active show"}" id="pane-${s}" role="tabpanel" aria-labelledby="tab-${s}">${table(s, d[s])}</div>`).join("")}</div>
      <p class="dash-note">${CONFIG.ENDPOINT ? "Los datos vienen de la hoja de cálculo; si no hay conexión se muestran los de este dispositivo." : "Aún no hay un Web App configurado: el panel muestra solo lo registrado en este navegador."}</p>`;
    initPops();
  }

  /* ---------- Descargar en Excel (.xlsx) ---------- */
  function loadXLSX() {
    if (window.XLSX) return Promise.resolve(true);
    return new Promise(res => { const s = document.createElement("script"); s.src = "../libs/xlsx-0.18.5/xlsx.full.min.js"; s.onload = () => res(!!window.XLSX); s.onerror = () => res(false); document.head.appendChild(s); setTimeout(() => res(!!window.XLSX), 12000); });
  }
  function summaryRows() {
    const d = data || {}; const Rq = d.Reactivos || [], Ex = d.Examenes || [];
    const diff = bankDifficulty(Rq).concat(examDifficulty(Ex)).sort((a, b) => b.rate - a.rate || b.err - a.err);
    return diff.map(x => ({ "Pregunta": x.label, "Unidad": x.unit || "", "Texto": x.text, "Intentos": x.n, "Errores": x.err, "% error": x.rate, "Correcta": x.correct, "Respuesta incorrecta más elegida": x.wrongTop }));
  }
  function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  function xml2003(sheets) {   // respaldo sin librería: libro de Excel en formato XML 2003
    const x = v => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const ws = Object.entries(sheets).map(([n, rows]) => { const cols = rows.length ? Object.keys(rows[0]) : ["Sin registros"]; return `<Worksheet ss:Name="${x(n).slice(0, 31)}"><Table><Row>${cols.map(c => `<Cell ss:StyleID="h"><Data ss:Type="String">${x(c)}</Data></Cell>`).join("")}</Row>${rows.map(r => `<Row>${cols.map(c => { const v = r[c]; const isN = typeof v === "number" || (v !== "" && v != null && /^-?\d+(\.\d+)?$/.test(String(v))); return `<Cell><Data ss:Type="${isN ? "Number" : "String"}">${x(v)}</Data></Cell>`; }).join("")}</Row>`).join("")}</Table></Worksheet>`; }).join("");
    return `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>${ws}</Workbook>`;
  }
  $("#dash-xlsx").addEventListener("click", async () => {
    const b = $("#dash-xlsx"); b.disabled = true; $("span", b).textContent = "Preparando…";
    const d = data || {}; const name = "ciber2-datos-" + new Date().toLocaleDateString("sv-SE", { timeZone: "America/Mexico_City" });
    const sheets = { "Dificultad": summaryRows() }; SHEETS.forEach(s => sheets[s] = d[s] || []);
    try {
      if (await loadXLSX()) {
        const wb = XLSX.utils.book_new();
        Object.entries(sheets).forEach(([n, rows]) => { const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ "Sin registros": "" }]); const cols = Object.keys(rows[0] || { a: 1 }); ws["!cols"] = cols.map(c => ({ wch: Math.min(48, Math.max(10, c.length + 2)) })); XLSX.utils.book_append_sheet(wb, ws, n.slice(0, 31)); });
        XLSX.writeFile(wb, name + ".xlsx");
      } else {
        download(new Blob([xml2003(sheets)], { type: "application/vnd.ms-excel" }), name + ".xls");
      }
      Track.event("descarga_excel", "Panel", "", Object.values(sheets).reduce((s, r) => s + r.length, 0));
      toast("Descarga lista.");
    } catch (e) { toast("No se pudo generar el archivo. Intenta de nuevo."); }
    b.disabled = false; $("span", b).textContent = "Descargar Excel";
  });

  /* ---------- Borrar datos (con confirmación dentro del panel) ---------- */
  const resetButton = $("#dash-reset");
  if (resetButton) resetButton.addEventListener("click", () => {
    const z = $("#reset-zone"); if (!z) return;
    z.innerHTML = `<div class="reset-box" role="alertdialog" aria-labelledby="rs-t">
      <h4 id="rs-t">¿Deseas borrar todos los datos?</h4>
      <p class="small" style="margin:0">Se eliminarán los registros de las cinco hojas (${CONFIG.ENDPOINT ? "en Google Sheets" : "en este dispositivo"}). Los encabezados se conservan. Esta acción no se puede deshacer.</p>
      ${CONFIG.ENDPOINT ? `<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:600"><input type="checkbox" id="rs-backup" checked> Crear antes una copia de respaldo de la hoja en tu Drive</label>` : ""}
      <div class="hrow"><label for="rs-word" class="small">Escribe <b class="mono">BORRAR</b> para confirmar</label><input class="form-control mono" id="rs-word" style="max-width:180px" autocomplete="off">
      <button class="btn btn-danger" type="button" id="rs-go" disabled>Sí, borrar todo</button><button class="btn" type="button" id="rs-no">Cancelar</button></div>
      <div class="small" id="rs-msg" style="margin-top:8px"></div></div>`;
    z.scrollIntoView({ behavior: "smooth", block: "start" }); $("#rs-word").focus();
    $("#rs-word").addEventListener("input", e => $("#rs-go").disabled = e.target.value.trim().toUpperCase() !== "BORRAR");
    $("#rs-no").addEventListener("click", () => z.innerHTML = "");
    $("#rs-go").addEventListener("click", async () => {
      const go = $("#rs-go"), msg = $("#rs-msg"); go.disabled = true; go.textContent = "Borrando…";
      let backup = "";
      if (CONFIG.ENDPOINT) {
        try {
          const r = await fetch(CONFIG.ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "reset", code, backup: $("#rs-backup").checked }) });
          const j = await r.json();
          if (!j || !j.ok) { msg.textContent = j && j.error === "codigo" ? "El código no permite borrar." : "La hoja está ocupada o no respondió. Intenta en unos segundos."; go.disabled = false; go.textContent = "Sí, borrar todo"; return; }
          backup = j.backupUrl || "";
        } catch (e) { msg.textContent = "Sin conexión con la hoja. Intenta cuando haya internet."; go.disabled = false; go.textContent = "Sí, borrar todo"; return; }
      }
      LS.del(K.archive);
      await load(); render();
      if (backup) $("#reset-zone").innerHTML = `<div class="note"><b>Datos borrados.</b> El respaldo quedó en tu Drive: <a href="${esc(backup)}" target="_blank" rel="noopener">abrir copia</a>.</div>`;
      toast("Datos borrados.");
    });
  });

  // Pestañas sin Bootstrap y filtro de tablas
  document.addEventListener("click", e => {
    const t = e.target.closest('#dash [data-bs-toggle="tab"]'); if (!t || hasBS()) return;
    $$('#dash [data-bs-toggle="tab"]').forEach(b => { b.classList.toggle("active", b === t); b.setAttribute("aria-selected", b === t); });
    $$("#dash .tab-pane").forEach(p => p.classList.toggle("active", "#" + p.id === t.dataset.bsTarget));
  });
  document.addEventListener("input", e => {
    const f = e.target.closest("[data-filter]"); if (!f) return; const q = f.value.toLowerCase();
    $$("tbody tr", f.closest(".tab-pane")).forEach(tr => tr.hidden = q && !tr.textContent.toLowerCase().includes(q));
  });
  return {};
})();

/* ---------- Arranque ---------- */
function afterLogin(isNew) {
  paintUser(); Survey.paintCta(); Exam.boot();
  if (!isNew) Survey.resume();
  Outbox.flush();
}
(function boot() {
  const f = LS.get(K.flags, {});
  if (Session.valid()) {
    afterLogin(!!f.welcome);
    const s = Session.get();
    setTimeout(() => toast(f.welcome ? `¡Hola, ${firstName(s.nombre)}! Tu sesión está activa.` : `Hola de nuevo, ${firstName(s.nombre)}. Continuamos donde te quedaste.`), 600);
    if (f.welcome) { delete f.welcome; LS.set(K.flags, f); }
  } else {
    paintUser(); Survey.paintCta(); Exam.boot();
    const go = () => Login.open();
    if (document.readyState === "complete") go(); else addEventListener("load", go);
  }
})();
