(() => {
  const $ = (s) => document.querySelector(s);
  const MR_DIGITS = "०१२३४५६७८९";
  const mr = (n) => String(n).replace(/\d/g, (d) => MR_DIGITS[d]);
  // लग्न मुहूर्त (placeholder time — update when final)
  const WEDDING = new Date("2026-12-28T12:30:00+05:30");

  /* ---------- Music ---------- */
  const audio = $("#bgm");
  const musicBtn = $("#musicBtn");
  const toast = $("#songToast");
  let musicAvailable = true;

  audio.addEventListener("error", () => { musicAvailable = false; musicBtn.hidden = true; });

  function playMusic() {
    if (!musicAvailable) return;
    audio.volume = 0.6;
    audio.play().then(() => {
      musicBtn.hidden = false;
      musicBtn.classList.add("playing");
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 4000);
    }).catch((err) => {
      // Autoplay blocked: offer the button so the guest can start it.
      // Missing/unsupported file: keep the button hidden.
      musicBtn.hidden = !(err && err.name === "NotAllowedError" && musicAvailable);
    });
  }

  musicBtn.addEventListener("click", () => {
    if (audio.paused) { audio.play(); musicBtn.classList.add("playing"); }
    else { audio.pause(); musicBtn.classList.remove("playing"); }
  });

  /* ---------- Opening card ---------- */
  const opener = $("#opener");
  let opened = false;
  function openCard() {
    if (opened) return;
    opened = true;
    playMusic();
    opener.classList.add("open");
    document.body.classList.add("is-open");
    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    setTimeout(() => opener.classList.add("gone"), 1800);
  }
  opener.addEventListener("click", openCard);
  opener.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCard(); }
  });

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- Pink rose shower (a few roses + soft petals) ---------- */
  const petalBox = $("#petals");
  const pinks = [
    "linear-gradient(135deg,#ffc6d6,#f48fb1)",
    "linear-gradient(135deg,#f9b4c8,#e77a9c)",
    "linear-gradient(135deg,#ffd9e3,#f5a3bb)",
  ];
  const mobile = window.innerWidth < 640;
  const ROSES = mobile ? 5 : 8;
  const PETALS = mobile ? 10 : 16;
  const fall = (el, i, total) => {
    // spread start positions evenly so the shower never clumps
    const lane = (i + Math.random() * 0.8) / total * 100;
    el.style.left = lane + "%";
    el.style.animationDuration = 14 + Math.random() * 10 + "s";
    el.style.animationDelay = -Math.random() * 20 + "s"; // already mid-fall on open
    petalBox.appendChild(el);
  };
  for (let i = 0; i < ROSES; i++) {
    const r = document.createElement("span");
    const s = 24 + Math.random() * 12;
    r.className = "petal rose";
    r.style.width = r.style.height = s + "px";
    r.innerHTML = '<svg viewBox="0 0 40 40"><use href="#i-rose"/></svg>';
    fall(r, i, ROSES);
  }
  for (let i = 0; i < PETALS; i++) {
    const p = document.createElement("span");
    const w = 7 + Math.random() * 7;
    p.className = "petal";
    p.style.width = w + "px"; p.style.height = w * 1.25 + "px";
    p.style.background = pinks[i % pinks.length];
    fall(p, i, PETALS);
  }

  /* ---------- Scratch card ---------- */
  const scratch = $("#scratch");
  const canvas = $("#scratchCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let revealed = false, drawing = false, last = null, moves = 0;

  function paintCover() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = scratch.getBoundingClientRect();
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, "#d8b864"); g.addColorStop(.5, "#f1dea4"); g.addColorStop(1, "#c39a3f");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
    // subtle sparkle
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * .5})`;
      ctx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
    }
    ctx.fillStyle = "#6e1424";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = '600 20px "Tiro Devanagari Marathi", serif';
    ctx.fillText("✦  येथे खरवडा  ✦", width / 2, height / 2);
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 38;
  }

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  function scratchTo(p) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    if (last) { ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
    else { ctx.arc(p.x, p.y, 19, 0, Math.PI * 2); ctx.fill(); }
    last = p;
    if (++moves % 8 === 0) checkCleared();
  }
  function checkCleared() {
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0, total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) { total++; if (data[i] === 0) clear++; }
    if (clear / total > 0.45) reveal();
  }
  function reveal() {
    if (revealed) return;
    revealed = true;
    scratch.classList.add("done");
    $("#countdownWrap").classList.add("show");
    akshata();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (revealed) return;
    drawing = true; last = null;
    canvas.setPointerCapture(e.pointerId);
    scratchTo(pos(e));
  });
  canvas.addEventListener("pointermove", (e) => { if (drawing) scratchTo(pos(e)); });
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) =>
    canvas.addEventListener(t, () => { drawing = false; last = null; }));

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(paintCover);
  window.addEventListener("resize", () => { if (!revealed) paintCover(); });

  /* Akshata (rice grains) shower on reveal */
  function akshata() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = scratch.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const tints = ["#fff6dc", "#fbe7a8", "#f2c230", "#d6455d"];
    for (let i = 0; i < 46; i++) {
      const g = document.createElement("span");
      g.className = "akshata";
      g.style.left = cx + "px"; g.style.top = cy + "px";
      g.style.background = tints[i % tints.length];
      document.body.appendChild(g);
      const a = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 140;
      const dx = Math.cos(a) * dist, up = -(80 + Math.random() * 120);
      const rot = Math.random() * 720 - 360;
      g.animate([
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx * .7}px,${up}px) rotate(${rot / 2}deg)`, opacity: 1, offset: .4 },
        { transform: `translate(${dx}px,${up + 260}px) rotate(${rot}deg)`, opacity: 0 },
      ], { duration: 1600 + Math.random() * 700, easing: "cubic-bezier(.2,.6,.4,1)" })
        .onfinish = () => g.remove();
    }
  }

  /* ---------- Countdown ---------- */
  const cd = {
    d: document.querySelector('[data-u="d"]'), h: document.querySelector('[data-u="h"]'),
    m: document.querySelector('[data-u="m"]'), s: document.querySelector('[data-u="s"]'),
  };
  const pad = (n) => mr(String(n).padStart(2, "0"));
  function tick() {
    let diff = Math.max(0, WEDDING - Date.now());
    if (diff === 0) { $(".cd-title").textContent = "॥ शुभमंगल सावधान ॥"; }
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    cd.d.textContent = d > 99 ? mr(d) : pad(d);
    cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Carousel ---------- */
  const slides = [...document.querySelectorAll(".slide")];
  const caption = $("#caption"), dots = $("#dots");
  let idx = 1;
  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `छायाचित्र ${mr(i + 1)}`);
    b.addEventListener("click", () => go(i));
    dots.appendChild(b);
  });
  function go(i) {
    const n = slides.length;
    idx = (i + n) % n;
    slides.forEach((s, j) => {
      let off = j - idx;
      if (off < -1) off += n; if (off > 1) off -= n;
      s.className = "slide " + (off === 0 ? "c" : off < 0 ? "l" : "r");
    });
    [...dots.children].forEach((d, j) => d.classList.toggle("on", j === idx));
    caption.textContent = slides[idx].dataset.caption;
  }
  slides.forEach((s, j) => s.addEventListener("click", () => go(j)));
  let sx = null;
  const car = $("#carousel");
  car.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  car.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
    sx = null;
  });
  go(1);
})();
