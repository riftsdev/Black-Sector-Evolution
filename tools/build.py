"""Monta o HTML portátil a partir das fontes e recursos locais."""
import base64
import mimetypes
import re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
scripts=['vendor/three.min.js','vendor/GLTFLoader.js','vendor/gsap.min.js','ui/icons.js','src/base.js','src/terrain.js','src/world.js','src/input.js','src/match.js','src/optics.js','assets/models/operators.js','assets/animations/poses.js','src/districts.js','src/network.js','src/rules.js','src/effects.js','assets/audio/engine.js','ui/menu.js','ui/hud.js']
def embed(m):
    kind,path=m.groups();data=base64.b64encode((root/path).read_bytes()).decode()
    return ('data:'+(mimetypes.guess_type(path)[0] or 'application/octet-stream')+';base64,' if kind=='asset' else '')+data
def read(path):
    return re.sub(r'@(asset|b64):([^@]+)@',embed,(root/path).read_text())
html='<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="theme-color" content="#101612"><title>Black Sector — Evolution</title><style>'+read('ui/base.css')+read('ui/evolution.css')+'</style></head><body>'+read('ui/shell.html')
for path in scripts:
    html+='<script>\n'+read(path).replace('</script','<\\/script')+'\n</script>\n'
(root/'BLACK-SECTOR-EVOLUTION.html').write_text(html+'</body></html>')
