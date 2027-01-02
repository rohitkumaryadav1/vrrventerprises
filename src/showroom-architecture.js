import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Tileable mineral finishes with fine-grained plaster, colour variation, and relief.
function mineralMaps(stone = false) {
  const size = 768;
  let seed = stone ? 394 : 271;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const layers = [5, 23, 96].map(n => ({
    n, grid: Float32Array.from({ length: n * n }, random),
  }));
  function noise(layer, x, y) {
    const { n, grid } = layer;
    const u = x * n / size, v = y * n / size;
    const a = Math.floor(u), b = Math.floor(v);
    const t = u - a, r = v - b;
    const tx = t * t * (3 - 2 * t), ty = r * r * (3 - 2 * r);
    const at = (i, j) => grid[(j % n) * n + (i % n)];
    return T.MathUtils.lerp(T.MathUtils.lerp(at(a,b), at(a+1,b), tx),
      T.MathUtils.lerp(at(a,b+1), at(a+1,b+1), tx), ty);
  }
  const create = () => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    return c.getContext("2d");
  };
  const ctx = create(), bump = create();
  const color = ctx.createImageData(size, size);
  const relief = bump.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const a = noise(layers[0],x,y)-.5, b = noise(layers[1],x,y)-.5;
    const c = noise(layers[2],x,y)-.5, grit = random()-.5;
    const joint = stone && (x < 2 || y < 2 || x >= size-2 || y >= size-2);
    const shade = stone ? 218 + a*40+b*23+c*10+grit*9 : 238+a*14+b*9+c*6+grit*5;
    const h = joint ? 78 : 130+b*17+c*20+grit*35;
    const k = (y*size+x)*4;
    color.data[k] = joint ? 154 : shade;
    color.data[k+1] = joint ? 149 : shade;
    color.data[k+2] = joint ? 139 : shade;
    relief.data[k] = relief.data[k+1] = relief.data[k+2] = h;
    color.data[k+3] = relief.data[k+3] = 255;
  }
  ctx.putImageData(color,0,0);
  bump.putImageData(relief,0,0);
  function tex(c, srgb) {
    const t = new T.CanvasTexture(c.canvas);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  return { map:tex(ctx,true), bumpMap:tex(bump,false) };
}

// Diffuse daylight beyond the window glass: a soft, overexposed courtyard
// with distant vegetation. The real window openings and muntins cast shadows.
function daylightTexture() {
  const c = document.createElement("canvas");
  c.width = 768; c.height = 768;
  const ctx = c.getContext("2d");
  const sky = ctx.createLinearGradient(0,0,0,768);
  sky.addColorStop(0,"#fff8df"); sky.addColorStop(.48,"#f3efd9"); sky.addColorStop(1,"#bfc4af");
  ctx.fillStyle=sky; ctx.fillRect(0,0,768,768);
  let seed=2743;
  const rand=()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296; };
  // Distant, defocused branches and foliage behind slightly dusty glazing.
  ctx.filter="blur(7px)";
  for (let i=0;i<60;i++) {
    const x=rand()*768,y=260+rand()*550,r=22+rand()*90;
    ctx.fillStyle=["rgba(112,130,91,.12)","rgba(170,172,126,.15)","rgba(138,148,106,.15)"][i%3];
    ctx.beginPath();ctx.ellipse(x,y,r,r*.68,rand()*3,0,Math.PI*2);ctx.fill();
  }
  ctx.lineWidth=9;ctx.strokeStyle="rgba(136,132,104,.12)";
  for(let i=0;i<6;i++){
    let x=rand()*768;ctx.beginPath();ctx.moveTo(x,768);ctx.quadraticCurveTo(x+60,490,x-70,140+rand()*150);ctx.stroke();
  }
  ctx.filter="none";
  const wash=ctx.createLinearGradient(0,0,768,768);
  wash.addColorStop(0,"rgba(255,251,232,.65)");wash.addColorStop(1,"rgba(255,251,232,.12)");
  ctx.fillStyle=wash;ctx.fillRect(0,0,768,768);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

export function buildArchitecture(scene, point, radius, spacing, count) {
  const start = -8, length = (count - 1)*spacing + 15, half = 3.6;
  const plaster = mineralMaps(), stone = mineralMaps(true);
  const standard = (color, extra={}) => new T.MeshStandardMaterial({
    color, side:T.DoubleSide, roughness:.83, ...extra
  });
  const wall = standard(0x5d6d5e,{...plaster,bumpScale:.031,roughness:.93});
  const panel = standard(0x4c6053,{...plaster,bumpScale:.025,roughness:.9});
  const inset = standard(0x69796a,{...plaster,bumpScale:.026,roughness:.88});
  const trim = standard(0x45594d,{...plaster,bumpScale:.009,roughness:.76});
  const bevel = standard(0x7d8975,{roughness:.69});
  const line = standard(0x2c3b32,{roughness:.8});
  const bronze = standard(0x927044,{metalness:.66,roughness:.39});
  const agedGold = standard(0x9f8357,{metalness:.37,roughness:.63});
  const wood = standard(0x554635,{roughness:.57});
  const ceiling = standard(0xb5a183,{...plaster,bumpScale:.014,roughness:.9});
  const coffer = standard(0xa38b67,{...plaster,bumpScale:.011,roughness:.85});
  const floor = standard(0xb39a76,{...stone,bumpScale:.019,roughness:.44,envMapIntensity:.48});
  const border = standard(0x6b6252,{...stone,bumpScale:.012,roughness:.65});
  const opal = new T.MeshPhysicalMaterial({
    color:0xf4e8d1,roughness:.27,metalness:0,clearcoat:.65,clearcoatRoughness:.25,
    emissive:0xe3c592,emissiveIntensity:.16,side:T.DoubleSide,
  });
  const glass = new T.MeshBasicMaterial({
    map:daylightTexture(),color:0xffffff,side:T.DoubleSide,toneMapped:false,
  });

  // Merge within spatial sections, so the renderer can skip distant bays
  // instead of drawing every arch, pier and fixture around the whole curve.
  const bayLength = spacing * 4;
  function station(p) {
    let angle = Math.atan2(-p.z, radius-p.x);
    if (angle < (start-2)/radius) angle += Math.PI*2;
    return radius*angle;
  }
  function bay(p) { return Math.floor((station(p)-start)/bayLength); }
  const meshes = new Map();
  function add(g,m,casts=true,receives=true) {
    g.computeBoundingSphere();
    const region=g.boundingSphere.radius>bayLength*.8?"long":bay(g.boundingSphere.center);
    const key=m.id + ":" + casts + ":" + receives + ":" + region;
    if(!meshes.has(key)) meshes.set(key,{m,casts,receives,parts:[]});
    meshes.get(key).parts.push(g);
  }
  function quadStrip(samples, material, repeat=1, casts=true, receives=true) {
    const vertices=[],uv=[],indices=[];
    for(let i=0;i<samples.length;i++) {
      const [a,b,u,v0,v1]=samples[i];
      vertices.push(...a.toArray(),...b.toArray());uv.push(u/repeat,v0/repeat,u/repeat,v1/repeat);
      if(i){const n=i*2;indices.push(n-2,n-1,n,n,n-1,n+1);}
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices,3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();add(g,material,casts,receives);
  }
  function strip(a,ya,b,yb,material,from=start,to=length,repeat=1.45,casts=true,receives=true) {
    if(to<=from)return;
    const samples=[],n=Math.max(1,Math.ceil((to-from)/.22));
    for(let i=0;i<=n;i++){
      const s=T.MathUtils.lerp(from,to,i/n), y1=typeof ya==="function"?ya(s):ya, y2=typeof yb==="function"?yb(s):yb;
      samples.push([point(s,a,y1),point(s,b,y2),s*(1-(a+b)/2/radius),y1,y1+Math.hypot(b-a,y2-y1)]);
    }
    quadStrip(samples,material,repeat,casts,receives);
  }
  // Fillet the moulding's cross-section before sweeping it along the wall.
  // Shared vertices across the curved faces retain smooth, continuous
  // normals, which gives timber, plaster and stone natural edge highlights.
  function roundedLine(points, radius, segments=5){
    const result=[points[0]];
    const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
    const mix=(a,b,t)=>a.map((v,i)=>T.MathUtils.lerp(v,b[i],t));
    for(let i=1;i<points.length-1;i++){
      const a=points[i-1],b=points[i],c=points[i+1];
      const ab=distance(a,b),bc=distance(b,c);
      if(ab<1e-6||bc<1e-6)continue;
      const cut=Math.min(radius,ab*.45,bc*.45);
      const first=mix(b,a,cut/ab),last=mix(b,c,cut/bc);
      for(let j=0;j<=segments;j++){
        const t=j/segments;
        result.push(mix(mix(first,b,t),mix(b,last,t),t));
      }
    }
    result.push(points[points.length-1]);
    return result;
  }
  function smoothGrid(rows,material,repeat=1.45,casts=true,receives=true){
    if(rows.length<2||rows[0].length<2)return;
    const cols=rows[0].length,vertices=[],uv=[],indices=[];
    let u=0;
    for(let i=0;i<rows.length;i++){
      if(i)u+=rows[i][0].distanceTo(rows[i-1][0]);
      let v=0;
      for(let j=0;j<cols;j++){
        const p=rows[i][j];
        if(j)v+=p.distanceTo(rows[i][j-1]);
        vertices.push(...p.toArray());uv.push(u/repeat,v/repeat);
        if(i&&j){
          const n=i*cols+j;
          indices.push(n-cols-1,n-cols,n-1,n-1,n-cols,n);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);
    g.computeVertexNormals();
    add(g,material,casts,receives);
  }
  function profile(side, coords, mat, from=start, to=length, rounding=.065){
    if(to<=from)return;
    const section=roundedLine(coords,rounding,rounding<.025?3:5);
    const steps=Math.max(1,Math.ceil((to-from)/.35));
    const rows=Array.from({length:steps+1},(_,i)=>{
      const s=T.MathUtils.lerp(from,to,i/steps);
      return section.map(([o,y])=>point(s,side*o,y));
    });
    smoothGrid(rows,mat);
  }
  const boxGeo=new T.BoxGeometry(1,1,1);
  const cylinderGeo=new T.CylinderGeometry(1,1,1,32);
  // These are centimetre-scale chandelier screws, finials and rings.
  // They need far fewer subdivisions than full-size display figures.
  const sphereGeo=new T.SphereGeometry(1,12,8);
  const torusGeo=new T.TorusGeometry(1,.035,8,48);
  const dummy=new T.Object3D();
  const batches=new Map();
  const roundedBoxes=new Map();
  function roundedBox(d,h,w,maximum=.065){
    const r=Math.min(maximum,d*.24,h*.24,w*.24);
    const key=[d,h,w,r].join(":");
    if(!roundedBoxes.has(key)){
      // Actual dimensions keep a round edge on both a tall column and a
      // thin horizontal ledge. Scaling a unit rounded cube would distort it.
      roundedBoxes.set(key,new RoundedBoxGeometry(d,h,w,r<.02?2:3,r));
    }
    return roundedBoxes.get(key);
  }
  function instance(g,m,p,scale,rotation=[0,0,0],casts=true,receives=true){
    const key=g.id+":"+m.id+":"+casts+":"+receives+":"+bay(p);
    if(!batches.has(key))batches.set(key,{g,m,casts,receives,transforms:[]});
    dummy.position.copy(p);dummy.scale.set(...scale);dummy.rotation.set(...rotation);dummy.updateMatrix();
    batches.get(key).transforms.push(dummy.matrix.clone());
  }
  function box(s,o,y,w,h,d,m){
    instance(roundedBox(d,h,w),m,point(s,o,y),[1,1,1],[0,-s/radius,0]);
  }
  // A complete bullnose ledge, including rounded end caps. Bend the original
  // solid to match the corridor, retaining the analytic normals of the fillet.
  const sillGeometryCache=new Map();
  function curvedLedge(s,o,y,stationWidth,h,d,mat,rounding){
    const key=[o,stationWidth,h,d,rounding].join(":");
    if(!sillGeometryCache.has(key)){
      const factor=1-o/radius;
      const g=new RoundedBoxGeometry(d,h,stationWidth*factor,4,rounding);
      const positions=g.getAttribute("position"),normals=g.getAttribute("normal");
      const origin=point(0,o,0);
      for(let i=0;i<positions.count;i++){
        const x=positions.getX(i),py=positions.getY(i),z=positions.getZ(i);
        const station=-z/factor,angle=station/radius;
        const p=point(station,o+x,py).sub(origin);
        const nx=normals.getX(i),ny=normals.getY(i),nz=normals.getZ(i);
        const stretch=(1-(o+x)/radius)/factor;
        const n=new T.Vector3(
          nx*Math.cos(angle)-nz*Math.sin(angle)/stretch,
          ny,
          nx*Math.sin(angle)+nz*Math.cos(angle)/stretch
        ).normalize();
        positions.setXYZ(i,p.x,p.y,p.z);normals.setXYZ(i,n.x,n.y,n.z);
      }
      g.computeBoundingBox();g.computeBoundingSphere();
      sillGeometryCache.set(key,g);
    }
    instance(sillGeometryCache.get(key),mat,point(s,o,y),[1,1,1],[0,-s/radius,0]);
  }
  function segment(a,b,thick,material,depth=thick){
    dummy.position.copy(a).add(b).multiplyScalar(.5);
    dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());
    dummy.scale.set(depth,a.distanceTo(b),thick);dummy.updateMatrix();
    const g=boxGeo.clone();g.applyMatrix4(dummy.matrix);add(g,material);
  }

  strip(-half,0,half,0,floor,start,length,1.55,false,true);
  for(const side of [-1,1]){
    strip(side*3.52,.004,side*3.12,.004,border,start,length,1.3,false,true);
    strip(side*3.12,.006,side*3.095,.006,agedGold,start,length,1.3,false,true);
    // Substantial 27 cm baseboard, projecting dado rails and a deep, stepped cornice.
    profile(side,[[3.6,0],[3.30,0],[3.30,.14],[3.34,.19],[3.34,.29],[3.40,.34],[3.60,.36]],trim);
    profile(side,[[3.34,.16],[3.30,.17],[3.32,.20],[3.38,.21]],agedGold);
    profile(side,[[3.6,.83],[3.40,.83],[3.36,.87],[3.36,.93],[3.41,.97],[3.6,1.0]],trim);
    profile(side,[[3.42,.91],[3.39,.92],[3.41,.945]],agedGold);
    profile(side,[[3.60,3.99],[3.47,3.99],[3.44,4.05],[3.44,4.11],[3.36,4.18],[3.28,4.18],
      [3.23,4.25],[3.15,4.29],[3.15,4.38],[2.96,4.43],[2.96,4.50]],trim);
    profile(side,[[3.45,4.055],[3.43,4.07],[3.43,4.10]],agedGold);
    profile(side,[[3.17,4.30],[3.14,4.32],[3.14,4.35]],agedGold);
    // A gold bead on the cornice and wide, painted ceiling edge.
    strip(side*3.60,4.50,side*2.7,4.50,coffer);
    profile(side,[[2.96,4.49],[2.77,4.49],[2.72,4.53],[2.72,4.62]],trim);
    profile(side,[[2.74,4.51],[2.72,4.53],[2.72,4.56]],agedGold);
  }
  strip(-2.72,4.62,2.72,4.62,ceiling);
  // Left is a solid painted gallery wall; right has actual arched window openings.
  strip(-half,0,-half,4.5,wall);
  strip(half,0,half,1.04,wall);
  const windowCenters=[];
  for(let s=-3.5;s<length-1.8;s+=5.15) if(s>start+1.8) windowCenters.push(s);
  const winW=1.62, spring=2.87, rise=1.02, sill=1.04;
  const top=(s,c,w=winW,r=rise)=>spring+r*Math.sqrt(Math.max(0,1-((s-c)/w)**2));
  let previous=start;
  for(const s of windowCenters){
    strip(half,sill,half,4.5,wall,previous,s-winW);
    strip(half,v=>top(v,s),half,4.5,wall,s-winW,s+winW);
    previous=s+winW;
  }
  strip(half,sill,half,4.5,wall,previous,length);

  // Deep moulded arch section. Each layer has an actual face and bevel.
  function archPath(s,side,width,bottom,base,height,offset) {
    const pts=[];
    // The upright section is straight: intermediate vertices do not change
    // its silhouette or UVs. Keep the full segmentation of the curved head.
    pts.push(point(s-width,side*offset,bottom),point(s-width,side*offset,base));
    for(let i=1;i<=36;i++){const a=Math.PI*(1-i/36);pts.push(point(s+Math.cos(a)*width,side*offset,base+Math.sin(a)*height));}
    pts.push(point(s+width,side*offset,bottom));
    return pts;
  }
  function archBand(s,side,bottom,base,layers,mat,casts=true) {
    const paths=roundedLine(layers,.045).map(([w,h,o])=>archPath(s,side,w,bottom,base,h,o));
    smoothGrid(paths[0].map((_,j)=>paths.map(path=>path[j])),mat,.7,casts,true);
  }
  function lowerPanel(s,side,w){
    strip(side*3.56,.39,side*3.56,.81,panel,s-w,s+w);
    const a=s-w,b=s+w;
    for(const y of [.41,.80]) {
      profile(side,[[3.55,y-.04],[3.51,y-.032],[3.49,y-.019],
        [3.49,y+.019],[3.51,y+.032],[3.55,y+.04]],trim,a,b,.018);
      profile(side,[[3.495,y-.009],[3.48,y-.004],[3.48,y+.004],[3.495,y+.009]],agedGold,a,b,.007);
    }
    for(const x of [a,b]){
      box(x,side*3.52,.605,.085,.43,.075,trim);
      box(x,side*3.47,.605,.015,.40,.014,agedGold);
    }
  }
  function pier(s,side) {
    // Layered plinth, fluted shaft and capital rather than a flat timber strip.
    box(s,side*3.35,.51,.66,.34,.44,trim);
    box(s,side*3.29,.70,.56,.09,.52,bevel);
    box(s,side*3.41,2.22,.45,2.95,.36,trim);
    box(s,side*3.205,2.22,.28,2.83,.065,inset);
    for(const d of [-.095,0,.095]) box(s+d,side*3.162,2.22,.019,2.72,.025,line);
    for(const [y,w,d,h,mat] of [[3.70,.49,.42,.12,bevel],[3.82,.60,.49,.12,trim],[3.925,.68,.56,.09,agedGold],[4.02,.75,.62,.11,trim]]){
      box(s,side*(3.6-d/2),y,w,h,d,mat);
    }
  }
  function lamp(s,side){
    box(s,side*3.12,2.49,.135,.40,.06,bronze);
    const base=point(s,side*3.02,2.36),tip=point(s,side*2.88,2.36);
    segment(base,tip,.035,bronze);
    instance(cylinderGeo,bronze,point(s,side*2.88,2.40),[.10,.06,.10]);
    instance(cylinderGeo,opal,point(s,side*2.88,2.57),[.085,.30,.085]);
    instance(cylinderGeo,bronze,point(s,side*2.88,2.73),[.10,.045,.10]);
  }

  for(let i=0;i<count;i+=2){
    const s=i*spacing+3.8;
    // Tall inset painted display panel, bordered by a wide, carved casing.
    const w=1.8,base=2.78,h=1.05;
    strip(-3.565,1.01,-3.565,v=>top(v,s,w,h)-(spring-base),inset,s-w,s+w);
    archBand(s,-1,1.01,base,[[1.77,1.01,3.56],[1.82,1.06,3.43],[1.94,1.17,3.40],
      [2.06,1.27,3.43],[2.13,1.31,3.56]],trim);
    archBand(s,-1,1.01,base,[[1.81,1.05,3.425],[1.86,1.10,3.405],[1.91,1.15,3.425]],agedGold);
    archBand(s,-1,1.01,base,[[2.03,1.22,3.435],[2.06,1.26,3.40],[2.10,1.29,3.445]],bevel);
    lowerPanel(s,-1,1.78);
    pier(s+spacing,-1);lamp(s+spacing,-1);
  }

  for(const s of windowCenters){
    const a=s-winW,b=s+winW;
    // Window reveals extend a full 36 cm through the masonry.
    archBand(s,1,sill,spring,[[winW,rise,3.60],[winW,rise,4.00]],wall);
    archBand(s,1,sill,spring,[[1.59,1.00,3.57],[1.66,1.05,3.43],[1.80,1.15,3.40],
      [1.91,1.25,3.45],[1.96,1.29,3.58]],trim);
    archBand(s,1,sill,spring,[[1.69,1.07,3.415],[1.72,1.10,3.38],[1.76,1.13,3.42]],agedGold);
    archBand(s,1,sill,spring,[[1.52,.95,3.91],[1.58,1.0,3.85],[1.63,1.03,3.91]],wood);
    strip(3.58,sill,4.0,sill,trim,a,b);
    curvedLedge(s,3.49,1.007,2*winW+.19,.09,.34,trim,.038);
    curvedLedge(s,3.48,1.07,2*winW+.26,.13,.43,bevel,.058);
    // Real mullions, a transom and the radial fanlight above.
    for(const x of [-winW+.08,-.53,.53,winW-.08]){
      box(s+x,3.90,(spring+sill)/2,.065,spring-sill,.09,wood);
    }
    for(const y of [sill+.08,2.02,spring]){
      strip(3.85,y-.046,3.85,y+.046,wood,a,b);
      strip(3.85,y+.046,3.95,y+.046,wood,a,b);
      strip(3.85,y-.046,3.95,y-.046,wood,a,b);
    }
    for(const angle of [Math.PI/4,Math.PI/2,3*Math.PI/4]){
      segment(point(s,3.91,spring),point(s+Math.cos(angle)*(winW-.05),3.91,spring+Math.sin(angle)*(rise-.05)),.045,wood,.055);
    }
    // Glazing behind all frames. UVs describe a complete window, and its
    // non-shadow-casting sky allows genuine daylight through the opening.
    const samples=[];
    for(let i=0;i<=36;i++){
      const x=T.MathUtils.lerp(a,b,i/36);
      samples.push([point(x,4.03,sill),point(x,4.03,top(x,s)),i/36,0,(top(x,s)-sill)/(spring+rise-sill)]);
    }
    quadStrip(samples,glass,1,false,false);
    lowerPanel(s,1,winW-.06);
    if(s+2.575<length-1) pier(s+2.575,1);
  }

  // Classical coffered ceiling with broad cross-beams and inset gilded edges.
  const fixtures=[];
  for(let s=-2;s<length-2;s+=spacing*2){
    const c=point(s,0,0);
    const at=(x,y,z)=>new T.Vector3(c.x+x,y,c.z+z);
    const beam=s+spacing;
    // Fine rectangular plaster relief and an aged-gold bead inside each
    // broad ceiling coffer, with the pendant centred on its panel.
    const from=Math.max(start,s-spacing+.43),to=Math.min(length,s+spacing-.43);
    for(const side of [-1,1]){
      profile(side,[[2.25,4.615],[2.16,4.61],[2.09,4.585],[2.07,4.585]],coffer,from,to,.04);
      profile(side,[[2.09,4.59],[2.07,4.575],[2.025,4.575],[2.015,4.585]],trim,from,to,.014);
      profile(side,[[2.025,4.58],[2.012,4.572],[1.995,4.58]],agedGold,from,to,.009);
    }
    for(const end of [from,to]){
      box(end,0,4.595,.18,.05,4.50,coffer);
      box(end+(end===from?.09:-.09),0,4.57,.025,.025,4.04,agedGold);
    }
    if(beam<length){
      box(beam,0,4.51,.48,.24,5.44,trim);
      box(beam,0,4.37,.37,.055,5.44,coffer);
      for(const d of [-.16,.16])box(beam+d,0,4.335,.035,.035,5.44,agedGold);
    }
    // Antique bronze and fluted opal-glass hanging light, assembled as a
    // real fixture: ceiling rose, short chain, gallery rim, glass and finial.
    instance(cylinderGeo,coffer,at(0,4.57,0),[.47,.08,.47]);
    instance(torusGeo,agedGold,at(0,4.52,0),[.44,.44,.65],[Math.PI/2,0,0]);
    instance(cylinderGeo,bronze,at(0,4.49,0),[.15,.08,.15]);
    for(let j=0;j<3;j++)instance(torusGeo,bronze,at(0,4.40-j*.075,0),[.038,.062,1.25],[0,j*Math.PI/2,0]);
    instance(cylinderGeo,bronze,at(0,4.15,0),[.088,.10,.088]);
    // Stepped canopy and gallery ring, with brass screw heads.
    instance(cylinderGeo,bronze,at(0,4.09,0),[.20,.060,.20]);
    const lt=(p)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),64);
    const dome=lt([[0,0],[.08,0],[.18,.025],[.28,.075],[.37,.15],[.405,.25],[.405,.29]]);
    dome.translate(c.x,3.77,c.z);add(dome,opal,false,true);
    const gallery=lt([[.395,0],[.42,0],[.435,.02],[.435,.062],[.41,.075],[.393,.075]]);
    gallery.translate(c.x,4.035,c.z);add(gallery,bronze);
    instance(torusGeo,agedGold,at(0,4.043,0),[.426,.426,.65],[Math.PI/2,0,0]);
    instance(torusGeo,bronze,at(0,3.81,0),[.105,.105,.45],[Math.PI/2,0,0]);
    instance(sphereGeo,bronze,at(0,3.745,0),[.045,.07,.045]);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      const pos=(r,y)=>at(Math.cos(a)*r,y,Math.sin(a)*r);
      instance(sphereGeo,agedGold,pos(.423,4.072),[.022,.022,.022]);
      const curve=new T.CatmullRomCurve3([pos(.07,3.777),pos(.17,3.795),pos(.28,3.845),pos(.37,3.92),pos(.409,4.037)]);
      // Delicate chased metal ribs frame the fluted glass bowl.
      add(new T.TubeGeometry(curve,16,.008,6,false),bronze);
      if(j%3===0)segment(pos(.13,4.095),pos(.37,4.064),.018,bronze);
    }
    fixtures.push({s,position:at(0,3.86,0)});
  }

  for(const s of [start,length])box(s,0,2.31,.3,4.62,7.2,wall);
  for(const {m,casts,receives,parts} of meshes.values()){
    const g=mergeGeometries(parts,false);
    if(!g)continue;
    const mesh=new T.Mesh(g,m);mesh.castShadow=casts;mesh.receiveShadow=receives;scene.add(mesh);
    parts.forEach(p=>p.dispose());
  }
  for(const {g,m,casts,receives,transforms} of batches.values()){
    const mesh=new T.InstancedMesh(g,m,transforms.length);
    transforms.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    mesh.castShadow=casts;mesh.receiveShadow=receives;mesh.computeBoundingSphere();scene.add(mesh);
  }
  const lamps=Array.from({length:2},()=>{
    const light=new T.PointLight(0xffe2ae,4,9,2);scene.add(light);return light;
  });
  // Low late-afternoon sun, genuinely passing through windows and casting
  // the deep window-frame and mannequin shadows visible in the reference.
  const sun=new T.DirectionalLight(0xffdfa8,5.0);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:.1,far:43});
  sun.shadow.bias=-.00015;
  sun.shadow.normalBias=.018;
  sun.shadow.radius=2;
  sun.shadow.autoUpdate=false;
  scene.add(sun,sun.target);
  let shadowStation=Infinity;
  return function updateLighting(s,mobile=false,force=false){
    // The architecture and mannequins are stationary. Retain the shadow
    // map during small camera movements instead of re-rendering it each frame.
    const resolution=mobile?1024:2048;
    if(sun.shadow.mapSize.x!==resolution){
      sun.shadow.map?.dispose(); sun.shadow.map=null;
      sun.shadow.mapSize.set(resolution,resolution); force=true;
    }
    if(force || Math.abs(s-shadowStation)>=1.8){
      shadowStation=s;
      const center=point(s+6,0,1.8),outside=point(s+6,1,1.8).sub(center).normalize();
      const forward=point(s+7,0,1.8).sub(center).normalize();
      sun.target.position.copy(center);
      sun.position.copy(center).addScaledVector(outside,18).addScaledVector(forward,-6);
      sun.position.y+=9.2;
      sun.target.updateMatrixWorld();
      sun.shadow.needsUpdate=true;
    }
    // Fade in/out the neighbouring pendants before exchanging them. This
    // avoids abrupt lighting flashes while walking past a fixture.
    const nearest=[...fixtures].sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s));
    lamps.forEach((lamp,i)=>{
      const fixture=nearest[i];
      if(fixture)lamp.position.copy(fixture.position);
      const d=fixture?Math.abs(fixture.s-s):Infinity;
      lamp.intensity=4*(1-T.MathUtils.smoothstep(d,spacing,spacing*2));
    });
  };
}
