/* =========================================================
   KO / EN 전환 (round 9) — SDF 처럼 GNB 아래 KO · EN
   한국어 문구 → 영어 사전으로 글자만 바꿔 끼움 (원래 글은 기억해 두었다가 KO 로 되돌림)
   선택은 localStorage 'lang' 에 저장 → 다른 페이지로 가도 유지
   ========================================================= */
(() => {
  // 정확히 일치하는 문구
  const D = {
    // 공통
    "연락하기": "Contact", "소": "S", "연락하기 →": "Contact →", "속성": "Properties", "작업": "Works", "소개": "About", "홈": "", "메뉴": "",
    "검색": "Search", "작업 검색": "Search works", "찾는 작업이 없어요.": "No works found.", "찾는 항목이 없어요.": "Nothing found.",
    "메뉴 열기": "Open menu", "사이트 메뉴": "Site menu", "주 메뉴": "Main menu", "함께 작업 중": "Working together", "선택한 요소 정보": "Selected item",
    "Look, See, Yes. — 홈으로": "Look, See, Yes. — Home",
    // 작업 이름 · 한 줄 소개
    "열나요": "Yeolnayo", "베베드피노": "Bebe de Pino",
    "아이 발열 관리 앱 리디자인": "Fever-care app redesign for kids", "아이 발열 기록 앱": "Kids' fever log app",
    "가챠 탐색 · 교환 앱": "Gacha discovery & trading app", "가챠 플랫폼 앱": "Gacha platform app",
    "아동복 브랜드 웹 리뉴얼": "Kidswear brand web renewal", "브랜드 웹사이트 리뉴얼": "Brand website renewal",
    "GFA 배너": "GFA banners", "SOYJOY · mmsi 광고 배너": "SOYJOY · mmsi ad banners", "Banner 대표 이미지": "Banner cover",
    "SOYJOY GFA 캠페인 4개와 mmsi 잠옷 Meta 광고 3개, 시리즈별로 묶은 배너": "Four SOYJOY GFA campaigns and three mmsi pajama Meta ads, grouped by series", "Meta 광고 배너": "Meta ad banners", "캠페인 4개의 GFA 배너": "GFA banners for four campaigns",
    "Google Play 리뷰 9,901건을 읽고 문제를 세 가지로 좁힌 발열 기록 앱": "A fever log app shaped by reading 9,901 Google Play reviews down to three problems",
    "가챠 탐색부터 교환·중고 거래까지 한 흐름으로 묶은 앱": "One flow from finding gacha to trading and reselling",
    "브랜드 이야기와 룩북을 쇼핑 흐름 안에 녹인 아동복 웹": "A kidswear site that weaves brand story and lookbook into shopping",
    "버라이어티팩 · 썸머 세일 · 신규 유입 · 피드, 캠페인 4개의 GFA 배너": "GFA banners for four campaigns: Variety Pack, Summer Sale, New Customers, Feed",
    "깃털 잠옷 · 커플잠옷 · 여름잠옷 후기, 잠옷 Meta 광고 배너": "Meta ad banners for pajamas: Feather, Couple, Summer Review",
    "전체": "All", "분류": "Category",
    // 홈
    "보고,": "at a glance,", "알고,": "you get it,", "손이 먼저 움직이게.": "and your hand moves first.", "화면은,": "A screen", "설명이 필요 없게,": "should need no manual,", "손이 먼저 알게.": "so your hand knows first.",
    "리뷰 · 인터뷰 · 커뮤니티": "Reviews · Interviews · Community", "문제 정의 · 구조 · 문구": "Problem · Structure · Copy", "UI · 디자인 시스템": "UI · Design system",
    "사용자의 작은 불편을 리뷰와 인터뷰에서 읽어 내요.": "I read small frustrations in reviews and interviews.",
    "불편이 생긴 이유를 찾고, 화면 구조와 문구로 고쳐요.": "I find why they happen and fix them with structure and copy.",
    "찾은 이유를 화면 구조와 디자인 시스템에 담아, 설명 없이도 쓰이게 만들어요.": "I build those reasons into layouts and a design system, so screens work without explanation.",
    "문손잡이처럼, 사용자가 망설이지 않고 다음 화면으로 넘어가도록 돕는 디자이너예요.": "Like a door handle, I help users move to the next screen without hesitating.",
    "“디자인에 이유 없는 부분은 없다.” 그날부터 모든 요소에 이유를 붙이는 습관이 생겼어요.": "“No part of a design is without a reason.” Since that day, I\u00a0give every element a reason.",
    "— 소연": "— Soyeon", "메모 #01": "Memo #01",
    "열나요에서는 Google Play 리뷰 9,901건을 읽으며 문제를 세 가지로 좁혔어요.": "For Yeolnayo, I read 9,901 Google Play reviews and narrowed them to three problems.",
    "보기 좋은 것보다": "Useful first,", "쓰기 좋은 것을 먼저!": "pretty second!", "소개 더 보기 →": "More about me →",
    "왜?를 묻고,": "Ask why,", "답은 화면으로!": "answer with screens!",
    "왜?": "Why?", "읽고!": "Read!", "고치고!": "Fix!", "저장!": "Save!", "이유 있음!": "There's a reason!", "쓰기 좋게!": "Make it usable!", "왜 이렇게?": "Why like this?",
    "캔버스": "Canvas", "작업 목록": "Works list",
    // 소개
    "2년": "2 years", "작은 불편을 읽어 내요": "Reading small frustrations", "리서치 · 문제 정의 · UI": "Research · Problem definition · UI",
    "작은 불편을 읽어 내고,": "I read small frustrations", "쓰기 좋은 화면": "and save them as screens", "으로 저장합니다.": " that just work.",
    "사용자의 작은 불편에서 출발해, 리서치와 인터뷰로 이유를 찾고, 그 이유를 화면 하나하나에 담아내요.": "I start from small user frustrations, find the reasons through research and interviews, and put them into every screen.",
    "열나요에서는 Google Play 리뷰 9,901건을 읽으며 문제를 세 가지로 좁혔고,": "For Yeolnayo, I narrowed 9,901 Google Play reviews to three problems,", "찾은 이유를 화면 구조·문구·디자인 시스템까지 이어서 설계했어요.": "and carried the reasons through layout, copy and the design system.",
    "동의대학교 디자인조형학과": "Dong-eui University, Dept. of Design", "부산": "Busan",
    "전주여자고등학교 인문계열": "Jeonju Girls' High School, Humanities", "전주": "Jeonju",
    "GTQ일러스트 1급": "GTQ Illustration, Level 1", "GTQ그래픽기술자격 1급": "GTQ Graphic Technology, Level 1", "한국생산성본부": "Korea Productivity Center",
    "디브이컴퍼니": "DV Company", "쇼핑몰팀 · 주임 (팀장 직무대행)": "E-commerce team · Assistant Manager (Acting Team Lead)",
    "디자인 총업무, 오픈마켓 및 스튜디오 관리,": "All design work, open-market & studio management,", "CS, 물류": "CS, logistics",
    "(주)아뮤즈": "Amuse Inc.", "UX/UI팀 · 인턴": "UX/UI team · Intern", "포스터, 아이콘, 배너, PPT 제작": "Posters, icons, banners, presentations",
    "UI 디자인 및 프로토타이핑": "UI design & prototyping", "AI 업무 활용 및 개발": "AI for work & development", "그래픽 디자인": "Graphic design",
    "반응형 페이지 퍼블리싱, 인터랙션 구현": "Responsive publishing, interactions",
    "SNS 숏폼 및 광고 영상 기획·편집, 모션 그래픽 제작": "Short-form & ad video planning/editing, motion graphics",
    "상": "High", "중": "Mid", "하": "Low", "숙련도 상": "Skill: high", "숙련도 중": "Skill: mid",
    "똑똑,": "Knock knock,", "함께 일할 사람을": "looking for someone", "찾고 계신가요?": "to work with?",
    "합류 또는 프로젝트 제안 문의가 있으시다면 편하게 메일 주세요!": "For a role or a project, feel free to email me!", "1–2일 이내에 꼭 답장드리겠습니다 :)": "I'll reply within 1–2 days :)",
    "메일 보내기 →": "Send email →", "이력서 보러가기 →": "View resume →", "이력서 다운로드 →": "Download resume →",
    "가벼운 디자인 이야기 커피챗이나, 포트폴리오 관련": "Casual design coffee chats and portfolio", "피드백도 환영합니다 :)": "feedback are welcome too :)",
    "\"이런 거 만들어 보고 싶은데": "\"I want to make something like this —", "소연": "Soyeon",
    "님이라면 어떻게 진행할 것 같아요?\" 같은 질문도 부담 없이 보내 주세요.": ", how would you approach it?\" Questions like that are welcome.",
    "답장은": "Replies", "1–2일 안에!": "within 1–2 days!",
    // 상세
    "작업 정보 펼치기": "Open work info", "한눈에 보고,": "One look,", "바로 끄덕이게!": "and you nod!", "배너 크게 보기": "Banner viewer", "닫기": "Close", "이전 배너": "Previous banner", "다음 배너": "Next banner", "작업 정보 접기": "Fold work info", "작업 정보 고정해서 펼치기": "Pin work info open", "목차": "Index",
    "버라이어티팩": "Variety Pack", "썸머 세일": "Summer Sale", "신규 유입": "New Customers", "피드 시리즈": "Feed Series",
    "깃털 잠옷 30%": "Feather Pajamas 30%", "커플잠옷 여름특가": "Couple Pajamas Summer Deal", "여름잠옷 정착": "Summer Pajama Review",
  };
  // 문장 안에 섞여 있는 낱말 (길이 긴 것부터)
  const PART = Object.entries({
    "이소연 UX/UI 포트폴리오": "Soyeon Lee UX/UI Portfolio", "이소연 프로필 사진": "Soyeon Lee profile photo", "열나요": "Yeolnayo", "베베드피노": "Bebe de Pino",
    "개요": "", "리서치": "", "정의": "", "디자인 시스템": "", "화면 설계": "", "검증 · 회고": "", "사용자 피드백": "",
    "정보와 목차": "info & index", "장표": "slides", "대표 화면": "cover", "배너": "banners", "소개": "About", "작업": "Works",
    "버라이어티팩": "Variety Pack", "썸머 세일": "Summer Sale", "신규 유입": "New Customers", "피드 시리즈": "Feed Series",
    "깃털 잠옷 30%": "Feather Pajamas 30%", "커플잠옷 여름특가": "Couple Pajamas Summer Deal", "여름잠옷 정착": "Summer Pajama Review",
    "GFA 배너": "GFA banners", "Meta 광고": "Meta ads",
  }).sort((a, b) => b[0].length - a[0].length);
  const HANGUL = /[가-힣]/;

  const tr = (s0) => {
    const s = s0.replace(/\u00a0/g, " "); // 줄바꿈 금지 띄어쓰기(아래 glue)는 사전 찾을 때 보통 띄어쓰기로
    const k = s.trim();
    if (!k || !HANGUL.test(k)) return null;
    if (k in D) return s.replace(k, D[k]);
    let out = s;
    for (const [ko, en] of PART) out = out.split(ko).join(en);
    if (out === s) return null; // 번역 없음 → 그대로 (NBSP 유지, glue 와 무한 반복 방지)
    return out.replace(/\s{2,}/g, " ");
  };
  window.T = (s) => (lang === "en" ? (tr(s) ?? s) : s);

  const texts = new Map(); // 글자 노드 → 원래 글
  const attrs = [];        // [요소, 속성, 원래 값]
  const ATTRS = ["alt", "aria-label", "placeholder", "title", "data-name", "data-desc", "data-type", "data-role"];
  let lang = "ko", obs = null, title0 = document.title;

  const doText = (n) => {
    if (texts.has(n) || n.parentElement?.closest("script, style")) return;
    const t = tr(n.nodeValue);
    if (t != null) { texts.set(n, n.nodeValue); n.nodeValue = t; }
  };
  const walk = (root) => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) doText(w.currentNode);
    [root, ...root.querySelectorAll("*")].forEach((el) => ATTRS.forEach((a) => {
      const v = el.getAttribute(a);
      const t = v && tr(v);
      if (t != null) { attrs.push([el, a, v]); el.setAttribute(a, t); }
    }));
  };

  // 키캡 메뉴 : 소|개 → A|b|o|u|t , 작|업 → W|o|r|k|s
  const keys0 = new Map();
  const doKeys = (en) => document.querySelectorAll(".menu .keys").forEach((k) => {
    if (!keys0.has(k)) keys0.set(k, k.innerHTML);
    if (!en) { k.innerHTML = keys0.get(k); return; }
    const word = /about/.test(k.getAttribute("href")) ? "About" : "Works";
    k.innerHTML = [...word].map((c) => `<kbd>${c}</kbd>`).join("");
  });

  const apply = (to) => {
    if (to === lang) return;
    lang = to;
    document.documentElement.lang = to;
    document.documentElement.classList.toggle("is-en", to === "en");
    if (to === "en") {
      doKeys(true); // 키캡을 먼저 바꿔야 원래 '소|개' 가 그대로 기억됨
      walk(document.body);
      document.title = tr(title0) ?? title0;
      obs = new MutationObserver((ms) => ms.forEach((m) => {
        if (m.type === "characterData") { texts.delete(m.target); doText(m.target); }
        else m.addedNodes.forEach(walk);
      }));
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    } else {
      obs?.disconnect(); obs = null;
      texts.forEach((v, n) => { n.nodeValue = v; }); texts.clear();
      attrs.forEach(([el, a, v]) => el.setAttribute(a, v)); attrs.length = 0;
      document.title = title0;
      doKeys(false);
    }
    setBtn();
    try { localStorage.setItem("lang", to); } catch (_) {}
    // 글자 폭이 바뀌었으니 로고 폭 · 목차 선 다시 계산
    [0, 120, 400].forEach((t) => setTimeout(() => window.dispatchEvent(new Event("resize")), t));
  };

  // SDF 처럼 버튼 하나 : 지금 언어를 보여 주고, 누르면 다른 언어로
  function setBtn() {
    document.querySelectorAll("[data-lang-toggle]").forEach((b) => {
      b.textContent = lang === "en" ? "EN" : "KO";
      b.setAttribute("aria-label", lang === "en" ? "Language: English — 한국어로 보기" : "언어: 한국어 — switch to English");
    });
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-lang-toggle]")) apply(lang === "en" ? "ko" : "en");
  });

  /* ---- 한국어 줄바꿈 다듬기 (round 39) ----------------------------------
     keep-all 은 띄어쓰기에서만 끊지만 '그 / 이유를', '세 / 가지로' 처럼
     한 글자 낱말이 줄 끝·줄 앞에 혼자 남음 → 그 띄어쓰기를 NBSP 로 바꿔 붙여 둠 */
  const G1 = /(^|[\s(“"'‘])([가-힣])\x20(?=[가-힣0-9A-Za-z])/g;   // 한 글자 + 뒷말
  const G2 = /([가-힣0-9A-Za-z])\x20([가-힣])(?=$|[.,!?)”"'’·])/g; // 앞말 + 한 글자로 끝
  const glueStr = (t) => t.replace(G1, "$1$2\u00a0").replace(G1, "$1$2\u00a0").replace(G2, "$1\u00a0$2");
  const glueNode = (n) => {
    if (!HANGUL.test(n.nodeValue) || n.parentElement?.closest("script, style, .sr-only")) return;
    const t = glueStr(n.nodeValue);
    if (t !== n.nodeValue) n.nodeValue = t;
  };
  const glueAll = (root) => {
    if (root.nodeType === 3) return glueNode(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) glueNode(w.currentNode);
  };
  glueAll(document.body);
  new MutationObserver((ms) => ms.forEach((m) => {
    if (m.type === "characterData") glueNode(m.target); else m.addedNodes.forEach(glueAll);
  })).observe(document.body, { childList: true, subtree: true, characterData: true });
  let saved = "ko";
  try { saved = localStorage.getItem("lang") || "ko"; } catch (_) {}
  setBtn();
  if (saved === "en") apply("en");
})();
