import { createLiquidTransition } from "./components/LiquidDrag.js";

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function initGallery(section) {
  const pin = section.querySelector(".reel-pin");
  const stage = section.querySelector(".projects");
  const images = [...stage.querySelectorAll(".project-img")];
  const captions = [...stage.querySelectorAll(".project-copy")];
  const canvas = stage.querySelector("canvas");
  const controls = stage.querySelector(".reel-controls");
  const counter = controls.querySelector(".reel-count");
  const buttons = [...controls.querySelectorAll("button")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const last = images.length - 1;
  // Distances in small viewport heights: hold each still briefly, then scrub the wipe.
  const holdSvh = 25;
  const transitionSvh = 250;
  const stepSvh = holdSvh + transitionSvh;
  const travelSvh = last * stepSvh + holdSvh;
  section.style.setProperty("--reel-travel", travelSvh + "svh");
  let active = -1,
    position = 0,
    frame = 0,
    renderLiquid,
    lastPaint = 0;
  let swipe = null,
    manualTarget = null;
  stage.tabIndex = 0;
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-labelledby", "reel-title");
  controls.hidden = false;
  section.classList.add("enhanced");
  function show(next, stamp) {
    const from = Math.floor(next),
      mix = next - from;
    const index = Math.round(next),
      fraction = reduced.matches ? Number(mix >= 0.5) : mix;
    const speed = clamp(
      ((next - position) * 1000) / Math.max(16, stamp - lastPaint),
      -3,
      3,
    );
    lastPaint = stamp;
    position = next;
    images.forEach((img, i) => {
      img.style.opacity = i === from ? 1 : i === from + 1 ? fraction : 0;
      img.setAttribute("aria-hidden", String(i !== index));
    });
    let painted = false;
    if (fraction > 0 && fraction < 1) {
      if (renderLiquid === undefined)
        renderLiquid = createLiquidTransition(canvas, images);
      painted = Boolean(renderLiquid?.(from, fraction, speed));
    }
    canvas.hidden = !painted;
    if (index === active) return;
    active = index;
    captions.forEach((caption, i) => {
      caption.hidden = i !== index;
    });
    if (!reduced.matches)
      captions[index].animate(
        [
          { opacity: 0.35, transform: "translateY(7px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 240, easing: "ease-out" },
      );
    counter.textContent =
      String(index + 1).padStart(2, "0") +
      " / " +
      String(last + 1).padStart(2, "0");
    buttons.forEach((btn) =>
      btn.setAttribute(
        "aria-disabled",
        String(
          index + Number(btn.dataset.step) < 0 ||
            index + Number(btn.dataset.step) > last,
        ),
      ),
    );
  }
  function paint(stamp) {
    frame = 0;
    if (!section.classList.contains("pinned")) {
      show(manualTarget ?? Math.max(0, active), stamp);
      return;
    }
    const travel = section.offsetHeight - pin.offsetHeight;
    const offset = clamp(
      -section.getBoundingClientRect().top / Math.max(1, travel),
      0,
      1,
    );
    const distance = offset * travelSvh;
    const slide = Math.min(last, Math.floor(distance / stepSvh));
    const mix = clamp(
      (distance - slide * stepSvh - holdSvh) / transitionSvh,
      0,
      1,
    );
    show(slide + mix, stamp);
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function measure() {
    // Keep all captions and controls reachable on short or zoomed viewports.
    const fits = pin.scrollHeight <= document.documentElement.clientHeight + 2;
    section.classList.toggle("pinned", fits);
    refresh();
  }
  function jump(step) {
    const next = clamp(active + step, 0, last);
    if (next === active) return;
    manualTarget = next;
    if (section.classList.contains("pinned")) {
      const start = scrollY + section.getBoundingClientRect().top;
      const travel = section.offsetHeight - pin.offsetHeight;
      window.scrollTo({
        top: start + ((next * stepSvh + holdSvh / 2) / travelSvh) * travel,
        behavior: reduced.matches ? "instant" : "smooth",
      });
    } else show(next, performance.now());
  }
  buttons.forEach((btn) =>
    btn.addEventListener("click", () => jump(Number(btn.dataset.step))),
  );
  stage.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    jump(e.key === "ArrowRight" ? 1 : -1);
  });
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    swipe = [e.clientX, e.clientY];
  });
  stage.addEventListener("pointercancel", () => {
    swipe = null;
  });
  stage.addEventListener("pointerup", (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe[0],
      dy = e.clientY - swipe[1];
    swipe = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5)
      jump(dx < 0 ? 1 : -1);
  });
  window.addEventListener("scroll", refresh, { passive: true });
  window.addEventListener("resize", measure);
  new ResizeObserver(measure).observe(pin);
  reduced.addEventListener("change", refresh);
  images.forEach((img) => img.addEventListener("load", refresh));
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    canvas.hidden = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    renderLiquid = undefined;
    refresh();
  });
  show(0, performance.now());
  measure();
}
