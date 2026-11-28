import * as THREE from "three";
import "./style.css";

// Canvas
const canvas = document.querySelector("canvas.webgl");

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color("#111111");

// The nail the strip hangs from. The strip itself is a chain of fixed-length
// links so it can fall and fold without stretching like a rubber band.
const pivot = new THREE.Group();
pivot.position.y = 6;
scene.add(pivot);

const SEGMENT_COUNT = 22;
const SEGMENT_LENGTH = 0.25;

const strapMaterial = new THREE.MeshBasicMaterial({ color: "#444444" });
const strapGeometry = new THREE.BoxGeometry(0.16, SEGMENT_LENGTH * 1.28, 0.03);
const segments = [];

for (let i = 0; i < SEGMENT_COUNT; i++) {
  const link = new THREE.Mesh(strapGeometry, strapMaterial);
  scene.add(link);
  segments.push(link);
}

const points = [];
for (let i = 0; i <= SEGMENT_COUNT; i++) {
  const y = pivot.position.y - i * SEGMENT_LENGTH;
  points.push({
    pos: new THREE.Vector3(0, y, 0),
    prev: new THREE.Vector3(0, y, 0),
  });
}

const clip = new THREE.Mesh(
  new THREE.BoxGeometry(0.32, 0.2, 0.08),
  new THREE.MeshBasicMaterial({ color: "#aaaaaa" }),
);
const card = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2, 0.04));
scene.add(clip, card);

const ropeLength = SEGMENT_COUNT * SEGMENT_LENGTH;

// Sizes
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};

// Camera
const camera = new THREE.PerspectiveCamera(
  45,
  sizes.width / sizes.height,
  0.1,
  100,
);
camera.position.z = 10;
scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

window.addEventListener("resize", () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const raycaster = new THREE.Raycaster();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const pointer = new THREE.Vector2();
const dragPoint = points[points.length - 1].pos.clone();
let isDragging = false;

const _delta = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

const placeDragPoint = (event) => {
  pointer.x = (event.clientX / sizes.width) * 2 - 1;
  pointer.y = -(event.clientY / sizes.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (!raycaster.ray.intersectPlane(dragPlane, dragPoint)) return;

  _delta.copy(dragPoint).sub(pivot.position);
  const dist = _delta.length();
  if (dist > ropeLength) {
    dragPoint.copy(pivot.position).addScaledVector(_delta.normalize(), ropeLength);
  }
};

window.addEventListener("pointerdown", (event) => {
  isDragging = true;
  placeDragPoint(event);
});

window.addEventListener("pointerup", () => {
  isDragging = false;
});

window.addEventListener("pointermove", (event) => {
  if (!isDragging) return;
  placeDragPoint(event);
});

// +Y flipped straight down is a 180° turn, which setFromUnitVectors mishandles.
const alignY = (quaternion, direction) => {
  if (direction.y < -0.9999) {
    quaternion.set(1, 0, 0, 0);
    return;
  }
  if (direction.y > 0.9999) {
    quaternion.identity();
    return;
  }
  quaternion.setFromUnitVectors(_up, direction);
};

const clock = new THREE.Clock();

const tick = () => {
  const dt = Math.min(clock.getDelta(), 0.032);
  const elapsedTime = clock.getElapsedTime();
  const damp = Math.exp(-0.28 * dt);
  const gravity = -9.8 * dt * dt;
  const breeze = Math.sin(elapsedTime * 0.55) * 0.45 * dt * dt;
  const last = points.length - 1;

  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (isDragging && i === last) {
      p.prev.copy(p.pos);
      p.pos.lerp(dragPoint, 1 - Math.exp(-16 * dt));
      continue;
    }

    const vx = (p.pos.x - p.prev.x) * damp;
    const vy = (p.pos.y - p.prev.y) * damp;
    const vz = (p.pos.z - p.prev.z) * damp;
    p.prev.copy(p.pos);
    p.pos.x += vx + breeze;
    p.pos.y += vy + gravity;
    p.pos.z += vz;
  }

  for (let n = 0; n < 10; n++) {
    points[0].pos.copy(pivot.position);
    for (let i = 0; i < last; i++) {
      const a = points[i].pos;
      const b = points[i + 1].pos;
      _delta.subVectors(b, a);
      const dist = _delta.length();
      if (dist === 0) continue;
      const half = ((dist - SEGMENT_LENGTH) / dist) * 0.5;
      if (i > 0) {
        a.x += _delta.x * half;
        a.y += _delta.y * half;
        a.z += _delta.z * half;
      }
      b.x -= _delta.x * half;
      b.y -= _delta.y * half;
      b.z -= _delta.z * half;
    }
    points[0].pos.copy(pivot.position);
    if (isDragging) points[last].pos.copy(dragPoint);
  }

  for (let i = 0; i < SEGMENT_COUNT; i++) {
    const a = points[i].pos;
    const b = points[i + 1].pos;
    const link = segments[i];
    link.position.copy(a).add(b).multiplyScalar(0.5);
    _dir.subVectors(b, a);
    if (_dir.lengthSq() > 1e-8) alignY(link.quaternion, _dir.normalize());
  }

  const tail = points[last].pos;
  _dir.subVectors(tail, points[last - 1].pos);
  if (_dir.lengthSq() < 1e-8) _dir.set(0, -1, 0);
  else _dir.normalize();

  clip.position.copy(tail);
  alignY(clip.quaternion, _dir);
  card.position.copy(tail).addScaledVector(_dir, 1.08);
  card.quaternion.copy(clip.quaternion);

  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
};

tick();
