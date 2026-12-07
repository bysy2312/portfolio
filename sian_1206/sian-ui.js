/* [시안 2026-12-06] 모든 시안 페이지 공용: About 겹창 + Contact 메일 알약 (dmcg.co/about 방식)
   - About: 지금 화면 위에 흐린 막을 덮고 가운데 400px 글 칸. 아래쪽 글은 흐리다가 올라오며 또렷해짐
   - Contact: 메뉴 옆에 메일 알약이 나오고 주소는 바로 복사됨. 주소를 누르면 메일 쓰기 */
(() => {
  const EMAIL = "bysy2312@gmail.com";

  /* ---------- About 내용 (피그마 자기소개서 · 이력서 · 경력기술서에서 옮김) ---------- */
  const row = (label, text, note = "") =>
    `<div class="sa-row"><p class="sa-row__label">${label}</p><div><p>${text}</p>${note ? `<p class="sa-row__note">${note}</p>` : ""}</div></div>`;
  const ABOUT = `
    <section class="sa-sec">
      <p class="sa-b">사용자가 망설이지 않는 화면을 만드는 UX/UI 디자이너 이소연이에요. 좋은 문손잡이가 밀지 당길지를 단숨에 알려 주듯, 설명 없이도 다음 화면으로 넘어가게 돕는 디자인을 하고 싶어요.</p>
      <p class="sa-b">2년 동안 쇼핑몰 운영 디자이너로 일하며 제품 기획과 촬영, 상세페이지, 후기에 따른 개선까지 맡았어요. 그래서 화면 하나가 사용자의 경험과 판매로 어떻게 이어지는지까지 함께 봐요.</p>
    </section>

    <section class="sa-sec sa-sec--gap">
      <h3 class="sa-h sa-b">작업 방식</h3>
      <p class="sa-b">대학 시절 "디자인에 이유 없는 부분은 없다"는 말을 들은 뒤로, 작업의 모든 요소에 이유를 붙이는 습관이 생겼어요. 그 이유는 사용자의 목소리에서 찾아요.</p>
      <p class="sa-b">기저귀 가방을 리디자인하며 불편은 정확히 찾았지만, 해결책이 실제로 쓰기 편한지 확인하지 않아 판매가 줄어든 적이 있어요. 그 뒤로 리서치와 검증에 가장 공을 들여요. 열나요 리디자인에서는 양육자를 직접 인터뷰하고 커뮤니티 반응과 경쟁 서비스를 분석해, 행동 패턴을 파악한 다음 방향을 잡았어요.</p>
    </section>

    <section class="sa-sec sa-sec--gap">
      <h3 class="sa-h sa-b">도구</h3>
      <p class="sa-b">Figma로 설계하고 프로토타이핑하며, HTML · CSS · JavaScript로 반응형 페이지와 인터랙션을 직접 퍼블리싱해요. 개발자와 같은 말로 이야기할 수 있도록요.</p>
      <p class="sa-b">Claude, Claude Code 같은 AI 도구로 리서치와 제작 속도를 높여요. 이 사이트도 AI 도구와 함께 직접 코드로 만들었어요.</p>
    </section>

    <section class="sa-card sa-b">
      <h3 class="sa-h">핵심 역량</h3>
      ${row("상세페이지", "상품 기획부터 촬영, 디자인까지 1인 전담.", "상세페이지 55개 · 스토어 4곳 · 클라이언트 15곳")}
      ${row("광고 소재", "네이버 GFA 배너를 지면 규격 4종에 맞춰 재구성.", "캠페인 27건")}
      ${row("브랜드", "달로티 캐리어 론칭. 로고와 제품부터 판매 페이지까지.", "BX · 2024")}
      ${row("이커머스 운영", "쇼핑몰팀에서 CS · 물류 · 재고까지 판매 흐름 전반을 경험.", "2023 – 2025")}
    </section>

    <section class="sa-sec">
      <p class="sa-b">작은 일을 꾸준히 쌓아 신뢰로 만드는 편이에요. 3년 9개월 동안 주 3회 블로그를 쓰며 검색 노출과 키워드를 공부했고, 월 방문자가 657명에서 1,682명으로 약 2.5배 늘었어요.</p>
      <p class="sa-b">디테일을 오래 붙잡는 버릇은 검토 시간을 먼저 정해 두는 걸로 다스려요. 중요한 일부터 우선순위를 정하고, 디테일은 정해 둔 시간 안에서 다듬어요.</p>
    </section>

    <section class="sa-card sa-b">
      <h3 class="sa-h">경력</h3>
      ${row("디브이컴퍼니", "쇼핑몰팀 주임 · 디자인. 팀장 공석 3개월 동안 직무대행으로 3명에서 5명으로 늘어난 팀의 일정과 신입 교육을 맡았어요.", "2023.09 – 2025.07")}
      ${row("(주)아뮤즈", "UX/UI 팀 인턴. 앱 아이콘과 클라이언트 회사 소개 PPT를 만들었어요.", "2022.01 – 2022.02")}
      <h3 class="sa-h sa-h--sub">학력 · 자격</h3>
      ${row("동의대학교", "디자인조형학과", "2019 – 2024")}
      ${row("GTQ 일러스트 1급", "한국생산성본부", "2020")}
      ${row("GTQ 그래픽 1급", "한국생산성본부", "2020")}
      <p class="sa-mail"><a href="mailto:${EMAIL}">${EMAIL}</a></p>
    </section>`;

  /* ---------- About 겹창 ---------- */
  const ov = document.createElement("div");
  ov.className = "sa";
  ov.id = "sianAbout";
  ov.hidden = true;
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", "소개");
  ov.innerHTML = `
    <div class="sa__scroll" data-lenis-prevent><div class="sa__col">${ABOUT}</div></div>
    <button type="button" class="sa__close" aria-label="소개 닫기">
      <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M0.35 0.35L13.6 13.6M13.6 0.35L0.35 13.6" /></svg>
    </button>`;
  document.body.appendChild(ov);
  const scroller = ov.querySelector(".sa__scroll");
  const blocks = [...ov.querySelectorAll(".sa-b")];
  const aboutBtns = [...document.querySelectorAll("[data-about]")];
  const lenis = () => window.sianLenis;

  // 아래쪽(화면 60% 아래)으로 갈수록 흐리게 → 올라오면 또렷 (레퍼런스)
  function focusBlocks() {
    const vh = innerHeight;
    for (const b of blocks) {
      const t = b.getBoundingClientRect().top;
      const k = Math.min(1, Math.max(0, (t - vh * 0.6) / (vh * 0.4)));
      b.style.filter = k > 0.01 ? `blur(${(k * 5).toFixed(2)}px)` : "";
      b.style.opacity = String(1 - k * 0.55);
    }
  }
  scroller.addEventListener("scroll", focusBlocks, { passive: true });
  addEventListener("resize", focusBlocks);

  let lastFocus = null;
  function setAbout(open) {
    if (open === !ov.hidden) return;
    aboutBtns.forEach((b) => b.setAttribute("aria-expanded", String(open)));
    if (open) {
      lastFocus = document.activeElement;
      setContact(false);
      ov.hidden = false;
      scroller.scrollTop = 0;
      focusBlocks();
      requestAnimationFrame(() => ov.classList.add("is-open"));
      lenis()?.stop();
      if (location.hash !== "#about") history.replaceState(null, "", location.pathname + location.search + "#about");
      ov.querySelector(".sa__close").focus({ preventScroll: true });
      window.sfx?.play("open");
    } else {
      ov.classList.remove("is-open");
      window.sfx?.play("close");
      setTimeout(() => { if (!ov.classList.contains("is-open")) ov.hidden = true; }, 350);
      if (!document.body.matches(".sian--console, .sian--catalog")) lenis()?.start();
      if (location.hash === "#about") history.replaceState(null, "", location.pathname + location.search);
      lastFocus?.focus?.({ preventScroll: true });
    }
  }
  aboutBtns.forEach((b) => b.addEventListener("click", () => setAbout(ov.hidden)));
  ov.querySelector(".sa__close").addEventListener("click", () => setAbout(false));
  // 글 칸 바깥(흐린 막)을 누르면 닫힘
  scroller.addEventListener("click", (e) => { if (!e.target.closest(".sa__col")) setAbout(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { setAbout(false); setContact(false); } });

  /* ---------- Contact 메일 알약 ---------- */
  const contactBtn = document.querySelector("[data-contact]");
  const pill = document.createElement("div");
  pill.className = "sc";
  pill.hidden = true;
  pill.innerHTML = `<span class="sc__surface"><a class="sc__mail" href="mailto:${EMAIL}">${EMAIL}</a><button type="button" class="sc__copy" aria-live="polite">Copy</button></span>`;
  document.body.appendChild(pill);
  const copyBtn = pill.querySelector(".sc__copy");
  async function copy() {
    try { await navigator.clipboard.writeText(EMAIL); copyBtn.textContent = "Copied"; setTimeout(() => { copyBtn.textContent = "Copy"; }, 1600); }
    catch { copyBtn.textContent = "Copy"; }
  }
  function place() {
    if (!contactBtn) return;
    const r = contactBtn.getBoundingClientRect();
    pill.style.left = `${Math.round(r.right + 18)}px`; // 상자 테두리(-10px) 바깥으로 8px
    pill.style.top = `${Math.round(r.top + r.height / 2)}px`;
  }
  function setContact(open) {
    if (!contactBtn || open === !pill.hidden) return;
    contactBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      place();
      pill.hidden = false;
      copyBtn.textContent = "Copy";
      requestAnimationFrame(() => pill.classList.add("is-open"));
      window.sfx?.play("click");
    } else {
      pill.classList.remove("is-open");
      setTimeout(() => { if (!pill.classList.contains("is-open")) pill.hidden = true; }, 300);
    }
  }
  contactBtn?.addEventListener("click", () => setContact(pill.hidden));
  copyBtn.addEventListener("click", copy);
  addEventListener("resize", place);
  document.addEventListener("click", (e) => {
    if (!pill.hidden && !e.target.closest(".sc, [data-contact]")) setContact(false);
  });

  if (location.hash === "#about") setAbout(true); // 주소로 바로 열기 (모든 준비가 끝난 뒤)
})();
