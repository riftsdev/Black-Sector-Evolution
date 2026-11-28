"""Integração pela rede. Base externa opcional em BS_TEST_URL."""
import asyncio,os,secrets,sys,time
from pathlib import Path
import aiohttp
from aiohttp import web
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'server'))
from app import app,Player,Room

async def test():
    url=os.getenv('BS_TEST_URL')
    runner=None
    if not url:
        runner=web.AppRunner(app());await runner.setup()
        site=web.TCPSite(runner,'127.0.0.1',0);await site.start()
        port=site._server.sockets[0].getsockname()[1];url=f'http://127.0.0.1:{port}'
    code='QA'+secrets.token_hex(3).upper()
    try:
        async with aiohttp.ClientSession(trust_env=bool(os.getenv('BS_TEST_PROXY'))) as client:
            sockets=[]
            for i in range(8):
                ws=await client.ws_connect(url+'/room?room='+code,timeout=aiohttp.ClientWSTimeout(ws_close=20));join=await ws.receive_json(timeout=10)
                assert join['type']=='join' and join['slot']==[0,4,1,5,2,6,3,7][i];sockets.append(ws)
            ninth=await client.ws_connect(url+'/room?room='+code)
            assert (await ninth.receive_json(timeout=10))['type']=='error';await ninth.close()
            async def state(ws,predicate):
                async with asyncio.timeout(12):
                    async for m in ws:
                        data=m.json()
                        if data.get('type')=='state' and predicate(data):return data
            snapshot=await state(sockets[0],lambda s:len(s['units'])==8)
            assert len({a[0] for a in snapshot['units']})==8
            other=await client.ws_connect(url+'/room?room='+code+'B');await other.receive_json()
            assert len((await state(other,lambda s:True))['units'])==1
            await sockets[0].send_json({'type':'move','p':[-9.75,0,52],'yaw':0,'pitch':0,'c':False,'w':0})
            await state(sockets[1],lambda s:any(a[0]==0 and a[1]>-9.9 for a in s['units']))
            await sockets[0].send_json({'type':'shot','d':[0,0,-1]})
            await state(sockets[1],lambda s:any(e[0]=='shot' and e[1]==0 for e in s['events']))
            await sockets[0].send_json({'type':'grenade','d':[0,0,-1]})
            await state(sockets[1],lambda s:len(s['grenades'])>0)
            await state(sockets[1],lambda s:any(e[0]=='blast' for e in s['events']))
            await sockets[0].close()
            await state(sockets[1],lambda s:len(s['units'])==7)
            again=await client.ws_connect(url+'/room?room='+code)
            assert (await again.receive_json())['slot']==0
            for ws in [again,other,*sockets[1:]]:await ws.close()
            print('PASS 8 conexões, duas equipes, limite da nona, isolamento, movimento, tiro, granada sincronizada, saída e reocupação')
    finally:
        if runner:await runner.cleanup()
    r=Room();a,b=Player(0,None,0),Player(4,None,0);r.players={0:a,4:b}
    a.pos=[0,0,49];b.pos=[0,0,46];t=time.monotonic()
    for i in range(9):r.shoot(a,{'d':[0,0,-1]},t+i*.12)
    assert b.hp==0 and r.score==[1,0] and a.kills==1 and b.deaths==1
    b.respawn=t-1;r.tick(.1);assert b.hp==100
    a.pos=[0,0,8];b.pos=[0,0,-8];r.shoot(a,{'d':[0,0,-1]},t+2)
    assert b.hp==100
    print('PASS autoridade de dano, pontuação, renascimento e bloqueio por parede')
if __name__=='__main__':asyncio.run(test())
