import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Eight small objects for the Product menu, in a grid of 4 by 2. Each one fills a square 2 units wide.
export function renderMenu(canvas, { width, height }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.8;
  const camera = new THREE.OrthographicCamera(-4, 4, 2, -2, 1, 40);
  camera.position.set(0, 0, 20);
  const key = new THREE.DirectionalLight("#ffffff", 2.2);
  key.position.set(-4, 7, 8);
  scene.add(key);

  const mat = (color, more) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide, ...more });
  const white = mat("#f9f4ff"), pale = mat("#c9a4ff"), violet = mat("#7a1fe8"), deep = mat("#3a037a"), neon = mat("#74ff00", { emissive: "#47b800", emissiveIntensity: 0.45 });
  const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const pipe = (points, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, "catmullrom", 0.05), 60, r, 14);
  const flat = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 24 });

  const things = [
    put => { // a bulb
      put(new THREE.SphereGeometry(0.5, 48, 32), neon, 0, 0.2); put(new THREE.CylinderGeometry(0.34, 0.22, 0.3, 32), neon, 0, -0.27);
      for (const n of [0, 1, 2]) put(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 32), n % 2 ? deep : violet, 0, -0.47 - n * 0.12);
      for (const a of [-0.9, -0.3, 0.3, 0.9]) put(box(0.07, 0.2, 0.07), violet, Math.sin(a) * 0.8, 0.2 + Math.cos(a) * 0.72, 0).rotation.z = -a;
    },
    put => { // a magnifying glass over a card
      put(box(1.05, 1.2, 0.1, 0.08), white, -0.1, 0.05, -0.25); for (const n of [0, 1, 2]) put(box(0.7 - n * 0.15, 0.09, 0.04), pale, -0.2 - n * 0.07, 0.42 - n * 0.22, -0.18);
      put(new THREE.TorusGeometry(0.36, 0.08, 20, 60), violet, 0.15, -0.1, 0.2); put(new THREE.CircleGeometry(0.35, 48), mat("#a8ff4d", { transparent: true, opacity: 0.55 }), 0.15, -0.1, 0.2);
      put(new THREE.CapsuleGeometry(0.085, 0.4, 8, 20), deep, 0.56, -0.53, 0.2).rotation.z = 0.76;
    },
    put => { // a shield with a tick
      const s = new THREE.Shape(); s.moveTo(0, 0.72); s.bezierCurveTo(0.2, 0.6, 0.42, 0.52, 0.6, 0.52); s.bezierCurveTo(0.64, -0.1, 0.45, -0.52, 0, -0.76); s.bezierCurveTo(-0.45, -0.52, -0.64, -0.1, -0.6, 0.52); s.bezierCurveTo(-0.42, 0.52, -0.2, 0.6, 0, 0.72);
      put(flat(s, 0.18), violet, 0, 0, -0.1); put(pipe([[-0.27, 0.02, 0], [-0.07, -0.2, 0], [0.3, 0.26, 0]], 0.075), neon, 0, 0, 0.2);
    },
    put => { // a globe with a stand of bars
      put(new THREE.SphereGeometry(0.56, 48, 32), violet, -0.12, 0.12); for (const t of [0, Math.PI / 3, -Math.PI / 3]) put(new THREE.TorusGeometry(0.565, 0.018, 10, 80), pale, -0.12, 0.12).rotation.y = t;
      put(new THREE.TorusGeometry(0.565, 0.018, 10, 80), pale, -0.12, 0.12).rotation.x = Math.PI / 2;
      [0.35, 0.58, 0.85].forEach((h, n) => put(box(0.17, h, 0.17, 0.04), neon, 0.28 + n * 0.21, -0.72 + h / 2, 0.5));
    },
    put => { // a folder
      put(box(1.3, 0.95, 0.1, 0.08), deep, 0, 0, -0.2); put(box(0.5, 0.2, 0.1, 0.06), deep, -0.38, 0.5, -0.2);
      put(box(1.05, 0.95, 0.04, 0.04), white, 0.03, 0.17, -0.08); put(box(1.05, 0.95, 0.04, 0.04), white, -0.02, 0.1, -0.02);
      put(box(1.36, 0.8, 0.1, 0.08), violet, 0, -0.14, 0.12).rotation.x = -0.16; put(box(0.42, 0.13, 0.05), neon, 0.36, -0.28, 0.2);
    },
    put => { // a table of bars
      put(box(1.35, 1.2, 0.1, 0.1), white, 0, 0, -0.15); [0.95, 0.72, 0.5, 0.3].forEach((w, n) => put(box(w, 0.15, 0.14, 0.05), n < 2 ? neon : pale, -0.52 + w / 2, 0.36 - n * 0.24, 0));
    },
    put => { // two chat bubbles
      const bubble = (m, x, y, z, w, h) => { put(box(w, h, 0.2, 0.18), m, x, y, z); put(new THREE.ConeGeometry(0.13, 0.28, 4), m, x - w / 4, y - h / 2 - 0.05, z).rotation.z = Math.PI; };
      bubble(violet, -0.15, 0.25, -0.15, 1.05, 0.7); bubble(neon, 0.22, -0.25, 0.2, 0.95, 0.55); for (const x of [0, 0.22, 0.44]) put(new THREE.SphereGeometry(0.06, 20, 16), deep, x, -0.25, 0.32);
    },
    put => { // a page with a stamp
      put(box(1, 1.3, 0.08, 0.07), white, -0.05, 0.05, -0.15); for (const n of [0, 1, 2, 3]) put(box(n === 3 ? 0.35 : 0.66, 0.08, 0.04), pale, n === 3 ? -0.26 : -0.1, 0.45 - n * 0.2, -0.09);
      put(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 48).rotateX(Math.PI / 2), violet, 0.35, -0.42, 0.1); put(pipe([[0.21, -0.42, 0], [0.32, -0.53, 0], [0.5, -0.31, 0]], 0.045), neon, 0, 0, 0.19);
    },
  ];
  things.forEach((draw, n) => {
    const group = new THREE.Group();
    group.position.set(-3 + (n % 4) * 2, n < 4 ? 1 : -1, 0);
    group.rotation.set(0.28, -0.42, 0);
    group.scale.setScalar(0.98);
    draw((geometry, material, x, y, z = 0) => { const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); group.add(mesh); return mesh; });
    scene.add(group);
  });
  renderer.render(scene, camera);
}
