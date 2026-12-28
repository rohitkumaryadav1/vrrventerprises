import * as T from "three";
export function corridor(stage, items, select, focus) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  const canvas = renderer.domElement;
  stage.append(canvas);
  const scene = new T.Scene();
  scene.background = new T.Color(0x17191f);
  scene.fog = new T.FogExp2(0x8b8378, 0.038);
  const camera = new T.PerspectiveCamera(68, 1, 0.1, 70);
  const radius = 17,
    spacing = 3.6;
  function point(s, offset, y) {
    const angle = s / radius;
    return new T.Vector3(
      radius - (radius - offset) * Math.cos(angle),
      y,
      -(radius - offset) * Math.sin(angle),
    );
  }
  const wall = document.createElement("canvas");
  wall.width = wall.height = 512;
  const ctx = wall.getContext("2d");
  const glow = ctx.createRadialGradient(256, 220, 25, 256, 220, 240);
  glow.addColorStop(0, "#fffefa");
  glow.addColorStop(0.54, "#f9f6ed");
  glow.addColorStop(1, "#c9c6be");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);
  const texture = new T.CanvasTexture(wall);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  function surface(a, b, height, map, color) {
    const vertices = [],
      uv = [],
      indices = [];
    for (let i = 0; i <= 202; i++) {
      const s = i * 0.5 - 8;
      for (const edge of [0, 1]) {
        vertices.push(...point(s, edge ? b : a, edge ? height : 0).toArray());
        uv.push((s - 3.8) / (spacing * 2) + (a < 0 ? 0.5 : 0), edge);
      }
      const n = i * 2;
      if (i) indices.push(n - 2, n - 1, n, n, n - 1, n + 1);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(vertices, 3),
    );
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    scene.add(
      new T.Mesh(
        geometry,
        new T.MeshBasicMaterial({ color, map, side: T.DoubleSide }),
      ),
    );
  }
  surface(-3.6, 3.6, 0, null, 0x29282a);
  for (const side of [-1, 1])
    surface(side * 3.6, side * 3.6, 4.5, texture, 0xffffff);
  const panels = [];
  const loader = new T.TextureLoader();
  const frame = new T.MeshBasicMaterial({ color: 0x9f8c76 });
  for (let i = 0; i < items.length; i++) {
    const side = i % 2 ? 1 : -1;
    const s = i * spacing + 3.8;
    const box = new T.Mesh(new T.BoxGeometry(2.05, 2.76, 0.2), frame);
    box.position.copy(point(s, side * 3.38, 2.03));
    box.rotation.y = -s / radius - (side * Math.PI) / 2;
    const picture = new T.Mesh(
      new T.PlaneGeometry(1.98, 2.69),
      new T.MeshBasicMaterial({ color: 0xffffff }),
    );
    picture.position.z = 0.105;
    box.add(picture);
    scene.add(box);
    panels.push(picture);
    loader.load(items[i].studio || items[i].photo, (map) => {
      map.colorSpace = T.SRGBColorSpace;
      picture.material.map = map;
      picture.material.needsUpdate = true;
      const ratio = map.image.width / map.image.height;
      picture.scale.set(
        Math.min(1, (ratio * 2.69) / 1.98),
        Math.min(1, 1.98 / 2.69 / ratio),
        1,
      );
      render();
    });
  }
  let target = 0,
    position = 0,
    animation;
  function render() {
    if (!stage.clientWidth) return;
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio()))
      renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 99 : 68;
    camera.updateProjectionMatrix();
    const s = position * spacing;
    camera.position.copy(point(s, 0, 1.78));
    camera.rotation.y = -s / radius - 0.09;
    renderer.render(scene, camera);
  }
  function animate() {
    position += (target - position) * 0.14;
    if (Math.abs(target - position) < 0.002) position = target;
    render();
    if (position !== target) animation = requestAnimationFrame(animate);
  }
  function move(delta) {
    target = Math.min(items.length - 1, Math.max(0, target + delta));
    focus(items[Math.round(target)]);
    cancelAnimationFrame(animation);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      position = target;
    animate();
  }
  stage.parentElement.onwheel = (e) => {
    e.preventDefault();
    move(Math.max(-1.5, Math.min(1.5, e.deltaY / (e.deltaMode ? 3 : 240))));
  };
  let start;
  canvas.onpointerdown = (e) => {
    start = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointerup = (e) => {
    if (Math.abs(start - e.clientY) > 12)
      return move((start - e.clientY) / 100);
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.offsetX / canvas.clientWidth) * 2 - 1,
        1 - (e.offsetY / canvas.clientHeight) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(panels, false)[0];
    if (hit) select(items[panels.indexOf(hit.object)]);
  };
  new ResizeObserver(render).observe(stage);
  move(0);
  return move;
}
