import base64,os
from pathlib import Path
from playwright.sync_api import sync_playwright
r=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('BROWSER_BIN') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader'])
 pg=b.new_page();pg.goto((r/'BLACK-SECTOR-EVOLUTION.html').as_uri())
 pg.add_script_tag(path=r/'vendor/GLTFExporter.js');pg.add_script_tag(path=r/'tools/export-rigs.js')
 pg.wait_for_function('outfitAtlas.image && outfitAtlas.image.complete')
 for i,n in enumerate(['lince','faisca','bruma','atlas','vibora','sombra','corvo','cinza']):
  data=pg.evaluate('id=>exportOperator(id)',i);(r/'assets/models'/(n+'.glb')).write_bytes(base64.b64decode(data));print(n,flush=True)
