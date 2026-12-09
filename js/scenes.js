// Three small motion graphics for the home page, built on js/motion.js.
// network: a CV finding its way to a role through a web of skills (AI tools card)
// journey: the four steps of the seeker journey on a ring (How it works card)
// radar:   a sweep that lights up new roles (Latest jobs header)
import { mountScene } from './motion.js';

let dotTex = null;
function dot(THREE) {
  if (dotTex) return dotTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.55, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.beginPath(); g.arc(32, 32, 32, 0, 7); g.fill();
  dotTex = new THREE.CanvasTexture(c); return dotTex;
}
const mat = (THREE, color, opacity) => new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
const ball = (THREE, r, color, opacity = 1) => new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
function circle(THREE, r, n = 64) { const a = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; a.push(Math.cos(t) * r, Math.sin(t) * r, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); return g; }
// a small seeded random so the layout is the same on every visit
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

// 1. CV-to-role matching network
function network({ THREE, scene, camera, label, small, aspect }) {
  camera.position.set(0, 0, 9.2); // narrow lens so the wide strip has no edge stretch
  const X = Math.max(1.2, Math.min(5.4, 1.45 * aspect - .45)), R = rng(7), N = Math.round(Math.max(22, Math.min(70, X * 13))), grp = new THREE.Group(); scene.add(grp);
  const base = [], ph = [];
  for (let i = 0; i < N; i++) { base.push(new THREE.Vector3((R() * 2 - 1) * X, (R() * 2 - 1) * .8, (R() * 2 - 1) * .6)); ph.push([R() * 6.3, R() * 6.3, .35 + R() * .4]); }
  base[0].set(-X, -.25, .2); base[1].set(X, .25, .2); // 0 = Your CV, 1 = Role
  const edges = [], adj = base.map(() => []);
  const link = (i, j) => { if (!adj[i].includes(j)) { adj[i].push(j); adj[j].push(i); edges.push([i, j]); } };
  for (let i = 0; i < N; i++) base.map((p, j) => [p.distanceTo(base[i]), j]).filter(([d, j]) => j !== i && d < 1.1).sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, j]) => link(i, j));
  // join any separate clusters to the main one by their closest pair, so CV and Role always connect
  for (;;) { const seen = new Set([0]), q = [0]; while (q.length) for (const j of adj[q.shift()]) if (!seen.has(j)) { seen.add(j); q.push(j); }
    if (seen.size === N) break; let best = [1e9, 0, 0];
    for (const i of seen) for (let j = 0; j < N; j++) if (!seen.has(j)) { const d = base[i].distanceTo(base[j]); if (d < best[0]) best = [d, i, j]; }
    link(best[1], best[2]); }
  const pos = base.map(p => p.clone());
  const pts = new THREE.BufferGeometry(); pts.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  grp.add(new THREE.Points(pts, new THREE.PointsMaterial({ color: 0xffffff, size: .075, map: dot(THREE), transparent: true, opacity: .9, depthWrite: false })));
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3));
  grp.add(new THREE.LineSegments(eg, mat(THREE, 0xffffff, .22)));
  const hub = [ball(THREE, .075, 0xffffff), ball(THREE, .075, 0xffffff)]; hub.forEach(b => grp.add(b));
  const halo = [0, 1].map(() => { const l = new THREE.LineLoop(circle(THREE, .15, 40), mat(THREE, 0xffffff, .6)); grp.add(l); return l; });
  // the lit path: a polyline through the chosen nodes, drawn in over time
  const MAXP = 12, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3));
  const pl = new THREE.Line(pg, mat(THREE, 0xffffff, 1)); pl.userData.w = 2; grp.add(pl);
  const head = ball(THREE, .045, 0xffffff); grp.add(head);
  const lit = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffffff, size: .14, map: dot(THREE), transparent: true, opacity: 1, depthWrite: false }));
  lit.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3)); grp.add(lit);
  const lCv = label('Your CV', 'mx-l'), lRole = label('Role · 92% match', 'mx-r');
  let path = [0, 1], tPath = 0;
  function pick() { // breadth-first search from CV to Role, neighbours shuffled so the route changes
    const prev = new Array(N).fill(-1), seen = new Set([0]), q = [0];
    while (q.length) { const i = q.shift(); if (i === 1) break; const nb = adj[i].slice().sort(() => Math.random() - .5); for (const j of nb) if (!seen.has(j)) { seen.add(j); prev[j] = i; q.push(j); } }
    const p = []; for (let i = 1; i !== -1; i = prev[i]) p.unshift(i); path = p[0] === 0 ? p.slice(0, MAXP) : [0, 1];
  }
  pick();
  const tmp = new THREE.Vector3(), cam = new THREE.Vector3();
  return (t, dt) => {
    for (let i = 0; i < N; i++) { const [a, b, s] = ph[i], k = i < 2 ? .25 : 1; pos[i].set(base[i].x + Math.sin(t * s + a) * .07 * k, base[i].y + Math.cos(t * s * .9 + b) * .06 * k, base[i].z + Math.sin(t * s * .7 + b) * .08 * k); pts.attributes.position.setXYZ(i, pos[i].x, pos[i].y, pos[i].z); }
    pts.attributes.position.needsUpdate = true;
    edges.forEach(([i, j], k) => { eg.attributes.position.setXYZ(k * 2, pos[i].x, pos[i].y, pos[i].z); eg.attributes.position.setXYZ(k * 2 + 1, pos[j].x, pos[j].y, pos[j].z); });
    eg.attributes.position.needsUpdate = true;
    grp.rotation.y = Math.sin(t * .25) * .35 / Math.max(1, X / 2); grp.rotation.x = Math.sin(t * .18) * .12;
    hub[0].position.copy(pos[0]); hub[1].position.copy(pos[1]);
    camera.getWorldPosition(cam);
    halo.forEach((h, i) => { h.position.copy(pos[i]); h.quaternion.copy(grp.quaternion).invert(); const s = 1 + Math.sin(t * 2.2 + i * 3) * .18; h.scale.setScalar(s); h.material.opacity = .65 - (s - 1) * 1.5; });
    // run the pulse: 2.4s to draw the path, a short hold, then fade and pick a new route
    tPath += dt; const L = path.length - 1, run = Math.min(1, tPath / (1.4 + L * .15)) * L;
    const n = Math.floor(run), f = run - n;
    for (let k = 0; k <= Math.min(n, L); k++) { const p = pos[path[k]]; pg.attributes.position.setXYZ(k, p.x, p.y, p.z); lit.geometry.attributes.position.setXYZ(k, p.x, p.y, p.z); }
    if (n < L) { tmp.copy(pos[path[n]]).lerp(pos[path[n + 1]], f); pg.attributes.position.setXYZ(n + 1, tmp.x, tmp.y, tmp.z); head.position.copy(tmp); } else head.position.copy(pos[1]);
    pg.setDrawRange(0, Math.min(n + 2, L + 1)); lit.geometry.setDrawRange(0, Math.min(n + 1, L + 1));
    pg.attributes.position.needsUpdate = true; lit.geometry.attributes.position.needsUpdate = true;
    const D = 1.4 + L * .15, fade = tPath > D + 1 ? Math.max(0, 1 - (tPath - D - 1) / .6) : 1;
    pl.material.opacity = fade; lit.material.opacity = fade; head.material.opacity = n < L ? 1 : fade;
    if (tPath > D + 1.8) { tPath = 0; pick(); }
    grp.updateMatrixWorld();
    lCv.pos.copy(pos[0]).applyMatrix4(grp.matrixWorld); lRole.pos.copy(pos[1]).applyMatrix4(grp.matrixWorld);
    lRole.l.classList.toggle('hit', n >= L && fade > .5);
  };
}

// 2. Journey ring: Find, Shortlist, Apply, Track
function journey({ THREE, scene, camera, label, small }) {
  camera.position.set(0, 0, small ? 3.9 : 3.55);
  const grp = new THREE.Group(); grp.rotation.x = -1.08; scene.add(grp);
  const R = 1.2;
  grp.add(new THREE.LineLoop(circle(THREE, R, 128), mat(THREE, 0xffffff, .28)));
  grp.add(new THREE.LineLoop(circle(THREE, R * .62, 96), mat(THREE, 0xffffff, .08)));
  const ticks = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; ticks.push(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05, 0, Math.cos(a) * R * 1.09, Math.sin(a) * R * 1.09, 0); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3)); grp.add(new THREE.LineSegments(tg, mat(THREE, 0xffffff, .14)));
  const names = ['Find', 'Shortlist', 'Apply', 'Track'], st = [];
  names.forEach((nm, i) => {
    const a = Math.PI / 2 - i * Math.PI / 2 + Math.PI / 4, p = new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0);
    const core = ball(THREE, .06, 0xffffff, .55); core.position.copy(p); grp.add(core);
    const h = new THREE.LineLoop(circle(THREE, .13, 40), mat(THREE, 0x8fb0ff, 0)); grp.add(h);
    const lab = label(String(i + 1).padStart(2, '0') + ' ' + nm, 'mx-st'); st.push({ a, p, core, h, lab, glow: 0 });
  });
  // comet: head plus three trail lines of growing length and fading strength
  const head = ball(THREE, .055, 0x9db8ff); grp.add(head);
  const TR = 40, trails = [[14, .9, 2.5], [26, .45, 2], [TR, .18, 1.5]].map(([n, o, w]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const l = new THREE.Line(g, mat(THREE, 0x5b8cff, o)); l.userData.w = w; l.userData.n = n; grp.add(l); return l; });
  const w = new THREE.Vector3(), tick = new THREE.Vector3();
  return (t) => {
    const speed = .55, ang = Math.PI / 2 + Math.PI / 4 - t * speed; // clockwise from Find
    head.position.set(Math.cos(ang) * R, Math.sin(ang) * R, 0);
    for (const l of trails) { const pa = l.geometry.attributes.position; for (let k = 0; k < l.userData.n; k++) { const a = ang + k * .022; pa.setXYZ(k, Math.cos(a) * R, Math.sin(a) * R, 0); } pa.needsUpdate = true; }
    grp.rotation.z = Math.sin(t * .2) * .08; grp.rotation.x = -1.08 + Math.sin(t * .3) * .04;
    grp.updateMatrixWorld();
    for (const s of st) {
      let d = ((s.a - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); // how far behind the comet this station is
      const hit = d < .5 ? 1 - d / .5 : 0; s.glow = Math.max(s.glow * .965, hit);
      s.core.material.opacity = .5 + s.glow * .5; s.core.scale.setScalar(1 + s.glow * .5);
      s.h.position.copy(s.p); s.h.quaternion.copy(grp.quaternion).invert(); s.h.scale.setScalar(1 + (1 - s.glow) * .6); s.h.material.opacity = s.glow * .9;
      w.copy(s.p).multiplyScalar(1.0).applyMatrix4(grp.matrixWorld); s.lab.pos.copy(w); s.lab.l.classList.toggle('hit', s.glow > .35);
    }
  };
}

// 3. Radar sweep over the newest roles
function radar({ THREE, scene, camera, small }, n) {
  camera.position.set(0, 0, 2.75);
  const grp = new THREE.Group(); grp.rotation.x = -1.0; scene.add(grp);
  const BLUE = 0x0b4fff, INK = 0x232323;
  [1, .66, .33].forEach((r, i) => grp.add(new THREE.LineLoop(circle(THREE, r, 96), mat(THREE, i ? INK : BLUE, i ? .16 : .45))));
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 0, -1, 0, 0, 1, 0], 3));
  grp.add(new THREE.LineSegments(cg, mat(THREE, INK, .12)));
  const sweep = []; for (let k = 0; k < 9; k++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0], 3)); const l = new THREE.Line(g, mat(THREE, BLUE, k ? .5 * (1 - k / 9) ** 1.6 : .95)); l.userData.w = k ? 1 : 2; grp.add(l); sweep.push(l); }
  const R = rng(11), blips = [];
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, r = .3 + R() * .62; const b = ball(THREE, .045, BLUE, .15); b.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); grp.add(b);
    const ring = new THREE.LineLoop(circle(THREE, .09, 32), mat(THREE, BLUE, 0)); ring.position.copy(b.position); grp.add(ring); blips.push({ a, b, ring, g: 0 }); }
  const core = ball(THREE, .035, BLUE); grp.add(core);
  return (t) => {
    const ang = -t * 1.3; // turns clockwise as seen from above
    sweep.forEach((l, k) => { l.rotation.z = ang + k * .07; });
    for (const s of blips) {
      const d = ((s.a - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (d < .08) s.g = 1; else s.g *= .985;
      s.b.material.opacity = .15 + s.g * .85; s.b.scale.setScalar(1 + s.g * .4);
      s.ring.material.opacity = s.g * .7; s.ring.scale.setScalar(1 + (1 - s.g) * 2.2);
    }
    grp.rotation.z = Math.sin(t * .15) * .05;
  };
}

export function mountNetwork(el) { return mountScene(el, network, { stillAt: 3, fov: 18 }); }
export function mountJourney(el) { return mountScene(el, journey, { stillAt: 0.6 }); }
export function mountRadar(el, n = 6) { return mountScene(el, ctx => radar(ctx, n), { stillAt: 2 }); }
