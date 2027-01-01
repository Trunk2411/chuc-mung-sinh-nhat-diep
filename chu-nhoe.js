// Chữ nhoè đi quanh con trỏ (hoặc ngón tay) rồi nét lại khi rời đi.
// Tiêu đề nhoè theo từng chữ cái, chữ nhỏ và lá thư nhoè theo từng từ.
window.ChuNhoe = () => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const TEXT = "main h1, main .tease, main .date, main .letter p";
  let at = null, raf = 0, hot = new Set();

  const bit = (cls, text) => {
    const s = document.createElement("span");
    s.className = cls;
    s.textContent = text;
    return s;
  };
  // Tách chữ một lần; nội dung đổi thì lần sau tách lại
  const split = el => {
    if (el.querySelector(".blr")) return;
    const big = el.tagName === "H1";
    if (big) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    for (const n of nodes) {
      const out = n.data.normalize("NFC").split(/(\s+)/).filter(Boolean).map(w => {
        if (!w.trim()) return w;
        if (!big) return bit("blr", w);
        const word = bit("blr-w", "");
        word.append(...Array.from(w, c => bit("blr", c)));
        return word;
      });
      n.replaceWith(...out);
    }
  };
  const draw = () => {
    raf = 0;
    const now = new Set();
    if (at) for (const el of document.querySelectorAll(TEXT)) {
      const r = el.getBoundingClientRect(), font = parseFloat(getComputedStyle(el).fontSize);
      const big = el.tagName === "H1", reach = Math.max(big ? font * 1.15 : font * 3.2, 48);
      if (at.x < r.left - reach || at.x > r.right + reach || at.y < r.top - reach || at.y > r.bottom + reach) continue;
      split(el);
      for (const s of el.querySelectorAll(".blr")) {
        const b = s.getBoundingClientRect();
        // khoảng cách tới mép gần nhất của chữ
        const dx = Math.max(b.left - at.x, 0, at.x - b.right), dy = Math.max(b.top - at.y, 0, at.y - b.bottom);
        const k = 1 - Math.hypot(dx, dy) / reach;
        if (k <= 0) continue;
        s.style.filter = `blur(${(k * font * (big ? .13 : .24)).toFixed(1)}px)`;
        now.add(s);
      }
    }
    for (const s of hot) if (!now.has(s)) s.style.filter = "";
    hot = now;
  };
  const ask = p => { at = p; if (!raf) raf = requestAnimationFrame(draw); };
  addEventListener("pointermove", e => ask({ x: e.clientX, y: e.clientY }), { passive: true });
  addEventListener("pointerdown", e => ask({ x: e.clientX, y: e.clientY }), { passive: true });
  // Nhấc ngón tay hoặc chuột ra khỏi trang thì nét lại
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, e => { if (e.pointerType !== "mouse") ask(null); });
  document.documentElement.addEventListener("pointerleave", () => ask(null));
};
