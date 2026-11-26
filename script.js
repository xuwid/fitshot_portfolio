document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Marquee ribbons: repeat the track so it loops without a gap ---------- */
document.querySelectorAll("[data-marquee]").forEach((ribbon) => {
  const track = ribbon.querySelector(".ribbon-track");
  const original = [...track.children];
  // Fill at least twice the ribbon width, then duplicate the whole set once more.
  let guard = 0;
  while (track.scrollWidth < ribbon.offsetWidth * 1.2 && guard++ < 8) {
    original.forEach((n) => track.appendChild(n.cloneNode(true)));
  }
  [...track.children].forEach((n) => track.appendChild(n.cloneNode(true)));
  const px = track.scrollWidth / 2;
  ribbon.style.setProperty("--dur", `${Math.round(px / 45)}s`);
  ribbon.classList.add("marquee-on");
});

/* ---------- Tabs with arrow-key support ---------- */
function tablist(list, onSelect) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    onSelect(tab);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      if (tab.getAttribute("aria-selected") !== "true") select(tab, false);
    });
    tab.addEventListener("keydown", (e) => {
      const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (next) {
        e.preventDefault();
        select(tabs[(i + next + tabs.length) % tabs.length], true);
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        select(tabs[e.key === "Home" ? 0 : tabs.length - 1], true);
      }
    });
  });
}

/* ---------- Demo video switcher ---------- */
const video = document.getElementById("demo-video");
const videoTabs = document.querySelector(".demo .seg");
if (video && videoTabs) {
  tablist(videoTabs, (tab) => {
    const wasPlaying = !video.paused;
    video.pause();
    video.poster = tab.dataset.poster;
    video.setAttribute("aria-label", tab.dataset.label);
    video.querySelector("source").src = tab.dataset.src;
    video.load();
    if (wasPlaying) video.play().catch(() => {});
  });
}

/* ---------- How it works: steps swap the screenshot ---------- */
const steps = document.querySelector(".steps");
const panel = document.getElementById("how-panel");
if (steps && panel) {
  const shot = panel.querySelector("img");
  // Warm the cache so swaps are instant.
  steps.querySelectorAll("[data-shot]").forEach((b) => { const i = new Image(); i.src = b.dataset.shot; });
  tablist(steps, (tab) => {
    panel.setAttribute("aria-labelledby", tab.id);
    const swap = () => { shot.src = tab.dataset.shot; shot.alt = tab.dataset.alt; shot.classList.remove("is-swapping"); };
    if (reduceMotion.matches) return swap();
    shot.classList.add("is-swapping");
    setTimeout(swap, 180);
  });
}

/* ---------- Inspection card ---------- */
const CASES = {
  pass: {
    sku: "UP-42HJT Front",
    summary: "All checks passed and this photo is ready to export. No logo was marked, so the logo wasn't checked.",
    stamp: "Verified",
    stampClass: "burst-pass",
    garment: ["assets/img/garment-stripe-tee.webp", "The real product: a striped T-shirt, flat-lay."],
    result: ["assets/img/result-mara-stripe-tee.webp", "The generated photo: Mara wearing the striped T-shirt."],
    rows: ["pass", "pass", "off", "pass", "pass", "pass", "pass", "pass"],
  },
  check: {
    sku: "DRS-005 Front",
    summary: "A garment detail may not match the product. Check it before publishing.",
    stamp: "Needs your check",
    stampClass: "burst-check",
    garment: ["assets/img/garment-polka-dress.webp", "The real product: a red polka dot dress, flat-lay."],
    result: ["assets/img/result-aiko-dress.webp", "The generated photo: Aiko wearing the red polka dot dress."],
    rows: ["pass", "pass", "off", "fail", "pass", "check", "pass", "pass"],
  },
};
const CHECKS = [
  ["Garment color", "Is the garment the same color as your product, not a shade off?"],
  ["Pattern", "Did the stripes, dots or print survive, at the right scale?"],
  ["Logo", "If you mark where a logo sits, is it still there and still readable?"],
  ["Structure", "Is the garment built right: sleeves, neckline, length, nothing missing or invented?"],
  ["Face", "Is it still the same person, not a lookalike?"],
  ["Skin tone", "Did the skin tone stay true, under the scene's light?"],
  ["Body", "Are the arms, legs and proportions the same as in the original photo?"],
  ["Hands", "Five fingers, natural hands, nothing melted?"],
];
const VERDICT = {
  pass: ["v-pass", "i-check", "Pass"],
  off: ["v-off", "i-dash", "Not run"],
  fail: ["v-fail", "i-cross", "Fail"],
  check: ["v-check", "i-alert", "Check"],
};

const inspect = document.getElementById("inspect");
if (inspect) {
  const $ = (r) => inspect.querySelector(`[data-role="${r}"]`);
  const rowsEl = $("rows");
  const stamp = $("stamp");

  const render = (key, animate) => {
    const c = CASES[key];
    $("sku").textContent = c.sku;
    $("summary").textContent = c.summary;
    $("stamp-word").textContent = c.stamp;
    stamp.classList.remove("burst-pass", "burst-check");
    stamp.classList.add(c.stampClass);
    $("garment").src = c.garment[0]; $("garment").alt = c.garment[1];
    $("result").src = c.result[0]; $("result").alt = c.result[1];
    rowsEl.innerHTML = CHECKS.map(([name, plain], i) => {
      const [cls, icon, word] = VERDICT[c.rows[i]];
      return `<li><details><summary><span>${name}</span><span class="verdict ${cls}"><svg class="ico" aria-hidden="true"><use href="#${icon}"/></svg>${word}</span><svg class="chev" aria-hidden="true"><use href="#i-chevron"/></svg></summary><p>${plain}</p></details></li>`;
    }).join("");
    if (animate && !reduceMotion.matches) {
      stamp.classList.remove("stamp-in");
      void stamp.offsetWidth;
      stamp.classList.add("stamp-in");
      inspect.classList.add("is-swapping");
      requestAnimationFrame(() => setTimeout(() => inspect.classList.remove("is-swapping"), 60));
    }
  };

  render("pass", false);
  tablist(document.querySelector(".checks .seg"), (tab) => render(tab.dataset.case, true));
  // Warm the second case's photos.
  [CASES.check.garment[0], CASES.check.result[0]].forEach((src) => { const i = new Image(); i.src = src; });
}

/* ---------- Lookbook: press a photo to see the garment it started from ---------- */
document.querySelectorAll(".look-photo").forEach((btn) => {
  btn.addEventListener("click", () => {
    const on = btn.getAttribute("aria-pressed") !== "true";
    btn.setAttribute("aria-pressed", String(on));
  });
});

/* ---------- Hero loop: plays on its own, with a pause button ---------- */
const loop = document.querySelector(".hero-loop");
const loopBtn = document.querySelector(".loop-toggle");
if (loop && loopBtn) {
  let userPaused = reduceMotion.matches;
  const setBtn = () => {
    loopBtn.setAttribute("aria-pressed", String(loop.paused));
    loopBtn.setAttribute("aria-label", loop.paused ? "Play the video" : "Pause the video");
  };
  if (userPaused) { loop.removeAttribute("autoplay"); loop.pause(); }
  loop.addEventListener("play", setBtn);
  loop.addEventListener("pause", setBtn);
  loopBtn.addEventListener("click", () => {
    if (loop.paused) { userPaused = false; loop.play().catch(() => {}); }
    else { userPaused = true; loop.pause(); }
  });
  // Save effort while it's off screen.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !userPaused) loop.play().catch(() => {});
    else if (!e.isIntersecting) loop.pause();
  }, { threshold: 0.15 }).observe(loop);
  setBtn();
}

/* ---------- Demo section: starts by itself (muted) when it scrolls into view ---------- */
if (video) {
  video.muted = true;
  let autoStarted = false;
  let touched = false;
  ["pointerdown", "keydown"].forEach((t) => video.addEventListener(t, () => { touched = true; }));
  video.addEventListener("volumechange", () => { if (!video.muted) touched = true; });
  new IntersectionObserver(([e]) => {
    if (reduceMotion.matches || touched) return;
    if (e.isIntersecting) {
      video.play().then(() => { autoStarted = true; }).catch(() => {});
    } else if (autoStarted) {
      video.pause();
    }
  }, { threshold: 0.5 }).observe(video);
}

/* ---------- Before / after slider ---------- */
const compare = document.querySelector(".compare");
if (compare) {
  const range = compare.querySelector(".compare-range");
  let pos = 50;          // what is drawn
  let target = 50;       // where the pointer wants it
  let raf = 0;
  let sweeping = false;

  const draw = (v) => {
    pos = v;
    compare.style.setProperty("--pos", `${v.toFixed(2)}%`);
    range.value = Math.round(v);
    compare.classList.toggle("hide-before", v < 16);
    compare.classList.toggle("hide-after", v > 84);
  };
  const set = (v) => { target = pos = v; draw(v); };
  const glide = () => {
    const next = pos + (target - pos) * 0.22;
    draw(Math.abs(target - next) < 0.05 ? target : next);
    raf = pos !== target ? requestAnimationFrame(glide) : 0;
  };
  const moveTo = (v) => {
    target = Math.min(100, Math.max(0, v));
    if (reduceMotion.matches) { draw(target); return; }
    if (!raf) raf = requestAnimationFrame(glide);
  };
  const used = () => { sweeping = false; compare.classList.add("is-used"); };

  // Keyboard: the (invisible) range input still works with the arrow keys.
  range.addEventListener("input", () => { used(); set(Number(range.value)); });

  const clamp = (v) => Math.min(100, Math.max(0, v));
  const xToPct = (e) => {
    const r = compare.getBoundingClientRect();
    return clamp(((e.clientX - r.left) / r.width) * 100);
  };
  const knobTo = (e) => {
    const r = compare.getBoundingClientRect();
    compare.style.setProperty("--knob-y", `${Math.min(r.height - 40, Math.max(40, e.clientY - r.top))}px`);
  };

  // Mouse: no click needed. The handle becomes the cursor and the divider follows it.
  // Touch and pen: drag sideways anywhere on the photo, or tap where the divider should go.
  // Vertical swipes still scroll the page (touch-action: pan-y), and cancel the drag.
  let touchId = null;
  let moved = false;     // the drag has started (the finger went sideways)
  let scrolling = false; // the finger went up or down first: leave it to the page
  let startX = 0, startY = 0;

  compare.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") {
      if (e.button === 0) compare.classList.add("is-down");
      return;
    }
    touchId = e.pointerId;
    moved = scrolling = false;
    startX = e.clientX; startY = e.clientY;
  });

  compare.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") {
      knobTo(e);
      used();
      moveTo(xToPct(e));
      return;
    }
    if (e.pointerId !== touchId || scrolling) return;
    if (!moved) {
      const dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
      if (dx < 6 && dy < 6) return;
      if (dy >= dx) { scrolling = true; return; }
      moved = true;
      used();
      compare.classList.add("is-down");
      try { compare.setPointerCapture(e.pointerId); } catch {}
    }
    knobTo(e);
    set(xToPct(e));
  });

  const endTouch = (e, tapped) => {
    if (e.pointerId !== touchId) return;
    if (tapped && !moved && !scrolling) { used(); moveTo(xToPct(e)); }
    touchId = null;
    compare.classList.remove("is-down");
  };
  compare.addEventListener("pointerup", (e) => endTouch(e, true));
  compare.addEventListener("pointercancel", (e) => endTouch(e, false));

  compare.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") compare.classList.add("is-hover"); });
  compare.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    compare.classList.remove("is-hover", "is-down");
    compare.style.removeProperty("--knob-y");
  });
  window.addEventListener("pointerup", (e) => { if (e.pointerType === "mouse") compare.classList.remove("is-down"); });

  const EXAMPLES = {
    mara: {
      before: ["assets/img/mara-hoodie-before.webp", "Before: Mara in a black zip hoodie."],
      after: ["assets/img/result-mara-stripe-tee.webp", "After: Mara in the striped T-shirt, made by FitShot."],
      garment: ["assets/img/garment-stripe-tee.webp", "The garment photo it started from: a striped T-shirt."],
      pass: true,
      text: "<strong>Verified.</strong> Garment, face, skin tone, body and hands all passed. Ready to publish.",
    },
    rohan: {
      before: ["assets/img/before-rohan.webp", "Before: Rohan, a built-in model, in a white T-shirt."],
      after: ["assets/img/result-rohan-navy-tee.webp", "After: Rohan in the navy crew-neck T-shirt, made by FitShot."],
      garment: ["assets/img/garment-navy-tee.webp", "The garment photo it started from: a navy T-shirt."],
      pass: true,
      text: "<strong>Verified.</strong> Same face, same pose, the navy tee in its true color. Ready to publish.",
    },
    aiko: {
      before: ["assets/img/before-aiko.webp", "Before: Aiko, a built-in model, in a white T-shirt and grey trousers."],
      after: ["assets/img/result-aiko-dress.webp", "After: Aiko in the red polka dot dress, made by FitShot."],
      garment: ["assets/img/garment-polka-dress.webp", "The garment photo it started from: a red polka dot dress."],
      pass: false,
      text: "<strong>Needs your check.</strong> A detail of the dress may not match the product, so FitShot held it back for a person to decide.",
    },
  };
  const card = document.querySelector(".verdict-card");
  const q = (root, r) => root.querySelector(`[data-role="${r}"]`);
  const stampEl = q(card, "stamp");
  Object.values(EXAMPLES).forEach((ex) => [ex.before[0], ex.after[0], ex.garment[0]].forEach((src) => { const i = new Image(); i.src = src; }));

  tablist(document.querySelector(".example .seg"), (tab) => {
    const ex = EXAMPLES[tab.dataset.ex];
    const apply = () => {
      [["before", ex.before], ["after", ex.after], ["garment", ex.garment]].forEach(([r, [src, alt]]) => {
        const img = q(compare, r); img.src = src; img.alt = alt;
      });
      q(card, "verdict-text").innerHTML = ex.text;
      q(card, "stamp-word").textContent = ex.pass ? "Verified" : "Needs your check";
      stampEl.classList.toggle("burst-pass", ex.pass);
      stampEl.classList.toggle("burst-check", !ex.pass);
      compare.classList.remove("is-swapping");
      if (!reduceMotion.matches) { stampEl.classList.remove("stamp-in"); void stampEl.offsetWidth; stampEl.classList.add("stamp-in"); }
    };
    if (reduceMotion.matches) return apply();
    compare.classList.add("is-swapping");
    setTimeout(apply, 180);
  });

  // One authored moment: the first time the slider is seen, it sweeps to show the change.
  if (!reduceMotion.matches) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const keys = [[0, 50], [700, 88], [1500, 14], [2300, 50]];
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const tick = (now) => {
        if (!sweeping) return;
        const t = now - start;
        let i = keys.findIndex(([k]) => k > t);
        if (i === -1) { set(50); sweeping = false; return; }
        const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
        const v = v0 + (v1 - v0) * ease((t - t0) / (t1 - t0));
        set(v);
        requestAnimationFrame(tick);
      };
      if (compare.classList.contains("is-used")) return;
      sweeping = true;
      setTimeout(() => requestAnimationFrame(tick), 250);
    }, { threshold: 0.6 });
    io.observe(compare);
  }
}
