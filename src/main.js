import * as THREE from "three";
import "./style.css";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Canvas
const canvas = document.querySelector("canvas.webgl");

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color("#111111");

// TODO 1: Create a pivot THREE.Group near the top (e.g. pivot.position.y = 2.2)
// and add it to the scene.

const pivot = new THREE.Group();
pivot.position.y = 3.2;
scene.add(pivot);

// TODO 2: Inside `pivot`, add 3 meshes offset downward (negative y):
// - Lanyard strap: BoxGeometry(0.18, 2, 0.02) at y = -1
// - Metal clip:    BoxGeometry(0.32, 0.2, 0.08) at y = -2
// - Badge card:    BoxGeometry(1.6, 2.2, 0.05) at y = -3.1

const strap = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 2, 0.02),
  new THREE.MeshBasicMaterial({ color: "#444444" }),
);
strap.position.y = -1;

const clip = new THREE.Mesh(
  new THREE.BoxGeometry(0.32, 0.2, 0.08),
  new THREE.MeshBasicMaterial({ color: "#aaaaaa" }),
);
clip.position.y = -2;

const textureLoader = new THREE.TextureLoader();
const faceTexture = textureLoader.load("/badge-face.png");
faceTexture.colorSpace = THREE.SRGBColorSpace;

const card = new THREE.Mesh(
  new RoundedBoxGeometry(1.4, 2, 0.04, 4, 0.1),
  new THREE.MeshBasicMaterial({ map: faceTexture }),
);
card.position.y = -3;

pivot.add(strap, clip, card);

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
camera.position.z = 6;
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

// TODO 4: Add pointerdown / pointermove / pointerup listeners
// to track drag target rotation (z for swing, y for twist)

let isDragging = false;
let targetZ = 0;
let targetY = 0;
let targetX = 0;
let velocityZ = 0;
let velocityX = 0;
let velocityY = 0;

window.addEventListener("pointerdown", () => {
  isDragging = true;
});

window.addEventListener("pointerup", () => {
  isDragging = false;
  targetZ = 0;
  targetY = 0;
  targetX = 0;
});

window.addEventListener("pointermove", (e) => {
  if (isDragging) {
    const normalizedX = e.clientX / sizes.width - 0.5;
    const normalizedY = e.clientY / sizes.height - 0.5;
    targetZ = normalizedX * 3.14;
    targetY = normalizedX * 3.28;
    targetX = normalizedY * 1.14;
  }
});

// Animation loop
const clock = new THREE.Clock();

const tick = () => {
  const elapsedTime = clock.getElapsedTime();

  // TODO 3: Add a gentle pendulum sway to pivot.rotation.z using Math.sin(elapsedTime * 1.5) * 0.06
  // TODO 4: Ease pivot.rotation.z and pivot.rotation.y toward your drag targets
  const idleSway = Math.sin(elapsedTime * 1.5) * 0.08;
  pivot.rotation.z += (targetZ + idleSway - pivot.rotation.z) * 0.18;
  pivot.rotation.y += (targetY - pivot.rotation.y) * 0.908;

  velocityZ += (targetZ - pivot.rotation.z) * 0.1;
  velocityZ *= 0.05;
  pivot.rotation.z += velocityZ;

  velocityX += (targetX - pivot.rotation.x) * 0.1;
  velocityX *= 0.75;
  pivot.rotation.x += velocityX;

  velocityY += (targetY - pivot.rotation.y) * 0.1;
  velocityY *= 0.9;
  pivot.rotation.y = velocityY;

  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
};

tick();
