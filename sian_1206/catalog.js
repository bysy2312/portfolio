/* [시안 2026-12-06] Catalog (레퍼런스 dmcg.co/archive 연출)
   가지 보기: Catalog → UX/UI → 열나요 · Piccha · 베베드피노. 고른 작업에서 곡선이 페이지 카드마다 뻗음
     - 카드 = 피그마 포트폴리오 섹션(열나요 · 베베드피노 · piccha)의 각 페이지 (images/catalog/…)
     - 카드는 겹치지 않게 흩뿌림(같은 씨앗이라 늘 같은 자리), 마우스를 따라 아주 살짝 떠다님
     - 카드에 마우스를 올리면 커지고 이름이 뜨고 그 선만 진해짐, 누르면 작업 상세 페이지로
   바둑판 보기: 아래 가운데 버튼으로 전환, 작업마다 대표 페이지 한 장씩
   주소에 ?family=…&view=… 를 남겨서 새로고침해도 같은 상태
   2026-12-08: Banner · GFA 가지 추가 (SOYJOY 2025 GFA 배너 17장, 캠페인 4개)
     - 배너 카드는 원본 비율 그대로, 누르면 상세페이지 대신 라이트박스로 크게 보기(같은 캠페인 사이즈끼리 넘김) */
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
  FAMILIES.forEach((f) => { f.cat = "uxui"; });
  // 배너: [파일, 가로, 세로, 제목(없으면 사이즈만)]
  const B = (...rows) => rows.map(([s, w, h, t]) => ({ s, w, h, t }));
  // 2026-12-08 v2 (사용자): 가지는 Catalog → Banner → SOYJOY 하나. 캠페인 4개는 SOYJOY 가지에서 전부 나옴.
  // 342×228(해상도 낮음)과 신규 유입 1250×560 2장은 뺌. 바둑판 대표 = 캠페인별 1200×1200 (피드 시리즈는 '그럴 땐 소이조이')
  // 2026-12-08: 브랜드가 둘(SOYJOY, mmsi)이라 그룹마다 brand를 둠. dir = images/catalog/<dir>/, tag = 라이트박스 캡션
  const SOYJOY = { id: "soyjoy", name: "SOYJOY", en: "Soyjoy", desc: "GFA 배너", dir: "soyjoy", tag: "GFA 2025" };
  const MMSI = { id: "mmsi", name: "mmsi", en: "Mmsi", desc: "Meta 광고 배너", dir: "mmsi", tag: "Meta 광고" };
  const SOY_GROUPS = [
    { id: "variety", short: "버라이어티팩", en: "Soyjoy Variety Pack", desc: "GFA 배너 · 버라이어티팩 FLEX", rep: 0, pages: B(
      ["flex_1200x1200", 1200, 1200], ["flex_1200x628", 1200, 628], ["flex_1250x560", 1250, 560]) },
    { id: "summer", short: "썸머 세일", en: "Soyjoy Summer Sale", desc: "GFA 배너 · 썸머 시즌 세일", rep: 2, /* 1250×560 */ pages: B(
      ["summer_1200x1200", 1200, 1200], ["summer_1200x628", 1200, 628], ["summer_1250x560", 1250, 560]) },
    { id: "newbie", short: "신규 유입", en: "Soyjoy New Customers", desc: "GFA 배너 · 신규 고객 유입", rep: 1, /* 1200×628 */ pages: B(
      ["newbie_1200x1200", 1200, 1200, "고민 없이 한 번에"], ["newbie_1200x628", 1200, 628, "고민 없이 한 번에"]) },
    { id: "feed", short: "피드 시리즈", en: "Soyjoy Feed Series", desc: "GFA 배너 · 1200×1200 피드형", rep: 1, thumb: "feed_when_soyjoy_thumb_16x9", /* 바둑판 전용: 힉스필드로 양옆만 넓힌 16:9 (가운데는 원본 그대로) */ pages: B(
      ["feed_healthy_snack", 1200, 1200, "건강 간식"], ["feed_when_soyjoy", 1200, 1200, "그럴 땐 소이조이"],
      ["feed_revolution", 1200, 1200, "이건 혁명이다"], ["feed_tasty_bean", 1200, 1200, "콩 맛있게"]) },
  ];
  // 2026-12-08: mmsi(모모상인) 잠옷 Meta 광고. PSD 폰트를 Rix락-Sans로 바꾸고 글자 88%로 줄여 2배로 내보냄 (원본은 페이퍼로지)
  const MMSI_GROUPS = [
    { id: "mmsi-feather", short: "깃털 잠옷 30%", en: "Mmsi Feather Pajamas", desc: "Meta 광고 · 30% 특가", rep: 1, thumb: "feather_thumb_16x9", pages: B(
      ["feather_1080x1920", 1080, 1920], ["feather_1080x1080", 1080, 1080]) },
    { id: "mmsi-couple", short: "커플잠옷 여름특가", en: "Mmsi Couple Pajamas", desc: "Meta 광고 · 모델/제품 버전", rep: 1, thumb: "couple_thumb_16x9", pages: B(
      ["couple_model_1080x1920", 1080, 1920, "모델 버전"], ["couple_model_1080x1080", 1080, 1080, "모델 버전"],
      ["couple_product_1080x1920", 1080, 1920, "제품 버전"], ["couple_product_1080x1080", 1080, 1080, "제품 버전"]) },
    { id: "mmsi-review", short: "여름잠옷 정착", en: "Mmsi Summer Review", desc: "Meta 광고 · 후기형", rep: 1, thumb: "review_thumb_16x9", pages: B(
      ["review_1080x1920", 1080, 1920], ["review_1080x1080", 1080, 1080]) },
  ];
  // 바둑판 썸네일(thumb) = 1080×1080 원본을 가운데 그대로 두고 힉스필드로 양옆만 넓힌 16:9 (AI가 복제한 로고는 지움)
  // mmsi는 전부 PSD에서 2배로 뽑음 → 라이트박스는 @2x
  MMSI_GROUPS.forEach((g) => g.pages.forEach((p) => { p.x2 = true; }));
  const BRANDS = [[MMSI, MMSI_GROUPS], [SOYJOY, SOY_GROUPS]]; // 가지·바둑판 모두 영문 알파벳 순 (M → S)
  const GROUPS = [];
  BRANDS.forEach(([b, gs]) => {
    gs.forEach((g) => { g.brand = b; g.name = `${b.name} · ${g.short}`; g.pages.forEach((p) => { p.g = g; }); GROUPS.push(g); });
    FAMILIES.push({ id: b.id, cat: "banner", name: b.name, en: b.en, desc: b.desc, pages: gs.flatMap((g) => g.pages) });
  });
  const CATS = [{ id: "uxui", name: "UX/UI" }, { id: "banner", name: "Banner" }];
  const isBanner = (f) => f.cat === "banner";
  // 2026-12-08: PSD(포토샵 2배 내보내기)가 있는 배너는 라이트박스에서 @2x로 선명하게. 버라이어티팩 PSD는 최종본이 아니라 제외
  ["summer_1200x1200", "summer_1200x628", "summer_1250x560", "newbie_1200x1200", "newbie_1200x628"].forEach((s) => { SOY_GROUPS.flatMap((g) => g.pages).find((p) => p.s === s).x2 = true; });
  const src = (f, p) => (typeof p === "object" ? `${DIR}${p.g.brand.dir}/${p.s}.webp` : `${DIR}${f.id}/${p}.webp`);
  const ratio = (p) => (typeof p === "object" ? p.w / p.h : 16 / 9);
  // "07_persona_journey" → "07 Persona Journey"
  const label = (p) => typeof p === "object" ? [p.g.short, p.t, `${p.w}×${p.h}`].filter(Boolean).join(" · ") : p.replace(/_/g, " ").replace(/\b([a-z])/g, (m) => m.toUpperCase())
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
  // 2026-12-08: 갈래 2개 (UX/UI · Banner · GFA). 갈래마다 자기 작업 줄만큼 세로로 걸침
  rootNode.tabIndex = -1;
  let row = 1;
  const famNodes = [];
  const catNodes = CATS.map((c, ci) => {
    const fams = FAMILIES.filter((f) => f.cat === c.id);
    const n = pill(c.name, fams.reduce((k, f) => k + f.pages.length, 0), "cat__node--cat", 2);
    n.style.gridRow = `${row} / span ${fams.length}`;
    n.addEventListener("click", () => { if (fam.cat !== c.id) selectFam(fams[0]); });
    fams.forEach((f, i) => {
      const b = pill(f.name, f.pages.length, "cat__node--fam", 3);
      b.style.gridRow = String(row + i);
      if (ci > 0 && i === 0) b.style.marginTop = "28px"; // 갈래 사이 숨 쉴 틈
      b.addEventListener("click", () => selectFam(f));
      famNodes[FAMILIES.indexOf(f)] = b;
    });
    row += fams.length;
    return n;
  });
  rootNode.style.gridRow = `1 / span ${row - 1}`;
  nodesEl.style.gridTemplateRows = `repeat(${row - 1}, auto)`;

  const HOVER_W = 0.136; // 호버 시 카드 폭 = 화면 폭의 13.6% (레퍼런스 1440px에서 196px)
  let hoverI = -1, fx = [], lineFrom = { x: 0, y: 0 };
  /* ---------- 카드 자리: 씨앗 고정 난수로 겹치지 않게 흩뿌림 ---------- */
  function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
  function layout(f, W, H) {
    const r = rng(11 + f.id.length * 131);
    const nr = nodesEl.getBoundingClientRect(), tr = tree.getBoundingClientRect();
    const area = { x0: nr.right - tr.left + 56, x1: W - 40, y0: 96, y1: H - 96 };
    const aw = area.x1 - area.x0, ah = area.y1 - area.y0;
    // 카드 크기는 장수에 맞춰: 넓이의 약 40%를 카드가 차지하도록
    const base = Math.max(96, Math.min(190, Math.sqrt((aw * ah * (isBanner(f) ? 0.3 : 0.4)) / f.pages.length * (16 / 9)))); // 배너는 비율이 제각각이라 덜 빽빽하게
    const placed = [];
    return f.pages.map((p) => {
      // 배너는 원본 비율 그대로, 넓이는 16:9 카드와 비슷하게 (작은 342×228은 조금 작게)
      const k = typeof p === "object" ? Math.sqrt(Math.min(1, p.w / 1200)) * 0.15 + 0.85 : 1;
      const cardArea = (base * k * (0.82 + r() * 0.36)) ** 2 * 9 / 16, rt = ratio(p);
      const w = Math.round(Math.sqrt(cardArea * rt)), h = Math.round(w / rt);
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
    CATS.forEach((c, ci) => {
      const on = fam.cat === c.id;
      trunk(right(rootNode), left(catNodes[ci]), on);
      FAMILIES.forEach((f, i) => { if (f.cat === c.id) trunk(right(catNodes[ci]), left(famNodes[i]), f === fam); });
    });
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
    lineFrom = from;
    cards = []; lines = []; fx = [];
    const r2 = rng(7 + fam.id.length * 31);
    fam.pages.forEach((p, i) => {
      const s = spots[i];
      const a = document.createElement("a");
      a.className = "cat__card";
      const ban = isBanner(fam);
      a.href = ban ? src(fam, p) : fam.href;
      if (ban) { a.classList.add("is-banner"); a.dataset.cursor = "[ 크게 보기 ]"; a.addEventListener("click", (e) => { e.preventDefault(); lightbox.open(p.g, p.g.pages.indexOf(p)); }); }
      a.style.cssText = `left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px`;
      a.innerHTML = `<img src="${src(fam, p)}" alt="" loading="lazy" decoding="async"><span class="cat__cap">${fam.name} · ${label(p)}</span>`;
      a.setAttribute("aria-label", `${fam.name} ${label(p)} — ${ban ? "크게 보기" : "작업 보기"}`);
      cardsEl.appendChild(a);
      const line = document.createElementNS(NS, "path");
      line.setAttribute("d", curve(from, { x: s.x, y: s.y + s.h / 2 }));
      svg.appendChild(line);
      const hot = (on) => {
        line.classList.toggle("is-hot", on); if (on) svg.appendChild(line);
        // 2026-12-08 레퍼런스(dmcg archive): 원래 크기와 상관없이 같은 크기(화면 폭 13.6%)로 커짐
        if (on) { const k = Math.max(1.12, (innerWidth * HOVER_W) / s.w); a.style.setProperty("--hs", k.toFixed(3)); hoverI = i; }
        else if (hoverI === i) hoverI = -1;
      };
      a.addEventListener("mouseenter", () => { hot(true); window.sfx?.play("key"); });
      a.addEventListener("mouseleave", () => hot(false));
      a.addEventListener("focus", () => hot(true));
      a.addEventListener("blur", () => hot(false));
      cards.push(a); lines.push(line);
      fx[i] = { ph: [r2() * 6.28, r2() * 6.28, r2() * 6.28, r2() * 6.28], sp: [0.5 + r2() * 0.35, 0.4 + r2() * 0.35], px: 0, py: 0 };
    });
    hoverI = -1;
    if (animate && !reduce) {
      lines.forEach((l) => { const len = l.getTotalLength(); l.style.strokeDasharray = len; l.style.strokeDashoffset = len; });
      gsap.to(lines, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out", stagger: 0.012, delay: 0.1,
        onComplete: () => lines.forEach((l) => { l.style.strokeDasharray = ""; l.style.strokeDashoffset = ""; }) });
      cards.forEach((c, i) => {
        const s = spots[i];
        gsap.fromTo(c, { opacity: 0, scale: 0.4, x: (from.x - s.x) * 0.25, y: (from.y - s.y) * 0.25 },
          { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.7, ease: "expo.out", delay: 0.15 + i * 0.015,
            clearProps: "scale,rotate,transform" }); // 2026-12-08: 인라인 scale:none이 호버 확대(CSS)를 막던 문제
      });
    }
  }
  function markFam() {
    famNodes.forEach((n, i) => { n.classList.toggle("is-on", FAMILIES[i] === fam); n.setAttribute("aria-pressed", String(FAMILIES[i] === fam)); });
    catNodes.forEach((n, ci) => n.classList.toggle("is-on", CATS[ci].id === fam.cat));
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

  /* ---------- 움직임 (2026-12-08 레퍼런스 dmcg archive 측정) ----------
     1) 대기 중에도 카드마다 따로 ±4px쯤 천천히 떠다님 (마우스와 상관없이)
     2) 마우스 따라 살짝 깊이감 (원래 있던 것)
     3) 호버한 카드가 커지면 겹치는 이웃 카드만 바깥으로 살짝 밀려남
     연결선 끝도 카드를 따라감 */
  const m = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener("pointermove", (e) => { m.x = e.clientX / innerWidth - 0.5; m.y = e.clientY / innerHeight - 0.5; });
  if (!reduce) gsap.ticker.add((time) => {
    if (view !== "tree" || !cards.length) return;
    m.sx += (m.x - m.sx) * 0.06; m.sy += (m.y - m.sy) * 0.06;
    const h = hoverI >= 0 ? spots[hoverI] : null;
    const hk = h ? Math.max(1.12, (innerWidth * HOVER_W) / h.w) : 1;
    cards.forEach((c, i) => {
      const s = spots[i], f = fx[i];
      if (!s || !f) return;
      const d = s.depth ?? 0.5;
      // 떠다님: 사인 두 개를 섞어 규칙적으로 안 보이게
      const fxp = 4 * (0.6 * Math.sin(time * f.sp[0] + f.ph[0]) + 0.4 * Math.sin(time * f.sp[0] * 1.7 + f.ph[1]));
      const fyp = 4 * (0.6 * Math.sin(time * f.sp[1] + f.ph[2]) + 0.4 * Math.sin(time * f.sp[1] * 1.6 + f.ph[3]));
      // 밀려남: 커진 카드(+여백 14px)와 겹치는 만큼, 덜 겹친 축으로
      let tx = 0, ty = 0;
      if (h && i !== hoverI) {
        const cx = h.x + h.w / 2, cy = h.y + h.h / 2, ox = s.x + s.w / 2, oy = s.y + s.h / 2;
        const ex = (h.w * hk) / 2 + s.w / 2 + 14 - Math.abs(ox - cx);
        const ey = (h.h * hk) / 2 + s.h / 2 + 14 - Math.abs(oy - cy);
        if (ex > 0 && ey > 0) { if (ex < ey) tx = Math.sign(ox - cx || 1) * ex; else ty = Math.sign(oy - cy || 1) * ey; }
      }
      f.px += (tx - f.px) * 0.12; f.py += (ty - f.py) * 0.12;
      const dx = -m.sx * 22 * d + fxp + f.px, dy = -m.sy * 14 * d + fyp + f.py;
      c.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
      if (!lines[i].style.strokeDasharray) lines[i].setAttribute("d", curve(lineFrom, { x: s.x + dx, y: s.y + s.h / 2 + dy }));
    });
  });

  /* ---------- 배너 라이트박스 (2026-12-08) ----------
     크게 보기 + 같은 캠페인의 다른 사이즈를 아래 작은 그림 / ← → / 버튼으로 넘김. Esc · 바깥 누르면 닫힘 */
  const lightbox = (() => {
    const el = document.createElement("div");
    el.className = "clb"; el.hidden = true;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "배너 크게 보기");
    el.innerHTML = `
      <button type="button" class="clb__close" aria-label="닫기"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11"/></svg></button>
      <button type="button" class="clb__nav clb__nav--prev" aria-label="이전 사이즈"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M8 1L3 6l5 5"/></svg></button>
      <figure class="clb__fig"><img class="clb__img" alt=""><figcaption class="clb__cap"></figcaption></figure>
      <button type="button" class="clb__nav clb__nav--next" aria-label="다음 사이즈"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 1l5 5-5 5"/></svg></button>
      <div class="clb__thumbs"></div>`;
    document.body.appendChild(el);
    const img = el.querySelector(".clb__img"), cap = el.querySelector(".clb__cap"), thumbs = el.querySelector(".clb__thumbs");
    let f = null, i = 0, last = null;
    function show(n, anim = true) {
      i = (n + f.pages.length) % f.pages.length;
      const p = f.pages[i];
      img.src = p.x2 ? `${DIR}${f.brand.dir}/${p.s}@2x.webp` : src(f, p); img.width = p.w; img.height = p.h;
      img.alt = `${f.brand.name} ${label(p)}`;
      cap.innerHTML = `${f.brand.name} · ${label(p)} <i>${f.brand.tag} · ${i + 1} / ${f.pages.length}</i>`;
      [...thumbs.children].forEach((t, k) => t.setAttribute("aria-current", String(k === i)));
      if (anim && !reduce) gsap.fromTo(img, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out" });
    }
    function open(fam, n) {
      f = fam; last = document.activeElement;
      thumbs.innerHTML = f.pages.map((p, k) =>
        `<button type="button" class="clb__thumb" aria-label="${label(p)}"><img src="${src(f, p)}" alt="" style="aspect-ratio:${p.w}/${p.h}"><span>${p.w}×${p.h}</span></button>`).join("");
      [...thumbs.children].forEach((t, k) => t.addEventListener("click", () => { show(k); window.sfx?.play("key"); }));
      el.querySelectorAll(".clb__nav").forEach((b) => { b.hidden = f.pages.length < 2; });
      el.hidden = false;
      requestAnimationFrame(() => el.classList.add("is-open"));
      show(n, false);
      if (!reduce) gsap.fromTo(el.querySelector(".clb__fig"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" });
      el.querySelector(".clb__close").focus({ preventScroll: true });
      window.sfx?.play("click");
    }
    function close() {
      if (el.hidden) return;
      el.classList.remove("is-open");
      setTimeout(() => { el.hidden = true; }, reduce ? 0 : 300);
      last?.focus?.({ preventScroll: true });
    }
    el.querySelector(".clb__close").addEventListener("click", close);
    el.querySelector(".clb__nav--prev").addEventListener("click", () => { show(i - 1); window.sfx?.play("key"); });
    el.querySelector(".clb__nav--next").addEventListener("click", () => { show(i + 1); window.sfx?.play("key"); });
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
    addEventListener("keydown", (e) => {
      if (el.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(i - 1);
      else if (e.key === "ArrowRight") show(i + 1);
    });
    return { open, close };
  })();

  /* ---------- 바둑판 보기: 작업마다 대표 페이지 한 장 ---------- */
  // 레퍼런스처럼 영문 이름 알파벳 순으로 정렬 (A–Z 색인과 순서가 맞도록)
  // 2026-12-08: 기존 작업(UX/UI)이 무조건 맨 위. 그 안에서만 영문 알파벳 순, 배너 캠페인은 그 뒤
  const SORTED = [
    ...FAMILIES.filter((f) => !isBanner(f)).sort((a, b) => a.en.localeCompare(b.en, "en", { sensitivity: "base" })),
    ...GROUPS.map((g) => ({ ...g, banner: true })),
  ];
  const FILTERS = ["all", "uxui", "banner"];
  let filter = FILTERS.includes(params.get("filter")) ? params.get("filter") : "all";
  const filterWrap = root.querySelector(".cat__filters");
  const chips = [...root.querySelectorAll(".cat__chip")];
  function markFilter() { chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === filter))); }
  chips.forEach((c) => c.addEventListener("click", () => {
    if (c.dataset.filter === filter) return;
    filter = c.dataset.filter; markFilter(); drawGrid(); grid.scrollTop = 0; syncURL(); window.sfx?.play("click");
  }));
  markFilter();
  function drawGrid() {
    // 필터: 기존 작업(UX/UI)이 항상 먼저, 그다음 배너 (순서는 SORTED 그대로)
    const list = SORTED.filter((f) => filter === "all" || (filter === "banner") === !!f.banner);
    grid.innerHTML = list.map((f) => {
      const img = f.thumb ? `${DIR}${f.brand.dir}/${f.thumb}.webp` : src(f, f.banner ? f.pages[f.rep] : f.pages[0]);
      return `<a class="cat__tile${f.banner ? " is-banner" : ""}" href="${f.banner ? img : f.href}" data-fam="${f.id}" data-letter="${f.en[0].toUpperCase()}"${f.banner ? ' data-cursor="[ 크게 보기 ]"' : ""}><span class="cat__tile-img"><img src="${img}" alt="" decoding="async"${f.pos ? ` style="object-position:${f.pos}"` : ""}></span><span class="cat__tile-cap"><b>${f.name}</b><span>${f.desc}</span></span></a>`;
    }).join("");
    grid.querySelectorAll(".cat__tile.is-banner").forEach((t) => t.addEventListener("click", (e) => {
      e.preventDefault(); const g = GROUPS.find((x) => x.id === t.dataset.fam); lightbox.open(g, g.rep);
    }));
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
    let has = new Set(FAMILIES.map((f) => f.en[0].toUpperCase()));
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
        // 2026-12-08: 필터로 보이는 작업이 바뀌면 누를 수 있는 글자도 바뀜
        has = new Set(tiles().map((t) => t.dataset.letter));
        btns.forEach((b) => { const ok = has.has(b.textContent); b.disabled = !ok; b.setAttribute("aria-label", ok ? `${b.textContent}로 이동` : `${b.textContent}에는 작업이 없어요`); });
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
    filterWrap.hidden = v !== "grid";
    if (v === "grid") drawGrid();
    else { letters.hide(); drawStatic(); if (!first) build(true); }
    syncURL();
  }
  viewBtns.forEach((b) => b.addEventListener("click", () => { if (b.dataset.view !== view) { setView(b.dataset.view); window.sfx?.play("click"); } }));
  function syncURL() {
    const q = new URLSearchParams();
    if (view === "grid") { q.set("view", "grid"); if (filter !== "all") q.set("filter", filter); }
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
