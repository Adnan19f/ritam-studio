import { get, put, del, list, BlobPreconditionFailedError } from "@vercel/blob";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const remote = Boolean(process.env.VERCEL);
let db;
async function sqlite() {
  if (!db) {
    const { DatabaseSync } = await import("node:sqlite");
    if (!db) {
      const dir = process.env.RITAM_DATA_DIR || ".ritam-data";
      mkdirSync(dir, { recursive: true });
      db = new DatabaseSync(join(dir, "studio.sqlite"));
      db.exec(
        "PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, value TEXT, version INTEGER, expires INTEGER)",
      );
      db.prepare("DELETE FROM records WHERE expires < ?").run(Date.now());
    }
  }
  return db;
}

export async function read(id) {
  if (remote) {
    const result = await get(id, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) return null;
    return {
      value: await new Response(result.stream).text(),
      version: result.blob.etag,
    };
  }
  return (
    (await sqlite())
      .prepare("SELECT value, version FROM records WHERE id=? AND expires>?")
      .get(id, Date.now()) || null
  );
}

// A missing version means create-only. A supplied version must still match.
export async function save(id, value, version, days = 29) {
  if (remote) {
    try {
      await put(id, value, {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: "text/plain",
        ttlDays: days,
        ...(version ? { ifMatch: version, allowOverwrite: true } : {}),
      });
      return true;
    } catch (error) {
      if (
        error instanceof BlobPreconditionFailedError ||
        /already exists|allowoverwrit|already_exists/i.test(error.message)
      )
        return false;
      throw error;
    }
  }
  const store = await sqlite();
  if (version !== undefined)
    return Boolean(
      store
        .prepare(
          "UPDATE records SET value=?,version=version+1 WHERE id=? AND version=?",
        )
        .run(value, id, version).changes,
    );
  return Boolean(
    store
      .prepare("INSERT OR IGNORE INTO records VALUES(?,?,1,?)")
      .run(id, value, Date.now() + days * 86400000).changes,
  );
}
export async function remove(id, version) {
  if (remote) {
    try {
      await del(id, { ifMatch: version });
      return true;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false;
      throw error;
    }
  }
  return Boolean(
    (await sqlite())
      .prepare("DELETE FROM records WHERE id=? AND version=?")
      .run(id, version).changes,
  );
}
export async function booked() {
  const prefix = "slots/";
  if (remote) {
    let cursor;
    const names = [];
    do {
      const page = await list({ prefix, cursor, limit: 1000 });
      names.push(
        ...page.blobs.map((blob) => blob.pathname.slice(prefix.length)),
      );
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return new Set(names);
  }
  return new Set(
    (await sqlite())
      .prepare(
        "SELECT substr(id,7) AS slot FROM records WHERE id LIKE 'slots/%' AND expires>?",
      )
      .all(Date.now())
      .map((row) => row.slot),
  );
}
export async function takeModelBudget() {
  const id = "budget/" + new Date().toISOString().slice(0, 10);
  for (let attempt = 0; attempt < 3; attempt++) {
    const previous = await read(id);
    const count = Number(previous?.value || 0);
    if (count >= 80) return false;
    if (await save(id, String(count + 1), previous?.version, 2)) return true;
  }
  return false;
}
