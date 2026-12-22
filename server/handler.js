import { available, changeBooking } from "./calendar.js";
import { allowRequest } from "./limit.js";
import { chat } from "./chat.js";

export default async function handler(req, res) {
  const send = (status, data) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(data));
  };
  try {
    const path = new URL(req.url, "http://localhost").pathname.replace(
      /\/$/,
      "",
    );
    if (path === "/api/calendar" && req.method === "GET")
      return send(200, { slots: await available(), zone: "Europe/Sarajevo" });
    if (!["/api/calendar", "/api/chat"].includes(path))
      return send(404, { error: "unknown" });
    if (req.method !== "POST") return send(405, { error: "method" });
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host)
      return send(403, { error: "origin" });
    if (!/^application\/json\b/i.test(req.headers["content-type"] || ""))
      return send(415, { error: "format" });
    if (Number(req.headers["content-length"]) > 4096)
      return send(413, { error: "size" });
    let body = req.body;
    if (body === undefined) {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk.toString();
        if (Buffer.byteLength(raw) > 4096) return send(413, { error: "size" });
      }
      body = raw;
    }
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return send(400, { error: "invalid" });
      }
    }
    if (!body || typeof body !== "object" || Array.isArray(body))
      return send(400, { error: "invalid" });
    if (path === "/api/chat" && !(await allowRequest(req, "chat", 20)))
      return send(429, { error: "limit" });
    if (
      path === "/api/calendar" &&
      body.action === "book" &&
      !(await allowRequest(req, "booking", 8))
    )
      return send(429, { error: "limit" });
    const [status, data] =
      path === "/api/chat" ? await chat(body) : await changeBooking(body);
    return send(status, data);
  } catch {
    return send(503, { error: "unavailable" });
  }
}
