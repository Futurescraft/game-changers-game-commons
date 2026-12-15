import { redirect } from "@sveltejs/kit";
import { url } from "#lib/paths.js";

export function load() {
  redirect(307, url("/learn/pitch"));
}
