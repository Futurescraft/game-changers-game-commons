import { getDb } from "#lib/server/db.js";

export function GET() {
  const { n } = getDb().prepare("SELECT COUNT(*) AS n FROM cards").get();
  return new Response(n > 0 ? "ok" : "empty", { status: n > 0 ? 200 : 503 });
}

// Not part of the static site.
export const prerender = false;

