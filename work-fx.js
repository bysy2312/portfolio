/* 피그마 1920 좌표계를 화면 폭에 맞추는 배율 (--fz). 1920보다 넓으면 1(원래 크기) */
(function () {
  var root = document.documentElement;
  // 좌우 여백은 첫 .fx의 실제 padding에서 읽음 (기본 16px×2, 시안 베베드피노는 0)
  const padX = () => { const fx0 = document.querySelector(".fx"); if (!fx0) return 32; const c = getComputedStyle(fx0); return parseFloat(c.paddingLeft) + parseFloat(c.paddingRight); };
  function fit() { root.style.setProperty("--fz", Math.min(root.clientWidth - padX(), 1920) / 1920); }
  fit();
  document.addEventListener("DOMContentLoaded", fit);
  window.addEventListener("resize", fit);
})();
