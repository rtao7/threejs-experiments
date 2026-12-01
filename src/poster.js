import * as THREE from "three";
import "./poster.css";

// Spring Motion Nº01
//
// The hanging badge in src/main.js is a separate page and stays as it is.
// This one borrows its parts — pivot, strap, clip, card — and hangs them
// from a spring. Drag moves the target. The spring carries velocity, so
// the badge has weight on the way there and bounce on the way back.

const canvas = document.querySelector("canvas.webgl");
const poster = document.querySelector(".poster");

const PURPLE = "#705da6";
const BLUE = "#6fc6d8";
const RED = "#e23830";
const BLACK = "#141414";

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(PURPLE);

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
// Look at the middle of the hanging badge, not the nail, so the strap
// has purple above it and the blocks sit in the body of the panel.
camera.position.set(0, -0.06, 9.15);
camera.lookAt(0, -0.06, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

// ---------------------------------------------------------------------------
// Badge. Same cast as src/main.js, parented to one pivot so a single
// rotation swings the whole thing from the nail.
//
// Over there the strap is a chain of links with rope physics. Here it is
// one thin box, and the card is the blue / black / red blocks from the poster
// instead of a single slab.
// ---------------------------------------------------------------------------

const pivot = new THREE.Group();
pivot.position.y = 1.55;
scene.add(pivot);

const strapLength = 0.78;
const strap = new THREE.Mesh(
  new THREE.BoxGeometry(0.09, strapLength, 0.03),
  new THREE.MeshBasicMaterial({ color: BLACK }),
);
// BoxGeometry is centered, so half a length drops the strap off the nail.
strap.position.y = -strapLength / 2;
pivot.add(strap);

const clip = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.15, 0.08),
  new THREE.MeshBasicMaterial({ color: BLACK }),
);
clip.position.y = -strapLength - 0.01;
clip.position.z = 0.05;
pivot.add(clip);

const card = new THREE.Group();
card.position.y = -strapLength + 0.02;
pivot.add(card);

// Front face keeps the print color. The four edges are a darker shade of
// the same hue so a tilt reads as thickness without lighting the scene.
const addBlock = (width, height, color, x, y, z) => {
  const front = new THREE.MeshBasicMaterial({ color });
  const edge = new THREE.MeshBasicMaterial({ color });
  edge.color.multiplyScalar(0.55);

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.07), [
    edge, // +x
    edge, // -x
    edge, // +y
    edge, // -y
    front, // +z, toward the camera
    edge, // -z
  ]);
  mesh.position.set(x, y, z);
  card.add(mesh);
  return mesh;
};

// Stacked to echo the poster: blue on top, black lower-left, a taller red
// on the right, a black bar closing the bottom. Z steps toward the camera
// so the overlaps paint in that order.
addBlock(0.78, 0.9, BLUE, 0.04, -0.52, 0);
addBlock(0.82, 0.96, BLACK, -0.26, -1.12, 0.03);
addBlock(0.64, 1.52, RED, 0.3, -1.32, 0.06);
addBlock(0.7, 0.32, BLACK, 0.18, -2.16, 0.09);

// ---------------------------------------------------------------------------
// Spring
//
// Each axis stores three numbers:
//   target    where the drag (or the idle sway) wants the angle to be
//   current   the angle actually on the badge this frame
//   velocity  speed kept from the previous step — the momentum lerp lacks
//
// Stiffness and friction are "one 60fps frame" numbers, because that's
// the formula in the columns. A 144Hz screen must not run the formula
// 144 times a second or the same slider values would feel like a
// different spring. Time is banked and the formula is replayed in fixed
// 1/60s slices, so the bounce matches on any refresh rate.
// ---------------------------------------------------------------------------

const spring = {
  x: { current: 0, target: 0, velocity: 0 },
  y: { current: 0, target: 0, velocity: 0 },
  z: { current: 0, target: 0, velocity: 0 },
};

// Read live, so a slider moves the feel of a bounce already in flight.
const params = {
  stiffness: 0.1,
  friction: 0.94,
};

const STEP = 1 / 60;
const MAX_BANK = 0.05; // a hidden tab shouldn't dump a huge catch-up
let bank = 0;

const stepAxis = (axis) => {
  // How hard this step pushes. The push is the gap left to the target,
  // so a bigger gap — or a higher stiffness — builds speed faster.
  axis.velocity += (axis.target - axis.current) * params.stiffness;

  // Fraction of the speed we keep. 0.94 keeps 94% and throws away 6%.
  // A bigger friction keeps more speed, so the bounce lasts longer.
  // Lerp never does this. Lerp has no speed to keep.
  axis.velocity *= params.friction;

  // Step forward by whatever speed is left. Nothing zeroes velocity when
  // current arrives at the target, so the badge coasts past it. That
  // leftover speed is the overshoot.
  axis.current += axis.velocity;
};

const stepSpring = (dt) => {
  bank += dt;
  if (bank > MAX_BANK) bank = MAX_BANK;

  while (bank >= STEP) {
    stepAxis(spring.x);
    stepAxis(spring.y);
    stepAxis(spring.z);
    bank -= STEP;
  }
};

// ---------------------------------------------------------------------------
// Pointer. Mouse X swings (rotation z) and twists (rotation y).
// Mouse Y tilts (rotation x). Values are "drag across the whole panel
// equals 1", then scaled into radians below.
//
// The pointer writes targets, never the rotation. The spring catches up,
// which is why a drag feels heavy and why release bounces: the target
// goes home and the velocity does not.
// ---------------------------------------------------------------------------

const DRAG_TILT = 0.62; // rotation x, from vertical drag
const DRAG_TWIST = 0.78; // rotation y, from horizontal drag
const DRAG_SWING = 0.86; // rotation z, from horizontal drag
const SWAY = 0.05; // idle swing, radians

const drag = {
  active: false,
  x: 0,
  y: 0,
  startX: 0,
  startY: 0,
};

const updateTargets = (elapsed) => {
  // Sway lives on the target, so the idle motion has the same weight
  // as a drag. It keeps running while you hold the badge.
  const sway = Math.sin(elapsed * 0.85) * SWAY;

  if (drag.active) {
    const dx = THREE.MathUtils.clamp(drag.x, -1, 1);
    const dy = THREE.MathUtils.clamp(drag.y, -1, 1);
    // Screen Y grows downward, so a downward drag is +dy. The minus turns
    // that into a negative rotation.x, which brings the bottom of the card
    // toward the viewer. Positive rotation.z is counterclockwise, and that
    // already swings the bottom to the right, so mouse-right (+dx) is not flipped.
    spring.x.target = -dy * DRAG_TILT;
    spring.y.target = dx * DRAG_TWIST;
    spring.z.target = dx * DRAG_SWING + sway;
    return;
  }

  spring.x.target = 0;
  spring.y.target = 0;
  spring.z.target = sway;
};

canvas.addEventListener("pointerdown", (event) => {
  drag.active = true;
  drag.x = 0;
  drag.y = 0;
  drag.startX = event.clientX;
  drag.startY = event.clientY;
  canvas.classList.add("is-dragging");
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (!drag.active) return;
  const rect = canvas.getBoundingClientRect();
  drag.x = (event.clientX - drag.startX) / rect.width;
  drag.y = (event.clientY - drag.startY) / rect.height;
});

const endDrag = () => {
  drag.active = false;
  canvas.classList.remove("is-dragging");
};

canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

// ---------------------------------------------------------------------------
// Sliders. The numbers on the poster are the coefficients in stepAxis,
// not a percentage. What the column shows is what the spring multiplies.
// ---------------------------------------------------------------------------

const formatValue = (value) => Number(value).toFixed(3);

const bindSlider = (name) => {
  const input = document.querySelector(`input[name="${name}"]`);
  const readout = document.querySelector(`[data-readout="${name}"]`);

  const apply = () => {
    params[name] = Number(input.value);
    readout.textContent = formatValue(params[name]);
  };

  input.addEventListener("input", apply);
  apply();
};

bindSlider("stiffness");
bindSlider("friction");

// Scale the whole poster to the viewport. offsetWidth is the layout size
// (720×1080); the transform doesn't change it, so this stays stable.
const fitPoster = () => {
  const pad = 28;
  const availW = Math.max(window.innerWidth - pad * 2, 160);
  const availH = Math.max(window.innerHeight - pad * 2, 160);
  const scale = Math.min(availW / poster.offsetWidth, availH / poster.offsetHeight);
  poster.style.transform = `translate(-50%, -50%) scale(${scale})`;
  // A 1px line vanishes once the poster is scaled below 1. Thicken the
  // layout line so it stays about a device pixel and the grid survives.
  const line = Math.min(2.5, Math.max(1, 1 / scale));
  poster.style.setProperty("--grid-line", `${line.toFixed(2)}px`);
};

const resizeRenderer = () => {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
};

fitPoster();
resizeRenderer();
window.addEventListener("resize", () => {
  fitPoster();
  resizeRenderer();
});

const clock = new THREE.Clock();

const tick = () => {
  const dt = clock.getDelta();
  updateTargets(clock.getElapsedTime());
  stepSpring(dt);

  pivot.rotation.x = spring.x.current;
  pivot.rotation.y = spring.y.current;
  pivot.rotation.z = spring.z.current;

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
};

tick();
