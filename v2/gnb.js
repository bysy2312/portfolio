/* =========================================================
   사이트 공통 : 로고 + 왼쪽 GNB (12-15 밤 round 4)
   로고  — g-g-s 방식 : 홈에선 킥 문장이 다 보이고, 호버하거나 다른 페이지에선 머리글자만 선으로 이어짐
   GNB   — meaningof /story 방식 : 큰 메뉴 단어 세로로, 지금 페이지 옆에 선, 맨 아래 Contact
           평소엔 얇은 레일로 숨어 있다가 마우스를 올리면 패널이 나옴 (artono 의 + 레일)
   ========================================================= */
(() => {
  const file = location.pathname.split("/").pop() || "index.html";
  const isHome = file === "index.html";
  const isWork = file.startsWith("work-");
  const here = isWork ? "works.html" : file;

  /* ---------- 로고 ---------- */
  const KICK = ["Look,", "See,", "Yes."]; // 홈 : Look, See, Yes.  →  호버·다른 페이지 : L—S—Y (이소연 이니셜)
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
    // 홈 : 접혀도 호버 영역은 그대로 (접힘↔펼침 깜빡임 방지)
    const lock = () => { if (isHome) { logo.style.minWidth = ""; logo.style.minWidth = `${logo.scrollWidth}px`; } };
    measure(); lock();
    document.fonts?.ready.then(() => { measure(); lock(); logo.classList.add("is-ready"); });
  }

  /* ---------- GNB ---------- */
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
      <nav class="gnb__nav" aria-label="사이트 메뉴">
        ${ITEMS.map(([h, en, ko]) => item(h, en, ko) + (h === "works.html" ? sub : "")).join("")}
      </nav>
      <div class="gnb__bottom">
        <p class="gnb__meta"><a href="tel:+821051175170">010-5117-5170</a><a href="mailto:bysy2312@gmail.com">bysy2312@gmail.com</a></p>
        <p class="gnb__lang"><button type="button" class="gnb__lang-btn" data-lang-toggle aria-label="Language: 한국어 — switch to English">KO</button></p>
      </div>
    </div>`;
  aside.classList.add("gnb");
  aside.setAttribute("aria-label", "사이트 메뉴");

  const rail = aside.querySelector(".gnb__rail");
  const set = (open) => { aside.classList.toggle("is-open", open); rail.setAttribute("aria-expanded", String(open)); };
  // round 13 : 열려 보이는 상태(호버·클릭 모두)에서 × 를 누르면 접힘. 마우스가 나갔다 들어오면 다시 호버로 열림
  const shown = () => aside.classList.contains("is-open") || aside.matches(":hover") || aside.matches(":focus-within");
  rail.addEventListener("click", () => {
    if (shown() && !aside.classList.contains("is-shut")) {
      set(false); aside.classList.add("is-shut"); rail.blur();
    } else {
      aside.classList.remove("is-shut"); set(true);
    }
  });
  aside.addEventListener("mouseleave", () => aside.classList.remove("is-shut"));
  document.addEventListener("pointerdown", (e) => { if (!aside.contains(e.target)) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
})();

/* round 9 : 스크롤하는 동안만 스크롤바 보이기 */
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
