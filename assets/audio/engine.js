const tracks = {
  menu: "@asset:assets/audio/doca-fria.mp3@",
  wind: "@asset:assets/audio/vento.mp3@",
  entry: "@asset:assets/audio/entrada.mp3@",
  zone: "@asset:assets/audio/zona.mp3@",
  end: "@asset:assets/audio/fim.mp3@",
};
const players = {};
let unlocked = false;
function track(key, loop, level) {
  if (!unlocked || S.vol <= 0) return;
  const a = players[key] || (players[key] = new Audio(tracks[key]));
  a.loop = loop;
  a.volume = S.vol * level;
  if (!loop) a.currentTime = 0;
  a.play().catch(() => {});
}
function music(inMenu) {
  if (inMenu) {
    players.wind?.pause();
    track("menu", true, 0.48);
  } else {
    players.menu?.pause();
    if (!over || playing || $("#menu").style.display !== "none")
      track("wind", true, 0.55);
  }
}
addEventListener(
  "pointerdown",
  () => {
    unlocked = true;
    if (!playing) music(true);
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      AC.resume().catch(() => {});
    } catch {}
  },
  { once: true },
);
function soundPulse(pos, frequency, length, level, noisy, decay) {
  if (!AC || S.vol <= 0) return;
  const c = AC,
    t = c.currentTime,
    g = c.createGain();
  g.gain.setValueAtTime(Math.max(0.001, S.vol * level), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  let output = g;
  if (pos && P) {
    const pn = c.createPanner();
    pn.panningModel = "HRTF";
    pn.distanceModel = "inverse";
    pn.refDistance = 5;
    pn.maxDistance = 120;
    const delta = pos
      .clone()
      .sub(cam.position)
      .applyQuaternion(cam.quaternion.clone().invert());
    pn.setPosition(delta.x, delta.y, delta.z);
    g.connect(pn);
    output = pn;
  }
  output.connect(c.destination);
  let src, filter;
  if (noisy) {
    if (!NB) {
      NB = c.createBuffer(1, c.sampleRate * 0.8, c.sampleRate);
      const data = NB.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = rnd() * 2 - 1;
    }
    src = c.createBufferSource();
    src.buffer = NB;
    filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(frequency, t);
    filter.frequency.exponentialRampToValueAtTime(decay, t + length);
    src.connect(filter);
    filter.connect(g);
  } else {
    src = c.createOscillator();
    src.frequency.setValueAtTime(frequency, t);
    src.frequency.exponentialRampToValueAtTime(decay, t + length);
    src.connect(g);
  }
  src.onended = () => {
    src.disconnect();
    filter?.disconnect();
    g.disconnect();
    if (output !== g) output.disconnect();
  };
  src.start(t);
  src.stop(t + length);
}
function weaponSound(id, p) {
  const [f, l, b] = [
    [2900, 0.185, 138],
    [4100, 0.11, 103],
    [1850, 0.43, 172],
    [1300, 0.31, 91],
    [3250, 0.135, 196],
  ][id];
  soundPulse(p, f, l, 0.82, true, 120);
  soundPulse(p, b, l * 0.8, 0.44, false, 38);
}
function reloadSound() {
  soundPulse(null, 3600, 0.12, 0.37, true, 540);
  const serial = matchId;
  setTimeout(() => {
    if (playing && matchId === serial)
      soundPulse(null, 1850, 0.14, 0.4, true, 210);
  }, 320);
}
function playFoot(u) {
  const i = cid(u.p.x, u.p.z),
    hard = RD.some(
      (r) => u.p.x > r[0] && u.p.x < r[2] && u.p.z > r[1] && u.p.z < r[3],
    );
  const metal = u.p.y > 1 || SF[i],
    f = metal ? 3200 : hard ? 1050 : 540;
  soundPulse(u.p, f, metal ? 0.13 : 0.1, u.cr ? 0.1 : 0.19, true, 110);
  if (metal) soundPulse(u.p, 270, 0.095, 0.09, false, 140);
}
