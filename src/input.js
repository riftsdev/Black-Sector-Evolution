// ---------- entrada
const kd = {},
  K = {},
  TB = {},
  tj = { x: 0, y: 0 };
function press(k, v) {
  TB[k] = v;
  if (!v) return;
  if (k == "grenade") throwGrenade();
  if (k == "camera") switchCamera();
  if (k == "pause") pauseGame();
  if (k == "reload") reload();
  if (k == "sh") S.sh *= -1;
  if (k == "wpn") sw();
  if (k == "crouch") TB.cr = !TB.cr;
}
addEventListener("keydown", (e) => {
  kd[e.code] = 1;
  if (!playing || paused) return;
  if (e.code == "KeyR") reload();
  if (e.code == "KeyQ") S.sh *= -1;
  if (e.code == "Digit1" || e.code == "Digit2") sw();
  if (e.code == "KeyV") {
    S.sight = (S.sight + 1) % 6;
    vmSig = "";
  }
  if (e.code == "Space") e.preventDefault();
});
addEventListener("keyup", (e) => (kd[e.code] = 0));
addEventListener("mousedown", (e) => {
  if (!playing || paused || e.target.closest("button")) return;
  if (!touch && !locked) {
    lockMouse();
    return;
  }
  if (e.button == 0) K.fire = 1;
  if (e.button == 2) K.aim = 1;
});
addEventListener("mouseup", (e) => {
  if (e.button == 0) K.fire = 0;
  if (e.button == 2) K.aim = 0;
});
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("mousemove", (e) => {
  if (locked && playing) {
    P.yaw -= e.movementX * 0.0022 * SENS();
    pit = cl(pit - e.movementY * 0.0022 * SENS(), -1.2, 1.2);
  }
});
document.addEventListener("pointerlockchange", () => {
  locked = document.pointerLockElement == cv;
  if (!locked && playing && !over && !touch) pz(1);
});
const T = {};
function look(dx, dy, m) {
  P.yaw -= dx * 0.005 * SENS() * (m || 1);
  pit = cl(pit - dy * 0.005 * SENS() * (m || 1), -1.2, 1.2);
}
addEventListener(
  "touchstart",
  (e) => {
    if (
      !playing ||
      paused ||
      e.target.closest("button") ||
      (over && $("#end").style.display == "flex")
    )
      return;
    for (const t of e.changedTouches) {
      const el = t.target.closest && t.target.closest("[data-k]");
      if (el) {
        T[t.identifier] = { k: el.dataset.k, x: t.clientX, y: t.clientY };
        press(el.dataset.k, 1);
        if (el.dataset.k == "fire") K.fire = 1;
      } else if (t.clientX < innerWidth * 0.4 && T.j == null) {
        T.j = t.identifier;
        T[t.identifier] = { j: 1, x: t.clientX, y: t.clientY };
        const b = $("#jb");
        b.style.display = "block";
        b.style.left = t.clientX + "px";
        b.style.top = t.clientY + "px";
      } else T[t.identifier] = { l: 1, x: t.clientX, y: t.clientY };
    }
    e.preventDefault();
  },
  { passive: false },
);
addEventListener(
  "touchmove",
  (e) => {
    if (!playing || paused) return;
    for (const t of e.changedTouches) {
      const s = T[t.identifier];
      if (!s) continue;
      if (s.j) {
        const dx = cl(t.clientX - s.x, -50, 50),
          dy = cl(t.clientY - s.y, -50, 50);
        tj.x = dx / 50;
        tj.y = dy / 50;
        $("#jb i").style.transform = `translate(${dx}px,${dy}px)`;
      } else {
        look(t.clientX - s.x, t.clientY - s.y, s.k == "fire" ? 1.4 : 1.2);
        s.x = t.clientX;
        s.y = t.clientY;
      }
    }
    e.preventDefault();
  },
  { passive: false },
);
const te = (e) => {
  for (const t of e.changedTouches) {
    const s = T[t.identifier];
    if (!s) continue;
    if (s.j) {
      T.j = null;
      tj.x = tj.y = 0;
      $("#jb").style.display = "none";
      $("#jb i").style.transform = "";
    }
    if (s.k) {
      press(s.k, 0);
      if (s.k == "fire") K.fire = 0;
    }
    delete T[t.identifier];
  }
};
addEventListener("touchend", te);
addEventListener("touchcancel", te);
function inp(dt) {
  const I = {
    mx: (kd.KeyD ? 1 : 0) - (kd.KeyA ? 1 : 0) + tj.x,
    mz: (kd.KeyS ? 1 : 0) - (kd.KeyW ? 1 : 0) + tj.y,
    fire: K.fire || TB.fire,
    aim: K.aim || TB.aim,
    jump: kd.Space || TB.jump,
    cr: kd.KeyC || kd.ControlLeft || TB.cr,
    run: kd.ShiftLeft || Math.hypot(tj.x, tj.y) > 0.93,
  };
  const g = [...(navigator.getGamepads?.() || [])].find((x) => x);
  if (g) {
    const f = (v) => (!v || Math.abs(v) < 0.15 ? 0 : v);
    padExtras(g);
    I.mx += f(g.axes[0]);
    I.mz += f(g.axes[1]);
    P.yaw -= f(g.axes[2]) * dt * 3 * SENS();
    pit = cl(pit - f(g.axes[3]) * dt * 2 * SENS(), -1.2, 1.2);
    I.fire |= g.buttons[7]?.value > 0.3;
    I.aim |= g.buttons[6]?.value > 0.3;
    I.jump |= g.buttons[0]?.pressed;
    if (g.buttons[2]?.pressed && !gp.x) reload();
    gp.x = g.buttons[2]?.pressed;
    if (g.buttons[3]?.pressed && !gp.y) sw();
    gp.y = g.buttons[3]?.pressed;
    if (g.buttons[5]?.pressed && !gp.s) S.sh *= -1;
    gp.s = g.buttons[5]?.pressed;
    I.run |= g.buttons[10]?.pressed;
  }
  I.raw = I.aim;
  if (S.af && I.fire) I.aim = 1;
  return I;
}
const gp = {};
