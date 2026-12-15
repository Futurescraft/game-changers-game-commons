import { listSessions } from "#lib/server/queries.js";
import { readPastEvents } from "#lib/server/pastEvents.js";
import { readBranches } from "#lib/server/branches.js";

// The branches still being made with their partners, shown as ongoing collaborations next to the documented sessions.
// A branch made for a single event says `ongoing: false` and is shown on its own, as an edition made for an event.
function branchRows(lang, keep) {
  return readBranches(lang).branches.filter(keep).map((b) => ({
    id: b.id,
    title: b.title,
    partner: b.partner,
    status: b.status,
    why: b.why,
    image: b.hero ? `assets/${b.hero.image}` : b.book?.cover ?? null,
    cover: !b.hero && !!b.book?.cover,
    book: b.book ? { title: b.book.title, subtitle: b.book.subtitle, authors: b.book.authors, publisher: b.book.publisher, year: b.book.year } : null,
    links: b.links ?? (b.book ? [{ label: b.book.title, url: b.book.url }] : [])
  }));
}

export function load({ locals }) {
  return {
    sessions: listSessions(),
    ongoing: branchRows(locals.lang, (b) => b.ongoing !== false),
    forEvent: branchRows(locals.lang, (b) => b.ongoing === false),
    past: readPastEvents()
  };
}
