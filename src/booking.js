import { t, api, element, button, stored, dayLabel } from "./ui.js";
const widgets = new Set();
let receipt = stored.get("receipt");
let counter = 0;
const uuidRule = "[0-9a-fA-F-]{36}";
function downloadIcs({ slot, code }) {
  const stamp = (date) =>
    new Date(date)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const end = new Date(new Date(slot.start).getTime() + 1800000);
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ritam Studio//Demo//EN",
    "BEGIN:VEVENT",
    "UID:" + slot.id + "@ritam-studio",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(slot.start),
    "DTEND:" + stamp(end),
    "SUMMARY:Ritam Studio - demo",
    "DESCRIPTION:" +
      t("Šifra za otkazivanje", "Cancellation code") +
      " " +
      code,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/calendar;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Ritam-" + slot.id + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function publish(value) {
  receipt = value;
  stored.set("receipt", value);
  widgets.forEach((fn) => fn());
}
export function mountBooking(root) {
  const uid = "date-" + ++counter;
  let request = 0,
    alive = true,
    pending = null;
  const note = (text) => {
    const p = element("p", text, "notice");
    p.setAttribute("role", "status");
    return p;
  };
  async function cancel(slot, code, status, btn) {
    btn.disabled = true;
    try {
      await api("calendar", { action: "cancel", slot, code });
      publish(receipt?.slot.id === slot ? null : receipt);
      await show(t("Termin je otkazan.", "Booking cancelled."));
    } catch (e) {
      status.textContent =
        e.status === 404
          ? t(
              "Provjeri datum, vrijeme i šifru.",
              "Check the date, time and code.",
            )
          : t(
              "Otkazivanje nije uspjelo. Pokušaj ponovo.",
              "Cancellation failed. Please retry.",
            );
      btn.disabled = false;
    }
  }
  function recovery() {
    const wrap = element("details");
    wrap.append(
      element("summary", t("Otkaži pomoću šifre", "Cancel with a code")),
    );
    const form = element("form");
    const fields = [
      ["date", t("Datum", "Date")],
      ["time", t("Vrijeme u Sarajevu", "Sarajevo time")],
      ["text", t("Šifra sa potvrde", "Confirmation code")],
    ].map(([type, title], i) => {
      const label = element("label", title);
      const field = element("input");
      field.id = uid + "-recover-" + i;
      label.htmlFor = field.id;
      field.type = type;
      field.required = true;
      if (type === "text") {
        field.pattern = uuidRule;
        field.maxLength = 36;
      }
      form.append(label, field);
      return field;
    });
    const status = note(""),
      btn = element(
        "button",
        t("Potvrdi otkazivanje", "Confirm cancellation"),
        "subtle-btn",
      );
    form.append(btn, status);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      cancel(
        fields[0].value + "_" + fields[1].value.replace(":", ""),
        fields[2].value.trim().toLowerCase(),
        status,
        btn,
      );
    });
    wrap.append(form);
    return wrap;
  }
  async function show(message = "") {
    const ticket = ++request;
    if (!alive) return;
    root.replaceChildren();
    if (receipt) {
      const item = receipt;
      const heading = element(
        "h3",
        t("Termin je potvrđen.", "Your slot is confirmed."),
      );
      const info = element(
        "p",
        dayLabel(item.slot.date) + " · " + item.slot.time + " · Sarajevo",
      );
      const ref = element(
        "p",
        t("Šifra za otkazivanje: ", "Cancellation code: ") + item.code,
        "ref",
      );
      const status = note(message);
      const cancelBtn = button(
        t("Otkaži ovaj termin", "Cancel this slot"),
        () => {
          const confirm = button(t("Da, otkaži", "Yes, cancel"), () =>
            cancel(item.slot.id, item.code, status, confirm),
          );
          actions.replaceChildren(
            confirm,
            button(
              t("Zadrži termin", "Keep booking"),
              () => show(),
              "subtle-btn",
            ),
          );
        },
        "subtle-btn",
      );
      const actions = element("div", null, "booking-actions");
      actions.append(
        button(
          t("Preuzmi .ics", "Download .ics"),
          () => downloadIcs(item),
          "btn primary",
        ),
        cancelBtn,
      );
      root.append(
        heading,
        info,
        ref,
        actions,
        status,
        button(
          t("Rezerviši još jedan termin", "Book another slot"),
          () => publish(null),
          "subtle-btn",
        ),
      );
      return;
    }
    root.append(
      element("h3", t("Slobodni termini", "Available slots")),
      note(message || t("Učitavanje rasporeda…", "Loading the calendar…")),
    );
    let slots;
    try {
      ({ slots } = await api("calendar"));
    } catch {
      if (!alive || ticket !== request) return;
      root.append(
        note(
          t(
            "Raspored trenutno nije dostupan.",
            "The calendar is currently unavailable.",
          ),
        ),
        button(t("Pokušaj ponovo", "Try again"), () => show()),
      );
      return;
    }
    if (!alive || ticket !== request) return;
    root.replaceChildren(
      element("h3", t("Odaberi datum i vrijeme", "Choose a date and time")),
    );
    if (message) root.append(note(message));
    if (!slots.length) {
      root.append(
        note(
          t(
            "Trenutno nema slobodnih termina.",
            "There are no open slots right now.",
          ),
        ),
        recovery(),
      );
      return;
    }
    const label = element("label", t("Datum", "Date"));
    label.htmlFor = uid;
    const select = element("select");
    select.id = uid;
    for (const date of new Set(slots.map((s) => s.date))) {
      const opt = element("option", dayLabel(date));
      opt.value = date;
      select.append(opt);
    }
    const times = element("div", null, "slots"),
      status = note("");
    let chosen;
    const confirm = button(
      t("Potvrdi rezervaciju", "Confirm booking"),
      async () => {
        if (!chosen) return;
        const selected = chosen;
        if (!pending || pending.slot !== selected.id)
          pending = { slot: selected.id, code: crypto.randomUUID() };
        confirm.disabled = true;
        select.disabled = true;
        times.querySelectorAll("button").forEach((b) => (b.disabled = true));
        status.textContent = t("Potvrđivanje…", "Confirming…");
        try {
          const data = await api("calendar", { action: "book", ...pending });
          pending = null;
          publish(data);
        } catch (e) {
          if (e.status === 409) {
            pending = null;
            await show(
              t(
                "Taj termin više nije slobodan. Izaberi drugi.",
                "That slot has just been taken. Please choose another.",
              ),
            );
          } else {
            select.disabled = false;
            confirm.disabled = false;
            times
              .querySelectorAll("button")
              .forEach((b) => (b.disabled = false));
            status.textContent =
              e.status === 429
                ? t(
                    "Dnevni limit rezervacija je dostignut.",
                    "The daily booking limit has been reached.",
                  )
                : t(
                    "Potvrda nije stigla. Pokušaj ponovo.",
                    "Confirmation did not arrive. Please retry.",
                  );
          }
        }
      },
      "btn primary",
    );
    const draw = () => {
      chosen = null;
      confirm.disabled = true;
      times.replaceChildren();
      status.textContent = t(
        "Odaberi slobodno vrijeme.",
        "Choose an open time.",
      );
      for (const entry of slots.filter((s) => s.date === select.value)) {
        const b = button(
          entry.time,
          () => {
            chosen = entry;
            times
              .querySelectorAll("button")
              .forEach((el) =>
                el.setAttribute("aria-pressed", String(el === b)),
              );
            confirm.disabled = false;
            status.textContent =
              dayLabel(entry.date) + " · " + entry.time + " · Sarajevo";
          },
          "slot",
        );
        b.setAttribute("aria-pressed", "false");
        times.append(b);
      }
    };
    select.addEventListener("change", draw);
    draw();
    root.append(label, select, times, status, confirm, recovery());
  }
  const refresh = () => show();
  widgets.add(refresh);
  show();
  return () => {
    alive = false;
    widgets.delete(refresh);
  };
}
