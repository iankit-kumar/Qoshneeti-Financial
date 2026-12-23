/* Rotates the Home page hero between goals. */
(function () {
  const hero = document.getElementById("hero");
  const slides = [...hero.querySelectorAll(".slide")];
  const scenes = [...hero.querySelectorAll(".scene")];
  const dots = hero.querySelector(".dots");
  const pause = hero.querySelector(".pause");
  const TIME = 4200;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let timer;
  let stopped = still;
  let held = false;

  hero.style.setProperty("--slide-time", `${TIME}ms`);

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show goal ${i + 1}`);
    dot.addEventListener("click", () => show(i));
    dots.append(dot);
  });

  function show(next) {
    index = next;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === index));
    scenes.forEach((s, i) => s.classList.toggle("is-active", i === index));
    [...dots.children].forEach((d, i) => d.setAttribute("aria-current", String(i === index)));
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    const paused = stopped || held;
    hero.classList.toggle("paused", paused);
    if (!paused) timer = setTimeout(() => show((index + 1) % slides.length), TIME);
  }

  pause.addEventListener("click", () => {
    stopped = !stopped;
    pause.setAttribute("aria-pressed", String(stopped));
    pause.textContent = stopped ? "Play" : "Pause";
    schedule();
  });

  // Hold the slide while someone is reading or using its buttons
  const content = hero.querySelector(".slides");
  [["mouseenter", true], ["mouseleave", false], ["focusin", true], ["focusout", false]].forEach(([type, value]) =>
    content.addEventListener(type, () => { held = value; schedule(); }));

  if (still) pause.hidden = true;
  show(0);
})();
