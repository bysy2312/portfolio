/* Shared: logo + GNB */
(() => {
  const file = location.pathname.split("/").pop() || "index.html";
  const isHome = file === "index.html";
  const isWork = file.startsWith("work-");
  const here = isWork ? "works.html" : file;

  const KICK = ["Look,", "See,", "Yes."]; // "Look, See, Yes." on home, initials elsewhere
  const logo = document.querySelector(".logo");
  if (logo) {
    const last = KICK.length - 1;
    const parts = KICK.map((w, i) =>
      `<b class="lg-i">${w[0]}</b><span class="lg-m${i === last ? " lg-m--end" : ""}"><span class="lg-t">${(w.slice(1) + (i === last ? "" : " ")).replace(/ /g, "&nbsp;")}</span></span>`);
    logo.innerHTML = parts.join("");
    logo.setAttribute("aria-label", "Look, See, Yes. — 홈으로");
    logo.href = "index.html";
    logo.classList.add(isHome ? "is-full" : "is-short");
    const measure = () => logo.querySelectorAll(".lg-m").forEach((m) => {
      m.style.setProperty("--w", `${m.firstElementChild.scrollWidth}px`);
    });
    // Lock width on home to avoid hover flicker
    const lock = () => { if (isHome) { logo.style.minWidth = ""; logo.style.minWidth = `${logo.scrollWidth}px`; } };
    measure(); lock();
    document.fonts?.ready.then(() => { measure(); lock(); logo.classList.add("is-ready"); });
  }

  const aside = document.querySelector(".layers");
  if (!aside) return;
  const ITEMS = [
    ["index.html", "Home", "홈"],
    ["about.html", "About", "소개"],
    ["works.html", "Works", "작업"],
  ];
  const WORKS = [
    ["work-yeolnayo.html", "열나요"],
    ["work-piccha.html", "Piccha"],
    ["work-bebedepino.html", "베베드피노"],
    ["work-banner.html", "Banner"],
  ];
  const label = { "index.html": "Home", "about.html": "About", "works.html": "Works", "contact.html": "Contact" }[here] || "Home";
  const railText = label;

  const item = (href, en, ko, cls = "") =>
    `<a class="gnb__item ${cls}" href="${href}"${href === here ? ' aria-current="page"' : ""}><span class="gnb__en">${en}</span><i class="gnb__line"></i></a>`;

  const sub = here === "works.html"
    ? `<div class="gnb__sub">${WORKS.map(([h, n]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ""}><span>${n}</span><i class="gnb__line"></i></a>`).join("")}</div>`
    : "";

  aside.innerHTML = `
    <button class="gnb__rail" type="button" aria-label="메뉴 열기" aria-expanded="false">
      <span class="gnb__plus" aria-hidden="true"></span>
      <span class="gnb__label">${railText}</span>
    </button>
    <div class="gnb__panel">
      <button class="gnb__close" type="button" aria-label="메뉴 닫기"></button>
      <nav class="gnb__nav" aria-label="사이트 메뉴">
        ${ITEMS.map(([h, en, ko]) => item(h, en, ko) + (h === "works.html" ? sub : "")).join("")}
      </nav>
      <div class="gnb__bottom">
        <p class="gnb__meta"><a href="tel:+821051175170">010-5117-5170</a><a href="mailto:bysy2312@gmail.com">bysy2312@gmail.com</a></p>
        <p class="gnb__lang"><button type="button" class="gnb__lang-btn" data-lang-toggle aria-label="Language: 한국어 — switch to English">KO</button></p>
        <p class="gnb__big" aria-hidden="true">Look, See, Yes.</p>
      </div>
    </div>`;
  aside.classList.add("gnb");
  aside.setAttribute("aria-label", "사이트 메뉴");

  const rail = aside.querySelector(".gnb__rail");
  const set = (open) => { aside.classList.toggle("is-open", open); rail.setAttribute("aria-expanded", String(open)); };
  // Close button collapses even while hovered; re-opens on next hover
  const shown = () => aside.classList.contains("is-open") || aside.matches(":hover") || aside.matches(":focus-within");
  // Mobile: rail toggles a full-screen menu (no hover)
  const mobile = window.matchMedia("(max-width: 820px)");
  const mSet = (open) => { set(open); document.body.classList.toggle("is-m-menu", open); };
  aside.querySelector(".gnb__close").addEventListener("click", (e) => { e.stopPropagation(); mSet(false); rail.focus(); });
  aside.querySelectorAll(".gnb__panel a").forEach((a) => a.addEventListener("click", () => { if (mobile.matches) mSet(false); }));
  mobile.addEventListener("change", () => mSet(false));
  const onScroll = () => document.body.classList.toggle("is-m-scrolled", mobile.matches && scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  rail.addEventListener("click", (e) => {
    if (!mobile.matches) return;
    e.stopImmediatePropagation(); mSet(!aside.classList.contains("is-open"));
    if (aside.classList.contains("is-open")) aside.querySelector(".gnb__close").focus();
  });
  rail.addEventListener("click", () => {
    if (shown() && !aside.classList.contains("is-shut")) {
      set(false); aside.classList.add("is-shut"); rail.blur();
    } else {
      aside.classList.remove("is-shut"); set(true);
    }
  });
  aside.addEventListener("mouseleave", () => aside.classList.remove("is-shut"));
  document.addEventListener("pointerdown", (e) => { if (!aside.contains(e.target)) mSet(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") mSet(false); });
})();

/* Show scrollbars only while scrolling */
(() => {
  const timers = new WeakMap();
  document.addEventListener("scroll", (e) => {
    const el = e.target === document ? document.documentElement : e.target;
    if (!el.classList) return;
    el.classList.add("is-scrolling");
    clearTimeout(timers.get(el));
    timers.set(el, setTimeout(() => el.classList.remove("is-scrolling"), 900));
  }, { capture: true, passive: true });
})();
