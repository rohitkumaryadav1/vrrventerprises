import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Sculpted from the corresponding local studio references. Unseen dimensions
// and proportions are illustrative, and must not be treated as product specs.
const configs = [
  ["VRRVMFM001","female","gold","hip","gold",2.13,"products/vrrvmfm001.webp"],
  ["VRRVKM003","child","yellow","straight","white",1.48,"products/vrrvkm003.webp"],
  ["VRRVGLF001","female","black","hipClose","silverSquare",2.13,"products/vrrvglf001.webp"],
  ["VRRVHD002","half","canvas","","",1.89,"products/vrrvhd002.webp"],
  ["VRRVJM005","bust","black","","",1.75,"products/vrrvjm005.webp"],
  ["VRRVMGM001","female","gold","straight","none",2.05,"studio/vrrvmgm001.webp","abstract","goldDress"],
  ["VRRVFD001","fullForm","matteBlack","","",1.84,"products/vrrvfd001.webp"],
  ["VRRVSM004","male","grey","football","sports",2.0,"studio/vrrvsm004.webp","sculpted"],
  ["VRRVGLF004","female","black","stride","black",2.12,"products/vrrvglf004.webp"],
  ["VRRVLG001","lower","black","","",1.22,"studio/vrrvlg001.webp"],
  ["VRRVKM0014","child","skin","straight","none",1.45,"products/vrrvkm0014.webp","boy","boy"],
  ["ST-42","male","bronze","athletic","bronze",2.18,"studio/bronze-athletic-male-mannequin.webp"],
  ["VRRVSFM0013","female","bronze","crosslegged","seatedPlatform",1.58,"studio/vrrvsfm0013.webp","sculpted"],
  ["VRRVGLF005","trio","bronze","straight","bronze",2.01,"studio/vrrvglf005.webp"],
  ["VRRVMFM003","female","skin","fashion","none",2.12,"products/vrrvmfm003.webp","wig","blouseSkirt"],
  ["VRRVSMM001","male","ivory","seated","chair",1.72,"studio/vrrvsmm001.webp","maleHair"],
  ["ST-43","male","graphite","athletic","graphite",2.18,"studio/graphite-athletic-male-mannequin.webp"],
];
export const SHOWROOM_MODELS = Object.freeze(Object.fromEntries(configs.map(([code,style,finish,pose,base,height,preview,head,outfit])=>[
  code,{style,finish,pose,base,height,preview:"/catalogue/"+preview,head,outfit}
])));
export const hasShowroomModel=code=>Object.hasOwn(SHOWROOM_MODELS,code);
const vec=a=>new T.Vector3(...a);
const gaussian=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const palette={
  gold:[0xe1b869,.84,.31,.18],bronze:[0xa47747,.89,.32,.14],graphite:[0x444847,.69,.35,.12],
  black:[0x08090a,.10,.14,.92],yellow:[0xf7de02,.02,.18,.88],grey:[0xa6a5a1,.03,.44,.13],
  ivory:[0xd8cdb3,.02,.32,.27],skin:[0xd8bd94,0,.53,.13],matteBlack:[0x242324,0,.88,0],
  canvas:[0xd8c9a5,0,.86,0],silver:[0xb9bdc1,.98,.30,.1],white:[0xf0eeea,.02,.34,.38],
  dressGold:[0xb6965a,.83,.39,.35],polo:[0x24518d,0,.91,0],khaki:[0xc5a879,0,.87,0],
  blouse:[0x65696b,0,.82,0],skirt:[0x141619,0,.79,0],shoes:[0x111014,.04,.28,.58],
  hair:[0x30231c,.02,.43,.20],blond:[0xb79562,.03,.62,.08],wood:[0x84572f,0,.57,.12],
  upholstery:[0x858581,0,.94,0],platform:[0x4e493e,0,.62,0],seam:[0xc2b393,0,.93,0]
};
function materials(environment){
  const cache=new Map();
  return name=>{
    if(!cache.has(name)){
      const [color,metalness,roughness,clearcoat]=palette[name]??palette.ivory;
      const m=new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat,
        clearcoatRoughness:Math.max(.09,roughness*.65),
        ...(environment?{envMap:environment,envMapIntensity:metalness>.6?1.25:.80}:{})});
      m.name=name;cache.set(name,m);
    }
    return cache.get(name);
  };
}
function add(g,geometry,m,pos=null){
  const mesh=new T.Mesh(geometry,m);if(pos)mesh.position.set(...pos);
  mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;
}
function box(g,m,pos,size,r=.012){return add(g,new RoundedBoxGeometry(...size,2,r),m,pos);}
function cylinder(g,m,pos,r,h,r2=r){return add(g,new T.CylinderGeometry(r,r2,h,40),m,pos);}
function sphere(g,m,pos,scale){const o=add(g,new T.SphereGeometry(1,24,18),m,pos);o.scale.set(...scale);return o;}
function wire(g,m,points,r=.002){return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),points.length*5,r,7,false),m);}

// Closed, smooth elliptical sections along a 3D centreline. Parallel-
// transported frames keep the limb contours coherent through bent poses.
function loft(section,sculpt=null,radial=32,detail=5){
  const points=section.map(p=>vec(p.slice(0,3))),curve=new T.CatmullRomCurve3(points,false,"catmullrom",.5);
  const steps=(points.length-1)*detail,positions=[],uv=[],indices=[];
  let side,prev;
  function scalar(k,t){
    const p=t*(section.length-1),i=Math.min(section.length-2,Math.floor(p)),f=p-i;
    const a=section[Math.max(0,i-1)][k],b=section[i][k],c=section[i+1][k],d=section[Math.min(section.length-1,i+2)][k];
    return Math.max(.0008,.5*(2*b+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f));
  }
  for(let i=0;i<=steps;i++){
    const t=i/steps,c=curve.getPoint(t),tan=curve.getTangent(t).normalize();
    if(!side)side=tan.clone().cross(Math.abs(tan.z)>.9?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize();
    else side.applyQuaternion(new T.Quaternion().setFromUnitVectors(prev,tan)).addScaledVector(tan,-side.dot(tan)).normalize();
    const front=side.clone().cross(tan).normalize();prev=tan.clone();
    const w=scalar(3,t),d=scalar(4,t);
    for(let j=0;j<radial;j++){
      const a=j/radial*Math.PI*2,p=c.clone().addScaledVector(side,Math.cos(a)*w).addScaledVector(front,Math.sin(a)*d);
      sculpt?.(p,c,a,t);positions.push(...p.toArray());uv.push(j/radial,t);
      if(i){const p=(i-1)*radial+j,q=(i-1)*radial+(j+1)%radial;indices.push(p,p+radial,q,q,p+radial,q+radial);}
    }
  }
  const first=positions.length/3;positions.push(...points[0].toArray());uv.push(.5,0);
  const last=positions.length/3;positions.push(...points.at(-1).toArray());uv.push(.5,1);
  for(let j=0;j<radial;j++){const k=(j+1)%radial;indices.push(first,j,k,last,steps*radial+k,steps*radial+j);}
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
const shape=(g,m,s,fn=null,n=32,d=5)=>add(g,loft(s,fn,n,d),m);
const ring=(x,y,z,w,d)=>[x,y,z,w,d];
function between(a,b,t,w,d,offset=[0,0,0]){return [...vec(a).lerp(vec(b),t).add(vec(offset)).toArray(),w,d];}
function limb(g,m,A,B,C,kind,child=false,stub=false){
  const male=kind.startsWith("male"),leg=kind.endsWith("Leg"),f=child?.91:1,r=x=>x*f;
  const sections=leg?[
    [A[0]*.72,A[1]+.075,A[2],r(.042),r(.05)],
    [...A,r(male?.106:.091),r(male?.101:.087)],
    between(A,B,.20,r(male?.117:.099),r(male?.112:.093)),
    between(A,B,.60,r(male?.096:.079),r(male?.099:.074)),
    [...B,r(male?.058:.049),r(male?.065:.049)],
    between(B,C,.20,r(male?.078:.060),r(male?.078:.058),[0,0,-.018]),
    between(B,C,.44,r(male?.082:.063),r(male?.078:.058),[0,0,-.018]),
    between(B,C,.76,r(male?.044:.039),r(male?.044:.034)),
    [...C,r(stub?.039:male?.035:.030),r(stub?.035:male?.040:.032)]
  ]:[
    [A[0]*.76,A[1]+.048,A[2],r(.025),r(.033)],
    [...A,r(male?.083:.066),r(male?.085:.061)],
    between(A,B,.23,r(male?.079:.058),r(male?.078:.054)),
    between(A,B,.61,r(male?.061:.045),r(male?.064:.043)),
    [...B,r(male?.043:.032),r(male?.047:.033)],
    between(B,C,.29,r(male?.060:.043),r(male?.054:.036)),
    between(B,C,.68,r(male?.037:.028),r(male?.037:.026)),
    [...C,r(male?.028:.022),r(male?.031:.022)]
  ];
  return shape(g,m,sections,null,28,4);
}
function hand(g,m,wrist,direction,side,scale=1,hip=false){
  const W=vec(wrist),D=vec(direction).normalize();
  let across=new T.Vector3(0,0,1).cross(D).normalize();if(across.length()<.01)across.set(side,0,0);
  if(across.x*side<0)across.negate();
  const front=D.clone().cross(across).normalize();
  const p=(u,a=0,b=0)=>W.clone().addScaledVector(D,u*scale).addScaledVector(across,a*scale).addScaledVector(front,b*scale).toArray();
  shape(g,m,[[...p(-.010),.024*scale,.019*scale],[...p(.035),.033*scale,.021*scale],[...p(.073),.035*scale,.017*scale],[...p(.082),.029*scale,.015*scale]],null,22,4);
  for(let i=0;i<4;i++){
    const a=(i-1.5)*.0165,l=[.063,.073,.069,.054][i],k=hip?.014:.019;
    shape(g,m,[[...p(.069,a),.0095*scale,.010*scale],[...p(.069+l*.45,a),.009*scale,.009*scale],
      [...p(.069+l*.81,a*.93,k),.0075*scale,.007*scale],[...p(.069+l,a*.87,k+.005),.0025*scale,.0025*scale]],null,12,3);
  }
  shape(g,m,[[...p(.031,-.029,.001),.013*scale,.012*scale],[...p(.050,-.040,.012),.012*scale,.010*scale],
    [...p(.072,-.037,.020),.009*scale,.009*scale],[...p(.089,-.027,.025),.003*scale,.003*scale]],null,14,3);
}
let footSources = {};
function foot(g,m,A,side,size=1,turn=0){
  // The existing CC0 mesh supplies modeled heel and toe detail; the new
  // pose, shape and material still come from the studio-specific product.
  if(footSources[side]&&!["white","yellow","shoes"].includes(m.name)){
    const geo=footSources[side].clone();geo.scale(size,size,size);geo.rotateY(turn);
    return add(g,geo,m,A);
  }
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turn),p=(x,y,z)=>vec([x*size,y*size,z*size]).applyQuaternion(q).add(vec(A)).toArray();
  shape(g,m,[[...p(0,.024,-.028),.03*size,.031*size],[...p(0,-.040,-.015),.038*size,.039*size],
    [...p(-side*.002,-.052,.044),.047*size,.032*size],[...p(-side*.008,-.057,.103),.047*size,.025*size],
    [...p(-side*.011,-.063,.139),.038*size,.019*size],[...p(-side*.013,-.064,.155),.005*size,.006*size]],null,26,4);
}
function eggHead(g,m,[x,y,z],child=false){
  const h=child?.345:.285,w=child?.105:.0835,d=child?.096:.082;
  const geo=new T.SphereGeometry(1,48,32),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
    const taper=1+.13*b-.16*Math.max(0,-b)**2;
    p.setXYZ(i,a*w*taper,b*h*.5,c*d*(1+.08*b)-.006*b-.008*Math.max(0,c)**5);
  }
  geo.computeVertexNormals();
  return add(g,geo,m,[x,y,z]);
}
let headSource;
const faceReferences={};
async function loadFaceReference(kind,path){
  const img=new Image();img.src=path;
  try{
    await img.decode();
    const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
    const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);
    faceReferences[kind]={image:ctx.getImageData(0,0,c.width,c.height),width:c.width,height:c.height};
  }catch{/* Retain molded skin if the source preview is unavailable. */}
}
function extractMesh(vertices,faces,filter){
  const used=new Map(),pos=[],uv=[],indices=[];
  for(let i=0;i<faces.length;i+=3){
    const tri=[faces[i],faces[i+1],faces[i+2]];
    if(tri.some(j=>!filter(vertices[j*3],vertices[j*3+1],vertices[j*3+2])))continue;
    for(const j of tri){
      if(!used.has(j)){used.set(j,pos.length/3);pos.push(vertices[j*3],vertices[j*3+1],vertices[j*3+2]);uv.push(.5+vertices[j*3]/2,(vertices[j*3+1]-6.12)/2.4);}
      indices.push(used.get(j));
    }
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();
  return g;
}
export async function loadMannequinHead(){
  if(headSource!==undefined)return headSource;
  try{
    const response=await fetch("/body.bin");if(!response.ok)throw Error("Missing mesh");
    const buffer=await response.arrayBuffer(),n=new DataView(buffer).getUint32(0,true);
    const vertices=new Float32Array(buffer,4,n*3),faces=new Uint16Array(buffer,4+n*12);
    const g=extractMesh(vertices,faces,(_,y)=>y>=6.12);
    const size=g.boundingBox.getSize(new T.Vector3()),c=g.boundingBox.getCenter(new T.Vector3());
    g.translate(-c.x,-c.y,-c.z);g.scale(1/size.x,1/size.y,1/size.z);headSource=g;
    for(const side of [-1,1]){
      const f=extractMesh(vertices,faces,(x,y)=>x*side>0&&y<=-7.08);
      f.translate(-side*2.23,7.11,.035);f.scale(.082,.082,.082);footSources[side]=f;
    }
    await Promise.all([
      loadFaceReference("boy",SHOWROOM_MODELS.VRRVKM0014.preview),
      loadFaceReference("wig",SHOWROOM_MODELS.VRRVMFM003.preview),
    ]);
  }catch{headSource=null;}
  return headSource;
}
function sculptHead(g,M,[x,y,z],head,m,source,child=false){
  if(!source){eggHead(g,M,[x,y,z],child);return;}
  const h=child?.315:.273,w=child?.204:.171,d=child?.185:.164;
  const geo=source.clone();
  let faceMaterial=M;
  const reference=faceReferences[head];
  if(reference){
    // Sample colour only from the supplied frontal studio image. The depth,
    // geometry, normal directions, highlights and shadows remain live 3D.
    const pos=geo.attributes.position,norm=geo.attributes.normal,colors=[];
    const [cx,cy,wx,hy]=head==="boy"?[500,137,190,224]:[532,104,152,158];
    for(let i=0;i<pos.count;i++){
      const px=Math.max(0,Math.min(reference.width-1,Math.round(cx+pos.getX(i)*wx)));
      const py=Math.max(0,Math.min(reference.height-1,Math.round(cy-pos.getY(i)*hy)));
      const k=(py*reference.width+px)*4,src=reference.image.data;
      const c=new T.Color().setRGB(src[k]/255,src[k+1]/255,src[k+2]/255,T.SRGBColorSpace);
      const f=T.MathUtils.clamp((pos.getZ(i)+.03)/.35,0,1)*T.MathUtils.clamp((norm.getZ(i)+.12)/.65,0,1);
      const bright=src[k]>245&&src[k+1]>245&&src[k+2]>245;
      colors.push(...M.color.clone().lerp(c,bright?0:f*.85).toArray());
    }
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    faceMaterial=M.clone();faceMaterial.color.set(0xffffff);faceMaterial.vertexColors=true;
  }
  geo.scale(w,h,d);add(g,geo,faceMaterial,[x,y,z]);
  if(head==="sculpted")return;
  const hair=head==="wig"?m("hair"):head==="boy"?m("blond"):M;
  shape(g,hair,[ring(x,y+.012,z-.022,w*.50,d*.53),ring(x,y+h*.25,z-.015,w*.53,d*.53),
    ring(x,y+h*.44,z-.005,w*.38,d*.42),ring(x,y+h*.54,z-.005,.004,.004)],null,34,5);
  if(head==="wig"){
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const o=j*.014;
      shape(g,hair,[ring(x+s*(.048+o),y+.12,z+.008,.024,.028),ring(x+s*(.09+o*.7),y+.04,z+.035,.033,.033),
        ring(x+s*(.085+o*.8),y-.055,z+.049,.035,.030),ring(x+s*(.112+o*.85),y-.137,z+.04,.032,.030),
        ring(x+s*(.105+o),y-.22,z+.062,.028,.027),ring(x+s*(.12+o*.8),y-.30,z+.066,.021,.021),
        ring(x+s*(.112+o*.85),y-.34-j*.008,z+.077,.005,.005)],
        (p,c,a,t)=>p.addScaledVector(p.clone().sub(c),.04*Math.sin(a*9+t*3)),20,4);
    }
    shape(g,hair,[ring(x,y+.075,z-.057,.087,.033),ring(x,y-.02,z-.079,.111,.035),ring(x,y-.15,z-.071,.133,.04),ring(x,y-.28,z-.048,.135,.031),ring(x,y-.34,z-.026,.088,.009)],null,30,4);
  }else for(let j=0;j<10;j++){
    const s=(j/9-.5)*w;wire(g,hair,[[x+s*.55,y+h*.47,z-.012],[x+s,y+h*.38,z+d*.27],[x+s*.9-w*.085,y+h*.14+(j%3)*.012,z+d*.46]],.009);
  }
}
function torsoProfile(kind,shift=0){
  const rows=kind==="child"?[
    [.87,0,.045,.052],[.94,0,.115,.086],[1.05,0,.137,.092],[1.18,0,.126,.088],
    [1.32,0,.134,.089],[1.43,0,.151,.085],[1.51,0,.157,.070],[1.57,0,.105,.055],
    [1.62,.002,.064,.053],[1.72,.004,.058,.052]
  ]:kind==="male"?[
    [.89,0,.056,.060],[1.0,0,.143,.101],[1.12,0,.143,.101],[1.24,0,.130,.095],
    [1.36,0,.154,.101],[1.49,0,.208,.123],[1.58,-.005,.223,.113],[1.63,-.007,.174,.075],
    [1.68,.003,.076,.066],[1.76,.004,.067,.062]
  ]:[
    [.91,.004,.045,.047],[.96,.004,.112,.090],[1.04,-.006,.166,.105],[1.13,-.005,.145,.094],
    [1.24,0,.111,.076],[1.35,0,.131,.084],[1.45,.002,.152,.099],[1.55,-.009,.166,.075],
    [1.61,-.005,.158,.061],[1.66,.002,.087,.048],[1.70,.004,.054,.046],[1.77,.004,.052,.047]
  ];
  return rows.map(([y,z,w,d])=>ring(0,y+shift,z,w,d));
}
function torsoSculpt(kind,shift=0){
  return (p,c,a)=>{
    const f=Math.max(0,Math.sin(a)),b=Math.max(0,-Math.sin(a)),y=p.y-shift,x=Math.abs(p.x-c.x);
    if(kind==="female"){
      p.z+=.047*gaussian(y,1.46,.08)*gaussian(x,.077,.062)*Math.pow(f,.7);
      p.z-=.018*gaussian(y,1.45,.055)*gaussian(x,0,.035)*f;
      p.z-=.026*gaussian(y,1.035,.12)*gaussian(x,.085,.074)*b;
    }else if(kind==="male"){
      p.z+=.043*gaussian(y,1.52,.08)*gaussian(x,.105,.078)*Math.pow(f,.7);
      for(const k of [1.22,1.31,1.40])p.z+=.021*gaussian(y,k,.042)*gaussian(x,.067,.067)*f;
      p.z-=.01*gaussian(y,1.4,.20)*gaussian(x,0,.027)*f;
    }
  };
}
// The studio poses are individual joint layouts, rather than variations in
// colour on one fixed human body. Coordinates are in the model's local space.
function poseFor(kind,pose){
  const male=kind==="male",child=kind==="child",sh=male?.207:child?.151:.168,sy=child?1.48:1.56;
  const hip=male?.093:child?.081:.087,hy=child?.99:1.015,kY=child?.56:.558,ankY=.102;
  const p={
    leftArm:[[-sh,sy,0],[-sh-.055,child?1.19:1.28,.012],[-sh-.05,child?.965:1.035,.018],[-.055,-1,.03]],
    rightArm:[[sh,sy,0],[sh+.055,child?1.19:1.28,.012],[sh+.05,child?.965:1.035,.018],[.055,-1,.03]],
    leftLeg:[[-hip,hy,0],[-hip-.011,kY,.012],[-hip-.014,ankY,.01],-.06],
    rightLeg:[[hip,hy,0],[hip+.011,kY,.012],[hip+.014,ankY,.01],.06],
    shift:0,head:[0,child?1.84:1.88,.013]
  };
  if(pose==="hip"||pose==="hipClose"){
    p.leftArm=[[-sh,sy,0],[-.382,1.34,.015],[-.204,1.19,.067],[.86,.42,.05]];
    p.rightArm=[[sh,sy,0],[.202,1.28,.018],[.218,1.045,.023],[-.02,-1,.06]];
    if(pose==="hip"){
      p.leftLeg=[[-.082,1.005,0],[-.086,.563,.029],[-.066,.103,.02],-.10];
      p.rightLeg=[[.09,1.015,0],[.204,.568,-.009],[.329,.103,.037],.19];
    }else{
      p.leftLeg=[[-.087,1.015,0],[-.074,.568,.023],[-.080,.103,.02],-.04];
      p.rightLeg=[[.087,1.015,0],[.069,.562,-.008],[.081,.103,.012],.07];
    }
  }
  if(["stride","fashion","athletic"].includes(pose)){
    p.rightLeg=[[hip,hy,0],[hip+.055,kY,-.027],[hip+.142,ankY,pose==="athletic"?.13:.018],.15];
    p.leftLeg=[[-hip,hy,0],[-hip-.019,kY,.033],[-hip+.012,ankY,-.028],-.12];
    if(pose==="fashion"){
      p.leftArm=[[-sh,sy,0],[-.178,1.28,.026],[-.198,1.045,.052],[0,-1,.05]];
      p.rightArm=[[sh,sy,0],[.198,1.28,.02],[.207,1.048,.043],[0,-1,.03]];
    }
    if(pose==="athletic"){
      p.leftArm=[[-sh,sy,0],[-.264,1.29,-.005],[-.249,1.012,.03],[.08,-1,.10]];
      p.rightArm=[[sh,sy,0],[.263,1.29,.007],[.247,1.012,.023],[-.06,-1,.11]];
      p.head=[.026,1.88,.018];
    }
  }
  if(pose==="football"){
    p.leftLeg=[[-.092,1.04,-.05],[-.142,.60,-.13],[-.20,.65,-.55],-.23];
    p.rightLeg=[[.095,1.04,0],[.145,.60,.24],[.13,.103,.10],.14];
    p.leftArm=[[-.21,1.57,.04],[-.31,1.29,-.13],[-.37,1.05,-.28],[-.1,-.9,-.35]];
    p.rightArm=[[.21,1.57,.04],[.30,1.29,.18],[.33,1.08,.28],[.08,-.95,.22]];
    p.head=[0,1.83,.19];
  }
  if(pose==="seated"){
    p.shift=-.40;p.head=[0,1.48,.035];
    p.leftArm=[[-.208,1.16,0],[-.335,.89,.15],[-.13,.70,.32],[.06,-.26,.98]];
    p.rightArm=[[.208,1.16,0],[.335,.89,.15],[.13,.70,.32],[-.06,-.26,.98]];
    p.leftLeg=[[-.105,.63,.03],[-.215,.61,.39],[-.235,.104,.46],-.17];
    p.rightLeg=[[.105,.63,.03],[.215,.61,.39],[.235,.104,.46],.17];
  }
  if(pose==="crosslegged"){
    p.shift=-.76;p.head=[0,1.12,.011];
    p.leftArm=[[-.168,.80,0],[-.222,.54,.05],[-.40,.21,.17],[-1,-.07,.12]];
    p.rightArm=[[.168,.80,0],[.222,.54,.05],[.40,.21,.17],[1,-.07,.12]];
    p.leftLeg=[[-.079,.255,0],[.246,.37,.25],[-.32,.17,.41],-.75];
    p.rightLeg=[[.077,.255,0],[-.26,.22,.16],[.29,.16,.02],.7];
  }
  return p;
}
function outfit(g,m,kind){
  if(kind==="goldDress"){
    shape(g,m("dressGold"),[ring(0,.66,0,.160,.108),ring(0,.72,0,.160,.108),ring(0,1.05,-.005,.174,.111),
      ring(0,1.19,0,.126,.090),ring(0,1.29,0,.122,.086),ring(0,1.45,.017,.160,.131),ring(0,1.54,-.004,.148,.085)],
      (p,c,a,t)=>p.addScaledVector(p.clone().sub(c),.012*Math.sin(a*38+t*10)),48,6);
    for(const s of [-1,1])wire(g,m("dressGold"),[[s*.114,1.52,.076],[s*.128,1.60,0],[s*.114,1.52,-.060]],.009);
  }else if(kind==="boy"){
    shape(g,m("polo"),[ring(0,1.032,0,.155,.105),ring(0,1.10,0,.151,.105),ring(0,1.23,0,.139,.097),
      ring(0,1.39,0,.149,.099),ring(0,1.49,0,.169,.081),ring(0,1.55,0,.102,.06),ring(0,1.60,0,.072,.06)],
      (p,c,a,t)=>p.addScaledVector(p.clone().sub(c),.013*Math.sin(a*14+t*8)),44,5);
    for(const s of [-1,1]){
      shape(g,m("polo"),[ring(s*.042,1.60,.054,.036,.016),ring(s*.07,1.56,.065,.044,.013),ring(s*.085,1.515,.070,.012,.007)],null,18,4);
      shape(g,m("khaki"),[ring(s*.083,.70,0,.077,.082),ring(s*.084,.76,0,.083,.086),ring(s*.081,.91,0,.089,.095),
        ring(s*.077,1.05,0,.087,.103)],(p,c,a,t)=>p.addScaledVector(p.clone().sub(c),.012*Math.sin(a*10+t*9)),32,4);
    }
    box(g,m("polo"),[0,1.48,.104],[.049,.13,.013],.004);
    for(const y of [1.53,1.48])sphere(g,m("white"),[0,y,.113],[.007,.007,.003]);
  }else if(kind==="blouseSkirt"){
    shape(g,m("blouse"),[ring(0,1.20,0,.139,.097),ring(0,1.28,0,.140,.094),ring(0,1.43,.005,.169,.126),
      ring(0,1.55,0,.184,.091),ring(0,1.61,0,.145,.069),ring(0,1.66,0,.076,.055)],
      (p,c,a,t)=>p.addScaledVector(p.clone().sub(c),.022*Math.sin(a*25+t*5)),48,5);
    for(const y of [1.31,1.39,1.47,1.55])sphere(g,m("shoes"),[0,y,.116],[.006,.006,.005]);
    shape(g,m("skirt"),[ring(0,.68,0,.252,.171),ring(0,.73,0,.245,.166),ring(0,.95,0,.203,.133),
      ring(0,1.17,0,.142,.096),ring(0,1.23,0,.130,.089)],
      (p,c,a,t)=>p.addScaledVector(p.clone().sub(c),.065*(1-t)*Math.cos(a*28)),96,5);
    shape(g,m("skirt"),[ring(0,1.20,0,.138,.098),ring(0,1.24,0,.136,.096)],null,48,4);
  }
}
function chair(g,m){
  box(g,m("upholstery"),[0,.475,.12],[.61,.145,.59],.045);
  box(g,m("upholstery"),[0,.83,-.18],[.59,.67,.115],.044);
  for(const s of [-1,1]){
    box(g,m("wood"),[s*.324,.335,.36],[.065,.66,.065],.009);
    box(g,m("wood"),[s*.324,.57,-.23],[.065,1.14,.065],.009);
    box(g,m("wood"),[s*.324,.735,.066],[.094,.068,.65],.014);
    box(g,m("wood"),[s*.324,.39,.067],[.075,.095,.65],.01);
  }
  box(g,m("wood"),[0,.373,.36],[.67,.105,.066],.01);
  box(g,m("wood"),[0,.37,-.25],[.67,.105,.068],.01);
}
function football(g,m){
  const center=vec([.24,.113,.40]),r=.109;
  add(g,new T.SphereGeometry(r,32,24),m("white"),center.toArray());
  const ico=new T.IcosahedronGeometry(1,0),coords=ico.getAttribute("position"),unique=[];
  for(let i=0;i<coords.count;i++){const p=new T.Vector3().fromBufferAttribute(coords,i).normalize();if(!unique.some(a=>a.distanceTo(p)<.001))unique.push(p);}
  for(const n of unique){
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),n),pos=[...center.clone().addScaledVector(n,r+.001).toArray()],idx=[];
    for(let j=0;j<5;j++){
      const a=j/5*Math.PI*2,d=vec([Math.cos(a)*.35,Math.sin(a)*.35,1]).normalize().applyQuaternion(q);
      pos.push(...center.clone().addScaledVector(d,r+.001).toArray());idx.push(0,j+1,(j+1)%5+1);
    }
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geo.setAttribute("uv",new T.Float32BufferAttribute(new Float32Array(12),2));geo.setIndex(idx);geo.computeVertexNormals();
    add(g,geo,m("matteBlack"));
  }
  ico.dispose();
}
function displayBase(g,m,kind,pose){
  if(!kind||kind==="none")return;
  if(kind==="chair"){chair(g,m);return;}
  if(kind==="seatedPlatform"){box(g,m("platform"),[0,.07,.12],[1.03,.14,.88],.035);return;}
  if(kind==="silverSquare"){box(g,m("silver"),[0,.018,.02],[.51,.035,.45],.008);return;}
  const offset=["hip","athletic"].includes(pose)?-.067:0;
  cylinder(g,m(kind==="sports"?"grey":kind),[offset,.018,0],kind==="white"?.30:kind==="sports"?.22:.26,.036);
  if(["gold","bronze","graphite"].includes(kind))cylinder(g,m(kind),[-.075,.138,-.045],.01,.24);
}
function figure(cfg,m,source){
  const g=new T.Group(),kind=cfg.style,child=kind==="child",male=kind==="male",p=poseFor(kind,cfg.pose),M=m(cfg.finish);
  let torso=torsoProfile(kind,p.shift);
  if(cfg.pose==="football")torso=torso.map(a=>{const b=a.slice();b[2]+=(b[1]-1.02)*.19;return b;});
  shape(g,M,torso,torsoSculpt(kind,p.shift),48,6);
  for(const [s,arm,leg] of [[-1,p.leftArm,p.leftLeg],[1,p.rightArm,p.rightLeg]]){
    limb(g,M,arm[0],arm[1],arm[2],male?"maleArm":"femaleArm",child);
    hand(g,M,arm[2],arm[3],s,child?.84:male?1.13:1,s===-1&&cfg.pose?.startsWith("hip"));
    limb(g,M,leg[0],leg[1],leg[2],male?"maleLeg":"femaleLeg",child);
    foot(g,cfg.outfit==="boy"?m("white"):cfg.outfit==="blouseSkirt"?m("shoes"):M,leg[2],s,male?1.15:1,leg[3]);
    if(cfg.outfit==="boy"){
      box(g,m("white"),[leg[2][0],.045,leg[2][2]+.048],[.115,.033,.235],.013);
      for(let j=0;j<5;j++)wire(g,m("white"),[[leg[2][0]-.035,.115-j*.006,leg[2][2]+.004+j*.016],
        [leg[2][0]+.035,.115-j*.006,leg[2][2]+.012+j*.016]],.0035);
      shape(g,m("polo"),[between(arm[0],arm[1],.26,.056,.055),between(arm[0],arm[1],.38,.058,.054)],null,28,4);
    }
    if(cfg.outfit==="blouseSkirt"){
      shape(g,m("blouse"),[[...arm[0],.074,.07],between(arm[0],arm[1],.52,.06,.058),[...arm[1],.058,.054],
        between(arm[1],arm[2],.73,.049,.047),[...arm[2],.028,.027]],
        (pt,c,a,t)=>pt.addScaledVector(pt.clone().sub(c),.037*Math.cos(a*18+t*7)),32,5);
    }
  }
  if(cfg.head&&cfg.head!=="abstract")sculptHead(g,M,p.head,cfg.head,m,source,child);
  else eggHead(g,M,p.head,child);
  if(cfg.outfit)outfit(g,m,cfg.outfit);
  if(cfg.outfit==="blouseSkirt"){
    const w=p.leftArm[2];
    box(g,m("shoes"),[w[0]-.037,w[1]-.235,w[2]+.035],[.186,.186,.089],.024);
    wire(g,m("shoes"),[[w[0]-.111,w[1]-.159,w[2]+.03],[w[0]-.107,w[1]-.052,w[2]+.04],
      [w[0]-.034,w[1]-.018,w[2]+.04],[w[0]+.024,w[1]-.16,w[2]+.03]],.011);
    box(g,m("gold"),[w[0]-.036,w[1]-.216,w[2]+.084],[.035,.023,.009],.003);
  }
  displayBase(g,m,cfg.base,cfg.pose);
  if(cfg.pose==="football")football(g,m);
  return g;
}
function halfForm(m){
  const g=new T.Group(),M=m("canvas");
  shape(g,M,[ring(0,.88,0,.212,.127),ring(0,.90,0,.226,.135),ring(0,1.08,0,.217,.13),
    ring(0,1.25,0,.231,.138),ring(0,1.47,0,.282,.154),ring(0,1.61,0,.291,.145),
    ring(0,1.65,0,.221,.123),ring(0,1.73,0,.115,.09),ring(0,1.86,0,.076,.072)],null,48,6);
  wire(g,m("seam"),[[0,.90,.135],[0,1.13,.136],[0,1.45,.155],[0,1.72,.09],[0,1.85,.071]],.0014);
  for(const s of [-1,1])wire(g,m("seam"),[[s*.129,.90,.107],[s*.144,1.17,.106],[s*.194,1.48,.112],
    [s*.216,1.61,.082],[s*.066,1.76,.065]],.0014);
  cylinder(g,m("silver"),[0,1.865,0],.077,.039);
  cylinder(g,m("silver"),[0,.457,0],.024,.84);
  cylinder(g,m("silver"),[0,.89,0],.034,.057);
  box(g,m("silver"),[0,.025,.025],[.50,.05,.43],.012);
  return g;
}
function fullForm(m){
  const g=new T.Group(),M=m("matteBlack");
  shape(g,M,torsoProfile("female").map(a=>{const b=a.slice();if(b[1]>1.55)b[3]*=1.08;return b;}),torsoSculpt("female"),48,6);
  for(const s of [-1,1]){
    limb(g,M,[s*.087,1.015,0],[s*.073,.56,.014],[s*.076,.025,0],"femaleLeg",false,true);
    shape(g,M,[ring(s*.158,1.56,0,.05,.057),ring(s*.18,1.50,0,.044,.052),ring(s*.174,1.46,0,.015,.023)],null,28,4);
  }
  cylinder(g,M,[0,1.77,0],.052,.013);return g;
}
function lowerForm(m){
  const g=new T.Group(),M=m("black");
  shape(g,M,[ring(0,.86,0,.039,.049),ring(0,.93,0,.114,.098),ring(0,1.04,0,.162,.105),
    ring(0,1.15,0,.147,.093),ring(0,1.20,0,.126,.086),ring(0,1.24,0,.125,.085)],torsoSculpt("female"),48,6);
  for(const [s,a,b,c] of [[-1,[-.084,1.03,0],[-.12,.55,-.02],[-.19,.103,.015]],[1,[.084,1.03,0],[.075,.55,.02],[.106,.103,.01]]]){
    limb(g,M,a,b,c,"femaleLeg");foot(g,M,c,s,1,s*.10);
  }
  box(g,m("silver"),[0,.018,.02],[.52,.036,.46],.008);return g;
}
function jewellery(m,source){
  const g=new T.Group(),M=m("black");
  // Neutral showroom pedestal beneath the actual tapered jewellery bust.
  box(g,m("platform"),[0,.41,0],[.52,.82,.47],.027);
  shape(g,M,[ring(0,.82,0,.132,.1),ring(0,.84,0,.151,.11),ring(0,.99,0,.174,.118),
    ring(0,1.16,0,.216,.126),ring(0,1.27,0,.236,.108),ring(0,1.31,0,.204,.095),
    ring(0,1.36,0,.104,.069),ring(0,1.43,0,.072,.065),ring(0,1.57,.003,.065,.062)],null,48,6);
  sculptHead(g,M,[0,1.69,.011],"maleHair",m,source);return g;
}
function optimize(group,height){
  group.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(group),factor=height/(bounds.max.y-bounds.min.y);
  group.scale.multiplyScalar(factor);group.position.y=-bounds.min.y*factor;
  group.updateMatrixWorld(true);
  const batches=new Map();
  group.traverse(obj=>{
    if(!obj.isMesh)return;
    const geometry=obj.geometry.clone();geometry.applyMatrix4(obj.matrixWorld);
    const key=obj.material.uuid+":"+Boolean(geometry.index);
    if(!batches.has(key))batches.set(key,{m:obj.material,geos:[]});
    batches.get(key).geos.push(geometry);
  });
  const result=new T.Group();
  for(const {m,geos} of batches.values()){
    const geo=mergeGeometries(geos,false);
    if(geo){add(result,geo,m);geos.forEach(g=>g.dispose());}
    else for(const g of geos)add(result,g,m);
  }
  group.traverse(obj=>{if(obj.isMesh)obj.geometry.dispose();});
  return result;
}
export function createShowroomModel(code,{environment=null,head=null}={}){
  const cfg=SHOWROOM_MODELS[code];if(!cfg)return null;
  const m=materials(environment);let group;
  if(cfg.style==="half")group=halfForm(m);
  else if(cfg.style==="fullForm")group=fullForm(m);
  else if(cfg.style==="lower")group=lowerForm(m);
  else if(cfg.style==="bust")group=jewellery(m,head);
  else if(cfg.style==="trio"){
    group=new T.Group();
    for(const [i,finish] of ["graphite","bronze","white"].entries()){
      const model=figure({style:"female",finish,pose:i===1?"straight":"stride",base:finish},m,head);
      model.position.set((i-1)*.55,0,i===1?.065:-.075);
      model.rotation.y=(i-1)*-.07;group.add(model);
    }
  }else group=figure(cfg,m,head);
  const result=optimize(group,cfg.height);
  result.name=code;result.userData={code,studioPreview:cfg.preview,approximate:true};
  return result;
}
