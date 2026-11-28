// A single skinned draw call per operator. Bind positions also drive the raycast volumes.
const roster = [
  ["Lince", "Reconhecimento", 0x657450, 0x363f37, 0xb88b69, "visor"],
  ["Faísca", "Comunicações", 0x777152, 0x374044, 0x79533e, "radio"],
  ["Bruma", "Patrulha", 0x53686a, 0x4e5758, 0xab7756, "hood"],
  ["Atlas", "Proteção", 0x787c68, 0x47483e, 0x684c3c, "shield"],
  ["Víbora", "Interdição", 0x62666f, 0x303236, 0xaf8064, "mask"],
  ["Sombra", "Infiltração", 0x404951, 0x35363d, 0x8c654f, "hood"],
  ["Corvo", "Observação", 0x77625b, 0x36383b, 0x6e4d3d, "radio"],
  ["Cinza", "Vanguarda", 0x747b80, 0x3b434c, 0xc09b80, "shield"],
];
const outfitAtlas = new THREE.TextureLoader().load(
  "@asset:assets/textures/field-weave.png@",
);
const rigMaterial = new THREE.MeshStandardMaterial({
  vertexColors: true,
  map: outfitAtlas,
  skinning: true,
  roughness: 0.84,
  metalness: 0.13,
});
function makeOperator(index) {
  const [name, role, fabric, armor, skin, kit] = roster[index],
    accent = index < 4 ? 0x68d1bd : 0xe58c64;
  const group = new THREE.Group(),
    bones = [],
    offsets = [],
    parts = [],
    attrs = {
      position: [],
      normal: [],
      uv: [],
      color: [],
      skinIndex: [],
      skinWeight: [],
    },
    indices = [];
  group.name = name;
  function joint(label, parent, x, y, z) {
    const b = new THREE.Bone();
    b.name = label;
    b.position.set(x, y, z);
    (parent || group).add(b);
    bones.push(b);
    offsets.push(
      parent
        ? offsets[bones.indexOf(parent)].clone().add(b.position)
        : b.position.clone(),
    );
    return b;
  }
  const hip = joint("Hips", null, 0, 0.92, 0),
    chest = joint("Spine", hip, 0, 0.41, 0),
    head = joint("Head", chest, 0, 0.31, 0);
  const handrig = joint("Grip", chest, 0, -0.02, -0.05);
  function shape(b, kind, pos, size, color, cloth = false, rot = [0, 0, 0]) {
    const geom =
      kind === "round"
        ? new THREE.SphereGeometry(0.5, 10, 7)
        : kind === "cone"
          ? new THREE.CylinderGeometry(0.43, 0.5, 1, 8)
          : kind === "tube"
            ? new THREE.CylinderGeometry(0.5, 0.5, 1, 10)
            : new THREE.BoxGeometry(1, 1, 1);
    geom.scale(...size);
    geom.rotateX(rot[0]);
    geom.rotateY(rot[1]);
    geom.rotateZ(rot[2]);
    const j = bones.indexOf(b),
      q = offsets[j],
      start = attrs.position.length / 3,
      col = new THREE.Color(color);
    geom.translate(q.x + pos[0], q.y + pos[1], q.z + pos[2]);
    const a = geom.attributes;
    for (let k = 0; k < a.position.count; k++) {
      attrs.position.push(
        a.position.getX(k),
        a.position.getY(k),
        a.position.getZ(k),
      );
      attrs.normal.push(a.normal.getX(k), a.normal.getY(k), a.normal.getZ(k));
      attrs.uv.push(
        cloth ? 0.008 + a.uv.getX(k) * 0.48 : 0.75,
        cloth ? 0.01 + a.uv.getY(k) * 0.98 : 0.5,
      );
      attrs.color.push(col.r, col.g, col.b);
      attrs.skinIndex.push(j, 0, 0, 0);
      attrs.skinWeight.push(1, 0, 0, 0);
    }
    for (const v of geom.index.array) indices.push(start + v);
    geom.dispose();
  }
  function hit(b, w, h, d, y, isHead = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMaterial);
    m.position.y = y;
    m.visible = false;
    m.userData.head = isHead;
    b.add(m);
    parts.push(m);
  }
  const boot = 0x282b29,
    black = 0x24292b,
    gloves = 0x49473b;
  shape(hip, "round", [0, 0.01, 0], [0.49, 0.35, 0.32], fabric, true);
  shape(chest, "round", [0, -0.09, 0.015], [0.56, 0.66, 0.345], fabric, true);
  shape(chest, "cone", [0, -0.105, -0.005], [0.54, 0.405, 0.405], armor);
  shape(chest, "box", [0, -0.08, -0.198], [0.34, 0.21, 0.038], armor);
  shape(chest, "box", [0.05, 0.014, -0.223], [0.13, 0.024, 0.012], accent);
  for (const x of [-0.14, 0, 0.14])
    shape(chest, "box", [x, -0.204, -0.208], [0.105, 0.145, 0.073], armor);
  shape(chest, "round", [0, -0.08, 0.203], [0.39, 0.39, 0.18], armor);
  shape(head, "round", [0, 0.015, 0], [0.28, 0.365, 0.266], skin);
  shape(
    head,
    "round",
    [0, 0.119, 0.013],
    [kit === "hood" ? 0.376 : 0.337, 0.235, 0.32],
    kit === "hood" ? fabric : armor,
    true,
  );
  shape(head, "box", [0, 0.048, -0.132], [0.245, 0.064, 0.033], black);
  shape(head, "box", [0, 0.06, -0.151], [0.14, 0.013, 0.008], 0x7faaa7);
  if (["mask", "hood", "shield"].includes(kit))
    shape(head, "round", [0, -0.06, -0.091], [0.265, 0.145, 0.155], armor);
  if (kit === "radio") {
    shape(chest, "tube", [-0.2, 0.19, 0.16], [0.014, 0.33, 0.014], black);
    shape(head, "round", [0.145, 0.018, 0], [0.083, 0.132, 0.11], black);
  }
  if (kit === "shield")
    shape(chest, "cone", [0, 0.139, 0], [0.35, 0.13, 0.3], armor);
  // Helmet rail, earpieces, face planes and harness details share the skinned atlas.
  for (const side of [-1, 1]) {
    shape(
      head,
      "round",
      [side * 0.139, 0.008, 0.016],
      [0.053, 0.097, 0.07],
      skin,
    );
    shape(head, "round", [side * 0.15, 0.065, 0.02], [0.06, 0.12, 0.12], armor);
    shape(head, "box", [side * 0.128, 0.08, -0.05], [0.045, 0.031, 0.14], boot);
    shape(
      chest,
      "box",
      [side * 0.174, 0.033, -0.144],
      [0.057, 0.185, 0.077],
      armor,
      false,
      [0.14, 0, side * 0.13],
    );
    shape(
      chest,
      "box",
      [side * 0.174, 0.01, -0.19],
      [0.061, 0.031, 0.015],
      0x93917b,
    );
    shape(
      chest,
      "box",
      [side * 0.104, -0.086, 0.257],
      [0.16, 0.28, 0.094],
      fabric,
      true,
    );
  }
  shape(head, "round", [0, 0.112, -0.09], [0.35, 0.066, 0.245], armor);
  shape(head, "round", [0, 0.002, -0.132], [0.055, 0.096, 0.078], skin);
  if (!["mask", "hood", "shield"].includes(kit)) {
    shape(head, "round", [0, -0.078, -0.081], [0.19, 0.079, 0.11], skin);
    shape(head, "box", [0, -0.052, -0.14], [0.079, 0.009, 0.011], 0x78503e);
  } else shape(head, "box", [0, -0.064, -0.163], [0.104, 0.04, 0.021], black);
  shape(hip, "cone", [0, 0.119, 0.003], [0.48, 0.072, 0.359], black);
  shape(hip, "box", [0, 0.12, -0.17], [0.063, 0.041, 0.021], 0x99978a);
  for (let i = 0; i < 3; i++)
    shape(
      chest,
      "box",
      [0, -0.09 + i * 0.031, -0.226],
      [0.25, 0.012, 0.013],
      0x5d6456,
    );
  const legs = [],
    knees = [],
    elbows = [];

  for (const side of [-1, 1]) {
    const leg = joint("Thigh" + side, hip, side * 0.128, -0.035, 0),
      knee = joint("Shin" + side, leg, 0, -0.425, 0);
    legs.push(leg);
    knees.push(knee);
    shape(leg, "cone", [0, -0.21, 0], [0.217, 0.43, 0.24], fabric, true);
    shape(knee, "cone", [0, -0.19, 0], [0.168, 0.38, 0.189], fabric, true);
    shape(knee, "round", [0, 0.002, -0.069], [0.175, 0.173, 0.13], armor);
    shape(knee, "round", [0, -0.365, -0.04], [0.196, 0.166, 0.32], boot);
    hit(leg, 0.21, 0.43, 0.23, -0.21);
    hit(knee, 0.18, 0.38, 0.18, -0.19);
    const sx = side * 0.285,
      ex = side * (side > 0 ? 0.32 : 0.29),
      handX = side > 0 ? 0.095 : 0.085,
      handZ = side > 0 ? -0.285 : -0.51;
    function segment(anchor, a, b, width, color, cloth) {
      const start = V(...a),
        v = V(...b).sub(start),
        center = start.addScaledVector(v, 0.5),
        e = new THREE.Euler().setFromQuaternion(
          new THREE.Quaternion().setFromUnitVectors(
            V(0, 1, 0),
            v.clone().normalize(),
          ),
        );
      // Apply the composed quaternion to the primitive before translating.
      const r = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromEuler(e),
        "ZYX",
      );
      shape(
        anchor,
        "round",
        center.toArray(),
        [width, v.length() + 0.07, width],
        color,
        cloth,
        [r.x, r.y, r.z],
      );
    }
    const arm = joint("UpperArm" + side, handrig, sx, 0.072, 0.05);
    const elbow = joint("Forearm" + side, arm, ex - sx, -0.257, -0.135);
    const wrist = joint("Hand" + side, elbow, handX - ex, 0.14, handZ + 0.085);
    elbows.push(elbow);
    segment(arm, [0, 0, 0], [ex - sx, -0.257, -0.135], 0.18, fabric, true);
    segment(
      elbow,
      [0, 0, 0],
      [handX - ex, 0.14, handZ + 0.085],
      0.131,
      fabric,
      true,
    );
    shape(wrist, "round", [0, 0, 0], [0.105, 0.118, 0.14], gloves);
    shape(handrig, "round", [sx, 0.047, 0.045], [0.19, 0.153, 0.19], armor);
  }
  shape(handrig, "box", [0.095, -0.01, -0.3], [0.077, 0.093, 0.47], black);
  shape(handrig, "box", [0.095, -0.065, -0.36], [0.065, 0.132, 0.079], armor);
  shape(handrig, "box", [0.095, -0.004, -0.48], [0.09, 0.084, 0.235], 0x394047);
  shape(
    handrig,
    "tube",
    [0.095, 0.005, -0.657],
    [0.036, 0.19, 0.036],
    black,
    false,
    [Math.PI / 2, 0, 0],
  );
  hit(hip, 0.44, 0.33, 0.31, 0.03);
  hit(chest, 0.55, 0.47, 0.355, -0.08);
  hit(head, 0.3, 0.33, 0.29, 0.035, true);
  const G = new THREE.BufferGeometry();
  for (const [n, v] of Object.entries(attrs)) {
    const size = n === "uv" ? 2 : n.startsWith("skin") ? 4 : 3;
    G.setAttribute(
      n,
      n === "skinIndex"
        ? new THREE.Uint16BufferAttribute(v, size)
        : new THREE.Float32BufferAttribute(v, size),
    );
  }
  G.setIndex(indices);
  G.computeBoundingSphere();
  const mesh = new THREE.SkinnedMesh(G, rigMaterial);
  group.add(mesh);
  group.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  const mf = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085),
    new THREE.MeshBasicMaterial({ color: 0xffcf87 }),
  );
  mf.position.set(0.095, 0, -0.8);
  mf.scale.z = 2;
  mf.visible = false;
  handrig.add(mf);
  group.parts = parts;
  group.userData = {
    index,
    hip,
    chest,
    head,
    lg: legs,
    knees,
    elbows,
    grip: handrig,
    mf,
    mesh,
  };
  return group;
}
const hitMaterial = new THREE.MeshBasicMaterial({ visible: false });
