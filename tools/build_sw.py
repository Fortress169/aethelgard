"""Schreibt die Bilder- und Schriftliste mit Fingerabdruck in sw.js.
Aufruf nach jeder Änderung an assets/:  python3 tools/build_sw.py
Ein geändertes Bild bekommt einen neuen Fingerabdruck und wird dadurch genau einmal neu geladen;
alles andere bleibt dauerhaft im Speicher des Handys, auch über neue Versionen hinweg."""
import hashlib, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = {}
for d, _, fs in os.walk(os.path.join(ROOT, 'assets')):
    for f in fs:
        if f.rsplit('.', 1)[-1].lower() in ('webp', 'png', 'jpg', 'woff2'):
            p = os.path.join(d, f)
            files[os.path.relpath(p, ROOT).replace(os.sep, '/')] = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10]
body = 'const ASSETS = ' + json.dumps(dict(sorted(files.items())), indent=0).replace('\n', '\n  ') + ';'
sw = os.path.join(ROOT, 'sw.js')
s = open(sw, encoding='utf-8').read()
s, n = re.subn(r'/\* ASSETS-BEGIN \*/.*?/\* ASSETS-END \*/', lambda m: '/* ASSETS-BEGIN */\n' + body + '\n/* ASSETS-END */', s, flags=re.S)
assert n == 1, 'Marker in sw.js fehlen'
open(sw, 'w', encoding='utf-8').write(s)
print(len(files), 'Dateien,', sum(os.path.getsize(os.path.join(ROOT, k)) for k in files) // 1024, 'KB')
