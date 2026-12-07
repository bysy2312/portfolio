/* [시안 2026-12-06] 모바일 메뉴 (900px 이하) — 레퍼런스 dmcg.co 모바일 동작을 재서 새로 작성
   - 위 왼쪽 ≡ / 위 오른쪽 작업 아이콘 (44×44, 위 16px · 옆 22px). 열리면 같은 자리 아이콘이 X로 바뀜 (흐림 4px · 80% → 또렷)
   - 누르면 위에서 반투명 흰 트레이(위·좌우 8px, 둥글기 22px, 흰색 70% + 흐림 14px)가 내려옴
       열기 0.6초 (투명 0→1, 위 6px → 0, 98% → 100%) / 닫기 0.34초 (0.08초 뒤)
   - 트레이 안 항목은 위에서 하나씩 (흐림 8px · 위 4px → 0, 0.7초, 0.1 + 0.04×순서 초 뒤)
   - 메뉴: Projects · Catalog 큰 아이콘 / Console · About · Contact 줄 / 아래 SNS · 소리 · Made in
   - 작업: 커버 썸네일 가로로 넘기기 → 누르면 상세페이지
   - 트레이 아래 화면은 흐려지고(위쪽일수록 진하게) 누르면 닫힘 */
(() => {
  const mq = matchMedia("(max-width: 900px)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const here = location.pathname.split("/").pop() || "index.html";
  const WORKS = [
    { id: "yeolnayo", name: "열나요", href: "sian_1206/work-yeolnayo-v2.html", img: "images/catalog/yeolnayo/01_cover.webp" },
    { id: "piccha", name: "Piccha", href: "sian_1206/work-piccha.html", img: "images/catalog/piccha/01_overview.webp" },
    { id: "bebedepino", name: "베베드피노", href: "sian_1206/work-bebedepino.html", img: "images/catalog/bebedepino/01_overview.webp" },
  ];
  const ICON = {
    menu: '<svg viewBox="0 0 24 17" aria-hidden="true"><path d="M0 .5h24M0 8.5h24M0 16.5h24"/></svg>',
    works: '<svg viewBox="0 0 28 18" aria-hidden="true"><rect x="9" y=".5" width="10" height="16.5" rx="1.5"/><path d="M27.5 .8h-2.8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2.8M.5 .8h2.8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H.5"/></svg>',
    close: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M6 6l18 18M24 6L6 24"/></svg>',
    bigWorks: '<svg viewBox="0 0 66 43" aria-hidden="true"><rect x="20" y=".5" width="26" height="42" rx="1.5"/><path d="M65.5 .5h-9a2 2 0 0 0-2 2v38a2 2 0 0 0 2 2h9M.5 .5h9a2 2 0 0 1 2 2v38a2 2 0 0 1-2 2h-9"/></svg>',
    bigCatalog: '<svg viewBox="0 0 64 45" aria-hidden="true"><rect x=".5" y=".5" width="27.4" height="17.5" rx="1"/><rect x="35.7" y=".5" width="27.4" height="17.5" rx="1"/><rect x=".5" y="27" width="27.4" height="17.5" rx="1"/><rect x="35.7" y="27" width="27.4" height="17.5" rx="1"/></svg>',
  };

  const wrap = document.createElement("div");
  wrap.className = "sm";
  wrap.innerHTML = `
    <button type="button" class="sm__toggle sm__toggle--menu" aria-label="메뉴 열기" aria-expanded="false" aria-controls="smTray">
      <span class="sm__icon" data-shown="true">${ICON.menu}</span><span class="sm__icon sm__icon--close" data-shown="false">${ICON.close}</span>
    </button>
    <button type="button" class="sm__toggle sm__toggle--works" aria-label="작업 열기" aria-expanded="false" aria-controls="smTray">
      <span class="sm__icon" data-shown="true">${ICON.works}</span><span class="sm__icon sm__icon--close" data-shown="false">${ICON.close}</span>
    </button>
    <div class="sm__backdrop" hidden></div>
    <div class="sm__tray" id="smTray" hidden></div>`;
  document.body.appendChild(wrap);
  const [btnMenu, btnWorks] = wrap.querySelectorAll(".sm__toggle");
  const backdrop = wrap.querySelector(".sm__backdrop");
  const tray = wrap.querySelector(".sm__tray");

  const menuHTML = () => `
    <div class="sm__panel sm__panel--menu">
      <div class="sm__views">
        <button type="button" class="sm__view sm__in" data-go="works">${ICON.bigWorks}<span class="sm__label">Projects</span></button>
        <a class="sm__view sm__in" href="sian_1206/catalog.html"${here === "catalog.html" ? ' aria-current="page"' : ""}>${ICON.bigCatalog}<span class="sm__label">Catalog</span></a>
      </div>
      <ul class="sm__links">
        <li class="sm__in"><a href="sian_1206/index.html"${here === "index.html" ? ' aria-current="page"' : ""}><span class="sm__label">Console</span></a></li>
        <li class="sm__in"><button type="button" data-go="about"><span class="sm__label">About</span></button></li>
        <li class="sm__in"><a href="mailto:bysy2312@gmail.com"><span class="sm__label">Contact</span></a></li>
      </ul>
      <div class="sm__footer sm__in">
        <span class="sm__social"><a href="#">Instagram</a><a href="#">LinkedIn</a><a href="#">Behance</a></span>
        <span></span>
        <span>Made in Seoul</span>
      </div>
    </div>`;
  const worksHTML = () => `
    <div class="sm__panel sm__panel--works">
      <div class="sm__works">
        ${WORKS.map((w) => `<a class="sm__work sm__in" href="${w.href}"${here.startsWith(`work-${w.id}`) ? ' aria-current="page"' : ""}><span class="sm__work-art"><img src="${w.img}" alt="" decoding="async"></span><span class="sm__work-name">${w.name}</span></a>`).join("")}
      </div>
    </div>`;

  let openKind = null, tl = null;
  function icons() {
    [[btnMenu, "menu"], [btnWorks, "works"]].forEach(([b, k]) => {
      const on = openKind === k;
      b.setAttribute("aria-expanded", String(on));
      b.setAttribute("aria-label", `${k === "menu" ? "메뉴" : "작업"} ${on ? "닫기" : "열기"}`);
      const [a, x] = b.querySelectorAll(".sm__icon");
      a.dataset.shown = String(!on); x.dataset.shown = String(on);
    });
    btnWorks.toggleAttribute("data-away", openKind === "menu");
  }
  function fill(kind) {
    tray.innerHTML = kind === "menu" ? menuHTML() : worksHTML();
    tray.style.height = `${tray.firstElementChild.offsetHeight}px`;
    const items = tray.querySelectorAll(".sm__in");
    if (reduce) return;
    gsap.fromTo(items, { opacity: 0, filter: "blur(8px)", y: (i, el) => (el.classList.contains("sm__work") ? 0 : -4), x: (i, el) => (el.classList.contains("sm__work") ? 12 : 0) },
      { opacity: 1, filter: "blur(0px)", x: 0, y: 0, duration: 0.7, ease: "expo.out", delay: (i) => 0.1 + 0.04 * i, clearProps: "filter" });
  }
  function open(kind) {
    if (openKind === kind) return close();
    const swap = !!openKind;
    openKind = kind; icons();
    document.documentElement.classList.add("sm-open");
    tl?.kill();
    tray.hidden = false; backdrop.hidden = false;
    if (swap) {
      const from = tray.offsetHeight;
      fill(kind);
      const to = tray.offsetHeight;
      if (!reduce) gsap.fromTo(tray, { height: from }, { height: to, duration: 0.55, ease: "expo.out" });
      return;
    }
    fill(kind);
    if (reduce) { gsap.set([tray, backdrop], { opacity: 1 }); return; }
    tl = gsap.timeline()
      .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.out" }, 0)
      .fromTo(tray, { opacity: 0, y: -6, scale: 0.98, "--tray-blur": "0px" }, { opacity: 1, y: 0, scale: 1, "--tray-blur": "14px", duration: 0.6, ease: "expo.out" }, 0);
    window.sfx?.play("click");
  }
  function close() {
    if (!openKind) return;
    openKind = null; icons();
    document.documentElement.classList.remove("sm-open");
    tl?.kill();
    const done = () => { tray.hidden = true; backdrop.hidden = true; tray.innerHTML = ""; };
    if (reduce) return done();
    tl = gsap.timeline({ onComplete: done })
      .to(tray, { opacity: 0, y: -6, scale: 0.98, "--tray-blur": "0px", duration: 0.34, delay: 0.08, ease: "power2.inOut" }, 0)
      .to(backdrop, { opacity: 0, duration: 0.34, delay: 0.08 }, 0);
  }
  btnMenu.addEventListener("click", () => open("menu"));
  btnWorks.addEventListener("click", () => open("works"));
  backdrop.addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  tray.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]")?.dataset.go;
    if (go === "works") open("works");
    if (go === "about") { close(); document.querySelector(".sg [data-about]")?.click(); }
  });
  mq.addEventListener("change", (e) => { if (!e.matches) close(); });

  // 아이콘 색 = 가운데 제목과 같게 (상세페이지는 바탕 밝기 따라 흰/검정, 메인·카탈로그는 반전 방식)
  const title = document.querySelector(".sg__title"), sg = document.querySelector(".sg");
  let raf = 0;
  function ink() {
    raf = 0;
    if (!title || !mq.matches) return;
    const c = getComputedStyle(title).color, blend = getComputedStyle(sg).mixBlendMode;
    [btnMenu, btnWorks].forEach((b) => { b.style.color = c; b.style.mixBlendMode = blend; });
  }
  const tick = () => { if (!raf) raf = requestAnimationFrame(ink); };
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  addEventListener("load", tick);
  setInterval(tick, 500); // 제목 색은 다른 스크립트가 바꾸므로 가끔 다시 맞춤
  tick();
})();
