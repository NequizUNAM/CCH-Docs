"""Herramienta para actualizar las cartas descriptivas a partir de los PDF oficiales.

  python cartas.py sitio                       ¿cambió algún PDF en el sitio del CCH?
  python cartas.py texto ARCHIVO.pdf 24 28     texto de las páginas 24 a 28
  python cartas.py cotejar [programa.html]     compara cada carta con su PDF

Requiere Python 3 y pdftotext (viene con Git para Windows: usar Git Bash). Ver README.md.
"""
import difflib, hashlib, html, pathlib, re, subprocess, sys, unicodedata, urllib.request

AQUI = pathlib.Path(__file__).resolve().parent
URL = 'https://www.cch.unam.mx/sites/default/files/programas2024/'
FUENTE = {
    'programa_taller_computo.html': 'TALLERCOMPUTO.pdf',
    'programa_cibernetica1.html': 'CIBERNETICA_COMPUTACION_I_y_II.pdf',
    'programa_cibernetica2.html': 'CIBERNETICA_COMPUTACION_I_y_II.pdf',
    'programa_estadistica1.html': 'ESTADISTICA_PROBABILIDAD_I_II.pdf',
    'programa_estadistica2.html': 'ESTADISTICA_PROBABILIDAD_I_II.pdf',
    'programa_matematicas1-4.html': 'Matematicas_I_a_IV.pdf',
    'programa_calculo1-2.html': 'CDI_I_II.pdf',
    'programa_tlriid1-4.html': 'TLRIID_I_a_IV.pdf',
}


def paginas(pdf, *modo):
    r = subprocess.run(['pdftotext', *modo, '-enc', 'UTF-8', str(AQUI / 'PDF' / pdf), '-'], capture_output=True, check=True)
    return r.stdout.decode('utf-8').split('\f')


def letras(t):
    """Solo letras y números, sin acentos: así no estorban saltos de línea, guiones ni viñetas."""
    t = unicodedata.normalize('NFKD', html.unescape(t)).lower()
    return re.sub(r'[^a-z0-9]', '', t)


def parrafos(archivo):
    """(página citada, texto) de cada párrafo de las tablas de la carta descriptiva."""
    s = (AQUI.parent / archivo).read_text(encoding='utf-8')
    for tabla in re.findall(r'<table class="cd-table">.*?</table>', s, re.S):
        for fila in re.findall(r'<tr>(.*?)</tr>', tabla, re.S):
            cita = re.findall(r'class="cd-pg">Programa, p\. (\d+)(?:–(\d+))?', fila)
            if not cita:
                continue
            ini, fin = int(cita[0][0]), int(cita[-1][1] or cita[-1][0])
            for p in re.findall(r'<p\b[^>]*>(.*?)</p>', fila, re.S):
                yield ini, fin, re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', p))).strip()


def cotejar(archivos):
    for a in archivos:
        modos = [[letras(p) for p in paginas(FUENTE[a], *m)] for m in ((), ('-raw',))]
        total, dudas, movidos = 0, [], []
        for ini, fin, texto in parrafos(a):
            clave = letras(texto)
            if len(clave) < 4:
                continue
            total += 1
            # La hoja n del PDF lleva impreso el número n; se admite una página de margen.
            zonas = [''.join(m[max(0, ini - 2):fin + 1]) for m in modos]
            if any(clave in z for z in zonas):
                continue
            otra = next((n for m in modos for n, t in enumerate(m, 1) if len(clave) > 20 and clave in t), 0)
            if otra:
                movidos.append((ini, otra, texto))
                continue
            parecido = max(sum(b.size for b in difflib.SequenceMatcher(None, z, clave, False).get_matching_blocks() if b.size > 5) / len(clave) for z in zonas)
            dudas.append((parecido, ini, texto))
        print(f'\n{a} <- {FUENTE[a]}: {total - len(dudas)} de {total} párrafos idénticos')
        for ini, otra, texto in movidos:
            print(f'  PÁGINA  cita p. {ini}, está en p. {otra}: {texto[:110]}')
        for parecido, ini, texto in sorted(dudas):
            print(f'  TEXTO {parecido:4.0%}  p. {ini}: {texto[:150]}')


def sitio():
    for pdf in sorted(set(FUENTE.values())):
        pedido = urllib.request.Request(URL + pdf, headers={'User-Agent': 'Mozilla/5.0'})
        try:
            with urllib.request.urlopen(pedido, timeout=60) as r:
                datos, fecha = r.read(), r.headers.get('Last-Modified')
        except OSError as e:
            print(f'ERROR    {pdf}: {e}')
            continue
        local = (AQUI / 'PDF' / pdf).read_bytes()
        igual = hashlib.sha256(datos).digest() == hashlib.sha256(local).digest()
        print(f"{'igual   ' if igual else 'CAMBIÓ  '} {pdf} (sitio: {fecha})")


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    orden = sys.argv[1:2]
    if orden == ['sitio']:
        sitio()
    elif orden == ['texto'] and len(sys.argv) == 5:
        ini, fin = int(sys.argv[3]), int(sys.argv[4])
        for n, t in enumerate(paginas(sys.argv[2])[ini - 1:fin], ini):
            print(f'===== página {n} =====\n{t}')
    elif orden == ['cotejar']:
        cotejar(sys.argv[2:] or FUENTE)
    else:
        print(__doc__)
