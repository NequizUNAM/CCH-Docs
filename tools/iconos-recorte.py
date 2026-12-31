#!/usr/bin/env python3
"""Recorta Bootstrap Icons a los íconos que usa el sitio (Aula Digital).

Uso, desde la raíz del repo:  pip install fonttools brotli
                              python3 tools/iconos-recorte.py
Busca bi-xxx en .html/.js/.gs/.json/.md (sin libs/) y nombres entre comillas
que formen un ícono (para los que se arman como bi-${...}). Escribe
libs/bootstrap-icons-1.11.3-aula/. Si agregas un ícono nuevo, vuelve a correrlo.
Autor: Pedro Nequiz · 2026
"""
import json, os, re, subprocess, sys
SRC = 'libs/bootstrap-icons-1.11.3'
OUT = 'libs/bootstrap-icons-1.11.3-aula'
VER = '20261231b'
css = open(f'{SRC}/bootstrap-icons.min.css', encoding='utf8').read()
allic = dict(re.findall(r'\.bi-([a-z0-9-]+)::before\{content:"\\([0-9a-f]+)"\}', css))
text = []
for dp, dn, fn in os.walk('.'):
    dn[:] = [d for d in dn if d not in ('.git', 'libs', 'node_modules')]
    for f in fn:
        if f.endswith(('.html', '.js', '.gs', '.json', '.md')):
            text.append(open(os.path.join(dp, f), encoding='utf8', errors='ignore').read())
text = '\n'.join(text)
used = set()
for m in re.findall(r'bi-([a-z0-9-]+)', text):
    p = m.split('-')
    for i in range(len(p), 0, -1):
        if '-'.join(p[:i]) in allic: used.add('-'.join(p[:i]))
for s in set(re.findall(r'''['"`]([a-z0-9][a-z0-9-]{0,40})['"`]''', text)):
    for x in ('', '-fill', '-circle', '-circle-fill', '-square', '-square-fill', '-lg', '-up', '-down'):
        if s + x in allic: used.add(s + x)
used = sorted(used)
os.makedirs(f'{OUT}/fonts', exist_ok=True)
head = css.split('.bi-123::before')[0].split('*/', 1)[1]
head = re.sub(r'src:url\([^)]*\) format\("woff2"\),url\([^)]*\) format\("woff"\)',
              f'src:url("fonts/bootstrap-icons-aula.woff2?v={VER}") format("woff2")', head)
rules = ''.join('.bi-%s::before{content:"\\%s"}' % (n, allic[n]) for n in used)
with open(f'{OUT}/bootstrap-icons.min.css', 'w', encoding='utf8') as fh:
    fh.write(f'/*! Bootstrap Icons v1.11.3 (MIT) - recorte para Aula Digital: solo los {len(used)} íconos que usa el sitio. Regenerar con tools/iconos-recorte.py */\n' + head + rules)
subprocess.run(['pyftsubset', f'{SRC}/fonts/bootstrap-icons.woff2',
                '--unicodes=' + ','.join('U+' + allic[n] for n in used), '--flavor=woff2',
                '--layout-features=*', '--no-hinting', f'--output-file={OUT}/fonts/bootstrap-icons-aula.woff2'], check=True)
print(f'{len(used)} íconos de {len(allic)}', file=sys.stderr)
