function clearEffects() {
  for (const e of [...ordnance, ...smoke]) {
    sc?.remove(e.mesh);
    e.mesh.geometry.dispose();
    e.mesh.material.dispose();
  }
  ordnance = [];
  smoke = [];
}
function throwGrenade() {
  if (!playing || paused || over || !P.alive || grenades <= 0) return;
  if (network.active) {
    if (network.players > 1) {
      sendNet({
        type: "grenade",
        d: [
          -Math.sin(P.yaw) * Math.cos(pit),
          Math.sin(pit),
          -Math.cos(P.yaw) * Math.cos(pit),
        ],
      });
      grenades--;
      $("#grCount").textContent = grenades;
    }
    return;
  }
  grenades--;
  const m = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.13, 1),
    new THREE.MeshStandardMaterial({ color: 0x64866d, roughness: 0.78 }),
  );
  m.position.copy(P.p);
  m.position.y += P.cr ? 1.05 : 1.4;
  const d = V(
    -Math.sin(P.yaw) * Math.cos(pit),
    Math.sin(pit),
    -Math.cos(P.yaw) * Math.cos(pit),
  );
  sc.add(m);
  ordnance.push({
    mesh: m,
    v: d.multiplyScalar(15).add(V(0, 4, 0)),
    time: 1.8,
  });
  $("#grCount").textContent = grenades;
}
function blast(p) {
  sparks(p, 20);
  soundPulse(p, 1450, 0.66, 1, true, 74);
  soundPulse(p, 128, 0.52, 0.82, false, 32);
  for (const u of units) {
    if (network.active || !u.alive || !enemies(P, u)) continue;
    const v = u.p
        .clone()
        .add(V(0, 0.87, 0))
        .sub(p),
      d = v.length();
    if (d < 8.5 && rayBox(p, v.normalize(), d) >= d - 0.12)
      hurt(u, Math.round(165 * (1 - d / 9)), P, false);
  }
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.3 + rnd() * 0.25, 0),
      new THREE.MeshBasicMaterial({
        color: i < 3 ? 0xffb858 : 0x626664,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    );
    m.position.copy(p);
    sc.add(m);
    smoke.push({
      mesh: m,
      v: V((rnd() - 0.5) * 3, 1 + rnd() * 2.3, (rnd() - 0.5) * 3),
      t: 0,
      life: i < 3 ? 0.28 : 1.1 + rnd() * 0.5,
    });
  }
}
function updateEffects(dt) {
  for (let i = ordnance.length - 1; i >= 0; i--) {
    const b = ordnance[i],
      p = b.mesh.position;
    if (b.remote) {
      p.lerp(b.target, 1 - Math.exp(-20 * dt));
      continue;
    }
    b.v.y -= 12 * dt;
    const d = b.v.clone().multiplyScalar(dt),
      len = d.length();
    if (len && rayBox(p, d.clone().normalize(), len) < len)
      b.v.multiplyScalar(-0.33);
    else p.add(d);
    if (p.y < 0.14) {
      p.y = 0.14;
      b.v.y = Math.abs(b.v.y) * 0.32;
      b.v.x *= 0.8;
      b.v.z *= 0.8;
    }
    if ((b.time -= dt) <= 0) {
      blast(p.clone());
      sc.remove(b.mesh);
      b.mesh.geometry.dispose();
      b.mesh.material.dispose();
      ordnance.splice(i, 1);
    }
  }
  for (let i = smoke.length - 1; i >= 0; i--) {
    const b = smoke[i];
    b.t += dt;
    b.mesh.position.addScaledVector(b.v, dt);
    b.mesh.scale.setScalar(1 + b.t * 3);
    b.mesh.material.opacity = 0.65 * Math.max(0, 1 - b.t / b.life);
    if (b.t >= b.life) {
      sc.remove(b.mesh);
      b.mesh.geometry.dispose();
      b.mesh.material.dispose();
      smoke.splice(i, 1);
    }
  }
}

function syncProjectiles(states) {
  const ids = new Set(states.map((v) => v[0]));
  for (let i = ordnance.length - 1; i >= 0; i--) {
    const b = ordnance[i];
    if (!b.remote || ids.has(b.remote)) continue;
    sc.remove(b.mesh);
    b.mesh.geometry.dispose();
    b.mesh.material.dispose();
    ordnance.splice(i, 1);
  }
  for (const [id, x, y, z] of states) {
    let b = ordnance.find((o) => o.remote === id);
    if (!b) {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.14, 1),
        new THREE.MeshStandardMaterial({ color: 0x718a65 }),
      );
      mesh.position.set(x, y, z);
      sc.add(mesh);
      b = { remote: id, mesh, target: V(x, y, z) };
      ordnance.push(b);
    }
    b.target.set(x, y, z);
  }
}
