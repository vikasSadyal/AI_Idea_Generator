import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// The keyword factory behind the home page headline. It is drawn twice: everything the cards pass
// in front of ("back"), then everything they pass behind ("front"). The view is 16 units wide.
const GAP = [3.3, 5.9]; // the trapdoor

export function renderFactory(canvas, { width, height, front }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.75;
  const tall = 16 * (height / width), aim = new THREE.Vector3(0, 0.78, 0);
  const camera = new THREE.PerspectiveCamera(2 * Math.atan(tall / 2 / 31) * 180 / Math.PI, width / height, 1, 80);
  camera.position.set(0, 7.76, 30.2);
  camera.lookAt(aim);
  const key = new THREE.DirectionalLight("#ffffff", 2.6);
  key.position.set(-6, 12, 9);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(4096);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 8, bottom: -8, far: 40 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  const glow = new THREE.PointLight("#7dff00", 14);
  glow.position.set(0, 0.9, 0.2);
  scene.add(key, glow);

  const mat = (color, more) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25, ...more });
  const white = () => mat("#f9f4ff"), violet = () => mat("#5e0ac4"), deep = () => mat("#3a037a"), rubber = () => mat("#270b48", { roughness: 0.8, clearcoat: 0 });
  const steel = () => mat("#ccb9e4", { metalness: 0.85, roughness: 0.3 }), neon = () => mat("#74ff00", { emissive: "#47b800", emissiveIntensity: 0.6 });
  // Parts that belong to the other picture stay hidden but still cast their shadow.
  const add = (geometry, material, x, y, z, inFront = false) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    if (inFront !== front) { if (front) return mesh; material.colorWrite = material.depthWrite = false; }
    scene.add(mesh);
    return mesh;
  };
  const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const rounded = (shape, x, y, w, h, r) => {
    shape.moveTo(x + r, y); shape.lineTo(x + w - r, y); shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); shape.lineTo(x + w, y + h - r); shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    shape.lineTo(x + r, y + h); shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); shape.lineTo(x, y + r); shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return shape;
  };
  const font = getComputedStyle(document.body).fontFamily;
  const board = (text, w, h, back, ink) => {
    const c = Object.assign(document.createElement("canvas"), { width: w * 300, height: h * 300 }), x = c.getContext("2d");
    x.fillStyle = back; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = ink; x.font = `700 ${h * 185}px ${font}`; x.textAlign = "center"; x.fillText(text, c.width / 2, c.height * 0.7);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map, roughness: 0.5 });
  };

  const floor = add(new THREE.PlaneGeometry(60, 30), new THREE.ShadowMaterial({ opacity: 0.2, color: "#2b015c" }), 0, -2.3, 0);
  floor.rotation.x = -Math.PI / 2;

  // Belts, with rollers at the ends and legs below.
  for (const [from, to] of [[-13, GAP[0]], [GAP[1], 13]]) {
    const w = to - from, mid = (from + to) / 2;
    add(box(w, 0.16, 1.9, 0.07), rubber(), mid, -0.08, 0);
    for (const z of [-1.02, 1.02]) add(box(w, 0.34, 0.12, 0.05), white(), mid, -0.12, z);
    add(box(w - 0.1, 0.06, 0.05, 0.02), neon(), mid, -0.12, 1.09);
    add(box(w, 0.12, 1.7), deep(), mid, -0.42, 0);
    for (let x = from + 0.7; x < to; x += 0.62) add(new THREE.CylinderGeometry(0.1, 0.1, 1.95, 20).rotateX(Math.PI / 2), steel(), x, -0.3, 0);
    for (let x = from + 1.4; x < to - 0.3; x += 2.5) for (const z of [-0.8, 0.8]) { add(box(0.16, 1.85, 0.16, 0.04), white(), x, -1.38, z); add(box(0.4, 0.08, 0.36, 0.03), violet(), x, -2.26, z); }
  }
  for (const x of GAP) add(new THREE.CylinderGeometry(0.17, 0.17, 2.1, 32).rotateX(Math.PI / 2), steel(), x, -0.16, 0);

  // The scanner: a small factory with a window onto the belt and a screen above it.
  add(box(4.7, 3.5, 0.2, 0.1), deep(), 0, 1.15, -1.25);
  add(box(4.7, 1.5, 2.4, 0.14), white(), 0, 2.15, 0);
  for (const n of [-1, 0, 1]) { // saw-tooth roof
    const tooth = new THREE.Shape([[-0.74, 0], [0.74, 0], [0.74, 0.62]].map(p => new THREE.Vector2(...p)));
    add(new THREE.ExtrudeGeometry(tooth, { depth: 2.1, bevelEnabled: false }), violet(), n * 1.5, 2.9, -1.05);
    add(box(0.05, 0.42, 1.7, 0.02), neon(), n * 1.5 + 0.76, 3.18, 0);
  }
  for (const [x, h] of [[-2.75, 3.1], [-3.12, 2.5]]) { // pipes
    add(new THREE.CylinderGeometry(0.16, 0.16, h, 28), steel(), x, h / 2 + 0.2, -0.75);
    add(new THREE.CylinderGeometry(0.21, 0.21, 0.14, 28), violet(), x, h + 0.2, -0.75);
  }
  const face = rounded(new THREE.Shape(), -2.4, -0.62, 4.8, 3.56, 0.22);
  face.holes.push(rounded(new THREE.Path(), -1.8, -0.02, 3.6, 1.34, 0.16));
  add(new THREE.ExtrudeGeometry(face, { depth: 0.18, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), white(), 0, 0, 1.15, true);
  const rim = rounded(new THREE.Shape(), -1.9, -0.12, 3.8, 1.54, 0.22);
  rim.holes.push(rounded(new THREE.Path(), -1.78, 0, 3.56, 1.3, 0.15));
  add(new THREE.ExtrudeGeometry(rim, { depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), neon(), 0, 0, 1.34, true);
  add(new THREE.ShapeGeometry(rounded(new THREE.Shape(), -1.8, 0, 3.6, 1.32, 0.16)), new THREE.MeshBasicMaterial({ color: "#ac6fff", transparent: true, opacity: 0.1 }), 0, 0, 1.2, true);
  add(box(4.1, 1.2, 0.12, 0.09), mat("#200242", { roughness: 0.15 }), 0, 2.12, 1.4, true);

  // The bin under the trapdoor.
  const bw = 2.5, bx = (GAP[0] + GAP[1]) / 2;
  add(box(bw, 0.1, 1.7), deep(), bx, -2.24, 0);
  add(box(bw, 1.15, 0.1), deep(), bx, -1.72, -0.8);
  for (const s of [-1, 1]) add(box(0.1, 1.15, 1.7), deep(), bx + s * (bw / 2 - 0.05), -1.72, 0);
  add(box(bw, 1.15, 0.12, 0.05), violet(), bx, -1.72, 0.84, true);
  add(new THREE.PlaneGeometry(1.75, 0.46), board("Weak, drop it", 1.75, 0.46, "#ffffff", "#23014d"), bx, -1.7, 0.915, true);

  // Signs behind the belt.
  for (const [x, text, back, ink] of [[-5.6, "Keywords in", "#ffffff", "#23014d"], [7, "Go ahead", "#74ff00", "#23014d"]]) {
    const w = 1.8;
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.045, 0.045, 1.9, 16), steel(), x + s * (w / 2 - 0.2), 0.8, -1.2);
    add(box(w + 0.12, 0.62, 0.1), violet(), x, 1.72, -1.18);
    add(new THREE.PlaneGeometry(w, 0.5), board(text, w, 0.5, back, ink), x, 1.72, -1.12);
  }
  renderer.render(scene, camera);

  // Where things land in the picture, in percent, for the layers that move.
  const at = (x, y, z) => { const p = new THREE.Vector3(x, y, z).project(camera); return [+(50 + p.x * 50).toFixed(2), +(50 - p.y * 50).toFixed(2)]; };
  window.points = { unit: at(1, 0, 0)[0] - 50, cardFoot: at(0, 0, 0), cardTop: at(0, 0.95, 0), beltBack: at(-8, 0, -0.95), beltFront: at(-8, 0, 0.95), gapLeft: at(GAP[0], 0, 0), gapRight: at(GAP[1], 0, 0), window: [at(-1.78, 1.3, 1.3), at(1.78, 0, 1.3)], screen: [at(-2.05, 2.72, 1.46), at(2.05, 1.52, 1.46)], binTop: at(4.6, -1.15, 0.9), floor: at(0, -2.3, 0) };
}
