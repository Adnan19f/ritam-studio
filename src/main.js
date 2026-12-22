import { en, t } from "./ui.js";
import { mountBooking } from "./booking.js";
import { initChat } from "./chat.js";
document.documentElement.classList.add("has-js");
const theme = document.querySelector("#theme");
function refreshTheme() {
  theme.setAttribute(
    "aria-pressed",
    String(document.documentElement.dataset.theme === "dark"),
  );
}
refreshTheme();
theme.addEventListener("click", () => {
  const next =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("ritam-theme", next);
  } catch {}
  refreshTheme();
});
document.querySelector(".lang")?.addEventListener("click", (e) => {
  e.currentTarget.hash = location.hash;
});
const menu = document.querySelector("#menu"),
  nav = document.querySelector("#main-nav");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
nav.addEventListener("click", () => {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
});
if (document.querySelector("#launcher")) {
  initChat();
  mountBooking(document.querySelector("#booking-root"));
  const clock = document.querySelector("#local-clock");
  const updateClock = () =>
    (clock.textContent = new Intl.DateTimeFormat(en ? "en-GB" : "bs-BA", {
      timeZone: "Europe/Sarajevo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date()));
  updateClock();
  setInterval(updateClock, 1000);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    import("gsap").then(({ gsap }) =>
      gsap.fromTo(
        ".hero-copy > *, .hero-art",
        { y: 10 },
        {
          y: 0,
          stagger: 0.045,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform",
        },
      ),
    );
  }
  const dialog = document.querySelector("#gallery-dialog");
  let release = null;
  for (const trigger of document.querySelectorAll("[data-gallery]")) {
    trigger.addEventListener("click", async (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      const { openGallery } = await import("./gallery.jsx");
      release = openGallery(dialog, Number(trigger.dataset.gallery));
      dialog.showModal();
    });
  }
  dialog.addEventListener("close", () => {
    release?.();
    release = null;
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  });
}
