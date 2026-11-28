// ---------- jogo
function sw() {
  cur ^= 1;
  rl = 0;
  sfx("rel");
}
function reload() {
  const a = inv[cur];
  if (!P.alive || rl || a.a >= W[a.w].mag || !a.r) return;
  rl = GT + W[a.w].rel;
  if (network.active) sendNet({ type: "reload" });
  reloadSound();
}
function pz(v) {
  if (over && v) return;
  paused = v;
  $("#pause").style.display = v ? "flex" : "none";
}
function basePlay() {
  mk();
  ensureMap();
  applyRoster();
  adsInit();
  $("#menu").style.display = "none";
  $("#hud").style.display = "block";
  score = [0, 0];
  playing = 1;
  newRound();
  graphics();
  VEG.forEach((o) => (o.visible = S.gfx > 0));
  sc.traverse((o) => o.material && (o.material.needsUpdate = true));
  cam.fov = S.fov;
  rsz();
  document
    .querySelectorAll(".tb")
    .forEach((b) => (b.style.display = touch ? "flex" : "none"));
  if (!touch) lockMouse();
  $("#fp").style.display = S.fps ? "block" : "none";
}
function newRound() {
  ap = 0;
  adsTog = 0;
  vmSig = "";
  over = 0;
  rt = 115;
  pit = 0;
  rl = 0;
  cur = 0;
  inv = [
    { w: S.pri, a: W[S.pri].mag, r: W[S.pri].res },
    { w: 4, a: 15, r: 60 },
  ];
  const teamSpawn = [0, 0];
  units.forEach((u, i) => {
    u.alive = 1;
    u.hp = 100;
    u.ar = 75;
    u.vy = 0;
    u.cr = 0;
    u.tg = null;
    u.lt = 0;
    u.wp = null;
    u.pa = null;
    u.pg = null;
    u.hit = 0;
    u.spot = -9;
    u.mesh.rotation.set(0, 0, 0);
    u.mesh.visible = true;
    const k = teamSpawn[u.t]++;
    u.p.set(-10 + k * 7, 0, u.t ? -52 : 52);
    u.yaw = u.t ? Math.PI : 0;
    u.nf = 0;
    u.fall = 0;
    u.cd = 1;
    u.rt = 0;
  });
  if (S.mode !== 0 || network.active) {
    modeStart();
    return;
  }
  grenades = 2;
  $("#grCount").textContent = grenades;
  $("#bn").textContent = "RODADA " + (score[0] + score[1] + 1);
  banT = GT + 2;
  $("#s0").textContent = score[0];
  $("#s1").textContent = score[1];
}
function endRound(w, msg) {
  if (over) return;
  over = 1;
  score[w]++;
  $("#s0").textContent = score[0];
  $("#s1").textContent = score[1];
  $("#bn").textContent = msg;
  banT = GT + 3.2;
  const stamp = matchId;
  setTimeout(() => {
    if (!playing || stamp !== matchId) return;
    if (score[w] >= 5) {
      $("#end").style.display = "flex";
      $("#et").textContent = w == 0 ? "VITÓRIA" : "DERROTA";
      document.exitPointerLock?.();
    } else newRound();
  }, 3300);
}
$("#eb").onclick = () => {
  $("#end").style.display = "none";
  playing = 0;
  over = 1;
  $("#hud").style.display = "none";
  menu();
};
$("#rs").onclick = () => {
  pz(0);
  if (!touch) lockMouse();
};
$("#qt").onclick = () => {
  pz(0);
  $("#eb").onclick();
};
function mv(u, dx, dz) {
  const r = 0.45;
  for (let ax = 0; ax < 2; ax++) {
    if (ax) u.p.z += dz;
    else u.p.x += dx;
    for (const b of bx) {
      if (
        u.p.y >= b.h - (b.st ? 0.52 : 0.35) ||
        u.p.y + (u.cr ? 1.15 : 1.7) <= b.y0 + 0.02
      )
        continue;
      const cx = cl(u.p.x, b.x0, b.x1),
        cz = cl(u.p.z, b.z0, b.z1),
        ex = u.p.x - cx,
        ez = u.p.z - cz;
      if (ex * ex + ez * ez < r * r) {
        if (ax) u.p.z -= dz;
        else u.p.x -= dx;
        break;
      }
    }
  }
}
function gy(u) {
  let g = 0;
  for (const b of bx)
    if (
      u.p.x > b.x0 &&
      u.p.x < b.x1 &&
      u.p.z > b.z0 &&
      u.p.z < b.z1 &&
      u.p.y >= b.h - (b.st ? 0.52 : 0.35)
    )
      g = Math.max(g, b.h);
  return g;
}
function los(u, e) {
  const o = V(u.p.x, u.p.y + 1.5, u.p.z),
    t = V(e.p.x, e.p.y + 1.2, e.p.z),
    d = t.clone().sub(o),
    l = d.length();
  return rayBox(o, d.normalize(), l) >= l - 0.01;
}
function muz(u) {
  const v = V();
  u.mesh.userData.mf.getWorldPosition(v);
  return v;
}
function hurt(t, d, s, hd) {
  if (!t.alive || over || network.active) return;
  const a = Math.min(t.ar, d * 0.5);
  t.ar -= a;
  t.hp -= d - a;
  t.hit = 3;
  if (t.isP) {
    const dx = s.p.x - P.p.x,
      dz = s.p.z - P.p.z,
      fx = -Math.sin(P.yaw),
      fz = -Math.cos(P.yaw),
      rx = Math.cos(P.yaw),
      rz = -Math.sin(P.yaw),
      i = document.createElement("i");
    i.style.transform = `rotate(${Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz)}rad)`;
    $("#di").appendChild(i);
    setTimeout(() => (i.style.opacity = 0), 60);
    setTimeout(() => i.remove(), 1100);
    sfx("hit");
  }
  if (t.hp <= 0) {
    t.alive = 0;
    recordKill(t, s);
    const k = document.createElement("div"),
      cs = (u) => (u.t ? "var(--r)" : "var(--b)");
    k.innerHTML = `<b style="color:${cs(s)}">${s.n}</b>${hd ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5"/></svg>' : ic.g}<b style="color:${cs(t)}">${t.n}</b>`;
    $("#kf").prepend(k);
    setTimeout(() => k.remove(), 4500);
    sfx("kill");
    if (S.mode !== 0) return;
    const A = [0, 0];
    units.forEach((u) => u.alive && A[u.t]++);
    if (!A[0]) endRound(1, "RODADA PERDIDA");
    else if (!A[1]) endRound(0, "RODADA VENCIDA");
  }
}
function fire() {
  const a = inv[cur],
    w = W[a.w];
  if (rl || GT < (P.nf || 0) || (network.active && network.players < 2)) return;
  if (a.a <= 0) {
    reload();
    return;
  }
  a.a--;
  P.nf = GT + 60 / w.rpm;
  const mvg = P.mvg ? (S.attachment === 2 && !network.active ? 1.5 : 2.2) : 1,
    sp = w.spr * (inpA ? 0.45 : 1) * mvg * (P.gr ? 1 : 3) + bloom,
    L = V(
      -Math.sin(P.yaw) * Math.cos(pit),
      Math.sin(pit),
      -Math.cos(P.yaw) * Math.cos(pit),
    ),
    tg = [];
  units.forEach((u) => enemies(P, u) && u.alive && tg.push(...u.mesh.parts));
  const m = muz(P);
  for (let i = 0; i < w.pel; i++) {
    const d = L.clone()
      .add(
        V(
          (rnd() - 0.5) * sp * 2,
          (rnd() - 0.5) * sp * 2,
          (rnd() - 0.5) * sp * 2,
        ),
      )
      .normalize();
    rc.set(cam.position, d);
    rc.far = 200;
    const h0 = rc.intersectObjects(tg, false)[0],
      wd = rayBox(cam.position, d, 200),
      h = h0 && h0.distance < wd ? h0 : null,
      e = h ? h.point : cam.position.clone().addScaledVector(d, wd);
    const md = e.clone().sub(m),
      ml = md.length();
    const block = rayBox(m, md.normalize(), ml);
    if (block < ml - 0.08) {
      const pt = m.clone().addScaledVector(md, block);
      tracer(m, pt);
      sparks(pt, 3);
      continue;
    }
    tracer(m, e);
    if (!h && wd < 200) sparks(e, 4);
    if (h) {
      sparks(e, 4);
      const u = h.object.userData.u;
      if (u) {
        const hd = h.object.userData.head;
        if (!network.active) {
          hurt(u, w.dmg * (hd ? 2.5 : 1), P, hd);
          $("#hm").style.opacity = 1;
          hmT = GT + 0.12;
        }
      }
    }
  }
  P.mesh.userData.mf.visible = true;
  P.fl = GT + 0.05;
  bloom = Math.min(0.05, bloom + w.spr * 0.5);
  pit +=
    w.rec *
    (S.attachment === 1 && !network.active ? 0.74 : 1) *
    (0.6 + rnd() * 0.8);
  P.yaw += (rnd() - 0.5) * w.rec * 0.6;
  weaponSound(a.w, P.p);
  if (network.active) netShoot(L);
  if (a.a <= 0) reload();
}
function botShot(u) {
  const e = u.tg,
    d = Math.hypot(e.p.x - u.p.x, e.p.z - u.p.z),
    ch = [0.2, 0.32, 0.5][S.diff] * cl(1 - d / 75, 0.1, 1) * (e.mvg ? 0.75 : 1),
    hit = rnd() < ch,
    t = V(e.p.x, e.p.y + 1.2, e.p.z);
  if (!hit) t.add(V((rnd() - 0.5) * 2, (rnd() - 0.5) * 1.5, (rnd() - 0.5) * 2));
  tracer(muz(u), t);
  u.mesh.userData.mf.visible = true;
  u.fl = GT + 0.05;
  weaponSound(units.indexOf(u) % 4, u.p);
  if (hit && los(u, e)) {
    const hd = rnd() < 0.1;
    hurt(e, hd ? 26 : 11, u, hd);
  }
}
function ai(u, dt) {
  u.tt = (u.tt || 0) - dt;
  u.hit = Math.max(0, u.hit - dt);
  if (u.tt <= 0) {
    u.tt = 0.2 + rnd() * 0.1;
    const old = u.tg;
    u.tg = null;
    let bd = 1e9;
    for (const e of units) {
      if (!enemies(u, e) || !e.alive) continue;
      const dx = e.p.x - u.p.x,
        dz = e.p.z - u.p.z,
        d = Math.hypot(dx, dz);
      if (d > 55 || d >= bd) continue;
      const fa = Math.atan2(-dx, -dz) - u.yaw,
        an = Math.abs(Math.atan2(Math.sin(fa), Math.cos(fa)));
      if (an > 1.2 && d > 9 && !u.hit) continue;
      if (los(u, e)) {
        u.tg = e;
        bd = d;
      }
    }
    if (u.tg) {
      u.ls = u.tg.p.clone();
      u.lt = 3;
      if (u.tg != old) u.rt = [0.8, 0.5, 0.3][S.diff];
      if (!u.t) u.tg.spot = GT;
    }
  }
  const sp = 3.8;
  let tx = null,
    mx = 0,
    mz = 0;
  if (u.tg) {
    const e = u.tg,
      dx = e.p.x - u.p.x,
      dz = e.p.z - u.p.z,
      d = Math.hypot(dx, dz) || 1;
    u.rt -= dt;
    u.sd = u.sd || 1;
    u.sf = (u.sf || 0) - dt;
    if (u.sf <= 0) {
      u.sd *= -1;
      u.sf = 1 + rnd() * 1.5;
    }
    const f = d > 18 ? 0.6 : d < 8 ? -0.6 : 0;
    mx = (dx / d) * f * sp + (-dz / d) * u.sd * 2.2;
    mz = (dz / d) * f * sp + (dx / d) * u.sd * 2.2;
    tx = Math.atan2(-dx, -dz);
    u.cd -= dt;
    if (u.rt <= 0 && u.cd <= 0) {
      u.bs = (u.bs || 0) + 1;
      u.cd = u.bs % 5 ? 0.17 + rnd() * 0.1 : 0.7;
      botShot(u);
    }
  } else {
    let g;
    if (u.lt > 0) {
      u.lt -= dt;
      g = u.ls;
      if (!u.pg || Math.hypot(u.pg.x - g.x, u.pg.z - g.z) > 3)
        route(u, g.x, g.z);
    } else {
      if (!u.wp || Math.hypot(u.wp.x - u.p.x, u.wp.z - u.p.z) < 2.2) rwp(u);
      g = u.wp;
    }
    while (
      u.pa &&
      u.pi < u.pa.length - 1 &&
      Math.hypot(u.pa[u.pi].x - u.p.x, u.pa[u.pi].z - u.p.z) < 1.3
    )
      u.pi++;
    const n = (u.pa && u.pa[u.pi]) || g,
      dx = n.x - u.p.x,
      dz = n.z - u.p.z,
      d = Math.hypot(dx, dz) || 1;
    mx = (dx / d) * sp;
    mz = (dz / d) * sp;
    tx = Math.atan2(-dx, -dz);
  }
  const ox = u.p.x,
    oz = u.p.z;
  mv(u, mx * dt, mz * dt);
  u.mvg = Math.hypot(mx, mz) > 0.5;
  if (Math.hypot(u.p.x - ox, u.p.z - oz) < sp * dt * 0.2 && u.mvg) {
    u.sk = (u.sk || 0) + dt;
    if (u.sk > 0.8) {
      u.sk = 0;
      u.lt = 0;
      rwp(u);
    }
  } else u.sk = 0;
  const da = Math.atan2(Math.sin(tx - u.yaw), Math.cos(tx - u.yaw));
  u.yaw += cl(da, -7 * dt, 7 * dt);
}
let inpA = 0,
  last = performance.now(),
  fr = 0,
  fpT = 0,
  hudT = 0;
function loop(n) {
  requestAnimationFrame(loop);
  const wallDelta = Math.max(0.001, (n - last) / 1000),
    dt = Math.min(0.05, wallDelta);
  last = n;
  if (!playing) return;
  if (paused) {
    const g = Array.from(navigator.getGamepads?.() || []).find(Boolean);
    if (g) {
      const held = g.buttons[9]?.pressed;
      if (held && !gp.resumeHeld) pz(0);
      gp.resumeHeld = held;
      gp.ext9 = held;
    }
    return;
  }
  frameTime = wallDelta;
  GT += dt;
  frame(dt);
  evolutionTick(dt);
  draw();
}
function frame(dt) {
  const I = inp(dt);
  aimLogic(I, dt);
  inpA = I.aim;
  if (!over && !network.active && S.mode !== 4) {
    rt -= dt;
    if (rt <= 0) timeExpired();
  }
  if (P.alive && !over) {
    const run = I.run && !I.aim && !I.cr,
      sp = (I.cr ? 2.3 : run ? 6.3 : 4.3) * (I.aim ? 0.6 : 1);
    let mx = I.mx,
      mz = I.mz;
    const m = Math.hypot(mx, mz);
    if (m > 1) {
      mx /= m;
      mz /= m;
    }
    const fx = -Math.sin(P.yaw),
      fz = -Math.cos(P.yaw),
      rx = Math.cos(P.yaw),
      rz = -Math.sin(P.yaw);
    mv(P, (rx * mx - fx * mz) * sp * dt, (rz * mx - fz * mz) * sp * dt);
    P.mvg = m > 0.1;
    P.cr = I.cr;
    P.running = run;
    if (I.jump && P.gr) P.vy = 5.8;
    if (I.fire && (W[inv[cur].w].auto || !P.fl0)) fire();
    P.fl0 = I.fire;
    if (rl && GT >= rl) {
      rl = 0;
      const a = inv[cur],
        n = Math.min(W[a.w].mag - a.a, a.r);
      a.a += n;
      a.r -= n;
    }
  }
  bloom *= Math.exp(-6 * dt);
  for (const u of units) {
    if (!u.isP && u.alive && !network.active && S.mode !== 4) smartAI(u, dt);
    if (u.alive && (!network.active || u.isP)) {
      u.vy -= 18 * dt;
      u.p.y += u.vy * dt;
      const g = gy(u);
      if (u.p.y <= g) {
        u.p.y = g;
        u.vy = 0;
        u.gr = 1;
      } else u.gr = 0;
    }
    const s = u.mesh,
      ud = s.userData;
    s.position.copy(u.p);
    poseOperator(u, dt);
    if (u.fl && GT > u.fl) {
      ud.mf.visible = false;
      u.fl = 0;
    }
  }
  const F = P.alive ? P : units.find((u) => u.t===P.t && u.alive) || P,
    fy = P.alive ? P.yaw : F.yaw,
    fp = P.alive ? pit : 0;
  if (!P.alive) P.yaw = F.yaw;
  const cp = Math.cos(fp),
    L = V(-Math.sin(fy) * cp, Math.sin(fp), -Math.cos(fy) * cp),
    rt2 = V(Math.cos(fy), 0, -Math.sin(fy)),
    head = V(F.p.x, F.p.y + (F.cr ? 1.2 : 1.6), F.p.z),
    e0 = ez(ap),
    d = 2.7 - 1.2 * e0,
    off = (0.8 - 0.25 * e0) * S.sh;
  const want = head.clone().addScaledVector(L, -d).addScaledVector(rt2, off);
  const dir = want.clone().sub(head),
    len = dir.length();
  const hd = rayBox(head, dir.normalize(), len + 0.25);
  if (hd < len + 0.25)
    want.copy(head).addScaledVector(dir, Math.max(0.3, hd - 0.25));
  const FPV = fpv();
  if (FPV && (S.camera || e0 > 0))
    want.lerp(head.clone().addScaledVector(L, 0.07), S.camera ? 1 : e0);
  cam.position.lerp(want, 1 - Math.exp(-(FPV && e0 > 0 ? 70 : 25) * dt));
  cam.rotation.set(fp, fy, 0);
  const Ze = zEff();
  cam.fov =
    ((2 * Math.atan(Math.tan((S.fov * DG) / 2) / (1 + (Ze - 1) * e0))) / DG) *
    (1 - 0.012 * vmKick);
  cam.updateProjectionMatrix();
  adsFrame(dt, e0, FPV);
  for (const l of TR)
    if (l.life > 0) {
      l.life -= dt;
      if (l.life <= 0) l.visible = false;
    }
  for (const m of SP)
    if (m.life > 0) {
      m.life -= dt;
      m.v.y -= 9 * dt;
      m.position.addScaledVector(m.v, dt);
      if (m.life <= 0) m.visible = false;
    }
  if (hmT && GT > hmT) {
    $("#hm").style.opacity = 0;
    hmT = 0;
  }
  if (banT && GT > banT) {
    $("#bn").textContent = "";
    banT = 0;
  }
  env();
  hudT -= dt;
  if (hudT <= 0) {
    mini(F);
    hudT = 0.1;
    hud(I);
  }
  fr++;
  fpT += frameTime;
  if (fpT >= 1) {
    $("#fp").textContent = Math.round(fr / fpT) + " FPS";
    fr = 0;
    fpT = 0;
  }
}
let hs = "";
const mc = $("#mc").getContext("2d"),
  CD = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
const cps = $("#cp");
cps.innerHTML = CD.map((c) => `<span>${c}</span>`).join("");
function mini(F) {
  const c = mc,
    s = 1.5;
  c.clearRect(0, 0, 124, 124);
  c.save();
  c.translate(62, 62);
  c.rotate(P.alive ? P.yaw : F.yaw);
  c.translate(-F.p.x * s, -F.p.z * s);
  c.fillStyle = "#ffffff38";
  c.drawImage(MM, -65 * s, -65 * s, 130 * s, 130 * s);
  for (const u of units) {
    if (!u.alive) continue;
    if (enemies(P, u) && GT - u.spot > 1.5) continue;
    c.fillStyle = enemies(P, u) ? "#e5533d" : "#4fb3e8";
    c.beginPath();
    c.arc(u.p.x * s, u.p.z * s, u == F ? 0 : 3.5, 0, 7);
    c.fill();
  }
  if (S.mode === 3 && !network.active) drawZones(c, s);
  c.restore();
  c.fillStyle = "#f0a82c";
  c.beginPath();
  c.moveTo(62, 55);
  c.lineTo(67, 67);
  c.lineTo(57, 67);
  c.fill();
}
function hud(I) {
  const a = inv[cur],
    w = W[a.w],
    y = P.alive ? P.yaw : 0;
  $("#hp").textContent = Math.max(0, Math.ceil(P.hp));
  $("#hb").style.width = Math.max(0, P.hp) + "%";
  $("#ar").textContent = Math.ceil(P.ar);
  $("#ab").style.width = P.ar / 0.75 + "%";
  $("#a0").textContent = a.a;
  $("#a1").textContent = "/" + a.r + (rl ? " RECARGA" : "");
  $("#wn").textContent = w.n + " · " + SGN[effS()];
  const m = Math.floor(Math.max(0, rt) / 60),
    s = Math.floor(Math.max(0, rt) % 60);
  $("#tm").textContent = m + ":" + String(s).padStart(2, "0");
  const g = 4 + (I.aim ? 0 : 5) + (P.mvg ? 7 : 0) + bloom * 300,
    k = `<i style="left:${-g - 8}px;top:-1px;width:8px;height:2px"></i><i style="left:${g}px;top:-1px;width:8px;height:2px"></i><i style="top:${-g - 8}px;left:-1px;height:8px;width:2px"></i><i style="top:${g}px;left:-1px;height:8px;width:2px"></i>`;
  if (k != hs) {
    $("#xh").innerHTML = k;
    hs = k;
  }
  [...cps.children].forEach((e, i) => {
    let d = Math.atan2(
      Math.sin((i * Math.PI) / 4 + y),
      Math.cos((i * Math.PI) / 4 + y),
    );
    e.style.left = 115 - 12 + d * 130 + "px";
    e.style.display = Math.abs(d) > 1.1 ? "none" : "block";
  });
}
