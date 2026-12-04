import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const loading = document.getElementById('loading');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
} catch (error) {
  loading.innerHTML = '<b>WEBGL NOT AVAILABLE</b><small>This browser or device could not start 3D graphics.</small>';
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090014);
scene.fog = new THREE.FogExp2(0x10001f, 0.0105);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 320);
camera.position.set(0, 6, 13);
scene.add(new THREE.HemisphereLight(0xdcaaff, 0x10001c, 1.35));
const keyLight = new THREE.DirectionalLight(0xe7baff, 1);
keyLight.position.set(15, 30, 10);
scene.add(keyLight);
const fillA = new THREE.PointLight(0xc000ff, 2, 75);
fillA.position.set(-18, 15, -15); scene.add(fillA);
const fillB = new THREE.PointLight(0x7b35ff, 2, 75);
fillB.position.set(22, 12, 18); scene.add(fillB);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(240,240),
  new THREE.MeshStandardMaterial({color:0x100b1b,roughness:.88,metalness:.18}));
ground.rotation.x=-Math.PI/2; ground.position.y=-.08; scene.add(ground);
const grid = new THREE.GridHelper(220,110,0xd52cff,0x321044);
grid.position.y=.025; scene.add(grid);
const lineMat = new THREE.MeshBasicMaterial({color:0xb52cff,transparent:true,opacity:.22});
const hotMat = new THREE.MeshBasicMaterial({color:0xff38d7,transparent:true,opacity:.48});
for(let i=-100;i<=100;i+=10){
  const a=new THREE.Mesh(new THREE.BoxGeometry(.075,.025,200),lineMat);
  a.position.set(i,.045,0);scene.add(a);
  const b=new THREE.Mesh(new THREE.BoxGeometry(200,.025,.075),lineMat);
  b.position.set(0,.05,i);scene.add(b);
}
for(const z of [-8,8]){
  const lane=new THREE.Mesh(new THREE.BoxGeometry(200,.035,.13),hotMat);
  lane.position.set(0,.07,z);scene.add(lane);
}
for(const x of [-8,8]){
  const lane=new THREE.Mesh(new THREE.BoxGeometry(.13,.035,200),hotMat);
  lane.position.set(x,.07,0);scene.add(lane);
}

// Neon megacity. Instanced windows reduce draw calls on phones.
const city=new THREE.Group(); scene.add(city);
const buildings=[];
const buildingGeo=new THREE.BoxGeometry(1,1,1);
const buildingMats=[
  new THREE.MeshStandardMaterial({color:0x170d27,roughness:.72,metalness:.34}),
  new THREE.MeshStandardMaterial({color:0x1d102f,roughness:.68,metalness:.38}),
  new THREE.MeshStandardMaterial({color:0x120d25,roughness:.78,metalness:.25}),
  new THREE.MeshStandardMaterial({color:0x251039,roughness:.65,metalness:.42})
];
const windowMats=[0xb52cff,0xff42d8,0x743cff].map(c=>new THREE.MeshBasicMaterial({color:c}));
const windowGeo=new THREE.BoxGeometry(1,1,1);
const windowInstances=windowMats.map(mat=>{
  const m=new THREE.InstancedMesh(windowGeo,mat,2400);m.count=0;city.add(m);return m;
});
const dummy=new THREE.Object3D();
function addWindow(type,x,y,z,sx,sy,sz,ry=0){
  const m=windowInstances[type];if(m.count>=m.instanceMatrix.count)return;
  dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(sx,sy,sz);
  dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix);
}
const trim=new THREE.MeshBasicMaterial({color:0xe43cff});
const pinkTrim=new THREE.MeshBasicMaterial({color:0xff42d8});
const billboardMats=[
  new THREE.MeshBasicMaterial({color:0xc72dff,transparent:true,opacity:.88,side:THREE.DoubleSide}),
  new THREE.MeshBasicMaterial({color:0xff38d7,transparent:true,opacity:.85,side:THREE.DoubleSide})
];
for(let x=-70;x<=70;x+=14){
  for(let z=-70;z<=70;z+=14){
    if(Math.abs(x)<18&&Math.abs(z)<18)continue;
    const h=8+Math.random()*22,w=7.2+Math.random()*1.5,d=7.2+Math.random()*1.5;
    const b=new THREE.Mesh(buildingGeo,buildingMats[Math.floor(Math.random()*buildingMats.length)]);
    b.position.set(x,h/2,z);b.scale.set(w,h,d);city.add(b);buildings.push(b);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.16,.09,d+.16),Math.random()>.5?trim:pinkTrim);
    roof.position.set(x,h+.04,z);city.add(roof);
    for(let side=0;side<2;side++){
      const stripe=new THREE.Mesh(new THREE.BoxGeometry(.055,h*.88,.06),trim);
      stripe.position.set(x+(side?1:-1)*(w/2-.35),h*.5,z-d/2-.035);city.add(stripe);
    }
    const floors=Math.max(3,Math.floor(h/2.5));
    for(let fy=1;fy<=floors;fy++){
      const wy=h/(floors+1)*fy;
      for(let col=-1;col<=1;col++){
        if(Math.random()>.13)addWindow(Math.floor(Math.random()*3),x+col*w*.25,wy,z-d/2-.045,.72,.13,.035);
        if(Math.random()>.24)addWindow(Math.floor(Math.random()*3),x+w/2+.045,wy,z+col*d*.25,.035,.13,.72,Math.PI/2);
      }
    }
    if(Math.random()>.48){
      const mast=new THREE.Mesh(new THREE.BoxGeometry(.12,2.4,.12),trim);
      mast.position.set(x,h+1.25,z);city.add(mast);
      const dot=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),pinkTrim);
      dot.position.set(x,h+2.55,z);city.add(dot);
    }
    if(Math.random()>.72){
      const panel=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.1),billboardMats[Math.floor(Math.random()*2)]);
      panel.position.set(x,Math.min(h-1.5,h*.72),z-d/2-.12);city.add(panel);
      const frame=new THREE.Mesh(new THREE.BoxGeometry(3.55,.07,.08),pinkTrim);
      frame.position.set(x,panel.position.y-1.08,z-d/2-.15);city.add(frame);
    }
  }
}
windowInstances.forEach(m=>m.instanceMatrix.needsUpdate=true);

function makeSign(label,x,y,z,color){
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const ctx=c.getContext('2d');
  ctx.fillStyle='rgba(22,3,38,.82)';ctx.fillRect(4,4,504,120);
  ctx.strokeStyle=color;ctx.lineWidth=5;ctx.strokeRect(4,4,504,120);
  ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.shadowColor=color;ctx.shadowBlur=18;ctx.fillStyle='#fff';ctx.fillText(label,256,66);
  const tex=new THREE.CanvasTexture(c);
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),mat);
  sign.position.set(x,y,z);scene.add(sign);return sign;
}
const signs=[
  makeSign('NEON DISTRICT',-12,5.2,-15,'#d83cff'),
  makeSign('NEXUS CORE  //  01',12,6.2,-22,'#ff42d8')
];

// Original NEXUS Core objective, upgraded with violet/magenta energy.
const coreGroup=new THREE.Group();
const core=new THREE.Mesh(new THREE.IcosahedronGeometry(2.2,1),
  new THREE.MeshStandardMaterial({color:0x210b35,emissive:0xb000ff,emissiveIntensity:2.5,metalness:.62,roughness:.22}));
coreGroup.add(core);
const ring1=new THREE.Mesh(new THREE.TorusGeometry(3.4,.075,8,48),new THREE.MeshBasicMaterial({color:0xff43e5}));
ring1.rotation.x=Math.PI/2;coreGroup.add(ring1);
const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.9,.055,8,48),new THREE.MeshBasicMaterial({color:0x9d43ff}));
ring2.rotation.set(.8,.5,0);coreGroup.add(ring2);
const coreLight=new THREE.PointLight(0xd000ff,9,30);coreGroup.add(coreLight);
coreGroup.position.set(0,3,-28);scene.add(coreGroup);
const beacon=new THREE.PointLight(0xff35db,7,28);
beacon.position.copy(coreGroup.position);scene.add(beacon);

// V1 character, run animation, movement and controls retained.
const player=new THREE.Group();
const suitMat=new THREE.MeshStandardMaterial({color:0x241b38,emissive:0x32004f,emissiveIntensity:.85,metalness:.48,roughness:.38});
const limbMat=new THREE.MeshStandardMaterial({color:0x17142a,emissive:0x260044,emissiveIntensity:.65,metalness:.4,roughness:.42});
const glowMat=new THREE.MeshBasicMaterial({color:0xff42e8});
const torso=new THREE.Mesh(new THREE.BoxGeometry(.82,1.05,.48),suitMat);
torso.position.y=1.38;player.add(torso);
const chestLight=new THREE.Mesh(new THREE.BoxGeometry(.24,.32,.035),glowMat);
chestLight.position.set(0,1.42,-.255);player.add(chestLight);
const head=new THREE.Mesh(new THREE.BoxGeometry(.55,.55,.52),suitMat);
head.position.y=2.18;player.add(head);
const visor=new THREE.Mesh(new THREE.BoxGeometry(.48,.18,.55),glowMat);
visor.position.set(0,2.2,-.025);player.add(visor);
const armGeo=new THREE.BoxGeometry(.27,.78,.3),legGeo=new THREE.BoxGeometry(.32,.78,.36);
function makeLimb(geo,mat,x,y){
  const p=new THREE.Group();p.position.set(x,y,0);
  const part=new THREE.Mesh(geo,mat);part.position.y=-.38;p.add(part);player.add(p);return p;
}
const leftArm=makeLimb(armGeo,limbMat,-.53,1.78);
const rightArm=makeLimb(armGeo,limbMat,.53,1.78);
const leftLeg=makeLimb(legGeo,limbMat,-.23,.91);
const rightLeg=makeLimb(legGeo,limbMat,.23,.91);
const playerLight=new THREE.PointLight(0xff35e8,1.8,7);
playerLight.position.set(0,1.4,-.5);player.add(playerLight);
player.position.set(0,0,12);scene.add(player);

const keys={};let joy={x:0,y:0},credits=250,reached=false,movingAmount=0;
const clock=new THREE.Clock();
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const joyEl=document.getElementById('joystick'),stick=document.getElementById('stick');
function moveStick(e){
  const r=joyEl.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const max=45,len=Math.hypot(x,y),scale=Math.min(1,max/Math.max(len,1));x*=scale;y*=scale;
  joy={x:x/max,y:y/max};stick.style.transform=`translate(${x}px,${y}px)`;
}
joyEl.addEventListener('pointerdown',e=>{joyEl.setPointerCapture(e.pointerId);moveStick(e);});
joyEl.addEventListener('pointermove',e=>{if(e.buttons)moveStick(e);});
function stopStick(){joy={x:0,y:0};stick.style.transform='translate(0,0)';}
joyEl.addEventListener('pointerup',stopStick);joyEl.addEventListener('pointercancel',stopStick);

function message(text){
  const el=document.getElementById('message');el.textContent=text;el.style.opacity=1;
  clearTimeout(message.timer);message.timer=setTimeout(()=>el.style.opacity=0,1700);
}
document.getElementById('scan').addEventListener('click',()=>{
  const d=Math.hypot(player.position.x-coreGroup.position.x,player.position.z-coreGroup.position.z);
  if(d<12){message('CORE SCAN COMPLETE // +100 CREDITS');credits+=100;document.getElementById('credits').textContent=credits;}
  else message('NO CORE IN SCAN RANGE');
});
document.getElementById('reset').addEventListener('click',()=>location.reload());

const cameraRay=new THREE.Raycaster(),cameraLookTarget=new THREE.Vector3();
const desiredCamera=new THREE.Vector3(),cameraDirection=new THREE.Vector3();
function updateCamera(delta){
  cameraLookTarget.set(player.position.x,player.position.y+1.35,player.position.z-1.5);
  desiredCamera.set(player.position.x,player.position.y+5.2,player.position.z+9.5);
  cameraDirection.subVectors(desiredCamera,cameraLookTarget);
  const desiredDistance=cameraDirection.length();cameraDirection.normalize();
  cameraRay.set(cameraLookTarget,cameraDirection);cameraRay.far=desiredDistance;
  const hit=cameraRay.intersectObjects(buildings,false)[0];
  let safeDistance=desiredDistance;if(hit)safeDistance=Math.max(2.8,hit.distance-1.1);
  const safePos=cameraLookTarget.clone().addScaledVector(cameraDirection,safeDistance);
  camera.position.lerp(safePos,1-Math.pow(.001,delta));camera.lookAt(cameraLookTarget);
}
function update(delta,elapsed){
  let x=(keys.d?1:0)-(keys.a?1:0)+joy.x;
  let z=(keys.s?1:0)-(keys.w?1:0)+joy.y;
  const len=Math.hypot(x,z);if(len>1){x/=len;z/=len;}
  movingAmount=THREE.MathUtils.damp(movingAmount,len>.08?1:0,12,delta);
  const speed=6;
  player.position.x=THREE.MathUtils.clamp(player.position.x+x*speed*delta,-100,100);
  player.position.z=THREE.MathUtils.clamp(player.position.z+z*speed*delta,-100,100);
  if(len>.08)player.rotation.y=Math.atan2(-x,-z);
  const phase=elapsed*11.5,swing=Math.sin(phase)*.72*movingAmount;
  leftArm.rotation.x=swing;rightArm.rotation.x=-swing;
  leftLeg.rotation.x=-swing*.9;rightLeg.rotation.x=swing*.9;
  torso.position.y=1.38+Math.abs(Math.sin(phase*2))*.075*movingAmount+Math.sin(elapsed*2.2)*.018*(1-movingAmount);
  head.position.y=2.18+torso.position.y-1.38;
  visor.position.y=2.2+torso.position.y-1.38;
  chestLight.position.y=1.42+torso.position.y-1.38;
  playerLight.position.y=1.4+torso.position.y-1.38;
  updateCamera(delta);
  const dist=Math.hypot(player.position.x-coreGroup.position.x,player.position.z-coreGroup.position.z);
  document.getElementById('status').textContent=dist<12?'CORE SIGNAL: LOCKED // PRESS SCAN':'CORE SIGNAL: '+Math.round(dist)+'M';
  if(dist<4&&!reached){reached=true;message('MISSION COMPLETE // NEXUS CORE REACHED');credits+=500;document.getElementById('credits').textContent=credits;}
  document.getElementById('energy').textContent=Math.max(30,100-Math.min(70,Math.floor(Math.hypot(player.position.x,player.position.z)/3)));
}
function animate(){
  requestAnimationFrame(animate);
  const delta=Math.min(clock.getDelta(),.05),elapsed=clock.elapsedTime;
  core.rotation.y+=delta*.72;ring1.rotation.z+=delta*.48;ring2.rotation.x+=delta*.6;
  beacon.intensity=7+Math.sin(elapsed*2.5)*2;
  signs.forEach((s,i)=>s.position.y+=Math.sin(elapsed*1.5+i)*.0015);
  update(delta,elapsed);renderer.render(scene,camera);
}
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
});
animate();
setTimeout(()=>loading.style.display='none',1200);
                                                                
