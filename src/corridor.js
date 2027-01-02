import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createShowroomModel, loadMannequinHead } from "./mannequin-models.js";
import { buildArchitecture } from "./showroom-architecture.js";
export function corridor(stage, items, select, focus) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  stage.append(canvas);
  const scene = new T.Scene();
  scene.background = new T.Color(0xf0e5c9);
  scene.fog = new T.FogExp2(0x968f79, 0.012);
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  scene.environment = pmrem.fromScene(environment, 0.06).texture;
  scene.environmentIntensity = 0.32;
  environment.dispose();
  pmrem.dispose();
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
  const updateLighting = buildArchitecture(scene, point, radius, spacing, items.length);
  const panels = [];
  scene.add(new T.HemisphereLight(0xf7ead4, 0x71695c, 0.55));
  const fill = new T.DirectionalLight(0xffefd5, 0.20);
  fill.position.set(-4, 7, 5);
  scene.add(fill);

  // A soft contact shadow anchors every mannequin to the stone floor.
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const shadowContext = shadowCanvas.getContext("2d");
  const gradient = shadowContext.createRadialGradient(64, 64, 4, 64, 64, 60);
  gradient.addColorStop(0, "rgba(27,21,16,0.6)");
  gradient.addColorStop(0.45, "rgba(27,21,16,0.30)");
  gradient.addColorStop(1, "rgba(27,21,16,0)");
  shadowContext.fillStyle = gradient;
  shadowContext.fillRect(0, 0, 128, 128);
  const shadowTexture = new T.CanvasTexture(shadowCanvas);
  shadowTexture.colorSpace = T.SRGBColorSpace;
  const shadowGeometry = new T.PlaneGeometry(1.8, 1.6);
  const shadowMaterial = new T.MeshBasicMaterial({
    map: shadowTexture, transparent: true, depthWrite: false, polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  // The showroom's shared prefiltered environment supplies indirect glossy
  // reflections. The live window and chandelier lights supply direct lighting
  // and shadows, independently of the indirect environment.
  loadMannequinHead().then(head => {
    for (let i = 0; i < items.length; i++) {
      const product = items[i];
      const side = i % 2 ? 1 : -1;
      const s = i * spacing + 3.8;
      const mesh = createShowroomModel(product.code, { head });
      if (!mesh) continue;
      const bounds = new T.Box3().setFromObject(mesh);
      const size = bounds.getSize(new T.Vector3());
      mesh.position.copy(point(s, side * 2.55, 0));
      // Turn each display slightly toward arriving visitors, while keeping
      // its body and base oriented as one physical sculpture.
      mesh.rotation.y = -s / radius - side * (Math.PI / 2 - 0.56);
      scene.add(mesh);
      const shadow = new T.Mesh(shadowGeometry, shadowMaterial);
      shadow.rotation.x = -Math.PI / 2;
      shadow.rotation.z = mesh.rotation.y;
      shadow.scale.set(Math.min(1.15, (size.x + 0.45) / 1.8), Math.min(1.15, (size.z + 0.5) / 1.6), 1);
      shadow.position.copy(point(s, side * 2.55, 0.010));
      scene.add(shadow);
      panels.push(mesh);
    }
    refreshShadows = true;
    schedule();
  }).catch(error => console.error("Showroom model loading failed", error));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let target = 0, position = 0, velocity = 0, animation = 0, previousTime = 0;
  let width = 0, height = 0, appliedRatio = 0, refreshShadows = true;
  let focused = 0, frameAverage = 16.7, motionScale = 1, lastQualityChange = 0;
  function render(moving) {
    const w = width, h = height;
    if (!w || !h) return;
    // Limit the number of pixels on very high DPI displays. During a walk,
    // adapt gradually to the actual frame cadence; crisp full detail returns
    // automatically when the camera stops.
    const baseRatio = Math.min(devicePixelRatio, 1.7, Math.sqrt(2200000 / (w*h)));
    const ratio = baseRatio * (moving ? motionScale : 1);
    if (Math.abs(appliedRatio-ratio) > .01 || canvas.width !== Math.floor(w*ratio) || canvas.height !== Math.floor(h*ratio)) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      appliedRatio = ratio;
    }
    const s = position * spacing;
    updateLighting(s, w < h, refreshShadows);
    refreshShadows = false;
    camera.position.copy(point(s, 0, 1.78));
    // On narrow screens, gently turn toward the active display so the
    // mannequin and the decorated corridor remain visible together.
    const mobileTurn = w < h ? 0.36 * Math.cos(position * Math.PI) : 0;
    camera.rotation.y = -s / radius - 0.09 + mobileTurn;
    renderer.render(scene, camera);
  }
  function schedule() {
    if (!animation) animation = requestAnimationFrame(animate);
  }
  function animate(now) {
    animation = 0;
    const elapsed = previousTime ? now-previousTime : 16.7;
    const dt = Math.min(.20, Math.max(.001, elapsed/1000));
    const movingBefore = previousTime !== 0;
    // Critically damped spring in real seconds, not a fixed percentage per
    // frame. Retargeting preserves momentum when scroll events arrive rapidly.
    if (reduceMotion.matches || !width || !height) {
      position = target; velocity = 0;
    } else {
      const omega = 10.5, displacement = position-target;
      const rate = velocity + omega*displacement;
      const decay = Math.exp(-omega*dt);
      position = target+(displacement+rate*dt)*decay;
      velocity = (velocity-omega*rate*dt)*decay;
      const bounded = T.MathUtils.clamp(position,0,items.length-1);
      if (bounded !== position) { position=bounded; velocity=0; }
      if (Math.abs(position-target)<.002 && Math.abs(velocity)<.025) {
        position=target; velocity=0;
      }
    }
    const moving = position!==target || velocity!==0;
    if (movingBefore && moving) {
      frameAverage=T.MathUtils.lerp(frameAverage,Math.min(elapsed,100),.18);
      if(now-lastQualityChange>700 && frameAverage>30 && motionScale>.65){
        motionScale=Math.max(.65,motionScale*.86);lastQualityChange=now;frameAverage=22;
      }else if(now-lastQualityChange>2400 && frameAverage<18 && motionScale<1){
        motionScale=Math.min(1,motionScale+.08);lastQualityChange=now;
      }
    }
    const index = Math.round(position);
    if (index!==focused) { focused=index; focus(items[index]); }
    render(moving);
    previousTime = moving ? now : 0;
    if (moving) schedule();
  }
  function setTarget(next) {
    const bounded=T.MathUtils.clamp(next,0,items.length-1);
    if (bounded===target && position===target && velocity===0) return;
    target=bounded;
    schedule();
  }
  function move(delta) { setTarget(target+delta); }
  stage.parentElement.addEventListener("wheel", e => {
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
    move(T.MathUtils.clamp(pixels/240,-1.5,1.5));
  }, {passive:false});
  let drag = null;
  canvas.onpointerdown = (e) => {
    if(!e.isPrimary || e.button!==0)return;
    drag={id:e.pointerId,y:e.clientY,x:e.clientX,target,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if(!drag || e.pointerId!==drag.id)return;
    const distance=drag.y-e.clientY;
    if(Math.abs(distance)>8 || Math.abs(drag.x-e.clientX)>8)drag.moved=true;
    if(drag.moved)setTarget(drag.target+distance/120);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onpointerup = (e) => {
    if(!drag || e.pointerId!==drag.id)return;
    const moved=drag.moved || Math.abs(drag.y-e.clientY)>8 || Math.abs(drag.x-e.clientX)>8;
    drag=null;
    if(moved)return;
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.offsetX / canvas.clientWidth) * 2 - 1,
        1 - (e.offsetY / canvas.clientHeight) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(panels, true)[0];
    if (hit) {
      let object = hit.object;
      while (object && !object.userData.code) object = object.parent;
      const product = object && items.find(item => item.code === object.userData.code);
      if (product) select(product);
    }
  };
  const resize=()=>{
    const w=stage.clientWidth,h=stage.clientHeight;
    if(w===width && h===height)return;
    width=w;height=h;
    if(w && h){
      camera.aspect=w/h;
      camera.fov=w<h?99:68;
      camera.updateProjectionMatrix();
      schedule();
    }
  };
  new ResizeObserver(resize).observe(stage);
  focus(items[0]);
  resize();
  schedule();
  return move;
}
