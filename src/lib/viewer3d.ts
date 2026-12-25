/* Rotatable 3D view (three.js). The body loads once; each exercise file brings its movement and equipment.
   Adapted from github.com/alejacre/open-exercise-animations viewer.js (MIT). */
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface Meta { p: string[]; s: string[]; cam: [number, number, number]; at: [number, number, number]; lens: number; }

const SKIN = new T.Color(0x8d9499), RED = new T.Color(0xc62f27);
const dispose = (o: T.Object3D) => o.traverse(m => {
  if (m instanceof T.Mesh) { m.geometry.dispose(); ([] as T.Material[]).concat(m.material).forEach(x => x.dispose()); }
});

/** Lets the red of a working muscle fade out at its border instead of stopping at a line. */
function soften(w: Float32Array, index: ArrayLike<number> | undefined, rounds = 14) {
  if (!index) return w;
  const n = new Float32Array(w.length);
  for (let i = 0; i < index.length; i++) n[index[i]] += 2;
  for (let r = 0; r < rounds; r++) {
    const sum = new Float32Array(w.length);
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i], b = index[i + 1], d = index[i + 2];
      sum[a] += w[b] + w[d]; sum[b] += w[a] + w[d]; sum[d] += w[a] + w[b];
    }
    for (let i = 0; i < w.length; i++) if (n[i]) w[i] = 0.5 * w[i] + 0.5 * sum[i] / n[i];
  }
  return w;
}

/** Builds the viewer on `canvas` and starts `id`. Every file holds one full repetition in real time. */
export async function createViewer(canvas: HTMLCanvasElement, id: string) {
  const base = new URL(`${import.meta.env.BASE_URL}3d/`, location.href).href;
  const json = async <V,>(f: string): Promise<V> => { const r = await fetch(base + f); if (!r.ok) throw new Error(f); return r.json(); };
  const loader = new GLTFLoader();
  const [bodyFile, file, groups, metas] = await Promise.all([
    loader.loadAsync(base + "body.glb"), loader.loadAsync(base + id + ".glb"),
    json<(string | null)[]>("muscles.json"), json<Record<string, Meta>>("meta.json")
  ]);
  const meta = metas[id];
  if (!meta) throw new Error(id);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene(); scene.background = new T.Color(0xe9eae7);
  scene.add(new T.HemisphereLight(0xffffff, 0xb9bcb8, 1.5));
  const key = new T.DirectionalLight(0xffffff, 2.6);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.035;
  Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.4, bottom: -1.6, near: 0.5, far: 9 });
  const rim = new T.DirectionalLight(0xffffff, 1.3);
  scene.add(key, key.target, rim, rim.target);
  const floor = new T.Mesh(new T.CircleGeometry(12, 48), new T.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const camera = new T.PerspectiveCamera(30, 1.6, 0.05, 40), controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.minDistance = 1; controls.maxDistance = 9; controls.maxPolarAngle = Math.PI * 0.53;

  const root = new T.Group(); root.add(bodyFile.scene); scene.add(root);
  let mesh: T.SkinnedMesh | undefined;
  bodyFile.scene.traverse(o => { if (o instanceof T.SkinnedMesh) mesh = o; });
  if (!mesh) throw new Error("body");
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  // muscle number, mask and crease shading are stored per vertex in the colour channels
  const geo = mesh.geometry, info = geo.getAttribute("color_1") ?? geo.getAttribute("color");
  const color = new T.BufferAttribute(new Float32Array(info.count * 3), 3), c = new T.Color();
  const level = groups.map(g => (g && meta.p.includes(g) ? 1 : g && meta.s.includes(g) ? 0.4 : 0));
  const red = soften(Float32Array.from({ length: info.count }, (_, i) => level[Math.round(info.getX(i) * 255)] ?? 0), geo.index?.array);
  for (let i = 0; i < info.count; i++) {
    c.copy(SKIN).lerp(RED, red[i] ** 1.25 * (0.35 + 0.65 * info.getY(i))).multiplyScalar(0.64 + 0.36 * info.getZ(i));
    color.setXYZ(i, c.r, c.g, c.b);
  }
  geo.setAttribute("color", color);
  mesh.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0 });

  // bones that never move have no track, so start from this file's own pose
  file.scene.getObjectByName(bodyFile.scene.children[0].name)?.traverse(b => {
    const o = bodyFile.scene.getObjectByName(b.name);
    if (o && o !== mesh) { o.position.copy(b.position); o.quaternion.copy(b.quaternion); o.scale.copy(b.scale); }
  });
  file.scene.getObjectByName(bodyFile.scene.children[0].name)?.removeFromParent();
  file.scene.traverse(o => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true; });
  root.add(file.scene);
  const mixer = new T.AnimationMixer(root), length = Math.max(...file.animations.map(a => a.duration));
  for (const a of file.animations) { a.duration = length; mixer.clipAction(a).play(); }

  function reset() {
    const { cam, at, lens } = meta;
    camera.fov = 2 * Math.atan(10.125 / lens) * 180 / Math.PI * 1.06;
    camera.position.set(...cam); controls.target.set(...at);
    // on narrow screens step back so the figure is not cut off
    const aspect = canvas.clientWidth / canvas.clientHeight || 1.6;
    if (aspect < 1.5) camera.position.sub(controls.target).multiplyScalar(1.5 / Math.max(aspect, 0.55)).add(controls.target);
    camera.updateProjectionMatrix(); controls.update();
    const d = camera.position.clone().sub(controls.target).setY(0).normalize(), s = new T.Vector3(0, 1, 0).cross(d);
    key.target.position.set(...at); key.position.set(...at).addScaledVector(s, 2.6).addScaledVector(d, 1.3).add(new T.Vector3(0, 3, 0));
    rim.target.position.set(...at); rim.position.set(...at).addScaledVector(s, -2.2).addScaledVector(d, -2).add(new T.Vector3(0, 1.6, 0));
  }

  const api = {
    playing: true, speed: 1, time: 0, reset,
    destroy() { cancelAnimationFrame(raf); controls.dispose(); dispose(scene); renderer.dispose(); renderer.forceContextLoss(); }
  };
  let last = performance.now(), raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight, r = renderer.getPixelRatio();
    if (w && h && (canvas.width !== Math.floor(w * r) || canvas.height !== Math.floor(h * r))) {
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (api.playing) api.time += dt * api.speed;
    mixer.setTime(Math.min(api.time % length, length - 1e-4));
    controls.update(); renderer.render(scene, camera);
  };
  reset();
  raf = requestAnimationFrame(frame);
  return api;
}

export type Viewer = Awaited<ReturnType<typeof createViewer>>;
