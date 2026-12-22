import { createHash } from "node:crypto";
import { read, save, remove, booked } from "./storage.js";
const zone = "Europe/Sarajevo";
const formatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: zone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const offset = new Intl.DateTimeFormat("en", {
  timeZone: zone,
  timeZoneName: "shortOffset",
});
const times = ["09:00", "10:30", "12:00", "14:00", "15:30"];
export function schedule(now = new Date()) {
  const first = Date.parse(formatter.format(now) + "T12:00:00Z");
  const all = [];
  for (let n = 0; n < 14; n++) {
    const day = new Date(first + n * 86400000);
    if ([0, 6].includes(day.getUTCDay())) continue;
    const date = day.toISOString().slice(0, 10);
    const hours = Number(
      offset
        .formatToParts(day)
        .find((p) => p.type === "timeZoneName")
        .value.replace("GMT", ""),
    );
    for (const time of times) {
      const start = new Date(
        Date.parse(date + "T" + time + ":00Z") - hours * 3600000,
      );
      if (start.getTime() > now.getTime() + 30 * 60000)
        all.push({
          id: date + "_" + time.replace(":", ""),
          date,
          time,
          start: start.toISOString(),
        });
    }
  }
  return all;
}
export async function available() {
  const reserved = await booked();
  return schedule().filter((s) => !reserved.has(s.id));
}
export async function changeBooking(body) {
  const { slot, code, action } = body;
  if (
    typeof slot !== "string" ||
    !/^\d{4}-\d{2}-\d{2}_\d{4}$/.test(slot) ||
    typeof code !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      code,
    )
  )
    return [400, { error: "invalid" }];
  const id = "slots/" + slot;
  const digest = createHash("sha256").update(code).digest("hex");
  if (action === "cancel") {
    const entry = await read(id);
    if (!entry || entry.value !== digest) return [404, { error: "unknown" }];
    return (await remove(id, entry.version))
      ? [200, { ok: true }]
      : [409, { error: "conflict" }];
  }
  if (action !== "book") return [400, { error: "invalid" }];
  const chosen = schedule().find((s) => s.id === slot);
  if (!chosen) return [409, { error: "conflict" }];
  if ((await save(id, digest)) || (await read(id))?.value === digest)
    return [200, { slot: chosen, code }];
  return [409, { error: "conflict" }];
}
