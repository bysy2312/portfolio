/* =========================================================
   서브 페이지 동작 (소개 · 작업 · 카탈로그 · 연락하기)
   ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* 손그림 떨림 */
const noise = $("#wobble-noise");
if (noise && !reduceMotion) {
  let seed = 1;
  setInterval(() => { seed = (seed % 6) + 1; noise.setAttribute("seed", seed); }, 150);
}

/* 들어올 때 로고 벌어졌다 모이기 */
const logo = $(".logo");
if (logo && !reduceMotion) {
  logo.classList.add("is-spread");
  setTimeout(() => logo.classList.remove("is-spread"), 900);
}

/* "you" 이름표 */
const you = $(".you");
const canvas = $(".canvas");
if (you && canvas && matchMedia("(pointer: fine)").matches) {
  canvas.addEventListener("pointermove", (e) => {
    you.style.opacity = 1;
    you.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  canvas.addEventListener("pointerleave", () => { you.style.opacity = 0; });
}

/* 속성 패널 */
const props = $(".props");
const field = (k) => props && $(`[data-prop="${k}"]`, props);
const initial = {};
["name", "desc", "type", "role", "year", "fill"].forEach((k) => { if (field(k)) initial[k] = field(k).textContent; });
function showProps(d) {
  if (!props) return;
  props.classList.add("is-swap");
  clearTimeout(showProps.t);
  showProps.t = setTimeout(() => {
    ["name", "desc", "type", "role", "year", "fill"].forEach((k) => { if (field(k) && d[k] != null) field(k).textContent = d[k]; });
    if (d.fill) field("chip").style.background = d.fill;
    props.classList.remove("is-swap");
  }, 110);
}
// data-name 이 있는 요소에 올리면 속성 패널이 바뀜
$$("[data-name]").forEach((el) => {
  const on = () => showProps(el.dataset);
  el.addEventListener("mouseenter", on);
  el.addEventListener("focus", on);
});

/* ---------- 작업 : 분류 탭 + 레이어에 올리면 해당 행 강조 ---------- */
const wl = $(".wl-list");
if (wl) {
  $$(".wl-tab").forEach((t) => t.addEventListener("click", () => {
    $$(".wl-tab").forEach((x) => x.classList.toggle("is-on", x === t));
    $$(".wl-row", wl).forEach((r) => { r.hidden = !(t.dataset.cat === "all" || r.dataset.cat === t.dataset.cat); });
  }));
  $$(".layer-list a[data-key]").forEach((a) => {
    const row = $(`.wl-row[data-key="${a.dataset.key}"]`, wl);
    if (!row) return;
    a.addEventListener("mouseenter", () => { wl.classList.add("is-pointing"); row.classList.add("is-hot"); });
    a.addEventListener("mouseleave", () => { wl.classList.remove("is-pointing"); row.classList.remove("is-hot"); });
  });
}

/* 레이어 검색 */
const search = $(".search input");
if (search) {
  const empty = $(".layer-empty");
  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    $$(".layer-list li").forEach((li) => {
      if (li.classList.contains("layer-group")) return;
      const a = li.firstElementChild;
      const hit = !q || li.textContent.toLowerCase().includes(q) || (a?.dataset.type || "").toLowerCase().includes(q);
      li.hidden = !hit;
      if (hit) shown++;
    });
    empty.hidden = shown > 0;
  });
}

/* ---------- 카탈로그 ---------- */
const list = $(".cat-list");
if (list) {
  const split = (s) => s.trim().split(/\s+/);
  const nice = (f) => f.replace(/^\d+_/, "").replace(/_/g, " ");
  const DETAIL = "https://bysy2312.github.io/portfolio/sian_1206/";
  const PROJECTS = [
    { id: "yeolnayo", name: "열나요", cat: "uxui", c: "#FF5F5F", desc: "아이 발열 관리 앱 리디자인", href: "work-yeolnayo.html", files: split(`
      01_cover 02_process 03_key_insight 04_desk_research 05_as_is 06_user_research 07_persona_journey
      08_evidence_wall 09_research_insight 10_pain_points 11_ideation 12_user_flow 13_design_direction
      14_ai_collaboration 15_design_system_cover 16_color_typography 17_components 18_inclusive_design
      19_wireframe_button 20_wireframe_chart 21_onboarding 22_temperature 23_medication 24_timeline_report
      25_emergency_care 26_ut_timeline 27_closing 28_retrospective`) },
    { id: "piccha", name: "Piccha", cat: "uxui", c: "#FF8FC9", desc: "가챠 탐색 · 교환 앱", href: "work-piccha.html", files: split(`
      01_overview 02_background 03_journey 04_survey 05_survey_analysis 06_user_voice 07_user_segmentation
      08_three_cs 09_journey_integration 10_vision 11_information_architecture 12_design_system 13_components
      14_app_intro 15_splash_onboarding 16_home 17_home_report 18_store_detail 19_trade_exchange 20_trade_used
      21_trade_used_detail 22_kuji_gacha_purchase 23_kuji_gacha_detail`) },
    { id: "bebedepino", name: "베베드피노", cat: "uxui", c: "#638CF5", desc: "아동복 브랜드 웹 리뉴얼", href: "work-bebedepino.html", files: split(`
      01_overview 02_industry_trends 03_competitor_analysis 04_desk_research 05_swot 06_core_strengths
      07_project_goal 08_design_system 09_typography_color 10_main 11_main_ai_recommend
      12_main_lookbook_instagram 13_brand_story 14_plp 15_pdp 16_pdp_recommend_review 17_lookbook 18_user_feedback`) },
    { id: "soyjoy", name: "SOYJOY", cat: "banner", c: "#6CBB5C", desc: "GFA 배너", files: split(`
      flex_1200x1200 flex_1200x628 flex_1250x560 summer_1200x1200 summer_1200x628 summer_1250x560
      newbie_1200x1200 newbie_1200x628 feed_when_soyjoy feed_healthy_snack feed_revolution feed_tasty_bean`) },
    { id: "mmsi", name: "mmsi", cat: "banner", c: "#161616", desc: "Meta 광고 배너", files: split(`
      couple_model_1080x1080 couple_model_1080x1920 couple_product_1080x1080 couple_product_1080x1920
      feather_1080x1080 feather_1080x1920 review_1080x1080 review_1080x1920`) },
  ];
  const LIST = PROJECTS.filter((p) => p.cat === "uxui");
  const src = (p, f) => `images/slides/${p.id}/${f}.webp`; // 피그마 최종 장표와 같은 이미지

  list.innerHTML = LIST.map((p, i) => `
    <button type="button" class="cat-row" role="listitem" data-i="${i}" data-proj="${p.id}" style="--c:${p.c}">
      <img class="cat-row__thumb" src="${src(p, p.files[0])}" alt="" loading="lazy" />
      <span class="cat-row__no">${String(i + 1).padStart(2, "0")}</span>
      <span class="cat-row__proj">${p.name}</span>
      <span class="cat-row__page">${p.desc}</span>
    </button>`).join("");

  const rows = $$(".cat-row", list);
  const media = $(".cat-preview__media");
  const label = $(".cat-preview__label");
  const capB = $(".cat-preview__cap b");
  const capS = $(".cat-preview__cap span");

  function preview(i) {
    const p = LIST[i];
    rows.forEach((r) => r.classList.toggle("is-active", +r.dataset.i === i));
    media.innerHTML = `<img src="${src(p, p.files[0])}" alt="${p.name} 표지" />`;
    label.textContent = `Frame — ${p.name}`;
    capB.textContent = p.name;
    capS.textContent = "눌러서 넘겨 보기 →";
    showProps({ name: p.name, desc: p.desc, type: "UX/UI", role: "Personal work", year: "2026", fill: p.c });
  }
  rows.forEach((r) => {
    r.addEventListener("mouseenter", () => preview(+r.dataset.i));
    r.addEventListener("focus", () => preview(+r.dataset.i));
    r.addEventListener("click", () => openBox(+r.dataset.i, 0));
  });
  $(".cat-preview").addEventListener("click", () => { const r = $(".cat-row.is-active"); if (r) openBox(+r.dataset.i, 0); });
  $(".cat-preview").style.cursor = "pointer";

  // 레이어 = 프로젝트 고르기
  $$(".layer-list a[data-filter]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    $$(".layer-list a[data-filter]").forEach((x) => x.classList.toggle("is-on", x === a));
    rows.forEach((r) => { r.hidden = !(a.dataset.filter === "all" || r.dataset.proj === a.dataset.filter); });
    const first = rows.find((r) => !r.hidden);
    if (first) preview(+first.dataset.i);
  }));

  // 크게 보기 : 작업 안에서 한 장씩 넘기기
  const box = $(".lightbox");
  let cur = { i: 0, k: 0 };
  function draw() {
    const p = LIST[cur.i], f = p.files[cur.k];
    $(".lightbox__media", box).innerHTML = `<img src="${src(p, f)}" alt="${p.name} ${nice(f)}" />`;
    $(".lightbox__cap", box).innerHTML = `${p.name} · ${String(cur.k + 1).padStart(2, "0")} ${nice(f)} — <a href="${p.href}" style="text-decoration:underline">상세 보기 →</a>`;
  }
  function openBox(i, k) { cur = { i, k }; draw(); box.showModal(); }
  const step = (d) => { const n = LIST[cur.i].files.length; cur.k = (cur.k + d + n) % n; draw(); };
  $(".lightbox__nav--prev", box).addEventListener("click", () => step(-1));
  $(".lightbox__nav--next", box).addEventListener("click", () => step(1));
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
  $(".lightbox__close", box).addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });

  preview(0);
}

/* 작업 : 고정 프레임 안 목록 스크롤 → 맨 위로 버튼 */
const wlBody = $(".wl-body"), wlTop = $(".wl-top");
if (wlBody && wlTop) {
  const sync = () => wlTop.classList.toggle("is-on", wlBody.scrollTop > 120);
  wlBody.addEventListener("scroll", sync, { passive: true }); sync();
  wlTop.addEventListener("click", () => wlBody.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
}
/* 작업 : 프레임 크기 표시 (Figma W × H) */
const wlFrame = $(".page--works .wl"), wlSize = $(".wl-size");
if (wlFrame && wlSize && "ResizeObserver" in window) {
  new ResizeObserver(([e]) => { const b = e.borderBoxSize?.[0]; const w = Math.round(b ? b.inlineSize : wlFrame.offsetWidth), h = Math.round(b ? b.blockSize : wlFrame.offsetHeight); wlSize.textContent = `${w} × ${h}`; }).observe(wlFrame);
}
