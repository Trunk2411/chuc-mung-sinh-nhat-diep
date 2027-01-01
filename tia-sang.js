// Luồng hạt sáng lao ra từ giữa màn hình, phía sau hộp quà.
// Dùng chung cho mọi màn: aim(khung) đặt tâm sáng, không có khung thì lấy giữa màn hình.
window.TiaSang = () => {
  "use strict";
  const cv = document.createElement("canvas");
  cv.className = "warp";
  cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const g = cv.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TONES = ["#FF3D8F", "#FF8FC0", "#FFD9A0", "#FFFFFF", "#FF5A5A", "#B98CFF"];
  const DEPTH = 900;
  let anchor = null, timer, w = 0, h = 0, raf = 0, prev = 0, speed = 1.3, goal = 1.3;
  const fresh = (p, z) => {
    const a = Math.random() * 2 * Math.PI, r = 60 + Math.random() * 460;
    return Object.assign(p, { x: Math.cos(a) * r, y: Math.sin(a) * r, z, c: TONES[Math.random() * TONES.length | 0], s: .6 + Math.random() * 1.5 });
  };
  const dust = Array.from({ length: 130 }, () => fresh({}, Math.random() * DEPTH + 40));
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * d; cv.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    if (still) draw(0);
  };
  const draw = dt => {
    const r = anchor && anchor.isConnected ? anchor.getBoundingClientRect() : { left: 0, top: 0, width: w, height: h * .8 };
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    speed += (goal - speed) * .05 * dt;
    g.clearRect(0, 0, w, h);
    g.lineCap = "round";
    for (const p of dust) {
      p.z -= speed * dt;
      if (p.z < 40) fresh(p, DEPTH);
      const f = 380 / p.z, tail = 380 / (p.z + 7 + speed * 7);
      const x = cx + p.x * f, y = cy + p.y * f;
      if (x < -60 || x > w + 60 || y < -60 || y > h + 60) { fresh(p, DEPTH); continue; }
      g.globalAlpha = Math.min(1, (DEPTH - p.z) / 260) * .85;
      g.strokeStyle = p.c;
      g.lineWidth = Math.min(4, p.s * f * .9);
      g.beginPath();
      g.moveTo(cx + p.x * tail, cy + p.y * tail);
      g.lineTo(x, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  const frame = now => {
    draw(Math.min(now - prev, 50) / 16.7);
    prev = now;
    raf = requestAnimationFrame(frame);
  };
  size();
  addEventListener("resize", size);
  if (!still) raf = requestAnimationFrame(t => { prev = t; frame(t); });
  return {
    aim(el) { anchor = el; cv.classList.toggle("dim", !el); if (still) draw(0); },
    burst() { goal = 15; clearTimeout(timer); timer = setTimeout(() => { goal = 1.3; }, 900); },
  };
};
