"""Executar com Playwright, Chromium e um build local. BROWSER_BIN é opcional."""
import os,json,subprocess,sys,time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
url='http://127.0.0.1:8094/'
server=subprocess.Popen([sys.executable,str(ROOT/'server/app.py')],env={**os.environ,'PORT':'8094'},stdout=subprocess.DEVNULL)
try:
 for _ in range(70):
  try:
   with urlopen(url,timeout=1):break
  except OSError:time.sleep(.1)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.getenv('BROWSER_BIN') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  errors=[];log=[]
  def tab(**opts):
   page=b.new_page(**opts);page.on('pageerror',lambda e:errors.append(str(e)));return page
  pg=tab(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
  pg.goto((ROOT/'BLACK-SECTOR-EVOLUTION.html').as_uri());pg.get_by_text('Operadores',exact=True).tap()
  pg.get_by_role('button',name='Cinza Vanguarda').tap()
  assert pg.evaluate('S.operator===7&&previewFigure.userData.mesh.isSkinnedMesh&&previewFigure.userData.mesh.skeleton.bones.length===14')
  pg.get_by_text('Voltar ao lobby').tap();pg.get_by_text('Iniciar partida').tap();pg.wait_for_function('playing && GT>.08')
  log.append('Seleção de Cinza por toque, preview 3D e início offline')
  assert pg.evaluate('()=>units.filter(u=>u.t===0).length===4&&new Set(units.map(u=>u.p.x+","+u.p.z)).size===8')
  assert pg.evaluate("""()=>{paused=0;const before=inv[cur].a;fire();reload();return inv[cur].a===before-1&&rl>GT}""")
  assert pg.evaluate('()=>{rl=GT+.001;GT+=.01;frame(.01);return inv[cur].a===W[inv[cur].w].mag}')
  assert pg.evaluate('()=>{const b=grenades;throwGrenade();for(let j=0;j<112;j++)updateEffects(.0165);return grenades===b-1&&smoke.length>0}')
  log.append('Disparo, recarga completa, granada e explosão')
  for i,mode in [(1,2),(2,3),(3,4),(0,0)]:
   pg.evaluate('([m,r])=>{exitMatch();S.map=m;S.mode=r;launchOffline()}',[i,mode]);pg.wait_for_function('playing && !over')
   result=pg.evaluate('()=>({map:currentMap,mode:S.mode,boxes:bx.length,nav:RC.length,route:!!astar({x:0,z:52},{x:0,z:-52}),gl:Object.keys(GLBM).length})')
   assert result['map']==i and result['nav']>800 and result['route'],result
   log.append(result)
   if mode==2:assert pg.evaluate('()=>{const t=units.find(u=>u!==P&&u.t===P.t);hurt(t,999,P,false);return !t.alive&&P.kills===1}')
   if mode==3:assert pg.evaluate('()=>{units.forEach(u=>u.alive=u===P);P.p.set(zones[0].x,0,zones[0].z);for(let i=0;i<50;i++)updateDom(.1);return zones[0].owner===P.t&&score[P.t]>0}')
   if mode==4:assert pg.evaluate('()=>{P.p.set(0,0,46);frame(.01);return rt===0&&units.slice(1).every(u=>!u.tg)}')
  assert pg.evaluate('()=>{const u={p:V(43,0,19.8)};for(let j=0;j<20;j++)mv(u,0,-.14);return u.p.z<17.5}')
  pg.evaluate('()=>{S.camera=1;frame(.016);draw();return true}')
  assert pg.evaluate('()=>!P.mesh.visible&&wg.children.length>=2')
  assert pg.evaluate("""()=>{for(let i=0;i<6;i++){S.sight=i;ap=1;frame(.016);adsFrame(.016,1,true);draw();if(!wg.children.length)return false}return true}""")
  assert pg.evaluate("""()=>{const buttons=Array.from({length:17},()=>({value:0,pressed:false}));buttons[7]={value:1,pressed:true};buttons[6]={value:1,pressed:true};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{axes:[1,-1,.3,0],buttons}]});const i=inp(.016);delete navigator.getGamepads;return i.fire&&i.aim&&i.mx>0&&i.mz<0}""")
  log.append('Seis ópticas e entradas sintéticas do mapeamento padrão de gamepad')
  pg.evaluate("()=>{exitMatch();menu('settings');editHud()}")
  target=pg.locator('[data-k=fire]').bounding_box();x,y=target['x']+20,target['y']+20
  pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(630,190);pg.mouse.up();pg.get_by_text('Salvar',exact=True).tap()
  assert pg.evaluate('()=>Array.isArray(layout.fire)&&JSON.parse(localStorage.getItem(storeKey)).layout.fire.length===2')
  pg.reload();assert pg.evaluate('S.operator===7&&layout.fire.length===2')
  log.append('Interiores, câmera FPS, editor de HUD e persistência')
  pg.close()
  a=tab(viewport={'width':640,'height':360});c=tab(viewport={'width':640,'height':360})
  for client in [a,c]:
   client.goto(url);client.get_by_text('Entrar no lobby').click();client.get_by_text('Sala online 4v4').click();client.get_by_text('Conectar à sala').click();client.wait_for_function('network.active && network.ready')
  a.wait_for_function('network.players===2');c.wait_for_function('network.players===2')
  assert a.evaluate('network.slot===0') and c.evaluate('network.slot===4')
  before=a.evaluate('P.p.x')
  a.evaluate("()=>{paused=0;kd.KeyD=1}");a.wait_for_timeout(850);a.evaluate('()=>{delete kd.KeyD}')
  c.wait_for_function('(start)=>units[0].p.x>start+.1',arg=before)
  log.append('Dois clientes Chromium, equipes opostas e movimento recebido no segundo navegador')
  assert not errors,errors
  print(json.dumps({'ok':True,'checks':log,'errors':errors},ensure_ascii=False,indent=2),flush=True)
finally:
 server.terminate();server.wait()
