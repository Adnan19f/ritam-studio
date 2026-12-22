import { t, en, element, button, api, stored } from "./ui.js";
import { answers } from "./knowledge.js";
import { mountBooking } from "./booking.js";
export function initChat() {
  const panel = document.querySelector("#chat-panel"),
    launcher = document.querySelector("#launcher");
  const head = element("div", null, "chat-head");
  head.append(element("span", "r.", "crest"));
  const titles = element("div");
  const title = element("h2", "Ritam " + t("asistent", "assistant"));
  title.id = "chat-title";
  titles.append(
    title,
    element("small", t("AI asistent studija", "Studio AI assistant")),
  );
  const close = button("×", () => toggle(false), "icon-button");
  close.setAttribute("aria-label", t("Zatvori razgovor", "Close conversation"));
  head.append(titles, close);
  const scroll = element("div", null, "chat-scroll"),
    log = element("div");
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");
  const say = (s, user = false) => {
    log.append(element("p", s, "msg" + (user ? " user" : "")));
    scroll.scrollTop = scroll.scrollHeight;
  };
  say(
    t(
      "Zdravo! Ja sam Ritamov AI asistent. Mogu ti pomoći oko cijena, usluga ili probnog termina.",
      "Hello! I’m Ritam’s AI assistant. I can help with plans, services or a demo booking.",
    ),
  );
  let lastTopic = null,
    bookArea = null,
    bookingCleanup = null,
    busy = false;
  const topics = element("div", null, "topics");
  const showTopics = (ids) => {
    for (const id of ids) {
      if (!Object.hasOwn(answers, id)) continue;
      say(answers[id][en ? 1 : 0]);
      lastTopic = id;
    }
    if (ids.some((id) => id === "booking" || id === "cancel")) {
      if (bookArea) {
        bookingCleanup?.();
        bookArea.remove();
      }
      bookArea = element("div", null, "chat-book");
      log.append(bookArea);
      bookingCleanup = mountBooking(bookArea);
    }
    scroll.scrollTop = scroll.scrollHeight;
  };
  for (const [id, label] of [
    ["services", t("Usluge", "Services")],
    ["pricing", t("Cijene", "Pricing")],
    ["booking", t("Rezerviši termin", "Book a slot")],
    ["projects", t("Projekti", "Projects")],
  ]) {
    topics.append(
      button(label, () => {
        say(label, true);
        showTopics([id]);
      }),
    );
  }
  scroll.append(log, topics);
  const form = element("form", null, "chat-form"),
    input = element("input");
  input.maxLength = 480;
  input.placeholder = t("Napiši pitanje…", "Type a question…");
  input.setAttribute("aria-label", input.placeholder);
  input.required = true;
  const send = element("button", "↑");
  send.setAttribute("aria-label", t("Pošalji pitanje", "Send question"));
  form.append(input, send);
  const foot = element("div", null, "chat-foot");
  foot.append(
    document.createTextNode(
      t(
        "Pitanje može obraditi Anthropic. ",
        "Anthropic may process your question. ",
      ),
    ),
  );
  const link = element("a", t("Privatnost", "Privacy"));
  link.href = en ? "./privacy.html" : "./privatnost.html";
  foot.append(link);
  const counter = element("span");
  foot.append(counter);
  let used = Number(stored.get("messages") || 0);
  const update = () => {
    counter.textContent =
      " · " + Math.max(0, 20 - used) + t(" poruka preostalo", " messages left");
    send.disabled = busy || used >= 20;
    input.disabled = used >= 20;
  };
  update();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = input.value.trim();
    if (!message || busy || used >= 20) return;
    busy = true;
    update();
    say(message, true);
    input.value = "";
    const status = element(
      "p",
      t("Asistent odgovara…", "Assistant is replying…"),
      "msg",
    );
    log.append(status);
    scroll.scrollTop = scroll.scrollHeight;
    try {
      const result = await api("chat", {
        message,
        lang: en ? "en" : "bs",
        lastTopic,
      });
      status.remove();
      used++;
      stored.set("messages", used);
      showTopics(result.topics);
    } catch {
      status.textContent = t(
        "Razgovor trenutno nije dostupan. Ponuđene teme i dalje rade.",
        "Chat is temporarily unavailable. You can still use the topic buttons.",
      );
    }
    busy = false;
    update();
    if (!panel.hidden && !input.disabled) input.focus({ preventScroll: true });
  });
  panel.setAttribute("role", "region");
  panel.setAttribute("aria-labelledby", "chat-title");
  panel.append(head, scroll, form, foot);
  function toggle(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) close.focus();
    else launcher.focus();
  }
  launcher.addEventListener("click", () => toggle(panel.hidden));
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggle(false);
  });
}
