Object.assign(S, {
  map: 0,
  mode: 1,
  operator: 0,
  camera: 0,
  attachment: 0,
  fps: 1,
});
const savedKeys = Object.keys(S),
  storeKey = "blacksector.evolution.1";
let layout = {},
  editing = false,
  page = "home";
try {
  const v = JSON.parse(localStorage.getItem(storeKey) || "{}");
  for (const k of savedKeys)
    if (Number.isFinite(v.settings?.[k])) S[k] = v.settings[k];
  layout = v.layout || {};
} catch {}
function saveSettings() {
  try {
    const data = { ...S };
    if (network.old) [data.map, data.mode] = network.old;
    localStorage.setItem(storeKey, JSON.stringify({ settings: data, layout }));
  } catch {}
}
const names = ["Padrão", "Compensador", "Empunhadura"];
function button(label, action, icon, kind = "navbtn") {
  return (
    '<button class="' +
    kind +
    '" onclick="' +
    action +
    '">' +
    (icons[icon] || "") +
    "<span>" +
    label +
    "</span></button>"
  );
}
function choice(label, key, values, callback = "") {
  return (
    '<label class="field">' +
    label +
    '<select onchange="S.' +
    key +
    "=+this.value;saveSettings();" +
    callback +
    '">' +
    values
      .map(
        (v, i) =>
          '<option value="' +
          i +
          '" ' +
          (S[key] === i ? "selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function slider(label, key, min, max, step) {
  return (
    '<label class="field">' +
    label +
    '<input type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    S[key] +
    '" oninput="S.' +
    key +
    '=+this.value;saveSettings()"></label>'
  );
}
function menu(s = "home") {
  if (s === "ars") s = "arsenal";
  if (s === "set") s = "settings";
  if (s === "play") s = "lobby";
  page = s || "home";
  const root = $("#menu"),
    p = $("#pn");
  root.dataset.page = page;
  root.style.display = "block";
  root.scrollTop = 0;
  root.style.setProperty("--hero", "url(" + IMG.m + ")");
  root.style.setProperty("--ars", "url(" + IMG.a + ")");
  let html =
    '<div class="shell"><header class="mast"><button class="brand" onclick="menu()"><i class="insignia"></i>BLACK SECTOR</button><span class="release"><i></i> EVOLUTION / 1.0</span></header>';
  if (page === "home") {
    html +=
      '<main class="front"><div class="eyebrow">Operações táticas</div><h1 class="title">BLACK<span>SECTOR</span></h1><div class="evo">EVOLUTION</div>' +
      button("Entrar no lobby", "menu('lobby')", "play", "primary") +
      '<div class="navrow">' +
      button("Operadores", "menu('operators')", "users") +
      button("Arsenal", "menu('arsenal')", "crosshair") +
      button("Ajustes", "menu('settings')", "settings-2") +
      "</div></main>";
  } else {
    const preview = page === "lobby" || page === "operators";
    html +=
      '<main class="sheet ' +
      (preview ? "withPreview" : page === "settings" ? "wide" : "") +
      '">' +
      button("Voltar", "menu()", "chevron-left", "back");
    if (page === "lobby") {
      html +=
        "<h1>Lobby de operações</h1>" +
        choice(
          "Arena",
          "map",
          districts.map((d) => d[0]),
          "menu('lobby')",
        ) +
        choice("Modo offline", "mode", modes, "menu('lobby')") +
        choice("Bots", "diff", DF) +
        "<p>" +
        districts[S.map][1] +
        " · " +
        districts[S.map][2] +
        "</p><p>" +
        rules[S.mode] +
        "</p>" +
        button("Iniciar partida", "launchOffline()", "play", "primary") +
        '<div class="navrow">' +
        button("Sala online 4v4", "menu('online')", "radio") +
        button(roster[S.operator][0], "menu('operators')", "users") +
        "</div>";
    } else if (page === "operators") {
      html += "<h1>Operadores</h1>";
      for (let t = 0; t < 2; t++)
        html +=
          '<div class="caption">' +
          (t ? "OPFOR" : "Black Sector") +
          '</div><div class="cards">' +
          roster
            .slice(t * 4, t * 4 + 4)
            .map(
              ([n, r], i) =>
                '<button class="tabbtn ' +
                (S.operator === t * 4 + i ? "active" : "") +
                '" onclick="selectOperator(' +
                (t * 4 + i) +
                ')">' +
                n +
                "<small>" +
                r +
                "</small></button>",
            )
            .join("") +
          "</div>";
      html += button(
        "Voltar ao lobby",
        "menu('lobby')",
        "chevron-right",
        "primary",
      );
    } else if (page === "arsenal") {
      html +=
        "<h1>Arsenal</h1>" +
        choice(
          "Arma primária",
          "pri",
          W.slice(0, 4).map((w) => w.n),
          "menu('arsenal')",
        ) +
        choice("Óptica", "sight", SGN) +
        choice("Acessório offline", "attachment", names) +
        '<div class="stats">' +
        ["Dano", "Precisão", "Cadência", "Controle"]
          .map(
            (n, i) =>
              "<label>" +
              n +
              '<i><b style="width:' +
              W[S.pri].st[i] +
              '%"></b></i></label>',
          )
          .join("") +
        '</div><p>Secundária · P15 Pistola</p><div class="arsArt"></div>' +
        button("Voltar ao lobby", "menu('lobby')", "chevron-right", "primary");
    } else if (page === "settings") {
      html +=
        "<h1>Ajustes</h1>" +
        choice("Qualidade gráfica", "gfx", GF) +
        choice("Câmera padrão", "camera", [
          "Terceira pessoa",
          "Primeira pessoa",
        ]) +
        choice("Visão ao mirar", "adsView", [
          "Primeira pessoa",
          "Sobre o ombro",
        ]) +
        choice("Modo de mira", "adsMode", ["Segurar", "Alternar"]) +
        choice("Efeitos ópticos", "fxo", ["Desligados", "Ligados"]) +
        choice("Mirar ao disparar", "af", ["Não", "Sim"]) +
        slider("Sensibilidade", "sens", 0.3, 2.5, 0.1) +
        slider("Sensibilidade ADS", "adsSens", 0.3, 2, 0.05) +
        slider("Campo de visão", "fov", 60, 100, 1) +
        slider("Volume", "vol", 0, 1, 0.05) +
        choice("Contador de FPS", "fps", ["Oculto", "Visível"]) +
        button("Editar controles de toque", "editHud()", "move") +
        " " +
        button("Controles", "menu('controls')", "sliders-horizontal");
    } else if (page === "online") {
      html +=
        '<h1>Sala online</h1><p>Entre com o mesmo código nos aparelhos. As equipes alternam a cada entrada e comportam quatro jogadores cada.</p><label class="field">Código da sala<input id="roomcode" type="text" maxlength="12" value="SETOR07" autocapitalize="characters"></label><label class="field">Endereço do servidor<input id="endpoint" type="url" placeholder="https://seu-servidor" autocomplete="off"></label><p>Setor 07 · Mata-mata em equipe · 2 a 8 jogadores</p>' +
        button("Conectar à sala", "connectRoom()", "radio", "primary") +
        '<p role="status" id="netmsg"></p>';
    } else if (page === "controls") {
      html +=
        "<h1>Controles</h1>" +
        [
          ["Mover / olhar", "WASD e mouse · analógicos"],
          ["Disparar / mirar", "Mouse esq. e dir. · R2 e L2"],
          ["Saltar / correr", "Espaço e Shift · X e L3"],
          ["Agachar / recarregar", "C e R · círculo e quadrado"],
          ["Trocar arma / ombro", "1 ou 2 e Q · triângulo e R1"],
          ["Granada / câmera", "G e B · L1 e R3"],
          ["Placar / pausa", "Tab e Esc · Share e Options"],
        ]
          .map(
            (r) =>
              '<div class="field"><b>' +
              r[0] +
              "</b><span>" +
              r[1] +
              "</span></div>",
          )
          .join("") +
        "<p>No celular, arraste à esquerda para andar e à direita para olhar. Os botões podem ser reposicionados nos ajustes.</p>";
    }
    html += "</main>";
  }
  html +=
    '<footer class="foot"><span><b>' +
    districts[S.map][3] +
    "</b> " +
    districts[S.map][1] +
    "</span><span>BLACK SECTOR · EVOLUTION</span></footer></div>";
  p.innerHTML = html;
  if (page === "online")
    $("#endpoint").value = /^https?:$/.test(location.protocol) ? location.origin : "https://black-sector-evolution.onrender.com";
  if (page === "operators" || page === "lobby") showPreview();
  else hidePreview();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    gsap.fromTo(
      p.querySelector("main"),
      { opacity: 0.45, y: 6 },
      { opacity: 1, y: 0, duration: 0.27, overwrite: true },
    );
  saveSettings();
  music(true);
}
function selectOperator(i) {
  S.operator = i;
  menu("operators");
}
function launchOffline() {
  leaveNet();
  try {
    startGame();
    track("entry", false, 0.7);
  } catch (e) {
    playing = 0;
    menu("lobby");
    const p = document.createElement("p");
    p.textContent = "Falha ao iniciar o renderizador: " + e.message;
    $(".sheet").append(p);
  }
}
let previewScene,
  previewCam,
  previewR,
  previewFigure,
  previewRAF,
  previewStart = 0;
function showPreview() {
  const host = $("#visual");
  host.style.display = "block";
  if (!previewR) {
    try {
      previewR = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      host.style.display = "none";
      return;
    }
    previewR.setPixelRatio(Math.min(1.35, devicePixelRatio));
    previewScene = new THREE.Scene();
    previewCam = new THREE.PerspectiveCamera(29, 1, 0.1, 20);
    previewCam.position.set(0.34, 1.24, -4.05);
    previewCam.lookAt(0, 0.98, 0);
    previewScene.add(new THREE.HemisphereLight(0xfff2d7, 0x718682, 1.35));
    for (const [x, y, z, col, intensity] of [
      [-3, 4, -4, 0xffe2b6, 1.72],
      [3, 2, 2, 0x91d8df, 2],
    ]) {
      const l = new THREE.DirectionalLight(col, intensity);
      l.position.set(x, y, z);
      previewScene.add(l);
    }
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.75, 0.075, 48),
      new THREE.MeshStandardMaterial({
        color: 0x35433d,
        metalness: 0.55,
        roughness: 0.55,
      }),
    );
    base.position.y = -0.054;
    previewScene.add(base);
  }
  if (previewFigure?.userData.index !== S.operator) {
    if (previewFigure) {
      previewScene.remove(previewFigure);
      disposeActor(previewFigure);
    }
    previewFigure = makeOperator(S.operator);
    previewScene.add(previewFigure);
  }
  host.replaceChildren(previewR.domElement);
  const tag = document.createElement("div");
  tag.className = "callsign";
  tag.innerHTML =
    "<small>" + roster[S.operator][1] + "</small>" + roster[S.operator][0];
  host.append(tag);
  cancelAnimationFrame(previewRAF);
  previewStart = 0;
  const paint = (n) => {
    if (host.style.display === "none") return;
    previewRAF = requestAnimationFrame(paint);
    if (n - previewStart < 40) return;
    previewStart = n;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const pr = previewR.getPixelRatio();
    if (
      Math.abs(previewR.domElement.width - w * pr) > 1 ||
      Math.abs(previewR.domElement.height - h * pr) > 1
    ) {
      previewR.setSize(w, h, false);
      previewCam.aspect = w / h;
      previewCam.updateProjectionMatrix();
    }
    previewFigure.rotation.y = -0.33 + Math.sin(n * 0.00035) * 0.25;
    previewFigure.userData.chest.rotation.x = 0.016 * Math.sin(n * 0.0018);
    previewR.render(previewScene, previewCam);
  };
  previewRAF = requestAnimationFrame(paint);
}
function hidePreview() {
  cancelAnimationFrame(previewRAF);
  $("#visual").style.display = "none";
}
