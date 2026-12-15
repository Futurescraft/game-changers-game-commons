import { overview, mostPlayedCards, listSessions } from "#lib/server/queries.js";
import { readProgram } from "#lib/server/program.js";
import { localiseCards } from "#lib/server/translate.js";

// The landing page spotlights three documented sessions; the Sessions page lists them all.
const SPOTLIGHT = ["radical-vs-liberal-abundance-2026", "matadero-medialab-2025", "panke-gallery-edition"];

export function load({ locals }) {
  const program = readProgram(locals.lang);
  const next = program.editions.find((e) => e.status === "planning");
  const curatorOf = (id) => program.curators.find((c) => c.id === id);
  const shortName = (c) => c.name.split(" - ")[0];
  const nextCurators = (next?.curators ?? []).map(curatorOf).filter(Boolean);
  const host = nextCurators.filter((c) => c.status === "confirmed").map(shortName);
  const invited = nextCurators.filter((c) => c.status !== "confirmed").map(shortName);
  const soon = program.upcoming.map((e) => ({ id: e.id, title: e.title, venue: e.venue, date: e.date, time: e.time, url: e.link.url, label: e.link.label, blurb: e.blurb ?? null, edition: e.edition ?? null, image: e.image ?? null, image_alt: e.image_alt ?? "" }))[0] ?? null;
  return { stats: overview(), featured: localiseCards(mostPlayedCards(6), locals.lang), sessions: listSessions().filter((s) => SPOTLIGHT.includes(s.slug)).sort((a, b) => SPOTLIGHT.indexOf(a.slug) - SPOTLIGHT.indexOf(b.slug)), soon, next: next ? { title: next.title, host, invited, curators: nextCurators.map(shortName), bundle: next.bundle } : null };
}
