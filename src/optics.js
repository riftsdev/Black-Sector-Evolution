// ===== SISTEMA ADS (mira em 1ª pessoa, óticas, viewmodel, efeitos) =====
const DG = Math.PI / 180,
  ez = (x) => x * x * (3 - 2 * x),
  SGN = [
    "MIRA DE FERRO",
    "RED DOT",
    "HOLOGRÁFICA",
    "MIRA 2X",
    "MIRA 4X",
    "MIRA 8X",
  ],
  SZ = [1.25, 1.3, 1.3, 2, 4, 8],
  HA = [0.04, 0.035, 0.042, 0.045, 0.05, 0.055],
  ZS = [-0.17, -0.24, -0.23, -0.16, -0.195, -0.235];
Object.assign(S, { sight: 0, adsMode: 0, adsView: 0, adsSens: 1, fxo: 0 });
const GLB = {
    smg: "@b64:assets/models/smg.glb@",
    rifle: "@b64:assets/models/rifle.glb@",
    holo: "@b64:assets/models/holo.glb@",
  },
  RAIL = { smg: [-0.05, 0.381, 0.56], rifle: [-0.03, 0.274, 0.8] };
let ap = 0,
  adsTog = 0,
  adsPrev = 0,
  vm,
  vcam,
  vmRoot,
  wg,
  vmKick = 0,
  vmAm = 0,
  vmKey = "",
  vmSig = "",
  swx = 0,
  swy = 0,
  pyw = 0,
  ppt = 0,
  RT,
  PS,
  PC,
  PU,
  GLBM = {},
  ovS = -1,
  ads0 = 0,
  xhS = 1,
  lastRT = 0;
const zEff = () => {
    const z = SZ[effS()];
    return fpv() ? z : z > 1.5 ? 1 + (z - 1) * 0.35 : 1.2;
  },
  effS = () => {
    const w = W[inv[cur].w];
    return cur == 1 ? 0 : S.sight == 0 && w.dmg > 50 ? 4 : S.sight;
  },
  fpv = () => (S.camera || S.adsView == 0) && P && P.alive,
  SENS = () => S.sens * (1 + (S.adsSens / zEff() - 1) * ez(ap));
const VS =
  "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const lens = (m) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uM: { value: m }, uA: { value: 1 } },
    vertexShader: VS,
    fragmentShader: `varying vec2 vUv;uniform float uT,uM,uA;void main(){vec2 p=(vUv-.5)*vec2(uA,1.);float d=length(p),a=0.;
 if(uM<.5){a=smoothstep(.07,.045,d)+.35*smoothstep(.2,.0,d);}else{a=smoothstep(.022,.0,abs(d-.4))*.95+smoothstep(.03,.018,d)+.9*smoothstep(.02,.0,abs(p.x))*step(.4,abs(p.y))*step(abs(p.y),.5)+.9*smoothstep(.02,.0,abs(p.y))*step(.4,abs(p.x))*step(abs(p.x),.5);a+=.18*smoothstep(.47,.4,d)*smoothstep(.33,.4,d);}
 a*=.9+.1*sin(uT*37.);a*=smoothstep(.5,.42,d)+step(uM,.5);gl_FragColor=vec4(vec3(1.,.07,.03)*a,a);}`,
  });
const mt = (c, r = 0.6) =>
  new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: r });
function bxm(p, w, h, d, x, y, z, m) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
function cyl(p, r0, r1, l, x, y, z, m) {
  const g = new THREE.CylinderGeometry(r0, r1, l, 18);
  g.rotateX(Math.PI / 2);
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
function adsInit() {
  if (ads0) return;
  ads0 = 1;
  vm = new THREE.Scene();
  vcam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.02, 6);
  vm.add(new THREE.HemisphereLight(0xffffff, 0x4a5560, 1.25));
  const dl = new THREE.DirectionalLight(0xfff0d8, 0.8);
  dl.position.set(0.4, 1, 0.9);
  vm.add(dl);
  vmRoot = new THREE.Group();
  wg = new THREE.Group();
  vmRoot.add(wg);
  vm.add(vmRoot);
  PS = new THREE.Scene();
  PC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  RT = new THREE.WebGLRenderTarget(2, 2, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  PU = {
    tD: { value: RT.texture },
    uA: { value: new THREE.Vector2(1, 1) },
    uR: { value: 0.44 },
    uK: { value: 0 },
    uC: { value: 0 },
    uM: { value: 0 },
  };
  PS.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: PU,
        depthTest: false,
        depthWrite: false,
        vertexShader: VS,
        fragmentShader: `varying vec2 vUv;uniform sampler2D tD;uniform vec2 uA;uniform float uR,uK,uC,uM;void main(){vec2 p=(vUv-.5)*uA;float r=length(p)/uR;vec2 uv=p*(1.+uK*r*r)/uA+.5,o=normalize(p+1e-5)*uC*.004*r*r/uA;
 vec3 c=vec3(texture2D(tD,uv+o).r,texture2D(tD,uv).g,texture2D(tD,uv-o).b);c*=1.-smoothstep(.45,1.05,r)*.5*uM-smoothstep(.9,1.6,r)*.2*(1.-uM);c=pow(c,vec3(.94))*1.04;gl_FragColor=vec4(c,1.);}`,
      }),
    ),
  );
  rtSize();
  vcam.aspect = innerWidth / innerHeight;
  if (typeof THREE.GLTFLoader == "function") {
    const L = new THREE.GLTFLoader();
    for (const k in GLB)
      try {
        L.parse(
          Uint8Array.from(atob(GLB[k]), (c) => c.charCodeAt(0)).buffer,
          "",
          (g) => {
            g.scene.traverse((o) => {
              const m = o.material;
              if (m) {
                m.metalness = Math.min(m.metalness || 0, 0.35);
                m.roughness = Math.max(m.roughness || 0, 0.5);
              }
            });
            g.scene.traverse((o) => {
              if (o.isMesh) {
                o.geometry.userData.shared = true;
                for (const mat of [].concat(o.material))
                  mat.userData.shared = true;
              }
            });
            GLBM[k] = g.scene;
            vmSig = "";
          },
          () => {},
        );
      } catch (e) {}
  }
}
function rtSize() {
  if (!RT) return;
  const pr = R.getPixelRatio(),
    q = S.gfx >= 2 ? 1 : 0.7;
  RT.setSize(
    Math.max(2, (innerWidth * pr * q) | 0),
    Math.max(2, (innerHeight * pr * q) | 0),
  );
  PU.uA.value.set(innerWidth / innerHeight, 1);
}
function procW(id, top) {
  const g = new THREE.Group(),
    b = mt(0x23272b, 0.5),
    d = mt(0x14161a, 0.8);
  if (id == 4) {
    bxm(g, 0.03, 0.04, 0.2, 0, top - 0.02, -0.22, b);
    bxm(g, 0.027, 0.075, 0.045, 0, top - 0.075, -0.15, d);
    bxm(g, 0.012, 0.03, 0.016, 0, top + 0.012, -0.12, d);
    bxm(g, 0.008, 0.02, 0.01, 0, top + 0.01, -0.33, d);
  } else {
    const L = id == 2 ? 0.55 : id == 3 ? 0.42 : 0.4;
    bxm(g, 0.05, 0.07, 0.36, 0, top - 0.035, -0.2, b);
    cyl(g, 0.013, 0.013, L, 0, top - 0.04, -0.38 - L / 2, d);
    bxm(g, 0.03, 0.13, 0.05, 0, top - 0.13, -0.18, d);
    bxm(g, 0.04, 0.1, 0.3, 0, top - 0.075, 0.1, b);
    if (id == 3)
      cyl(g, 0.012, 0.012, L * 0.8, 0, top - 0.075, -0.38 - L * 0.4, b);
  }
  return g;
}
function sightG(k, top) {
  const g = new THREE.Group(),
    z = ZS[k],
    blk = mt(0x16181b, 0.55),
    glass = new THREE.MeshBasicMaterial({
      color: 0x6fa8c8,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    });
  if (k == 0) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.0085, 0.0025, 8, 20),
      blk,
    );
    r.position.set(0, 0, z);
    g.add(r);
    bxm(g, 0.004, 0.03, 0.008, 0, -0.026, z, blk);
    bxm(g, 0.03, 0.01, 0.04, 0, -0.035, z, blk);
    for (const s of [-1, 1])
      bxm(g, 0.004, 0.024, 0.01, s * 0.0165, -0.004, z, blk);
    bxm(g, 0.022, 0.012, 0.03, 0, -0.034, -0.5, blk);
    bxm(g, 0.006, 0.032, 0.006, 0, -0.016, -0.5, blk);
    for (const s of [-1, 1])
      bxm(g, 0.004, 0.026, 0.008, s * 0.0125, -0.019, -0.5, blk);
  } else if (k == 1 || (k == 2 && !GLBM.holo)) {
    bxm(g, 0.036, 0.012, 0.06, 0, -0.029, z, blk);
    for (const s of [-1, 1])
      bxm(g, 0.006, 0.046, 0.05, s * 0.0165, -0.0035, z, blk);
    bxm(g, 0.04, 0.007, 0.05, 0, 0.0205, z, blk);
    bxm(g, 0.03, 0.004, 0.012, 0, -0.021, z + 0.02, blk);
    const w = 0.027,
      h = 0.0235,
      l = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lens(k == 1 ? 0 : 1));
    l.material.uniforms.uA.value = w / h;
    l.position.set(0, -0.0005, z + 0.011);
    g.add(l);
    g.userData.lm = l.material;
    const t = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass);
    t.position.set(0, -0.0005, z + 0.0095);
    g.add(t);
  } else if (k == 2) {
    const m = GLBM.holo.clone(true),
      h = new THREE.Group();
    h.add(m);
    h.scale.setScalar(0.11);
    h.position.set(0, top, z);
    g.add(h);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.32), lens(1));
    l.material.uniforms.uA.value = 0.4 / 0.32;
    l.position.set(0, 0.375, 0.3);
    h.add(l);
    g.userData.lm = l.material;
    g.userData.top = 1;
  } else {
    const P2 = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
        [0.017, 0.15, 0.026, 0.021],
        [0.018, 0.22, 0.033, 0.023],
        [0.019, 0.3, 0.04, 0.025],
      ][k],
      [r, len, ob, oc] = [P2[0], P2[1], P2[2], P2[3]],
      zo = -0.085,
      zc = zo - len / 2,
      met = mt(0x1b1e22, 0.45);
    cyl(g, r, r, len, 0, 0, zc, met);
    cyl(g, oc, r, 0.035, 0, 0, zo - 0.0175, met);
    cyl(g, r, ob, 0.055, 0, 0, zo - len + 0.0275, met);
    bxm(g, 0.016, 0.013, 0.018, 0, r + 0.006, zc, met);
    bxm(g, 0.013, 0.016, 0.018, r + 0.006, 0, zc, met);
    for (const dz of [-0.35, 0.35])
      bxm(
        g,
        0.03,
        HA[k] - r + 0.004,
        0.016,
        0,
        -(HA[k] - r) / 2 - r + 0.002,
        zc + len * dz * 0.5,
        met,
      );
    const o = new THREE.Mesh(
      new THREE.CircleGeometry(ob * 0.88, 24),
      new THREE.MeshBasicMaterial({
        color: 0x4d7a96,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      }),
    );
    o.position.set(0, 0, zo - len + 0.0006);
    g.add(o);
    const e = new THREE.Mesh(
      new THREE.CircleGeometry(oc * 0.8, 20),
      new THREE.MeshBasicMaterial({
        color: 0x05080b,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    e.position.set(0, 0, zo - 0.0355);
    g.add(e);
  }
  return g;
}
function buildVM(k, sig) {
  vmSig = sig;
  clearViewModel();
  const id = inv[cur].w,
    top = -HA[k],
    key = id == 0 ? "rifle" : id == 1 ? "smg" : null;
  let w;
  if (key && GLBM[key]) {
    const [xm, yt, sc] = RAIL[key],
      m = GLBM[key].clone(true);
    m.rotation.y = -Math.PI / 2;
    m.scale.setScalar(sc);
    w = new THREE.Group();
    w.add(m);
    w.position.set(0, top - yt * sc, ZS[k] - xm * sc);
  } else w = procW(id, top);
  if (!network.active && S.attachment === 2)
    bxm(w, 0.027, 0.09, 0.037, 0, top - 0.08, -0.4, mt(0x303530));
  if (!network.active && S.attachment === 1)
    cyl(w, 0.018, 0.022, 0.064, 0, top - 0.028, -0.65, mt(0x454849));
  wg.add(w);
  wg.add(sightG(k, top));
  wg.userData.lm = [];
  wg.traverse((o) => {
    if (o.material && o.material.uniforms && o.material.uniforms.uT)
      wg.userData.lm.push(o.material);
  });
}
const RS = [
  "",
  "",
  "",
  `<g fill="none"><path d="M-9 12L0 0L9 12" stroke="#ff4a2a" stroke-width=".9"/><path d="M-30 0H-14M14 0H30M0 14V22" stroke="#0b0b0b" stroke-width=".7"/></g><circle r="1" fill="#ff4a2a"/>`,
  `<g stroke="#0b0b0b" fill="none"><path d="M-46 0H-9M9 0H46M0 -46V-9M0 9V46" stroke-width="1.5"/><path d="M-9 0H-2M2 0H9M0 -9V-2M0 2V9" stroke-width=".35"/></g><g fill="#0b0b0b">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${i * 4.2 + 13}" r=".42"/><circle cx="${-i * 4.2 - 13}" r=".42"/>`).join("")}</g><circle r=".55" fill="#f0a82c"/>`,
  `<defs><filter id="gl"><feGaussianBlur stdDeviation=".7"/></filter></defs><g stroke="#0b0b0b" fill="none" stroke-width=".26"><path d="M-48 0H-4M4 0H48M0 -48V-4M0 4V48"/><circle r="3.4" stroke-dasharray="3 2.2" stroke="#f0a82c" stroke-width=".35"/></g><g stroke="#0b0b0b" stroke-width="1.5"><path d="M-48 0H-35M35 0H48M0 -48V-37M0 37V48"/></g><g stroke="#0b0b0b" stroke-width=".3">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${i * 5} -1.1V1.1M${-i * 5} -1.1V1.1M-1.1 ${i * 5}H1.1M-1.1 ${-i * 5}H1.1"/>`).join("")}</g><g stroke="#0b0b0b" stroke-width=".4" fill="#0b0b0b" font-size="2" font-family="Rajdhani,sans-serif"><path d="M-9 14H9M-6.5 22H6.5M-4 30H4"/><text x="10.5" y="14.8">2</text><text x="8" y="22.8">3</text><text x="5.5" y="30.8">4</text></g><circle r="1.2" fill="#f0a82c" filter="url(#gl)" opacity=".9"/><circle r=".45" fill="#ffd27a"/><circle r="44" fill="none" stroke="#f0a82c" stroke-width=".25" opacity=".45"/>`,
];
const MS = [
  "",
  "",
  "",
  "radial-gradient(circle at 50% 50%,transparent 0,transparent 42vmin,rgba(0,0,0,.28) 50vmin,rgba(0,0,0,.72) 72vmin)",
  "radial-gradient(circle at 50% 50%,transparent 0,transparent 30vmin,rgba(0,0,0,.38) 38vmin,rgba(0,0,0,.86) 41.5vmin,#000 42.5vmin)",
  "radial-gradient(circle at 50% 50%,transparent 0,transparent 31vmin,rgba(0,0,0,.45) 38vmin,rgba(0,0,0,.9) 40.5vmin,#000 41.5vmin)",
];
function aimLogic(I, dt) {
  const h = !!I.raw;
  if (S.adsMode == 1) {
    if (h && !adsPrev) adsTog = !adsTog;
    if (!P.alive || rl) adsTog = 0;
    I.aim = adsTog || (S.af && I.fire) ? 1 : 0;
  } else if (rl) I.aim = 0;
  adsPrev = h;
  const t = I.aim && P.alive ? 1 : 0;
  ap += (t - ap) * (1 - Math.exp(-dt * (t ? 15 : 20)));
  if (Math.abs(t - ap) < 0.002) ap = t;
}
function adsFrame(dt, e, F) {
  const k = effS(),
    sig =
      k +
      "|" +
      inv[cur].w +
      "|" +
      (GLBM.rifle ? 1 : 0) +
      (GLBM.smg ? 1 : 0) +
      (GLBM.holo ? 1 : 0),
    key = cur + "|" + inv[cur].w,
    am = inv[cur].a;
  if (key == vmKey && am < vmAm) vmKick = 1;
  vmKey = key;
  vmAm = am;
  vmKick *= Math.exp(-dt * 13);
  const A = $("#ads"),
    m = $("#adsm"),
    r = $("#adsr"),
    v = $("#adsv"),
    on = F && (S.camera || e > 0.02);
  A.style.display = on ? "block" : "none";
  if (F) P.mesh.visible = !S.camera && e < 0.55;
  else if (P.alive) P.mesh.visible = true;
  const xs = F && e > 0.25 ? 0 : 1;
  if (xs != xhS) {
    xhS = xs;
    $("#xh").style.opacity = xs;
  }
  if (!on) return;
  if (vmSig != sig && vm) buildVM(k, sig);
  if (ovS != k) {
    ovS = k;
    r.innerHTML = RS[k] || "";
    m.style.background = MS[k] || "none";
  }
  const o = k >= 3 ? cl((e - (k == 3 ? 0.4 : 0.55)) / 0.35, 0, 1) : 0;
  m.style.opacity = o;
  r.style.opacity = o;
  v.style.opacity = (e * 0.85).toFixed(2);
  const f = 1 - Math.exp(-dt * 9),
    dy = cl(P.yaw - pyw, -0.1, 0.1),
    dp = cl(pit - ppt, -0.1, 0.1);
  pyw = P.yaw;
  ppt = pit;
  swx += (-dy * 1.6 - swx) * f;
  swy += (dp * 1.6 - swy) * f;
  const a = 1 - e,
    bob = P.mvg && P.gr ? Math.sin(GT * 9) * 0.0022 : 0,
    br = Math.sin(GT * 1.3) * 0.0011 * (k >= 3 ? 2.2 : 1);
  vmRoot.position.set(
    a * 0.15 + swx * 0.06,
    -a * 0.2 + swy * 0.06 + bob + br - vmKick * 0.004,
    a * 0.14 + vmKick * 0.02,
  );
  vmRoot.rotation.set(
    a * 0.3 + vmKick * 0.025 + swy * 0.3,
    -a * 0.26 + swx * 0.35,
    -a * 0.32 + swx * 0.15,
  );
  if (rl) {
    const t = 1 - cl((rl - GT) / W[inv[cur].w].rel, 0, 1);
    vmRoot.rotation.z -= Math.sin(Math.PI * t) * 0.8;
    vmRoot.position.y -= Math.sin(Math.PI * t) * 0.12;
  }
  for (const lm of wg.userData.lm || []) lm.uniforms.uT.value = GT;
  const q = ez(e);
  PU.uK.value = [0, 0, 0, 0.05, 0.09, 0.13][k] * q;
  PU.uC.value = [0, 0, 0, 0.6, 1, 1.5][k] * q;
  PU.uM.value = k >= 4 ? 1 : 0;
  PU.uR.value = k == 5 ? 0.43 : k == 4 ? 0.44 : 0.5;
}
function draw() {
  const k = effS(),
    e = ez(ap),
    on = (S.camera || ap > 0.003) && fpv() && vm;
  if (on && k >= 3 && S.fxo && e > 0.05) {
    R.setRenderTarget(RT);
    R.render(sc, cam);
    R.setRenderTarget(null);
    R.render(PS, PC);
  } else R.render(sc, cam);
  if (on && (k < 3 || e < 0.86)) {
    R.autoClear = false;
    R.clearDepth();
    R.render(vm, vcam);
    R.autoClear = true;
  }
}
