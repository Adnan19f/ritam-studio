import { createHmac } from "node:crypto";
import { read, save } from "./storage.js";
export async function allowRequest(req, kind, limit) {
  if (!process.env.VERCEL) return true;
  const secret = process.env.RITAM_RATE_SECRET;
  if (!secret) return false;
  const address = String(
    req.headers["x-vercel-forwarded-for"] ||
      req.headers["x-forwarded-for"] ||
      "shared",
  )
    .split(",")[0]
    .trim();
  const day = new Date().toISOString().slice(0, 10);
  const token = createHmac("sha256", secret)
    .update(day + "|" + address)
    .digest("hex");
  const id = "limits/" + day + "/" + kind + "/" + token;
  for (let attempt = 0; attempt < 3; attempt++) {
    const old = await read(id);
    const count = Number(old?.value || 0);
    if (count >= limit) return false;
    if (await save(id, String(count + 1), old?.version, 1)) return true;
  }
  return false;
}
