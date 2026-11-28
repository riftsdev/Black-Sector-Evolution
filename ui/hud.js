function lockMouse() {
  if (!touch && playing && !paused && !over) {
    try {
      cv.requestPointerLock?.()?.catch?.(() => {});
    } catch {}
  }
}
function switchCamera() {
  S.camera = 1 - S.camera;
  saveSettings();
}
function pauseGame() {
  if (!playing || over) return;
  pz(!paused);
  if (paused) {
    gp.resumeHeld = true;
    document.exitPointerLock?.();
    resetControls();
    gp.resumeHeld = true;
  } else lockMouse();
}
function exitMatch() {
  playing = 0;
  paused = 0;
  over = 1;
  matchId++;
  leaveNet();
  document.exitPointerLock?.();
  resetControls();
  clearEffects();
  for (const id of ["hud", "pause", "end", "ads", "jb"])
    $("#" + id).style.display = "none";
  $("#board").hidden = true;
  menu();
}
function showBoard(on) {
  $("#board").hidden = !on;
  if (on) renderBoard();
}
function renderBoard() {
  const us = units.filter((u) => !network.active || u.connected);
  const html =
    "<table><thead><tr><th>OPERADOR</th><th>EQUIPE</th><th>ELIM.</th><th>MORTES</th></tr></thead><tbody>" +
    us
      .sort((a, b) => b.kills - a.kills || a.deaths - b.deaths)
      .map(
        (u) =>
          "<tr><td>" +
          u.n +
          (u === P ? " · VOCÊ" : "") +
          "</td><td>" +
          (S.mode === 2 ? "—" : u.t === P.t ? "ALIADA" : "OPFOR") +
          "</td><td>" +
          u.kills +
          "</td><td>" +
          u.deaths +
          "</td></tr>",
      )
      .join("") +
    "</tbody></table>";
  if ($("#board").innerHTML !== html) $("#board").innerHTML = html;
}
function padExtras(g) {
  const edge = (i, f) => {
    if (g.buttons[i]?.pressed && !gp["ext" + i]) f();
    gp["ext" + i] = g.buttons[i]?.pressed;
  };
  edge(4, throwGrenade);
  edge(11, switchCamera);
  edge(1, () => (TB.cr = !TB.cr));
  edge(8, () => showBoard($("#board").hidden));
  edge(9, pauseGame);
}
addEventListener("keydown", (e) => {
  if (!playing || e.repeat) return;
  if (e.code === "Escape" && !locked) {
    pauseGame();
    return;
  }
  if (paused || over) return;
  if (e.code === "KeyG") throwGrenade();
  if (e.code === "KeyB") switchCamera();
  if (e.code === "Tab") {
    e.preventDefault();
    showBoard(true);
  }
});
addEventListener("keyup", (e) => {
  if (e.code === "Tab" && playing) showBoard(false);
});
function toolsHud() {
  const hud = $("#hud");
  for (const [k, content, style] of [
    ["grenade", 'G <small id="grCount">2</small>', "right:182px;bottom:158px"],
    ["camera", icons.camera, "left:22px;top:135px"],
  ]) {
    const b = document.createElement("div");
    b.className = "tb";
    b.dataset.k = k;
    b.style.cssText = style;
    b.innerHTML = content;
    hud.append(b);
  }
  hud.insertAdjacentHTML(
    "beforeend",
    '<div id="toolsHud"><button class="actionHud" aria-label="Placar" onclick="showBoard(document.querySelector(\'#board\').hidden)">' +
      icons["table-2"] +
      '</button><button class="actionHud" aria-label="Pausa" onclick="pauseGame()">' +
      icons.pause +
      '</button></div><div id="board" hidden></div><div id="hurtBorder"></div><div id="editbar" hidden><span>Arraste os botões</span><button class="smallbtn" onclick="resetLayout()">Restaurar</button><button class="smallbtn" onclick="closeEditor()">Salvar</button></div>',
  );
  document.querySelectorAll(".tb").forEach((el) => {
    el.dataset.original = el.style.cssText;
    el.onpointerdown = (e) => {
      if (!editing) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.dataset.drag = "1";
    };
    el.onpointermove = (e) => {
      if (!editing || el.dataset.drag !== "1") return;
      const x =
          cl(e.clientX, el.offsetWidth / 2, innerWidth - el.offsetWidth / 2) /
          innerWidth,
        y =
          cl(
            e.clientY,
            el.offsetHeight / 2,
            innerHeight - el.offsetHeight / 2,
          ) / innerHeight;
      layout[el.dataset.k] = [x, y];
      positionButton(el, x, y);
    };
    el.onpointerup = el.onpointercancel = () => delete el.dataset.drag;
  });
  $("#eb").onclick = $("#qt").onclick = exitMatch;
  $("#rs").onclick = () => {
    pz(0);
    lockMouse();
  };
}
function positionButton(el, x, y) {
  Object.assign(el.style, {
    right: "auto",
    bottom: "auto",
    left: x * 100 + "%",
    top: y * 100 + "%",
    transform: "translate(-50%,-50%)",
  });
}
function applyLayout() {
  document.querySelectorAll(".tb").forEach((el) => {
    el.style.cssText = el.dataset.original;
    if (layout[el.dataset.k]) positionButton(el, ...layout[el.dataset.k]);
    el.style.display = editing || touch ? "flex" : "none";
  });
  $("#grCount").textContent = grenades;
}
function editHud() {
  editing = true;
  $("#menu").style.display = "none";
  $("#hud").style.display = "block";
  $("#hud").classList.add("editing");
  $("#editbar").hidden = false;
  $("#toolsHud").style.display = "none";
  applyLayout();
}
function resetLayout() {
  layout = {};
  applyLayout();
}
function closeEditor() {
  editing = false;
  $("#editbar").hidden = true;
  $("#hud").classList.remove("editing");
  $("#toolsHud").style.display = "";
  $("#hud").style.display = "none";
  saveSettings();
  menu("settings");
}
toolsHud();
menu();
