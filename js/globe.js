// TalentBridge hero globe: a dotted Earth turned to the Gulf, with job routes arcing between cities.
// Three.js r170 (MIT), loaded only when the home hero is on screen.
import * as THREE from '../vendor/three.module.min.js';
import { LAND } from './land.js';

const BLUE = 0x0b4fff, INK = 0x232323;
const CITIES = {
  'Dubai': [25.2, 55.27], 'Abu Dhabi': [24.45, 54.38], 'Riyadh': [24.71, 46.68], 'Doha': [25.29, 51.53],
  'Kuwait City': [29.38, 47.99], 'Manama': [26.23, 50.59], 'Muscat': [23.59, 58.41], 'Jeddah': [21.49, 39.19], 'Dammam': [26.43, 50.1]
};
const ROUTES = [['Dubai','Riyadh'],['Doha','Dubai'],['Kuwait City','Manama'],['Muscat','Dubai'],['Jeddah','Riyadh'],['Abu Dhabi','Doha'],['Dammam','Kuwait City'],['Riyadh','Muscat']];

function v3(lat, lon, r = 1) {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

export function mount(el, counts = {}) {
  const small = matchMedia('(max-width: 900px)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer = null;
  const probe = document.createElement('canvas');
  const hasGL = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
  if (hasGL) try { renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { renderer = null; }
  if (!renderer || !renderer.getContext()) return mount2d(el, counts, small, still);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, small ? 1.78 : 1.92);
  const world = new THREE.Group(); scene.add(world);

  // round dot sprite
  const cv = document.createElement('canvas'); cv.width = cv.height = 32;
  const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(16, 16, 14, 0, Math.PI * 2); cx.fill();
  const dotTex = new THREE.CanvasTexture(cv);
  const mkPts = (arr, size, opacity) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ color: INK, size, map: dotTex, alphaTest: 0.4, transparent: true, opacity, sizeAttenuation: true, depthWrite: false })); };

  // ocean: a sparse even lattice over the whole sphere
  const N = small ? 5000 : 9000, sea = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = Math.PI * (3 - Math.sqrt(5)) * i;
    sea.push(Math.cos(t) * r, y, Math.sin(t) * r);
  }
  world.add(mkPts(sea, small ? 0.006 : 0.005, 0.12));

  // land: Natural Earth coastline sampled into dots (Africa, Arabia, Iran, India)
  const raw = Uint8Array.from(atob(LAND), c => c.charCodeAt(0));
  const ll = new Int16Array(raw.buffer), land = [];
  for (let i = 0; i < ll.length; i += 2) { const p = v3(ll[i] / 100, ll[i + 1] / 100, 1.001); land.push(p.x, p.y, p.z); }
  world.add(mkPts(land, small ? 0.0062 : 0.0072, 0.78));

  // a faint occluder so back dots read lighter
  world.add(new THREE.Mesh(new THREE.SphereGeometry(0.985, 48, 48), new THREE.MeshBasicMaterial({ color: 0xf0efe3, transparent: true, opacity: 0.72 })));

  // equator and tropic rings, very quiet
  { const pts = []; for (let i = 0; i <= 256; i++) pts.push(v3(23.44, i / 256 * 360 - 180, 1.002));
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.12 }))); }

  // city markers with a breathing ring
  const markers = [];
  const ringGeo = new THREE.RingGeometry(0.0058, 0.0074, 40);
  for (const [name, [la, lo]] of Object.entries(CITIES)) {
    const p = v3(la, lo, 1.004);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0036, 20), new THREE.MeshBasicMaterial({ color: BLUE }));
    dot.position.copy(p); dot.lookAt(p.clone().multiplyScalar(2)); world.add(dot);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2)); world.add(ring);
    markers.push({ name, p, ring, phase: Math.random() * Math.PI * 2 });
  }

  // routes: lifted bezier arcs, a faint full path plus a bright travelling segment
  const SEG = 90, arcs = [];
  ROUTES.forEach(([a, b], i) => {
    const A = v3(...CITIES[a], 1.004), B = v3(...CITIES[b], 1.004);
    const lift = 1 + A.distanceTo(B) * 0.42;
    const M = A.clone().add(B).normalize().multiplyScalar(lift);
    const curve = new THREE.QuadraticBezierCurve3(A, M, B), pts = curve.getPoints(SEG);
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    world.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.3 })));
    const run = new THREE.Line(g.clone(), new THREE.LineBasicMaterial({ color: BLUE }));
    run.geometry.setDrawRange(0, 0); world.add(run);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 16), new THREE.MeshBasicMaterial({ color: BLUE }));
    head.visible = false; world.add(head);
    arcs.push({ run, head, pts, t: -i * 0.55, speed: 0.32 + (i % 3) * 0.06 });
  });

  // labels: HTML pills that follow three cities
  const shown = Object.keys(CITIES).filter(n => counts[n] && ['Dubai','Riyadh','Doha'].includes(n)).slice(0, small ? 2 : 3);
  const labels = shown.map(n => {
    const l = document.createElement('span'); l.className = 'g-lab' + (['Riyadh','Doha'].includes(n) ? ' g-left' : '') + (n === 'Riyadh' ? ' g-down' : '');
    const b = document.createElement('b'); b.textContent = n + ' · ' + counts[n] + (counts[n] === 1 ? ' role' : ' roles'); l.appendChild(b);
    el.appendChild(l); return { n, l, p: markers.find(m => m.name === n).p };
  });

  // face the Gulf
  const base = { x: 0.43, y: -2.49 };
  world.rotation.set(base.x, base.y, 0);
  let mx = 0, my = 0, tx = 0, ty = 0;
  const onMove = e => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5); ty = ((e.clientY - r.top) / r.height - 0.5); };
  if (!small && !still) addEventListener('pointermove', onMove, { passive: true });

  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(el); size();

  const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  function placeLabels() {
    const w = el.clientWidth, h = el.clientHeight;
    for (const { l, p } of labels) {
      tmp.copy(p).applyMatrix4(world.matrixWorld);
      camDir.copy(camera.position).sub(tmp);
      const front = tmp.clone().normalize().dot(camDir.normalize()) > 0.15;
      tmp.project(camera);
      l.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * w}px, ${(-tmp.y * 0.5 + 0.5) * h}px)`;
      l.style.opacity = front ? 1 : 0;
    }
  }

  let raf = 0, last = performance.now(), time = 0, visible = true;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    world.rotation.y = base.y + Math.sin(time * 0.15) * 0.06 + mx * 0.12;
    world.rotation.x = base.x + my * 0.08;
    for (const m of markers) { const s = 1 + ((time * 0.8 + m.phase) % 1.6); m.ring.scale.setScalar(s); m.ring.material.opacity = Math.max(0, 0.7 - (s - 1) * 0.45); }
    for (const a of arcs) {
      a.t += dt * a.speed;
      const cyc = a.t % 2.4; // draw in, travel, rest
      if (a.t < 0 || cyc > 1.6) { a.run.geometry.setDrawRange(0, 0); a.head.visible = false; continue; }
      const k = Math.min(1, cyc), tail = Math.max(0, cyc - 0.6);
      const s = Math.floor(tail / 1 * SEG), e = Math.floor(k * SEG);
      a.run.geometry.setDrawRange(s, Math.max(0, e - s + 1));
      a.head.visible = cyc < 1; a.head.position.copy(a.pts[Math.min(SEG, e)]);
    }
    world.updateMatrixWorld(); renderer.render(scene, camera); placeLabels();
    if (visible && !still && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
  io.observe(el);
  const onVis = () => { if (!document.hidden && visible) start(); };
  document.addEventListener('visibilitychange', onVis);
  if (still) { for (const a of arcs) { a.t = 0.9; } }
  start();
  el.classList.add('globe-on');

  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); renderer.dispose(); };
}

// Fallback without WebGL: the same globe drawn on a 2D canvas.
function mount2d(el, counts, small, still) {
  const cv = document.createElement('canvas'); el.appendChild(cv);
  const ctx = cv.getContext('2d'); if (!ctx) { el.classList.add('globe-off'); return () => {}; }
  const raw = Uint8Array.from(atob(LAND), c => c.charCodeAt(0)), ll = new Int16Array(raw.buffer);
  const stepK = small ? 2 : 1, land = [];
  for (let i = 0; i < ll.length; i += 2 * stepK) land.push(v3(ll[i] / 100, ll[i + 1] / 100, 1.001));
  const sea = [], N = small ? 1800 : 3200;
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = Math.PI * (3 - Math.sqrt(5)) * i; sea.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r)); }
  const cities = Object.entries(CITIES).map(([n, [a, b]]) => ({ n, p: v3(a, b, 1.004), ph: Math.random() * 6 }));
  const arcs = ROUTES.map(([a, b], i) => { const A = v3(...CITIES[a], 1.004), B = v3(...CITIES[b], 1.004);
    const M = A.clone().add(B).normalize().multiplyScalar(1 + A.distanceTo(B) * 0.42);
    return { pts: new THREE.QuadraticBezierCurve3(A, M, B).getPoints(90), t: -i * 0.55, sp: 0.32 + (i % 3) * 0.06 }; });
  const shown = cities.filter(c => counts[c.n] && ['Dubai', 'Riyadh', 'Doha'].includes(c.n)).slice(0, small ? 2 : 3);
  const labs = shown.map(c => { const l = document.createElement('span'); l.className = 'g-lab' + (['Riyadh', 'Doha'].includes(c.n) ? ' g-left' : '') + (c.n === 'Riyadh' ? ' g-down' : '');
    const b = document.createElement('b'); b.textContent = c.n + ' · ' + counts[c.n] + (counts[c.n] === 1 ? ' role' : ' roles'); l.appendChild(b); el.appendChild(l); return { c, l }; });
  const D = small ? 1.78 : 1.92, F = 1 / Math.tan(16 * Math.PI / 180);
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; };
  const ro = new ResizeObserver(size); ro.observe(el); size();
  let rx = 0.43, ry = -2.49, time = 0, last = performance.now(), raf = 0, vis = true;
  const out = { x: 0, y: 0, z: 0, s: 0 };
  const proj = p => { const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const x1 = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy, y2 = p.y * cx - z1 * sx, z2 = p.y * sx + z1 * cx;
    const k = (H / 2) * F / (D - z2); out.x = W / 2 + x1 * k; out.y = H / 2 - y2 * k; out.z = z2; out.s = k; return out; };
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    ry = -2.49 + Math.sin(time * 0.15) * 0.06;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const hz = 1 / D;
    ctx.fillStyle = 'rgba(35,35,35,.12)'; for (const p of sea) { proj(p); if (out.z > hz) ctx.fillRect(out.x, out.y, 1.2, 1.2); }
    ctx.fillStyle = 'rgba(35,35,35,.7)'; const ds = small ? 1.6 : 1.5;
    for (const p of land) { proj(p); if (out.z > hz) ctx.fillRect(out.x - ds / 2, out.y - ds / 2, ds, ds); }
    ctx.lineWidth = 1;
    for (const a of arcs) {
      ctx.strokeStyle = 'rgba(11,79,255,.3)'; ctx.beginPath(); a.pts.forEach((p, i) => { proj(p); i ? ctx.lineTo(out.x, out.y) : ctx.moveTo(out.x, out.y); }); ctx.stroke();
      a.t += dt * a.sp; const cyc = a.t % 2.4; if (a.t < 0 || cyc > 1.6) continue;
      const e = Math.floor(Math.min(1, cyc) * 90), s0 = Math.floor(Math.max(0, cyc - 0.6) * 90);
      ctx.strokeStyle = '#0b4fff'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let i = s0; i <= e; i++) { proj(a.pts[i]); i > s0 ? ctx.lineTo(out.x, out.y) : ctx.moveTo(out.x, out.y); } ctx.stroke(); ctx.lineWidth = 1;
      if (cyc < 1) { proj(a.pts[e]); ctx.fillStyle = '#0b4fff'; ctx.beginPath(); ctx.arc(out.x, out.y, 3, 0, 7); ctx.fill(); }
    }
    for (const c of cities) { proj(c.p); if (out.z <= hz) continue; const r = 3 + ((time * 0.8 + c.ph) % 1.6) * 5;
      ctx.strokeStyle = `rgba(11,79,255,${Math.max(0, 0.7 - (r - 3) / 8)})`; ctx.beginPath(); ctx.arc(out.x, out.y, r, 0, 7); ctx.stroke();
      ctx.fillStyle = '#0b4fff'; ctx.beginPath(); ctx.arc(out.x, out.y, 2.6, 0, 7); ctx.fill(); }
    for (const { c, l } of labs) { proj(c.p); l.style.transform = `translate(${out.x}px, ${out.y}px)`; l.style.opacity = out.z > hz + 0.1 ? 1 : 0; }
    if (vis && !still && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) start(); }); io.observe(el);
  const onVis = () => { if (!document.hidden && vis) start(); }; document.addEventListener('visibilitychange', onVis);
  if (still) arcs.forEach(a => { a.t = 0.9; });
  start(); el.classList.add('globe-on');
  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); };
}
