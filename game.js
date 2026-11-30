import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const loading = document.getElementById('loading');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
} catch (error) {
  loading.innerHTML = '<b>WEBGL NOT AVAILABLE</b><small>This browser or device could not start 3D graphics.</small>';
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02050a);
scene.fog = new THREE.FogExp2(0x02050a, 0.011);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 300);
camera.position.set(0, 6, 13);
scene.add(new THREE.HemisphereLight(0x9eeeff, 0x02030a, 1.25));
const keyLight = new THREE.DirectionalLight(0xbdefff, 1.0);
keyLight.position.set(15, 30, 10);
scene.add(keyLight);

const grid = new THREE.GridHelper(220, 110, 0x00d9ff, 0x06384a);
scene.add(grid);
const lineMat = new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: .18 });
for (let i = -100; i <= 100; i += 10) {
  const a = new THREE.Mesh(new THREE.BoxGeometry(.07, .025, 200), lineMat);
  a.position.set(i, .04, 0); scene.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(200, .025, .07), lineMat);
  b.position.set(0, .045, i); scene.add(b);
}

const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
const buildingMats = [0x071522, 0x0a1824, 0x0b2029].map(color =>
  new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: .2 })
);
const city = new THREE.Group();
scene.add(city);
const buildings = [];
for (let x = -70; x <= 70; x += 14) {
  for (let z = -70; z <= 70; z += 14) {
    if (Math.abs(x) < 18 && Math.abs(z) < 18) continue;
    const h = 5 + Math.random() * 15;
    const building = new THREE.Mesh(buildingGeo, buildingMats[Math.floor(Math.random() * buildingMats.length)]);
    building.position.set(x, h / 2, z);
    building.scale.set(8.2, h, 8.2);
    city.add(building);
    buildings.push(building);
    if (Math.random() > .55) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(8.25, .06, 8.25),
        new THREE.MeshBasicMaterial({ color: 0x00dfff, transparent: true, opacity: .15 })
      );
      stripe.position.set(x, h * .55, z);
      city.add(stripe);
    }
  }
}

const coreGroup = new THREE.Group();
const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(2.2, 1),
  new THREE.MeshStandardMaterial({ color: 0x071d27, emissive: 0x00d9ff, emissiveIntensity: 2.2, metalness: .6, roughness: .25 })
);
coreGroup.add(core);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x00eaff });
const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.4, .07, 8, 48), ringMat);
ring1.rotation.x = Math.PI / 2; coreGroup.add(ring1);
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.9, .055, 8, 48), ringMat);
ring2.rotation.set(.8, .5, 0); coreGroup.add(ring2);
coreGroup.position.set(0, 3, -28);
scene.add(coreGroup);
const beacon = new THREE.PointLight(0x00eaff, 8, 25);
beacon.position.copy(coreGroup.position); scene.add(beacon);

const player = new THREE.Group();
const suitMat = new THREE.MeshStandardMaterial({ color: 0x172b3b, emissive: 0x003344, emissiveIntensity: .7, metalness: .4, roughness: .4 });
const limbMat = new THREE.MeshStandardMaterial({ color: 0x102638, emissive: 0x002b3a, emissiveIntensity: .45, metalness: .35, roughness: .45 });
const glowMat = new THREE.MeshBasicMaterial({ color: 0x00eaff });

const torso = new THREE.Mesh(new THREE.BoxGeometry(.82, 1.05, .48), suitMat);
torso.position.y = 1.38; player.add(torso);
const chestLight = new THREE.Mesh(new THREE.BoxGeometry(.24, .32, .035), glowMat);
chestLight.position.set(0, 1.42, -.255); player.add(chestLight);
const head = new THREE.Mesh(new THREE.BoxGeometry(.55, .55, .52), suitMat);
head.position.y = 2.18; player.add(head);
const visor = new THREE.Mesh(new THREE.BoxGeometry(.48, .18, .55), glowMat);
visor.position.set(0, 2.2, -.025); player.add(visor);

const armGeo = new THREE.BoxGeometry(.27, .78, .3);
const legGeo = new THREE.BoxGeometry(.32, .78, .36);
function makeLimb(geometry, material, x, y) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const part = new THREE.Mesh(geometry, material);
  part.position.y = -.38;
  pivot.add(part);
  player.add(pivot);
  return pivot;
}
const leftArm = makeLimb(armGeo, limbMat, -.53, 1.78);
const rightArm = makeLimb(armGeo, limbMat, .53, 1.78);
const leftLeg = makeLimb(legGeo, limbMat, -.23, .91);
const rightLeg = makeLimb(legGeo, limbMat, .23, .91);
const playerLight = new THREE.PointLight(0x00eaff, 1.8, 6);
playerLight.position.set(0, 1.4, -.5); player.add(playerLight);
player.position.set(0, 0, 12);
scene.add(player);

const keys = {};
let joy = { x: 0, y: 0 };
let credits = 250;
let reached = false;
let movingAmount = 0;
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
  x *= scale; y *= scale;
  joy = { x: x / max, y: y / max };
  stick.style.transform = `translate(${x}px,${y}px)`;
}
joyEl.addEventListener('pointerdown', e => { joyEl.setPointerCapture(e.pointerId); moveStick(e); });
joyEl.addEventListener('pointermove', e => { if (e.buttons) moveStick(e); });
function stopStick() { joy = { x: 0, y: 0 }; stick.style.transform = 'translate(0,0)'; }
joyEl.addEventListener('pointerup', stopStick);
joyEl.addEventListener('pointercancel', stopStick);

function message(text) {
  const el = document.getElementById('message');
  el.textContent = text; el.style.opacity = 1;
  clearTimeout(message.timer);
  message.timer = setTimeout(() => el.style.opacity = 0, 1700);
}
document.getElementById('scan').addEventListener('click', () => {
  const d = Math.hypot(player.position.x - coreGroup.position.x, player.position.z - coreGroup.position.z);
  if (d < 12) {
    message('CORE SCAN COMPLETE // +100 CREDITS'); credits += 100;
    document.getElementById('credits').textContent = credits;
  } else message('NO CORE IN SCAN RANGE');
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
  const safeCameraPosition = cameraLookTarget.clone().addScaledVector(cameraDirection, safeDistance);
  const smooth = 1 - Math.pow(.001, delta);
  camera.position.lerp(safeCameraPosition, smooth);
  camera.lookAt(cameraLookTarget);
}

function update(delta, elapsed) {
  let x = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + joy.x;
  let z = (keys.s ? 1 : 0) - (keys.w ? 1 : 0) + joy.y;
  const len = Math.hypot(x, z);
  if (len > 1) { x /= len; z /= len; }
  movingAmount = THREE.MathUtils.damp(movingAmount, len > .08 ? 1 : 0, 12, delta);
  const speed = 6.0;
  player.position.x = THREE.MathUtils.clamp(player.position.x + x * speed * delta, -100, 100);
  player.position.z = THREE.MathUtils.clamp(player.position.z + z * speed * delta, -100, 100);
  // The character model faces -Z, so rotate its front toward the movement direction.
  if (len > .08) player.rotation.y = Math.atan2(-x, -z);

  const runPhase = elapsed * 11.5;
  const swing = Math.sin(runPhase) * .72 * movingAmount;
  leftArm.rotation.x = swing;
  rightArm.rotation.x = -swing;
  leftLeg.rotation.x = -swing * .9;
  rightLeg.rotation.x = swing * .9;
  torso.position.y = 1.38 + Math.abs(Math.sin(runPhase * 2)) * .075 * movingAmount + Math.sin(elapsed * 2.2) * .018 * (1 - movingAmount);
  head.position.y = 2.18 + torso.position.y - 1.38;
  visor.position.y = 2.2 + torso.position.y - 1.38;
  chestLight.position.y = 1.42 + torso.position.y - 1.38;
  playerLight.position.y = 1.4 + torso.position.y - 1.38;

  updateCamera(delta);
  const dist = Math.hypot(player.position.x - coreGroup.position.x, player.position.z - coreGroup.position.z);
  document.getElementById('status').textContent = dist < 12 ? 'CORE SIGNAL: LOCKED // PRESS SCAN' : 'CORE SIGNAL: ' + Math.round(dist) + 'M';
  if (dist < 4 && !reached) {
    reached = true; message('MISSION COMPLETE // NEXUS CORE REACHED'); credits += 500;
    document.getElementById('credits').textContent = credits;
  }
  document.getElementById('energy').textContent = Math.max(30, 100 - Math.min(70, Math.floor(Math.hypot(player.position.x, player.position.z) / 3)));
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), .05);
  const elapsed = clock.elapsedTime;
  core.rotation.y += delta * .72;
  ring1.rotation.z += delta * .48;
  ring2.rotation.x += delta * .6;
  beacon.intensity = 8 + Math.sin(elapsed * 2.5) * 2;
  update(delta, elapsed);
  renderer.render(scene, camera);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
animate();
setTimeout(() => loading.style.display = 'none', 1000);
