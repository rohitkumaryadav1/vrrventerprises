import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createShowroomModel, hasShowroomModel, loadMannequinHead } from "./mannequin-models.js";
const response = await fetch("/body.bin");
const buffer = await response.arrayBuffer();
const count = new DataView(buffer).getUint32(0, true);
const vertices = new Float32Array(buffer, 4, count * 3);
const faces = new Uint16Array(buffer, 4 + count * 12);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
renderer.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene();
const pmrem = new T.PMREMGenerator(renderer);
const room = new RoomEnvironment();
scene.environment = pmrem.fromScene(room).texture;
room.dispose();
pmrem.dispose();
const camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
camera.position.z = 40;
const light = new T.DirectionalLight(0xfff8ed, 3);
light.position.set(-4, 7, 5);
const rim = new T.DirectionalLight(0xffffff, 4);
rim.position.set(4, 3, -4);
scene.add(light, rim, new T.HemisphereLight(0xffffff, 0x978579, 1.5));
const material = new T.MeshStandardMaterial({
  roughness: 0.32,
  metalness: 0.28,
  side: T.DoubleSide,
});
const body = new T.Mesh(new T.BufferGeometry(), material);
scene.add(body);
let active;
let specific = null, displayRadius = 1;
const referenceHead = await loadMannequinHead();
function shape(p) {
  if (specific) {
    scene.remove(specific);
    specific.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    specific = null;
  }
  if (hasShowroomModel(p.code)) {
    body.visible = false;
    const model = createShowroomModel(p.code, { head: referenceHead });
    const box = new T.Box3().setFromObject(model);
    const sphere = box.getBoundingSphere(new T.Sphere());
    model.position.sub(sphere.center);
    specific = new T.Group();
    specific.add(model);
    displayRadius = sphere.radius;
    scene.add(specific);
    return;
  }
  body.visible = true;
  const form = /dress form|jewellery/i.test(p.name);
  const leg = /leg display|trouser|lower-body/i.test(p.name);
  const child = p.cat.startsWith("Kids");
  const male = p.cat.startsWith("Male");
  const points = vertices.slice();
  for (let i = 0; i < points.length; i += 3) {
    const y = points[i + 1];
    if (child) {
      points[i] *= 1.1;
      points[i + 1] = y * 0.8;
      if (y > 6) points[i + 2] *= 1.18;
    }
    if (male && y > 1) points[i] *= 1.13;
    if (y > 6.4) points[i + 2] = Math.min(points[i + 2], 2.85);
  }
  const indices = [];
  for (let i = 0; i < faces.length; i += 3) {
    const tri = faces.subarray(i, i + 3);
    if (
      tri.some((n) => {
        const x = Math.abs(vertices[3 * n]),
          y = vertices[3 * n + 1];
        return leg
          ? y > 0
          : form
            ? y < -0.8 || y > 5.9 || x > 1.95
            : /headless/i.test(p.name) && y > 6;
      })
    )
      continue;
    indices.push(...tri);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.deleteAttribute("normal");
  geometry.computeVertexNormals();
  const box = new T.Box3();
  for (const n of indices)
    box.expandByPoint(new T.Vector3().fromArray(points, n * 3));
  geometry.translate(...box.getCenter(new T.Vector3()).negate().toArray());
  geometry.computeBoundingSphere();
  body.geometry.dispose();
  body.geometry = geometry;
  displayRadius = geometry.boundingSphere.radius;
  material.color.set(
    /black|graphite/i.test(p.name)
      ? 0x252629
      : /gold|bronze/i.test(p.name)
        ? 0xc59c58
        : /yellow/i.test(p.name)
          ? 0xffcf12
          : 0xeae2d5,
  );
}
export function draw(canvas, p, x, y) {
  if (active !== p) {
    shape(p);
    active = p;
  }
  (specific || body).rotation.set(x, y, 0);
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const h = (displayRadius * 1.08) / Math.min(1, aspect);
  Object.assign(camera, {
    top: h,
    bottom: -h,
    left: -h * aspect,
    right: h * aspect,
  });
  camera.updateProjectionMatrix();
  const width = Math.round(800 * aspect);
  if (canvas.width !== width || canvas.height !== 800) {
    canvas.width = width;
    canvas.height = 800;
    renderer.setSize(width, 800, false);
  }
  renderer.render(scene, camera);

const ctx = canvas.getContext("2d");
ctx.clearRect(0, 0, canvas.width, canvas.height);
ctx.drawImage(renderer.domElement, 0, 0);
}
