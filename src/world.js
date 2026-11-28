function mk() {
  if (R) return;
  R = new THREE.WebGLRenderer({
    canvas: cv,
    antialias: false,
    powerPreference: "high-performance",
  });
  sc = new THREE.Scene();
  sc.background = new THREE.Color(0x9aa7b0);
  sc.fog = new THREE.Fog(0x9aa7b0, 25, 100);
  cam = new THREE.PerspectiveCamera(75, 1, 0.1, 200);
  cam.rotation.order = "YXZ";
  sc.add(new THREE.HemisphereLight(0xdfe8f0, 0x4a4238, 0.95));
  sun = new THREE.DirectionalLight(0xffe2b0, 0.9);
  sun.position.set(40, 70, 25);
  sun.shadow.mapSize.set(1024, 1024);
  const c = sun.shadow.camera;
  c.left = c.bottom = -70;
  c.right = c.top = 70;
  c.far = 200;
  sc.add(sun);
  loadMap();
  const N0 = ["VOCÊ", "SPARROW", "GHOST", "EAGLE"],
    N1 = ["VIPER", "SHADOW", "REVENANT", "RAVEN"];
  for (let i = 0; i < 8; i++) {
    const t = i > 3 ? 1 : 0,
      m = makeOperator(i);
    sc.add(m);
    const u = {
      t,
      n: (t ? N1 : N0)[i % 4],
      mesh: m,
      p: V(0, 0, 0),
      yaw: 0,
      vy: 0,
      hp: 100,
      ar: 75,
      alive: 1,
      isP: i == 0,
      ph: 0,
      spd: 0,
    };
    m.parts.forEach((p) => (p.userData.u = u));
    units.push(u);
  }
  P = units[0];
  P.mesh.userData.mf.material.color.set(0xffd080);
  for (let i = 0; i < 14; i++) {
    const l = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([V(), V()]),
      new THREE.LineBasicMaterial({
        color: 0xffc060,
        transparent: true,
        opacity: 0.8,
      }),
    );
    l.visible = false;
    l.frustumCulled = false;
    l.life = 0;
    sc.add(l);
    TR.push(l);
  }
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.07, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xffc060 }),
    );
    m.visible = false;
    m.life = 0;
    m.v = V();
    sc.add(m);
    SP.push(m);
  }
  addEventListener("resize", rsz);
  rsz();
  requestAnimationFrame(loop);
}
function rsz() {
  if (!R) return;
  R.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  if (vcam) {
    vcam.aspect = cam.aspect;
    vcam.updateProjectionMatrix();
    rtSize();
  }
}
const TR = [],
  SP = [];
let ti = 0,
  si = 0;
function tracer(a, b) {
  const l = TR[ti++ % TR.length],
    p = l.geometry.attributes.position;
  p.setXYZ(0, a.x, a.y, a.z);
  p.setXYZ(1, b.x, b.y, b.z);
  p.needsUpdate = true;
  l.visible = true;
  l.life = 0.06;
}
function sparks(p, n) {
  for (let i = 0; i < n; i++) {
    const m = SP[si++ % SP.length];
    m.position.copy(p);
    m.v.set((rnd() - 0.5) * 4, rnd() * 3, (rnd() - 0.5) * 4);
    m.life = 0.3;
    m.visible = true;
  }
}
// ---------- áudio
let AC, NB;
function sfx(k, pos) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const c = AC,
      t = c.currentTime;
    let v = S.vol,
      pan = 0;
    if (pos) {
      const dx = pos.x - cam.position.x,
        dz = pos.z - cam.position.z,
        d = Math.hypot(dx, dz) + 0.1;
      v *= Math.min(1, 7 / d);
      pan = cl((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d, -1, 1);
    }
    const g = c.createGain();
    let o = g;
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      o = p;
    }
    o.connect(c.destination);
    const n = k == "shot" ? 0.16 : k == "sn" ? 0.4 : 0.08;
    if (k == "shot" || k == "sn" || k == "hit") {
      if (!NB) {
        NB = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
        const d = NB.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
      }
      const s = c.createBufferSource();
      s.buffer = NB;
      const f = c.createBiquadFilter();
      f.frequency.setValueAtTime(k == "hit" ? 3000 : 2200, t);
      f.frequency.exponentialRampToValueAtTime(150, t + n);
      s.connect(f);
      f.connect(g);
      s.start(t, 0, n);
    } else {
      const q = c.createOscillator();
      q.frequency.value = k == "kill" ? 900 : k == "rel" ? 260 : 500;
      q.type = "square";
      q.connect(g);
      q.start(t);
      q.stop(t + n);
    }
    g.gain.setValueAtTime(v * (k == "sn" ? 1 : 0.5), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + n);
  } catch (e) {}
}
