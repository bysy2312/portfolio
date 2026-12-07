/* [시안 2026-12-06] 상세페이지 작업 독 (레퍼런스 dmcg.co/work/groth 연출을 시간별로 재서 맞춤, 코드는 새로 작성)
   레퍼런스 측정값 (1440 화면):
   - 열기 ≈0.6초: Projects 가운데에서 두께 2px 선으로 시작 → 0~0.27초 왼쪽 끝이 독 자리로 날아가며(느리게→빠르게) 두께 2→50px,
     오른쪽 끝은 버튼에 붙잡힌 채 가늘게 → 0.2~0.55초 오른쪽 끝이 놓여 독 오른쪽으로 감김(두께 53px로 살짝 부풀었다 50px)
     · Projects 박스는 0~0.2초에 비워지며 86%로 작아짐 · 썸네일은 알약 모양 안에서만 보여 알약이 지나가며 드러남 · X는 0.7초쯤
   - 닫기 ≈0.95초: X 먼저 사라짐 → 0.3~0.47초 오른쪽 끝이 버튼까지 늘어남 → 0.45~0.75초 왼쪽 끝이 따라가며 두께 50→2px로 가늘어져 사라짐
     · 이때 가운데 타이틀이 돌아옴 · 0.74~0.93초 Projects 박스가 다시 차오르며 100%로 (머금음)
   - 아래로 스크롤하면 저절로 닫히고, 맨 위로 오면 다시 열림 (X로 직접 닫았으면 Projects를 누를 때까지 닫힌 채)
   - 알약 모양 = 두 원을 바깥 접선으로 이은 모양(clip-path: path). 붙잡힌 쪽 원을 작게 해서 버튼 쪽이 가늘어짐
   - GNB 글자색: 메뉴 아래 바탕이 밝으면 검정, 어두우면 흰색 (스크롤할 때마다 바탕을 읽음) */
(() => {
  const dock = document.getElementById("dock");
  const toggle = document.querySelector("[data-dock-toggle]");
  if (!dock || !toggle || !window.gsap) return;
  const surface = dock.querySelector(".dock__surface");
  const items = dock.querySelector(".dock__items");
  const close = dock.querySelector(".dock__close");
  const title = document.querySelector(".sg__title");
  const small = matchMedia("(max-width: 900px)"); // 모바일은 독 대신 sian-mobile.js 트레이
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = [...document.body.classList].find((c) => c.startsWith("sian--") && c !== "sian--detail")?.slice(6);
  dock.querySelector(`[data-id="${page}"]`)?.setAttribute("aria-current", "page");
  // 썸네일을 알약과 같은 모양으로 잘라 보이게: 화면 크기 층에 넣고 같은 clip-path를 씀
  const layer = document.createElement("div");
  layer.className = "dock__layer";
  dock.insertBefore(layer, items);
  layer.appendChild(items);

  /* ---------- 알약 모양 ---------- */
  // xl·xr = 양 끝, h = 두께, tl·tr = 왼쪽/오른쪽 끝 굵기 비율(1 = 둥근 끝, 작을수록 가늘게)
  const S = { xl: 0, xr: 0, h: 0, tl: 1, tr: 1, cy: 34 };
  function shape({ xl, xr, h, tl: kl, tr: kr, cy }) {
    const rl = Math.max(0.5, (h / 2) * kl), rr = Math.max(0.5, (h / 2) * kr);
    const cl = xl + rl, cr = xr - rr, d = cr - cl;
    if (d <= Math.abs(rl - rr) + 0.5) {
      const r = Math.max(rl, rr), cx = (xl + xr) / 2;
      return `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
    }
    const s = (rl - rr) / d, c = Math.sqrt(1 - s * s);
    const p = (x, y) => `${x.toFixed(2)},${y.toFixed(2)}`;
    const a = p(cl - rl * s, cy - rl * c), b = p(cr - rr * s, cy - rr * c);
    const e = p(cr - rr * s, cy + rr * c), f = p(cl - rl * s, cy + rl * c);
    return `M${a} L${b} A${rr},${rr} 0 ${s > 0 ? 1 : 0},1 ${e} L${f} A${rl},${rl} 0 ${s < 0 ? 1 : 0},1 ${a}Z`;
  }
  function draw() {
    const clip = `path("${shape(S)}")`;
    surface.style.clipPath = clip;
    layer.style.clipPath = clip;
  }

  /* ---------- 자리 재기 ---------- */
  function geo() {
    const was = dock.hidden;
    dock.hidden = false;
    const ir = items.getBoundingClientRect(), br = toggle.getBoundingClientRect();
    dock.hidden = was;
    return { xl: ir.left, xr: ir.right, h: ir.height, cy: ir.top + ir.height / 2, bx: br.left + br.width / 2, by: br.top + br.height / 2 };
  }

  /* ---------- 열기 / 닫기 ---------- */
  let open = false, tl = null, userClosed = false;
  const well = (v, dur, delay = 0) => gsap.to(toggle, { "--well": v, "--well-s": v ? 1 : 0.86, duration: dur, delay, ease: "power2.out" });

  function setOpen(next, { instant = false } = {}) {
    if (next === open && !instant) return;
    open = next;
    if (!open) hideLabel(true);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("dock-open", open);
    tl?.kill();
    const g = geo();
    placeClose(g);
    if (instant || reduce) {
      dock.hidden = !open;
      Object.assign(S, open ? { xl: g.xl, xr: g.xr, h: g.h, cy: g.cy } : { xl: g.bx, xr: g.bx, h: 2, cy: g.by }, { tl: 1, tr: 1 });
      draw();
      gsap.set(close, { autoAlpha: open ? 1 : 0 });
      if (title) gsap.set(title, { autoAlpha: open ? 0 : 1, filter: "blur(0px)" });
      gsap.set(toggle, { "--well": open ? 0 : 1, "--well-s": open ? 0.86 : 1 });
      return;
    }
    if (open) {
      dock.hidden = false;
      Object.assign(S, { xl: g.bx, xr: g.bx, h: 2, tl: 1, tr: 0.3, cy: g.by });
      draw();
      gsap.set(close, { autoAlpha: 0 });
      window.sfx?.play("open");
      tl = gsap.timeline({ onUpdate: draw })
        // 0~0.27초: 왼쪽 끝이 천천히 출발해 확 빨라지며 날아감 + 두꺼워짐 (오른쪽은 버튼에 붙잡혀 가늘게)
        .to(S, { xl: g.xl + 6, h: g.h, cy: g.cy, duration: 0.27, ease: "power2.in" }, 0)
        .to(S, { xl: g.xl, duration: 0.1, ease: "power1.out" }, 0.27)
        // 0.25~0.6초: 오른쪽 끝이 놓여 독 오른쪽으로 감김(점점 느려지며), 두께가 살짝 부풀었다 돌아옴
        .to(S, { xr: g.xr, tr: 1, duration: 0.35, ease: "power3.out" }, 0.25)
        .to(S, { h: g.h * 1.06, duration: 0.08, ease: "sine.out" }, 0.27)
        .to(S, { h: g.h, duration: 0.2, ease: "sine.inOut" }, 0.35)
        .to(close, { autoAlpha: 1, duration: 0.1 }, 0.68);
      well(0, 0.25);
      if (title) gsap.to(title, { autoAlpha: 0, filter: "blur(4px)", duration: 0.26, ease: "sine.in" });
    } else {
      window.sfx?.play("close");
      tl = gsap.timeline({ onUpdate: draw, onComplete: () => { if (!open) dock.hidden = true; } })
        .to(close, { autoAlpha: 0, duration: 0.08 }, 0.18)
        // 0.3~0.47초: 오른쪽 끝이 버튼까지 늘어남 (버튼 쪽이 가늘어짐)
        .to(S, { xr: g.bx, tr: 0.3, cy: g.by, duration: 0.18, ease: "power2.in" }, 0.29)
        .to(S, { h: g.h * 1.06, duration: 0.12, ease: "sine.out" }, 0.33)
        // 0.44~0.8초: 왼쪽 끝이 확 따라붙다 느려지며 버튼으로, 두께는 그보다 빨리 가늘어져 선이 됨
        .to(S, { xl: g.bx, duration: 0.36, ease: "power3.out" }, 0.44)
        .to(S, { h: 2, duration: 0.3, ease: "power3.out" }, 0.44);
      well(1, 0.2, 0.74);
      if (title) gsap.to(title, { autoAlpha: 1, filter: "blur(0px)", duration: 0.3, delay: 0.44, ease: "power2.out" });
    }
  }

  /* ---------- 크기 손잡이 (레퍼런스: 75~140% 슬라이더, 가운데 기준으로 양쪽이 같이 커짐, 끝에서 더 당기면 살짝 늘었다 튕겨 돌아옴) ---------- */
  const handle = dock.querySelector(".dock__resize");
  const MIN = 0.75, MAX = 1.4, KEY = "sianDockSize";
  const clampK = (k) => Math.min(MAX, Math.max(MIN, k));
  let K = clampK(parseFloat(localStorage.getItem(KEY)) || 1);
  function placeClose(g) { // X는 독 왼쪽 11px 바깥, 크기도 같이 (25px × 비율)
    const k = parseFloat(dock.style.getPropertyValue("--dk")) || 1, size = 25 * k;
    close.style.left = `${Math.round(g.xl - 11 * k - size)}px`;
    close.style.top = `${Math.round(g.cy - size / 2)}px`;
  }
  function applyK(k) {
    dock.style.setProperty("--dk", k.toFixed(4));
    const v = Math.round(clampK(k) * 100);
    handle?.setAttribute("aria-valuenow", v);
    handle?.setAttribute("aria-valuetext", `${v}%`);
    if (!open || tl?.isActive()) return;
    const g = geo();
    Object.assign(S, { xl: g.xl, xr: g.xr, h: g.h, cy: g.cy, tl: 1, tr: 1 });
    draw();
    placeClose(g);
  }
  applyK(K);
  const save = () => { try { localStorage.setItem(KEY, String(K)); } catch {} };
  const settle = (from) => { // 끝을 넘겼으면 튕겨서 끝값으로
    const o = { k: from };
    gsap.to(o, { k: K, duration: from === K ? 0 : 0.45, ease: "back.out(3)", onUpdate: () => applyK(o.k) });
  };
  if (handle) {
    let drag = null;
    handle.addEventListener("pointerdown", (e) => {
      if (!open || tl?.isActive()) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      const r = items.getBoundingClientRect();
      drag = { x: e.clientX, w: r.width, k: K, shown: K };
      document.body.classList.add("dock-resizing");
    });
    handle.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const raw = drag.k * (drag.w + 2 * (e.clientX - drag.x)) / drag.w; // 가운데 기준 → 폭은 끈 거리의 2배로 변함
      K = clampK(raw);
      // 끝을 넘으면 당길수록 버티며 최대 4%까지만 더 변함 (고무줄, 레퍼런스는 2~3%)
      const rub = (ex) => 0.04 * (1 - Math.exp(-ex / 0.12));
      drag.shown = raw > MAX ? MAX + rub(raw - MAX) : raw < MIN ? MIN - rub(MIN - raw) : raw;
      applyK(drag.shown);
    });
    const end = () => {
      if (!drag) return;
      const shown = drag.shown;
      drag = null;
      document.body.classList.remove("dock-resizing");
      settle(shown);
      save();
    };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key];
      let next = step !== undefined ? K + step : e.key === "Home" ? MIN : e.key === "End" ? MAX : null;
      if (next === null) return;
      e.preventDefault();
      const from = K;
      K = clampK(next);
      const o = { k: from };
      gsap.to(o, { k: K, duration: 0.25, ease: "power2.out", onUpdate: () => applyK(o.k) });
      save();
    });
  }

  /* ---------- 썸네일 이름표 (레퍼런스 측정: 독 아래 12px, 높이 25px, 썸네일 가운데 정렬.
     처음엔 작은 원(60%)에서 좌우로 펼쳐지며 0.4초, 다른 썸네일로 옮기면 미끄러지며 폭이 바뀜, 나가면 원으로 오므라들며 사라짐) ---------- */
  const TYPE = { yeolnayo: "App", piccha: "App", bebedepino: "Web" };
  const label = document.createElement("div");
  label.className = "dock__label";
  label.setAttribute("aria-hidden", "true");
  label.innerHTML = '<span class="dock__label-in"></span>';
  dock.appendChild(label);
  const labelIn = label.firstChild;
  const L = { x: 0, w: 25, shown: false, id: null };
  const H = 25;
  const putLabel = () => { label.style.left = `${L.x - L.w / 2}px`; label.style.width = `${L.w}px`; };
  function fill(a) {
    const name = a.querySelector(".dock__tip")?.textContent.trim() || "";
    labelIn.innerHTML = `<span class="dock__label-name">${name}</span><span class="dock__label-type">${TYPE[a.dataset.id] || ""}</span>`;
    return labelIn.scrollWidth + 18; // 좌우 9px
  }
  function showLabel(a) {
    if (!open || tl?.isActive() || document.body.classList.contains("dock-resizing")) return;
    const r = a.getBoundingClientRect(), ir = items.getBoundingClientRect();
    const x = r.left + r.width / 2;
    label.style.top = `${Math.round(ir.bottom + 12)}px`;
    if (L.id === a.dataset.id && L.shown) return;
    L.id = a.dataset.id;
    gsap.killTweensOf([L, label, labelIn]);
    const w = fill(a);
    if (!L.shown) { // 작은 원에서 펼쳐짐
      L.shown = true;
      Object.assign(L, { x, w: H });
      putLabel();
      gsap.set(label, { autoAlpha: 0, scale: 0.6 });
      gsap.to(label, { autoAlpha: 1, duration: 0.15, ease: "power1.out" });
      gsap.to(label, { scale: 1, duration: 0.27, ease: "power3.out" });
      gsap.to(L, { w, duration: 0.4, delay: 0.05, ease: "expo.out", onUpdate: putLabel });
      gsap.fromTo(labelIn, { autoAlpha: 0, x: 5 }, { autoAlpha: 1, x: 0, duration: 0.3, delay: 0.08, ease: "power2.out" });
    } else { // 옆 썸네일로 미끄러짐 + 글자 바뀜
      gsap.set(label, { autoAlpha: 1, scale: 1 });
      gsap.to(L, { x, w, duration: 0.42, ease: "expo.out", onUpdate: putLabel });
      gsap.fromTo(labelIn, { autoAlpha: 0, x: 5 }, { autoAlpha: 1, x: 0, duration: 0.25, ease: "power2.out" });
    }
  }
  function hideLabel(fast = false) {
    if (!L.shown) return;
    L.shown = false;
    L.id = null;
    gsap.killTweensOf([L, label, labelIn]);
    if (fast) { gsap.set(label, { autoAlpha: 0 }); return; }
    gsap.to(labelIn, { autoAlpha: 0, duration: 0.08 });
    gsap.to(L, { w: H, duration: 0.12, ease: "power2.in", onUpdate: putLabel });
    gsap.to(label, { scale: 0.6, autoAlpha: 0, duration: 0.18, delay: 0.08, ease: "power2.in" });
  }
  items.querySelectorAll(".dock__item").forEach((a) => {
    a.addEventListener("pointerenter", () => showLabel(a));
    a.addEventListener("focus", () => showLabel(a));
    a.addEventListener("blur", () => hideLabel());
  });
  items.addEventListener("pointerleave", () => hideLabel());
  handle?.addEventListener("pointerdown", () => hideLabel(true));

  toggle.addEventListener("click", () => { userClosed = open; setOpen(!open); });
  close.addEventListener("click", () => { userClosed = true; setOpen(false); });
  items.querySelectorAll("a").forEach((k) => k.addEventListener("mouseenter", () => window.sfx?.play("key")));
  addEventListener("resize", () => { if (open) setOpen(true, { instant: true }); });

  // 스크롤: 내려가면 닫힘, 맨 위로 오면 다시 열림
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = scrollY;
      if (open && y > 80) setOpen(false);
      else if (!small.matches && !open && !userClosed && y < 8) setOpen(true);
      ink();
    });
  }, { passive: true });

  /* ---------- GNB 글자색: 아래 바탕 밝기에 맞춰 ---------- */
  const parts = [...document.querySelectorAll(".sg__side, .sg__title")];
  function bgAt(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.closest(".sg, .dock, .cursor, .sa, .sc")) continue;
      for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
        const c = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
        if (c && (c[3] === undefined || +c[3] > 0.5)) return c.slice(0, 3).map(Number);
      }
      break;
    }
    return [251, 250, 249];
  }
  function ink() {
    for (const p of parts) {
      const r = p.getBoundingClientRect();
      const [R, G, B] = bgAt(r.left + r.width / 2, r.top + Math.min(r.height / 2, 16));
      const lum = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
      p.style.color = lum > 0.62 ? "#000" : "#fff";
    }
  }

  // 처음: 잠깐 뒤 Projects에서 튀어나옴 (작업을 누르고 들어온 느낌)
  document.fonts.ready.then(() => {
    ink();
    if (small.matches || scrollY > 80) { userClosed = false; return; }
    setTimeout(() => setOpen(true), reduce ? 0 : 180);
  });
  addEventListener("load", ink);
  small.addEventListener("change", (e) => { if (e.matches && open) setOpen(false, { instant: true }); });
})();
