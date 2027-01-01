// Vệt pixel trơn một màu chạy theo chuột hoặc ngón tay, rồi mờ dần.
window.PixelChuot = color => {
  "use strict";
  if (!color || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas");
  cv.className = "pixels";
  cv.setAttribute("aria-hidden", "true");
  document.querySelector(".warp").after(cv);
  const g = cv.getContext("2d");
  const LIFE = 900;

  let w = 0, h = 0, cell = 12, raf = 0, last = null;
  const live = new Map();
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cell = w < 700 ? 10 : 12; // cỡ một pixel
    cv.width = w * d; cv.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    live.clear();
  };
  const frame = now => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = color;
    for (const [key, p] of live) {
      const t = (now - p.at) / LIFE;
      if (t >= 1) { live.delete(key); continue; }
      if (t < 0) continue;
      // mờ theo từng nấc cho ra chất pixel
      g.globalAlpha = Math.ceil((1 - t) * 5) / 5;
      g.fillRect(p.x * cell, p.y * cell, cell, cell);
    }
    g.globalAlpha = 1;
    raf = live.size ? requestAnimationFrame(frame) : 0;
  };
  const light = (x, y, wait) => {
    const key = x + "," + y, old = live.get(key), now = performance.now();
    if (old) { // rê lại ô đang sáng thì giữ ô đó lâu thêm
      if (now - old.at > LIFE * .2) old.at = Math.max(old.at, now - LIFE * .2);
      return;
    }
    live.set(key, { x, y, at: now + wait });
  };
  const move = e => {
    const from = last || { x: e.clientX, y: e.clientY };
    last = { x: e.clientX, y: e.clientY };
    const n = Math.ceil(Math.hypot(last.x - from.x, last.y - from.y) / (cell / 2)) || 1;
    for (let i = 1; i <= n; i++) {
      const x = Math.floor((from.x + (last.x - from.x) * i / n) / cell);
      const y = Math.floor((from.y + (last.y - from.y) * i / n) / cell);
      const isNew = !live.has(x + "," + y);
      light(x, y, 0);
      // thỉnh thoảng bắn thêm một ô bên cạnh cho vệt bớt thẳng
      if (isNew && Math.random() < .4) light(x + (Math.random() < .5 ? -1 : 1), y + (Math.random() * 3 | 0) - 1, 90);
    }
    if (!raf) raf = requestAnimationFrame(frame);
  };
  size();
  addEventListener("resize", size);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", e => { last = null; move(e); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { last = null; });
};
