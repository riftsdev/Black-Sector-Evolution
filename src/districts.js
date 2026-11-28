const districts = [
  [
    "Setor 07",
    "Complexo industrial",
    "Pátios de carga, galpões e passarelas.",
    "S07",
  ],
  [
    "Vila Cinza",
    "Cidade em conflito",
    "Mercado central, oficinas e becos entre quarteirões.",
    "VC",
  ],
  [
    "Posto Ícaro",
    "Base militar",
    "Alojamentos, pista de serviço e hangares.",
    "PI",
  ],
  [
    "Mata Fria",
    "Floresta militar",
    "Postos florestais, pinheiros e uma estação de rádio.",
    "MF",
  ],
];
let mapNodes = [],
  currentMap = -1,
  treeLods = [],
  objectiveMeshes = [];
function loadMap() {
  const before = new Set(sc.children);
  treeLods = [];
  objectiveMeshes = [];
  mkMap();
  mapNodes = sc.children.filter((o) => !before.has(o));
  currentMap = S.map;
}
function ensureMap() {
  if (currentMap === S.map) return;
  const keep = new Set(Object.values(MT)),
    geos = new Set(),
    mats = new Set();
  for (const node of mapNodes) {
    sc.remove(node);
    node.traverse((o) => {
      if (o.geometry) geos.add(o.geometry);
      if (o.material && !keep.has(o.material)) mats.add(o.material);
    });
  }
  for (const g of geos) g.dispose();
  for (const m of mats) {
    if (m.map) m.map.dispose();
    m.dispose();
  }
  bx.length = obs.length = VEG.length = RD.length = 0;
  for (const k in GM) delete GM[k];
  for (const k in IL) IL[k].length = 0;
  loadMap();
}
function buildDistrict(id) {
  const box = (k, x, z, w, d, h, c, y = 0, collision = 1) =>
    addBox(k, x, z, w, d, h, y, c, collision);
  function stairs(x, z, direction, height) {
    for (let i = 0; i < 12; i++) {
      box(
        "c",
        x + direction * (i + 0.5) * 0.65,
        z,
        0.65,
        2.2,
        (height * (i + 1)) / 12,
        0xbcb8ae,
      );
      bx[bx.length - 1].st = true;
    }
  }
  stairs(-12.8, 1, 1, 4.2);
  stairs(12.8, -1, -1, 4.2);
  function hut(x, z, w, d, h, wall, roof, label, color) {
    const half = w / 2,
      side = (w - 3.2) / 2;
    for (const sz of [-1, 1]) {
      for (const sx of [-1, 1])
        box(
          wall,
          x + sx * (half - side / 2),
          z + (sz * d) / 2,
          side,
          0.38,
          h,
          color,
        );
      box(wall, x, z + (sz * d) / 2, 3.2, 0.38, h - 2.65, color, 2.65);
    }
    for (const sx of [-1, 1]) {
      box(wall, x + sx * half, z, 0.38, d, 1.05, color);
      box(wall, x + sx * half, z, 0.38, d, h - 2.25, color, 2.25);
      for (const sz of [-1, 1])
        box(
          wall,
          x + sx * half,
          z + sz * d * 0.38,
          0.38,
          d * 0.24,
          1.2,
          color,
          1.05,
        );
    }
    box(roof, x, z, w + 0.8, d + 0.8, 0.27, 0x7f8684, h);
    box("s", x + half - 1, z + 1, 1.2, 2.2, 1.0, 0x72776c);
    sign(
      label,
      x,
      h - 0.43,
      z + d / 2 + 0.205,
      0,
      Math.min(6, w * 0.62),
      0.72,
      "#e9dcad",
      "#243338",
    );
  }
  function treeGrove(cx, cz, seed) {
    const trunks = [],
      crowns = [],
      far = [];
    for (let i = 0; i < 17; i++) {
      const x = cx + Math.sin((i + seed) * 4.71) * 7 + (i % 2) * 2,
        z = cz + Math.cos((i + seed) * 2.33) * 8;
      const h = 4 + ((i * 17) % 11) * 0.45;
      trunks.push([x, h * 0.26, z, 0.42, h * 0.52, 0.42, 0]);
      crowns.push(
        [x, h * 0.58, z, 2.7, h * 0.71, 2.7, 0],
        [x, h * 0.82, z, 1.9, h * 0.55, 1.9, 0],
      );
      far.push([x, h * 0.55, z, 2.6, h, 2.6, 0]);
      box(null, x, z, 0.56, 0.56, h * 0.45, 0);
    }
    const bark = inst(
      new THREE.CylinderGeometry(0.45, 0.58, 1, 6),
      new THREE.MeshLambertMaterial({ color: 0x685648 }),
      trunks,
      false,
    );
    const leaf = new THREE.MeshLambertMaterial({
      color: 0x365746,
      flatShading: true,
    });
    const hi = inst(new THREE.ConeGeometry(0.72, 1, 7), leaf, crowns, true),
      lo = inst(new THREE.ConeGeometry(0.73, 1, 4), leaf, far, false);
    treeLods.push({ cx, cz, hi, lo, bark });
    lo.visible = false;
  }
  for (const side of [-1, 1]) {
    if (id === 1) {
      for (const [x, z, w, d, h, n] of [
        [-35, 30, 14, 13, 6, "MERCADO"],
        [31, 35, 16, 10, 8, "OFICINA"],
        [-40, 2, 12, 11, 7, "PENSÃO"],
        [24, 10, 10, 13, 4, "CAFÉ"],
      ]) {
        hut(x * side, z * side, w, d, h, "b", "c", n, 0xe6c5a0);
        for (let j = -1; j <= 1; j++)
          box(
            "s",
            x * side + j * 3,
            z * side + d / 2 + 0.25,
            1.6,
            0.27,
            1.25,
            0x48606a,
            h - 1.7,
            0,
          );
      }
      for (let j = 0; j < 5; j++)
        box(
          "c",
          side * (-8 - j * 4),
          side * (19 + (j % 2) * 3),
          2.8,
          0.8,
          1.15,
          0xc2b6a1,
        );
      stairs(side * 16, side * 34, side, 3);
      box("c", side * 26, side * 34, 4.5, 3, 3, 0xaeb5ae);
    } else if (id === 2) {
      hut(side * -34, side * 26, 19, 19, 5.2, "m", "s", "HANGAR 04", 0xa7afa3);
      hut(side * 24, side * 39, 13, 10, 3.6, "c", "m", "COMANDO", 0xbec3a4);
      hut(side * 40, side * 5, 11, 15, 3.7, "m", "s", "DEPÓSITO", 0xa6bca7);
      for (let i = 0; i < 5; i++) {
        box(
          "m",
          side * (12 + i * 5),
          side * 20,
          3.5,
          2.5,
          i % 2 ? 2.7 : 1.4,
          0x848f74,
        );
        box(
          "h",
          side * 5,
          side * (8 + i * 8),
          0.28,
          3,
          0.025,
          0xffffff,
          0.08,
          0,
        );
      }
      stairs(side * -18, side * 6, side, 3);
      box("m", side * -8, side * 6, 4.5, 4, 3, 0x7d8580);
    } else {
      hut(
        side * -26,
        side * 30,
        11,
        10,
        3.8,
        "w",
        "m",
        "POSTO FLORESTAL",
        0xb8ac91,
      );
      hut(side * 35, side * 12, 11, 15, 4.3, "m", "w", "RÁDIO", 0x99ab99);
      treeGrove(side * 43, side * 36, 2);
      treeGrove(side * 20, side * 13, 8);
      treeGrove(side * -48, side * 7, 12);
      for (let i = 0; i < 6; i++)
        box(
          "w",
          side * (5 + i * 3.5),
          side * (29 + (i % 2) * 4),
          3.1,
          1,
          1.1,
          0x928775,
        );
      stairs(side * -15, side * 15, side, 2.4);
      box("w", side * -5, side * 15, 4.5, 4, 2.4, 0xa5997e);
    }
  }
}
function clearViewModel() {
  while (wg.children.length) {
    const child = wg.children[0];
    wg.remove(child);
    child.traverse((o) => {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      for (const m of [].concat(o.material || []))
        if (!m.userData.shared) m.dispose();
    });
  }
}
