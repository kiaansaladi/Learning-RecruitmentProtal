// Small motion engine for TalentBridge's Three.js pieces.
// Renders with WebGL when it can; otherwise draws the same Three.js scene on a 2D canvas
// (points, lines and small round meshes), so the motion still shows.
import * as THREE from '../vendor/three.module.min.js';
export { THREE };

const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();

export function mountScene(el, build, opts = {}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 900px)').matches;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov || 35, 1, 0.1, 100);
  const labels = [];
  const label = (text, cls = '') => { const l = document.createElement('span'); l.className = 'mx-lab ' + cls; const b = document.createElement('b'); b.textContent = text; l.appendChild(b); el.appendChild(l); const o = { l, b, pos: new THREE.Vector3(), on: true }; labels.push(o); return o; };
  const aspect = (el.clientWidth || 2) / (el.clientHeight || 1);
  const update = build({ THREE, scene, camera, label, small, still, aspect });

  let renderer = null, ctx = null, cv = null, W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  if (hasGL) { try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); renderer.setClearColor(0, 0); renderer.setPixelRatio(dpr); el.appendChild(renderer.domElement); } catch (e) { renderer = null; } }
  if (!renderer) { cv = document.createElement('canvas'); ctx = cv.getContext('2d'); el.appendChild(cv); if (!ctx) { el.classList.add('mx-off'); return () => {}; } }

  const size = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; camera.aspect = W / H; camera.updateProjectionMatrix();
    if (renderer) renderer.setSize(W, H, false); else { cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; } };
  const ro = new ResizeObserver(size); ro.observe(el); size();

  const v = new THREE.Vector3(), w = new THREE.Vector3(), camPos = new THREE.Vector3();
  function draw2d() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    camera.getWorldPosition(camPos);
    scene.traverseVisible(o => {
      const m = o.material; if (!m || m.visible === false || (m.opacity !== undefined && m.opacity <= 0.01)) return;
      const style = '#' + m.color.getHexString(); ctx.globalAlpha = m.transparent ? m.opacity : 1;
      const pa = o.geometry && o.geometry.attributes.position;
      if (o.isPoints) {
        ctx.fillStyle = style;
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); const d = v.distanceTo(camPos); v.project(camera); if (v.z > 1) continue;
          const r = Math.max(0.6, (m.sizeAttenuation === false ? m.size : m.size * (H / 2) / d / Math.tan(camera.fov * Math.PI / 360) * 0.5) / 2);
          ctx.beginPath(); ctx.arc((v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, r, 0, 6.3); ctx.fill(); }
      } else if (o.isLine) {
        const dr = o.geometry.drawRange, s = Math.max(0, dr.start), e = Math.min(pa.count, dr.count === Infinity ? pa.count : s + dr.count);
        if (e - s < 2) return;
        ctx.strokeStyle = style; ctx.lineWidth = (o.userData.w || 1); ctx.beginPath();
        if (o.isLineSegments) { for (let i = s; i + 1 < e; i += 2) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld).project(camera); w.fromBufferAttribute(pa, i + 1).applyMatrix4(o.matrixWorld).project(camera);
          ctx.moveTo((v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H); ctx.lineTo((w.x * 0.5 + 0.5) * W, (-w.y * 0.5 + 0.5) * H); } ctx.stroke(); return; }
        for (let i = s; i < e; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld).project(camera); const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H; i === s ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        if (o.isLineLoop) ctx.closePath(); ctx.stroke();
      } else if (o.isMesh) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        o.getWorldPosition(v); const sc = new THREE.Vector3(); o.getWorldScale(sc); const rad = o.geometry.boundingSphere.radius * sc.x;
        w.copy(v); const d = v.distanceTo(camPos); v.project(camera);
        const px = rad * (H / 2) / (d * Math.tan(camera.fov * Math.PI / 360));
        ctx.beginPath(); ctx.arc((v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, Math.max(1, px), 0, 6.3);
        if (o.userData.ring) { ctx.strokeStyle = style; ctx.lineWidth = 1.2; ctx.stroke(); } else { ctx.fillStyle = style; ctx.fill(); }
      }
    });
    ctx.globalAlpha = 1;
  }
  function place() { for (const o of labels) { v.copy(o.pos).project(camera); o.l.style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px, ${(-v.y * 0.5 + 0.5) * H}px)`; o.l.style.opacity = o.on ? 1 : 0; } }

  const sa = opts.stillAt || 0; let raf = 0, last = performance.now(), t = still ? sa : 0, vis = true, first = true;
  function frame(now) {
    raf = 0; const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; t += still ? 0 : dt;
    update(t, still ? (first ? sa : 0) : dt); first = false; scene.updateMatrixWorld(); camera.updateMatrixWorld();
    if (renderer) renderer.render(scene, camera); else draw2d(); place();
    if (vis && !still && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) start(); }); io.observe(el);
  const onVis = () => { if (!document.hidden && vis) start(); }; document.addEventListener('visibilitychange', onVis);
  start(); requestAnimationFrame(() => el.classList.add('mx-on'));
  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); if (renderer) renderer.dispose(); };
}
