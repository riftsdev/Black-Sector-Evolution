"""Servidor de salas do Black Sector Evolution. HTTP e WebSocket na mesma porta."""
import asyncio
import json
import math
import os
import re
import time
from pathlib import Path

from aiohttp import web, WSMsgType

ROOT = Path(__file__).resolve().parents[1]
BOXES = json.loads((ROOT / 'server' / 'industrial.json').read_text())
ROOMS = {}
WEAPONS = [(28, 700, 30, 2), (20, 900, 35, 1.8), (105, 50, 5, 3), (14, 70, 8, 2.6), (24, 420, 15, 1.4)]
def clamp(v,a,b):
    return max(a,min(b,v))

def vector(v, size=3):
    return isinstance(v,list) and len(v)==size and all(type(n) in (int,float) and math.isfinite(n) and abs(n)<10000 for n in v)

def intersection(origin, direction, bounds, limit):
    a,b=0.,limit
    for o,d,(low,high) in zip(origin,direction,bounds):
        if abs(d)<1e-8:
            if o<low or o>high: return limit
        else:
            lo,hi=sorted(((low-o)/d,(high-o)/d))
            a,b=max(a,lo),min(b,hi)
            if a>b: return limit
    return a

def wall_distance(o,d,limit):
    return min((intersection(o,d,((b['x0'],b['x1']),(b['y0'],b['h']),(b['z0'],b['z1'])),limit)
                for b in BOXES if not b['nr']),default=limit)

class Player:
    def __init__(self,slot,ws,primary):
        self.slot,self.ws,self.primary=slot,ws,primary
        self.team=int(slot>=4)
        self.kills=self.deaths=self.ack=0
        self.spawn()

    def spawn(self):
        self.pos=[-10.+self.slot%4*7,0.,-52. if self.team else 52.]
        self.yaw=math.pi if self.team else 0
        self.pitch=0
        self.hp,self.armor,self.respawn=100,75,0
        self.crouch=False
        self.moving=False
        self.weapon=self.primary
        self.ammo={i:WEAPONS[i][2] for i in (self.primary,4)}
        self.reserve={self.primary:[90,105,20,32][self.primary],4:60}
        self.next_fire=self.reload_at=0
        self.frags=2
        self.moved=time.monotonic()
        self.motion_credit=.5

    def state(self):
        return [self.slot,*self.pos,self.yaw,self.pitch,self.hp,self.armor,self.kills,self.deaths,int(self.crouch),int(self.moving),self.weapon,self.ammo[self.weapon],self.reserve[self.weapon],self.ack,self.frags]

class Room:
    def __init__(self):
        self.players={}
        self.score=[0,0]
        self.remaining=300.
        self.finished=False
        self.events=[]
        self.grenades=[]
        self.serial=0

    def move(self,p,msg,now):
        target=msg.get('p')
        if not vector(target): return
        if not vector([msg.get('yaw'),msg.get('pitch')],2): return
        p.yaw,p.pitch=msg['yaw'],clamp(msg['pitch'],-1.2,1.2)
        p.crouch=msg.get('c') is True
        new_w=msg.get('w')
        if type(new_w) is int and new_w in p.ammo and new_w!=p.weapon:
            p.weapon=new_w
            p.reload_at=0
        elapsed=clamp(now-p.moved,0,1.)
        p.moved=now
        p.motion_credit=min(3.,p.motion_credit+elapsed*7.4)
        delta=[a-b for a,b in zip(target,p.pos)]
        horizontal=math.hypot(delta[0],delta[2])
        if horizontal>p.motion_credit+.015 or abs(delta[1])>max(1.,elapsed*19) or not (0<=target[1]<10) or max(abs(target[i]) for i in (0,2))>61.8:
            self.events.append(['correct',p.slot,p.pos]);return
        # Sample along a move to keep players from passing through thin walls.
        for i in range(1,max(1,math.ceil(horizontal/.22))+1):
            f=i/max(1,math.ceil(horizontal/.22))
            x,y,z=[a+d*f for a,d in zip(p.pos,delta)]
            if any(b['x0']-.25<x<b['x1']+.25 and b['z0']-.25<z<b['z1']+.25 and b['y0']<y+(1.1 if p.crouch else 1.6) and b['h']>y+(.52 if b.get('st') else .36) for b in BOXES):
                self.events.append(['correct',p.slot,p.pos]);return
        p.motion_credit-=horizontal;p.pos=target;p.moving=horizontal>.025

    def shoot(self,p,msg,now):
        d=msg.get('d')
        if not vector(d) or p.reload_at or now < p.next_fire or len(self.players)<2:return
        length=math.sqrt(sum(n*n for n in d))
        if not .85<length<1.15 or p.ammo[p.weapon]<=0:return
        d=[v/length for v in d]
        dmg,rpm,_,_=WEAPONS[p.weapon]
        p.next_fire=now+60/rpm*.98
        p.ammo[p.weapon]-=1
        origin=[p.pos[0],p.pos[1]+(1.16 if p.crouch else 1.45),p.pos[2]]
        distance=wall_distance(origin,d,180)
        hit=None
        for q in self.players.values():
            if q.team==p.team or q.hp<=0:continue
            x,y,z=q.pos
            h=intersection(origin,d,((x-.29,x+.29),(y,y+(1.39 if q.crouch else 1.86)),(z-.29,z+.29)),distance)
            if h<distance:hit,distance=q,h
        self.events.append(['shot',p.slot,[a+v*distance for a,v in zip(origin,d)],p.weapon])
        if hit:
            head=origin[1]+d[1]*distance>hit.pos[1]+(1.17 if hit.crouch else 1.54)
            raw=dmg*(2.5 if head else 1)*(min(6,max(1,round(7-distance*.18))) if p.weapon==3 else 1)
            self.damage(p,hit,raw,now)

    def damage(self,p,hit,raw,now):
        absorb=min(hit.armor,raw*.5)
        hit.armor-=absorb
        hit.hp=max(0,hit.hp-raw+absorb)
        self.events.append(['hit',p.slot,hit.slot])
        if hit.hp==0:
            p.kills+=1;hit.deaths+=1;self.score[p.team]+=1;hit.respawn=now+3
            self.events.append(['kill',p.slot,hit.slot])
            if self.score[p.team]>=30:self.finished=True

    def toss(self,p,d):
        if not p.frags or len(self.players)<2 or not vector(d):return
        length=math.sqrt(sum(n*n for n in d))
        if not .85<length<1.15:return
        p.frags-=1
        self.serial+=1
        pos=[p.pos[0],p.pos[1]+(1.05 if p.crouch else 1.4),p.pos[2]]
        velocity=[n/length*15 for n in d];velocity[1]+=4
        self.grenades.append([self.serial,p,pos,velocity,1.8])

    def step_grenades(self,dt,now):
        for g in self.grenades[:]:
            _,owner,pos,v,_=g
            left=min(dt,.3)
            while left>.0001:
                step=min(.025,left);left-=step;v[1]-=12*step
                speed=math.sqrt(sum(n*n for n in v))
                if speed and wall_distance(pos,[n/speed for n in v],speed*step)<speed*step:
                    v[:]=[-.33*n for n in v]
                else:
                    pos[:]=[a+n*step for a,n in zip(pos,v)]
                if pos[1]<.14:pos[1]=.14;v[1]=abs(v[1])*.32;v[0]*=.8;v[2]*=.8
            g[4]-=dt
            if g[4]>0:continue
            self.grenades.remove(g);self.events.append(['blast',owner.slot,pos])
            if self.players.get(owner.slot) is not owner:continue
            for q in self.players.values():
                if q.team==owner.team or q.hp<=0:continue
                delta=[q.pos[i]+(.87 if i==1 else 0)-pos[i] for i in range(3)]
                d=max(.001,math.sqrt(sum(v*v for v in delta)))
                if d<8.5 and wall_distance(pos,[v/d for v in delta],d)>=d-.12:
                    self.damage(owner,q,round(165*(1-d/9)),now)

    def tick(self,dt):
        now=time.monotonic()
        if not self.finished:self.step_grenades(dt,now)
        if not self.finished and len(self.players)>1:self.remaining=max(0,self.remaining-dt)
        if self.remaining==0:self.finished=True
        for p in self.players.values():
            if p.respawn and now>=p.respawn:
                p.spawn();self.events.append(['spawn',p.slot,p.pos])
            if p.reload_at and now>=p.reload_at:
                p.reload_at=0;w=p.weapon;n=min(WEAPONS[w][2]-p.ammo[w],p.reserve[w]);p.ammo[w]+=n;p.reserve[w]-=n

async def connection(req):
    code=req.query.get('room','').upper()
    if not re.fullmatch('[A-Z0-9]{2,12}',code):raise web.HTTPBadRequest(text='Código inválido')
    if code not in ROOMS and len(ROOMS)>=64:raise web.HTTPServiceUnavailable()
    ws=web.WebSocketResponse(heartbeat=20,max_msg_size=1024)
    await ws.prepare(req)
    room=ROOMS.setdefault(code,Room())
    if len(room.players)>=8 or room.finished:
        await ws.send_json({'type':'error','message':'Sala cheia ou encerrada.'});await ws.close();return ws
    slot=next(i for i in (0,4,1,5,2,6,3,7) if i not in room.players)
    primary=req.query.get('primary','0')
    p=Player(slot,ws,int(primary) if primary in ('0','1','2','3') else 0)
    room.players[slot]=p
    await ws.send_json({'type':'join','slot':slot,'room':code,'p':p.pos})
    count=0;window=time.monotonic()
    try:
        async for packet in ws:
            if packet.type!=WSMsgType.TEXT:break
            now=time.monotonic()
            if now-window>1:window=now;count=0
            count+=1
            if count>80:await ws.close(code=1008);break
            try:msg=json.loads(packet.data)
            except ValueError:continue
            if not isinstance(msg,dict) or p.hp<=0 or room.finished:continue
            kind=msg.get('type')
            seq=msg.get('seq',0)
            if type(seq) is int and 0<seq<2**32:p.ack=max(p.ack,seq)
            if kind in ('shot','reload') and type(msg.get('w')) is int and msg['w'] in p.ammo and p.weapon!=msg['w']:
                p.weapon=msg['w'];p.reload_at=0
            if kind=='move':room.move(p,msg,now)
            elif kind=='shot':room.shoot(p,msg,now)
            elif kind=='grenade':room.toss(p,msg.get('d'))
            elif kind=='reload' and not p.reload_at and p.ammo[p.weapon]<WEAPONS[p.weapon][2] and p.reserve[p.weapon]:p.reload_at=now+WEAPONS[p.weapon][3]
    finally:
        room.players.pop(slot,None)
        if not room.players:ROOMS.pop(code,None)
    return ws

async def broadcast(app):
    async def loop():
        previous=time.monotonic()
        while True:
            await asyncio.sleep(.067);now=time.monotonic();dt=now-previous;previous=now
            for room in list(ROOMS.values()):
                room.tick(dt)
                packet={'type':'state','units':[p.state() for p in room.players.values()],'score':room.score,'time':room.remaining,'end':room.finished,'events':room.events,'grenades':[[g[0],*g[2]] for g in room.grenades]}
                room.events=[]
                clients=list(room.players.values())
                if clients:await asyncio.gather(*(p.ws.send_json(packet) for p in clients),return_exceptions=True)
    task=asyncio.create_task(loop());yield;task.cancel()
    await asyncio.gather(task,return_exceptions=True)
async def index(req):
    return web.FileResponse(ROOT/'BLACK-SECTOR-EVOLUTION.html')
async def download(req):
    name=req.match_info['name']
    if name not in ('BLACK-SECTOR-EVOLUTION.zip','BLACK-SECTOR-EVOLUTION.html'):raise web.HTTPNotFound()
    path=ROOT/name
    if not path.is_file():raise web.HTTPNotFound()
    return web.FileResponse(path,headers={'Content-Disposition':f'attachment; filename="{name}"'})
async def health(req):
    return web.json_response({'service':'black-sector-evolution','protocol':1})
def app():
    a=web.Application();a.router.add_get('/',index);a.router.add_get('/room',connection);a.router.add_get('/downloads/{name}',download);a.router.add_get('/health',health);a.cleanup_ctx.append(broadcast);return a
if __name__=='__main__':
    web.run_app(app(),host='0.0.0.0',port=int(os.environ.get('PORT','8080')))
