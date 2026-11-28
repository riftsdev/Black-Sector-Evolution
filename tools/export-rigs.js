// Run in the game page with the Three r128 GLTFExporter loaded. Returns an editable GLB.
async function exportOperator(id) {
  const g = makeOperator(id),
    r = g.userData;
  g.parts.forEach((p) => p.parent.remove(p));
  r.mf.parent.remove(r.mf);
  g.userData = {};
  const idle = [0, 0.5, 1],
    q = (b, axes) =>
      new THREE.QuaternionKeyframeTrack(
        b.name + ".quaternion",
        idle,
        axes.flatMap(([x, y, z]) =>
          new THREE.Quaternion()
            .setFromEuler(new THREE.Euler(x, y, z))
            .toArray(),
        ),
      );
  const pitch = (b, values) =>
    q(
      b,
      values.map((v) => [v, 0, 0]),
    );
  const clips = ["Caminhada", "Corrida"].map((name, i) => {
    const angle = i ? 0.85 : 0.52;
    return new THREE.AnimationClip(name, 1, [
      pitch(r.lg[0], [-angle, angle, -angle]),
      pitch(r.lg[1], [angle, -angle, angle]),
      pitch(r.knees[0], [0.7, 0, 0.7]),
      pitch(r.knees[1], [0, 0.7, 0]),
    ]);
  });
  clips.push(
    new THREE.AnimationClip("Salto", 1, [
      pitch(r.lg[0], [0, -0.54, 0]),
      pitch(r.lg[1], [0, -0.28, 0]),
      pitch(r.knees[0], [0, 1.1, 0]),
    ]),
    new THREE.AnimationClip("Agachar", 1, [
      new THREE.VectorKeyframeTrack(
        "Hips.position",
        idle,
        [0, 0.92, 0, 0, 0.58, 0, 0, 0.58, 0],
      ),
      ...r.lg.map((b) => pitch(b, [0, -0.62, -0.62])),
      ...r.knees.map((b) => pitch(b, [0, 1.3, 1.3])),
    ]),
    new THREE.AnimationClip("Disparo", 1, [pitch(r.grip, [0, -0.2, 0])]),
    new THREE.AnimationClip("Recarga", 1, [
      q(r.grip, [
        [0, 0, 0],
        [0, 0, 0.72],
        [0, 0, 0],
      ]),
      pitch(r.elbows[0], [0, 0.7, 0]),
    ]),
    new THREE.AnimationClip("Eliminacao", 1, [
      pitch(r.hip, [0, -0.9, -1.48]),
      new THREE.VectorKeyframeTrack(
        "Hips.position",
        idle,
        [0, 0.92, 0, 0, 0.55, 0, 0, 0.2, 0],
      ),
    ]),
  );
  const result = await new Promise((resolve) =>
    new THREE.GLTFExporter().parse(g, resolve, {
      binary: true,
      animations: clips,
      onlyVisible: true,
    }),
  );
  return await new Promise((resolve) => {
    const f = new FileReader();
    f.onload = () => resolve(f.result.split(",")[1]);
    f.readAsDataURL(new Blob([result]));
  });
}
