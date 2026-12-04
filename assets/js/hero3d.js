/*
 * Hero centrepiece: the PRXY "Answer P" logo in 3D with sample-site "cards" (phones and
 * browsers for made-up local businesses) and a new-lead bubble in orbit.
 * Mouse/touch parallax, scroll-driven turn, paused off-screen, DPR cap 2.
 * No WebGL or prefers-reduced-motion: the static poster image shows instead.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

const hero = document.querySelector('.hero');
const stage = hero && hero.querySelector('[data-hero]');
const canvas = stage && stage.querySelector('.hero-canvas');
const posterMode = /[?&]poster\b/.test(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const fallback = () => { hero && hero.classList.add('is-poster'); };

function hasGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}


/* ---------- Sample-site screens drawn on canvas ---------- */
const SANS = '"Inter Tight", "Helvetica Neue", Arial, sans-serif';
const DISP = '"Archivo", "Arial Narrow", Arial, sans-serif';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; }
    else line = t;
  }
  ctx.fillText(line, x, y); return y;
}
function sampleTag(ctx, x, y, dark) {
  ctx.font = `600 20px ${SANS}`;
  const w = ctx.measureText('SAMPLE').width + 28;
  rr(ctx, x, y, w, 34, 17); ctx.fillStyle = dark ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.08)'; ctx.fill();
  ctx.fillStyle = dark ? 'rgba(255,255,255,.8)' : 'rgba(0,0,0,.6)'; ctx.fillText('SAMPLE', x + 14, y + 24);
}

function screen(kind) {
  const portrait = kind === 'roof' || kind === 'clean';
  const W = portrait ? 520 : 880, H = portrait ? 1040 : 580;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const pad = portrait ? 40 : 44;

  const P = {
    roof:   { bg: '#1d2a33', fg: '#f4f1ea', ac: '#f2b24a', name: 'Your Roofing Co.', h: 'Roof repair and replacement', p: 'Leaks, storm damage and new roofs.', b: 'Get a free quote' },
    clean:  { bg: '#eaf3f1', fg: '#13302b', ac: '#1f8a74', name: 'Sparkle Cleaning', h: 'Homes and offices, cleaned right', p: 'Tell us the size. We send a quote.', b: 'Get a quote' },
    barber: { bg: '#f3eee6', fg: '#1b1a18', ac: '#c2362b', name: 'Main St. Barbers', h: 'Book your next cut', p: 'Hours, prices and a way to book.', b: 'Call to book' },
    food:   { bg: '#2a1712', fg: '#f7eadd', ac: '#ff8a3d', name: 'Corner Kitchen', h: 'Open tonight', p: 'Hours, menu and directions.', b: 'See the menu' }
  }[kind];

  x.fillStyle = P.bg; x.fillRect(0, 0, W, H);
  const dark = kind === 'roof' || kind === 'food';

  if (!portrait) { // browser chrome
    x.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)'; x.fillRect(0, 0, W, 54);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { x.beginPath(); x.arc(30 + i * 26, 27, 8, 0, 7); x.fillStyle = col; x.fill(); });
    rr(x, 130, 14, W - 260, 26, 13); x.fillStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; x.fill();
  }
  const top = portrait ? 70 : 84;
  // header
  x.fillStyle = P.ac; rr(x, pad, top, 40, 40, 10); x.fill();
  x.fillStyle = P.fg; x.font = `700 26px ${SANS}`; x.fillText(P.name, pad + 54, top + 29);
  sampleTag(x, W - pad - 118, top + 3, dark);

  // illustration
  x.save();
  if (kind === 'roof') {
    const cx = W / 2, by = 420;
    x.strokeStyle = P.ac; x.lineWidth = 16; x.lineJoin = 'round'; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx - 190, by); x.lineTo(cx, by - 150); x.lineTo(cx + 190, by); x.stroke();
    x.strokeStyle = 'rgba(244,241,234,.35)'; x.lineWidth = 7;
    x.strokeRect(cx - 140, by + 10, 280, 150); x.strokeRect(cx - 30, by + 70, 60, 90);
    x.beginPath(); x.moveTo(cx + 90, by - 70); x.lineTo(cx + 90, by - 130); x.lineTo(cx + 125, by - 130); x.lineTo(cx + 125, by - 45); x.stroke();
  } else if (kind === 'clean') {
    const cx = W / 2, by = 260;
    x.fillStyle = P.ac; rr(x, cx - 70, by + 70, 140, 230, 30); x.fill();
    x.fillStyle = '#13302b'; rr(x, cx - 40, by, 80, 80, 12); x.fill();
    rr(x, cx - 10, by + 10, 120, 34, 10); x.fill();
    x.fillStyle = 'rgba(255,255,255,.85)'; rr(x, cx - 46, by + 140, 92, 90, 14); x.fill();
    x.fillStyle = P.ac; [[150, 10], [180, 40], [170, -20], [205, 12]].forEach(([dx, dy], i) => { x.globalAlpha = .55 - i * .1; x.beginPath(); x.arc(cx + dx, by + 27 + dy, 9 - i, 0, 7); x.fill(); });
    x.globalAlpha = 1;
  } else if (kind === 'barber') {
    const px = W - 250, py = 110, pw = 74, ph = 360;
    x.fillStyle = '#1b1a18'; rr(x, px - 12, py - 18, pw + 24, 26, 8); x.fill(); rr(x, px - 12, py + ph - 8, pw + 24, 26, 8); x.fill();
    rr(x, px, py, pw, ph, 30); x.save(); x.clip();
    x.fillStyle = '#fff'; x.fillRect(px, py, pw, ph);
    for (let i = -6; i < 14; i++) {
      x.fillStyle = i % 2 ? P.ac : '#2c4e9b';
      x.beginPath(); x.moveTo(px, py + i * 40); x.lineTo(px + pw, py + i * 40 - 60); x.lineTo(px + pw, py + i * 40 - 40); x.lineTo(px, py + i * 40 + 20); x.fill();
    }
    x.restore();
  } else {
    const cx = W - 240, cy = 300;
    x.fillStyle = 'rgba(247,234,221,.12)'; x.beginPath(); x.arc(cx, cy, 150, 0, 7); x.fill();
    x.fillStyle = '#f7eadd'; x.beginPath(); x.arc(cx, cy, 112, 0, 7); x.fill();
    x.fillStyle = P.ac; x.beginPath(); x.arc(cx - 20, cy - 10, 44, 0, 7); x.fill();
    x.fillStyle = '#5f8a3a'; x.beginPath(); x.ellipse(cx + 40, cy + 30, 34, 18, -.5, 0, 7); x.fill();
    x.strokeStyle = 'rgba(247,234,221,.6)'; x.lineWidth = 8; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx - 200, cy - 90); x.lineTo(cx - 200, cy + 110); x.moveTo(cx + 200, cy - 90); x.lineTo(cx + 200, cy + 110); x.stroke();
  }
  x.restore();

  // headline, text, button
  x.fillStyle = P.fg;
  if (portrait) {
    x.font = `800 58px ${DISP}`; const yy = wrap(x, P.h, pad, 700, W - pad * 2, 60);
    x.globalAlpha = .7; x.font = `400 28px ${SANS}`; wrap(x, P.p, pad, yy + 54, W - pad * 2, 36); x.globalAlpha = 1;
    rr(x, pad, H - 150, W - pad * 2, 82, 41); x.fillStyle = P.ac; x.fill();
    x.fillStyle = dark ? '#1b1a18' : '#fff'; x.font = `700 30px ${SANS}`; x.textAlign = 'center'; x.fillText(P.b, W / 2, H - 98);
  } else {
    x.font = `800 74px ${DISP}`; const yy = wrap(x, P.h, pad, 240, 440, 74);
    x.globalAlpha = .7; x.font = `400 26px ${SANS}`; wrap(x, P.p, pad, yy + 50, 400, 34); x.globalAlpha = 1;
    rr(x, pad, yy + 100, 250, 68, 34); x.fillStyle = P.ac; x.fill();
    x.fillStyle = dark ? '#1b1a18' : '#fff'; x.font = `700 26px ${SANS}`; x.textAlign = 'center'; x.fillText(P.b, pad + 125, yy + 143);
  }
  return c;
}

function leadBubble() {
  const W = 760, H = 300, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  rr(x, 0, 0, W, H, 60); x.fillStyle = '#f7f6f2'; x.fill();
  x.fillStyle = '#ff5a1f'; x.beginPath(); x.arc(64, 70, 14, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,90,31,.25)'; x.beginPath(); x.arc(64, 70, 26, 0, 7); x.fill();
  x.fillStyle = '#3b3a37'; x.font = `600 26px ${SANS}`; x.fillText('NEW LEAD · JUST NOW', 104, 80);
  x.fillStyle = '#121211'; x.font = `800 64px ${DISP}`; x.fillText('Sam, (763) 555-0123', 48, 170);
  x.fillStyle = '#3b3a37'; x.font = `500 30px ${SANS}`; x.fillText('Storm damage on the roof. Wants a quote.', 48, 228);
  x.fillStyle = 'rgba(0,0,0,.4)'; x.font = `500 20px ${SANS}`; x.fillText('EXAMPLE', W - 140, 268);
  return c;
}

/* ---------- Scene ---------- */
async function start() {
  try { await Promise.all([document.fonts.load(`800 60px ${DISP}`), document.fonts.load(`600 26px ${SANS}`)]); } catch (e) {}

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: posterMode });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fallback(); });

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.PointLight(0xff6a2a, 40, 14, 2); rim.position.set(-3.2, 1.2, -2.5); scene.add(rim);
  const fill = new THREE.PointLight(0xffffff, 10, 12, 2); fill.position.set(2.5, -2.5, 3); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const rig = new THREE.Group(); scene.add(rig);
  const spinner = new THREE.Group(); rig.add(spinner);

  // Core: the PRXY "Answer P" logo in 3D (a P whose bowl is a speech bubble, orange dot = the answer)
  const black = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0c, roughness: 0.22, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.1 });
  const bone = new THREE.MeshPhysicalMaterial({ color: 0xe6e2da, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 });
  const orange = new THREE.MeshPhysicalMaterial({ color: 0xff5a1f, roughness: 0.18, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.4, sheenColor: new THREE.Color(0xffb38a) });
  const U = 1 / 22, P = (x, y) => new THREE.Vector3((x - 53) * U, -(y - 50) * U, 0);
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const strokes = [
    [[28, 80], [28, 30], ...arc(36, 30, 8, Math.PI, Math.PI * 1.5, 10).slice(1), [58, 22], ...arc(58, 42, 20, -Math.PI / 2, Math.PI / 2, 28).slice(1), [44, 62], [28, 76]]
  ];
  const core = new THREE.Group();
  const TR = 5.2 * U;
  strokes.forEach((pts) => {
    const path = new THREE.CurvePath();
    for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(P(...pts[i - 1]), P(...pts[i])));
    core.add(new THREE.Mesh(new THREE.TubeGeometry(path, 420, TR, 32, false), bone));
    const joint = new THREE.SphereGeometry(TR, 32, 20);
    [pts[0], pts[1], [44, 62], pts[pts.length - 1]].forEach((q) => { const m = new THREE.Mesh(joint, bone); m.position.copy(P(...q)); core.add(m); });
  });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(6.6 * U, 48, 32), orange);
  dot.position.copy(P(56, 42)); dot.position.z = 0.05; core.add(dot);
  core.scale.setScalar(1.25);
  spinner.add(core);

  // Cards
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, aniso); return t; };
  const screenMat = (cv) => new THREE.MeshBasicMaterial({ map: tex(cv), toneMapped: false });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 1, roughness: 0.06, transparent: true, opacity: 0.16, depthWrite: false });

  function device(cv, w, h, bezel) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(w + bezel * 2, h + bezel * 2, 0.07, 4, Math.min(w, h) * 0.12), black);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat(cv));
    face.position.z = 0.0375;
    const gl = new THREE.Mesh(face.geometry, glass); gl.position.z = 0.039;
    g.add(body, face, gl);
    return g;
  }

  const cards = [
    { obj: device(screen('roof'), 0.78, 1.56, 0.05), r: 2.55, a: 0.2, y: 0.35, sp: 1 },
    { obj: device(screen('barber'), 1.5, 0.99, 0.045), r: 2.7, a: 1.65, y: 0.85, sp: 1 },
    { obj: device(screen('clean'), 0.78, 1.56, 0.05), r: 2.6, a: 3.1, y: -0.5, sp: 1 },
    { obj: device(screen('food'), 1.5, 0.99, 0.045), r: 2.7, a: 4.55, y: -0.95, sp: 1 },
  ];
  const leadMat = new THREE.MeshBasicMaterial({ map: tex(leadBubble()), transparent: true, toneMapped: false });
  const lead = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.85), leadMat);
  const leadGroup = new THREE.Group(); leadGroup.add(lead); scene.add(leadGroup);
  cards.forEach((c) => scene.add(c.obj));

  // Floating bits
  const bits = [];
  const bitGeo = new RoundedBoxGeometry(0.2, 0.2, 0.2, 3, 0.05);
  const ballGeo = new THREE.SphereGeometry(0.1, 24, 16);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(i % 3 ? bitGeo : ballGeo, [orange, black, bone][i % 3]);
    const phi = Math.acos(1 - 2 * (i + 0.5) / 16), th = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 3.1 + (i % 4) * 0.25;
    m.userData = { base: new THREE.Vector3(Math.sin(phi) * Math.cos(th) * r, Math.cos(phi) * r * 0.75, Math.sin(phi) * Math.sin(th) * r * 0.7), ph: i * 1.7 };
    m.scale.setScalar(0.6 + (i % 5) * 0.18);
    scene.add(m); bits.push(m);
  }

  // Soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sx = sc.getContext('2d'); const gr = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(0.6, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.9; shadow.scale.set(1, 0.5, 1); scene.add(shadow);

  /* Layout: fit a sphere of radius R in the stage, centred a little high */
  const R = 3.35;
  let W = 1, H = 1, mobile = false;
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    mobile = W < 760 && !posterMode;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const vf = THREE.MathUtils.degToRad(camera.fov / 2);
    const hf = Math.atan(Math.tan(vf) * camera.aspect);
    const fitV = posterMode ? 0.98 : mobile ? 0.56 : 0.8;         // share of height the scene may use
    const dist = Math.max(R / Math.sin(vf) / fitV, R / Math.sin(hf) / (mobile ? 0.96 : 0.9));
    camera.position.set(0, 0, dist);
    // shift the projection so the centre sits where we want it on screen
    const cy = posterMode ? 0.5 : mobile ? 0.33 : 0.45;           // fraction from top
    camera.setViewOffset(W, H, 0, (0.5 - cy) * H, W, H);
    camera.updateProjectionMatrix();
    wake();
  }

  /* Input */
  let mx = 0, my = 0, tx = 0, ty = 0;
  const onPoint = (cx, cy) => { tx = (cx / innerWidth) * 2 - 1; ty = (cy / innerHeight) * 2 - 1; wake(); };
  addEventListener('pointermove', (e) => onPoint(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) onPoint(t.clientX, t.clientY); }, { passive: true });

  let prog = 0, progS = 0;
  const readScroll = () => {
    const r = hero.getBoundingClientRect();
    const run = Math.max(1, r.height - innerHeight);
    prog = Math.min(1, Math.max(0, -r.top / run));
    wake();
  };
  addEventListener('scroll', readScroll, { passive: true });

  let visible = true, raf = 0, last = performance.now(), t0 = last;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) wake(); }, { rootMargin: '100px' }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(layout).observe(canvas);
  function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); }

  const camPos = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  const introDur = 1800;

  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = posterMode ? 4 : (now - t0) / 1000;
    const k = 1 - Math.exp(-dt * 4);
    mx += (tx - mx) * k; my += (ty - my) * k;
    progS += (prog - progS) * (1 - Math.exp(-dt * 6));
    const p = posterMode ? 0 : progS;
    const ie = posterMode ? 1 : 1 - Math.pow(1 - Math.min(1, (now - t0) / introDur), 4);

    // rig: parallax + scroll turn
    rig.rotation.y = mx * 0.32 + p * 1.1 + (1 - ie) * -0.8;
    rig.rotation.x = my * 0.16 + p * 0.25;
    rig.scale.setScalar(0.85 + 0.15 * ie + p * 0.12);
    spinner.rotation.y = Math.sin(t * 0.45) * 0.38;
    spinner.rotation.x = Math.sin(t * 0.3) * 0.08;
    dot.scale.setScalar(1 + Math.sin(t * 2.2) * 0.06);

    camera.getWorldPosition(camPos);
    // cards orbit, spread out on scroll, and turn to face the viewer
    const spread = 1 + p * 0.35;
    cards.forEach((c, i) => {
      const a = c.a + t * 0.16 + p * 1.6;
      const r = c.r * spread * (mobile ? 0.92 : 1);
      const pos = new THREE.Vector3(Math.cos(a) * r, c.y + Math.sin(t * 0.8 + i) * 0.08, Math.sin(a) * r * 0.55);
      pos.applyEuler(rig.rotation).multiplyScalar(rig.scale.x);
      c.obj.position.copy(pos);
      m4.lookAt(camPos, pos, up); q.setFromRotationMatrix(m4);
      c.obj.quaternion.slerp(q, posterMode ? 1 : 0.12);
      c.obj.rotateY(Math.sin(t * 0.6 + i) * 0.003);
      c.obj.scale.setScalar(ie * (mobile ? 0.95 : 1));
    });
    // lead bubble: drifts in front of the core, lifts forward as you scroll
    const lp = new THREE.Vector3(mobile ? 0.15 : 1.25, (mobile ? -1.45 : -1.45) + Math.sin(t * 1.1) * 0.06 + p * 0.5, 2.2 + p * 0.9);
    leadGroup.position.copy(lp);
    m4.lookAt(camPos, lp, up); q.setFromRotationMatrix(m4); leadGroup.quaternion.slerp(q, posterMode ? 1 : 0.15);
    const ls = Math.max(0, Math.min(1, ((now - t0) - 1100) / 700));
    leadGroup.scale.setScalar(posterMode ? 1 : (1 - Math.pow(1 - ls, 3)) * (mobile ? 0.95 : 1));

    bits.forEach((b) => {
      const u = b.userData;
      b.position.copy(u.base).multiplyScalar(spread).applyEuler(rig.rotation);
      b.position.y += Math.sin(t * 0.9 + u.ph) * 0.12;
      b.rotation.set(t * 0.4 + u.ph, t * 0.3, 0);
    });
    shadow.material.opacity = 0.9 - p * 0.5;

    renderer.render(scene, camera);
    if (!hero.classList.contains('is-ready')) { hero.classList.add('is-ready'); window.__heroReady = true; }
    if (!posterMode) wake();
  }

  layout(); readScroll();
  renderer.compile(scene, camera);
  wake();
}

if (!canvas) { /* nothing to do */ }
else if ((reduce.matches && !posterMode) || !hasGL()) fallback();
else start().catch((e) => { console.warn('hero3d', e); fallback(); });
