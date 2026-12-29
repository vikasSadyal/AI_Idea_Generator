import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Lengths of purple cloth that flow behind the account book.
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function drape(middle, width, folds, seed) {
  const geometry = new THREE.PlaneGeometry(1, 1, 700, 220), p = geometry.attributes.position;
  for (let n = 0; n < p.count; n++) {
    const u = p.getX(n) + 0.5, v = p.getY(n), x = (u - 0.5) * 22;
    // Folds run along the cloth, drift across it, and gather where it narrows.
    const drift = 1.5 * Math.sin(u * 5.2 + seed) + 0.6 * Math.sin(u * 11 + seed * 2);
    const phase = v * folds + drift;
    const z = 0.3 * Math.sin(phase) + 0.15 * Math.sin(phase * 2.1 + u * 7 + seed) + 0.05 * Math.sin(phase * 4.7 - u * 9);
    const y = middle(u) + v * width(u) + 0.16 * Math.cos(phase + 0.6);
    p.setXYZ(n, x, y, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function renderSilk(canvas, { width, height }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.75;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  const tall = 18 * (height / width);
  const camera = new THREE.OrthographicCamera(-9, 9, tall / 2, -tall / 2, 0.1, 50);
  camera.position.z = 20;
  renderer.shadowMap.enabled = true;
  const key = new THREE.DirectionalLight("#ffffff", 3);
  key.position.set(-5, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(4096);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9, far: 40 });
  key.shadow.bias = -0.001;
  key.shadow.normalBias = 0.05;
  const side = new THREE.DirectionalLight("#e8d9ff", 1);
  side.position.set(9, 1, 3);
  scene.add(key, side);
  const velvet = colour => new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.85, sheen: 0.7, sheenRoughness: 0.5, sheenColor: "#b47cff", side: THREE.DoubleSide });
  const lengths = [
    // Sweeps in high on the left, falls behind the book, and lifts again on the right.
    [drape(u => 2.5 - 4.4 * smooth(0.02, 0.5, u) + 3.6 * smooth(0.55, 1, u), u => 1.5 + 1.7 * Math.abs(u - 0.5) * 2, 17, 0.7), "#650ad6", -2.4],
    // Lies across the front.
    [drape(u => -3.0 + 0.55 * Math.sin(u * 6.5 + 0.8), u => 2.9 + 0.7 * Math.sin(u * 4 + 1), 20, 2.9), "#7414f0", 0],
  ];
  for (const [geometry, colour, z] of lengths) {
    const mesh = new THREE.Mesh(geometry, velvet(colour));
    mesh.position.z = z;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }
  renderer.render(scene, camera);
}
