import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { localise } from "./translate.js";

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(config.dataDir, file), "utf8").replace(/^\uFEFF/, ""));

export function readProgram(lang) {
  const program = localise(readJson("program/series.json"), "program.json", lang);
  // A dated event that has happened is no longer "coming up": the Program and the landing page show only `upcoming`.
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = (program.events ?? []).filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return { ...program, upcoming };
}

export function readMaintenance(lang) {
  return localise(readJson("program/maintenance.json"), "maintenance.json", lang);
}

// Facilitators, commentators and translation verifiers, for the Peerticipants page.
export function readPeople() {
  const { _comment, ...people } = readJson("program/people.json");
  return people;
}

// The invited pool without the curator's balancing note, which is not shown on the site.
export function readInvited() {
  return readJson("program/invited.json").pool.filter((p) => p.in_pool).map(({ gender: _gender, left_out_reason: _reason, in_pool: _in, ...rest }) => rest);
}
