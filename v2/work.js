/* 작업 상세 (round 5) : 지금 보는 챕터를 선이 가리킴 · 장표 번호 · ←→ 한 장씩 */
(() => {
  const canvas = document.querySelector(".wk-canvas");
  if (!canvas) return;
  const slides = [...canvas.querySelectorAll(".wk-slide")];
  const rows = [...document.querySelectorAll(".wk-row")];
  const tocLinks = [...document.querySelectorAll(".wk-row--toc a")];
  const nos = [...document.querySelectorAll(".wk-now__no")];
  const nm = document.querySelector(".wk-now__name");
  const status = document.querySelector(".wk-status");
  const total = String(slides.length).padStart(2, "0");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // OKNP : 대분류(라벨) 끝 → 소분류 항목 앞까지 선. 호버하면 그 항목으로 따라가고, 떠나면 지금 항목으로 돌아옴
  const drawLine = (row, target) => {
    const line = row.querySelector(".wk-row__line");
    const to = target || row.querySelector(".wk-row__list a.is-on");
    if (!to) { line.style.setProperty("--lw", "0px"); return; }
    const rb = row.getBoundingClientRect();
    const lab = row.querySelector(".wk-row__label").getBoundingClientRect();
    const ab = to.getBoundingClientRect();
    const x1 = lab.right - rb.left + 12, y1 = lab.top - rb.top + lab.height / 2;
    const x2 = ab.left - rb.left - 12, y2 = ab.top - rb.top + ab.height / 2;
    const dx = x2 - x1, dy = y2 - y1;
    line.style.setProperty("--lx", `${x1}px`);
    line.style.setProperty("--ly", `${y1}px`);
    line.style.setProperty("--lw", `${Math.max(0, Math.hypot(dx, dy))}px`);
    line.style.setProperty("--la", `${Math.atan2(dy, dx) * 180 / Math.PI}deg`);
  };
  const drawAll = () => rows.forEach((r) => drawLine(r));
  rows.forEach((row) => {
    row.querySelectorAll(".wk-row__list a").forEach((a) => {
      a.addEventListener("mouseenter", () => drawLine(row, a));
      a.addEventListener("focus", () => drawLine(row, a));
    });
    row.querySelector(".wk-row__list").addEventListener("mouseleave", () => drawLine(row));
    row.querySelector(".wk-row__list").addEventListener("focusout", () => drawLine(row));
  });

  let cur = -1;
  const setOn = (k) => {
    if (k === cur) return;
    cur = k;
    const s = slides[k];
    nos.forEach((n) => { n.textContent = s.dataset.no; });
    nm.textContent = s.dataset.name;
    status.textContent = `${s.dataset.no} / ${total} — ${s.dataset.name}`;
    tocLinks.forEach((a) => a.classList.toggle("is-on", a.dataset.chap === s.dataset.chap));
    const toc = rows.at(-1);
    if (!toc.querySelector(".wk-row__list:hover")) drawLine(toc);
  };
  const spy = () => {
    const line = canvas.getBoundingClientRect().top + canvas.clientHeight * 0.45;
    let k = 0;
    for (let i = 0; i < slides.length; i++) { if (slides[i].getBoundingClientRect().top <= line) k = i; else break; }
    setOn(k);
  };
  let raf = 0;
  canvas.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(spy); }, { passive: true });
  addEventListener("resize", () => { drawAll(); spy(); });
  spy(); drawAll();
  document.fonts?.ready.then(drawAll);

  const go = (el) => canvas.scrollTo({ top: el.offsetTop - canvas.offsetTop * 0, behavior: reduce ? "auto" : "smooth" });
  tocLinks.forEach((a) => a.addEventListener("click", (e) => {
    const t = document.querySelector(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault();
    go(t);
    history.replaceState(null, "", a.getAttribute("href"));
  }));

  // ← → 한 장씩 (빠르게 눌러도 누른 만큼)
  let want = null, wantT = 0;
  addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (e.target.closest("input, textarea") || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const k = Math.min(slides.length - 1, Math.max(0, (want ?? cur) + (e.key === "ArrowRight" ? 1 : -1)));
    want = k; clearTimeout(wantT); wantT = setTimeout(() => { want = null; }, 900);
    go(slides[k]);
  });

  // × : 왼쪽 칸 접기 / + : 다시 펼치기 (상태 기억)
  const closeBtn = document.querySelector(".wk-close");
  const rail = document.querySelector(".wk-rail");
  const idx = document.querySelector(".wk-index");
  idx.addEventListener("mouseleave", () => idx.classList.remove("no-peek"));
  const fold = (on) => {
    document.body.classList.toggle("is-folded", on);
    // 방금 × 를 눌렀으면 마우스가 칸 위에 있어도 일단 접힌 모습을 보여 줌 (마우스가 나갔다 오면 다시 호버로 펼쳐짐)
    if (on) { idx.classList.add("no-peek"); closeBtn.blur(); }
    closeBtn.setAttribute("aria-label", on ? "작업 정보 고정해서 펼치기" : "작업 정보 접기");
    closeBtn.setAttribute("aria-expanded", String(!on));
    try { localStorage.setItem("wkFold", on ? "1" : "0"); } catch (_) {}
    setTimeout(drawAll, 520);
  };
  closeBtn.addEventListener("click", () => fold(!document.body.classList.contains("is-folded")));
  rail.addEventListener("click", () => fold(false));
  try {
    if (localStorage.getItem("wkFold") === "1") {
      document.body.classList.add("is-init");
      fold(true); idx.classList.remove("no-peek");
      requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("is-init")));
    }
  } catch (_) {}
})();

/* round 13 : Banner 목록 — 시리즈 줄을 누르면 팝업으로 크게 (← → 로 같은 시리즈 배너 넘기기, Esc 닫기) */
(() => {
  const heads = [...document.querySelectorAll(".bn-row__head")];
  if (!heads.length) return;
  const lb = document.createElement("div");
  lb.className = "bn-lb"; lb.hidden = true;
  lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "배너 크게 보기");
  lb.innerHTML = `<div class="bn-lb__top"><p class="bn-lb__title"></p><p class="bn-lb__meta"></p>
      <button class="bn-lb__x" type="button" aria-label="닫기"><i></i><i></i></button></div>
    <div class="bn-lb__stage"><button class="bn-lb__nav bn-lb__nav--prev" type="button" aria-label="이전 배너">←</button>
      <img alt="" /><button class="bn-lb__nav bn-lb__nav--next" type="button" aria-label="다음 배너">→</button></div>
    <div class="bn-lb__thumbs"></div>`;
  document.body.appendChild(lb);
  const $ = (s) => lb.querySelector(s);
  const img = $(".bn-lb__stage img"), title = $(".bn-lb__title"), meta = $(".bn-lb__meta"), strip = $(".bn-lb__thumbs");
  const prev = $(".bn-lb__nav--prev"), next = $(".bn-lb__nav--next");
  let list = [], k = 0, opener = null;
  const show = (i) => {
    k = i;
    const it = list[k];
    img.src = it.src; img.alt = it.alt;
    meta.textContent = `${it.w}×${it.h} · ${k + 1} / ${list.length}`;
    prev.disabled = k === 0; next.disabled = k === list.length - 1;
    strip.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", String(j === k)));
  };
  const open = (btn) => {
    opener = btn;
    const gal = document.getElementById(btn.getAttribute("aria-controls"));
    list = [...gal.querySelectorAll("img")].map((im) => ({ src: im.getAttribute("src"), alt: im.alt, w: im.getAttribute("width"), h: im.getAttribute("height") }));
    title.textContent = btn.querySelector(".bn-row__title").textContent;
    strip.innerHTML = list.map((it, j) => `<button type="button" aria-label="${j + 1} / ${list.length}"><img src="${it.src}" alt="" /></button>`).join("");
    strip.querySelectorAll("button").forEach((b, j) => b.addEventListener("click", () => show(j)));
    lb.hidden = false; document.body.classList.add("bn-lb-on");
    show(0);
    $(".bn-lb__x").focus();
  };
  const close = () => { lb.hidden = true; document.body.classList.remove("bn-lb-on"); opener?.focus(); };
  heads.forEach((b) => b.addEventListener("click", () => open(b)));
  $(".bn-lb__x").addEventListener("click", close);
  prev.addEventListener("click", () => k > 0 && show(k - 1));
  next.addEventListener("click", () => k < list.length - 1 && show(k + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("bn-lb__stage")) close(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") { e.stopImmediatePropagation(); e.preventDefault(); if (k < list.length - 1) show(k + 1); }
    else if (e.key === "ArrowLeft") { e.stopImmediatePropagation(); e.preventDefault(); if (k > 0) show(k - 1); }
  }, true);
})();
