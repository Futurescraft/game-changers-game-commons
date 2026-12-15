import { redirect } from "@sveltejs/kit";
import { url } from "#lib/paths.js";

export function GET() {
  redirect(307, url("/learn/pitch"));
}

