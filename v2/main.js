/* =========================================================
   Look, See, Yes. — 피그마 캔버스 시안 동작
   1) 손그림 떨림   2) 준비 → 땅! → 커서가 아트보드를 그림
   3) 협업 커서 돌아다니기 + "you" 이름표   4) 선택 · 속성 패널
   5) 레이어 hover 미리보기 · 검색   6) 캐릭터 스티커
   ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const canvas = $(".canvas");
const boards = $$(".board");

/* ---------- 1. 손그림 떨림 ---------- */
const noise = $("#wobble-noise");
if (noise && !reduceMotion) {
  let seed = 1;
  setInterval(() => { seed = (seed % 6) + 1; noise.setAttribute("seed", seed); }, 150);
}

/* 아트보드 단어 : 글자 길이에 맞게 viewBox 맞추기 */
// round 13 : 세 단어를 같은 크기로 (가장 긴 단어 기준 + 여백) — 짧은 'Yes.' 만 커 보이던 것 정리
const fitWords = () => {
  const svgs = $$(".board__word");
  const boxes = svgs.map((svg) => svg.querySelector("text").getBBox());
  const maxW = Math.max(...boxes.map((b) => b.width));
  if (!maxW) return;
  const W = maxW * 1.35;
  svgs.forEach((svg, i) => {
    const b = boxes[i];
    svg.setAttribute("viewBox", `${b.x - 4} ${b.y - 4} ${W} ${b.height + 8}`);
  });
};
document.fonts.ready.then(fitWords);

/* 아트보드 선택 핸들 4개 */
boards.forEach((b) => {
  ["tl", "tr", "bl", "br"].forEach((p) => {
    const h = document.createElement("span");
    h.className = `handle handle--${p}`;
    b.appendChild(h);
  });
});

/* ---------- 4. 선택 · 속성 패널 ---------- */
const props = $(".props");
const field = (k) => $(`[data-prop="${k}"]`, props);
let selected = boards[0];

function showProps(d) {
  if (!props) return;
  props.classList.add("is-swap");
  clearTimeout(showProps.t);
  showProps.t = setTimeout(() => {
    ["name", "desc", "type", "role", "year", "fill"].forEach((k) => { if (field(k)) field(k).textContent = d[k] || "—"; });
    field("chip").style.background = d.fill || "transparent";
    props.classList.remove("is-swap");
  }, 120);
}
function select(b) {
  boards.forEach((x) => x.classList.toggle("is-selected", x === b));
  selected = b;
  if (props && b.dataset.fill) props.style.setProperty("--panel", b.dataset.fill); // 호버한 프레임 색으로 패널 배경 변경
  showProps(b.dataset);
}
boards.forEach((b) => b.addEventListener("mouseenter", () => select(b)));

/* ---------- 6. 캐릭터 스티커 ---------- */
// round 21 : 직접 그린 디자인 도구 친구들 (images/critters, 손그림)
const STICKERS = [
  ["cursor", "커서", "29.5%", "61%", "1.4s"],
  ["pen", "펜툴", "33.3%", "10%", "1.6s"],
  ["frame", "프레임", "37.4%", "89%", "1.8s"],
  ["palette", "팔레트", "93%", "88%", "1.9s"],
  ["bucket", "페인트통", "66%", "60.5%", "2.0s"],
  ["ruler", "자", "3.3%", "63%", "2.1s"],
  ["layers", "레이어", "6.2%", "91.5%", "2.4s"],
  ["zoom", "돋보기", "95%", "30%", "2.5s"],
];
const LINES = ["왜?", "답은 화면으로!", "읽고!", "고치고!", "저장!", "이유 있음!", "쓰기 좋게!", "왜 이렇게?"];
const stickerLayer = $(".stickers");
STICKERS.forEach(([key, label, x, y, d]) => {
  const el = document.createElement("div");
  el.className = "critter critter--" + key;
  el.style.cssText = `--x:${x};--y:${y};--d:${d};--wd:${(0.9 + Math.random() * 0.6).toFixed(2)}s;--wl:-${(Math.random() * 2).toFixed(2)}s;--walk:${(2.4 + Math.random() * 1.6).toFixed(1)}s`;
  el.innerHTML = `<img class="body" src="images/critters/${key}.webp" alt="" draggable="false" />`;
  el.setAttribute("aria-label", label);
  el.addEventListener("click", () => {
    el.classList.remove("is-hop"); void el.offsetWidth; el.classList.add("is-hop");
    $(".bubble", el)?.remove();
    const b = document.createElement("span");
    b.className = "bubble";
    b.textContent = LINES[Math.floor(Math.random() * LINES.length)];
    el.appendChild(b);
    setTimeout(() => b.remove(), 1300);
  });
  stickerLayer.appendChild(el);
});

/* ---------- 3. 협업 커서 ---------- */
const CURSOR_SVG = (c) =>
  `<svg viewBox="0 0 22 26"><path d="M2 2 L2 21 L7 16.5 L10.5 24 L14 22.5 L10.5 15 L18 15 Z" fill="${c}" stroke="#161616" stroke-width="2" stroke-linejoin="round"/></svg>`;
const TEAM = [
  { name: "user", c: "#6CBB5C" },
  { name: "dev", c: "#FF5F5F" },
  { name: "soyeon", c: "#638CF5" },
];
const cursorLayer = $(".cursors");
const cursors = TEAM.map((t) => {
  const el = document.createElement("div");
  el.className = "cursor";
  el.style.setProperty("--c", t.c);
  if (t.name === "user") el.style.setProperty("--t", "#161616");
  el.innerHTML = `${CURSOR_SVG(t.c)}<span class="cursor__tag">${t.name}</span>`;
  cursorLayer.appendChild(el);
  return el;
});
const moveCursor = (el, x, y, dur) => {
  if (dur != null) el.style.transitionDuration = `${dur}s`;
  el.style.transform = `translate(${x}px, ${y}px)`;
};
// 캔버스 기준 좌표
const rel = (node, fx = 0, fy = 0) => {
  const c = canvas.getBoundingClientRect();
  const r = node.getBoundingClientRect();
  return [r.left - c.left + r.width * fx, r.top - c.top + r.height * fy];
};

function roam() {
  const pois = [...boards, ...$$(".sticky"), $(".pin"), ...$$(".critter")].filter(Boolean);
  cursors.forEach((el, i) => {
    const tick = () => {
      if (!canvas.classList.contains("is-peeking")) {
        const p = pois[Math.floor(Math.random() * pois.length)];
        const [x, y] = rel(p, rand(0.15, 0.85), rand(0.15, 0.85));
        moveCursor(el, x, y, rand(0.9, 1.5));
      }
      setTimeout(tick, rand(2200, 4200));
    };
    setTimeout(tick, i * 700);
  });
}

// "you" 이름표가 실제 마우스를 따라감
const you = $(".you");
canvas.addEventListener("pointermove", (e) => {
  const c = canvas.getBoundingClientRect();
  you.style.transform = `translate(${e.clientX - c.left}px, ${e.clientY - c.top}px)`;
});

/* ---------- 2. 준비 → 땅! → 그리기 ---------- */
const countdown = $(".countdown");
// 글자를 한 자씩 span 으로 나눠서 따로 움찔거리게
const say = (txt, go = false) => {
  if (window.T) txt = window.T(txt);
  countdown.innerHTML = `<p class="${go ? "is-go" : ""}">${[...txt].map((ch, i) => ch === " " ? " " : `<span style="--i:${i}">${ch}</span>`).join("")}</p>`;
};

const isMobile = () => window.innerWidth <= 820;

async function introMobile() {
  // 모바일 : 킥 문장 → 아트보드가 차례로 그려짐 (커서 없음)
  await wait(200);
  // round 15 : 킥 문장 (Look → Yes 로 이어지게)
  say("한눈에 보고,");
  await wait(1100);
  say("바로 끄덕이게!", true);
  await wait(1000);
  countdown.innerHTML = "";
  for (const b of boards) { b.classList.add("is-drawn"); await wait(180); }
  canvas.classList.add("is-go");
}

async function intro() {
  const c = canvas.getBoundingClientRect();
  // 출발 위치 : 캔버스 아래 가운데에 셋이 나란히
  cursors.forEach((el, i) => moveCursor(el, c.width / 2 - 60 + i * 50, c.height - 70, 0));
  await wait(300);
  // round 15 : 킥 문장 (Look → Yes 로 이어지게)
  say("한눈에 보고,");
  await wait(1100);
  say("바로 끄덕이게!", true);
  await wait(1000);
  countdown.innerHTML = "";
  // 각 커서가 자기 아트보드로 달려가서 드래그로 그림
  for (let i = 0; i < boards.length; i++) {
    const b = boards[i];
    const [x0, y0] = rel(b, 0, 0);
    moveCursor(cursors[i], x0, y0, 0.45);
    await wait(420);
    b.classList.add("is-drawn");
    const [x1, y1] = rel(b, 1, 1);
    moveCursor(cursors[i], x1, y1, 0.55);
    await wait(260);
  }
  canvas.classList.add("is-go");
  const logo = $(".logo");
  logo.classList.add("is-spread");
  setTimeout(() => logo.classList.remove("is-spread"), 1500);
  await wait(500);
  select(boards[0]);
  roam();
}

if (!reduceMotion && isMobile()) {
  introMobile();
} else if (reduceMotion) {
  boards.forEach((b) => b.classList.add("is-drawn"));
  canvas.classList.add("is-go");
  select(boards[0]);
} else {
  intro();
}

/* ---------- 5. 레이어 hover 미리보기 · 검색 ---------- */
const peek = $(".peek");
const peekMedia = $(".peek__media");
$$(".layer-list a").forEach((a) => {
  const show = () => {
    const d = a.dataset;
    $(".peek__label", peek).textContent = `Frame — ${d.name}`;
    peekMedia.style.setProperty("--fill", d.fill);
    peekMedia.innerHTML = d.thumb ? `<img src="${d.thumb}" alt="${d.name} 작업 미리보기">` : "";
    $(".peek__cap", peek).innerHTML = `<b>${d.name}</b><span>${d.desc}</span>`;
    peek.classList.add("is-on");
    canvas.classList.add("is-peeking");
    showProps(d);
  };
  const hide = () => {
    peek.classList.remove("is-on");
    canvas.classList.remove("is-peeking");
    showProps(selected.dataset);
  };
  a.addEventListener("mouseenter", show);
  a.addEventListener("focus", show);
  a.addEventListener("mouseleave", hide);
  a.addEventListener("blur", hide);
});

const search = $(".search input");
const empty = $(".layer-empty");
search?.addEventListener("input", () => {
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  $$(".layer-list li").forEach((li) => {
    if (li.classList.contains("layer-group")) return;
    const hit = !q || li.textContent.toLowerCase().includes(q) || (li.firstElementChild?.dataset.type || "").toLowerCase().includes(q);
    li.hidden = !hit;
    if (hit) shown++;
  });
  empty.hidden = shown > 0;
});

/* ---------- 7. 끌어서 옮기기 : Frame · 캐릭터 (round 8) ---------- */
let zTop = 20;
function draggable(el) {
  let id = null, sx = 0, sy = 0, ox = 0, oy = 0, lim = null, moved = false, eatClick = false;
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    id = e.pointerId; moved = false;
    sx = e.clientX; sy = e.clientY;
    ox = parseFloat(el.style.getPropertyValue("--dx")) || 0;
    oy = parseFloat(el.style.getPropertyValue("--dy")) || 0;
    const c = canvas.getBoundingClientRect(), r = el.getBoundingClientRect();
    lim = { l: c.left - r.left, r: c.right - r.right, t: c.top - r.top, b: c.bottom - r.bottom }; // 캔버스 밖으로 안 나가게
    el.setPointerCapture(id);
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved) {
      if (Math.hypot(dx, dy) < 4) return;
      moved = true; el.classList.add("is-dragging"); el.style.zIndex = ++zTop;
    }
    dx = Math.min(Math.max(dx, lim.l), lim.r);
    dy = Math.min(Math.max(dy, lim.t), lim.b);
    el.style.setProperty("--dx", `${ox + dx}px`);
    el.style.setProperty("--dy", `${oy + dy}px`);
  });
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null; el.classList.remove("is-dragging");
    if (moved) { eatClick = true; setTimeout(() => { eatClick = false; }, 50); }
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  // 끌고 난 뒤엔 클릭(캐릭터 말풍선)이 안 나가게
  el.addEventListener("click", (e) => { if (eatClick) { e.stopImmediatePropagation(); eatClick = false; } }, true);
}
if (!window.matchMedia("(max-width: 820px)").matches) [...boards, ...$$(".critter")].forEach(draggable);
