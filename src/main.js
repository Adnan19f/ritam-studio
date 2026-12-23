import { t } from "./ui.js";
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
  import("./gallery.js").then(({ initGallery }) =>
    initGallery(document.querySelector("#projekti")),
  );
  const dialog = document.querySelector("#plan-dialog");
  for (const link of document.querySelectorAll(".plan-cta")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      dialog.querySelector("h2").textContent =
        link.dataset.plan + " · " + t("Demo pretplata", "Demo subscription");
      dialog.showModal();
    });
  }
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
}
