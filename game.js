import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// NEXUS V3 — FUTURISTIC NEON MEGACITY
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070010);
scene.fog = new THREE.FogExp2(0x10001f, 0.0085);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 360);
camera.position.set(0, 6, 13);
scene.add(new THREE.HemisphereLight(0xcda5ff, 0x10001c, 1.5));
const keyLight = new THREE.DirectionalLight(0xe8c9ff, 1.25);
keyLight.position.set(15, 35, 12); scene.add(keyLight);
const cityGlow1 = new THREE.PointLight(0x9b19ff, 3, 100);
cityGlow1.position.set(-25, 22, -35); scene.add(cityGlow1);
const cityGlow2 = new THREE.PointLight(0xff20ce, 2.5, 90);
cityGlow2.position.set(28, 18, -10); scene.add(cityGlow2);

// Ground and neon road grid
const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0x10091b, roughness: .82, metalness: .25 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -.08; scene.add(ground);
const grid = new THREE.GridHelper(220, 110, 0xc52cff, 0x321044);
grid.position.y = .025; scene.add(grid);
const lineMat = new THREE.MeshBasicMaterial({ color: 0xb52cff, transparent: true, opacity: .25 });
const hotMat = new THREE.MeshBasicMaterial({ color: 0xff38d7, transparent: true, opacity: .62 });
for (let i = -100; i <= 100; i += 10) {
  const a = new THREE.Mesh(new THREE.BoxGeometry(.075, .025, 200), lineMat); a.position.set(i, .045, 0); scene.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(200, .025, .075), lineMat); b.position.set(0, .05, i); scene.add(b);
}
for (const z of [-8, 8]) { const lane = new THREE.Mesh(new THREE.BoxGeometry(200, .035, .13), hotMat); lane.position.set(0, .07, z); scene.add(lane); }
for (const x of [-8, 8]) { const lane = new THREE.Mesh(new THREE.BoxGeometry(.13, .035, 200), hotMat); lane.position.set(x, .07, 0); scene.add(lane); }

// City materials and shared geometry keep the scene reasonably light on phones.
const city = new THREE.Group(); scene.add(city);
const buildings = [];
const towers = [];
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const darkMats = [
  new THREE.MeshStandardMaterial({ color: 0x111022, metalness: .82, roughness: .25 }),
  new THREE.MeshStandardMaterial({ color: 0x19102e, metalness: .78, roughness: .23 }),
  new THREE.MeshStandardMaterial({ color: 0x211039, metalness: .72, roughness: .3 }),
  new THREE.MeshStandardMaterial({ color: 0x0b1426, metalness: .88, roughness: .2 })
];
const glassMat = new THREE.MeshStandardMaterial({ color: 0x17102d, metalness: .8, roughness: .16, transparent: true, opacity: .86 });
const purple = new THREE.MeshBasicMaterial({ color: 0xb52cff });
const pink = new THREE.MeshBasicMaterial({ color: 0xff36d7 });
const cyan = new THREE.MeshBasicMaterial({ color: 0x42dcff });
const softPurple = new THREE.MeshBasicMaterial({ color: 0x8c35ff });
const windowMats = [0xc52cff, 0xff43d9, 0x713cff].map(c => new THREE.MeshBasicMaterial({ color: c }));
const windowGeo = new THREE.BoxGeometry(1, 1, 1);
const windowInstances = windowMats.map(mat => { const m = new THREE.InstancedMesh(windowGeo, mat, 4200); m.count = 0; city.add(m); return m; });
const dummy = new THREE.Object3D();

function addWindow(type, x, y, z, sx, sy, sz, ry = 0) {
  const m = windowInstances[type % windowInstances.length];
  if (m.count >= m.instanceMatrix.count) return;
  dummy.position.set(x, y, z);
  dummy.rotation.set(0, ry, 0);
  dummy.scale.set(sx, sy, sz);
  dummy.updateMatrix();
  m.setMatrixAt(m.count++, dummy.matrix);
}

function block(x, y, z, sx, sy, sz, mat, collision = false) {
  const mesh = new THREE.Mesh(boxGeo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  city.add(mesh);
  if (collision) buildings.push(mesh);
  return mesh;
}

function makeTower(x, z, index) {
  const h = 24 + Math.random() * 34;
  const w = 8 + Math.random() * 3;
  const d = 8 + Math.random() * 3;
  const mat = darkMats[index % darkMats.length];
  const body = block(x, h / 2, z, w, h, d, mat, true);

  // Layered podium, inset glass face and illuminated structural corners.
  block(x, 1.15, z, w + 2.4, 2.3, d + 2.4, darkMats[3]);
  block(x, 2.35, z, w + 2.6, .12, d + 2.6, pink);
  block(x, h * .53, z, w * .91, h * .88, d * .91, glassMat);

  for (const side of [-1, 1]) {
    block(x + side * (w / 2 + .08), h / 2, z, .2, h, .2, purple);
    block(x, h / 2, z + side * (d / 2 + .08), .2, h, .2, pink);
    block(x + side * (w / 2 + .14), h * .52, z, .08, h * .9, d * .68, softPurple);
  }

  // Distinct vertical fins and segmented illuminated windows on all visible sides.
  const floors = Math.floor(h / 2.5);
  for (let f = 1; f <= floors; f++) {
    const yy = h * f / (floors + 1);
    for (let c = -1; c <= 1; c++) {
      if (Math.random() > .1) addWindow(Math.floor(Math.random() * 3), x + c * w * .27, yy, z - d / 2 - .075, w * .17, .2, .045);
      if (Math.random() > .16) addWindow(Math.floor(Math.random() * 3), x + w / 2 + .075, yy, z + c * d * .27, .045, .2, d * .17, Math.PI / 2);
    }
  }

  // Crown: stepped roof, antenna mast and glowing beacon.
  const crownY = h + 1.6;
  block(x, crownY, z, w * .72, 3.2, d * .72, darkMats[2]);
  block(x, crownY + 1.7, z, w * .84, .12, d * .84, cyan);
  block(x, h + 4.2, z, .16, 2.8, .16, pink);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), pink);
  beacon.position.set(x, h + 5.7, z);
  city.add(beacon);

  // Roof machinery and occasional holographic billboard.
  for (let k = 0; k < 3; k++) {
    block(x + (k - 1) * 1.5, h + .55, z + 1, .8, 1.1, .8, darkMats[3]);
  }
  if (index % 4 === 0) {
    const panel = block(x, h * .62, z - d / 2 - .16, 3.8, 2.4, .12, pink);
    panel.material = new THREE.MeshBasicMaterial({ color: 0x8c22d9, transparent: true, opacity: .75 });
    block(x, h * .62 - 1.28, z - d / 2 - .18, 4, .09, .15, cyan);
  }

  towers.push({ x, z, h, w, d });
  return body;
}

// Reserve a boulevard and a clear approach to the landmark.
let towerIndex = 0;
for (let x = -70; x <= 70; x += 14) {
  for (let z = -70; z <= 70; z += 14) {
    if (Math.abs(x) < 18 && Math.abs(z) < 18) continue;
    if (Math.abs(x) < 20 && z < -42) continue;
    makeTower(x, z, towerIndex++);
  }
}

// Signature mega-skyscraper: deliberately much taller and more detailed than every other tower.
const megaX = 0, megaZ = -66, megaH = 92;
const megaBaseMat = new THREE.MeshStandardMaterial({ color: 0x100b25, metalness: .92, roughness: .18 });
const megaGlass = new THREE.MeshStandardMaterial({ color: 0x241044, metalness: .9, roughness: .12, emissive: 0x250044, emissiveIntensity: .65 });

block(megaX, 2, megaZ, 27, 4, 27, darkMats[3]);
block(megaX, 4.1, megaZ, 29, .18, 29, pink);
const megaCore = block(megaX, megaH / 2 + 4, megaZ, 18, megaH, 18, megaBaseMat, true);
block(megaX, megaH / 2 + 4, megaZ, 16.8, megaH - 3, 16.8, megaGlass);

// Four tall corner pylons and inset glowing facade ribs.
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    block(sx * 9.35, megaH / 2 + 4, megaZ + sz * 9.35, .75, megaH + 2, .75, pink);
    block(sx * 7.1, megaH / 2 + 4, megaZ + sz * 9.12, .18, megaH - 5, .18, cyan);
  }
}

for (let y = 10; y < megaH; y += 7) {
  block(0, y, megaZ - 9.25, 18.7, .32, .35, purple);
  block(0, y, megaZ + 9.25, 18.7, .32, .35, pink);
  block(-9.25, y, megaZ, .35, .32, 18.7, purple);
  block(9.25, y, megaZ, .35, .32, 18.7, pink);

  for (let c = -3; c <= 3; c++) {
    addWindow((c + 3) % 3, c * 2.15, y + 2.1, megaZ - 9.22, 1.25, 1.25, .08);
    addWindow((c + 1) % 3, 9.22, y + 2.1, megaZ + c * 2.15, .08, 1.25, 1.25, Math.PI / 2);
  }
}

// Dramatic stepped crown and luminous crown ring.
block(megaX, 96, megaZ, 22, 4, 22, darkMats[2]);
block(megaX, 99, megaZ, 25, .35, 25, cyan);
block(megaX, 105, megaZ, 15, 10, 15, megaBaseMat);
block(megaX, 111, megaZ, 18, .28, 18, pink);
block(megaX, 119, megaZ, 8, 7, 8, darkMats[2]);
block(megaX, 126, megaZ, .65, 9, .65, cyan);

const megaBeacon = new THREE.PointLight(0xe72dff, 14, 100);
megaBeacon.position.set(0, 116, megaZ);
scene.add(megaBeacon);

const megaHalo = new THREE.Mesh(
  new THREE.TorusGeometry(13, .32, 8, 64),
  new THREE.MeshBasicMaterial({ color: 0xff35d7 })
);
megaHalo.rotation.x = Math.PI / 2;
megaHalo.position.set(0, 108, megaZ);
city.add(megaHalo);

// Elevated skybridges with illuminated rails.
function skybridge(x1, z1, x2, z2, y) {
  const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
  const len = Math.hypot(x2 - x1, z2 - z1);
  const angle = Math.atan2(z2 - z1, x2 - x1);

  const deck = new THREE.Mesh(boxGeo, darkMats[3]);
  deck.position.set(mx, y, mz);
  deck.scale.set(len, .7, 3.2);
  deck.rotation.y = -angle;
  city.add(deck);

  const rail1 = new THREE.Mesh(boxGeo, cyan);
  rail1.position.set(mx, y + .48, mz - 1.48);
  rail1.scale.set(len, .09, .09);
  rail1.rotation.y = -angle;
  city.add(rail1);

  const rail2 = new THREE.Mesh(boxGeo, pink);
  rail2.position.set(mx, y + .48, mz + 1.48);
  rail2.scale.set(len, .09, .09);
  rail2.rotation.y = -angle;
  city.add(rail2);
}

for (const t of towers) {
  const next = towers.find(o => Math.abs(o.x - t.x - 14) < .1 && Math.abs(o.z - t.z) < .1);
  if (next && Math.random() > .58) {
    skybridge(t.x, t.z, next.x, next.z, Math.min(t.h, next.h) * .58);
  }
}

for (const m of windowInstances) m.instanceMatrix.needsUpdate = true;

function makeSign(label, x, y, z, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(22,3,38,.88)';
  ctx.fillRect(4, 4, 504, 120);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fff';
  ctx.fillText(label, 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 1.5),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  sign.position.set(x, y, z);
  scene.add(sign);
  return sign;
}

const signs = [
  makeSign('NEON DISTRICT', -12, 5.2, -15, '#d83cff'),
  makeSign('NEXUS CORE // 01', 12, 6.2, -22, '#ff42d8')
];

// NEXUS Core objective
const coreGroup = new THREE.Group();
const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(2.2, 1),
  new THREE.MeshStandardMaterial({
    color: 0x210b35,
    emissive: 0xb000ff,
    emissiveIntensity: 2.5,
    metalness: .62,
    roughness: .22
  })
);
coreGroup.add(core);

const ring1 = new THREE.Mesh(
  new THREE.TorusGeometry(3.4, .075, 8, 48),
  new THREE.MeshBasicMaterial({ color: 0xff43e5 })
);
ring1.rotation.x = Math.PI / 2;
coreGroup.add(ring1);

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(2.9, .055, 8, 48),
  new THREE.MeshBasicMaterial({ color: 0x9d43ff })
);
ring2.rotation.set(.8, .5, 0);
coreGroup.add(ring2);

const coreLight = new THREE.PointLight(0xd000ff, 9, 30);
coreGroup.add(coreLight);
coreGroup.position.set(0, 3, -28);
scene.add(coreGroup);

const beacon = new THREE.PointLight(0xff35db, 7, 28);
beacon.position.copy(coreGroup.position);
scene.add(beacon);

// Player character
const player = new THREE.Group();
const suitMat = new THREE.MeshStandardMaterial({
  color: 0x241b38,
  emissive: 0x32004f,
  emissiveIntensity: .85,
  metalness: .48,
  roughness: .38
});
const limbMat = new THREE.MeshStandardMaterial({
  color: 0x17142a,
  emissive: 0x260044,
  emissiveIntensity: .65,
  metalness: .4,
  roughness: .42
});
const glowMat = new THREE.MeshBasicMaterial({ color: 0xff42e8 });

const torso = new THREE.Mesh(new THREE.BoxGeometry(.82, 1.05, .48), suitMat);
torso.position.y = 1.38;
player.add(torso);

const chestLight = new THREE.Mesh(new THREE.BoxGeometry(.24, .32, .035), glowMat);
chestLight.position.set(0, 1.42, -.255);
player.add(chestLight);

const head = new THREE.Mesh(new THREE.BoxGeometry(.55, .55, .52), suitMat);
head.position.y = 2.18;
player.add(head);

const visor = new THREE.Mesh(new THREE.BoxGeometry(.48, .18, .55), glowMat);
visor.position.set(0, 2.2, -.025);
player.add(visor);

const armGeo = new THREE.BoxGeometry(.27, .78, .3);
const legGeo = new THREE.BoxGeometry(.32, .78, .36);

function makeLimb(geo, mat, x, y) {
  const p = new THREE.Group();
  p.position.set(x, y, 0);
  const part = new THREE.Mesh(geo, mat);
  part.position.y = -.38;
  p.add(part);
  player.add(p);
  return p;
}

const leftArm = makeLimb(armGeo, limbMat, -.53, 1.78);
const rightArm = makeLimb(armGeo, limbMat, .53, 1.78);
const leftLeg = makeLimb(legGeo, limbMat, -.23, .91);
const rightLeg = makeLimb(legGeo, limbMat, .23, .91);

const playerLight = new THREE.PointLight(0xff35e8, 1.8, 7);
playerLight.position.set(0, 1.4, -.5);
player.add(playerLight);

player.position.set(0, 0, 12);
scene.add(player);

const keys = {};
let joy = { x: 0, y: 0 }, credits = 250, reached = false, movingAmount = 0;
const clock = new THREE.Clock();

addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

const joyEl = document.getElementById('joystick');
const stick = document.getElementById('stick');

function moveStick(e) {
  const r = joyEl.getBoundingClientRect();
  let x = e.clientX - r.left - r.width / 2;
  let y = e.clientY - r.top - r.height / 2;
  const max = 45;
  const len = Math.hypot(x, y);
  const scale = Math.min(1, max / Math.max(len, 1));
  x *= scale;
  y *= scale;
  joy = { x: x / max, y: y / max };
  stick.style.transform = `translate(${x}px,${y}px)`;
}

joyEl.addEventListener('pointerdown', e => {
  joyEl.setPointerCapture(e.pointerId);
  moveStick(e);
});
joyEl.addEventListener('pointermove', e => {
  if (e.buttons) moveStick(e);
});

function stopStick() {
  joy = { x: 0, y: 0 };
  stick.style.transform = 'translate(0,0)';
}

joyEl.addEventListener('pointerup', stopStick);
joyEl.addEventListener('pointercancel', stopStick);

function message(text) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.style.opacity = 1;
  clearTimeout(message.timer);
  message.timer = setTimeout(() => el.style.opacity = 0, 1700);
}

document.getElementById('scan').addEventListener('click', () => {
  const d = Math.hypot(
    player.position.x - coreGroup.position.x,
    player.position.z - coreGroup.position.z
  );
  if (d < 12) {
    message('CORE SCAN COMPLETE // +100 CREDITS');
    credits += 100;
    document.getElementById('credits').textContent = credits;
  } else {
    message('NO CORE IN SCAN RANGE');
  }
});

document.getElementById('reset').addEventListener('click', () => location.reload());

const cameraRay = new THREE.Raycaster();
const cameraLookTarget = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const cameraDirection = new THREE.Vector3();

function updateCamera(delta) {
  cameraLookTarget.set(player.position.x, player.position.y + 1.35, player.position.z - 1.5);
  desiredCamera.set(player.position.x, player.position.y + 5.2, player.position.z + 9.5);
  cameraDirection.subVectors(desiredCamera, cameraLookTarget);

  const desiredDistance = cameraDirection.length();
  cameraDirection.normalize();

  cameraRay.set(cameraLookTarget, cameraDirection);
  cameraRay.far = desiredDistance;

  const hit = cameraRay.intersectObjects(buildings, false)[0];
  let safeDistance = desiredDistance;
  if (hit) safeDistance = Math.max(2.8, hit.distance - 1.1);

  const safePos = cameraLookTarget.clone().addScaledVector(cameraDirection, safeDistance);
  camera.position.lerp(safePos, 1 - Math.pow(.001, delta));
  camera.lookAt(cameraLookTarget);
}

function update(delta, elapsed) {
  let x = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + joy.x;
  let z = (keys.s ? 1 : 0) - (keys.w ? 1 : 0) + joy.y;

  const len = Math.hypot(x, z);
  if (len > 1) {
    x /= len;
    z /= len;
  }

  movingAmount = THREE.MathUtils.damp(movingAmount, len > .08 ? 1 : 0, 12, delta);

  const speed = 6;
  player.position.x = THREE.MathUtils.clamp(player.position.x + x * speed * delta, -100, 100);
  player.position.z = THREE.MathUtils.clamp(player.position.z + z * speed * delta, -100, 100);

  if (len > .08) player.rotation.y = Math.atan2(-x, -z);

  const phase = elapsed * 11.5;
  const swing = Math.sin(phase) * .72 * movingAmount;

  leftArm.rotation.x = swing;
  rightArm.rotation.x = -swing;
  leftLeg.rotation.x = -swing * .9;
  rightLeg.rotation.x = swing * .9;

  torso.position.y = 1.38 + Math.abs(Math.sin(phase * 2)) * .075 * movingAmount + Math.sin(elapsed * 2.2) * .018 * (1 - movingAmount);
  head.position.y = 2.18 + torso.position.y - 1.38;
  visor.position.y = 2.2 + torso.position.y - 1.38;
  chestLight.position.y = 1.42 + torso.position.y - 1.38;
  playerLight.position.y = 1.4 + torso.position.y - 1.38;

  updateCamera(delta);

  const dist = Math.hypot(
    player.position.x - coreGroup.position.x,
    player.position.z - coreGroup.position.z
  );

  document.getElementById('status').textContent =
    dist < 12 ? 'CORE SIGNAL: LOCKED // PRESS SCAN' : 'CORE SIGNAL: ' + Math.round(dist) + 'M';

  if (dist < 4 && !reached) {
    reached = true;
    message('MISSION COMPLETE // NEXUS CORE REACHED');
    credits += 500;
    document.getElementById('credits').textContent = credits;
  }

  document.getElementById('energy').textContent =
    Math.max(30, 100 - Math.min(70, Math.floor(Math.hypot(player.position.x, player.position.z) / 3)));
}

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), .05);
  const elapsed = clock.elapsedTime;

  core.rotation.y += delta * .72;
  ring1.rotation.z += delta * .48;
  ring2.rotation.x += delta * .6;

  beacon.intensity = 7 + Math.sin(elapsed * 2.5) * 2;
  megaHalo.rotation.z += delta * .22;
  megaBeacon.intensity = 12 + Math.sin(elapsed * 2) * 3;

  signs.forEach((s, i) => s.position.y += Math.sin(elapsed * 1.5 + i) * .0015);

  update(delta, elapsed);
  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

animate();
setTimeout(() => loading.style.display = 'none', 1200);
