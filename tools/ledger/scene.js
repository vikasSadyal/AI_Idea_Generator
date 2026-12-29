import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// An open bahi-khata (cloth account book) with one metal bar per seller standing on its pages.
const W = 2.7, D = 3.3, BASE = 0.42, TALL = 2.35;

function canvasTexture(w, h, draw, colour = true) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  draw(canvas.getContext("2d"));
  const texture = new THREE.CanvasTexture(canvas);
  if (colour) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
// Small repeatable random numbers, so the paper looks the same on every visit.
function random(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

const clothBump = () => canvasTexture(256, 256, c => {
  const r = random(7);
  for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) {
    const over = (x / 4 + y / 4) % 2 === 0, v = (over ? 165 : 70) + r() * 60;
    c.fillStyle = `rgb(${v},${v},${v})`;
    c.fillRect(x, y, over ? 4 : 3, over ? 3 : 4);
  }
}, false);

function pageTexture(sellers, first, font, left) {
  return canvasTexture(1080, 1320, c => {
    const r = random(left ? 11 : 23);
    c.fillStyle = "#faf6ff"; c.fillRect(0, 0, 1080, 1320);
    for (let i = 0; i < 5200; i++) { // paper fibres
      c.fillStyle = r() > 0.5 ? "rgba(40,110,160,.05)" : "rgba(255,255,255,.12)";
      c.fillRect(r() * 1080, r() * 1320, 1 + r() * 9, 1 + r() * 2);
    }
    c.strokeStyle = "rgba(10,108,186,.2)"; c.lineWidth = 2;
    for (let y = 130; y < 1320; y += 62) { c.beginPath(); c.moveTo(0, y); c.lineTo(1080, y); c.stroke(); }
    c.strokeStyle = "rgba(10,108,186,.55)";
    for (const x of [92, 102, 850]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1320); c.stroke(); }
    c.fillStyle = "#1b013b"; c.font = `600 46px ${font}`;
    sellers.forEach((s, n) => {
      const y = 1000 + n * 62; // the lines in front of the bars
      c.fillText(`${s.name || `Seller ${first + n}`}`, 130, y);
      c.textAlign = "right"; c.fillText(String(s.days), 1000, y); c.textAlign = "left";
    });
    // Shade towards the fold.
    const g = c.createLinearGradient(left ? 1080 : 0, 0, left ? 760 : 320, 0);
    g.addColorStop(0, "rgba(8,70,120,.55)"); g.addColorStop(1, "rgba(8,70,120,0)");
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1320);
  });
}

const pageHeight = x => 0.33 + 0.1 * Math.exp(-(((x - 0.6) / 0.7) ** 2)) - 0.3 * Math.exp(-x / 0.13);

export function renderLedger(canvas, sellers, { width, height: pixels, showBars }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(width, pixels, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.68;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(30, width / pixels, 0.1, 60);
  camera.position.set(0, 4.7, 8.6);
  camera.lookAt(0.25, 0.98, 0);

  const key = new THREE.SpotLight("#ffffff", 260, 0, 0.6, 0.7, 2);
  key.position.set(-5.5, 8.5, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(4096);
  key.shadow.bias = -0.0004;
  key.shadow.radius = 5;
  const rim = new THREE.PointLight("#d9bfff", 38);
  rim.position.set(5, 3, -4.5);
  const front = new THREE.DirectionalLight("#f4ffe6", 1.5); // brightens the faces of the bars
  front.position.set(1.5, 2.2, 9);
  scene.add(key, rim, front);

  const add = (geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  const table = add(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.55 }), 0, -0.13);
  table.rotation.x = -Math.PI / 2;

  // Cover, with white stitching around the edge.
  const bump = clothBump();
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(9, 6);
  const cloth = new THREE.MeshStandardMaterial({ color: "#40008f", roughness: 0.92, bumpMap: bump, bumpScale: 2.2 });
  const cw = W * 2 + 0.62, cd = D + 0.56;
  add(new RoundedBoxGeometry(cw, 0.13, cd, 4, 0.06), cloth, 0, -0.06);
  const spots = [];
  for (let x = -cw / 2 + 0.2; x < cw / 2 - 0.1; x += 0.17) spots.push([x, cd / 2 - 0.11, true], [x, -cd / 2 + 0.11, true]);
  for (let z = -cd / 2 + 0.24; z < cd / 2 - 0.15; z += 0.17) spots.push([cw / 2 - 0.12, z, false], [-cw / 2 + 0.12, z, false]);
  const cotton = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 });
  const stitches = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.013, 0.085, 3, 8), cotton, spots.length);
  const m = new THREE.Matrix4(), along = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), away = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  spots.forEach(([x, z, flat], n) => stitches.setMatrixAt(n, m.compose(new THREE.Vector3(x, 0.01, z), flat ? along : away, new THREE.Vector3(1, 1, 1))));
  scene.add(stitches);

  // Pages: a solid block for the edges, and a curved sheet on top with the writing.
  const edges = canvasTexture(8, 128, c => {
    const r = random(5);
    for (let y = 0; y < 128; y += 2) { const v = 195 + r() * 50; c.fillStyle = `rgb(${v},${v},${v * 1.02})`; c.fillRect(0, y, 8, 2); }
  });
  edges.wrapS = edges.wrapT = THREE.RepeatWrapping;
  edges.repeat.set(1, 3);
  const edgePaper = new THREE.MeshStandardMaterial({ map: edges, roughness: 0.95 });
  const font = getComputedStyle(document.body).fontFamily;
  const half = Math.ceil(sellers.length / 2);
  for (const side of [-1, 1]) {
    const outline = new THREE.Shape();
    outline.moveTo(0, 0);
    for (let n = 0; n <= 40; n++) outline.lineTo(side * (n / 40) * W, pageHeight((n / 40) * W) - 0.006);
    outline.lineTo(side * W, 0);
    add(new THREE.ExtrudeGeometry(outline, { depth: D, bevelEnabled: false }), edgePaper, 0, 0.005, -D / 2);

    const sheet = new THREE.PlaneGeometry(W, D, 60, 1).rotateX(-Math.PI / 2).translate((side * W) / 2, 0, 0);
    const p = sheet.attributes.position;
    for (let n = 0; n < p.count; n++) p.setY(n, pageHeight(Math.abs(p.getX(n))));
    sheet.computeVertexNormals();
    const left = side < 0;
    const map = pageTexture(left ? sellers.slice(0, half) : sellers.slice(half), left ? 1 : half + 1, font, left);
    add(sheet, new THREE.MeshStandardMaterial({ map, roughness: 0.93 }), 0, 0.006);
  }

  // Bars.
  const top = Math.max(...sellers.map(s => s.days));
  const neon = new THREE.MeshPhysicalMaterial({ color: "#74ff00", emissive: "#47b800", emissiveIntensity: 0.5, metalness: 0.15, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 1.6 });
  const plain = new THREE.MeshStandardMaterial({ color: "#c39ff5", metalness: 0.35, roughness: 0.6, envMapIntensity: 1.6 });
  const step = (W * 2 - 0.7) / (sellers.length - 1);
  if (showBars) sellers.forEach((s, n) => {
    const height = (s.days / top) * TALL, x = -W + 0.35 + n * step;
    add(new RoundedBoxGeometry(0.4, height, 0.4, 4, 0.035).translate(0, height / 2, 0), s.days >= 60 ? neon : plain, x, BASE - 0.05, -0.35);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: canvasTexture(256, 128, c => { c.font = `700 84px ${font}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 12; c.strokeStyle = "#39007d"; c.strokeText(String(s.days), 128, 92); c.fillStyle = "#ffffff"; c.fillText(String(s.days), 128, 92); }),
      depthTest: false, transparent: true,
    }));
    label.scale.set(0.78, 0.39, 1);
    label.position.set(x, BASE + height + 0.24, -0.35);
    scene.add(label);
  });

  // A dark thread between two brass pins marks 60 days.
  const line = BASE - 0.05 + (60 / top) * TALL, reach = W - 0.02;
  const brass = new THREE.MeshStandardMaterial({ color: "#7dff00", metalness: 1, roughness: 0.3 });
  for (const side of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.022, 0.022, line - 0.2, 12), brass, side * reach, (line + 0.2) / 2, 0.02);
    add(new THREE.SphereGeometry(0.06, 20, 16), brass, side * reach, line + 0.04, 0.02);
  }
  add(new THREE.CylinderGeometry(0.014, 0.014, reach * 2, 8).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#23014d", roughness: 0.6 }), 0, line, 0.02);

  // The cotton cord that ties the book shut.
  const cord = new THREE.CatmullRomCurve3([[3, -0.07, 0.9], [3.45, -0.09, 1.25], [3.95, -0.09, 0.9], [4.0, -0.09, 0.2], [3.55, -0.09, 0.1], [3.6, -0.09, 0.9], [4.1, -0.09, 1.75], [3.5, -0.09, 2.3], [2.5, -0.09, 2.35]].map(([x, y, z]) => new THREE.Vector3(x > 3 ? 3 + (x - 3) * 0.55 : x, y, z)));
  for (const twist of [0, Math.PI]) { // two strands wound together
    const strand = Array.from({ length: 420 }, (_, n) => {
      const a = twist + n * 0.42;
      return cord.getPoint(n / 419).add(new THREE.Vector3(Math.cos(a) * 0.02, Math.sin(a) * 0.02, 0));
    });
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strand), 840, 0.026, 6), cotton);
  }

  renderer.render(scene, camera);
}
