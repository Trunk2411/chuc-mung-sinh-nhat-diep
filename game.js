(() => {
  "use strict";
  const C = window.NOI_DUNG;
  const app = document.getElementById("app");
  const scene = document.getElementById("scene");
  const light = TiaSang();
  PixelChuot(C.mauChuot);
  ChuNhoe();
  const strip = document.getElementById("strip");
  if (!C) {
    app.innerHTML = "<h1>Chưa đọc được nội dung</h1><p>File noi-dung.js đang có lỗi. Thường là do thiếu dấu nháy hoặc dấu phẩy ở chỗ vừa sửa.</p>";
    return;
  }
  document.getElementById("draft").hidden = !C.banNhap;

  // ---------- tiện ích ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const $ = s => app.querySelector(s);
  const $$ = s => [...app.querySelectorAll(s)];
  const plain = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // ---------- lưu tiến độ ----------
  const KEY = "qua-sinh-nhat-2";
  const STAGES = ["hop", "bia", "dovui", "thuong1", "latthe", "thuong2", "doanqua", "thuong3", "ghepma", "nen", "thu", "quan"];
  const quan = (C.quanAn || []).filter(q => q.ten && !/^Tên quán/.test(q.ten));
  const coQuan = !!(C.quanAn || []).length; // để quanAn: [] thì ẩn cả tab
  const gon = !!C.banGon;
  const tabs = document.getElementById("tabs");
  let stage = "hop";
  try { stage = localStorage.getItem(KEY) || "hop"; } catch {}
  // Xem nhanh một màn khi chỉnh sửa: thêm ?man=nen vào cuối địa chỉ
  const jump = new URLSearchParams(location.search).get("man");
  if (STAGES.includes(jump)) stage = jump;

  // Phát các mẩu theo thứ tự khác với mật mã thật
  const code = String(C.matMa.ma);
  const dealt = [code[2], code[0], code[1]];

  if (!STAGES.includes(stage) || (gon && !["hop", "latthe", "nen", "thu", "quan"].includes(stage)) || (stage === "quan" && !coQuan)) stage = "hop";
  let cleanup = null, home = stage === "quan" ? "hop" : stage; // home: màn đang chơi dở để quay lại từ tab Quán ăn
  function go(next) {
    if (cleanup) { cleanup(); cleanup = null; }
    stage = next;
    if (next !== "quan") {
      home = next;
      try { localStorage.setItem(KEY, next); } catch {}
    }
    tabs.hidden = !coQuan || !["hop", "thu", "quan"].includes(next);
    tabs.querySelectorAll("button").forEach(b => b.toggleAttribute("aria-current", (b.dataset.to === "quan") === (next === "quan")));
    document.documentElement.dataset.man = next;
    drawStrip();
    SCREENS[next]();
    light.aim($(".stage"));
    settle();
  }

  function drawStrip() {
    const at = STAGES.indexOf(stage);
    const got = [4, 6, 8].filter(n => at >= n).length;
    strip.hidden = gon || at <= 1 || at >= 8;
    const leg = at <= 3 ? 1 : at <= 5 ? 2 : 3;
    strip.innerHTML = `<span>Chặng ${leg} trên 3</span>` + dealt.map((d, i) => i < got
      ? `<b class="stub${i === got - 1 && [4, 6].includes(at) ? " new" : ""}">${esc(d)}</b>`
      : `<i class="slot"></i>`).join("");
  }

  // ---------- hình vẽ thay ảnh ----------
  const P = "#F0529C", B = "#9A6FC0", Y = "#FFC46B", K = "#8F1846", G = "#7FA956", L = "#FBB6D3";
  const ART = [
    // trái tim
    `<path fill="${P}" d="M50 84C14 58 12 36 24 25c10-9 22-4 26 7 4-11 16-16 26-7 12 11 10 33-26 59z"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8" d="M25 42c0-6 4-11 10-11"/>`,
    // bông hoa
    `<path stroke="${G}" stroke-width="5" stroke-linecap="round" fill="none" d="M50 50q4 24-2 44M49 78q16-4 20-14"/><g fill="${L}"><circle cx="50" cy="24" r="14"/><circle cx="71" cy="39" r="14"/><circle cx="63" cy="62" r="14"/><circle cx="37" cy="62" r="14"/><circle cx="29" cy="39" r="14"/></g><circle cx="50" cy="45" r="11" fill="${Y}"/>`,
    // ly trà sữa
    `<path stroke="${P}" stroke-width="5" stroke-linecap="round" d="M53 32l8-24"/><path fill="#E9B98F" d="M28 34h44l-6 54H34z"/><path fill="#fff" opacity=".6" d="M28 34h44l-1.5 13h-41z"/><rect x="22" y="27" width="56" height="8" rx="4" fill="${P}"/><g fill="${K}"><circle cx="41" cy="79" r="4.5"/><circle cx="51" cy="81" r="4.5"/><circle cx="60" cy="76" r="4.5"/><circle cx="46" cy="70" r="4.5"/></g>`,
    // con mèo
    `<path fill="${B}" d="M20 72V24q1-5 5-2l15 13h20l15-13q4-3 5 2v48q0 12-12 12H32q-12 0-12-12z"/><g fill="#fff"><circle cx="38" cy="54" r="6"/><circle cx="62" cy="54" r="6"/></g><g fill="${K}"><circle cx="39" cy="55" r="3"/><circle cx="61" cy="55" r="3"/></g><path fill="${L}" d="M45 64h10l-5 6z"/>`,
    // chiếc ô
    `<path stroke="${Y}" stroke-width="4" stroke-linecap="round" fill="none" d="M50 12v66q0 10 9 10t9-9"/><path fill="${P}" d="M10 52a40 38 0 0 1 80 0q-10-9-20 0-10-9-20 0-10-9-20 0-10-9-20 0z"/><g stroke="${B}" stroke-width="4" stroke-linecap="round"><path d="M18 66l-3 10M34 72l-3 10M84 64l-3 10"/></g>`,
    // núi và mặt trời
    `<circle cx="62" cy="34" r="20" fill="${Y}"/><path fill="${B}" d="M4 86l26-42q4-6 8 0l26 42z"/><path fill="${P}" d="M38 86l22-29q4-5 8 0l26 29z"/>`,
  ];
  const art = i => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${ART[i % ART.length]}</svg>`;

  // Khung ảnh: nếu file không có thì đổi sang hình vẽ
  const photo = (src, i) => `<span class="ph" data-i="${i}">${src ? `<img src="${esc(src)}" alt="">` : art(i)}</span>`;
  app.addEventListener("error", e => {
    if (e.target.tagName === "IMG") {
      const box = e.target.parentElement;
      box.innerHTML = art(+box.dataset.i);
    }
  }, true);

  // ---------- các màn ----------
  const SCREENS = {
    hop() {
      const wishes = (C.loiChuc || []).slice(0, 8);
      const seen = new Set();
      let last = null, timer;
      app.innerHTML = `
        <h1>${String(C.moDau.tieuDe).trim().split(/\s+/).map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(" ")}</h1>
        <div class="stage" role="group" aria-label="Hộp quà">
          <div class="wish" role="dialog" aria-label="Lời chúc" hidden>
            <p></p><button class="btn" type="button">Đóng</button>
          </div>
        </div>
        <div class="foot">
          ${C.ngaySinh ? `<p class="date">${esc(C.ngaySinh)}</p>` : ""}
          <p class="tease" role="status"></p>
          <button class="btn" hidden>Mở hộp quà</button>
        </div>`;
      const card = $(".wish"), say = $(".tease"), start = $(".foot .btn");
      const left = () => say.textContent = `Xoay hộp và chạm vào các chấm. Còn ${wishes.length - seen.size} lời chúc.`;
      let opened = false;
      const pics = [].concat(C.anhMoHop || []).filter(Boolean).slice(0, 7);
      // Đọc hết lời chúc: mời bấm mở, rồi ảnh bay ra từ trong hộp
      const ready = () => {
        say.textContent = "Đọc hết rồi! Giờ bé mở hộp quà nhé.";
        start.hidden = false;
      };
      const finish = () => {
        opened = true;
        box.open();
        if (pics.length) {
          // Chỗ đậu của từng ảnh, tính theo bề rộng và chiều cao một tấm; ảnh cuối ở giữa
          const SPOT = [[-.52, -1, -6], [.52, -1, 5], [-1, 0, 4], [1, 0, -5], [-.52, 1, -3], [.52, 1, 6]];
          const wrap = document.createElement("div");
          wrap.className = "pics";
          wrap.innerHTML = pics.map((src, i) => {
            const [x, y, r] = i === pics.length - 1 ? [0, 0, -3] : SPOT[i];
            return `<button type="button" class="pic" aria-label="Xem ảnh ${i + 1}" aria-pressed="false" style="--i:${i};--x:${x};--y:${y};--r:${r}deg">${photo(src, i)}</button>`;
          }).join("");
          wrap.onclick = e => {
            const hit = e.target.closest(".pic");
            wrap.querySelectorAll(".pic").forEach(p => p.setAttribute("aria-pressed", p === hit && p.getAttribute("aria-pressed") !== "true"));
          };
          $(".stage").classList.add("has-pic");
          $(".stage").append(wrap);
        }
        light.burst();
        hearts($(".stage"));
        say.textContent = pics.length ? "Nắp hộp mở rồi! Chạm vào ảnh để xem to hơn." : gon ? "Nắp hộp mở rồi! Bên trong còn vài điều dành cho bé." : "Nắp hộp mở rồi! Món quà thật vẫn đang được giấu.";
        start.innerHTML = `Bắt đầu chơi<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
      };
      const close = () => {
        if (card.hidden) return;
        card.hidden = true;
        last.focus({ preventScroll: true });
        box.resume();
        if (seen.size === wishes.length && start.hidden) timer = setTimeout(ready, 350);
      };
      const box = HopQua($(".stage"), wishes.length, (i, dot) => {
        box.pause();
        last = dot;
        seen.add(i);
        dot.classList.add("seen");
        dot.setAttribute("aria-label", `Lời chúc ${i + 1}, đã đọc`);
        card.querySelector("p").innerHTML = wishes[i].split(" ").map((w, n) => `<span style="--i:${n}">${esc(w)}</span>`).join(" ");
        card.hidden = false;
        // Thẻ bung ra từ đúng chỗ của chấm
        const c = card.getBoundingClientRect(), d = dot.getBoundingClientRect();
        card.style.transformOrigin = `${d.left + d.width / 2 - c.left}px ${d.top + d.height / 2 - c.top}px`;
        card.querySelector("button").focus({ preventScroll: true });
        if (start.hidden) left();
      });
      card.addEventListener("pointerdown", e => e.stopPropagation());
      card.querySelector("button").onclick = close;
      const onKey = e => { if (e.key === "Escape") close(); };
      document.addEventListener("keydown", onKey);
      start.onclick = () => opened ? go(gon ? "latthe" : "bia") : finish();
      // Chạm thẳng vào hộp cũng mở được
      $(".stage").addEventListener("click", e => {
        if (!start.hidden && !opened && !box.dragged && !e.target.closest(".dot, .wish")) finish();
      });
      cleanup = () => { box.destroy(); clearTimeout(timer); document.removeEventListener("keydown", onKey); };
      if (wishes.length) left(); else ready();
    },

    bia() {
      let miss = 0;
      app.innerHTML = `
        <h1>Có quà cho bé</h1>
        <p>${esc(C.moDau.loiChao)}</p>
        <form>
          <label for="pw">${esc(C.moDau.cauHoi)}</label>
          <input id="pw" class="field code" inputmode="numeric" autocomplete="off" maxlength="5" aria-describedby="err hint">
          <p id="err" class="err" role="alert" hidden></p>
          <p id="hint">${esc(C.moDau.goiY)}</p>
          <button class="btn">Bắt đầu</button>
        </form>`;
      $("form").onsubmit = e => {
        e.preventDefault();
        const v = $("#pw").value.replace(/\D/g, "");
        if (v === String(C.moDau.matKhau).replace(/\D/g, "")) return go("dovui");
        miss++;
        shake($("#pw"));
        const err = $("#err");
        err.textContent = miss < 3 ? "Ngày này chưa đúng, thử lại nhé." : "Quên thật à? Nhắn hỏi người gửi link đi.";
        err.hidden = false;
        $("#pw").setAttribute("aria-invalid", "true");
        $("#pw").select();
      };
    },

    dovui() {
      let n = 0;
      const ask = () => {
        const q = C.doVui[n];
        app.innerHTML = `
          <p class="count">Câu ${n + 1} trên ${C.doVui.length}</p>
          <h1 class="ask">${esc(q.hoi)}</h1>
          <p class="tease" role="status">Chọn một đáp án.</p>
          <div class="opts">${shuffle([q.dung, ...q.sai]).map(o => `<button class="opt">${esc(o)}</button>`).join("")}</div>`;
        $$(".opt").forEach(b => b.onclick = () => {
          if (b.textContent === q.dung) return right(q);
          b.disabled = true;
          $(".tease").textContent = q.treu;
        });
        settle();
      };
      const right = q => {
        const last = n === C.doVui.length - 1;
        app.innerHTML = `
          <h1 class="ask">${esc(q.dung)}. Đúng rồi!</h1>
          <figure class="print">${photo(q.anh, n)}<figcaption>${esc(q.kyNiem)}</figcaption></figure>
          <button class="btn">${last ? "Nhận mẩu mật mã" : "Câu tiếp theo"}</button>`;
        $(".btn").onclick = () => { if (last) go("thuong1"); else { n++; ask(); } };
        settle();
      };
      ask();
    },
    thuong1: () => reward(0, C.loiThang1, "latthe"),

    latthe() {
      const deck = shuffle(C.latThe.flatMap((_, i) => [i, i]));
      let open = [], found = 0, busy = false;
      const timers = [];
      app.innerHTML = `
        <h1 class="ask">Lật hai thẻ giống nhau</h1>
        <p class="tease" role="status">Còn ${C.latThe.length} cặp.</p>
        <div class="board">${deck.map((k, i) => `<button class="card" data-k="${k}" aria-label="Thẻ ${i + 1}, đang úp">${photo(C.latThe[k].anh, k)}</button>`).join("")}</div>`;
      const face = (c, up) => {
        c.classList.toggle("up", up);
        const i = $$(".card").indexOf(c) + 1;
        c.setAttribute("aria-label", up ? `Thẻ ${i}: ${C.latThe[c.dataset.k].chu}` : `Thẻ ${i}, đang úp`);
      };
      $$(".card").forEach(c => c.onclick = () => {
        if (busy || c.classList.contains("up")) return;
        face(c, true);
        open.push(c);
        if (open.length < 2) return;
        const [a, b] = open;
        open = [];
        if (a.dataset.k === b.dataset.k) {
          a.classList.add("done"); b.classList.add("done");
          found++;
          const left = C.latThe.length - found;
          $(".tease").textContent = C.latThe[a.dataset.k].chu + (left ? `. Còn ${left} cặp.` : ". Đủ cả rồi!");
          if (found === C.latThe.length) timers.push(setTimeout(() => go(gon ? "nen" : "thuong2"), 1800));
        } else {
          busy = true;
          timers.push(setTimeout(() => { face(a, false); face(b, false); busy = false; }, 850));
        }
      });
      cleanup = () => timers.forEach(clearTimeout);
    },
    thuong2: () => reward(1, C.loiThang2, "doanqua"),

    doanqua() {
      const Q = C.doanQua;
      let shown = 1, miss = 0;
      app.innerHTML = `
        <h1 class="ask">Đoán xem quà là gì</h1>
        <ol class="clues"></ol>
        <form>
          <label for="guess">Bé đoán là</label>
          <input id="guess" class="field" autocomplete="off" enterkeyhint="done">
          <p class="tease" role="status"></p>
          <button class="btn">Đoán</button>
        </form>
        <button class="link" type="button"></button>`;
      const draw = () => {
        $(".clues").innerHTML = Q.goiY.map((g, i) => i < shown
          ? `<li>${esc(g)}</li>` : `<li class="shut">Gợi ý ${i + 1}, chưa mở</li>`).join("");
        $(".link").textContent = shown < Q.goiY.length ? "Mở thêm một gợi ý" : "Chịu thua, xem đáp án";
      };
      const answers = Q.dapAn.map(plain).filter(Boolean);
      $("form").onsubmit = e => {
        e.preventDefault();
        const g = plain($("#guess").value);
        if (!g) return;
        if (answers.some(a => ` ${g} `.includes(` ${a} `))) return reveal(true);
        $(".tease").textContent = Q.treu[miss++ % Q.treu.length];
        shake($("#guess"));
        if (shown < Q.goiY.length) { shown++; draw(); }
      };
      $(".link").onclick = () => {
        if (shown < Q.goiY.length) { shown++; draw(); } else reveal(false);
      };
      const reveal = won => {
        app.innerHTML = `
          <p class="count">${won ? "Đoán trúng rồi" : "Đáp án đây"}</p>
          <h1>${esc(Q.tenQua)}</h1>
          <div class="stage" aria-hidden="true"></div>
          <button class="btn">Nhận mẩu mật mã</button>`;
        const box = HopQua($(".stage"), 0);
        const timer = setTimeout(() => { box.open(); hearts($(".stage")); light.burst(); }, 500);
        cleanup = () => { box.destroy(); clearTimeout(timer); };
        light.aim($(".stage"));
        $(".btn").onclick = () => go("thuong3");
        settle();
      };
      draw();
    },
    thuong3: () => reward(2, C.loiThang3, "ghepma"),

    ghepma() {
      let pick = [], miss = 0;
      app.innerHTML = `
        <h1>Xếp lại ba mẩu mật mã</h1>
        <p>Chạm vào từng mẩu theo đúng thứ tự.</p>
        <div class="slots" role="status">${"<span class=slot></span>".repeat(3)}</div>
        <div class="pieces">${dealt.map(d => `<button class="stub">${esc(d)}</button>`).join("")}</div>
        <p class="tease" role="status"></p>`;
      let lock = false, timer;
      $$(".stub").forEach(b => b.onclick = () => {
        if (lock) return;
        b.disabled = true;
        pick.push(b.textContent);
        $$(".slot")[pick.length - 1].textContent = b.textContent;
        if (pick.length < 3) return;
        lock = true;
        if (pick.join("") === code) { timer = setTimeout(() => go("nen"), 900); $(".tease").textContent = "Mở được rồi!"; return; }
        miss++;
        shake($(".slots"));
        timer = setTimeout(() => {
          pick = []; lock = false;
          $$(".slot").forEach(s => s.textContent = "");
          $$(".stub").forEach(s => s.disabled = false);
          $(".tease").textContent = miss < 3 ? C.matMa.goiY : `Thứ tự đúng là ${code.split("").join(", ")}.`;
        }, 700);
      });
      cleanup = () => clearTimeout(timer);
    },

    nen() {
      const count = Math.min(7, Math.max(1, C.soNen | 0));
      let mic = null, over = false, timer;
      app.innerHTML = `
        <h1>Thổi nến đi bé</h1>
        <p>${esc(C.loiUoc)}</p>
        <p class="tease" role="status">Hoặc chạm vào từng ngọn nến.</p>
        <div class="cake">
          <div class="candles">${Array.from({ length: count }, (_, i) => `<button class="candle" aria-label="Tắt nến ${i + 1}"></button>`).join("")}</div>
          ${CAKE}
        </div>
        <button class="btn">Bật micro để thổi</button>`;
      const putOut = c => {
        if (!c || over || c.classList.contains("out")) return;
        c.classList.add("out");
        if ($$(".candle:not(.out)").length) return;
        over = true;
        stop();
        $(".btn").hidden = true;
        $(".tease").textContent = "Tắt hết rồi. Điều ước đã được ghi nhận.";
        sing();
        light.burst();
        timer = setTimeout(() => go("thu"), 2400);
      };
      $$(".candle").forEach(c => c.onclick = () => putOut(c));
      const stop = () => {
        if (!mic) return;
        clearInterval(mic.loop);
        mic.stream.getTracks().forEach(t => t.stop());
        mic.ctx.close();
        mic = null;
      };
      cleanup = () => { over = true; clearTimeout(timer); stop(); };
      $(".btn").onclick = async e => {
        const btn = e.currentTarget, say = $(".tease");
        audio(); // mở khoá âm thanh trong lúc người chơi chạm
        btn.disabled = true;
        say.textContent = "Chọn Cho phép khi điện thoại hỏi dùng micro.";
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          if (over) return stream.getTracks().forEach(t => t.stop());
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          await ctx.resume();
          const an = ctx.createAnalyser();
          an.fftSize = 1024;
          const src = ctx.createMediaStreamSource(stream);
          src.connect(an);
          const buf = new Uint8Array(an.fftSize);
          mic = { stream, ctx, src, loop: 0 };
          btn.hidden = true;
          say.textContent = "Thổi đi! Chưa tắt thì đưa điện thoại lại gần hơn.";
          let held = 0, prev = performance.now();
          const tick = () => {
            const now = performance.now();
            an.getByteTimeDomainData(buf);
            let sum = 0;
            for (const v of buf) sum += ((v - 128) / 128) ** 2;
            const loud = Math.sqrt(sum / buf.length) > 0.11;
            const dt = Math.min(now - prev, 100);
            prev = now;
            held = loud ? held + dt : Math.max(0, held - dt);
            if (held > 280) { held = 0; putOut($(".candle:not(.out)")); }
          };
          mic.loop = setInterval(tick, 40);
        } catch {
          btn.hidden = true;
          say.textContent = "Không dùng được micro. Chạm vào từng ngọn nến để tắt nhé.";
        }
      };
    },

    quan() {
      const SAVE = KEY + "-quan";
      let mine = { chon: "", di: [] }, timer;
      try {
        const old = JSON.parse(localStorage.getItem(SAVE));
        if (old && Array.isArray(old.di)) mine = old;
      } catch {}
      // Quán bé tự thêm trên web, lưu trong máy của bé
      const them = Array.isArray(mine.them) ? mine.them : [];
      const list = [...quan, ...them.map(ten => ({ ten, rieng: true }))];
      app.innerHTML = `
        <h1 class="ask">${esc(C.tieuDeQuan)}</h1>
        <p class="tease" role="status"></p>
        <button class="btn pick"${list.length ? "" : " hidden"}>Chọn giúp tui</button>
        <ul class="eats">${list.map((q, i) => `<li>
          <label><input type="radio" name="quan" value="${i}">
            <span><b>${esc(q.ten)}</b>${q.mon ? `<small>${esc(q.mon)}</small>` : ""}</span></label>
          <div>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${q.ten} ${q.diaChi || ""}`.trim())}" target="_blank" rel="noopener" aria-label="Mở bản đồ: ${esc(q.ten)}">Bản đồ</a>
            <button type="button" data-di="${i}" aria-label="Đã đi ${esc(q.ten)}">Đã đi</button>
            ${q.rieng ? `<button type="button" data-xoa="${i}" aria-label="Xoá ${esc(q.ten)}">Xoá</button>` : ""}
          </div>
        </li>`).join("")}</ul>
        <form class="add">
          <label for="quan-moi">Thêm quán muốn đi</label>
          <div><input class="field" id="quan-moi" maxlength="60" autocomplete="off" placeholder="Tên quán"><button class="btn">Thêm</button></div>
        </form>`;
      const say = $(".tease"), rows = $$(".eats li"), pickBtn = $(".pick");
      const draw = () => {
        rows.forEach((r, i) => {
          const on = list[i].ten === mine.chon, been = mine.di.includes(list[i].ten);
          r.classList.toggle("on", on);
          r.classList.toggle("been", been);
          r.querySelector("input").checked = on;
          r.querySelector("[data-di]").setAttribute("aria-pressed", been);
        });
        say.textContent = mine.chon ? `Bé chọn ${mine.chon}. Đi thôi!` : list.length ? "Chạm vào quán bé muốn đi." : "Chưa có quán nào. Bé thêm quán muốn đi nhé.";
      };
      const keep = () => {
        draw();
        try { localStorage.setItem(SAVE, JSON.stringify(mine)); } catch {}
      };
      rows.forEach((r, i) => {
        const ten = list[i].ten;
        r.querySelector("input").onchange = () => { mine.chon = ten; keep(); };
        r.querySelector("[data-di]").onclick = () => {
          mine.di = mine.di.includes(ten) ? mine.di.filter(x => x !== ten) : [...mine.di, ten];
          keep();
        };
      });
      const save = next => {
        mine.them = next;
        keep();
        cleanup();
        SCREENS.quan();
      };
      $(".add").onsubmit = e => {
        e.preventDefault();
        const ten = $("#quan-moi").value.trim();
        if (!ten) return $("#quan-moi").focus();
        if (list.some(q => q.ten.toLowerCase() === ten.toLowerCase())) { say.textContent = `${ten} có trong danh sách rồi.`; return; }
        save([...them, ten]);
      };
      $$("[data-xoa]").forEach(x => x.onclick = () => {
        const ten = list[x.dataset.xoa].ten;
        if (mine.chon === ten) mine.chon = "";
        mine.di = mine.di.filter(d => d !== ten);
        save(them.filter(t => t !== ten));
      });
      // Chạy đèn qua các quán rồi dừng ở một quán, ưu tiên quán chưa đi
      pickBtn.onclick = () => {
        const fresh = list.map((_, i) => i).filter(i => !mine.di.includes(list[i].ten));
        const pool = fresh.length ? fresh : list.map((_, i) => i);
        const win = pool[Math.floor(Math.random() * pool.length)];
        let left = 11 + Math.floor(Math.random() * 4);
        pickBtn.disabled = true;
        say.textContent = "Đang chọn...";
        const step = () => {
          const at = left ? pool[left % pool.length] : win;
          rows.forEach((r, i) => r.classList.toggle("on", i === at));
          if (left--) { timer = setTimeout(step, 70 + (14 - left) * 14); return; }
          pickBtn.disabled = false;
          mine.chon = list[win].ten;
          keep();
          light.burst();
          rows[win].scrollIntoView({ block: "nearest" });
        };
        step();
      };
      cleanup = () => clearTimeout(timer);
      draw();
    },

    thu() {
      const T = C.thu;
      app.innerHTML = `
        <h1>Chúc mừng sinh nhật, <span class="keep">${esc(C.ten)}</span></h1>
        <figure class="print">${photo(T.anh, 0)}</figure>
        <article class="letter">${T.doan.map(d => `<p>${esc(d)}</p>`).join("")}<p class="sign">${esc(T.ky)}</p></article>
        ${!gon && C.choGiau ? `<div class="hide"><p>Quà của bé ở đây:</p><strong>${esc(C.choGiau)}</strong></div>` : ""}
        ${coQuan ? `<button class="btn eat">Chọn quán đi ăn</button>` : ""}
        <button class="link">Xem lại từ đầu</button>`;
      if (coQuan) $(".eat").onclick = () => go("quan");
      $(".link").onclick = () => go("hop");
      confetti();
      light.burst();
    },
  };

  function reward(i, text, next) {
    app.innerHTML = `
      <h1>Xong chặng ${i + 1}</h1>
      <p>${esc(text)}</p>
      <div class="ticket"><b>${esc(dealt[i])}</b>Mẩu ${i + 1} trên 3</div>
      <button class="btn">${i < 2 ? "Sang chặng " + (i + 2) : "Ghép mật mã"}</button>`;
    $(".btn").onclick = () => go(next);
    light.burst();
  }
  function settle() {
    window.scrollTo(0, 0);
    const h = $("h1");
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
  function shake(el) {
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }
  function hearts(box) {
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("i");
      s.className = "puff";
      s.style.cssText = `--x:${Math.random() * 240 - 120}px;--y:${-90 - Math.random() * 150}px;--z:${.5 + Math.random() * .9};animation-delay:${.25 + Math.random() * .9}s`;
      s.innerHTML = `<svg viewBox="0 0 100 100" width="30" height="30" aria-hidden="true"><path fill="${[P, L, "#D9303F", "#fff"][i % 4]}" d="M50 84C14 58 12 36 24 25c10-9 22-4 26 7 4-11 16-16 26-7 12 11 10 33-26 59z"/></svg>`;
      box.append(s);
      setTimeout(() => s.remove(), 3600);
    }
  }
  function confetti() {
    for (let i = 0; i < 46; i++) {
      const s = document.createElement("i");
      const size = 8 + Math.random() * 12;
      s.className = "scrap";
      s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size * (.5 + Math.random())}px;background:${[P, "#D9303F", "#B3286B"][i % 3]};--dx:${Math.random() * 80 - 40}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * 1.6}s`;
      scene.append(s);
      setTimeout(() => s.remove(), 5400);
    }
  }

  // ---------- nhạc mừng sinh nhật ----------
  let ac;
  function audio() {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ac = ac || new A();
    ac.resume();
    return ac;
  }
  function sing() {
    const ctx = audio();
    if (!ctx) return;
    // [nốt MIDI, số phách]
    const tune = [[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2],[67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2],
      [67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,2],[77,.75],[77,.25],[76,1],[72,1],[74,1],[72,2.5]];
    let t = ctx.currentTime + .3;
    for (const [n, beats] of tune) {
      const d = beats * .46, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = 440 * 2 ** ((n - 69) / 12);
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.22, t + .015);
      g.gain.exponentialRampToValueAtTime(.0001, t + d * .96);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + d);
      t += d;
    }
  }

  // ---------- tranh lớn ----------
  const CAKE = `<svg viewBox="0 0 320 190" aria-hidden="true">
    <ellipse cx="160" cy="176" rx="152" ry="12" fill="#3B1529"/>
    <path fill="#F9C9A9" d="M34 96h252v66q0 12-12 12H46q-12 0-12-12z"/>
    <path fill="#F58BC0" d="M54 26q0-12 12-12h188q12 0 12 12v70H54z"/>
    <path fill="#fff" d="M54 34v-8q0-12 12-12h188q12 0 12 12v8q-13 24-26 2-13 28-27 0-13 22-26 0-13 28-27 0-13 22-26 0-13 28-27 0-13 22-26 0-14 26-27 0z"/>
    <path fill="#E23C97" d="M34 106v-4q0-10 10-10h232q10 0 10 10v4q-16 24-31.5 2-16 26-31.5 0-16 22-31.5 0-16 26-31.5 0-16 22-31.5 0-16 26-31.5 0-16 22-31.5 0-16 22-31.5-2z"/>
    <g fill="#FFE3A3"><circle cx="82" cy="150" r="5"/><circle cx="134" cy="150" r="5"/><circle cx="186" cy="150" r="5"/><circle cx="238" cy="150" r="5"/></g></svg>`;

  tabs.onclick = e => {
    const to = e.target.closest("button")?.dataset.to;
    if (to && (to === "quan") !== (stage === "quan")) go(to === "quan" ? "quan" : home);
  };

  // Tải sẵn ảnh để lật thẻ không bị chớp
  new Set([...(gon ? [] : C.doVui), ...C.latThe, C.thu].map(x => x.anh).concat(C.anhMoHop || []).filter(Boolean))
    .forEach(src => { new Image().src = src; });

  go(stage);
})();
