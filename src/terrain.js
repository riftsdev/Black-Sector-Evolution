// ===== SECTOR 07: geometria mesclada por material/quadrante, texturas PBR procedurais, instâncias e malha de navegação =====
let SF,
  VEG = [],
  MM,
  WT = { value: 0 },
  DU,
  DP,
  OK,
  HG,
  SEEN,
  RC = [],
  RD = [];
const GN = 65,
  MT = {},
  TL = {},
  GM = {},
  rr = (() => {
    let s = 11;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
const fl = (x, w, c) => {
    x.fillStyle = c;
    x.fillRect(0, 0, w, w);
  },
  nz = (x, w, n, a) => {
    for (let i = 0; i < n; i++) {
      const v = (rnd() * 255) | 0;
      x.fillStyle = `rgba(${v},${v},${v},${a})`;
      x.fillRect(rnd() * w, rnd() * w, 1 + rnd() * 2, 1 + rnd() * 2);
    }
  },
  crk = (x, w, n, c) => {
    x.strokeStyle = c;
    x.lineWidth = 1.2;
    for (let i = 0; i < n; i++) {
      let a = rnd() * w,
        b = rnd() * w;
      x.beginPath();
      x.moveTo(a, b);
      for (let j = 0; j < 8; j++) {
        a += rnd() * 30 - 12;
        b += rnd() * 30 - 12;
        x.lineTo(a, b);
      }
      x.stroke();
    }
  },
  rust = (x, w, n) => {
    for (let i = 0; i < n; i++) {
      x.fillStyle = `rgba(${(130 + rnd() * 50) | 0},${(55 + rnd() * 30) | 0},20,${0.12 + rnd() * 0.25})`;
      x.beginPath();
      x.arc(rnd() * w, rnd() * w, 6 + (rnd() * w) / 10, 0, 7);
      x.fill();
    }
  };
const TX = {
    c: (x, w) => {
      fl(x, w, "#8f8e89");
      nz(x, w, w * 14, 0.12);
      for (let i = 0; i < 14; i++) {
        x.fillStyle = `rgba(40,35,30,${0.04 + rnd() * 0.07})`;
        x.fillRect(rnd() * w, rnd() * w, 10 + rnd() * 70, 5 + rnd() * 40);
      }
      crk(x, w, 5, "#3a3835");
    },
    m: (x, w) => {
      fl(x, w, "#a3a5a6");
      for (let i = 0; i < 32; i++) {
        x.fillStyle = i % 2 ? "#ffffff33" : "#00000045";
        x.fillRect((i * w) / 32, 0, w / 64, w);
      }
      rust(x, w, 45);
      x.fillStyle = "#4a2a1a40";
      for (let i = 0; i < 18; i++)
        x.fillRect(
          rnd() * w,
          rnd() * w * 0.6,
          2 + rnd() * 3,
          w * 0.1 + rnd() * w * 0.3,
        );
      nz(x, w, w * 6, 0.1);
    },
    s: (x, w) => {
      fl(x, w, "#8b959b");
      x.strokeStyle = "#2a2f33";
      x.lineWidth = 2;
      for (let i = 0; i <= w; i += w / 4) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i, w);
        x.moveTo(0, i);
        x.lineTo(w, i);
        x.stroke();
      }
      x.fillStyle = "#333";
      for (let i = 0; i < w; i += w / 16)
        for (let j = 0; j < w; j += w / 4) x.fillRect(i, j + 4, 2, 2);
      rust(x, w, 18);
      nz(x, w, w * 5, 0.1);
    },
    a: (x, w) => {
      fl(x, w, "#47484b");
      nz(x, w, w * 30, 0.18);
      crk(x, w, 10, "#18181a");
      x.fillStyle = "#d9c25a55";
      x.fillRect(w / 2 - 3, 0, 6, w * 0.35);
    },
    d: (x, w) => {
      fl(x, w, "#8d795a");
      nz(x, w, w * 40, 0.2);
      for (let i = 0; i < 60; i++) {
        x.fillStyle = `rgba(${(90 + rnd() * 60) | 0},${(80 + rnd() * 40) | 0},60,.5)`;
        x.beginPath();
        x.arc(rnd() * w, rnd() * w, 1 + rnd() * 3, 0, 7);
        x.fill();
      }
    },
    w: (x, w) => {
      fl(x, w, "#8a6a42");
      for (let j = 0; j < w; j += w / 8) {
        x.fillStyle = "#2a1a0c";
        x.fillRect(0, j, w, 2);
        for (let i = 0; i < 14; i++) {
          x.strokeStyle = `rgba(50,30,10,${0.15 + rnd() * 0.2})`;
          x.beginPath();
          const y = j + (rnd() * w) / 8;
          x.moveTo(0, y);
          x.lineTo(w, y + rnd() * 3);
          x.stroke();
        }
      }
      nz(x, w, w * 4, 0.1);
    },
    b: (x, w) => {
      fl(x, w, "#9a9488");
      const bh = w / 16;
      for (let j = 0; j < 16; j++)
        for (let i = -1; i < 5; i++) {
          x.fillStyle = `rgb(${(135 + rnd() * 40) | 0},${(65 + rnd() * 25) | 0},${(50 + rnd() * 20) | 0})`;
          x.fillRect(
            (i * w) / 4 + ((j % 2) * w) / 8 + 2,
            j * bh + 2,
            w / 4 - 4,
            bh - 4,
          );
        }
      nz(x, w, w * 5, 0.12);
    },
    h: (x, w) => {
      fl(x, w, "#16171a");
      x.fillStyle = "#e6b422";
      for (let i = -w; i < w * 2; i += w / 4) {
        x.beginPath();
        x.moveTo(i, w);
        x.lineTo(i + w / 8, w);
        x.lineTo(i + w / 8 + w, 0);
        x.lineTo(i + w, 0);
        x.fill();
      }
      nz(x, w, w * 4, 0.12);
    },
  },
  FT = {
    c: [512, 4, 0, 0.9],
    m: [512, 4, 0.3, 0.6],
    s: [256, 4, 0.25, 0.7],
    a: [512, 6, 0, 0.95],
    d: [512, 8, 0, 1],
    w: [256, 3, 0, 0.85],
    b: [256, 3, 0, 0.9],
    h: [256, 4, 0, 0.8],
  };
function pbr(cv) {
  const w = cv.width,
    x = cv.getContext("2d"),
    d = x.getImageData(0, 0, w, w).data,
    n = x.createImageData(w, w),
    r = x.createImageData(w, w),
    L = (i, j) => {
      i = (i + w) % w;
      j = (j + w) % w;
      const o = (j * w + i) * 4;
      return (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / 255;
    };
  for (let j = 0; j < w; j++)
    for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4,
        dx = (L(i - 1, j) - L(i + 1, j)) * 3,
        dy = (L(i, j - 1) - L(i, j + 1)) * 3,
        l = Math.hypot(dx, dy, 1),
        v = 255 * (0.95 - L(i, j) * 0.35);
      n.data[o] = ((dx / l) * 0.5 + 0.5) * 255;
      n.data[o + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      n.data[o + 2] = (0.5 / l + 0.5) * 255;
      n.data[o + 3] = 255;
      r.data[o] = r.data[o + 1] = r.data[o + 2] = v;
      r.data[o + 3] = 255;
    }
  const mk = (im) => {
    const c = document.createElement("canvas");
    c.width = c.height = w;
    c.getContext("2d").putImageData(im, 0, 0);
    return c;
  };
  return [cv, mk(n), mk(r)].map((c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  });
}
function mat(k) {
  if (MT[k]) return MT[k];
  let m;
  if (k == "f") {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d");
    x.strokeStyle = "#8a9096";
    x.lineWidth = 2;
    for (let i = -64; i < 128; i += 8) {
      x.beginPath();
      x.moveTo(i, 0);
      x.lineTo(i + 64, 64);
      x.moveTo(i + 64, 0);
      x.lineTo(i, 64);
      x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    m = new THREE.MeshLambertMaterial({
      map: t,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      vertexColors: true,
    });
    TL[k] = 2;
  } else {
    const [sz, tl, me, ro] = FT[k],
      c = document.createElement("canvas");
    c.width = c.height = Math.min(sz, touch ? 256 : 512);
    TX[k](c.getContext("2d"), c.width);
    const [a, n, r] = pbr(c);
    m = new THREE.MeshStandardMaterial({
      map: a,
      normalMap: n,
      roughnessMap: r,
      metalness: me,
      roughness: ro,
      vertexColors: true,
    });
    TL[k] = tl;
  }
  return (MT[k] = m);
}
// o: 1 colide+bloqueia tiro | 2 colide sem bloquear tiro | 0 só visual | k nulo = só colisor
function addBox(k, x, z, w, d, h, y0, col, o = 1) {
  if (o)
    bx.push({
      x0: x - w / 2,
      x1: x + w / 2,
      z0: z - d / 2,
      z1: z + d / 2,
      y0,
      h: y0 + h,
      nr: !!(o & 2),
    });
  if (!k) return;
  const key = k + ((x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)),
    g = GM[key] || (GM[key] = { k, p: [], n: [], u: [], c: [], i: [] }),
    T = (mat(k), TL[k]),
    C = new THREE.Color(col),
    c = [x, y0 + h / 2, z],
    hs = [w / 2, h / 2, d / 2];
  for (let a = 0; a < 3; a++)
    for (const sg of [1, -1]) {
      const b1 = (a + 1) % 3,
        c1 = (a + 2) % 3,
        base = g.p.length / 3;
      for (const [su, sv] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const p = [0, 0, 0],
          nn = [0, 0, 0];
        p[a] = c[a] + sg * hs[a];
        p[b1] = c[b1] + su * hs[b1];
        p[c1] = c[c1] + sv * hs[c1];
        nn[a] = sg;
        g.p.push(...p);
        g.n.push(...nn);
        g.u.push((a == 0 ? p[2] : p[b1]) / T, (a == 0 ? p[1] : p[c1]) / T);
        const sh =
          a == 1 && sg < 0
            ? 0.6
            : Math.min(1, 0.78 + (0.22 * Math.max(0, p[1] - y0)) / 0.9);
        g.c.push(C.r * sh, C.g * sh, C.b * sh);
      }
      g.i.push(
        ...(sg > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(
          (v) => v + base,
        ),
      );
    }
}
function flush() {
  for (const g of Object.values(GM)) {
    const G = new THREE.BufferGeometry();
    G.setAttribute("position", new THREE.Float32BufferAttribute(g.p, 3));
    G.setAttribute("normal", new THREE.Float32BufferAttribute(g.n, 3));
    G.setAttribute("uv", new THREE.Float32BufferAttribute(g.u, 2));
    G.setAttribute("color", new THREE.Float32BufferAttribute(g.c, 3));
    G.setIndex(g.i);
    const m = new THREE.Mesh(G, mat(g.k));
    m.castShadow = g.k != "f";
    m.receiveShadow = true;
    sc.add(m);
    obs.push(m);
  }
}
function inst(g, m, L, sh) {
  const im = new THREE.InstancedMesh(g, m, L.length),
    o = new THREE.Object3D();
  L.forEach((l, i) => {
    o.position.set(l[0], l[1], l[2]);
    o.scale.set(l[3], l[4], l[5]);
    o.rotation.set(0, l[6] || 0, 0);
    o.updateMatrix();
    im.setMatrixAt(i, o.matrix);
  });
  im.frustumCulled = false;
  im.castShadow = sh !== 0;
  sc.add(im);
  return im;
}
function cv2(w, h, f) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  f(c.getContext("2d"), w, h);
  return c;
}
function sign(t, x, y, z, ry, w, h, fg, bg) {
  const c = cv2(512, Math.round((512 * h) / w), (q, W, H) => {
      q.fillStyle = bg;
      q.fillRect(0, 0, W, H);
      q.fillStyle = fg;
      q.font = `700 ${H * 0.62}px Rajdhani,Arial Narrow,sans-serif`;
      q.textAlign = "center";
      q.textBaseline = "middle";
      q.fillText(t, W / 2, H / 2 + 4);
    }),
    m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(c),
        side: THREE.DoubleSide,
      }),
    );
  m.position.set(x, y, z);
  m.rotation.y = ry;
  sc.add(m);
}
function decal(t, x, z, sz) {
  const c = cv2(256, 256, (q) => {
      q.strokeStyle = "#f0a82c";
      q.lineWidth = 14;
      q.strokeRect(10, 10, 236, 236);
      q.fillStyle = "#f0a82ccc";
      q.font = "700 170px Rajdhani,Arial Narrow,sans-serif";
      q.textAlign = "center";
      q.textBaseline = "middle";
      q.fillText(t, 128, 136);
    }),
    m = new THREE.Mesh(
      new THREE.PlaneGeometry(sz, sz),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(c),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.14, z);
  sc.add(m);
}
const IL = { post: [], pipe: [], pole: [], lamp: [], drum: [], tank: [] };
function H(s) {
  const B = (k, x, z, w, d, h, c, y = 0, o = 1) =>
      addBox(k, s * x, s * z, w, d, h, y, c, o),
    I = (a, x, y, z, sx, sy, sz, r) =>
      IL[a].push([s * x, y, s * z, sx, sy, sz, r || 0]),
    ST = (x, z, dx, dz, n, w, rise, run, k, c) => {
      const n0 = bx.length;
      for (let i = 0; i < n; i++) {
        const l = (i + 0.5) * run,
          ax = dx != 0;
        B(
          k,
          x + dx * l,
          z + dz * l,
          ax ? run : w,
          ax ? w : run,
          rise * (i + 1),
          c,
        );
      }
      for (let i = n0; i < bx.length; i++) bx[i].st = 1;
    },
    W = (k, ax, p, a0, a1, h, t, c, ops = []) => {
      let q = a0;
      ops = [...ops].sort((a, b) => a[0] - b[0]);
      const put = (u0, u1, y0, y1) => {
        if (u1 - u0 < 0.05 || y1 - y0 < 0.05) return;
        const m = (u0 + u1) / 2,
          l = u1 - u0;
        ax
          ? B(k, m, p, l, t, y1 - y0, c, y0)
          : B(k, p, m, t, l, y1 - y0, c, y0);
      };
      for (const [o0, o1, y0, y1] of ops) {
        put(q, o0, 0, h);
        put(o0, o1, 0, y0);
        put(o0, o1, y1, h);
        q = o1;
      }
      put(q, a1, 0, h);
    },
    CT = (x, z, ax, c, st = 1) => {
      for (let i = 0; i < st; i++) {
        const y = i * 2.6;
        B("m", x, z, ax ? 6 : 2.5, ax ? 2.5 : 6, 2.6, c, y);
        for (const o of [-0.5, 0.5])
          B(
            "s",
            x + (ax ? 3.03 : o),
            z + (ax ? o : 3.03),
            0.1,
            0.1,
            2.3,
            0x222222,
            y + 0.15,
            0,
          );
        B(
          "s",
          x + (ax ? 3.03 : 0),
          z + (ax ? 0 : 3.03),
          ax ? 0.08 : 1.2,
          ax ? 1.2 : 0.08,
          0.08,
          0x222222,
          y + 1.2,
          0,
        );
      }
    },
    CR = (x, z, sz, y = 0) => B("w", x, z, sz, sz, sz, 0xe3d3b8, y),
    DR = (x, z) => {
      I("drum", x, 0.55, z, 0.8, 1.1, 0.8);
      B(null, x, z, 0.8, 0.8, 1.1, 0, 0);
    },
    JB = (x, z, ax) =>
      B("c", x, z, ax ? 3.2 : 0.7, ax ? 0.7 : 3.2, 1.1, 0xcfcdc6),
    FN = (x, z, ax, l) => {
      B("f", x, z, ax ? l : 0.06, ax ? 0.06 : l, 2.2, 0xffffff, 0, 2);
      for (let i = 0; i <= l; i += 3)
        I("post", ax ? x - l / 2 + i : x, 1.2, ax ? z : z - l / 2 + i, 1, 1, 1);
    },
    TKK = (x, z) => {
      I("tank", x, 2.2, z, 3.4, 4.4, 3.4);
      B(null, x, z, 3.4, 3.4, 4.4, 0, 0);
    },
    rd = (x0, z0, x1, z1) => {
      RD.push([
        Math.min(s * x0, s * x1),
        Math.min(s * z0, s * z1),
        Math.max(s * x0, s * x1),
        Math.max(s * z0, s * z1),
      ]);
      B(
        "a",
        (x0 + x1) / 2,
        (z0 + z1) / 2,
        x1 - x0,
        z1 - z0,
        0.05,
        0xffffff,
        0,
        0,
      );
    };
  rd(-26, 42, 26, 62);
  rd(30, 19, 46, 44);
  rd(-46, 3, -30, 44);
  // pátio da base
  CT(-13, 44, 1, 0xb4532e, 2);
  CT(13, 44, 1, 0x3f6b86);
  CT(-4, 60, 1, 0x7a8b3e);
  JB(-19, 48, 0);
  JB(19, 48, 0);
  CR(-6, 57, 1.4);
  CR(-6, 57, 1.4, 1.4);
  CR(7, 57, 1.2);
  DR(10, 58);
  DR(11, 58.9);
  DR(-20, 56);
  // alojamento (tijolo)
  W("c", 1, 52, -42, -30, 5, 0.7, 0xcdc9c0, [
    [-38, -34, 0, 3.2],
    [-40.5, -39.5, 1.3, 2.6],
  ]);
  W("b", 1, 60, -42, -30, 5, 0.7, 0xffffff);
  W("c", 0, -42, 52, 60, 5, 0.7, 0xcdc9c0, [[55, 57, 1.3, 2.6]]);
  W("b", 0, -30, 52, 60, 5, 0.7, 0xffffff, [[54, 56.5, 0, 3.2]]);
  B("s", -36, 56, 12.6, 8.6, 0.5, 0x6b6f72, 5, 1);
  CR(-39, 57.5, 1.6);
  CR(-33, 57.5, 1.6);
  CR(-33, 55, 1.2);
  // torre de observação
  for (const [a, b] of [
    [-2.4, -2.4],
    [2.4, -2.4],
    [-2.4, 2.4],
    [2.4, 2.4],
  ])
    B("m", 26 + a, 54 + b, 0.4, 0.4, 7, 0x555a5e);
  B("s", 26, 54, 5.6, 5.6, 0.3, 0x6b6f72, 4.2);
  B("s", 26, 54, 6.4, 6.4, 0.3, 0x777b7e, 7);
  B("s", 26, 51.3, 5.6, 0.15, 1, 0x7b7f82, 4.5, 2);
  B("s", 26, 56.7, 5.6, 0.15, 1, 0x7b7f82, 4.5, 2);
  B("s", 28.7, 54, 0.15, 5.6, 1, 0x7b7f82, 4.5, 2);
  ST(16.5, 54, 1, 0, 10, 1.8, 0.45, 0.7, "m", 0x7b7f82);
  // pistas e corredores
  CT(-44, 30, 0, 0xd7a53a);
  CT(-34, 22, 0, 0x3f6b86, 2);
  JB(-40, 14, 1);
  JB(-35, 10, 1);
  CR(-44, 12, 1.6);
  CT(36, 40, 1, 0x7a8b3e);
  CT(42, 30, 0, 0xb4532e, 2);
  JB(34, 28, 1);
  JB(44, 24, 1);
  DR(44, 22);
  DR(45, 22.9);
  W("c", 0, -47, 3, 62, 3.4, 0.6, 0xb5b1a8);
  W("c", 0, 47, 19, 62, 3.4, 0.6, 0xb5b1a8);
  FN(-38, 46, 1, 16);
  FN(38, 46, 1, 16);
  // meio: escadas para a torre central, coberturas, veículos
  ST(-11, 3, 1, 0, 10, 1.8, 0.42, 0.6, "c", 0xbab6ac);
  JB(-9, 14, 1);
  JB(9, 18, 0);
  CT(-18, 12, 0, 0x9a2f27);
  CR(-15, 20, 1.6);
  CR(-15, 20, 1.6, 1.6);
  CT(18, 22, 1, 0xd7a53a);
  B("s", 12, 30, 2.8, 6.2, 3, 0x6f7a55);
  B("m", 12, 34.2, 2.6, 2.2, 2.4, 0x8a5a2a);
  for (const [a, b] of [
    [-1.3, 28.5],
    [1.3, 28.5],
    [-1.3, 34],
    [1.3, 34],
  ])
    B("s", 12 + a, b, 0.4, 1.1, 1.1, 0x151515, 0, 0);
  B("m", -12, 26, 2, 4.4, 0.9, 0x8a3b2b, 0.5);
  B("s", -12, 25.8, 1.8, 2.2, 0.8, 0x666e72, 1.4);
  for (const [a, b] of [
    [-1, 24.5],
    [1, 24.5],
    [-1, 27.6],
    [1, 27.6],
  ])
    B("s", -12 + a, b, 0.3, 0.8, 0.8, 0x151515, 0, 0);
  // galpão (B/A): paredes com portas e janelas, telhado, mezanino com escada
  W("c", 1, -3, 24, 52, 7, 0.8, 0xc9c5bb, [
    [31, 37, 0, 3.6],
    [44, 47, 1.3, 2.7],
    [26, 28, 1.3, 2.7],
  ]);
  W("c", 1, 19, 24, 52, 7, 0.8, 0xc9c5bb, [
    [40, 46, 0, 3.6],
    [28, 30, 1.3, 2.7],
    [49, 51, 1.3, 2.7],
  ]);
  W("c", 0, 24, -3, 19, 7, 0.8, 0xc9c5bb, [
    [4, 10, 0, 3.6],
    [13, 15, 1.3, 2.7],
  ]);
  W("b", 0, 52, -3, 19, 7, 0.8, 0xffffff, [
    [1, 3, 1.3, 2.7],
    [11, 13, 1.3, 2.7],
  ]);
  B("s", 38, 8, 28.8, 22.8, 0.5, 0x777b7e, 6.4);
  B("c", 38, 8, 27, 21, 0.1, 0xb0aca2, 0, 0);
  for (const z of [-1, 5, 11, 17])
    B("m", 38, z, 27, 0.35, 0.5, 0x4a4f53, 5.9, 0);
  B("m", 46.5, 1, 9, 5, 3.2, 0x8a8f93);
  B("h", 46.5, 3.2, 9, 0.5, 0.05, 0xffffff, 3.2, 0);
  B("s", 46.5, 3.5, 9, 0.12, 1, 0x2a2d30, 3.2, 2);
  ST(36.4, 1, 1, 0, 7, 1.8, 0.46, 0.8, "m", 0x8a8f93);
  CR(30.5, 9.5, 2);
  CR(30.5, 9.5, 2, 2);
  CR(34, 12, 1.6);
  CR(44, 12, 2.2);
  CR(46.5, 15, 1.8);
  CR(41, 6.5, 1.4);
  B("m", 32, 16.4, 6, 1, 2.4, 0x6b7075);
  B("m", 42, 16.4, 6, 1, 2.4, 0x6b7075);
  B("m", 44, 15, 1.2, 2.4, 1.1, 0xd6a21f);
  DR(48, 6);
  DR(49, 6.9);
  DR(26.5, 16);
  // exterior do galpão: tubulações, poste, tanque, placas
  I("pipe", 53, 5, 8, 20, 1, 1, Math.PI / 2);
  I("pipe", 38, 4.2, 19.7, 26, 1, 1, 0);
  I("pole", 30, 4.5, 24, 0.25, 9, 0.25);
  I("lamp", 30, 9, 24, 1.4, 0.25, 0.6);
  I("pole", -26, 4.5, 48, 0.25, 9, 0.25);
  I("lamp", -26, 9, 48, 1.4, 0.25, 0.6);
  TKK(55, 32);
  TKK(55, 36);
  sign(
    "BLACK SECTOR",
    s * 38,
    5.2,
    s * 19.5,
    s > 0 ? 0 : Math.PI,
    9,
    1.8,
    "#f0a82c",
    "#14171b",
  );
  sign(
    "BLACK SECTOR",
    s * -36,
    3.2,
    s * (52 - 0.4),
    s > 0 ? Math.PI : 0,
    6,
    1.2,
    "#f0a82c",
    "#14171b",
  );
  B("m", 38, 8, 0.5, 0.5, 5, 0x333333, 7, 0);
  sign(s > 0 ? "B" : "A", s * 38, 12.4, s * 8, 0, 5, 3.6, "#f0a82c", "#14171b");
  sign(
    s > 0 ? "B" : "A",
    s * 38,
    12.4,
    s * 8,
    Math.PI / 2,
    5,
    3.6,
    "#f0a82c",
    "#14171b",
  );
  decal(s > 0 ? "B" : "A", s * 38, s * 8, 9);
}
function nav() {
  const N = GN * GN,
    cx = (i) => (i % GN) * 2 - 64,
    cz = (i) => ((i / GN) | 0) * 2 - 64;
  OK = new Uint8Array(N);
  HG = new Float32Array(N);
  SF = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const x = cx(i),
      z = cz(i),
      hit = bx.filter(
        (b) =>
          x > b.x0 - 0.45 &&
          x < b.x1 + 0.45 &&
          z > b.z0 - 0.45 &&
          z < b.z1 + 0.45,
      );
    let h = 0;
    for (const b of hit)
      if (b.h <= 5.2 && (b.y0 < 1 || b.h - b.y0 <= 0.5)) h = Math.max(h, b.h);
    SF[i] = hit.some((b) => b.st) ? 1 : 0;
    OK[i] =
      !hit.some((b) => b.h > h + 0.55 && b.y0 < h + 1.7) &&
      Math.abs(x) < 61 &&
      Math.abs(z) < 61
        ? 1
        : 0;
    HG[i] = h;
  }
  const q = [cid(0, 52)],
    cl3 = new Uint8Array(N);
  SEEN = cl3;
  cl3[q[0]] = 1;
  while (q.length) {
    const i = q.pop(),
      x = i % GN,
      z = (i / GN) | 0;
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx,
          nz = z + dz;
        if ((!dx && !dz) || nx < 0 || nz < 0 || nx >= GN || nz >= GN) continue;
        const j = nz * GN + nx;
        if (!OK[j] || cl3[j] || !lk(i, j)) continue;
        if (dx && dz && (!OK[z * GN + nx] || !OK[nz * GN + x])) continue;
        cl3[j] = 1;
        q.push(j);
      }
  }
  RC = [];
  for (let i = 0; i < N; i++)
    if (cl3[i] && !SF[i]) RC.push({ x: cx(i), z: cz(i) });
}
const lk = (i, j) => {
    const d = Math.abs(HG[i] - HG[j]),
      a = SF[i],
      b = SF[j];
    return (
      d <= 0.5 ||
      (a && b && d <= 2.2) ||
      ((a || b) && d <= 1) ||
      ((a || b) && d <= 1.5 && Math.min(HG[i], HG[j]) < 0.2)
    );
  },
  cid = (x, z) =>
    cl(Math.floor((z + 65) / 2), 0, GN - 1) * GN +
    cl(Math.floor((x + 65) / 2), 0, GN - 1);
function near(s) {
  const x = s % GN,
    z = (s / GN) | 0;
  for (let r = 1; r < 3; r++)
    for (let dz = -r; dz <= r; dz++)
      for (let dx = -r; dx <= r; dx++) {
        const nx = x + dx,
          nz = z + dz;
        if (nx >= 0 && nz >= 0 && nx < GN && nz < GN && OK[nz * GN + nx])
          return nz * GN + nx;
      }
  return -1;
}
function astar(a, b) {
  let s = cid(a.x, a.z),
    t = cid(b.x, b.z);
  if (!OK[s]) s = near(s);
  if (!OK[t]) t = near(t);
  if (s < 0 || t < 0) return null;
  const N = GN * GN,
    g = new Float32Array(N).fill(1e9),
    pr = new Int32Array(N).fill(-1),
    dn = new Uint8Array(N),
    hp = [[0, s]];
  g[s] = 0;
  const up = (k) => {
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (hp[p][0] <= hp[k][0]) break;
        [hp[p], hp[k]] = [hp[k], hp[p]];
        k = p;
      }
    },
    dw = () => {
      let k = 0;
      for (;;) {
        const l = 2 * k + 1,
          r = l + 1;
        let m = k;
        if (l < hp.length && hp[l][0] < hp[m][0]) m = l;
        if (r < hp.length && hp[r][0] < hp[m][0]) m = r;
        if (m == k) break;
        [hp[m], hp[k]] = [hp[k], hp[m]];
        k = m;
      }
    };
  while (hp.length) {
    const top = hp[0],
      last = hp.pop();
    if (hp.length) {
      hp[0] = last;
      dw();
    }
    const i = top[1];
    if (dn[i]) continue;
    dn[i] = 1;
    if (i == t) break;
    const x = i % GN,
      z = (i / GN) | 0;
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = x + dx,
          nz = z + dz;
        if (nx < 0 || nz < 0 || nx >= GN || nz >= GN) continue;
        const j = nz * GN + nx;
        if (!OK[j] || dn[j] || !lk(i, j)) continue;
        if (dx && dz && (!OK[z * GN + nx] || !OK[nz * GN + x])) continue;
        const c = g[i] + (dx && dz ? 1.41 : 1);
        if (c < g[j]) {
          g[j] = c;
          pr[j] = i;
          hp.push([c + Math.hypot(nx - (t % GN), nz - ((t / GN) | 0)), j]);
          up(hp.length - 1);
        }
      }
  }
  if (pr[t] < 0 && s != t) return null;
  const o = [];
  for (let i = t; i >= 0; i = pr[i])
    o.push({ x: (i % GN) * 2 - 64, z: ((i / GN) | 0) * 2 - 64 });
  return o.reverse();
}
function route(u, x, z) {
  u.pa = astar(u.p, { x, z });
  u.pi = 0;
  u.pg = { x, z };
}
function rwp(u) {
  if (S.mode === 3 && u.order) {
    u.wp = u.order;
    route(u, u.wp.x, u.wp.z);
    return;
  }
  let c;
  for (let i = 0; i < 8; i++) {
    c = RC[(rnd() * RC.length) | 0];
    if (u.t ? c.z > -12 : c.z < 12) break;
  }
  u.wp = { x: c.x, z: c.z };
  route(u, c.x, c.z);
}
function mkMM() {
  MM = cv2(260, 260, (c) => {
    c.fillStyle = "#ffffff10";
    c.fillRect(0, 0, 260, 260);
    for (const b of bx) {
      if (b.y0 > 2.5) continue;
      c.fillStyle =
        b.h > 3.4 ? "#ffffffb0" : b.h > 1.8 ? "#ffffff66" : "#ffffff3a";
      c.fillRect(
        (b.x0 + 65) * 2,
        (b.z0 + 65) * 2,
        Math.max(2, (b.x1 - b.x0) * 2),
        Math.max(2, (b.z1 - b.z0) * 2),
      );
    }
    c.font = "700 24px Rajdhani,Arial";
    c.textAlign = "center";
    c.fillStyle = "#f0a82c";
    c.fillText("A", 54, 122);
    c.fillText("B", 206, 154);
  });
}
function env() {
  WT.value = GT;
  if (!DU.visible) return;
  const a = DU.geometry.attributes.position,
    p = a.array,
    c = cam.position;
  for (let i = 0; i < 180; i++) {
    p[i * 3] =
      ((((DP[i * 3] * 40 + GT * (0.5 + (i % 4) * 0.25)) % 40) + 40) % 40) -
      20 +
      c.x;
    p[i * 3 + 1] =
      ((DP[i * 3 + 1] * 10 + GT * (0.12 + (i % 3) * 0.05)) % 10) + c.y - 3;
    p[i * 3 + 2] =
      ((((DP[i * 3 + 2] * 40 + GT * 0.3) % 40) + 40) % 40) - 20 + c.z;
  }
  a.needsUpdate = true;
}
function mkMap() {
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.camera.left = sun.shadow.camera.bottom = -80;
  sun.shadow.camera.right = sun.shadow.camera.top = 80;
  sun.shadow.camera.far = 260;
  sun.position.set(60, 90, 40);
  sun.intensity = 1.4;
  sc.background = new THREE.Color(0xc9d3d8);
  sc.fog = new THREE.Fog(0xc9d3d8, 50, 420);
  cam.far = 700;
  cam.updateProjectionMatrix();
  const sk = cv2(512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#3f78b8");
    g.addColorStop(0.55, "#9cc3e0");
    g.addColorStop(1, "#d8dfe0");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const cx = rnd() * w,
        cy = 40 + rnd() * 110,
        r = 14 + rnd() * 34,
        q = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      q.addColorStop(0, "rgba(255,255,255,.55)");
      q.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = q;
      x.save();
      x.translate(cx, cy);
      x.scale(2.2, 0.7);
      x.translate(-cx, -cy);
      x.fillRect(cx - r, cy - r, r * 2, r * 2);
      x.restore();
    }
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(450, 24, 12),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(sk),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  dome.renderOrder = -1;
  sc.add(dome);
  const ML = [];
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2,
      r = 190 + rr() * 30,
      h = 30 + rr() * 45,
      w = 28 + rr() * 30;
    ML.push([Math.cos(a) * r, h / 2 - 3, Math.sin(a) * r, w, h, w, rr() * 3]);
  }
  inst(
    new THREE.ConeGeometry(1, 1, 6),
    new THREE.MeshLambertMaterial({ color: 0x6d7983 }),
    ML,
    0,
  );
  addBox("d", 0, 0, 520, 520, 0.4, -0.4, 0xffffff, 0);
  addBox("c", 0, 0, 48, 48, 0.08, 0, 0xb9b5ab, 0);
  addBox("a", 0, 0, 14, 124, 0.05, 0, 0xffffff, 0);
  RD.push([-7, -62, 7, 62], [-24, -24, 24, 24]);
  for (const [x, z, w, d] of [
    [0, -62.5, 126, 1.5],
    [0, 62.5, 126, 1.5],
    [-62.5, 0, 1.5, 126],
    [62.5, 0, 1.5, 126],
  ])
    addBox("s", x, z, w, d, 7, 0, 0xb8bcbe);
  // torre central (acesso pelas escadas laterais) e logotipo
  addBox("c", 0, 0, 10, 10, 4.2, 0, 0xcfcbc2);
  for (const [x, z, w, d] of [
    [0, -4.9, 10, 0.3],
    [0, 4.9, 10, 0.3],
  ])
    addBox("c", x, z, w, d, 0.9, 4.2, 0xbab6ac, 2);
  sign("BLACK SECTOR", 0, 2.4, 5.06, 0, 7, 1.4, "#f0a82c", "#14171b");
  sign("BLACK SECTOR", 0, 2.4, -5.06, Math.PI, 7, 1.4, "#f0a82c", "#14171b");
  if (S.map === 0) {
    H(1);
    H(-1);
  } else buildDistrict(S.map);
  flush();
  const BX = new THREE.BoxGeometry(1, 1, 1),
    CY = new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
    PI = new THREE.CylinderGeometry(0.18, 0.18, 1, 8);
  PI.rotateZ(Math.PI / 2);
  inst(
    BX,
    new THREE.MeshStandardMaterial({
      color: 0x5b6064,
      metalness: 0.25,
      roughness: 0.6,
    }),
    IL.post,
  );
  inst(
    PI,
    new THREE.MeshStandardMaterial({
      color: 0x6a5a4a,
      metalness: 0.3,
      roughness: 0.5,
    }),
    IL.pipe,
  );
  inst(
    CY,
    new THREE.MeshStandardMaterial({
      color: 0x4a4f52,
      metalness: 0.25,
      roughness: 0.6,
    }),
    IL.pole,
  );
  inst(BX, new THREE.MeshBasicMaterial({ color: 0xfff2c0 }), IL.lamp, 0);
  inst(
    CY,
    new THREE.MeshStandardMaterial({
      color: 0x2f5f7a,
      metalness: 0.4,
      roughness: 0.55,
    }),
    IL.drum,
  );
  inst(
    CY,
    new THREE.MeshStandardMaterial({
      color: 0x9a9a94,
      metalness: 0.25,
      roughness: 0.5,
    }),
    IL.tank,
  );
  // vegetação seca com vento, pedras
  const gt = new THREE.CanvasTexture(
      cv2(64, 64, (x) => {
        for (let i = 0; i < 9; i++) {
          x.fillStyle = `rgb(${(150 + rnd() * 60) | 0},${(130 + rnd() * 40) | 0},70)`;
          const b0 = 6 + i * 6;
          x.beginPath();
          x.moveTo(b0 - 2, 64);
          x.lineTo(b0 + 2, 64);
          x.lineTo(b0 + rnd() * 10 - 5, 6 + rnd() * 26);
          x.fill();
        }
      }),
    ),
    gm = new THREE.MeshLambertMaterial({
      map: gt,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
  gm.onBeforeCompile = (sh) => {
    sh.uniforms.uT = WT;
    sh.vertexShader =
      "uniform float uT;\n" +
      sh.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n transformed.x+=sin(uT*1.8+instanceMatrix[3].x*.7+instanceMatrix[3].z*.5)*.14*position.y;",
      );
  };
  const gg = new THREE.PlaneGeometry(0.9, 1);
  gg.translate(0, 0.5, 0);
  const GL = [],
    GL2 = [],
    RL = [];
  for (let i = 0; i < 900 && GL.length < 380; i++) {
    const x = (rr() - 0.5) * 124,
      z = (rr() - 0.5) * 124;
    if (
      !free(x, z, 0.6) ||
      RD.some(
        (r) =>
          x > r[0] - 0.5 && x < r[2] + 0.5 && z > r[1] - 0.5 && z < r[3] + 0.5,
      )
    )
      continue;
    const s = 0.8 + rr() * 0.9,
      r = rr() * 3;
    GL.push([x, 0, z, s, s, s, r]);
    GL2.push([x, 0, z, s, s, s, r + Math.PI / 2]);
  }
  for (let i = 0; i < 300 && RL.length < 60; i++) {
    const x = (rr() - 0.5) * 124,
      z = (rr() - 0.5) * 124;
    if (
      !free(x, z, 1.2) ||
      RD.some((r) => x > r[0] && x < r[2] && z > r[1] && z < r[3])
    )
      continue;
    const s = 0.3 + rr() * 0.7;
    RL.push([x, s * 0.4, z, s * 1.3, s, s, rr() * 3]);
  }
  VEG.push(inst(gg, gm, GL, 0), inst(gg, gm, GL2, 0));
  inst(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({
      color: 0x7a746a,
      roughness: 1,
      flatShading: true,
    }),
    RL,
  );
  const N = 180,
    pg = new THREE.BufferGeometry();
  DP = new Float32Array(N * 3).map(() => rnd());
  pg.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(N * 3), 3),
  );
  DU = new THREE.Points(
    pg,
    new THREE.PointsMaterial({
      color: 0xffe6b8,
      size: 0.13,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
  );
  DU.frustumCulled = false;
  sc.add(DU);
  VEG.push(DU);
  mkMM();
  nav();
}
function free(x, z, m) {
  return !bx.some(
    (b) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m,
  );
}
function rayBox(o, d, mx) {
  let best = mx;
  for (const b of bx) {
    if (b.nr) continue;
    let t0 = 0,
      t1 = best;
    for (const [a, lo, hi] of [
      [0, b.x0, b.x1],
      [1, b.y0, b.h],
      [2, b.z0, b.z1],
    ]) {
      const oa = a == 0 ? o.x : a == 1 ? o.y : o.z,
        da = a == 0 ? d.x : a == 1 ? d.y : d.z;
      if (Math.abs(da) < 1e-9) {
        if (oa < lo || oa > hi) {
          t0 = 2e9;
          break;
        }
        continue;
      }
      let ta = (lo - oa) / da,
        tb = (hi - oa) / da;
      if (ta > tb) {
        const q = ta;
        ta = tb;
        tb = q;
      }
      t0 = Math.max(t0, ta);
      t1 = Math.min(t1, tb);
      if (t0 > t1) break;
    }
    if (t0 <= t1 && t0 < best) best = t0;
  }
  return best;
}
