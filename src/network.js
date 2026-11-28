const network = {
  active: false,
  socket: null,
  slot: 0,
  room: "",
  clock: 0,
  seq: 0,
  players: 0,
  old: null,
  ready: false,
};
function sendNet(msg) {
  if (network.socket?.readyState === WebSocket.OPEN) {
    if (["shot", "reload", "grenade"].includes(msg.type)) {
      msg.seq = ++network.seq;
      msg.w = inv[cur].w;
    }
    network.socket.send(JSON.stringify(msg));
  }
}
function netShoot(d) {
  sendNet({ type: "shot", d: d.toArray() });
}
function leaveNet() {
  const ws = network.socket;
  network.socket = null;
  network.active = false;
  network.ready = false;
  if (ws) ws.close();
  if (network.old) {
    [S.map, S.mode] = network.old;
    network.old = null;
  }
}
function connectRoom() {
  const code = $("#roomcode").value.trim().toUpperCase(),
    raw = $("#endpoint").value.trim(),
    status = $("#netmsg");
  if (!/^[A-Z0-9]{2,12}$/.test(code)) {
    status.textContent = "Use 2 a 12 letras ou números para a sala.";
    return;
  }
  let url;
  try {
    url = new URL(raw || location.origin);
    if (!["http:", "https:", "ws:", "wss:"].includes(url.protocol))
      throw Error();
    url.protocol = ["https:", "wss:"].includes(url.protocol) ? "wss:" : "ws:";
    url.pathname = "/room";
    url.search = new URLSearchParams({ room: code, primary: S.pri });
  } catch {
    status.textContent = "Informe o endereço HTTP ou HTTPS do servidor.";
    return;
  }
  leaveNet();
  status.textContent = "Conectando…";
  let ws;
  try {
    ws = new WebSocket(url);
  } catch {
    status.textContent =
      "O navegador bloqueou a conexão. Confira o endereço e o HTTPS.";
    return;
  }
  network.socket = ws;
  network.ready = false;
  ws.onmessage = (e) => {
    if (ws !== network.socket) return;
    const m = JSON.parse(e.data);
    if (m.type === "error") {
      status.textContent = m.message;
      network.socket = null;
      ws.close();
      return;
    }
    if (m.type === "join") {
      network.old = [S.map, S.mode];
      S.map = 0;
      S.mode = 1;
      network.active = true;
      network.seq = 0;
      network.slot = m.slot;
      network.room = m.room;
      network.players = 1;
      try {
        startGame();
        P.alive = 1;
        P.p.fromArray(m.p);
        P.mesh.visible = true;
        network.ready = true;
      } catch (err) {
        leaveNet();
        menu("online");
        $("#netmsg").textContent = "Falha ao abrir a arena: " + err.message;
      }
    }
    if (m.type === "state" && network.ready) applySnapshot(m);
  };
  ws.onclose = () => {
    if (ws !== network.socket) return;
    const was = network.active;
    leaveNet();
    if (was) exitMatch();
    menu("online");
    $("#netmsg").textContent =
      "Conexão encerrada. Confira o endereço e entre novamente.";
  };
  ws.onerror = () => {
    status.textContent = "Servidor indisponível.";
  };
}
function applySnapshot(m) {
  score = m.score;
  rt = m.time;
  network.players = m.units.length;
  const present = new Set(m.units.map((a) => a[0]));
  for (const [slot, u] of units.entries()) u.connected = present.has(slot);
  for (const [slot, u] of units.entries())
    if (!present.has(slot)) {
      u.alive = 0;
      u.mesh.visible = false;
      u.mvg = false;
    }
  for (const [
    slot,
    x,
    y,
    z,
    yaw,
    pitch,
    hp,
    armor,
    kills,
    deaths,
    crouch,
    moving,
    weapon,
    ammo,
    reserve,
    ack,
    frags,
  ] of m.units) {
    const u = units[slot],
      fresh = !u.seen || (!u.alive && hp > 0);
    u.seen = true;
    if (u !== P) {
      u.remote = V(x, y, z);
      if (fresh) u.p.copy(u.remote);
      u.yaw = yaw;
      u.cr = crouch;
      u.mvg = moving;
      u.gr = y < 0.1;
    } else if (fresh) {
      u.p.set(x, y, z);
      if (!u.alive) {
        rl = 0;
        for (const a of inv) {
          a.a = W[a.w].mag;
          a.r = W[a.w].res;
        }
      }
    }
    if (u === P && ack >= network.seq) {
      const a = inv.find((a) => a.w === weapon);
      if (a && !rl) {
        a.a = ammo;
        a.r = reserve;
      }
      grenades = frags;
      $("#grCount").textContent = frags;
    }
    u.hp = hp;
    u.ar = armor;
    u.alive = hp > 0;
    u.mesh.visible = true;
    u.kills = kills;
    u.deaths = deaths;
  }
  for (const [type, id, value, weapon] of m.events) {
    const u = units[id];
    if (type === "blast") blast(V(...value));
    if (type === "correct" && id === network.slot) P.p.fromArray(value);
    if (type === "shot" && u !== P) {
      tracer(muz(u), V(...value));
      u.fl = GT + 0.09;
      u.mesh.userData.mf.visible = true;
      weaponSound(weapon, u.p);
      u.spot = GT;
    }
    if (type === "hit") {
      if (u === P) {
        $("#hm").style.opacity = 1;
        hmT = GT + 0.15;
      }
      if (units[value] === P) {
        sfx("hit");
        $("#hurtBorder").animate([{ opacity: 0.8 }, { opacity: 0 }], 450);
      }
    }
    if (type === "kill") {
      const line = document.createElement("div");
      line.textContent = u.n + "  ›  " + units[value].n;
      $("#kf").prepend(line);
      setTimeout(() => line.remove(), 3500);
    }
  }
  syncProjectiles(m.grenades || []);
  $("#ob").textContent =
    network.room +
    " · " +
    network.players +
    "/8" +
    (network.players === 1
      ? " · AGUARDANDO ADVERSÁRIO"
      : " · PRIMEIRA EQUIPE A 30");
  if (m.end && !over)
    finishMatch(
      score[P.t] === score[1 - P.t]
        ? "EMPATE"
        : score[P.t] > score[1 - P.t]
          ? "VITÓRIA"
          : "DERROTA",
    );
}
function networkTick(dt) {
  for (const u of units)
    if (u !== P && u.remote && u.alive) {
      u.p.lerp(u.remote, 1 - Math.exp(-18 * dt));
      u.mesh.position.copy(u.p);
    }
  network.clock -= dt;
  if (network.clock <= 0 && P.alive && !over) {
    network.clock = 0.067;
    sendNet({
      type: "move",
      p: P.p.toArray(),
      yaw: P.yaw,
      pitch: pit,
      c: !!P.cr,
      w: inv[cur].w,
    });
  }
}
