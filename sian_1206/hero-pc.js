/*
  [시안 sian_1206] 1페이지 = 게임기만. 스크롤 대신 메뉴 버튼을 누르면 api.zoom()으로 화면 속으로 들어감
  2026-12-06 v2: 히어로 = 투명 휴대용 게임기 + 카트리지 (레퍼런스 mariashowalter.com/game-console 구도)
  투명 플라스틱은 Ann Nguyen "CD Case"의 렌더링 방식을 그대로 씀 (hero-glass-shaders.js / hero-glass-geo.js)
    https://github.com/annnguyentt/vibe-coding/tree/main/cd-case
    - 플라스틱 = 둥근 단면 막대(rod) + 얇은 판(sheet). 막대 셰이더가 빛을 굴절시켜 막대 속을 몇 번 튕기며 뒤를 비춤
    - 스튜디오 조명은 한 번 구워 큐브맵으로 → 모든 반사·굴절이 같은 방을 비춤
    - 가장 밝은 반짝임은 네 갈래 별빛으로 번짐
  그리는 순서: ① 불투명(벽·기판·버튼·카트리지·화면) → ② 뒤쪽 유리 → ③ 앞쪽 유리 (각 유리가 앞 단계 그림을 굴절) → ④ 별빛 → 화면
  단위: mm. 이전 버전: backup/before_clear_console_1206 (hero-pc_v1_simple_clear.js = 단순 투명 재질판)
*/
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RodBuilder, sheet, mergeSheets, roundedRect, circle, fillet } from "../hero-glass-geo.js";
import {
  BACKDROP_FRAG, BACKDROP_VERT, BRIGHT_FRAG, COPY_FRAG, FINAL_FRAG,
  ROD_FRAG, ROD_VERT, ROOM_BAKE_FRAG, SCREEN_VERT, SHEET_FRAG, SHEET_VERT, STREAK_FRAG,
} from "../hero-glass-shaders.js";

const sfx = (name) => window.sfx?.play(name);
const wrap = document.getElementById("heroPc");
const canvas = document.getElementById("heroPcCanvas");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FONT = "Pretendard, 'Pretendard Variable', system-ui, sans-serif";
const PIXEL = "'Geist Pixel', Galmuri11, monospace";
await Promise.all([
  document.fonts.load(`700 48px Pretendard`),
  document.fonts.load(`italic 800 48px Pretendard`),
  document.fonts.load(`600 20px Pretendard`),
  document.fonts.load(`500 20px Pretendard`),
  document.fonts.load(`400 40px "Geist Pixel"`),
]).catch(() => {});

/* ---------- 유리 렌더링 설정 (CD Case 값 그대로) ---------- */
const IOR = 1.59;
const ABSORB = [0.0042, 0.003, 0.0026];
const DEPTH = 14;
const LIGHT = new THREE.Vector3(-0.3, 0.48, 1).normalize();
const MSAA = 4;
const ROOM_SIZE = 512;
const STARS = 1.6;
const STAR_THRESHOLD = 2.0;
const BACKDROP_Z = -70;

const C = { blue: "#350aff", lime: "#bcf015", ink: "#1e1e1e" };
const LILAC = "#bdb2ea"; // A·B 버튼 (레퍼런스처럼 둘 다 연보라)
const L_OPAQUE = 0, L_BACKDROP = 2, L_GLASS_A = 1, L_GLASS_B = 4;

/* ---------- 렌더러 ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
} catch (e) {
  wrap.classList.add("is-fallback");
  throw e;
}
let ratio = Math.min(devicePixelRatio || 1, 2);
renderer.setPixelRatio(ratio);
renderer.autoClear = false;
renderer.setClearColor(0xffffff, 0);
const hdr = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");
const target = (samples) => new THREE.WebGLRenderTarget(1, 1, {
  type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
  samples, depthBuffer: true, stencilBuffer: false,
});
const rtPage = target(MSAA);
const rtA = target(MSAA);
const rtB = target(MSAA);
const rtBright = target(0), rtStarA = target(0), rtStarB = target(0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 10, 4000);
const CAM0 = new THREE.Vector3(0, 0, 640);
const LOOK = new THREE.Vector3(0, 0, 0);

// 불투명 물체용 조명 (톤매핑 없이 마지막에 sRGB로만 바꾸므로 밝기는 1 안쪽으로)
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
scene.add(new THREE.HemisphereLight(0xffffff, 0xb8bccb, 0.55));
const key = new THREE.DirectionalLight(0xffffff, 1.25);
key.position.copy(LIGHT).multiplyScalar(500);
scene.add(key);

/* ---------- 화면 전체 패스 (CD Case 파이프라인) ---------- */
const screenCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.PlaneGeometry(2, 2);
const pass = (frag, uniforms) => {
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: SCREEN_VERT, fragmentShader: frag, depthTest: false, depthWrite: false });
  const s = new THREE.Scene();
  const m = new THREE.Mesh(quad, material);
  m.frustumCulled = false;
  s.add(m);
  return { scene: s, material };
};
const copy = pass(COPY_FRAG, { uTex: { value: null } });
const picked = { uTex: { value: null }, uTexInside: { value: null }, uRect: { value: new THREE.Vector4(0, 0, 0, 0) } };
const bright = pass(BRIGHT_FRAG, { ...picked, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: STAR_THRESHOLD } });
const streak = pass(STREAK_FRAG, { uTex: { value: null }, uStep: { value: new THREE.Vector2() }, uFalloff: { value: 0.7 } });
const final = pass(FINAL_FRAG, { ...picked, uStarA: { value: rtStarA.texture }, uStarB: { value: rtStarB.texture }, uStars: { value: STARS } });

const roomRT = new THREE.WebGLCubeRenderTarget(ROOM_SIZE, {
  type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
  generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
});
const bake = pass(ROOM_BAKE_FRAG, { uFace: { value: 0 }, uSize: { value: ROOM_SIZE } });
function bakeRoom() {
  for (let f = 0; f < 6; f++) {
    bake.material.uniforms.uFace.value = f;
    renderer.setRenderTarget(roomRT, f);
    renderer.render(bake.scene, screenCam);
  }
  renderer.setRenderTarget(null);
}
bakeRoom();
canvas.addEventListener("webglcontextrestored", bakeRoom);

const samples = matchMedia("(pointer: coarse)").matches ? 1 : 2;
const rodMat = () => new THREE.ShaderMaterial({
  uniforms: {
    uBehind: { value: null }, uRoom: { value: roomRT.texture }, uRoomSize: { value: ROOM_SIZE },
    uProj: { value: camera.projectionMatrix }, uDepth: { value: DEPTH }, uIor: { value: IOR },
    uSamples: { value: samples }, uAbsorb: { value: new THREE.Vector3(...ABSORB) },
  },
  vertexShader: ROD_VERT, fragmentShader: ROD_FRAG,
});
const sheetMat = () => new THREE.ShaderMaterial({
  uniforms: { uIor: { value: IOR }, uAbsorb: { value: new THREE.Vector3(...ABSORB) } },
  vertexShader: SHEET_VERT, fragmentShader: SHEET_FRAG,
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
});
const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });

/* ---------- 뒤 벽 (사이트 배경색 + 그림자) ---------- */
const MAX_SH = 8;
const shadowU = {
  uLight: { value: LIGHT.clone() },
  uInv: { value: Array.from({ length: MAX_SH }, () => new THREE.Matrix4()) },
  uBox: { value: Array.from({ length: MAX_SH }, () => new THREE.Vector4()) },
  uCount: { value: 0 },
};
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000),
  new THREE.ShaderMaterial({ uniforms: shadowU, vertexShader: BACKDROP_VERT, fragmentShader: BACKDROP_FRAG }));
backdrop.position.z = BACKDROP_Z;
backdrop.layers.set(L_BACKDROP);
backdrop.raycast = () => {};
scene.add(backdrop);

/* ---------- 도우미 ---------- */
const std = (hex, rough = 0.5, extra = {}) =>
  new THREE.MeshPhysicalMaterial({ color: hex, roughness: rough, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4, ...extra });
const metal = new THREE.MeshStandardMaterial({ color: "#c8cbd2", roughness: 0.3, metalness: 0.9 });
const gold = new THREE.MeshStandardMaterial({ color: "#d8b25a", roughness: 0.3, metalness: 0.9 });
const noPick = (m) => { m.raycast = () => {}; return m; };
function rbox(w, h, d, r, mat, pos, parent) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
  m.position.set(...pos);
  parent?.add(m);
  return m;
}
function cyl(r, h, mat, pos, parent, seg = 40) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  m.rotation.x = Math.PI / 2; // 앞(+z)을 보게
  m.position.set(...pos);
  parent?.add(m);
  return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ---------- 구조: root(스크롤 회전·기울기) > console(자세) > bounce(눌림·점프) ---------- */
const root = new THREE.Group();
scene.add(root);
const consoleG = new THREE.Group();
consoleG.position.set(-63, 0, 0); // 2026-12-08: 카트리지와 간격 넓힘 (-46 → -63, 레퍼런스 비율: 간격 ≈ 게임기 폭의 1/3)
consoleG.rotation.set(-0.07, 0.24, 0.02);
root.add(consoleG);
const bounce = new THREE.Group();
consoleG.add(bounce);

// 본체 치수 (mm): 너비 84 · 높이 140 · 두께 24, 네 모서리 같은 둥글기
const HW = 42, HH = 70, R = 6, RB = 16, ZF = 12, ZB = -12; // 2026-12-08: 레퍼런스처럼 위 모서리는 작게(6), 아래 두 모서리만 크게(16)
// 본체 외곽: 안쪽으로 inset만큼 들어간 둥근 사각형 (아래 두 모서리 RB, 위 두 모서리 R)
const bodyRect = (inset) => fillet(
  [[HW - inset, -(HH - inset)], [HW - inset, HH - inset], [-(HW - inset), HH - inset], [-(HW - inset), -(HH - inset)]],
  [RB - inset, R - inset, R - inset, RB - inset], true);

/* 유리: 뒤쪽 묶음(뒤판·뒤 테두리·옆벽·나사 기둥·배터리 칸) / 앞쪽 묶음(앞판·앞 테두리·버튼 테·화면 창) */
const glassA = new RodBuilder();
glassA.add(bodyRect(2.6), { hw: 2.6, hh: 2.4, rc: 2.3, zc: ZB + 2.4 }, true);
glassA.add(bodyRect(1.3), { hw: 1.3, hh: 9.6, rc: 1.2, zc: 0 }, true);
for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
  glassA.add(circle(sx * (HW - (sy < 0 ? 10 : 7)), sy * (HH - (sy < 0 ? 10 : 7)), 2.6, 0.5), { hw: 0.9, hh: 9, rc: 0.85, zc: -1, seg: 4 }, true);
}
glassA.add(roundedRect(0, -40, 27, 20, 5), { hw: 0.9, hh: 0.9, rc: 0.85, zc: ZB + 1.6, seg: 4 }, true);
glassA.add([[-HW + 3, 8], [HW - 3, 8]], { hw: 0.8, hh: 4, rc: 0.75, zc: -6, seg: 4 });
const glassASheets = mergeSheets([sheet(bodyRect(0), ZB, ZB + 1.6)]);

const DPAD = { x: -20, y: -20 };
const BTN_A = { x: 25, y: -14, r: 7.0 }, BTN_B = { x: 10, y: -22, r: 5.8 }; // 2026-12-08: 누르기 편하게 GO 6.4→7.0, 그만큼 BACK 6.4→5.8
const PILLS = [{ x: -9, y: -44, id: "select" }, { x: 9, y: -44, id: "start" }];
const SCR = { x: 0, y: 30, w: 60, h: 37.5 };
const glassB = new RodBuilder();
glassB.add(bodyRect(2.6), { hw: 2.6, hh: 2.4, rc: 2.3, zc: ZF - 2.4 }, true);
glassB.add(circle(DPAD.x, DPAD.y, 13.5, 0.6), { hw: 0.9, hh: 0.7, rc: 0.65, zc: ZF + 0.5, seg: 4 }, true);
for (const b of [BTN_A, BTN_B]) glassB.add(circle(b.x, b.y, b.r + 1.6, 0.5), { hw: 0.8, hh: 0.7, rc: 0.65, zc: ZF + 0.5, seg: 4 }, true);
for (const p of PILLS) glassB.add(roundedRect(p.x, p.y, 6.4, 2.4, 2.2), { hw: 0.6, hh: 0.6, rc: 0.55, zc: ZF + 0.4, seg: 3 }, true);
glassB.add(roundedRect(SCR.x, SCR.y, SCR.w / 2 + 6, SCR.h / 2 + 6, 4), { hw: 0.9, hh: 0.6, rc: 0.55, zc: ZF + 0.4, seg: 4 }, true);
const glassBSheets = mergeSheets([sheet(bodyRect(0), ZF - 1.6, ZF)]);

const glassGroups = [
  { rods: new THREE.Mesh(glassA.build(), rodMat()), sheets: new THREE.Mesh(glassASheets, sheetMat()), layer: L_GLASS_A, z: ZB },
  { rods: new THREE.Mesh(glassB.build(), rodMat()), sheets: new THREE.Mesh(glassBSheets, sheetMat()), layer: L_GLASS_B, z: ZF },
];
glassGroups.forEach((g) => {
  for (const m of [g.rods, g.sheets]) { m.layers.set(g.layer); noPick(m); m.frustumCulled = false; bounce.add(m); }
  g.sheets.renderOrder = 1;
});
// 클릭 판정용 투명 상자 (보이지 않음)
const body = new THREE.Mesh(new THREE.BoxGeometry(HW * 2, HH * 2, ZF - ZB), new THREE.MeshBasicMaterial());
body.visible = false;
bounce.add(body);

/* 속: 기판 (2026-12-06 톤다운: 회녹색 판 + 옅은 배선, 화면 뒤까지 꽉 채움) */
const PCB = { y0: -64, y1: 62, w: HW * 2 - 9, z: -2 };
const pcbH = PCB.y1 - PCB.y0;
const pcbTex = canvasTex(1024, Math.round((1024 * pcbH) / PCB.w), (ctx, w, h) => {
  const k = w / PCB.w; // mm → px
  const P = (x, y) => [(x + PCB.w / 2) * k, (PCB.y1 - y) * k];
  ctx.fillStyle = "#5c6969"; ctx.fillRect(0, 0, w, h);
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  ctx.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    let x = rnd() * w, y = rnd() * h;
    ctx.strokeStyle = rnd() > 0.5 ? "rgba(150,168,166,0.5)" : "rgba(120,140,138,0.45)";
    ctx.lineWidth = 2 + rnd() * 2;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 3; j++) { if (j % 2) y += (rnd() - 0.5) * 260; else x += (rnd() - 0.5) * 260; ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.fillStyle = "#8d9a98"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
  const pad = (x, y, r) => { const [px, py] = P(x, y); ctx.fillStyle = "#6c7979"; ctx.beginPath(); ctx.arc(px, py, r * k, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#5c6969"; ctx.beginPath(); ctx.arc(px, py, r * k * 0.55, 0, Math.PI * 2); ctx.fill(); };
  pad(DPAD.x, DPAD.y, 12); pad(BTN_A.x, BTN_A.y, BTN_A.r + 1.1); pad(BTN_B.x, BTN_B.y, BTN_B.r + 1.1);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = `600 ${3.2 * k}px ${FONT}`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const p of PILLS) { const [px, py] = P(p.x, p.y - 6); ctx.fillText(p.id.toUpperCase(), px, py); }
  ctx.font = `700 ${3.6 * k}px ${FONT}`;
  // 2026-12-08 유저 테스트: A/B는 뜻이 없어 망설임 → GO / BACK
  { const [px, py] = P(BTN_A.x + 2, BTN_A.y - 10); ctx.fillText("GO", px, py); }
  { const [px, py] = P(BTN_B.x - 2, BTN_B.y - 10); ctx.fillText("BACK", px, py); }
  ctx.textAlign = "left"; ctx.font = `600 ${2.6 * k}px ${FONT}`;
  { const [px, py] = P(-PCB.w / 2 + 10, PCB.y0 + 3.4); ctx.fillText("RFS-01  REV.B  ·  READ, FIX, SAVE.", px, py); }
  ctx.strokeStyle = "#3e4848"; ctx.lineCap = "round"; ctx.lineWidth = 1.6 * k;
  for (let i = 0; i < 6; i++) {
    const [ax, ay] = P(16 + i * 3.6, -56), [bx, by] = P(24 + i * 3.6, -46);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
});
// 2026-12-08: 기판도 본체 아래 큰 모서리를 따라 둥글게 잘림
{
  const pw = PCB.w / 2, rb = RB - (HW - pw), rt = 0.6;
  const pts = fillet([[pw, PCB.y0], [pw, PCB.y1], [-pw, PCB.y1], [-pw, PCB.y0]], [rb, rt, rt, rb], true);
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1.6, bevelEnabled: false });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + pw) / PCB.w, (pos.getY(i) - PCB.y0) / pcbH);
  geo.translate(0, 0, PCB.z - 0.8);
  bounce.add(noPick(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.5 }))));
}
[[-22, 0, 16, 10], [8, 2, 12, 9], [26, -32, 9, 9], [-28, -44, 10, 6]].forEach(([x, y, w, h]) => {
  noPick(rbox(w, h, 2, 0.4, std("#3a3b40", 0.4), [x, y, PCB.z + 1.8], bounce));
  for (let i = 0; i < Math.floor(w / 2); i++) for (const sy of [-1, 1])
    noPick(rbox(0.7, 1.4, 0.4, 0.15, metal, [x - w / 2 + 1 + i * 2, y + sy * (h / 2 + 0.6), PCB.z + 1], bounce));
});
for (const [x, y] of [[-6, -54], [-2, -54], [2, -54]]) noPick(cyl(1.6, 4, std("#b9bcc0", 0.35), [x, y, PCB.z + 2.6], bounce, 20));
noPick(cyl(6, 2, std("#2a2a30", 0.4), [24, -51, PCB.z - 2], bounce));
noPick(rbox(22, 14, 0.4, 0.2, std("#7c8584", 0.45), [6, 12, 3], bounce));
for (const sx of [-1, 1]) noPick(rbox(3, 26, 9, 0.6, std("#3a3d46", 0.4), [sx * 30, 52, -6], bounce));
noPick(rbox(58, 1.2, 10, 0.4, std("#15161b", 0.8), [0, HH - 0.4, -5.5], bounce));

/* 앞: 화면 (검은 베젤 + 빛나는 화면) */
noPick(rbox(SCR.w + 12, SCR.h + 14, 2, 3, std("#57545f", 0.3, { clearcoat: 1, clearcoatRoughness: 0.12 }), [SCR.x, SCR.y - 1.5, 7], bounce));
const SW = 640, SH = 400;
const scr = document.createElement("canvas");
scr.width = SW; scr.height = SH;
const g = scr.getContext("2d");
const scrTex = new THREE.CanvasTexture(scr);
scrTex.colorSpace = THREE.SRGBColorSpace;
scrTex.anisotropy = 8;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCR.w, SCR.h), new THREE.MeshBasicMaterial({ map: scrTex }));
screen.position.set(SCR.x, SCR.y, 8.1);
bounce.add(screen);
const bezLabel = noPick(new THREE.Mesh(new THREE.PlaneGeometry(40, 3), new THREE.MeshBasicMaterial({
  transparent: true,
  map: canvasTex(640, 48, (ctx, w, h) => {
    ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.font = `600 30px ${FONT}`;
    ctx.textBaseline = "middle"; ctx.fillText("READ, FIX, SAVE.", 0, h / 2 + 1);
  }),
})));
bezLabel.position.set(SCR.x - SCR.w / 2 + 20, SCR.y - SCR.h / 2 - 4.2, 8.1);
bounce.add(bezLabel);
const led = noPick(new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: "#3a3f2a" })));
led.position.set(SCR.x + SCR.w / 2 - 1, SCR.y - SCR.h / 2 - 4.2, 8.1);
bounce.add(led);

/* 앞: 십자키 · A/B · SELECT/START */
const keyZ = ZF + 2.2;
const dpad = new THREE.Group();
dpad.position.set(DPAD.x, DPAD.y, keyZ);
const dMat = std("#4b4a51", 0.4, { clearcoat: 0.5 });
dpad.add(rbox(22, 7.4, 4, 1.4, dMat, [0, 0, 0]));
dpad.add(rbox(7.4, 22, 4, 1.4, dMat, [0, 0, 0]));
dpad.userData = { kind: "dpad", z0: keyZ };
bounce.add(dpad);
const dpadHit = dpad.children;
const btnMat = (hex) => std(hex, 0.25, { clearcoat: 1, clearcoatRoughness: 0.15 });
const btnA = cyl(BTN_A.r, 4, btnMat(LILAC), [BTN_A.x, BTN_A.y, keyZ]);
btnA.userData = { kind: "a", z0: keyZ };
const btnB = cyl(BTN_B.r, 4, btnMat(LILAC), [BTN_B.x, BTN_B.y, keyZ]);
btnB.userData = { kind: "b", z0: keyZ };
bounce.add(btnA, btnB);
// 2026-12-08: 버튼 윗면에도 GO / BACK 새김 (보는 순간 무슨 버튼인지 알게)
function capLabel(btn, text, r) {
  const t = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "rgba(58,50,92,0.78)";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `800 ${text.length > 2 ? 64 : 92}px ${FONT}`;
    ctx.letterSpacing = "2px";
    ctx.fillText(text, w / 2, h / 2 + 4);
  });
  const m = noPick(new THREE.Mesh(new THREE.CircleGeometry(r * 0.92, 40),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
  m.rotation.x = -Math.PI / 2; // 원기둥 윗면(로컬 +y = 앞쪽)을 보게
  m.position.y = 2.02;
  btn.add(m);
}
capLabel(btnA, "GO", BTN_A.r);
capLabel(btnB, "BACK", BTN_B.r);
const pills = PILLS.map((p) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(1.8, 7.6, 6, 16), std("#8b8e98", 0.55));
  m.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.42);
  m.position.set(p.x, p.y, ZF + 1.4);
  m.userData = { kind: p.id, z0: ZF + 1.4 };
  bounce.add(m);
  return m;
});
const keyMeshes = [btnA, btnB, ...pills];

/* ---------- 화면 그리기 ---------- */
const THEMES = [
  { bg: "#2e2c35", fg: C.lime, sub: "#8f90a3", dim: "#4a4b5a", txt: "#f1f1f4", bar: C.lime },
  { bg: C.blue, fg: "#ffffff", sub: "#cfc6ff", dim: "#7d66ff", txt: "#ffffff", bar: C.lime },
];
let theme = 0;
const PAGES = [
  { title: "Hello.", lines: ["열나요, Piccha, 베베드피노를", "설계했어요."], ok: "smile" },
  { title: "About", lines: ["작은 불편에서 출발해,", "쓰기 좋은 화면을 만들어요."], ok: "#intro" },
  { title: "Works", lines: ["옆의 카트리지를 끌어 위 슬롯에", "꽂으면 작업이 화면에 떠요."], ok: "#works" },
  { title: "Contact", lines: ["같이 이야기 나눠 볼까요?", "A를 누르면 연락하기로 가요."], ok: "#contact" },
];
let page = 0;
let mode = "off"; // off | boot | page | smile | noise | load | cart | go | blank
let power = false;
let blink = true;
const PAD = 44;
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function drawScreen() {
  const T = THEMES[theme];
  g.textBaseline = "alphabetic"; g.textAlign = "left";
  if (mode === "off") {
    g.fillStyle = "#47444f"; g.fillRect(0, 0, SW, SH);
    const gr = g.createLinearGradient(0, 0, SW * 0.7, SH);
    gr.addColorStop(0, "rgba(255,255,255,0.06)"); gr.addColorStop(0.5, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
    scrTex.needsUpdate = true;
    return;
  }
  g.fillStyle = T.bg; g.fillRect(0, 0, SW, SH);
  if (mode === "blank" || mode === "noise") return finish();
  if (mode === "boot") {
    g.fillStyle = T.fg; g.font = `400 56px ${PIXEL}`; g.textAlign = "center";
    g.fillText("READ, FIX, SAVE.", SW / 2, SH / 2 + 4 - (1 - bootP) * 40);
    g.font = `500 20px ${FONT}`; g.fillStyle = T.sub;
    g.fillText("UX/UI PORTFOLIO", SW / 2, SH / 2 + 50);
  } else if (mode === "smile") {
    g.strokeStyle = T.fg; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath(); g.arc(SW / 2, 160, 70, 0, Math.PI * 2); g.stroke();
    g.fillStyle = T.fg;
    g.beginPath(); g.arc(SW / 2 - 24, 140, 9, 0, Math.PI * 2); g.arc(SW / 2 + 24, 140, 9, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(SW / 2, 162, 36, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    g.font = `700 34px ${FONT}`; g.textAlign = "center"; g.fillStyle = T.txt;
    g.fillText("반가워요!", SW / 2, 300);
  } else if (mode === "load") {
    header(T, "CARTRIDGE ▶ LOAD");
    g.font = `700 40px ${FONT}`; g.fillStyle = T.txt;
    g.fillText("카트리지 읽는 중", PAD, 200);
    rr(PAD, 236, SW - PAD * 2, 12, 6); g.fillStyle = T.dim; g.fill();
    rr(PAD, 236, Math.max(12, (SW - PAD * 2) * Math.min(1, loadP)), 12, 6); g.fillStyle = T.fg; g.fill();
  } else if (mode === "cart") {
    drawCart(T);
  } else if (mode === "go") {
    header(T, "C:\\Portfolio");
    g.font = `700 56px ${FONT}`; g.fillStyle = T.txt;
    g.fillText("이동 중" + ".".repeat((Date.now() / 250) % 4 | 0), PAD, 220);
  } else {
    const P = PAGES[page];
    header(T, "C:\\Portfolio");
    g.font = `700 88px ${FONT}`; g.fillStyle = T.txt;
    g.letterSpacing = "-2px"; g.fillText(P.title, PAD - 4, 186); g.letterSpacing = "0px";
    g.fillStyle = T.bar; g.fillRect(PAD, 210, 72, 6);
    g.font = `500 30px ${FONT}`; g.fillStyle = T.sub;
    P.lines.forEach((l, i) => g.fillText(l, PAD, 270 + i * 42));
    g.font = `500 18px ${FONT}`; g.fillStyle = T.dim;
    g.fillText("◀ ▶  넘기기   ·   A  선택", PAD, SH - 30);
    PAGES.forEach((_, i) => {
      g.fillStyle = i === page ? T.fg : T.dim;
      rr(SW - PAD - (PAGES.length - i) * 22 + 8, SH - 42, i === page ? 18 : 8, 8, 4);
      g.fill();
    });
  }
  finish();
}
function header(T, path) {
  g.font = `500 20px ${FONT}`; g.fillStyle = T.sub;
  g.fillText(path, PAD, 58);
  if (blink) { g.fillStyle = T.fg; g.beginPath(); g.arc(SW - PAD - 6, 51, 6, 0, Math.PI * 2); g.fill(); }
}
function finish() {
  if (mode !== "blank") {
    const gr = g.createLinearGradient(0, 0, SW * 0.6, SH);
    gr.addColorStop(0, "rgba(255,255,255,0.07)"); gr.addColorStop(0.45, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
  }
  scrTex.needsUpdate = true;
}
let noiseTimer, smileTimer, bootTimer, bootP = 0;
function glitchTo(fn) {
  clearTimeout(noiseTimer);
  const prev = mode === "noise" ? "page" : mode;
  mode = "noise";
  drawScreen();
  noiseTimer = setTimeout(() => { mode = prev; fn(); drawScreen(); }, reduce ? 0 : 90);
}

/* ---------- 전원 ---------- */
const listeners = new Set();
const state = () => ({ power, cart: inserted?.userData.cart.id ?? null, pick: selected?.userData.cart.id ?? null });
const notify = () => listeners.forEach((f) => f(state()));
function powerOn(then) {
  if (power) return then?.();
  power = true;
  sfx("ready");
  led.material.color.set(C.lime);
  mode = "boot"; bootP = 0;
  clearInterval(bootTimer);
  bootTimer = setInterval(() => {
    bootP = Math.min(1, bootP + 0.08);
    drawScreen();
    if (bootP >= 1) {
      clearInterval(bootTimer);
      setTimeout(() => { if (mode === "boot") { mode = "page"; drawScreen(); } then?.(); }, reduce ? 0 : 500);
    }
  }, reduce ? 1 : 40);
  notify();
}
function powerOff() {
  if (!power) return;
  power = false;
  clearInterval(bootTimer); clearInterval(loadTimer);
  mode = "off";
  led.material.color.set("#3a3f2a");
  sfx("eject");
  drawScreen();
  notify();
}

/* ---------- 버튼 동작 ---------- */
function press(m, dir = 0) {
  gsap.killTweensOf(m.position);
  m.position.z = m.userData.z0;
  gsap.to(m.position, { z: m.userData.z0 - 1.6, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.inOut" });
  if (m === dpad) gsap.fromTo(dpad.rotation, { y: dir * 0.12 }, { y: 0, duration: 0.25, ease: "power2.out" });
  sfx("key");
  const k = m.userData.kind;
  // 2026-12-06 유저 테스트 반영: 카트리지를 꽂은 뒤엔 A만이 아니라 아무 버튼(A·B·십자키·SELECT·START)이나 누르면 상세페이지로
  // 2026-12-08: 단, BACK은 카트리지를 빼서 선반으로 되돌림
  if (k === "b" && inserted && !busy) { clearInterval(loadTimer); return insertCart(inserted); }
  if (inserted && !busy && (mode === "cart" || mode === "load")) {
    const d = inserted.userData.cart;
    clearInterval(loadTimer); cartNow = d;
    glitchTo(() => { mode = "go"; });
    setTimeout(() => { location.href = d.href; }, 500);
    return;
  }
  if (k === "start") return power ? powerOff() : powerOn();
  if (!power) return;
  if (k === "select") return glitchTo(() => { theme = (theme + 1) % THEMES.length; });
  if (k === "b") { if (inserted) return insertCart(inserted); return smile(); }
  if (k === "dpad") {
    clearTimeout(smileTimer); clearInterval(loadTimer);
    if (inserted) ejectCurrent();
    return glitchTo(() => { mode = "page"; page = (page + dir + PAGES.length) % PAGES.length; });
  }
  if (mode === "cart") {
    glitchTo(() => { mode = "go"; });
    setTimeout(() => { location.href = cartNow.href; }, 500);
    return;
  }
  if (mode === "load") return;
  const t = PAGES[page].ok;
  if (t === "smile") return smile();
  glitchTo(() => { mode = "go"; });
  setTimeout(() => {
    const el = document.querySelector(t);
    if (el && typeof lenis !== "undefined") lenis.scrollTo(el, { duration: 1.4 });
    else el?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => { mode = "page"; drawScreen(); }, 900);
  }, 450);
}
function smile() {
  clearTimeout(smileTimer);
  glitchTo(() => { mode = "smile"; });
  smileTimer = setTimeout(() => glitchTo(() => { mode = "page"; }), 1600);
}
function hop() {
  sfx("hop");
  if (reduce) return;
  gsap.killTweensOf(bounce.position);
  gsap.killTweensOf(bounce.scale);
  gsap.timeline()
    .to(bounce.scale, { x: 1.04, y: 0.95, z: 1.04, duration: 0.1, ease: "power2.out" })
    .to(bounce.scale, { x: 0.98, y: 1.04, z: 0.98, duration: 0.14 })
    .to(bounce.position, { y: 14, duration: 0.22, ease: "power2.out" }, "<")
    .to(bounce.position, { y: 0, duration: 0.3, ease: "bounce.out" })
    .to(bounce.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }, "<");
  if (power) smile();
}

/* ---------- 카트리지 ---------- */
/* 2026-12-06 v3: 레퍼런스 카트리지 구성 (치수·라벨 배치)
   앞면(+z) = 큰 라벨 + 위쪽 홈 4줄, 뒷면(-z) = 이름 띠 + 금색 단자. 선반에선 앞면이 보이고,
   꽂을 때 180° 돌아서 뒷면 이름 띠가 게임기 위로 보이게 꽂힘 */
const CART = { w: 50, h: 56, d: 6.4 };
const CARTS = [
  { id: "yeolnayo", name: "열나요", en: "YEOLNAYO", sub: "아이 발열 기록 앱", tag: "UX/UI · APP", no: "01",
    shell: "#f1d4ce", paper: "#fbf5f2", lab: "#3b2523", dim: "#94756f",
    ink: "#ff554a", href: "sian_1206/work-yeolnayo-v2.html", thumb: "images/work-thumb-yeolnayo.jpg" },
  { id: "piccha", name: "Piccha", en: "PICCHA", sub: "가챠 플랫폼 앱", tag: "UX/UI · APP", no: "02",
    shell: "#f1d5e0", paper: "#fbf4f7", lab: "#3b2331", dim: "#957281",
    ink: "#f32e7c", href: "sian_1206/work-piccha.html", thumb: "images/work-thumb-piccha.jpg" },
  { id: "bebedepino", name: "베베드피노", en: "BEBEDEPINO", sub: "브랜드 웹사이트 리뉴얼", tag: "UX/UI · WEB", no: "03",
    shell: "#d3d7ee", paper: "#f2f3f9", lab: "#262a52", dim: "#7b80a8",
    ink: C.blue, href: "sian_1206/work-bebedepino.html", thumb: "images/work-thumb-bebedepino.jpg" },
];
// 게임기 오른쪽에 두 줄로 엇갈려 놓음 (x, y, 기울기)
const HOME = [[34, 36, 0.04], [93, 8, -0.04], [34, -30, 0.03]];

// 라벨 글자: 사이트 글꼴(Pretendard)만 씀. 1mm = 20px
const MM = 20;
const LAB = { w: 42, h: 34, y: -5 }, SPINE = { w: 40, h: 8.5, y: 19 };
function spaced(ctx, text, x, y, mm, align = "left") {
  ctx.letterSpacing = `${mm * MM}px`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = "0px";
  ctx.textAlign = "left";
}
function fitFont(ctx, text, weight, mm, maxMM, style = "") {
  let size = mm;
  ctx.font = `${style} ${weight} ${size * MM}px ${FONT}`;
  while (size > 1.6 && ctx.measureText(text).width > maxMM * MM) {
    size -= 0.1;
    ctx.font = `${style} ${weight} ${size * MM}px ${FONT}`;
  }
}
function labelTex(d, img) {
  return canvasTex(LAB.w * MM, LAB.h * MM, (ctx) => {
    ctx.scale(MM, MM);
    const { w, h } = LAB;
    ctx.fillStyle = d.paper; ctx.beginPath(); ctx.roundRect(0, 0, w, h, 1.6); ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const X = (mm) => mm * MM;
    ctx.textBaseline = "middle";
    ctx.fillStyle = d.dim; ctx.font = `600 ${1.45 * MM}px ${FONT}`;
    spaced(ctx, `CARTRIDGE ${d.no}`, X(2.4), X(2.9), 0.34);
    spaced(ctx, "RFS-01", X(w - 2.4), X(2.9), 0.34, "right");
    // 그림 칸
    const bx = X(2.4), by = X(4.8), bw = X(w - 4.8), bh = X(19.4), br = X(0.8);
    ctx.save(); ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, br); ctx.clip();
    ctx.fillStyle = d.ink; ctx.fillRect(bx, by, bw, bh);
    if (img?.naturalWidth) {
      const k = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
      const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh);
    }
    ctx.restore();
    ctx.strokeStyle = d.lab; ctx.globalAlpha = 0.18; ctx.lineWidth = X(0.18);
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, br); ctx.stroke(); ctx.globalAlpha = 1;
    // 이름 (기울인 굵은 글자) + 분류 · 설명
    ctx.fillStyle = d.dim; ctx.font = `600 ${1.3 * MM}px ${FONT}`; ctx.letterSpacing = `${0.3 * MM}px`;
    const tagW = ctx.measureText(d.tag).width / MM; ctx.letterSpacing = "0px";
    spaced(ctx, d.tag, X(w - 2.4), X(28.4), 0.3, "right");
    spaced(ctx, d.sub, X(w - 2.4), X(31), 0.1, "right");
    ctx.fillStyle = d.lab;
    fitFont(ctx, d.en, 800, 4.2, w - 4.8 - tagW - 2, "italic");
    ctx.fillText(d.en, X(2.4), X(28));
    ctx.fillStyle = d.ink; ctx.fillRect(X(2.4), X(30.9), X(6), X(0.4));
  });
}
function spineTex(d) {
  return canvasTex(SPINE.w * MM, Math.round(SPINE.h * MM), (ctx) => {
    const { w, h } = SPINE, X = (mm) => mm * MM;
    ctx.fillStyle = d.paper; ctx.beginPath(); ctx.roundRect(0, 0, X(w), X(h), X(1)); ctx.fill();
    ctx.textBaseline = "middle";
    ctx.fillStyle = d.ink; ctx.font = `700 ${2.2 * MM}px ${FONT}`;
    spaced(ctx, d.no, X(2.2), X(h / 2), 0.1);
    ctx.fillStyle = d.dim; ctx.font = `600 ${1.2 * MM}px ${FONT}`; ctx.letterSpacing = `${0.3 * MM}px`;
    const tagW = ctx.measureText(d.tag).width / MM; ctx.letterSpacing = "0px";
    spaced(ctx, d.tag, X(w - 2.2), X(h / 2), 0.3, "right");
    ctx.fillStyle = d.lab;
    fitFont(ctx, d.en, 800, 3.2, w - 7.6 - tagW - 3, "italic");
    ctx.fillText(d.en, X(7.6), X(h / 2 + 0.2));
  });
}
const shade = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
const black = std("#08080a", 0.7, { clearcoat: 0 });
const cartMeshes = CARTS.map((d, i) => {
  const { w, h, d: dep } = CART, hw = w / 2, hh = h / 2;
  const m = rbox(w, h, dep, 1.0, std(d.shell, 0.42, { clearcoat: 0.3, clearcoatRoughness: 0.35 }), [0, 0, 0], null);
  // 앞면 위쪽 홈 4줄
  const groove = std(shade(d.shell, 0.9), 0.5);
  for (let k = 0; k < 4; k++) noPick(rbox(w - 10, 0.7, 0.5, 0.2, groove, [0, hh - 2.6 - 1.6 * k, dep / 2], m));
  // 앞면 큰 라벨
  const lab = new THREE.MeshStandardMaterial({ roughness: 0.5, map: labelTex(d) });
  const L = noPick(new THREE.Mesh(new THREE.PlaneGeometry(LAB.w, LAB.h), lab));
  L.position.set(0, LAB.y, dep / 2 + 0.04);
  m.add(L);
  if (d.thumb) {
    d.img = new Image();
    d.img.onload = () => { lab.map.dispose(); lab.map = labelTex(d, d.img); lab.needsUpdate = true; };
    d.img.src = d.thumb;
  }
  // 뒷면 이름 띠 (꽂으면 이 면이 앞을 봄)
  const S = noPick(new THREE.Mesh(new THREE.PlaneGeometry(SPINE.w, SPINE.h),
    new THREE.MeshStandardMaterial({ roughness: 0.5, map: spineTex(d) })));
  S.position.set(0, SPINE.y, -dep / 2 - 0.04);
  S.rotation.y = Math.PI;
  m.add(S);
  // 뒷면 아래 금색 단자 16개 + 오른쪽 아래 검은 홈
  for (let k = 0; k < 16; k++) noPick(rbox(1.5, 5.4, 0.12, 0.05, gold, [hw - 6 - ((w - 12) / 15) * k, -hh + 3.4, -dep / 2 - 0.03], m));
  noPick(rbox(4.5, 3.5, dep + 0.1, 0.6, black, [hw - 2.6, -hh + 2.2, 0], m));
  const [x, y, rz] = HOME[i];
  const home = { x, y, z: 0, rx: -0.05, ry: 0.12, rz };
  m.position.set(x, y, 0);
  m.rotation.set(home.rx, home.ry, home.rz);
  Object.assign(m.userData, { cart: d, home });
  root.add(m);
  return m;
});

let inserted = null, busy = false;
/* 2026-12-06 레퍼런스 동작: 카트리지를 한 번 누르면 "고름"(앞으로 들림 + 게임기 위에 점선 슬롯 안내),
   한 번 더 누르면 자동으로 꽂힘. 끌어서 넣는 것도 그대로 됨 */
let selected = null;
const GHOST = { w: CART.w + 2, h: 30 }; // 2026-12-06: 게임기를 올려서 위 공간이 줄어 슬롯 안내를 낮게 (메뉴 바에 안 가리게)
const ghost = noPick(new THREE.Mesh(new THREE.PlaneGeometry(GHOST.w, GHOST.h), new THREE.MeshBasicMaterial({
  transparent: true, opacity: 0, depthWrite: false,
  map: canvasTex(460, Math.round((460 * GHOST.h) / GHOST.w), (ctx, w, h) => {
    const ln = 6, r = 30;
    ctx.fillStyle = "rgba(190, 180, 236, 0.12)";
    ctx.beginPath(); ctx.roundRect(ln, ln, w - ln * 2, h - ln * 2, r); ctx.fill();
    ctx.strokeStyle = "rgba(190, 180, 236, 0.95)"; ctx.lineWidth = ln; ctx.setLineDash([24, 16]);
    ctx.beginPath(); ctx.roundRect(ln, ln, w - ln * 2, h - ln * 2, r); ctx.stroke();
    ctx.fillStyle = "rgba(190, 180, 236, 0.85)";
    ctx.beginPath(); ctx.moveTo(w / 2 - 30, h - 76); ctx.lineTo(w / 2 + 30, h - 76); ctx.lineTo(w / 2, h - 40); ctx.closePath(); ctx.fill();
  }),
})));
ghost.visible = false;
bounce.add(ghost);
const GHOST_Y = HH + GHOST.h / 2 + 3;
const APPROACH_Y = HH + CART.h / 2 + 4; // 꽂기 직전 카트리지가 멈추는 자리
function showGhost(on) {
  gsap.to(ghost.material, {
    opacity: on ? 1 : 0, duration: on ? 0.35 : 0.2, overwrite: true,
    onStart: () => { if (on) ghost.visible = true; },
    onComplete: () => { if (!on) ghost.visible = false; },
  });
}
function selectCart(m) {
  if (busy) return;
  if (selected && selected !== m) returnHome(selected);
  selected = m && m !== inserted ? m : null;
  if (selected) {
    const h = selected.userData.home;
    gsap.to(selected.position, { x: h.x - 2, y: h.y + 1, z: 16, duration: 0.45, ease: "back.out(1.6)", overwrite: true });
    gsap.to(selected.rotation, { x: 0, y: -0.05, z: 0, duration: 0.45, ease: "power2.out", overwrite: true });
    sfx("click");
  }
  showGhost(!!selected);
  if (hoverCart && cursorLabel) cursorLabel.textContent = hoverCart === selected ? "[ 한 번 더 눌러 꽂기 ]" : "[ 눌러서 고르기 ]";
  notify();
}
const IN = { y: HH + 16 - CART.h / 2, z: -6 }; // 꽂힌 자리: 위로 16mm만 나옴 (이름 띠가 보이는 만큼)
ghost.position.set(0, GHOST_Y, IN.z);
const _hit = new THREE.Vector3(), _w = new THREE.Vector3(), _s = new THREE.Vector3();
// 회전은 쿼터니언으로 보간 (붙이는 부모가 바뀌어도 180° 회전이 한 방향으로 매끄럽게)
function turnTo(m, x, y, z, duration, ease) {
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  const st = { t: 0 };
  return gsap.to(st, {
    t: 1, duration, ease,
    onStart: () => q0.copy(m.quaternion),
    onUpdate: () => m.quaternion.slerpQuaternions(q0, q1, st.t),
  });
}
// 빼기: 위로 뽑혀 나오면서 앞쪽으로 붕 떠 돌아 큰 라벨이 다시 보이게 → 제자리
function ejectTl(m) {
  const h = m.userData.home;
  root.attach(m);
  sfx("eject");
  _w.set(0, APPROACH_Y, IN.z).applyMatrix4(bounce.matrixWorld);
  root.worldToLocal(_w);
  const arc = { z: 0 };
  return gsap.timeline()
    .to(m.position, { x: _w.x, y: _w.y, z: _w.z, duration: 0.32, ease: "power2.out" })
    .add("back")
    .to(m.position, { x: h.x, y: h.y, duration: 0.6, ease: "power2.inOut" }, "back")
    .to(arc, { z: 1, duration: 0.6, ease: "none", onUpdate: () => { m.position.z = _w.z + (h.z - _w.z) * arc.z + 18 * Math.sin(Math.PI * arc.z); } }, "back")
    .add(turnTo(m, h.rx, h.ry, h.rz, 0.6, "power2.inOut"), "back");
}
// 꽂기: 슬롯 위(점선 자리)로 날아가며 앞으로 붕 떠서 180° 돌고 → 뒷면 이름 띠가 보이게 아래로 쏙
function insertTl(m) {
  const arc = { t: 0 }, from = new THREE.Vector3();
  return gsap.timeline()
    .add(() => { bounce.attach(m); from.copy(m.position); })
    .add("fly")
    .to(arc, {
      t: 1, duration: 0.62, ease: "power2.inOut",
      onUpdate: () => {
        m.position.set(from.x * (1 - arc.t), from.y + (APPROACH_Y - from.y) * arc.t, from.z + (IN.z - from.z) * arc.t + 14 * Math.sin(Math.PI * arc.t));
      },
    }, "fly")
    .add(turnTo(m, 0, Math.PI, 0, 0.62, "power2.inOut"), "fly")
    .to(m.position, { y: IN.y + 3, duration: 0.2, ease: "power2.in" })
    .add(() => sfx("insert"))
    .to(m.position, { y: IN.y, duration: 0.1, ease: "power3.in" })
    .add(() => { gsap.fromTo(bounce.position, { y: -2 }, { y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" }); });
}
function insertCart(m) {
  if (busy || !m) return;
  if (selected) { if (selected !== m) returnHome(selected); selected = null; showGhost(false); }
  gsap.killTweensOf(m.position); gsap.killTweensOf(m.rotation);
  cursorEl?.classList.remove("has-label"); // 날아가는 동안 커서 말풍선은 지움
  busy = true;
  clearTimeout(smileTimer);
  const tl = gsap.timeline({ onComplete: () => { busy = false; notify(); } });
  if (inserted === m) {
    inserted = null;
    tl.add(ejectTl(m)).add(() => { if (power) glitchTo(() => { mode = "page"; }); });
    return;
  }
  if (inserted) tl.add(ejectTl(inserted));
  inserted = m;
  tl.add(insertTl(m));
  tl.add(() => powerOn(() => loadCart(m.userData.cart)));
  if (reduce) tl.progress(1);
}
function ejectCurrent() {
  if (!inserted || busy) return;
  busy = true;
  const m = inserted;
  inserted = null;
  gsap.timeline({ onComplete: () => { busy = false; notify(); } }).add(ejectTl(m));
}
function returnHome(m) {
  const h = m.userData.home;
  gsap.to(m.position, { x: h.x, y: h.y, z: h.z, duration: 0.5, ease: "back.out(1.4)", overwrite: true });
  gsap.to(m.rotation, { x: h.rx, y: h.ry, z: h.rz, duration: 0.5, ease: "power2.out", overwrite: true });
}
let loadTimer, cartNow = null, loadP = 0;
function loadCart(d) {
  if (inserted?.userData.cart !== d) return;
  cartNow = d;
  mode = "load"; loadP = 0;
  clearInterval(loadTimer);
  loadTimer = setInterval(() => {
    loadP += 0.12;
    drawScreen();
    if (loadP >= 1) { clearInterval(loadTimer); glitchTo(() => { mode = "cart"; }); sfx("ready"); }
  }, reduce ? 1 : 60);
}
function drawCart(T) {
  const d = cartNow;
  header(T, `SLOT ▶ ${d.en}`);
  const bx = PAD, by = 82, bw = SW - PAD * 2, bh = 196;
  g.save(); rr(bx, by, bw, bh, 14); g.clip();
  if (d.img?.complete && d.img.naturalWidth) {
    const ir = d.img.naturalWidth / d.img.naturalHeight, br = bw / bh;
    let sw = d.img.naturalWidth, sh = d.img.naturalHeight, sx = 0, sy = 0;
    if (ir > br) { sw = sh * br; sx = (d.img.naturalWidth - sw) / 2; } else { sh = sw / br; sy = (d.img.naturalHeight - sh) / 2; }
    g.imageSmoothingQuality = "high";
    g.drawImage(d.img, sx, sy, sw, sh, bx, by, bw, bh);
  } else { g.fillStyle = d.ink; g.fillRect(bx, by, bw, bh); }
  g.restore();
  g.fillStyle = T.txt; g.font = `700 30px ${FONT}`;
  g.fillText(d.name, PAD, 326);
  const nw = g.measureText(d.name).width;
  g.fillStyle = T.sub; g.font = `500 22px ${FONT}`;
  g.fillText(d.sub, PAD + nw + 14, 326);
  g.fillStyle = T.dim; g.font = `500 18px ${FONT}`;
  g.fillText("GO 눌러 상세 보기 · BACK 빼기", PAD, SH - 30);
}

/* ---------- 포인터 ---------- */
const ray = new THREE.Raycaster();
ray.layers.set(L_OPAQUE);
const ptr = new THREE.Vector2();
const tilt = { x: 0, y: 0 };
const clickables = [...keyMeshes, ...dpadHit, body, screen, ...cartMeshes];
const cursorLabel = document.getElementById("cursorLabel");
const cursorEl = document.getElementById("cursor");
let hovered = null, hoverCart = null;
function setPtr(e) {
  const r = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
}
function pickHit(e) {
  setPtr(e);
  return ray.intersectObjects(clickables, false)[0] || null;
}
const ownerOf = (o) => (dpadHit.includes(o) ? dpad : o);

window.addEventListener("pointermove", (e) => {
  const r = wrap.getBoundingClientRect();
  tilt.x = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2));
  tilt.y = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2));
});

// 끌기: 카메라를 마주 보는 평면 위에서 카트리지를 옮김, 슬롯 근처에서 놓으면 꽂힘
const drag = { m: null, moved: false, sx: 0, sy: 0, id: 0, plane: new THREE.Plane(), off: new THREE.Vector3() };
const slotWorld = () => _s.set(0, HH + CART.h / 2, 0).applyMatrix4(bounce.matrixWorld);
const nearSlot = (m) => m.getWorldPosition(_w).distanceTo(slotWorld()) < 42;
const slotGlow = noPick(new THREE.Mesh(new THREE.PlaneGeometry(60, 12),
  new THREE.MeshBasicMaterial({ color: C.lime, transparent: true, opacity: 0, depthWrite: false })));
slotGlow.rotation.x = -Math.PI / 2;
slotGlow.position.set(0, HH + 0.4, -5.5);
bounce.add(slotGlow);

canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  const hit = pickHit(e);
  const m = hit && cartMeshes.includes(hit.object) ? hit.object : null;
  if (!m || busy || m === inserted) return;
  drag.m = m; drag.moved = false; drag.sx = e.clientX; drag.sy = e.clientY; drag.id = e.pointerId;
  m.getWorldPosition(_w);
  drag.plane.set(new THREE.Vector3(0, 0, 1), -_w.z);
  ray.ray.intersectPlane(drag.plane, _hit);
  drag.off.copy(_w).sub(_hit);
  gsap.killTweensOf(m.position);
});
window.addEventListener("pointermove", (e) => {
  if (!drag.m || e.pointerId !== drag.id) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
  if (!drag.moved) {
    drag.moved = true;
    canvas.setPointerCapture?.(e.pointerId);
    wrap.classList.add("is-dragging");
    if (selected && selected !== drag.m) returnHome(selected);
    selected = null;
    showGhost(true);
    gsap.to(drag.m.rotation, { x: 0, y: 0, z: 0, duration: 0.25, overwrite: true });
  }
  setPtr(e);
  if (!ray.ray.intersectPlane(drag.plane, _hit)) return;
  _hit.add(drag.off);
  _hit.z += 12; // 들어 올린 느낌
  root.worldToLocal(_hit);
  drag.m.position.lerp(_hit, 0.55);
  const near = nearSlot(drag.m);
  slotGlow.material.opacity += ((near ? 0.9 : 0.3) - slotGlow.material.opacity) * 0.3;
});
window.addEventListener("pointerup", (e) => {
  if (!drag.m || e.pointerId !== drag.id) return;
  const m = drag.m;
  drag.m = null;
  wrap.classList.remove("is-dragging");
  gsap.to(slotGlow.material, { opacity: 0, duration: 0.3 });
  if (!drag.moved) return selected === m ? insertCart(m) : selectCart(m); // 한 번 = 고르기, 두 번 = 꽂기
  if (nearSlot(m)) return insertCart(m);
  returnHome(m); showGhost(false); notify(); sfx("click");
});
canvas.addEventListener("pointermove", (e) => {
  if (drag.m) return;
  const hit = pickHit(e);
  const o = hit ? ownerOf(hit.object) : null;
  const k = keyMeshes.includes(o) || o === dpad ? o : null;
  if (k !== hovered) {
    if (hovered) gsap.to(hovered.position, { z: hovered.userData.z0, duration: 0.15 });
    if (k) gsap.to(k.position, { z: k.userData.z0 + 0.8, duration: 0.15 });
    hovered = k;
  }
  const cart = cartMeshes.includes(o) ? o : null;
  if (cart !== hoverCart && !busy) {
    [hoverCart, cart].forEach((m) => {
      if (!m || m === inserted || m === selected) return;
      gsap.to(m.position, { z: m === cart ? 8 : 0, duration: 0.2, overwrite: true });
    });
    hoverCart = cart;
  }
  const text = !cart ? "" : cart === inserted ? "[ 카트리지 빼기 ]" : cart === selected ? "[ 한 번 더 눌러 꽂기 ]" : "[ 눌러서 고르기 ]";
  cursorEl?.classList.toggle("has-label", !!text);
  if (text && cursorLabel) cursorLabel.textContent = text;
  cursorEl?.classList.toggle("is-link", !!o && !cart);
});
canvas.addEventListener("pointerleave", () => {
  if (drag.m) return;
  if (hovered) gsap.to(hovered.position, { z: hovered.userData.z0, duration: 0.15 });
  hovered = null;
  if (hoverCart && hoverCart !== inserted && hoverCart !== selected && !busy) gsap.to(hoverCart.position, { z: 0, duration: 0.2, overwrite: true });
  hoverCart = null;
  cursorEl?.classList.remove("is-link", "has-label");
});
canvas.addEventListener("click", (e) => {
  const hit = pickHit(e);
  const o = hit ? ownerOf(hit.object) : null;
  if (o && cartMeshes.includes(o)) { if (o === inserted) insertCart(o); return; }
  if (selected) selectCart(null);
  if (!hit) return;
  if (o === dpad) {
    const p = dpad.worldToLocal(hit.point.clone());
    const dir = Math.abs(p.x) >= Math.abs(p.y) ? Math.sign(p.x) || 1 : -Math.sign(p.y) || 1;
    return press(dpad, dir);
  }
  if (keyMeshes.includes(o)) return press(o);
  hop();
});

/* 밖에서 쓰는 조작 (히어로 카드 버튼·목록·숨은 키보드 버튼) */
const api = {
  insert: (id) => insertCart(cartMeshes.find((m) => m.userData.cart.id === (id ?? CARTS[0].id))),
  // 목록 버튼: 화면 속 카트리지를 누른 것과 같음 (한 번 고르기 → 한 번 더 꽂기)
  tap: (id) => {
    const m = cartMeshes.find((x) => x.userData.cart.id === id);
    if (!m || m === inserted) return;
    return selected === m ? insertCart(m) : selectCart(m);
  },
  deselect: () => selected && selectCart(null),
  zoom: (duration = 1.8) => { selected && selectCart(null); return gsap.to(scroll, { p: 1, duration, ease: "power2.inOut" }); },
  power: () => (power ? powerOff() : powerOn()),
  prev: () => press(dpad, -1),
  next: () => press(dpad, 1),
  ok: () => press(btnA),
  theme: () => press(pills[0]),
  onChange: (f) => { listeners.add(f); f(state()); },
  carts: CARTS,
};
window.heroConsole = api;
wrap.querySelectorAll("[data-pc]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const a = btn.dataset.pc;
    if (a.startsWith("disk:")) return api.insert(a.slice(5));
    ({ prev: api.prev, next: api.next, ok: api.ok, knob: api.theme, power: api.power })[a]?.();
  });
});

/* 히어로 카드 · 목록 · 도구 (index.html) */
{
  const stage = wrap.closest(".hero__stage");
  const card = stage?.querySelector(".hero__card");
  const stPower = card?.querySelector('[data-st="power"]');
  const stSlot = card?.querySelector('[data-st="slot"]');
  const btnInsert = stage?.querySelector('[data-hero="insert"]');
  const btnPower = stage?.querySelector('[data-hero="power"]');
  const listBtns = [...(stage?.querySelectorAll(".hero__list [data-cart]") ?? [])];
  const credits = stage?.querySelector("#heroCredits");
  const credBtn = stage?.querySelector('[data-hero="credits"]');
  // 고른(또는 꽂힌) 카트리지가 있으면 카드가 그 카트리지 소개로 바뀜 (레퍼런스와 같은 흐름)
  const kicker = card?.querySelector('[data-st="kicker"]');
  const title = card?.querySelector(".hero__title");
  const sub = card?.querySelector('[data-st="sub"]');
  const desc = card?.querySelector(".hero__desc");
  const keys = card?.querySelector('[data-st="keys"]');
  const hint = stage?.querySelector(".hero__hint");
  const base = { title: title?.textContent, desc: desc?.textContent, hint: hint?.innerHTML };
  api.onChange(({ power: on, cart, pick }) => {
    card?.classList.toggle("is-on", on);
    if (stPower) stPower.textContent = on ? "ON" : "OFF";
    const c = CARTS.find((x) => x.id === cart);
    if (stSlot) stSlot.textContent = c ? `SLOT · ${c.en}` : "SLOT EMPTY";
    const info = CARTS.find((x) => x.id === (pick ?? cart));
    if (kicker) { kicker.hidden = !info; kicker.textContent = info ? `CARTRIDGE ${info.no}` : ""; }
    if (sub) { sub.hidden = !info; sub.textContent = info ? info.tag : ""; }
    if (title) title.textContent = info ? info.name : base.title;
    if (desc) {
      desc.textContent = !info ? base.desc
        : pick ? `${info.sub} 작업이에요. 한 번 더 누르거나 위 슬롯으로 끌어 넣으면 화면에 떠요.`
        : `${info.sub} 작업이 화면에 떴어요.`;
    }
    if (keys) keys.hidden = !(cart && !pick);
    if (hint) {
      hint.textContent = pick ? `${info.no} ${info.name} · 한 번 더 누르거나 위 슬롯으로 끌어 넣어 보세요`
        : cart ? `${info.no} ${info.name} · GO 상세 보기, BACK 카트리지 빼기` : base.hint;
    }
    if (btnInsert) btnInsert.textContent = cart && !pick ? "카트리지 빼기" : "카트리지 꽂기";
    if (btnPower) btnPower.textContent = on ? "전원 끄기" : "전원 켜기";
    listBtns.forEach((b) => {
      b.classList.toggle("is-in", b.dataset.cart === cart);
      b.classList.toggle("is-pick", b.dataset.cart === pick);
    });
  });
  btnInsert?.addEventListener("click", () => {
    if (selected) return insertCart(selected);
    if (inserted) return insertCart(inserted);
    api.insert(CARTS[0].id);
  });
  btnPower?.addEventListener("click", () => api.power());
  listBtns.forEach((b) => b.addEventListener("click", () => api.tap(b.dataset.cart)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") api.deselect(); });
  stage?.querySelector('[data-hero="reset"]')?.addEventListener("click", () => {
    api.deselect();
    if (inserted) insertCart(inserted);
    cartMeshes.forEach((m) => { if (m !== inserted) returnHome(m); });
  });
  const setCred = (open) => { if (!credits) return; credits.hidden = !open; credBtn?.setAttribute("aria-expanded", String(open)); };
  credBtn?.addEventListener("click", () => setCred(credits.hidden));
  stage?.querySelector('[data-hero="credits-close"]')?.addEventListener("click", () => setCred(false));
}
document.dispatchEvent(new CustomEvent("heroconsole:ready"));

/* ---------- 크기 · 구도 ---------- */
function resize() {
  const { width: w, height: h } = wrap.getBoundingClientRect();
  if (!w || !h) return;
  renderer.setPixelRatio(ratio);
  renderer.setSize(w, h, false);
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  for (const r of [rtPage, rtA, rtB]) r.setSize(size.x, size.y);
  const hw = Math.max(1, Math.round(size.x / 2)), hh = Math.max(1, Math.round(size.y / 2));
  for (const r of [rtBright, rtStarA, rtStarB]) r.setSize(hw, hh);
  camera.aspect = w / h;
  fitView(w, h);
}
const _box = new THREE.Box3(), _v = new THREE.Vector3();
function screenBox(w, h, withGhost = false, bodyOnly = false) {
  const rx = root.rotation.x, ry = root.rotation.y;
  root.rotation.set(0, 0, 0);
  root.updateMatrixWorld(true);
  _box.makeEmpty();
  _box.expandByObject(body);
  if (withGhost) _box.expandByObject(ghost); // 고를 때 뜨는 점선 슬롯 (세로 자리 잡을 때만)
  if (!bodyOnly) cartMeshes.forEach((m) => _box.expandByObject(m));
  root.rotation.set(rx, ry, 0);
  root.updateMatrixWorld(true);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < 8; i++) {
    _v.set(i & 1 ? _box.max.x : _box.min.x, i & 2 ? _box.max.y : _box.min.y, i & 4 ? _box.max.z : _box.min.z).project(camera);
    const sx = ((_v.x + 1) / 2) * w, sy = ((1 - _v.y) / 2) * h;
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
  }
  return { x0, x1, y0, y1 };
}
const FIT = { z0: 1, qx: 0, qy: 0, ay: 0, w: 1, h: 1 };
function fitView(w, h) {
  camera.position.copy(CAM0);
  camera.lookAt(LOOK);
  camera.clearViewOffset();
  camera.zoom = 1;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const b = screenBox(w, h);
  const fill = w < 768 ? 0.88 : 0.6; // 2026-12-06: 전체 조금 크게 (0.56 → 0.6), 카트리지는 44x50 → 50x56
  FIT.z0 = Math.min(3, fill / Math.max((b.x1 - b.x0) / w, (b.y1 - b.y0) / h));
  FIT.qx = (b.x0 + b.x1) / 2 - w / 2;
  FIT.qy = (b.y0 + b.y1) / 2 - h / 2;
  // 2026-12-06: 게임기 윗변을 화면 높이 23.5% 자리에 (사용자가 표시한 선)
  const cB = (b.y0 + b.y1) / 2;
  const bb = screenBox(w, h, false, true);
  const bodyAy = h * 0.235 - (h / 2 + (bb.y0 - cB) * FIT.z0);
  FIT.ay = bodyAy; // + = 아래로, - = 위로
  const st = document.querySelector(".hero__statement");
  const stage = wrap.closest(".hero__stage");
  if (w < 768 && st && stage) {
    const boxH = (b.y1 - b.y0) * FIT.z0;
    const sideH = 16, stH = st.offsetHeight, nav = 96;
    const total = sideH + 24 + boxH + 32 + stH;
    const start = Math.max(nav, (h - total) / 2);
    FIT.ay = start + sideH + 24 + boxH / 2 - h / 2;
    stage.classList.add("is-stacked");
    stage.style.setProperty("--side-top", Math.round(start) + "px");
    stage.style.setProperty("--st-top", Math.round(start + sideH + 24 + boxH + 32) + "px");
  } else if (stage) {
    stage.classList.remove("is-stacked");
    stage.style.removeProperty("--side-top");
    stage.style.removeProperty("--st-top");
  }
  FIT.w = w; FIT.h = h;
  applyView(0);
}

/* ---------- 스크롤: 한 바퀴 돌며 화면으로 다가가 꽉 채움 → 파란 소개 섹션 ---------- */
const _sc = new THREE.Vector3(), _cam = new THREE.Vector3(), _look = new THREE.Vector3(), _corner = new THREE.Vector3();
const scroll = { p: 0, s: 0 };
// 시안: 스크롤 없음. 메뉴 버튼이 heroConsole.zoom()을 부르면 한 바퀴 돌며 화면으로 다가감
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let zoomE = 0;
function applyView(e) {
  const { w, h } = FIT;
  screen.getWorldPosition(_sc);
  _cam.set(_sc.x, _sc.y, _sc.z + 320);
  camera.position.lerpVectors(CAM0, _cam, e);
  _look.lerpVectors(LOOK, _sc, e);
  camera.lookAt(_look);
  camera.clearViewOffset();
  camera.zoom = 1;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < 4; i++) {
    _corner.set((i & 1 ? 0.5 : -0.5) * SCR.w, (i & 2 ? 0.5 : -0.5) * SCR.h, 0);
    screen.localToWorld(_corner).project(camera);
    const sx = ((_corner.x + 1) / 2) * w, sy = ((1 - _corner.y) / 2) * h;
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
  }
  const zCover = 1.06 / Math.min((x1 - x0) / w, (y1 - y0) / h);
  const z = FIT.z0 * Math.pow(Math.max(zCover, FIT.z0) / FIT.z0, e);
  const qx = FIT.qx + ((x0 + x1) / 2 - w / 2 - FIT.qx) * e;
  const qy = FIT.qy + ((y0 + y1) / 2 - h / 2 - FIT.qy) * e;
  const ay = FIT.ay * (1 - e);
  camera.zoom = z;
  camera.updateProjectionMatrix();
  camera.setViewOffset(w, h, qx * z, qy * z - ay, w, h);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(wrap);

/* ---------- 그림자 정보 (게임기 1 + 카트리지 3) ---------- */
const _inv = new THREE.Matrix4();
function updateShadows() {
  let n = 0;
  const put = (obj, hx, hy, r, dark) => {
    if (n >= MAX_SH || !obj.parent) return;
    shadowU.uInv.value[n].copy(_inv.copy(obj.matrixWorld).invert());
    shadowU.uBox.value[n].set(hx, hy, r, dark);
    n++;
  };
  put(body, HW, HH, (R + RB) / 2, 0.14);
  cartMeshes.forEach((m) => { if (m !== inserted && m.visible) put(m, CART.w / 2, CART.h / 2, 1.2, 0.12); });
  shadowU.uCount.value = n;
}

/* ---------- 한 장 그리기 ---------- */
const _gz = new THREE.Vector3();
function draw() {
  // ① 불투명: 벽 + 속 부품 + 버튼 + 카트리지 + 화면
  renderer.setRenderTarget(rtPage);
  renderer.clear();
  camera.layers.set(L_OPAQUE);
  camera.layers.enable(L_BACKDROP);
  renderer.render(scene, camera);
  // ②③ 유리: 카메라에서 먼 묶음부터, 앞 단계 그림을 굴절
  const order = glassGroups
    .map((gg) => { _gz.set(0, 0, gg.z).applyMatrix4(bounce.matrixWorld).applyMatrix4(camera.matrixWorldInverse); return { gg, d: _gz.z }; })
    .sort((a, b) => a.d - b.d);
  let from = rtPage;
  order.forEach(({ gg }, i) => {
    const into = i % 2 ? rtB : rtA;
    renderer.setRenderTarget(into);
    renderer.clear();
    copy.material.uniforms.uTex.value = from.texture;
    renderer.render(copy.scene, screenCam);
    // 불투명 물체 깊이만 먼저 (버튼처럼 유리 앞에 있는 건 유리를 가림)
    camera.layers.set(L_OPAQUE);
    scene.overrideMaterial = depthOnly;
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    camera.layers.set(gg.layer);
    gg.rods.material.uniforms.uBehind.value = from.texture;
    renderer.render(scene, camera);
    from = into;
  });
  camera.layers.set(L_OPAQUE);
  // ④ 별빛 + 최종
  picked.uTex.value = from.texture;
  picked.uTexInside.value = from.texture;
  bright.material.uniforms.uTexel.value.set(1 / rtBright.width, 1 / rtBright.height);
  renderer.setRenderTarget(rtBright); renderer.render(bright.scene, screenCam);
  streak.material.uniforms.uTex.value = rtBright.texture;
  streak.material.uniforms.uStep.value.set(1.5 / rtBright.width, 0);
  renderer.setRenderTarget(rtStarA); renderer.render(streak.scene, screenCam);
  streak.material.uniforms.uStep.value.set(0, 1.5 / rtBright.height);
  renderer.setRenderTarget(rtStarB); renderer.render(streak.scene, screenCam);
  renderer.setRenderTarget(null);
  renderer.render(final.scene, screenCam);
}

/* ---------- 매 프레임 ---------- */
const clock = new THREE.Clock();
let blinkT = 0, screenBlue = false, savedTheme = 0, savedPage = 0, savedMode = "off";
const gaps = [];
let probing = true, lastT = 0;
function frame() {
  const t = clock.getElapsedTime();
  // 느린 기기면 해상도를 조금 낮춤 (CD Case와 같은 방식)
  const gap = t - lastT; lastT = t;
  if (probing && gap > 0 && gap < 0.1) {
    gaps.push(gap);
    if (gaps.length >= 120) {
      gaps.sort((a, b) => a - b);
      const typical = gaps[gaps.length >> 1];
      gaps.length = 0;
      if (typical < 1 / 40 || ratio <= 1) probing = false;
      else { ratio = Math.max(1, Math.min(ratio - 0.25, Math.round(ratio * Math.sqrt(1 / 45 / typical) * 4) / 4)); resize(); }
    }
  }
  scroll.s += (scroll.p - scroll.s) * 0.14;
  const spin = inOut(clamp01(scroll.s / 0.78));
  zoomE = inOut(clamp01((scroll.s - 0.3) / 0.6));
  const free = 1 - spin;
  const k = reduce ? 1 : 0.1;
  const ty = (reduce || drag.m ? 0 : tilt.x * 0.22 * free) * (1 - spin) + Math.PI * 2 * spin;
  const tx = reduce || drag.m ? 0 : tilt.y * 0.1 * free;
  root.rotation.y += (ty - root.rotation.y) * k;
  root.rotation.x += (tx - root.rotation.x) * k;
  // 게임기는 숨 쉬듯 아주 살짝 흔들림
  if (!reduce) {
    consoleG.position.y = 1.2 * Math.sin(t * 1.1) * free;
    consoleG.rotation.y = 0.24 + 0.03 * Math.sin(t * 0.9) * free;
  }
  const fade = clamp01((zoomE - 0.05) / 0.3);
  cartMeshes.forEach((m) => { if (m !== inserted && m !== drag.m) m.visible = fade < 0.98; });
  root.updateMatrixWorld(true);
  applyView(zoomE);
  updateShadows();

  // 다가가는 동안 화면을 다음 섹션과 같은 파란 화면으로
  if (zoomE > 0.25 && !screenBlue) {
    screenBlue = true; savedTheme = theme; savedPage = page; savedMode = mode;
    theme = 1; page = 1; mode = "page"; drawScreen();
  } else if (zoomE < 0.2 && screenBlue) {
    screenBlue = false; theme = savedTheme; page = savedPage; mode = savedMode === "blank" ? "page" : savedMode; drawScreen();
  }
  if (screenBlue) {
    const want = zoomE > 0.6 ? "blank" : "page";
    if (mode !== want) { mode = want; drawScreen(); }
  }
  if (t - blinkT > 0.5) {
    blinkT = t;
    blink = !blink;
    if (power) led.material.color.set(inserted || blink ? C.lime : "#7d9a1d");
    if (["page", "go", "load", "cart"].includes(mode)) drawScreen();
  }
  draw();
}
new IntersectionObserver(([en]) => { renderer.setAnimationLoop(en.isIntersecting ? frame : null); }).observe(wrap);

drawScreen();
resize();
document.fonts.ready.then(resize);
wrap.classList.add("is-ready");
