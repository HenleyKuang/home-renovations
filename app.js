import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ROOMS } from "./rooms-data.js";

// ============================================================================
// Architectural Scale Constants (1 Three.js unit = 1 inch)
// Calibrated directly from the 140.75" W × 81.00" H Living Room Media Wall
// ============================================================================
const HOUSE_W = 280; // 23' 4" outer X (West=0 -> East=280)
const HOUSE_D = 285; // 23' 9" outer Z (North=0 -> South=285)
const PATIO_D = 100; // 8' 4" Alfresco Patio (Z=-100 -> 0)
const F1_H = 96;     // 8' 0" main beamed Great Room ceiling
const SOFFIT_H = 81; // 6' 9" dropped header / kitchen ceiling height
const F2_Y = 104;    // 2nd floor slab top (8" floor joist assembly)
const F2_H = 92;     // 7' 8" 2nd floor ceiling height

// Application UI State
const state = {
  renoMode: "current",   // 'stock' | 'current' | 'planned'
  floorMode: "exploded", // 'dollhouse' | 'exploded' | 'f1' | 'f2'
  autoCutaway: true,
  activeRoom: "overview",
  activePhotoIdx: 0
};

// DOM References
const canvas = document.getElementById("home-3d-canvas");
const stageEl = document.getElementById("canvas-stage");

// ============================================================================
// Renderer, Scene, Camera & PBR Lighting
// ============================================================================
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xebe7e0);

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;

const camera = new THREE.PerspectiveCamera(40, 16 / 10, 2, 3200);
camera.position.set(565, 430, 565);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.492;
controls.minDistance = 45;
controls.maxDistance = 1350;
controls.target.set(140, 102, 118);

// Warm natural daylight + interior bounce
const hemiLight = new THREE.HemisphereLight(0xfffcf6, 0xd8cfc2, 0.72);
hemiLight.position.set(140, 420, 140);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff6e8, 1.55);
sunLight.position.set(360, 520, 340);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 60;
sunLight.shadow.camera.far = 1400;
sunLight.shadow.camera.left = -340;
sunLight.shadow.camera.right = 340;
sunLight.shadow.camera.top = 340;
sunLight.shadow.camera.bottom = -340;
sunLight.shadow.bias = -0.00045;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xe6eef8, 0.48);
fillLight.position.set(-280, 280, -240);
scene.add(fillLight);

// Ground plinth under house & patio
const plinthGeo = new THREE.BoxGeometry(HOUSE_W + 76, 6, HOUSE_D + PATIO_D + 76);
const plinthMat = new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 0.92 });
const plinth = new THREE.Mesh(plinthGeo, plinthMat);
plinth.position.set(HOUSE_W / 2, -4, (HOUSE_D - PATIO_D) / 2);
plinth.receiveShadow = true;
scene.add(plinth);

// ============================================================================
// Texture Loaders & Procedural Architectural Textures
// ============================================================================
const texLoader = new THREE.TextureLoader();
let needsRender = true;
let rafId = 0;
function requestRender() {
  needsRender = true;
  if (!rafId) {
    rafId = requestAnimationFrame(tick);
  }
}

function loadTex(url, repX = 1, repY = 1) {
  const t = texLoader.load(url, () => requestRender());
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

function makeCanvasTex(w, h, drawFn, repX = 1, repY = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  return t;
}

const texHardwoodF1 = loadTex("assets/textures/hardwood-floor.jpg", 3.4, 3.6);
const texHardwoodF2 = loadTex("assets/textures/hardwood-floor.jpg", 3.4, 3.6);
const texEkbacken = loadTex("assets/textures/ekbacken-oak.jpg", 1.8, 1);
const texWhiteOakDoor = loadTex("assets/textures/ekbacken-oak.jpg", 1, 1);
const texOnyx1 = loadTex("assets/textures/onyx-door-1.jpg", 1, 1);
const texOnyx2 = loadTex("assets/textures/onyx-door-2.jpg", 1, 1);
const texSlats = loadTex("assets/textures/art3d-slat-oak.jpg", 2.2, 1.3);
const texLimewash = loadTex("assets/textures/limewash-plaster.jpg", 1.2, 1);
const texTvArt = loadTex("assets/textures/fresco-desert-art.jpg", 1, 1);

const texMoroccanRug = makeCanvasTex(512, 512, (ctx, w, h) => {
  ctx.fillStyle = "#efeae0";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#3a3f47";
  ctx.lineWidth = 3;
  const step = 64;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 4);
      ctx.lineTo(x + step - 4, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 4);
      ctx.lineTo(x + 4, y + step / 2);
      ctx.closePath();
      ctx.stroke();
    }
  }
}, 2, 2.5);

const texPatioPavers = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#7b675b";
  ctx.fillRect(0, 0, w, h);
  const cols = ["#8e6958", "#6d625d", "#9b725e", "#5d5654"];
  const bw = 32, bh = 16;
  for (let y = 0; y < h; y += bh) {
    const shift = ((y / bh) % 2) * (bw / 2);
    for (let x = -bw; x < w + bw; x += bw) {
      ctx.fillStyle = cols[Math.abs((x / bw + y / bh) | 0) % cols.length];
      ctx.fillRect(x + shift + 1, y + 1, bw - 2, bh - 2);
    }
  }
}, 6, 2.5);

const texCalacatta = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#f5f5f3";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(85, 92, 102, 0.36)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo((i * 41) % w, 0);
    ctx.bezierCurveTo(w * 0.3, h * 0.35, w * 0.7, h * 0.65, ((i * 73) + 90) % w, h);
    ctx.stroke();
  }
}, 2, 2);

const texTravertine = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#c7baa6";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(155, 138, 116, 0.35)";
  for (let y = 0; y < h; y += 32) {
    for (let x = 0; x < w; x += 64) {
      ctx.fillRect(x + 2, y + 2, 60, 28);
    }
  }
}, 2, 2);

const texMosaicSplash = makeCanvasTex(256, 128, (ctx, w, h) => {
  ctx.fillStyle = "#d8dce0";
  ctx.fillRect(0, 0, w, h);
  const shades = ["#2d333b", "#7f8790", "#eef1f4", "#525a63", "#b8bfc7"];
  for (let y = 0; y < h; y += 8) {
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = shades[(x / 24 + y / 8) % shades.length];
      ctx.fillRect(x + 1, y + 1, 22, 6);
    }
  }
}, 4, 2);

const texSubwaySplash = makeCanvasTex(256, 128, (ctx, w, h) => {
  ctx.fillStyle = "#e5dfd5";
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    const off = ((y / 16) % 2) * 24;
    for (let x = -24; x < w + 24; x += 48) {
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(x + off + 1, y + 1, 46, 14);
    }
  }
}, 4, 2);

// ============================================================================
// Shared PBR Material Palette
// ============================================================================
const MAT = {
  wallExt: new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.86 }),
  wallInt: new THREE.MeshStandardMaterial({ color: 0xfaf8f4, roughness: 0.84 }),
  wallCap: new THREE.MeshStandardMaterial({ color: 0xdad3c7, roughness: 0.8 }),
  sidingGray: new THREE.MeshStandardMaterial({ color: 0x6f6d68, roughness: 0.82 }),
  beamWhite: new THREE.MeshStandardMaterial({ color: 0xfdfcf9, roughness: 0.72 }),
  floorWoodF1: new THREE.MeshStandardMaterial({ map: texHardwoodF1, roughness: 0.52, metalness: 0.04 }),
  floorWoodF2: new THREE.MeshStandardMaterial({ map: texHardwoodF2, roughness: 0.52, metalness: 0.04 }),
  tileBath1: new THREE.MeshStandardMaterial({ map: texCalacatta, roughness: 0.35 }),
  tileBath2: new THREE.MeshStandardMaterial({ map: texTravertine, roughness: 0.45 }),
  pavers: new THREE.MeshStandardMaterial({ map: texPatioPavers, roughness: 0.88 }),
  redwood: new THREE.MeshStandardMaterial({ color: 0x9b5337, roughness: 0.76 }),
  redwoodFence: new THREE.MeshStandardMaterial({ color: 0xa45a3b, roughness: 0.82 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xdbeeff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    transmission: 0.55
  }),
  stainless: new THREE.MeshStandardMaterial({ color: 0xc8cdd2, roughness: 0.26, metalness: 0.82 }),
  blackMetal: new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.4, metalness: 0.65 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc89d54, roughness: 0.28, metalness: 0.85 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xdde2e7, roughness: 0.18, metalness: 0.9 }),
  whiteShaker: new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.58 }),
  blackGranite: new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.24, metalness: 0.1 }),
  warmQuartz: new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.26, metalness: 0.04 }),
  mosaicSplash: new THREE.MeshStandardMaterial({ map: texMosaicSplash, roughness: 0.35 }),
  subwaySplash: new THREE.MeshStandardMaterial({ map: texSubwaySplash, roughness: 0.28 }),
  ekbackenOak: new THREE.MeshStandardMaterial({ map: texEkbacken, roughness: 0.46 }),
  whiteOakFront: new THREE.MeshStandardMaterial({ map: texWhiteOakDoor, roughness: 0.48 }),
  onyxDoor1: new THREE.MeshStandardMaterial({ map: texOnyx1, roughness: 0.42 }),
  onyxDoor2: new THREE.MeshStandardMaterial({ map: texOnyx2, roughness: 0.42 }),
  slatsOak: new THREE.MeshStandardMaterial({ map: texSlats, roughness: 0.55 }),
  limewash: new THREE.MeshStandardMaterial({ map: texLimewash, roughness: 0.88 }),
  sofaFabric: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 }),
  cognacLeather: new THREE.MeshStandardMaterial({ color: 0xa55c2b, roughness: 0.52 }),
  olivePillow: new THREE.MeshStandardMaterial({ color: 0x526138, roughness: 0.85 }),
  bedLinen: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.88 }),
  headboardTaupe: new THREE.MeshStandardMaterial({ color: 0xc2b5a3, roughness: 0.85 }),
  wickerDark: new THREE.MeshStandardMaterial({ color: 0x3b322d, roughness: 0.82 }),
  rugMoroccan: new THREE.MeshStandardMaterial({ map: texMoroccanRug, roughness: 0.92 }),
  porcelainWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 }),
  foliage: new THREE.MeshStandardMaterial({ color: 0x4c7043, roughness: 0.78 })
};

// ============================================================================
// Geometry Builder Helpers & Cutaway Wall Registry
// ============================================================================
const floor1Group = new THREE.Group();
const floor2Group = new THREE.Group();
const livingStockGroup = new THREE.Group();
const livingRenoGroup = new THREE.Group();
const kitchenStockGroup = new THREE.Group();
const kitchenRenoGroup = new THREE.Group();
const explodeGuidesGroup = new THREE.Group();

scene.add(floor1Group);
scene.add(floor2Group);
scene.add(explodeGuidesGroup);
floor1Group.add(livingStockGroup);
floor1Group.add(livingRenoGroup);
floor1Group.add(kitchenStockGroup);
floor1Group.add(kitchenRenoGroup);

const cutawayWalls = []; // { mesh, fullH, lowH, baseY, side }
const pickableMeshes = [];

function box(parent, w, h, d, x, y, z, mat, roomTag = null, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x + w / 2, y + h / 2, z + d / 2);
  m.castShadow = cast;
  m.receiveShadow = true;
  if (roomTag) {
    m.userData.room = roomTag;
    pickableMeshes.push(m);
  }
  parent.add(m);
  return m;
}

function cutawayWall(parent, w, h, d, x, y, z, side, mat = MAT.wallExt, lowH = 20) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), mat);
  m.scale.y = h;
  m.position.set(x + w / 2, y + h / 2, z + d / 2);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  cutawayWalls.push({ mesh: m, fullH: h, lowH, baseY: y, side });
  return m;
}

// ============================================================================
// 1. Build First Floor Architecture, Floors & Alfresco Patio
// ============================================================================
function buildFirstFloor() {
  // Main hardwood floor slab
  box(floor1Group, HOUSE_W, 2, HOUSE_D, 0, -2, 0, MAT.floorWoodF1, "living", false);
  // Clickable zone carpets/overlays for accurate room picking
  const diningFloor = box(floor1Group, 136, 0.2, 112, 139, 0, 5.5, MAT.floorWoodF1, "dining", false);
  diningFloor.visible = false;
  const kitchenFloor = box(floor1Group, 133, 0.2, 120, 5.5, 0, 5.5, MAT.floorWoodF1, "kitchen", false);
  kitchenFloor.visible = false;
  // First-floor bathroom tile floor
  box(floor1Group, 54, 0.4, 81, 80, 0, 132, MAT.tileBath1, "bath1", false);

  // Alfresco Backyard Patio (Z = -100 .. 0)
  box(floor1Group, HOUSE_W, 2, PATIO_D, 0, -2.2, -PATIO_D, MAT.pavers, "patio", false);
  // Raised Redwood Step-Out Deck off Dining Slider
  for (let i = 0; i < 8; i++) {
    box(floor1Group, 126, 4.2, 5.2, 148, 0, -46 + i * 5.8, MAT.redwood, "patio");
  }
  // Redwood privacy perimeter fencing (cutaway-enabled so north views stay clear!)
  cutawayWall(floor1Group, 3.5, 68, PATIO_D, 0, 0, -PATIO_D, "west", MAT.redwoodFence, 16);
  cutawayWall(floor1Group, 212, 68, 3.5, 3.5, 0, -PATIO_D, "north", MAT.redwoodFence, 16);
  // Rear patio gate (x = 216..246)
  cutawayWall(floor1Group, 29, 66, 2.5, 216.5, 0, -PATIO_D + 0.5, "north", MAT.redwood, 16);
  cutawayWall(floor1Group, 3.5, 68, 52, HOUSE_W - 3.5, 0, -52, "east", MAT.redwoodFence, 16);

  // Patio Corner Storage Shed (x=246..280, z=-100..-50)
  cutawayWall(floor1Group, 34, 78, 50, 246, 0, -100, "north", MAT.sidingGray, 24);
  // Outdoor striped patio rug + 4-piece dark wicker lounge set (matching 18.jpg & 19.jpg)
  box(floor1Group, 88, 0.35, 60, 32, 0.1, -84, MAT.wallInt, "patio", false);
  // Wicker loveseat against north fence
  box(floor1Group, 46, 14, 22, 53, 0.4, -88, MAT.wickerDark, "patio");
  box(floor1Group, 46, 15, 4, 53, 14.4, -88, MAT.wickerDark, "patio");
  box(floor1Group, 42, 3, 17, 55, 14.2, -85, MAT.sofaFabric, "patio");
  // 2 wicker armchairs (left & right) + coffee table
  box(floor1Group, 22, 26, 22, 24, 0.4, -64, MAT.wickerDark, "patio");
  box(floor1Group, 18, 3, 18, 26, 13.5, -62, MAT.sofaFabric, "patio");
  box(floor1Group, 22, 26, 22, 106, 0.4, -64, MAT.wickerDark, "patio");
  box(floor1Group, 18, 3, 18, 108, 13.5, -62, MAT.sofaFabric, "patio");
  box(floor1Group, 30, 14, 18, 61, 0.4, -58, MAT.wickerDark, "patio");

  // --- First Floor Exterior Cutaway Walls ---
  // West exterior wall (x=0..5.5, z=0..285)
  cutawayWall(floor1Group, 5.5, F1_H, HOUSE_D, 0, 0, 0, "west");
  // East exterior wall (x=274.5..280, z=0..285)
  cutawayWall(floor1Group, 5.5, F1_H, HOUSE_D, 274.5, 0, 0, "east");

  // North exterior wall (z=0..5.5) with Kitchen Window (x=34..84) & Dining Patio Slider (x=186..256)
  cutawayWall(floor1Group, 28.5, F1_H, 5.5, 5.5, 0, 0, "north");
  box(floor1Group, 50, 42, 5.5, 34, 0, 0, MAT.wallExt); // below kitchen sink window
  cutawayWall(floor1Group, 50, 20, 5.5, 34, 76, 0, "north", MAT.wallExt, 0); // header
  box(floor1Group, 50, 34, 1.5, 34, 42, 2, MAT.glass); // kitchen window glass
  cutawayWall(floor1Group, 102, F1_H, 5.5, 84, 0, 0, "north");
  // Wide Dining Sliding Glass Patio Door (x=186..256)
  box(floor1Group, 35, 80, 1.6, 186, 0, 1.8, MAT.glass, "dining", false);
  box(floor1Group, 35, 80, 1.6, 221, 0, 2.8, MAT.glass, "dining", false);
  box(floor1Group, 72, 1.2, 1.2, 185, 83, 6.2, MAT.blackMetal); // black curtain rod (4.jpg)
  box(floor1Group, 8, 81, 2, 182, 1, 6.5, MAT.sofaFabric); // left sheer curtain
  box(floor1Group, 8, 81, 2, 253, 1, 6.5, MAT.sofaFabric); // right sheer curtain
  cutawayWall(floor1Group, 70, 16, 5.5, 186, 80, 0, "north", MAT.wallExt, 0);
  cutawayWall(floor1Group, 18.5, F1_H, 5.5, 256, 0, 0, "north");

  // South front exterior wall (z=279.5..285) with Entry Door (x=94..128) & Living Picture Window (x=156..248)
  cutawayWall(floor1Group, 88.5, F1_H, 5.5, 5.5, 0, 279.5, "south");
  // Front Entry Door
  box(floor1Group, 34, 80, 2.2, 94, 0, 281, MAT.whiteShaker, "living");
  cutawayWall(floor1Group, 34, 16, 5.5, 94, 80, 279.5, "south", MAT.wallExt, 0);
  cutawayWall(floor1Group, 28, F1_H, 5.5, 128, 0, 279.5, "south");
  // Living Room Front Window
  box(floor1Group, 92, 32, 5.5, 156, 0, 279.5, MAT.wallExt);
  box(floor1Group, 92, 44, 1.5, 156, 32, 281.5, MAT.glass, "living", false);
  cutawayWall(floor1Group, 92, 20, 5.5, 156, 76, 279.5, "south", MAT.wallExt, 0);
  cutawayWall(floor1Group, 26.5, F1_H, 5.5, 248, 0, 279.5, "south");

  // --- Central Structural Core (Dual P'TRY + 1st Floor Full Bath + 140.75" Media Wall!) ---
  // East wall of core: EXACT 140.75" W × 81.00" H Media Wall (z = 97.5 .. 238.25, x = 134 .. 138.5)
  box(floor1Group, 4.5, SOFFIT_H, 140.75, 134, 0, 97.5, MAT.wallInt, "living");
  // Dropped white soffit header running at y = 81..96 from z=0 (kitchen beam!) through z=238.25
  box(floor1Group, 10, F1_H - SOFFIT_H, 238.25, 132, SOFFIT_H, 0, MAT.beamWhite);
  // Kitchen lower ceiling plane at y=81..83? Keep thin trim header so top-down dollhouse stays completely open!
  // Core north wall (P'TRY north face, z=97.5..101.5, x=80..134) + dining-side pantry door outline
  box(floor1Group, 54, SOFFIT_H, 4, 80, 0, 97.5, MAT.wallInt, "kitchen");
  // Partition between kitchen hallway P'TRY & dining P'TRY + Bath north wall (z=128..132)
  box(floor1Group, 3.5, SOFFIT_H, 30.5, 103, 0, 101.5, MAT.wallInt);
  // Recessed IKEA light-oak hallway pantry front (x=80..103, z=101.5..128)
  box(floor1Group, 2.2, 79, 26.5, 79.5, 0, 101.5, MAT.whiteOakFront, "kitchen");
  // Dining-side flush white pantry door (x=134, right near north corner / north return)
  box(floor1Group, 54, SOFFIT_H, 3.5, 80, 0, 128.5, MAT.wallInt, "bath1");
  // Bath south wall (z=211..215, x=80..134)
  box(floor1Group, 54, SOFFIT_H, 4, 80, 0, 211, MAT.wallInt, "bath1");
  // Bath west wall with doorway (x=80..83.5, z=132..211)
  box(floor1Group, 3.5, SOFFIT_H, 22, 80, 0, 132, MAT.wallInt, "bath1");
  box(floor1Group, 3.5, 13, 26, 80, 68, 154, MAT.wallInt, "bath1"); // door header
  box(floor1Group, 3.5, SOFFIT_H, 31, 80, 0, 180, MAT.wallInt, "bath1");

  // 1st Floor Bath Fixtures (Calacatta shower z=181..211, toilet z=160, vanity sink z=136)
  box(floor1Group, 49, 76, 1.5, 84, 0, 181, MAT.glass, "bath1", false); // glass shower enclosure
  box(floor1Group, 49, 76, 2, 84, 0, 209, MAT.tileBath1, "bath1");
  box(floor1Group, 2, 76, 28, 132, 0, 181, MAT.tileBath1, "bath1");
  // Vanity + Rectangular vessel sink (11.jpg)
  box(floor1Group, 19, 32, 22, 114, 0, 134, MAT.whiteShaker, "bath1");
  box(floor1Group, 17, 5, 19, 115, 32, 135.5, MAT.porcelainWhite, "bath1");
  // Toilet
  box(floor1Group, 16, 16, 15, 116, 0, 161, MAT.porcelainWhite, "bath1");
  box(floor1Group, 8, 15, 15, 125, 16, 161, MAT.porcelainWhite, "bath1");

  // --- Under-Stair Laundry Closet & L-Shaped Turning Staircase (West Zone x=5.5..62) ---
  // Laundry walls (z=148..204, x=5.5..56)
  box(floor1Group, 50.5, SOFFIT_H, 3.5, 5.5, 0, 148, MAT.wallInt, "bath1");
  box(floor1Group, 50.5, SOFFIT_H, 3.5, 5.5, 0, 204, MAT.wallInt, "bath1");
  // Washer + Dryer inside under-stair laundry (12.jpg)
  box(floor1Group, 25, 38, 23, 8, 0, 153, MAT.porcelainWhite, "bath1");
  box(floor1Group, 25, 38, 23, 8, 0, 178, MAT.porcelainWhite, "bath1");
  box(floor1Group, 10, 10, 10, 32.5, 18, 184, MAT.blackMetal, "bath1"); // front-loader door drum

  // L-Shaped Turning Hardwood Staircase (z=208..279.5) rising to Floor 2 (y=104)
  // Bottom 4 steps along south wall heading west (x=76 -> 42, z=246..279.5)
  for (let s = 0; s < 4; s++) {
    const stepH = (s + 1) * 7.2;
    box(floor1Group, 9.5, stepH, 33, 68 - s * 9.5, 0, 246.5, MAT.ekbackenOak, "living");
  }
  // Corner landing (x=5.5..39.5, z=246.5..279.5, y=35)
  box(floor1Group, 34, 35, 33, 5.5, 0, 246.5, MAT.ekbackenOak, "living");
  // Upper 9 steps rising northward along west wall (x=5.5..39.5, z=237 -> 156, y=42 -> 104)
  for (let s = 0; s < 9; s++) {
    const stepY = 35 + (s + 1) * 7.6;
    box(floor1Group, 34, 7.6, 9.5, 5.5, stepY - 7.6, 237 - s * 9.5, MAT.ekbackenOak, "living");
  }

  // --- Exposed White Great-Room Ceiling Beams & Sputnik Chandelier (3.jpg, 24.jpg) ---
  [54, 114, 174, 234].forEach((bz) => {
    box(floor1Group, 136, 6.5, 5.5, 138.5, F1_H - 6.5, bz, MAT.beamWhite, null, false);
  });
  // Sputnik 10-light brass/black chandelier over Dining Table (x=208, z=58)
  box(floor1Group, 1.4, 18, 1.4, 207.3, F1_H - 20, 57.3, MAT.blackMetal, null, false);
  for (let a = 0; a < 6; a++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(28, 0.8, 0.8), MAT.brass);
    arm.position.set(208, F1_H - 20, 58);
    arm.rotation.y = (a * Math.PI) / 6;
    floor1Group.add(arm);
  }
  // Wall-mounted Daikin Inverter Mini-Split on Dining Wall
  box(floor1Group, 8.5, 11.5, 31, 266, 75, 42, MAT.porcelainWhite, "dining");

  // --- Living & Dining Room Furnishings (Matching 1.jpg - 4.jpg, 23.jpg - 25.jpg) ---
  // Round white tulip dining table + 4 black wishbone chairs (x=208, z=60)
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 1.4, 32), MAT.porcelainWhite);
  tableTop.position.set(208, 29.5, 60);
  tableTop.castShadow = true;
  tableTop.userData.room = "dining";
  pickableMeshes.push(tableTop);
  floor1Group.add(tableTop);
  const tablePed = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 9, 29, 20), MAT.porcelainWhite);
  tablePed.position.set(208, 14.5, 60);
  floor1Group.add(tablePed);

  [
    [182, 60],
    [234, 60],
    [208, 34],
    [208, 86]
  ].forEach(([cx, cz]) => {
    box(floor1Group, 16, 1.8, 16, cx - 8, 17, cz - 8, MAT.sofaFabric, "dining");
    box(floor1Group, 16, 17, 2, cx - 8, 0, cz - 8, MAT.blackMetal, "dining");
    box(floor1Group, 16, 13, 2, cx - 8, 18.8, cz - 8, MAT.blackMetal, "dining");
  });

  // Living Room Moroccan Diamond Area Rug
  box(floor1Group, 102, 0.35, 132, 164, 0.1, 138, MAT.rugMoroccan, "living", false);

  // White 3-Seat Sofa along East Wall + Cognac Velvet Pillows (23.jpg, 24.jpg)
  box(floor1Group, 35, 16, 84, 236, 0.4, 156, MAT.sofaFabric, "living"); // base
  box(floor1Group, 8, 18, 84, 263, 16.4, 156, MAT.sofaFabric, "living"); // backrest
  box(floor1Group, 35, 10, 6, 236, 16.4, 156, MAT.sofaFabric, "living"); // arm N
  box(floor1Group, 35, 10, 6, 236, 16.4, 234, MAT.sofaFabric, "living"); // arm S
  box(floor1Group, 11, 11, 14, 250, 17, 165, MAT.cognacLeather, "living"); // cognac pillow 1
  box(floor1Group, 11, 11, 14, 250, 17, 218, MAT.cognacLeather, "living"); // cognac pillow 2

  // 2 Framed Abstract Artworks on East Wall above Sofa (23.jpg)
  box(floor1Group, 1.4, 34, 24, 273, 44, 170, MAT.ekbackenOak, "living");
  box(floor1Group, 1.6, 31, 21, 272.7, 45.5, 171.5, MAT.sofaFabric, "living");
  box(floor1Group, 1.4, 34, 24, 273, 44, 198, MAT.ekbackenOak, "living");
  box(floor1Group, 1.6, 31, 21, 272.7, 45.5, 199.5, MAT.blackMetal, "living");

  // Weathered Wood Block Coffee Table (24.jpg)
  box(floor1Group, 30, 16.5, 30, 192, 0.5, 183, MAT.headboardTaupe, "living");

  // Cognac Leather Swivel Chair near South Picture Window (1.jpg, 25.jpg)
  box(floor1Group, 26, 14, 26, 196, 3, 244, MAT.cognacLeather, "living");
  box(floor1Group, 26, 15, 6, 196, 17, 264, MAT.cognacLeather, "living");
  // Potted Palm Plant in SE corner (1.jpg, 25.jpg)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(7, 5.5, 14, 16), MAT.porcelainWhite);
  pot.position.set(260, 7, 264);
  floor1Group.add(pot);
  const plant = new THREE.Mesh(new THREE.SphereGeometry(14, 14, 12), MAT.foliage);
  plant.position.set(260, 26, 264);
  floor1Group.add(plant);
}

// ============================================================================
// 2. Living Room Media Wall: Stock (Before) vs. Installed Custom Build
//    Exact span: x = 138.5" facing East, z = 97.5" .. 238.25" (140.75" W × 81.00" H)
// ============================================================================
function buildLivingRenovationStates() {
  const wallX = 138.5;
  const zStart = 97.87; // North edge (near kitchen/pantry opening) -> right side when facing wall!
  // Wait: When standing in the Living Room (at x = 240) looking WEST toward the wall (x = 138.5):
  // - LEFT side of the wall is SOUTH (toward Entry door, z = 238.25)!
  // - RIGHT side of the wall is NORTH (toward Kitchen opening, z = 97.5)!
  // Verify against 24.jpg & target-visualization.jpg:
  // In target-visualization.jpg: Entry hallway is on the LEFT (South), Kitchen opening is on the RIGHT (North),
  // Art3d wood slat panels sit on the RIGHT (North, z = 97.87 .. 145.87), and the 93" Limewash TV bay sits on the LEFT (South, z = 145.87 .. 237.92)!

  // --- A. STOCK (BEFORE) STATE (1.jpg, 3.jpg, 24.jpg) ---
  // Glass waterfall console table w/ wood lower shelf + round black mirror + woven basket
  box(livingStockGroup, 13, 30, 0.6, wallX + 1, 0, 152, MAT.glass, "living");
  box(livingStockGroup, 13, 30, 0.6, wallX + 1, 0, 194, MAT.glass, "living");
  box(livingStockGroup, 13, 0.6, 42.6, wallX + 1, 30, 152, MAT.glass, "living");
  box(livingStockGroup, 11, 4.5, 40, wallX + 2, 17, 153.3, MAT.ekbackenOak, "living");
  // Round black mirror centered on wall
  const mirrorFrame = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 1.2, 32), MAT.blackMetal);
  mirrorFrame.rotation.z = Math.PI / 2;
  mirrorFrame.position.set(wallX + 0.7, 52, 173);
  livingStockGroup.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(14.8, 14.8, 1.4, 32),
    new THREE.MeshStandardMaterial({ color: 0xdce6f0, roughness: 0.05, metalness: 0.9 })
  );
  mirrorGlass.rotation.z = Math.PI / 2;
  mirrorGlass.position.set(wallX + 0.8, 52, 173);
  livingStockGroup.add(mirrorGlass);
  // Seagrass woven basket to the left (south) of glass console (24.jpg)
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 6.5, 16, 18), MAT.headboardTaupe);
  basket.position.set(wallX + 8.5, 8, 206);
  livingStockGroup.add(basket);

  // --- B. RENOVATED (CURRENT AS-BUILT) MEDIA WALL ---
  // 1) 2×2 Floor-standing Meble Onyx 69" White Marble-Veined Consoles (137.80" W × 23.60" H × 12.60" D)
  //    Baseboard pushes lower consoles ~0.55" forward off wallX
  const cX = wallX + 0.55;
  const cZ0 = zStart + 1.125; // inside 1.125" right waterfall leg
  box(livingRenoGroup, 12.6, 23.6, 137.8, cX, 0, cZ0, MAT.whiteShaker, "living");

  // 8 handleless marble-onyx flap door fronts (4 cols × 2 rows) + champagne-oak trim lines
  const doorW = 137.8 / 4; // 34.45"
  const doorH = 11.1;
  for (let row = 0; row < 2; row++) {
    // Champagne-oak finger-pull recess strip
    box(livingRenoGroup, 0.45, 0.65, 137.6, cX + 12.3, row * 11.8 + 11.15, cZ0 + 0.1, MAT.ekbackenOak, "living");
    for (let col = 0; col < 4; col++) {
      const matDoor = (row + col) % 2 === 0 ? MAT.onyxDoor1 : MAT.onyxDoor2;
      box(
        livingRenoGroup,
        0.55,
        doorH,
        doorW - 0.22,
        cX + 12.35,
        row * 11.8 + 0.1,
        cZ0 + col * doorW + 0.11,
        matDoor,
        "living"
      );
    }
  }

  // 2) 45°-Mitered IKEA EKBACKEN Light Oak Waterfall Countertop Wrap (140.05" W × 24.73" H × 12.75" D)
  // Top slab (1.125" thick, 12.75" ripped depth, flush with front doors)
  const topX = cX + 12.9 - 12.75;
  box(livingRenoGroup, 12.75, 1.125, 140.05, topX, 23.6, zStart, MAT.ekbackenOak, "living");
  // Right (North) waterfall leg (z = zStart)
  box(livingRenoGroup, 12.75, 23.6, 1.125, topX, 0, zStart, MAT.ekbackenOak, "living");
  // Left (South) waterfall leg (z = zStart + 140.05 - 1.125)
  box(livingRenoGroup, 12.75, 23.6, 1.125, topX, 0, zStart + 138.925, MAT.ekbackenOak, "living");

  // 3) Right-Side Art3d Fluted Wood Slat Acoustic Panels (48.00" W × 56.28" H × 0.83" T)
  //    Sitting on top of countertop on the right (North, z = zStart .. zStart + 48.0)
  box(livingRenoGroup, 0.85, 56.275, 48.0, wallX, 24.725, zStart, MAT.slatsOak, "living");
  // 3×3 Black-Framed Gallery Grid on Slat Panels
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const fz = zStart + 7.5 + c * 12.2;
      const fy = 35 + r * 12.2;
      box(livingRenoGroup, 0.7, 10.2, 10.2, wallX + 0.85, fy, fz, MAT.blackMetal, "living");
      box(livingRenoGroup, 0.8, 8.6, 8.6, wallX + 0.9, fy + 0.8, fz + 0.8, MAT.porcelainWhite, "living");
    }
  }

  // 4) Left-Side 93.0" × 56.5" Color Atelier 2-Coat Mineral Limewash Bay (Linen Beige + Habitat)
  const bayZ0 = zStart + 48.0;
  const bayW = 92.05;
  box(livingRenoGroup, 0.25, 56.275, bayW, wallX, 24.725, bayZ0, MAT.limewash, "living", false);

  // Continuous Dotless Warm-White 24V COB LED Backlight Strip in rear countertop gap
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.45, bayW - 2),
    new THREE.MeshStandardMaterial({
      color: 0xffdf9e,
      emissive: 0xffb85c,
      emissiveIntensity: 2.2,
      roughness: 0.2
    })
  );
  ledStrip.position.set(wallX + 0.55, 24.85, bayZ0 + bayW / 2);
  livingRenoGroup.add(ledStrip);

  const ledGlow = new THREE.PointLight(0xffbe6b, 18, 85, 1.6);
  ledGlow.position.set(wallX + 6, 31, bayZ0 + bayW / 2);
  livingRenoGroup.add(ledGlow);

  // 5) Mounted Walmart onn. 65" The Fresco Art Gallery TV (59.10" W × 34.50" H × 1.60" D)
  //    Horizontally centered in left bay; as-built vertical height (~13" above countertop, ~8" below 81" soffit)
  const tvW = 59.1;
  const tvH = 34.5;
  const tvZ = bayZ0 + (bayW - tvW) / 2;
  const tvY = 24.725 + 13.0; // As-built height!
  // Detachable Golden-Brown magnetic wood art frame
  box(livingRenoGroup, 1.6, tvH, tvW, wallX + 0.3, tvY, tvZ, MAT.ekbackenOak, "living");
  // White gallery mat + anti-glare desert landscape art screen
  box(livingRenoGroup, 1.7, tvH - 2.4, tvW - 2.4, wallX + 0.35, tvY + 1.2, tvZ + 1.2, MAT.porcelainWhite, "living");
  const screenMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, tvH - 5.4, tvW - 5.4),
    new THREE.MeshStandardMaterial({ map: texTvArt, roughness: 0.68 })
  );
  screenMesh.position.set(wallX + 2.02, tvY + tvH / 2, tvZ + tvW / 2);
  screenMesh.userData.room = "living";
  pickableMeshes.push(screenMesh);
  livingRenoGroup.add(screenMesh);
}

// ============================================================================
// 3. U-Shaped Kitchen + Peninsula: Current Stock vs. Planned Two-Tone White Oak
// ============================================================================
function buildKitchenStates() {
  // Shared Stainless Steel Appliances (kept in place in < $5,000 remodel!)
  // 1) Whirlpool Top-Freezer Refrigerator (F: x=6..34, z=94..125)
  box(floor1Group, 28, 67, 30, 6, 0, 94, MAT.stainless, "kitchen");
  // Tall Broom Cabinet (P: x=6..30, z=126..147)
  box(floor1Group, 24, 80, 21, 6, 0, 126, MAT.whiteShaker, "kitchen");
  // 2) Maytag Stainless Dishwasher (DW: x=30.2, z=36..60)
  box(floor1Group, 1.2, 34, 24, 30.2, 0, 36, MAT.stainless, "kitchen");
  // 3) Freestanding Smooth-Top Electric Range + GE Stainless OTR Microwave (x=72..102, z=6..31)
  box(floor1Group, 30, 36, 26, 72, 0, 6, MAT.stainless, "kitchen");
  box(floor1Group, 28, 0.4, 22, 73, 36.1, 7.5, MAT.blackGranite, "kitchen"); // glass cooktop
  box(floor1Group, 30, 16, 15, 72, 54, 5.5, MAT.stainless, "kitchen"); // OTR microwave
  // Shared Upper White Shaker Cabinets (kept in both states!)
  box(floor1Group, 13, 30, 62, 5.5, 51, 31, MAT.whiteShaker, "kitchen"); // West uppers
  box(floor1Group, 17, 30, 13, 18.5, 51, 5.5, MAT.whiteShaker, "kitchen"); // NW corner upper
  box(floor1Group, 30, 11, 13, 72, 70, 5.5, MAT.whiteShaker, "kitchen"); // above microwave
  box(floor1Group, 36, 30, 13, 102, 51, 5.5, MAT.whiteShaker, "kitchen"); // untouched rightmost double white upper!
  box(floor1Group, 13, 30, 32, 125, 51, 18.5, MAT.whiteShaker, "kitchen"); // peninsula wall upper

  // Shared Base Cabinet Structural Carcasses
  box(floor1Group, 25, 34.5, 87, 5.5, 0, 5.5, MAT.whiteShaker, "kitchen"); // West run
  box(floor1Group, 41.5, 34.5, 25, 30.5, 0, 5.5, MAT.whiteShaker, "kitchen"); // North sink base
  box(floor1Group, 34, 34.5, 62, 103, 0, 5.5, MAT.whiteShaker, "kitchen"); // East peninsula base

  // 2 Breakfast Barstools under Peninsula Overhang (x=144, z=24 & z=50)
  [24, 50].forEach((sz) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 8, 1, 20), MAT.stainless);
    base.position.set(145, 0.5, sz);
    floor1Group.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 24, 12), MAT.stainless);
    pole.position.set(145, 12.5, sz);
    floor1Group.add(pole);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7, 2.2, 20), MAT.headboardTaupe);
    seat.position.set(145, 25, sz);
    seat.userData.room = "kitchen";
    pickableMeshes.push(seat);
    floor1Group.add(seat);
  });

  // --- A. CURRENT / STOCK KITCHEN DETAILS (Black speckled stone, mosaic tile, white lowers, chrome pendants) ---
  box(kitchenStockGroup, 26.2, 1.5, 87.5, 5.5, 34.5, 5.5, MAT.blackGranite, "kitchen");
  box(kitchenStockGroup, 41.5, 1.5, 26.2, 30.5, 34.5, 5.5, MAT.blackGranite, "kitchen");
  box(kitchenStockGroup, 45, 1.5, 64, 102, 34.5, 5.5, MAT.blackGranite, "kitchen"); // stock overhang
  // Narrower stock stainless sink
  box(kitchenStockGroup, 23, 1.6, 17, 46, 34.6, 10, MAT.stainless, "kitchen");
  // Grey/black/white mosaic backsplash
  box(kitchenStockGroup, 0.6, 15, 86, 5.6, 36, 6, MAT.mosaicSplash, "kitchen", false);
  box(kitchenStockGroup, 130, 15, 0.6, 6, 36, 5.6, MAT.mosaicSplash, "kitchen", false);
  // Chrome bell pendants (5.jpg)
  [26, 50].forEach((pz) => {
    box(kitchenStockGroup, 0.6, 18, 0.6, 121, 63, pz, MAT.chrome, null, false);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(5.5, 7, 20), MAT.chrome);
    dome.position.set(121.3, 60, pz);
    kitchenStockGroup.add(dome);
  });

  // --- B. PLANNED (< $5,000) TWO-TONE RIFT WHITE OAK KITCHEN REMODEL ---
  // Warm white quartz / matte countertops + extended +2.5" peninsula overhang
  box(kitchenRenoGroup, 26.5, 1.5, 87.5, 5.5, 34.5, 5.5, MAT.warmQuartz, "kitchen");
  box(kitchenRenoGroup, 41.5, 1.5, 26.5, 30.5, 34.5, 5.5, MAT.warmQuartz, "kitchen");
  box(kitchenRenoGroup, 47.5, 1.5, 65.5, 102, 34.5, 5.5, MAT.warmQuartz, "kitchen");
  // Wide tight-radius single-bowl stainless workstation sink + oak cutting-board accessory
  box(kitchenRenoGroup, 31, 1.65, 18.5, 40, 34.6, 9.5, MAT.stainless, "kitchen");
  box(kitchenRenoGroup, 10, 1.8, 18.2, 40.5, 34.65, 9.6, MAT.ekbackenOak, "kitchen");
  // Full-overlay Rift White Oak Beveled-Shaker lower doors, peninsula panels & toe-kicks + brass pulls
  box(kitchenRenoGroup, 0.8, 30.5, 25, 30.6, 4, 62, MAT.whiteOakFront, "kitchen"); // West lower doors
  box(kitchenRenoGroup, 0.8, 30.5, 29, 30.6, 4, 6.5, MAT.whiteOakFront, "kitchen");
  box(kitchenRenoGroup, 39, 30.5, 0.8, 32, 4, 30.6, MAT.whiteOakFront, "kitchen"); // Sink base white oak doors
  box(kitchenRenoGroup, 0.8, 30.5, 36, 102.2, 4, 30.5, MAT.whiteOakFront, "kitchen"); // Inner peninsula oak doors
  box(kitchenRenoGroup, 34.5, 34.5, 0.8, 103, 0, 67.2, MAT.whiteOakFront, "kitchen"); // Peninsula south end cladding
  box(kitchenRenoGroup, 0.9, 34.5, 62, 137.1, 0, 5.5, MAT.whiteOakFront, "kitchen"); // Dining-facing white oak panel!
  // Brushed brass hardware pulls
  box(kitchenRenoGroup, 0.5, 0.5, 5, 31.5, 31, 72, MAT.brass, "kitchen");
  box(kitchenRenoGroup, 5, 0.5, 0.5, 48, 31, 31.5, MAT.brass, "kitchen");
  box(kitchenRenoGroup, 5, 0.5, 0.5, 56, 31, 31.5, MAT.brass, "kitchen");
  // Warm-white ceramic subway tile backsplash
  box(kitchenRenoGroup, 0.6, 15, 86, 5.6, 36, 6, MAT.subwaySplash, "kitchen", false);
  box(kitchenRenoGroup, 130, 15, 0.6, 6, 36, 5.6, MAT.subwaySplash, "kitchen", false);
  // Warm Brushed Brass / Matte White Dome Pendants + 3000K Under-Cabinet Glow
  [26, 50].forEach((pz) => {
    box(kitchenRenoGroup, 0.5, 18, 0.5, 121, 63, pz, MAT.brass, null, false);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(6.5, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      MAT.brass
    );
    dome.position.set(121.3, 58, pz);
    kitchenRenoGroup.add(dome);
  });
  const underCabLight = new THREE.PointLight(0xffcb85, 12, 75, 1.6);
  underCabLight.position.set(24, 48, 48);
  kitchenRenoGroup.add(underCabLight);
}

// ============================================================================
// 4. Build Second Floor (3 Bedrooms, Walk-In Stone Bath, Closets & Pergola Balcony)
// ============================================================================
function buildSecondFloor() {
  floor2Group.position.y = F2_Y;

  // Floor 2 structural slab — notched around the open stairwell (x=5.5..66, z=164..279.5)
  // North half slab (full width x=0..280, z=-5..164)
  box(floor2Group, HOUSE_W, 5, 169, 0, -5, -5, MAT.floorWoodF2, "primary", false);
  // South-East slab (Bath 2 + Bedroom 3: x=66..280, z=164..285)
  box(floor2Group, 214, 5, 121, 66, -5, 164, MAT.floorWoodF2, "bedrooms23", false);
  // Upstairs Bathroom stone-look floor overlay (x=68..126, z=164..279.5)
  box(floor2Group, 58, 0.4, 115.5, 68, 0, 164, MAT.tileBath2, "bath2", false);
  // Bedroom 2 invisible pick zone
  const bed2Pick = box(floor2Group, 108, 0.3, 127, 5.5, 0, -5, MAT.floorWoodF2, "bedrooms23", false);
  bed2Pick.visible = false;

  // --- Private Pergola Balcony off Primary Bedroom (x=140..280, z=-49..-5) ---
  for (let i = 0; i < 7; i++) {
    box(floor2Group, 138, 3.5, 5.4, 141, -3.5, -48 + i * 6.2, MAT.headboardTaupe, "primary");
  }
  // Solid painted gray balcony parapet walls (40" tall, matching 17.jpg)
  cutawayWall(floor2Group, 140, 40, 3.5, 140, 0, -49, "north", MAT.sidingGray, 14);
  cutawayWall(floor2Group, 3.5, 40, 44, 140, 0, -49, "west", MAT.sidingGray, 14);
  cutawayWall(floor2Group, 3.5, 40, 44, 276.5, 0, -49, "east", MAT.sidingGray, 14);
  // Overhead open wood-slat pergola rafters (17.jpg)
  for (let px = 146; px <= 274; px += 11) {
    box(floor2Group, 2.2, 3.5, 46, px, F2_H - 2, -49, MAT.wallExt, null, false);
  }

  // --- Second Floor Exterior Cutaway Walls ---
  cutawayWall(floor2Group, 5.5, F2_H, 290, 0, 0, -5, "west");
  cutawayWall(floor2Group, 5.5, F2_H, 290, 274.5, 0, -5, "east");

  // North wall (z=-5..0.5): Bedroom 2 window (x=28..92) + Primary Balcony Slider (x=166..242)
  cutawayWall(floor2Group, 22.5, F2_H, 5.5, 5.5, 0, -5, "north");
  box(floor2Group, 64, 34, 5.5, 28, 0, -5, MAT.wallExt);
  box(floor2Group, 64, 42, 1.5, 28, 34, -3, MAT.glass, "bedrooms23", false);
  cutawayWall(floor2Group, 64, 16, 5.5, 28, 76, -5, "north", MAT.wallExt, 0);
  cutawayWall(floor2Group, 74, F2_H, 5.5, 92, 0, -5, "north");
  // Primary Balcony Sliding Glass Door (14.jpg)
  box(floor2Group, 38, 78, 1.5, 166, 0, -3.2, MAT.glass, "primary", false);
  box(floor2Group, 38, 78, 1.5, 204, 0, -2.2, MAT.glass, "primary", false);
  cutawayWall(floor2Group, 76, 14, 5.5, 166, 78, -5, "north", MAT.wallExt, 0);
  cutawayWall(floor2Group, 32.5, F2_H, 5.5, 242, 0, -5, "north");

  // South wall (z=279.5..285): Stairwell + Bath 2 + Bedroom 3 window (x=176..244)
  cutawayWall(floor2Group, 170.5, F2_H, 5.5, 5.5, 0, 279.5, "south");
  box(floor2Group, 68, 34, 5.5, 176, 0, 279.5, MAT.wallExt);
  box(floor2Group, 68, 42, 1.5, 176, 34, 281.5, MAT.glass, "bedrooms23", false);
  cutawayWall(floor2Group, 68, 16, 5.5, 176, 76, 279.5, "south", MAT.wallExt, 0);
  cutawayWall(floor2Group, 30.5, F2_H, 5.5, 244, 0, 279.5, "south");

  // --- Second Floor Interior Partitions & Closets (Exact match to 22.jpg) ---
  // Back-to-back Closet Strip between Bedroom 2 & Primary Bedroom (x=112..143, z=0.5..124)
  box(floor2Group, 3.5, F2_H, 123.5, 112, 0, 0.5, MAT.wallInt, "bedrooms23");
  box(floor2Group, 3.5, F2_H, 123.5, 140, 0, 0.5, MAT.wallInt, "primary");
  box(floor2Group, 28, F2_H, 3.5, 113.5, 0, 62, MAT.wallInt); // divider between upper & lower closets
  box(floor2Group, 31.5, F2_H, 3.5, 112, 0, 122, MAT.wallInt);

  // Bedroom 2 South Wall to Hallway (z=122..125.5, x=5.5..112, door at x=78..106)
  box(floor2Group, 72.5, F2_H, 3.5, 5.5, 0, 122, MAT.wallInt, "bedrooms23");
  box(floor2Group, 28, 14, 3.5, 78, 78, 122, MAT.wallInt);

  // Closet Strip between Primary Bedroom & Bedroom 3 (x=162..274.5, z=130..162)
  box(floor2Group, 112.5, F2_H, 3.5, 162, 0, 130, MAT.wallInt, "primary");
  box(floor2Group, 112.5, F2_H, 3.5, 162, 0, 160, MAT.wallInt, "bedrooms23");
  box(floor2Group, 3.5, F2_H, 30, 162, 0, 130, MAT.wallInt);
  box(floor2Group, 3.5, F2_H, 30, 218, 0, 130, MAT.wallInt);

  // Stairwell Guardrail Balustrade (x=39..66, z=162..246)
  box(floor2Group, 27, 36, 2.5, 39, 0, 162, MAT.beamWhite);
  box(floor2Group, 2.5, 36, 86, 39, 0, 162, MAT.beamWhite);

  // Upstairs Bathroom Walls (x=66..126, z=162..279.5) + Thick Plumbing Chase (x=126..143)
  box(floor2Group, 3.5, F2_H, 117.5, 66, 0, 162, MAT.wallInt, "bath2");
  box(floor2Group, 17, F2_H, 117.5, 126, 0, 162, MAT.wallInt, "bath2");
  // Bath 2 north wall w/ doorway (x=69.5..102) & Hall Linen Closet CL (x=102..126)
  box(floor2Group, 24, 14, 3.5, 73, 78, 162, MAT.wallInt, "bath2");
  box(floor2Group, 24, F2_H, 16, 102, 0, 162, MAT.wallInt, "bath2"); // CL

  // --- Second Floor Furnishings & Fixtures (Matching 13.jpg - 16.jpg) ---
  // 1) Primary Bedroom (14.jpg): Queen Bed on East wall + Olive Pillows + Nightstands + Ceiling Fan
  box(floor2Group, 78, 21, 62, 194, 0, 36, MAT.bedLinen, "primary");
  box(floor2Group, 5, 44, 64, 269, 0, 35, MAT.headboardTaupe, "primary");
  box(floor2Group, 10, 8, 18, 256, 21, 44, MAT.olivePillow, "primary");
  box(floor2Group, 10, 8, 18, 256, 21, 70, MAT.olivePillow, "primary");
  box(floor2Group, 16, 22, 18, 255, 0, 12, MAT.ekbackenOak, "primary"); // nightstand N
  box(floor2Group, 16, 22, 18, 255, 0, 102, MAT.ekbackenOak, "primary"); // nightstand S

  // 2) Bedroom 2 (13.jpg): Bed under North window / NW corner + White Nightstand
  box(floor2Group, 44, 20, 75, 14, 0, 8, MAT.bedLinen, "bedrooms23");
  box(floor2Group, 46, 38, 4, 13, 0, 5, MAT.sidingGray, "bedrooms23");
  box(floor2Group, 14, 7, 16, 28, 20, 12, MAT.cognacLeather, "bedrooms23");
  box(floor2Group, 16, 22, 15, 63, 0, 7, MAT.porcelainWhite, "bedrooms23");

  // 3) Bedroom 3 (15.jpg): Queen Bed on East wall + South window + Potted Plant
  box(floor2Group, 76, 21, 60, 196, 0, 188, MAT.bedLinen, "bedrooms23");
  box(floor2Group, 5, 42, 62, 269, 0, 187, MAT.headboardTaupe, "bedrooms23");
  box(floor2Group, 16, 22, 16, 255, 0, 167, MAT.porcelainWhite, "bedrooms23");
  const plant3 = new THREE.Mesh(new THREE.SphereGeometry(11, 12, 10), MAT.foliage);
  plant3.position.set(158, 22, 266);
  floor2Group.add(plant3);

  // 5-Blade Dark Walnut Ceiling Fans in all 3 Bedrooms (13.jpg, 14.jpg, 15.jpg)
  [
    [208, 66],
    [58, 62],
    [208, 220]
  ].forEach(([fx, fz]) => {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 3, 16), MAT.blackMetal);
    hub.position.set(fx, F2_H - 7, fz);
    floor2Group.add(hub);
    for (let b = 0; b < 5; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 4.2), MAT.wickerDark);
      const ang = (b * Math.PI * 2) / 5;
      blade.position.set(fx + Math.cos(ang) * 12, F2_H - 7, fz + Math.sin(ang) * 12);
      blade.rotation.y = -ang;
      floor2Group.add(blade);
    }
  });

  // 4) Upstairs Full Bathroom (16.jpg): Full-width Stone Walk-In Shower (z=245..279.5), Floating Vanity, Toilet
  box(floor2Group, 56.5, 78, 1.5, 69.5, 0, 245, MAT.glass, "bath2", false); // bypass glass shower door
  box(floor2Group, 56.5, 78, 2, 69.5, 0, 277.5, MAT.tileBath2, "bath2");
  // Floating light-oak vanity + white rectangular sink top (x=106..126, z=182..210)
  box(floor2Group, 19, 18, 28, 107, 13, 182, MAT.ekbackenOak, "bath2");
  box(floor2Group, 20, 3.5, 29, 106, 31, 181.5, MAT.porcelainWhite, "bath2");
  // Toilet (z=222)
  box(floor2Group, 16, 16, 15, 109, 0, 222, MAT.porcelainWhite, "bath2");
  box(floor2Group, 8, 15, 15, 118, 16, 222, MAT.porcelainWhite, "bath2");

  // Exploded-view corner alignment guide lines
  const dashMat = new THREE.LineDashedMaterial({ color: 0x9b7243, dashSize: 5, gapSize: 4, transparent: true, opacity: 0.55 });
  [
    [2, -5],
    [278, -5],
    [2, 283],
    [278, 283]
  ].forEach(([gx, gz]) => {
    const pts = [new THREE.Vector3(gx, F1_H, gz), new THREE.Vector3(gx, F2_Y + 112, gz)];
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(g, dashMat);
    line.computeLineDistances();
    explodeGuidesGroup.add(line);
  });
}

buildFirstFloor();
buildLivingRenovationStates();
buildKitchenStates();
buildSecondFloor();

// ============================================================================
// Dynamic State Application (Renovation Toggle, Floor Mode, Cutaway, Camera Flight)
// ============================================================================
let targetF2Y = F2_Y + 112;
let camAnim = null;

function applySceneState() {
  // 1. Renovation Mode
  const isStock = state.renoMode === "stock";
  const isPlanned = state.renoMode === "planned";
  livingStockGroup.visible = isStock;
  livingRenoGroup.visible = !isStock;
  kitchenStockGroup.visible = !isPlanned;
  kitchenRenoGroup.visible = isPlanned;

  // 2. Floor Visibility & Exploded Height
  floor1Group.visible = state.floorMode !== "f2";
  floor2Group.visible = state.floorMode !== "f1";
  targetF2Y = state.floorMode === "exploded" ? F2_Y + 112 : F2_Y;
  explodeGuidesGroup.visible = state.floorMode === "exploded";

  // Update toolbar active classes
  document.querySelectorAll("[data-reno]").forEach((btn) => {
    btn.classList.toggle("reno-active", btn.dataset.reno === state.renoMode);
  });
  document.querySelectorAll("[data-floor]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.floor === state.floorMode);
  });
  const cutBtn = document.getElementById("btn-toggle-cutaway");
  if (cutBtn) {
    cutBtn.classList.toggle("active", state.autoCutaway);
    cutBtn.textContent = state.autoCutaway ? "Cutaway Walls: ON" : "Cutaway Walls: OFF";
  }

  // Update HUD text
  const hudState = document.getElementById("hud-state-text");
  if (hudState) {
    const labels = {
      stock: "Stock Baseline (Before Renovations)",
      current: "Current As-Built (Living Room Media Wall Installed)",
      planned: "Current Media Wall + Planned Two-Tone White Oak Kitchen"
    };
    hudState.textContent = labels[state.renoMode];
  }

  updateCutawayWalls();
  renderer.shadowMap.needsUpdate = true;
  requestRender();
}

const SIDE_NORMALS = {
  north: new THREE.Vector3(0, 0, -1),
  south: new THREE.Vector3(0, 0, 1),
  west: new THREE.Vector3(-1, 0, 0),
  east: new THREE.Vector3(1, 0, 0)
};
const tmpDir = new THREE.Vector3();

function updateCutawayWalls() {
  tmpDir.copy(camera.position).sub(controls.target);
  tmpDir.y = 0;
  if (tmpDir.lengthSq() > 0.001) tmpDir.normalize();

  for (const cw of cutawayWalls) {
    const drop = state.autoCutaway && tmpDir.dot(SIDE_NORMALS[cw.side]) > 0.16;
    const h = drop ? cw.lowH : cw.fullH;
    if (h <= 0.05) {
      cw.mesh.visible = false;
    } else {
      cw.mesh.visible = true;
      cw.mesh.scale.y = h;
      cw.mesh.position.y = cw.baseY + h / 2;
    }
  }
}

function flyToRoom(roomId) {
  const room = ROOMS[roomId] || ROOMS.overview;
  state.activeRoom = room.id;
  state.activePhotoIdx = 0;

  // Automatically switch floor visibility when diving inside a specific floor's interior room
  if (room.id === "overview") {
    if (state.floorMode === "f1" || state.floorMode === "f2") {
      state.floorMode = "exploded";
    }
  } else if (room.floor === 1 && state.floorMode !== "exploded") {
    state.floorMode = "f1";
  } else if (room.floor === 2 && state.floorMode === "f1") {
    state.floorMode = "f2";
  }

  applySceneState();
  renderInspector();

  // Compute target camera Y accounting for exploded 2nd floor offset
  const f2Offset = room.floor === 2 && state.floorMode === "exploded" ? 112 : 0;
  const endPos = new THREE.Vector3(room.camera.pos[0], room.camera.pos[1] + f2Offset, room.camera.pos[2]);
  const endTarget = new THREE.Vector3(room.camera.target[0], room.camera.target[1] + f2Offset, room.camera.target[2]);

  camAnim = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos,
    endTarget,
    startTime: performance.now(),
    duration: 420
  };
  requestRender();
}

// ============================================================================
// Synchronized Inspector Panel, Photo Viewer & 2D Floorplan Highlight
// ============================================================================
function renderInspector() {
  const room = ROOMS[state.activeRoom] || ROOMS.overview;

  document.getElementById("insp-title").textContent = room.title;
  document.getElementById("insp-dims").textContent = room.dims;

  const pill = document.getElementById("insp-status");
  pill.textContent = room.statusText;
  pill.className = `status-pill ${room.status}`;

  document.getElementById("insp-summary").textContent = room.summary;

  // Photos
  const photo = room.photos[state.activePhotoIdx] || room.photos[0];
  const imgEl = document.getElementById("insp-photo-img");
  imgEl.src = photo.src;
  imgEl.alt = photo.label;
  document.getElementById("insp-photo-caption").textContent = photo.label;
  document.getElementById("insp-photo-count").textContent = `${state.activePhotoIdx + 1} / ${room.photos.length}`;

  const thumbsEl = document.getElementById("insp-photo-thumbs");
  thumbsEl.innerHTML = "";
  room.photos.forEach((p, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.id = `btn-photo-thumb-${idx}`;
    b.className = `thumb-btn${idx === state.activePhotoIdx ? " active" : ""}`;
    b.textContent = p.label.replace(/^(Stock Before|Stock|Target \/ Installed|After) — /, "");
    b.addEventListener("click", () => {
      state.activePhotoIdx = idx;
      renderInspector();
    });
    thumbsEl.appendChild(b);
  });

  // Specs list
  const specsEl = document.getElementById("insp-specs");
  specsEl.innerHTML = room.specs.map((s) => `<li>${s}</li>`).join("");

  // Optional CTA
  const ctaWrap = document.getElementById("insp-cta-wrap");
  if (room.cta) {
    ctaWrap.innerHTML = `<a id="link-inspector-cta" class="inspector-cta" href="${room.cta.href}">${room.cta.text}</a>`;
  } else {
    ctaWrap.innerHTML = "";
  }

  // Highlight active room chip & 2D SVG floorplan zone
  document.querySelectorAll("[data-room-btn]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.roomBtn === room.id);
  });
  document.querySelectorAll(".fp-room-zone").forEach((poly) => {
    poly.classList.toggle("selected", poly.dataset.fpRoom === room.id);
  });
}

// ============================================================================
// Raycast Clicking on 3D Rooms & Furniture
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downXY = null;

canvas.addEventListener("pointerdown", (e) => {
  downXY = [e.clientX, e.clientY];
});

canvas.addEventListener("pointerup", (e) => {
  if (!downXY) return;
  const dist = Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]);
  downXY = null;
  if (dist > 5) return; // user was dragging/orbiting

  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const visibleTargets = pickableMeshes.filter((m) => {
    let cur = m;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  });
  const hits = raycaster.intersectObjects(visibleTargets, false);
  if (hits.length > 0 && hits[0].object.userData.room) {
    flyToRoom(hits[0].object.userData.room);
  }
});

// ============================================================================
// Wire Up UI Controls & Resize Observer
// ============================================================================
function initControls() {
  // Room preset bar
  const roomBar = document.getElementById("room-preset-bar");
  const labelSpan = document.createElement("span");
  labelSpan.className = "cluster-label";
  labelSpan.textContent = "Jump to Room:";
  roomBar.appendChild(labelSpan);

  Object.values(ROOMS).forEach((r) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = `btn-room-${r.id}`;
    btn.dataset.roomBtn = r.id;
    btn.className = "chip-btn";
    btn.textContent = r.label;
    btn.addEventListener("click", () => flyToRoom(r.id));
    roomBar.appendChild(btn);
  });

  // Renovation mode buttons
  document.querySelectorAll("[data-reno]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.renoMode = btn.dataset.reno;
      applySceneState();
    });
  });

  // Floor mode buttons
  document.querySelectorAll("[data-floor]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.floorMode = btn.dataset.floor;
      applySceneState();
    });
  });

  // Cutaway toggle
  document.getElementById("btn-toggle-cutaway").addEventListener("click", () => {
    state.autoCutaway = !state.autoCutaway;
    applySceneState();
  });

  // Reset camera
  document.getElementById("btn-reset-camera").addEventListener("click", () => {
    state.floorMode = "exploded";
    flyToRoom("overview");
  });

  // 2D SVG floorplan room clickers
  document.querySelectorAll(".fp-room-zone").forEach((el) => {
    el.addEventListener("click", () => {
      const targetRoom = el.dataset.fpRoom;
      if (targetRoom) {
        flyToRoom(targetRoom);
        document.getElementById("explorer-section").scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });

  controls.addEventListener("change", () => {
    if (inTick) return;
    updateCutawayWalls();
    requestRender();
  });
}

function handleResize() {
  const w = Math.max(300, stageEl.clientWidth);
  const h = Math.max(260, stageEl.clientHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  requestRender();
}

window.addEventListener("resize", handleResize);
new ResizeObserver(handleResize).observe(stageEl);

// ============================================================================
// Demand-Driven Animation Loop (Zero Idle GPU Burn)
// ============================================================================
const prevCamPos = new THREE.Vector3();
const prevTarget = new THREE.Vector3();
let inTick = false;

function tick() {
  rafId = 0;
  inTick = true;
  let moving = false;

  // Smooth Floor 2 explode transition (snap immediately if Floor 2 is hidden)
  if (!floor2Group.visible) {
    floor2Group.position.y = targetF2Y;
  } else if (Math.abs(floor2Group.position.y - targetF2Y) > 0.5) {
    floor2Group.position.y += (targetF2Y - floor2Group.position.y) * 0.28;
    moving = true;
  } else if (floor2Group.position.y !== targetF2Y) {
    floor2Group.position.y = targetF2Y;
    renderer.shadowMap.needsUpdate = true;
    moving = true;
  }

  // Time-based 420ms camera flight
  if (camAnim) {
    const t = Math.min(1, (performance.now() - camAnim.startTime) / camAnim.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
    updateCutawayWalls();
    if (t >= 1) {
      camAnim = null;
      needsRender = true;
    } else {
      moving = true;
    }
  }

  prevCamPos.copy(camera.position);
  prevTarget.copy(controls.target);
  controls.update();
  if (
    prevCamPos.distanceToSquared(camera.position) > 1e-3 ||
    prevTarget.distanceToSquared(controls.target) > 1e-3
  ) {
    moving = true;
  }

  if (needsRender || moving) {
    renderer.render(scene, camera);
    needsRender = false;
  }

  inTick = false;
  if (moving && !rafId) {
    rafId = requestAnimationFrame(tick);
  }
}

floor2Group.position.y = targetF2Y;
initControls();
handleResize();
applySceneState();
renderInspector();
requestRender();
