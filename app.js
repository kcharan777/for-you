import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const host = document.querySelector('#canvas-wrap');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
scene.fog = new THREE.FogExp2(0x080608, 0.025);
const camera = new THREE.PerspectiveCamera(35, innerWidth/innerHeight, .1, 100);
camera.position.set(8.6, 5.2, 12.5);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0,1.25,0); controls.enableDamping=true; controls.dampingFactor=.045;
controls.minDistance=7; controls.maxDistance=23; controls.maxPolarAngle=Math.PI*.84;
controls.autoRotate=true; controls.autoRotateSpeed=.45;

scene.add(new THREE.AmbientLight(0xffd9e7,1.25));
const key = new THREE.DirectionalLight(0xffe8f1,3.0); key.position.set(-5,9,7); scene.add(key);
const rim = new THREE.DirectionalLight(0x75baff,2.1); rim.position.set(6,5,-7); scene.add(rim);
const pinkFill = new THREE.PointLight(0xff5b9e,32,14); pinkFill.position.set(-4,2,4); scene.add(pinkFill);

const bouquet = new THREE.Group(); scene.add(bouquet);
const materials = {
  leaf:new THREE.MeshStandardMaterial({color:0x326b3d,roughness:.78,side:THREE.DoubleSide}),
  leafLight:new THREE.MeshStandardMaterial({color:0x75ad58,roughness:.72,side:THREE.DoubleSide}),
  wrap:new THREE.MeshStandardMaterial({color:0xe79ab2,roughness:.65,side:THREE.DoubleSide}),
  wrapLight:new THREE.MeshStandardMaterial({color:0xffc5d4,roughness:.58,side:THREE.DoubleSide}),
  ribbon:new THREE.MeshStandardMaterial({color:0xffe6df,roughness:.32,metalness:.08,side:THREE.DoubleSide}),
  gold:new THREE.MeshStandardMaterial({color:0xd7a34e,metalness:.62,roughness:.28}),
  white:new THREE.MeshPhysicalMaterial({color:0xfff7fa,roughness:.32,clearcoat:.45,side:THREE.DoubleSide}),
  pink:new THREE.MeshPhysicalMaterial({color:0xf36ba2,roughness:.36,clearcoat:.5,side:THREE.DoubleSide}),
  deep:new THREE.MeshStandardMaterial({color:0x9d174e,roughness:.48}),
  cream:new THREE.MeshPhysicalMaterial({color:0xffdfcb,roughness:.4,side:THREE.DoubleSide})
};
const rand=(a,b)=>a+Math.random()*(b-a);
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
function addMesh(geometry, material, parent=bouquet){const m=new THREE.Mesh(geometry,material);parent.add(m);return m;}
function tube(points,radius,material,parent=bouquet){const curve=new THREE.CatmullRomCurve3(points);return addMesh(new THREE.TubeGeometry(curve,Math.max(12,points.length*5),radius,7,false),material,parent)}
function leaf(start, end, width, material=materials.leaf){
  const a=v(...start), b=v(...end), mid=a.clone().lerp(b,.5).add(v(0,.12,0));
  const curve=new THREE.QuadraticBezierCurve3(a,mid,b);
  const shape=new THREE.Shape();shape.moveTo(0,0);shape.quadraticCurveTo(width*.8,.35,width,1);shape.quadraticCurveTo(0,1.15,-width,1);shape.quadraticCurveTo(-width*.8,.35,0,0);
  const geo=new THREE.ShapeGeometry(shape,12);const mesh=addMesh(geo,material);mesh.position.copy(a);mesh.lookAt(b);mesh.rotateX(Math.PI/2);mesh.scale.set(1,a.distanceTo(b),1);
  tube([a,a.clone().lerp(b,.5),b],.012,materials.leafLight);
}
function petalGeometry(length,width,curve=0.2){
  const shape=new THREE.Shape();shape.moveTo(0,0);shape.bezierCurveTo(-width*.9,length*.22,-width*.9,length*.78,0,length);shape.bezierCurveTo(width*.9,length*.78,width*.9,length*.22,0,0);
  const geo=new THREE.ShapeGeometry(shape,18);
  const p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,curve*Math.sin(Math.PI*y/length));}geo.computeVertexNormals();return geo;
}
function makeLily(center,scale,rotation,delay){
  const g=new THREE.Group();g.position.copy(center);g.scale.setScalar(scale);g.rotation.set(rotation[0],rotation[1],rotation[2]);bouquet.add(g);
  const bloom=new THREE.Group();g.add(bloom);bloom.scale.setScalar(.03);
  for(let i=0;i<6;i++){
    const petal=addMesh(petalGeometry(1.48,.43,.12),i%2?materials.white:materials.pink,bloom);
    petal.rotation.y=i*Math.PI/3;petal.rotation.x=-.30;petal.position.y=.03;
    const throat=addMesh(new THREE.SphereGeometry(.13,12,8),materials.deep,bloom);throat.position.set(0,.12,0);
    for(let j=0;j<8;j++){const t=rand(.28,.83),ang=i*Math.PI/3+rand(-.2,.2);const spot=addMesh(new THREE.SphereGeometry(.012,6,5),materials.deep,bloom);spot.position.set(Math.sin(ang)*t,.18+t*.8,Math.cos(ang)*t);}
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;const start=v(0,.08,0),tip=v(Math.sin(a)*.62,.68,Math.cos(a)*.62);
    tube([start,start.clone().lerp(tip,.55).add(v(0,.1,0)),tip],.018,materials.gold,bloom);
    const anther=addMesh(new THREE.CapsuleGeometry(.035,.16,4,8),materials.gold,bloom);anther.position.copy(tip);anther.lookAt(tip.clone().add(v(Math.sin(a),.1,Math.cos(a))));
  }
  const pistil=addMesh(new THREE.SphereGeometry(.055,10,8),materials.deep,bloom);pistil.position.y=.85;
  return {group:g,bloom,delay};
}
function makeRose(center,scale,cream=false){
  const g=new THREE.Group();g.position.copy(center);g.scale.setScalar(scale);bouquet.add(g);
  const mat=cream?materials.cream:materials.pink;
  for(let layer=0;layer<4;layer++)for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9+layer*.43,r=.10+layer*.12;
    const p=addMesh(petalGeometry(.48-layer*.055,.23-layer*.025,.06),mat,g);
    p.position.set(Math.cos(a)*r,layer*.12,Math.sin(a)*r);p.rotation.y=-a;p.rotation.x=-.25+layer*.12;p.rotation.z=Math.sin(a)*.15;
  }
  return g;
}
const lilies=[];
const dirs=[[0,1.1,0],[.75,1.2,.5],[-.8,1.25,.4],[.1,1.5,-.8],[1.1,.9,-.2],[-1.1,.95,-.35],[.2,.8,1],[-.3,.85,-1]];
dirs.forEach((d,i)=>{const c=v(...d);const axis=c.clone().normalize();const lily=makeLily(c,rand(.83,1.04),[axis.z*.3,Math.atan2(axis.x,axis.z),-axis.x*.18],i*.075);lilies.push(lily)});
for(let i=0;i<26;i++){const a=i*2.399,r=rand(1.05,2.15),y=rand(.2,2.4);makeRose(v(Math.cos(a)*r,y,Math.sin(a)*r),rand(.35,.53),Math.random()<.48)}
// Greenery and baby's-breath sprigs
for(let i=0;i<48;i++){const a=i*2.399,r=rand(1.1,2.0),y=rand(-.2,1.4);const start=[Math.cos(a)*r*.55,y,Math.sin(a)*r*.55],end=[Math.cos(a)*r*1.65,y+rand(.2,1.0),Math.sin(a)*r*1.65];leaf(start,end,rand(.12,.22),i%3?materials.leaf:materials.leafLight)}
const babyMat=new THREE.MeshStandardMaterial({color:0xfff5fa,emissive:0x4b2638,roughness:.4});
for(let i=0;i<260;i++){const a=rand(0,Math.PI*2),r=rand(.8,2.25),y=rand(.3,2.65);const p=addMesh(new THREE.SphereGeometry(rand(.018,.038),6,5),babyMat);p.position.set(Math.cos(a)*r,y,Math.sin(a)*r)}

// Tapered pink florist wrap, formed as a flared open paper cone
const wrapGeo=new THREE.CylinderGeometry(.55,1.0,3.65,64,1,true);
const wrap=addMesh(wrapGeo,materials.wrap);wrap.position.y=-1.45;wrap.rotation.x=Math.PI;
const inner=addMesh(new THREE.CylinderGeometry(.53,.97,3.58,64,1,true),materials.wrapLight);inner.position.y=-1.45;inner.rotation.x=Math.PI;inner.material.side=THREE.BackSide;
for(let i=0;i<6;i++){const a=i*Math.PI/3;const pts=[v(Math.cos(a)*.98,-3.25,Math.sin(a)*.98),v(Math.cos(a)*.88,-1.5,Math.sin(a)*.88),v(Math.cos(a)*.65,.2,Math.sin(a)*.65)];tube(pts,.012,materials.wrapLight)}
// Ribbon band and bow
const band=addMesh(new THREE.TorusGeometry(.62,.10,12,64),materials.ribbon);band.position.y=-2.9;band.rotation.x=Math.PI/2;
for(const s of [-1,1]){const loop=addMesh(new THREE.TorusGeometry(.38,.075,10,36,.95*Math.PI),materials.ribbon);loop.position.set(s*.35,-2.65,.48);loop.rotation.z=s*.4;loop.rotation.x=Math.PI/2;const tail=addMesh(new THREE.ConeGeometry(.14,.9,4),materials.ribbon);tail.position.set(s*.38,-3.28,.48);tail.rotation.z=s*.22+Math.PI}
const knot=addMesh(new THREE.SphereGeometry(.16,14,10),materials.ribbon);knot.position.set(0,-2.67,.58);

// Butterfly with animated wings and a curved flight path
const butterfly=new THREE.Group();scene.add(butterfly);
const body=addMesh(new THREE.CapsuleGeometry(.035,.42,5,8),new THREE.MeshStandardMaterial({color:0x17243c,metalness:.25}),butterfly);body.rotation.z=Math.PI/2;
const wingMat=new THREE.MeshPhysicalMaterial({color:0x279cff,metalness:.18,roughness:.25,transparent:true,opacity:.92,side:THREE.DoubleSide,clearcoat:.8});
const wingDark=new THREE.MeshStandardMaterial({color:0x101e55,side:THREE.DoubleSide});
const wings=[];
for(const s of [-1,1])for(let j=0;j<2;j++){const w=addMesh(new THREE.CircleGeometry(.42,32),j?wingDark:wingMat,butterfly);w.scale.set(1.05,.7,1);w.position.set(s*.31,j?-.16:.15,0);w.rotation.y=s*.28;wings.push({mesh:w,side:s,idx:j})}
for(const s of [-1,1])tube([v(0,.18,0),v(s*.12,.42,.02),v(s*.25,.48,.02)],.009,materials.gold,butterfly);

const dustGeo=new THREE.BufferGeometry();const dustCount=850;const dustPos=new Float32Array(dustCount*3);for(let i=0;i<dustCount;i++){dustPos[i*3]=rand(-4,4);dustPos[i*3+1]=rand(-3,5);dustPos[i*3+2]=rand(-4,4)}dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dust=addMesh(dustGeo,new THREE.PointsMaterial({color:0x9edfff,size:.025,transparent:true,opacity:.55}),scene); // replaced below with Points
scene.remove(dust);const particles=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x9edfff,size:.025,transparent:true,opacity:.55}));scene.add(particles);

let elapsed=0,paused=false;const clock=new THREE.Clock();
function smooth(a,b,x){const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(!paused)elapsed+=dt;const t=elapsed;
  lilies.forEach(l=>{const b=smooth(.8+l.delay,4.5+l.delay,t);l.bloom.scale.setScalar(.03+.97*b*(1+.018*Math.sin(t*2+l.delay*9)))});
  butterfly.position.set(2.45*Math.sin(t*.47),2.65+.45*Math.sin(t*.92),1.6*Math.cos(t*.47));butterfly.rotation.y=-t*.47+.5;
  wings.forEach(w=>{w.mesh.rotation.y=w.side*(.45+.85*Math.sin(t*30+w.idx*Math.PI));});
  particles.rotation.y=t*.025;
  controls.update();renderer.render(scene,camera);
  document.querySelector('#rotation').textContent=`ROTATION ${String((30+t*12)%360).padStart(5,'0')}°`;
  document.querySelector('#bloom').textContent=`BLOOM ${Math.round(smooth(.8,4.5,t)*100)}%`;
}
animate();
document.querySelector('#pause').addEventListener('click',e=>{paused=!paused;e.currentTarget.textContent=paused?'▶ Play':'Ⅱ Pause'});
document.querySelector('#reset').addEventListener('click',()=>{camera.position.set(8.6,5.2,12.5);controls.target.set(0,1.25,0);controls.update()});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
