// Hộp quà 3D dựng bằng CSS 3D, không cần thư viện ngoài.
// HopQua(stage, soCham, khiCham) trả về { open, pause, resume, destroy, dots }
window.HopQua = (stage, count, onDot) => {
  "use strict";
  const S = 150, H = 118, LS = 164, LH = 34;      // thân hộp, nắp hộp
  const TOP = -38, LID_TOP = TOP - LH + 4;        // trục y hướng xuống
  const PERSP = 900, RAD = Math.PI / 180;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (cls, w, h, tf, parent) => {
    const e = document.createElement("div");
    e.className = cls;
    e.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;transform:${tf}`;
    parent.append(e);
    return e;
  };
  const root = document.createElement("div");
  root.className = "g-root";
  root.setAttribute("aria-hidden", "true");
  stage.append(root);

  // ---------- thân và nắp ----------
  const lit = [];
  const face = (cls, w, h, tf, n, parent) => lit.push([el("g-face " + cls, w, h, tf, parent), n]);
  const sides = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
  el("g-shadow", 300, 300, `translateY(${TOP + H + 1}px) rotateX(90deg)`, root);
  el("g-face g-floor", S, S, `translateY(${TOP + H}px) rotateX(90deg)`, root);
  sides.forEach((n, i) => face("g-side", S, H, `translateY(${TOP + H / 2}px) rotateY(${i * 90}deg) translateZ(${S / 2}px)`, n, root));

  const lid = document.createElement("div");
  lid.className = "g-lid";
  root.append(lid);
  sides.forEach((n, i) => face("g-rim", LS, LH, `translateY(${LID_TOP + LH / 2}px) rotateY(${i * 90}deg) translateZ(${LS / 2}px)`, n, lid));
  face("g-top", LS, LS, `translateY(${LID_TOP}px) rotateX(90deg)`, [0, -1, 0], lid);

  // ---------- nơ: mỗi vòng là một dải cong ghép từ nhiều đoạn ----------
  const loop = (turn, len, fat, lift, wide) => {
    const N = 13, pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N * 2 * Math.PI;
      const x = len * (1 - Math.cos(t)) / 2, y = -fat * Math.sin(t) * Math.sin(t / 2);
      const c = Math.cos(lift * RAD), s = Math.sin(lift * RAD);
      pts.push([x * c + y * s, y * c - x * s]);
    }
    for (let i = 0; i < N; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const a = Math.atan2(y2 - y1, x2 - x1);
      const seg = el("g-seg", Math.hypot(x2 - x1, y2 - y1) + 1.5, wide,
        `translateY(${LID_TOP - 5}px) rotateY(${turn}deg) translate3d(${(x1 + x2) / 2}px,${(y1 + y2) / 2}px,0) rotateZ(${a}rad) rotateX(90deg)`, lid);
      seg.style.background = `hsl(326 74% ${(41 + 15 * Math.abs(Math.cos(a - .5))).toFixed(1)}%)`;
    }
  };
  for (const t of [20, 200]) el("g-tail", 74, 20, `translateY(${LID_TOP - 2}px) rotateY(${t + 38}deg) translateX(40px) rotateX(90deg)`, lid);
  for (const t of [110, 290]) loop(t, 46, 20, 34, 20);
  for (const t of [20, 200]) loop(t, 74, 27, 24, 26);
  for (let i = 0; i < 4; i++) el("g-knot", 22, 20, `translateY(${LID_TOP - 13}px) rotateY(${20 + i * 90}deg) translateZ(11px)`, lid);
  el("g-knot", 22, 22, `translateY(${LID_TOP - 23}px) rotateY(20deg) rotateX(90deg)`, lid);

  // ---------- các chấm: vị trí trên hộp và hướng của mặt chứa nó ----------
  const b = S / 2 + 2, mid = TOP + H / 2;
  const SPOTS = [
    [[-44, mid + 6, b], [0, 0, 1]],
    [[b, mid + 24, 42], [1, 0, 0]],
    [[46, mid + 4, -b], [0, 0, -1]],
    [[-b, mid + 22, -40], [-1, 0, 0]],
    [[54, LID_TOP - 2, 54], [0, -1, 0]],
    [[44, mid + 34, b], [0, 0, 1]],
    [[-44, mid + 34, -b], [0, 0, -1]],
    [[b, mid - 4, -42], [1, 0, 0]],
  ];
  const spots = SPOTS.slice(0, count);
  const dots = spots.map((_, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "dot";
    d.setAttribute("aria-label", `Lời chúc ${i + 1}`);
    d.onclick = () => { if (!dragged) onDot(i, d); };
    // Dùng bàn phím: xoay mặt có chấm về phía trước
    d.onfocus = () => {
      if (!d.matches(":focus-visible")) return;
      const [nx, ny, nz] = spots[i][1];
      if (ny) return;
      const goal = -Math.atan2(nx, nz) / RAD + 18;
      aim = ry + ((goal - ry) % 360 + 540) % 360 - 180;
    };
    stage.append(d);
    return d;
  });

  // ---------- xoay ----------
  let ry = -28, rx = -24, vy = 0, aim = null, paused = false, dragged = false, grab = null, opened = false, size = 1, raf = 0, prev = 0;
  const turn = ([x, y, z]) => {
    const a = ry * RAD, c = rx * RAD;
    const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = z * Math.cos(a) - x * Math.sin(a);
    return [x1, y * Math.cos(c) - z1 * Math.sin(c), y * Math.sin(c) + z1 * Math.cos(c)];
  };
  const draw = () => {
    if (!opened) size = stage.clientHeight / 290; // mở rồi thì giữ nguyên cỡ hộp
    const k = size, drop = 20 * k;
    root.style.transform = `translateY(${drop}px) scale3d(${k},${k},${k}) rotateX(${rx}deg) rotateY(${ry}deg)`;
    for (const [e, n] of lit) {
      const [x, y, z] = turn(n);
      e.style.setProperty("--d", (.34 * (1 - Math.max(0, -.3 * x - .62 * y + .72 * z))).toFixed(3));
    }
    spots.forEach(([p, n], i) => {
      const [x, y, z] = turn(p).map(v => v * k), f = PERSP / (PERSP - z), front = turn(n)[2];
      const on = front > .14 && !(opened && n[1]); // nắp mở thì ẩn chấm trên nắp
      dots[i].style.transform = `translate(${(x * f).toFixed(1)}px,${((y + drop) * f).toFixed(1)}px)`;
      dots[i].style.opacity = on ? Math.min(1, (front - .14) * 6).toFixed(2) : 0;
      dots[i].style.pointerEvents = on ? "auto" : "none";
    });
  };
  const frame = now => {
    const dt = Math.min(now - prev, 50) / 16.7;
    prev = now;
    if (aim !== null) {
      ry += (aim - ry) * Math.min(1, .12 * dt);
      if (Math.abs(aim - ry) < .3) { ry = aim; aim = null; paused = true; }
    } else if (!grab && !paused) {
      ry += (vy + (still ? 0 : .22)) * dt;
      vy *= Math.pow(.94, dt);
    }
    draw();
    raf = requestAnimationFrame(frame);
  };

  const down = e => {
    dragged = false;
    aim = null;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
  };
  const move = e => {
    if (!grab || e.pointerId !== grab.id) return;
    if (!dragged) {
      if (Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 7) return;
      dragged = true;
      stage.setPointerCapture(e.pointerId);
    }
    vy = (e.clientX - grab.x) * .5;
    ry += vy;
    rx = Math.max(-62, Math.min(4, rx - (e.clientY - grab.y) * .4));
    grab.x = e.clientX; grab.y = e.clientY;
    draw();
  };
  const up = e => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    vy = Math.max(-9, Math.min(9, vy));
    setTimeout(() => { dragged = false; }, 0);
  };
  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);

  draw();
  raf = requestAnimationFrame(t => { prev = t; frame(t); });

  return {
    dots,
    get dragged() { return dragged; },
    pause() { paused = true; vy = 0; },
    resume() { paused = false; },
    open() { opened = true; lid.classList.add("open"); },
    destroy() { cancelAnimationFrame(raf); },
  };
};
