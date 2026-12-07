/* [시안 2026-12-06] Catalog (레퍼런스 dmcg.co/archive 연출)
   가지 보기: Catalog → UX/UI → 열나요 · Piccha · 베베드피노. 고른 작업에서 곡선이 페이지 카드마다 뻗음
     - 카드 = 피그마 포트폴리오 섹션(열나요 · 베베드피노 · piccha)의 각 페이지 (images/catalog/…)
     - 카드는 겹치지 않게 흩뿌림(같은 씨앗이라 늘 같은 자리), 마우스를 따라 아주 살짝 떠다님
     - 카드에 마우스를 올리면 커지고 이름이 뜨고 그 선만 진해짐, 누르면 작업 상세 페이지로
   바둑판 보기: 아래 가운데 버튼으로 전환, 작업마다 대표 페이지 한 장씩
   주소에 ?family=…&view=… 를 남겨서 새로고침해도 같은 상태 */
(() => {
  const DIR = "images/catalog/";
  const pages = (s) => s.trim().split(/\s+/);
  const FAMILIES = [
    { id: "yeolnayo", name: "열나요", en: "Yeolnayo", href: "sian_1206/work-yeolnayo-v2.html", desc: "아이 발열 관리 앱 리디자인", pages: pages(`
      01_cover 02_process 03_key_insight 04_desk_research 05_as_is 06_user_research 07_persona_journey
      08_evidence_wall 09_research_insight 10_pain_points 11_ideation 12_user_flow 13_design_direction
      14_ai_collaboration 15_design_system_cover 16_color_typography 17_components 18_inclusive_design
      19_wireframe_button 20_wireframe_chart 21_onboarding 22_temperature 23_medication 24_timeline_report
      25_emergency_care 26_ut_timeline 27_closing 28_retrospective`) },
    { id: "piccha", name: "Piccha", en: "Piccha", href: "sian_1206/work-piccha.html", desc: "가챠 탐색 · 교환 앱", pages: pages(`
      01_overview 02_background 03_journey 04_survey 05_survey_analysis 06_user_voice 07_user_segmentation
      08_three_cs 09_journey_integration 10_vision 11_information_architecture 12_design_system 13_components
      14_app_intro 15_splash_onboarding 16_home 17_home_report 18_store_detail 19_trade_exchange 20_trade_used
      21_trade_used_detail 22_kuji_gacha_purchase 23_kuji_gacha_detail`) },
    { id: "bebedepino", name: "베베드피노", en: "Bebedepino", href: "sian_1206/work-bebedepino.html", desc: "아동복 브랜드 웹 리뉴얼", pages: pages(`
      01_overview 02_industry_trends 03_competitor_analysis 04_desk_research 05_swot 06_core_strengths
      07_project_goal 08_design_system 09_typography_color 10_main 11_main_ai_recommend
      12_main_lookbook_instagram 13_brand_story 14_plp 15_pdp 16_pdp_recommend_review 17_lookbook 18_user_feedback`) },
  ];
  const src = (f, p) => `${DIR}${f.id}/${p}.webp`;
  // "07_persona_journey" → "07 Persona Journey"
  const label = (p) => p.replace(/_/g, " ").replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\bUt\b/, "UT").replace(/\bAi\b/, "AI").replace(/\bPlp\b/, "PLP").replace(/\bPdp\b/g, "PDP")
    .replace(/\bSwot\b/, "SWOT").replace(/\bAs Is\b/, "As-is").replace(/\bThree Cs\b/, "3C");
  const TOTAL = FAMILIES.reduce((n, f) => n + f.pages.length, 0);

  const root = document.getElementById("cat");
  const tree = root.querySelector(".cat__tree");
  const svg = root.querySelector(".cat__lines");
  const nodesEl = root.querySelector(".cat__nodes");
  const cardsEl = root.querySelector(".cat__cards");
  const grid = root.querySelector(".cat__grid");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  const params = new URLSearchParams(location.search);
  let fam = FAMILIES.find((f) => f.id === params.get("family")) ?? FAMILIES[0];
  // 모바일(900px 이하)은 주소에 보기가 없으면 바둑판으로 시작 (가지 보기는 넓은 화면용)
  let view = params.get("view") === "grid" || (!params.get("view") && !params.get("family") && matchMedia("(max-width: 900px)").matches) ? "grid" : "tree";

  /* ---------- 마디(알약): Catalog → UX/UI → 작업 3개 ---------- */
  const pill = (text, count, cls, col) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `cat__node ${cls}`;
    b.style.gridColumn = col;
    b.innerHTML = `${text} <i>${count}</i>`;
    nodesEl.appendChild(b);
    return b;
  };
  const rootNode = pill("Catalog", TOTAL, "cat__node--root", 1);
  const catNode = pill("UX/UI", TOTAL, "cat__node--cat", 2);
  [rootNode, catNode].forEach((n) => { n.tabIndex = -1; });
  const famNodes = FAMILIES.map((f) => {
    const b = pill(f.name, f.pages.length, "cat__node--fam", 3);
    b.addEventListener("click", () => selectFam(f));
    return b;
  });

  /* ---------- 카드 자리: 씨앗 고정 난수로 겹치지 않게 흩뿌림 ---------- */
  function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
  function layout(f, W, H) {
    const r = rng(11 + f.id.length * 131);
    const nr = nodesEl.getBoundingClientRect(), tr = tree.getBoundingClientRect();
    const area = { x0: nr.right - tr.left + 56, x1: W - 40, y0: 96, y1: H - 96 };
    const aw = area.x1 - area.x0, ah = area.y1 - area.y0;
    // 카드 크기는 장수에 맞춰: 넓이의 약 40%를 카드가 차지하도록
    const base = Math.max(96, Math.min(190, Math.sqrt((aw * ah * 0.4) / f.pages.length * (16 / 9))));
    const placed = [];
    return f.pages.map(() => {
      const w = Math.round(base * (0.82 + r() * 0.36)), h = Math.round(w * 9 / 16);
      let best = null;
      for (let t = 0; t < 600; t++) {
        const x = area.x0 + r() * (aw - w), y = area.y0 + r() * (ah - h);
        if (!placed.some((p) => x < p.x + p.w + 14 && x + w + 14 > p.x && y < p.y + p.h + 12 && y + h + 12 > p.y)) { best = { x, y, w, h }; break; }
      }
      best ??= { x: area.x0 + r() * (aw - w), y: area.y0 + r() * (ah - h), w, h }; // 자리가 없으면 조금 겹쳐도
      best.depth = 0.3 + r() * 0.7;
      placed.push(best);
      return best;
    });
  }

  /* ---------- 가지 보기 그리기 ---------- */
  let cards = [], lines = [], spots = [];
  const tRect = () => tree.getBoundingClientRect();
  const right = (n) => { const t = tRect(), r = n.getBoundingClientRect(); return { x: r.right - t.left, y: r.top + r.height / 2 - t.top }; };
  const left = (n) => { const t = tRect(), r = n.getBoundingClientRect(); return { x: r.left - t.left, y: r.top + r.height / 2 - t.top }; };
  const curve = (a, b) => {
    const dx = Math.max(40, (b.x - a.x) * 0.5);
    return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
  };
  const trunk = (a, b, on) => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", curve(a, b));
    p.setAttribute("class", `is-trunk${on ? " is-on" : ""}`);
    svg.appendChild(p);
  };
  function drawStatic() {
    svg.querySelectorAll(".is-trunk").forEach((p) => p.remove());
    trunk(right(rootNode), left(catNode), true);
    famNodes.forEach((n, i) => trunk(right(catNode), left(n), FAMILIES[i] === fam));
  }
  function build(animate) {
    const old = [...cards], oldLines = [...lines];
    if (old.length && !reduce) {
      gsap.to(old, { opacity: 0, scale: 0.7, duration: 0.25, stagger: 0.006, onComplete: () => old.forEach((c) => c.remove()) });
      gsap.to(oldLines, { opacity: 0, duration: 0.25, onComplete: () => oldLines.forEach((l) => l.remove()) });
    } else { old.forEach((c) => c.remove()); oldLines.forEach((l) => l.remove()); }

    const { width: W, height: H } = tRect();
    spots = layout(fam, W, H);
    const from = right(famNodes[FAMILIES.indexOf(fam)]);
    cards = []; lines = [];
    fam.pages.forEach((p, i) => {
      const s = spots[i];
      const a = document.createElement("a");
      a.className = "cat__card";
      a.href = fam.href;
      a.style.cssText = `left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px`;
      a.innerHTML = `<img src="${src(fam, p)}" alt="" loading="lazy" decoding="async"><span class="cat__cap">${fam.name} · ${label(p)}</span>`;
      a.setAttribute("aria-label", `${fam.name} ${label(p)} — 작업 보기`);
      cardsEl.appendChild(a);
      const line = document.createElementNS(NS, "path");
      line.setAttribute("d", curve(from, { x: s.x, y: s.y + s.h / 2 }));
      svg.appendChild(line);
      const hot = (on) => { line.classList.toggle("is-hot", on); if (on) svg.appendChild(line); };
      a.addEventListener("mouseenter", () => { hot(true); window.sfx?.play("key"); });
      a.addEventListener("mouseleave", () => hot(false));
      a.addEventListener("focus", () => hot(true));
      a.addEventListener("blur", () => hot(false));
      cards.push(a); lines.push(line);
    });
    if (animate && !reduce) {
      lines.forEach((l) => { const len = l.getTotalLength(); l.style.strokeDasharray = len; l.style.strokeDashoffset = len; });
      gsap.to(lines, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out", stagger: 0.012, delay: 0.1,
        onComplete: () => lines.forEach((l) => { l.style.strokeDasharray = ""; l.style.strokeDashoffset = ""; }) });
      cards.forEach((c, i) => {
        const s = spots[i];
        gsap.fromTo(c, { opacity: 0, scale: 0.4, x: (from.x - s.x) * 0.25, y: (from.y - s.y) * 0.25 },
          { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.7, ease: "expo.out", delay: 0.15 + i * 0.015 });
      });
    }
  }
  function markFam() {
    famNodes.forEach((n, i) => { n.classList.toggle("is-on", FAMILIES[i] === fam); n.setAttribute("aria-pressed", String(FAMILIES[i] === fam)); });
  }
  function selectFam(f, animate = true) {
    if (f === fam && cards.length) return;
    fam = f;
    markFam();
    drawStatic();
    build(animate);
    syncURL();
    window.sfx?.play("click");
  }

  /* ---------- 마우스 따라 살짝 떠다님 ---------- */
  const m = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener("pointermove", (e) => { m.x = e.clientX / innerWidth - 0.5; m.y = e.clientY / innerHeight - 0.5; });
  if (!reduce) gsap.ticker.add(() => {
    if (view !== "tree") return;
    m.sx += (m.x - m.sx) * 0.06; m.sy += (m.y - m.sy) * 0.06;
    cards.forEach((c, i) => {
      const d = spots[i]?.depth ?? 0.5;
      c.style.translate = `${(-m.sx * 22 * d).toFixed(2)}px ${(-m.sy * 14 * d).toFixed(2)}px`;
    });
  });

  /* ---------- 바둑판 보기: 작업마다 대표 페이지 한 장 ---------- */
  // 레퍼런스처럼 영문 이름 알파벳 순으로 정렬 (A–Z 색인과 순서가 맞도록)
  const SORTED = [...FAMILIES].sort((a, b) => a.en.localeCompare(b.en, "en", { sensitivity: "base" }));
  function drawGrid() {
    grid.innerHTML = SORTED.map((f) =>
      `<a class="cat__tile" href="${f.href}" data-letter="${f.en[0].toUpperCase()}"><span class="cat__tile-img"><img src="${src(f, f.pages[0])}" alt="" decoding="async"></span><span class="cat__tile-cap"><b>${f.name}</b><span>${f.desc}</span></span></a>`).join("");
    // 레퍼런스 실측: 0.5초, 아래 14px에서, 하나씩 0.028초 간격(최대 18개), ease cubic-bezier(.22,1,.36,1)
    if (!reduce) gsap.from(grid.children, { opacity: 0, y: 14, duration: 0.5, ease: "expo.out", stagger: { each: 0.028 } });
    letters.show();
  }

  /* ---------- 바둑판 왼쪽 A–Z 색인 (레퍼런스 dmcg.co/archive?view=grid 동작을 새로 작성) ----------
     - 작업이 있는 글자만 누를 수 있음(없는 글자는 흐리고 비활성)
     - 지금 글자 = 화면 기준선에 걸린 줄의 첫 작업. 스크롤 끝으로 갈수록 기준선이 아래로 내려가 마지막 줄도 잡힘
     - 테두리 상자(ring)가 지금 글자로 0.56초 미끄러짐, 글자 모양의 좌우 치우침은 캔버스로 재서 보정
     - 글자를 누르면 그 작업으로 부드럽게 스크롤, 사용자가 휠·터치·키로 직접 움직이기 전까지 누른 글자 유지 */
  const letters = (() => {
    const nav = root.querySelector(".cat__letters");
    const ring = nav.querySelector(".cat__letter-ring");
    const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const has = new Set(FAMILIES.map((f) => f.en[0].toUpperCase()));
    const btns = AZ.map((ch, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cat__letter"; b.textContent = ch;
      b.disabled = !has.has(ch);
      b.setAttribute("aria-label", has.has(ch) ? `${ch}로 이동` : `${ch}에는 작업이 없어요`);
      b.addEventListener("click", () => { if (!compact.matches) jump(ch); });
      b.addEventListener("mouseenter", () => { if (!b.disabled) window.sfx?.play("key"); });
      nav.appendChild(b);
      return b;
    });
    let cur = null, locked = null;
    const tiles = () => [...grid.children];
    const nudgeCache = new Map();
    function nudge(ch, b) {
      const cs = getComputedStyle(b), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, key = `${font}|${ch}`;
      if (nudgeCache.has(key)) return nudgeCache.get(key);
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return 0;
      ctx.font = font;
      const m = ctx.measureText(ch), o = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft - m.width) / 2;
      nudgeCache.set(key, o);
      return o;
    }
    function set(ch) {
      if (!ch || ch === cur) return;
      cur = ch;
      btns.forEach((b) => b.toggleAttribute("aria-current", b.textContent === ch));
      const b = btns[AZ.indexOf(ch)];
      nav.style.setProperty("--letter-index", AZ.indexOf(ch));
      nav.style.setProperty("--letter-nudge", `${nudge(ch, b).toFixed(2)}px`);
      placeX();
    }
    // 모바일(900px 이하): 위쪽 가로 띠. 상자는 지금 글자 가운데로 (레퍼런스 --letter-x)
    const compact = matchMedia("(max-width: 900px)");
    function placeX() {
      if (!compact.matches || !cur) return;
      const b = btns[AZ.indexOf(cur)], r = b.getBoundingClientRect(), nr = nav.getBoundingClientRect();
      nav.style.setProperty("--letter-x", `${(r.left - nr.left + r.width / 2).toFixed(2)}px`);
    }
    addEventListener("resize", placeX);
    // 띠 위를 손가락으로 훑으면 가장 가까운 '작업 있는 글자'로 바로 이동
    let scrub = false;
    function nearest(x) {
      const nr = nav.getBoundingClientRect();
      const n = Math.min(AZ.length - 1, Math.max(0, Math.floor((x - nr.left) / nr.width * AZ.length)));
      for (let d = 0; d < AZ.length; d += 1) for (const i of [n - d, n + d]) if (AZ[i] && has.has(AZ[i])) return AZ[i];
      return null;
    }
    nav.addEventListener("pointerdown", (e) => { if (!compact.matches) return; nav.setPointerCapture(e.pointerId); scrub = true; const c = nearest(e.clientX); if (c && c !== locked) jump(c, false); });
    nav.addEventListener("pointermove", (e) => { if (!scrub) return; const c = nearest(e.clientX); if (c && c !== locked) jump(c, false); });
    ["pointerup", "pointercancel"].forEach((ev) => nav.addEventListener(ev, () => { scrub = false; }));
    function current() {
      const list = tiles();
      if (!list.length) return null;
      const cs = getComputedStyle(grid), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
      const top = grid.getBoundingClientRect().top, h = grid.clientHeight;
      const range = grid.scrollHeight - h, left = range - grid.scrollTop;
      const k = range > 0 ? Math.min(1, Math.max(0, 1 - left / Math.min(h, range))) : 0;
      const line = top + pt + k * (h - pt - pb) + 1;
      let d = 0;
      list.forEach((t, i) => { if (t.getBoundingClientRect().top <= line) d = i; });
      const rowTop = list[d].offsetTop;
      while (d > 0 && list[d - 1].offsetTop === rowTop) d -= 1;
      return list[d].dataset.letter;
    }
    function update() { if (!locked) set(current()); }
    function jump(ch, smooth = true) {
      const t = tiles().find((x) => x.dataset.letter === ch);
      if (!t) return;
      locked = ch; set(ch);
      window.sfx?.play(smooth ? "click" : "key");
      grid.scrollTo({ top: t.offsetTop - parseFloat(getComputedStyle(grid).paddingTop), behavior: smooth && !reduce ? "smooth" : "auto" });
    }
    let raf = 0;
    const tick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
    grid.addEventListener("scroll", tick, { passive: true });
    addEventListener("resize", tick);
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((ev) => grid.addEventListener(ev, () => { if (locked) { locked = null; tick(); } }, { passive: true }));
    return {
      show() {
        nav.hidden = false; cur = null; locked = null;
        nav.classList.add("is-instant"); update();
        requestAnimationFrame(() => nav.classList.remove("is-instant"));
        if (!reduce) gsap.fromTo(nav, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
      },
      hide() { nav.hidden = true; },
    };
  })();

  /* ---------- 보기 전환 · 주소 ---------- */
  const viewBtns = [...root.querySelectorAll(".cat__view")];
  function setView(v, first = false) {
    view = v;
    root.dataset.view = v;
    viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    tree.hidden = v !== "tree";
    grid.hidden = v !== "grid";
    if (v === "grid") drawGrid();
    else { letters.hide(); drawStatic(); if (!first) build(true); }
    syncURL();
  }
  viewBtns.forEach((b) => b.addEventListener("click", () => { if (b.dataset.view !== view) { setView(b.dataset.view); window.sfx?.play("click"); } }));
  function syncURL() {
    const q = new URLSearchParams();
    if (view === "grid") q.set("view", "grid");
    else q.set("family", fam.id);
    history.replaceState(null, "", `${location.pathname}?${q}${location.hash}`);
  }

  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (view === "tree") { drawStatic(); build(false); } }, 150); });

  document.fonts.ready.then(() => {
    markFam();
    setView(view, true);
    if (view === "tree") build(true);
  });
})();
