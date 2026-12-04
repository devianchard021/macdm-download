// MacDM's website: reveal sections as they scroll in, and keep the pictured downloads moving.
(() => {
  window.macdmSite = true;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The bar turns to glass once the page scrolls.
  const nav = document.querySelector(".nav");
  const onScroll = () => nav?.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Sections fade up as they come into view, a beat apart within a row.
  const reveals = [...document.querySelectorAll(".reveal")];
  if (still || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const siblings = [...entry.target.parentElement.children].filter((el) => el.classList.contains("reveal"));
          entry.target.style.transitionDelay = `${Math.min(siblings.indexOf(entry.target), 5) * 70}ms`;
          entry.target.classList.add("in");
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    reveals.forEach((el) => seen.observe(el));
  }

  // Tiles light up under the pointer.
  for (const tile of document.querySelectorAll(".tile")) {
    tile.addEventListener("pointermove", (event) => {
      const box = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", `${event.clientX - box.left}px`);
      tile.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
  }

  // A pictured download: eight parts filling at their own pace, starting over when done.
  const total = 96.0;
  const parts = Array.from({ length: 8 }, (_, i) => ({ done: 0, rate: 0.7 + ((i * 37) % 10) / 14 }));
  const heroBar = [...document.querySelectorAll("[data-hero-bar] i")];
  const heroDone = document.querySelector("[data-hero-done]");
  const heroSpeed = document.querySelector("[data-hero-speed]");
  const rows = [...document.querySelectorAll("[data-conn] .conn-row")];
  const connSpeed = document.querySelector("[data-conn-speed]");

  function draw() {
    const fraction = parts.reduce((sum, part) => sum + part.done, 0) / parts.length;
    heroBar.forEach((bar, i) => bar.style.setProperty("--p", `${Math.round(parts[i].done * 100)}%`));
    rows.forEach((row, i) => {
      row.querySelector("b").style.width = `${parts[i].done * 100}%`;
      row.querySelector("em").textContent = `${Math.round(parts[i].done * 100)}%`;
    });
    if (heroDone) heroDone.textContent = `${(fraction * total).toFixed(1)} of ${total.toFixed(1)} MB`;
  }

  if (still) {
    parts.forEach((part, i) => (part.done = [0.92, 0.78, 1, 0.64, 0.88, 0.96, 0.71, 0.84][i]));
    draw();
    return;
  }
  parts.forEach((part, i) => (part.done = [0.62, 0.48, 0.7, 0.4, 0.58, 0.66, 0.44, 0.54][i]));
  let last = performance.now();
  let pauseUntil = 0;
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (now > pauseUntil) {
      let finished = true;
      for (const part of parts) {
        part.done = Math.min(1, part.done + part.rate * dt * 0.045);
        if (part.done < 1) finished = false;
      }
      if (finished) {
        // Hold the finished picture a moment, then start the next file.
        pauseUntil = now + 1800;
        setTimeout(() => parts.forEach((part) => (part.done = Math.random() * 0.15)), 1600);
      }
      draw();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // The speed wanders a little, as real speeds do.
  setInterval(() => {
    const speed = (10.6 + Math.random() * 1.1).toFixed(1) + " MB/s";
    if (heroSpeed) heroSpeed.textContent = speed;
    if (connSpeed) connSpeed.textContent = speed;
  }, 1400);
})();
