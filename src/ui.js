export const en = document.documentElement.lang === "en";
export const t = (bs, eng) => (en ? eng : bs);
export const stored = {
  get(key) {
    try {
      return JSON.parse(sessionStorage.getItem("ritam-" + key));
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      sessionStorage.setItem("ritam-" + key, JSON.stringify(value));
    } catch {
      /* Private browsing. */
    }
  },
};
export async function api(route, body) {
  const response = await fetch(
    "/api/" + route,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const data = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(data.error), { status: response.status });
  return data;
}
export function element(tag, value, cls) {
  const el = document.createElement(tag);
  if (value !== null && value !== undefined) el.textContent = value;
  if (cls) el.className = cls;
  return el;
}
export function button(label, onClick, cls = "chip") {
  const el = element("button", label, cls);
  el.type = "button";
  el.addEventListener("click", onClick);
  return el;
}
export function dayLabel(date) {
  return new Intl.DateTimeFormat(en ? "en-GB" : "bs-BA", {
    weekday: "short",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}
