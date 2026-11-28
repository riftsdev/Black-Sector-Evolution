function poseOperator(u, dt) {
  const r = u.mesh.userData,
    smooth = 1 - Math.exp(-12 * dt);
  u.stride =
    (u.stride || 0) + ((u.mvg && u.alive ? 1 : 0) - (u.stride || 0)) * smooth;
  u.bend = (u.bend || 0) + ((u.cr ? 0.34 : 0) - (u.bend || 0)) * smooth;
  u.fall = cl((u.fall || 0) + (u.alive ? -5 : 2.5) * dt, 0, 1);
  u.ph += dt * (u.running ? 12 : 8) * u.stride;
  const swing = Math.sin(u.ph) * u.stride,
    air = !u.gr && u.alive ? 0.35 : 0;
  u.mesh.rotation.y = u.yaw;
  r.hip.rotation.x = -1.48 * u.fall;
  r.hip.position.y = 0.92 - u.bend - 0.72 * u.fall + 0.025 * Math.abs(swing);
  r.chest.rotation.x = -0.18 * u.bend + 0.02 * Math.sin(GT * 2.2);
  r.chest.rotation.y = 0.07 * swing;
  r.head.rotation.y = -r.chest.rotation.y;
  r.lg.forEach((b, i) => {
    const v = swing * (i ? -1 : 1);
    b.rotation.x = v * (u.running ? 0.86 : 0.56) - u.bend * 1.85 - air;
    r.knees[i].rotation.x = Math.max(0, -v) * 0.63 + u.bend * 3.9 + air * 1.55;
  });
  const reloadPhase =
    u.isP && rl ? 1 - cl((rl - GT) / W[inv[cur].w].rel, 0, 1) : 0;
  r.elbows[0].rotation.x = Math.sin(Math.PI * reloadPhase) * 0.7;
  r.grip.rotation.z = Math.sin(Math.PI * reloadPhase) * 0.72;
  r.grip.rotation.x +=
    (-0.2 * (u.fl ? 1 : 0) + 0.03 * swing - r.grip.rotation.x) * smooth;
}
