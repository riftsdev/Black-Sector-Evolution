const modes = [
  "Eliminação",
  "Mata-mata em equipe",
  "Todos contra todos",
  "Dominação",
  "Treinamento",
];
const rules = [
  "Vença 5 rodadas. Uma vida por rodada.",
  "Primeira equipe a 30 eliminações. Reentrada em 3 s.",
  "Cada operador por si. Vença com 15 eliminações.",
  "Ocupe A, B e C. Cada zona controlada rende pontos até 120.",
  "Alvos com reposição e munição de reserva ilimitada.",
];
let matchId = 0,
  frameTime = 0.016,
  adaptiveFrames = 0,
  adaptiveTime = 0,
  qualityCap = 1,
  stepClock = 0,
  aiPulse = 0,
  zoneTick = 0,
  grenades = 2;
let zones = [],
  ordnance = [],
  smoke = [],
  onlineSlot = null;
function enemies(a, b) {
  return a !== b && ((S.mode === 2 && !network.active) || a.t !== b.t);
}
function applyRoster() {
  const localSlot = network.active ? network.slot : 0;
  const first = network.active ? network.slot : S.operator;
  const order = Array.from({ length: 8 }, (_, i) => i);
  [order[0], order[first]] = [order[first], order[0]];
  for (const [i, u] of units.entries()) {
    const id = network.active ? i : order[i];
    if (u.mesh.userData.index !== id) {
      const old = u.mesh;
      sc.remove(old);
      disposeActor(old);
      u.mesh = makeOperator(id);
      sc.add(u.mesh);
      u.mesh.parts.forEach((p) => (p.userData.u = u));
    }
    u.t = network.active ? (i < 4 ? 0 : 1) : Number(id < 4 !== first < 4);
    u.seen = false;
    u.remote = null;
    u.connected = false;
    u.isP = i === localSlot;
    u.n = roster[id][0];
    u.kills = 0;
    u.deaths = 0;
    u.order = null;
    u.cover = null;
  }
  P = units[localSlot];
  P.isP = true;
}
function disposeActor(group) {
  group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.isSkinnedMesh) o.skeleton.dispose?.();
  });
  group.userData.mf.material.dispose();
}
function graphics() {
  const tier = S.gfx;
  qualityCap = [0.7, 1, 1.35, 1.75][tier] * Math.min(1.2, devicePixelRatio);
  R.setPixelRatio(qualityCap);
  R.shadowMap.enabled = tier >= 2;
  sun.castShadow = tier >= 2;
  const size = tier === 3 ? 2048 : 1024;
  if (sun.shadow.mapSize.x !== size) {
    sun.shadow.mapSize.set(size, size);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  }
  adaptiveTime = adaptiveFrames = 0;
}
function startGame() {
  matchId++;
  paused = 0;
  over = 0;
  clearEffects();
  resetControls();
  music(false);
  hidePreview();
  saveSettings();
  $("#kf").replaceChildren();
  $("#end").style.display = "none";
  $("#pause").style.display = "none";
  $("#board").hidden = true;
  basePlay();
  refreshObjective();
  applyLayout();
  $("#bn").textContent = network.active
    ? "SALA " + network.room
    : S.mode
      ? modes[S.mode].toUpperCase()
      : "RODADA 1";
  banT = GT + 1.8;
  zoneTick = stepClock = aiPulse = 0;
}
function resetControls() {
  for (const o of [kd, K, TB, T, gp]) for (const k in o) delete o[k];
  tj.x = tj.y = 0;
  $("#jb").style.display = "none";
}
function safeSpawn(u, point) {
  const a = RC.filter(
    (c) => HG[cid(c.x, c.z)] < 0.35 && Math.abs(c.x) < 58 && Math.abs(c.z) < 58,
  );
  const near = point
    ? a.filter((c) => Math.hypot(c.x - point.x, c.z - point.z) < 8)
    : a.filter((c) => (u.t ? c.z < -40 : c.z > 40));
  const pool = near.length ? near : a;
  let best = pool[0],
    clear = -1;
  for (let i = 0; i < 12; i++) {
    const p = pool[(rnd() * pool.length) | 0];
    let d = 40;
    for (const e of units)
      if (enemies(u, e) && e.alive)
        d = Math.min(d, Math.hypot(p.x - e.p.x, p.z - e.p.z));
    if (d > clear) {
      clear = d;
      best = p;
    }
  }
  return best;
}
function respawn(u, point) {
  const p = safeSpawn(u, point);
  u.p.set(p.x, 0, p.z);
  Object.assign(u, {
    alive: 1,
    hp: 100,
    ar: 75,
    vy: 0,
    cr: 0,
    tg: null,
    pa: null,
    pg: null,
    wp: null,
    lt: 0,
    fall: 0,
    hit: 0,
    gr: 1,
    cd: 0.8,
    cover: null,
    respawnAt: 0,
  });
  u.yaw = u.t ? Math.PI : 0;
  u.mesh.rotation.set(0, u.yaw, 0);
  u.mesh.visible = true;
  if (u === P) {
    for (const a of inv) {
      a.a = W[a.w].mag;
      a.r = W[a.w].res;
    }
    rl = 0;
    ap = 0;
    grenades = 2;
  }
}
function modeStart() {
  rt = network.active ? 300 : S.mode === 4 ? 0 : 300;
  grenades = 2;
  zoneTick = 0;
  zones = [
    [-22, 0],
    [0, 13],
    [22, 0],
  ].map(([x, z], i) => {
    const p = RC.filter((v) => HG[cid(v.x, v.z)] < 0.3).reduce((a, b) =>
      Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a,
    );
    return { x: p.x, z: p.z, label: "ABC"[i], progress: 0, owner: -1 };
  });
  for (const o of objectiveMeshes) {
    sc.remove(o);
    o.geometry.dispose();
    o.material.dispose();
  }
  objectiveMeshes = [];
  if (!network.active && S.mode === 3)
    for (const z of zones) {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(4.15, 4.42, 40),
        new THREE.MeshBasicMaterial({
          color: 0xe5ca83,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.77,
          depthWrite: false,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(z.x, 0.12, z.z);
      sc.add(m);
      objectiveMeshes.push(m);
    }
  units.forEach((u, i) => {
    if (network.active) {
      u.alive = false;
      u.mesh.visible = false;
      return;
    }
    if (S.mode === 2)
      respawn(u, {
        x: Math.cos((i * Math.PI) / 4) * 43,
        z: Math.sin((i * Math.PI) / 4) * 43,
      });
    if (S.mode === 4) {
      u.t = i ? 1 : 0;
      respawn(u, {
        x: i ? (((i - 1) % 4) - 1.5) * 7 : 0,
        z: i ? 30 - Math.floor(i / 4) * 8 : 46,
      });
    }
  });
  $("#s0").textContent = $("#s1").textContent = "0";
}
function recordKill(t, s) {
  s.kills++;
  t.deaths++;
  t.respawnAt = GT + (S.mode === 4 ? 1.6 : 3);
  t.mvg = false;
  t.cover = null;
  if (S.mode === 1 && ++score[s.t] >= 30)
    finishMatch(s.t === P.t ? "VITÓRIA" : "DERROTA");
  if (S.mode === 2 && s.kills >= 15)
    finishMatch(s.isP ? "VITÓRIA" : s.n + " VENCEU");
}
function finishMatch(title) {
  if (over) return;
  over = 1;
  track("end", false, 0.7);
  $("#et").textContent = title;
  $("#end").style.display = "flex";
  $("#bn").textContent = "";
  document.exitPointerLock?.();
  resetControls();
}
function timeExpired() {
  if (network.active || S.mode === 4) return;
  if (S.mode === 0) return endRound(1, "TEMPO ESGOTADO");
  if (S.mode === 2) {
    const sorted = [...units].sort((a, b) => b.kills - a.kills);
    return finishMatch(
      sorted[0].kills === sorted[1].kills ? "EMPATE" : sorted[0].n + " VENCEU",
    );
  }
  finishMatch(
    score[0] === score[1]
      ? "EMPATE"
      : score[P.t] > score[1 - P.t]
        ? "VITÓRIA"
        : "DERROTA",
  );
}
function drawZones(c, s) {
  for (const z of zones) {
    c.fillStyle = ["#75ccbf", "#ef8769"][z.owner] || "#edd398";
    c.font = "bold 9px sans-serif";
    c.fillText(z.label, z.x * s - 3, z.z * s + 3);
  }
}
function updateDom(dt) {
  for (const [i, z] of zones.entries()) {
    const present = [0, 0];
    for (const u of units)
      if (u.alive && Math.hypot(u.p.x - z.x, u.p.z - z.z) < 4.45)
        present[u.t]++;
    if (!!present[0] !== !!present[1])
      z.progress = cl(z.progress + dt * (present[0] ? 1 : -1) * 0.32, -1, 1);
    const prev = z.owner;
    if (z.progress >= 1) z.owner = 0;
    else if (z.progress <= -1) z.owner = 1;
    else if (
      (z.owner === 0 && z.progress <= 0) ||
      (z.owner === 1 && z.progress >= 0)
    )
      z.owner = -1;
    if (prev !== z.owner && z.owner === P.t) track("zone", false, 0.5);
    objectiveMeshes[i].material.color.set(
      [0x78d2be, 0xe78a64][z.owner] || 0xe5ca83,
    );
  }
  zoneTick += dt;
  if (zoneTick >= 1) {
    zoneTick--;
    for (const z of zones) if (z.owner >= 0) score[z.owner]++;
    if (Math.max(...score) >= 120) timeExpired();
  }
}
function smartAI(u, dt) {
  if (u.cover && GT < u.cover.until) {
    const a = u.pa || [];
    while (
      u.pi < a.length - 1 &&
      Math.hypot(a[u.pi].x - u.p.x, a[u.pi].z - u.p.z) < 1.2
    )
      u.pi++;
    const n = a[u.pi];
    if (n) {
      const x = n.x - u.p.x,
        z = n.z - u.p.z,
        d = Math.hypot(x, z);
      if (d > 0.65) {
        mv(u, (x / d) * dt * 4, (z / d) * dt * 4);
        u.yaw = Math.atan2(-x, -z);
        u.mvg = true;
        return;
      }
    }
    u.cr = 1;
    u.mvg = false;
    return;
  }
  u.cr = 0;
  u.cover = null;
  if (u.tg && u.hit > 0 && GT > (u.coverCooldown || 0)) {
    u.coverCooldown = GT + 4;
    const e = u.tg,
      eye = e.p.clone();
    eye.y += 1.4;
    const local = RC.filter(
      (c) =>
        Math.abs(c.x - u.p.x) < 7 &&
        Math.abs(c.z - u.p.z) < 7 &&
        HG[cid(c.x, c.z)] < 0.55,
    );
    for (let i = 0; i < Math.min(local.length, 18); i++) {
      const c = local[(i * 7) % local.length],
        v = V(c.x, 0.95, c.z).sub(eye),
        l = v.length();
      if (rayBox(eye, v.normalize(), l) < l - 1) {
        route(u, c.x, c.z);
        if (u.pa) {
          u.cover = { until: GT + 2.3 };
          break;
        }
      }
    }
  }
  ai(u, dt);
}
function refreshObjective() {
  $("#ob").textContent = network.active
    ? "MATA-MATA • SALA " + network.room
    : [
        rules[0],
        "PRIMEIRA EQUIPE A 30",
        "PRIMEIRO A 15",
        "CONTROLE A · B · C",
        "TREINO LIVRE",
      ][S.mode];
  const labels = $("#scr").querySelectorAll("span");
  labels[0].textContent = S.mode === 2 ? "VOCÊ" : "ALIADOS";
  labels[1].textContent = S.mode === 2 ? "LÍDER" : "OPFOR";
}
function evolutionTick(dt) {
  if (network.active) networkTick(dt);
  if (!over && !network.active) {
    for (const [i, u] of units.entries())
      if (!u.alive && S.mode && GT >= u.respawnAt)
        respawn(
          u,
          S.mode === 4
            ? { x: (((i - 1) % 4) - 1.5) * 7, z: 30 - Math.floor(i / 4) * 8 }
            : null,
        );
    if (S.mode === 3) updateDom(dt);
    if (S.mode === 4) {
      rt = 0;
      inv.forEach((a) => (a.r = W[a.w].res));
      $("#tm").textContent = "∞";
    }
    aiPulse -= dt;
    if (aiPulse <= 0) {
      aiPulse = 1.1;
      for (const [i, u] of units.entries())
        if (!u.isP && u.alive) {
          if (S.mode === 3) {
            const dest = zones[(i + Math.floor(GT / 24)) % 3];
            u.order = dest;
            if (!u.tg && !u.lt && u.wp !== dest) {
              u.wp = dest;
              route(u, dest.x, dest.z);
            }
          }
          if (S.mode !== 2 && !u.tg && !u.lt) {
            const scout = units.find(
              (a) =>
                a !== u &&
                a.t === u.t &&
                a.tg &&
                a.tg.alive &&
                a.p.distanceTo(u.p) < 18,
            );
            if (scout) {
              u.ls = scout.tg.p.clone();
              u.lt = 1.8;
            }
          }
        }
    }
  }
  if (S.mode !== 0 || network.active) {
    $("#s0").textContent =
      S.mode === 2 ? P.kills : S.mode === 4 ? P.kills : score[P.t];
    $("#s1").textContent =
      S.mode === 2
        ? Math.max(...units.map((u) => u.kills))
        : S.mode === 4
          ? P.deaths
          : score[1 - P.t];
  }
  for (const t of treeLods) {
    const near =
      Math.hypot(cam.position.x - t.cx, cam.position.z - t.cz) <
      [28, 42, 55, 70][S.gfx];
    t.hi.visible = t.bark.visible = near;
    t.lo.visible = !near;
  }
  updateEffects(dt);
  stepClock -= dt;
  if (P.mvg && P.gr && P.alive && stepClock <= 0) {
    stepClock = P.running ? 0.32 : P.cr ? 0.64 : 0.47;
    playFoot(P);
  }
  if (!$("#board").hidden) renderBoard();
  adaptiveFrames++;
  adaptiveTime += Math.min(0.5, frameTime);
  if (adaptiveTime > 2) {
    const fps = adaptiveFrames / adaptiveTime,
      ratio = R.getPixelRatio();
    const value = cl(
      ratio + (fps < 45 ? -0.1 : fps > 57 ? 0.06 : 0),
      0.5,
      qualityCap,
    );
    if (Math.abs(value - ratio) > 0.01) {
      R.setPixelRatio(value);
      rsz();
    }
    adaptiveTime = adaptiveFrames = 0;
  }
}
