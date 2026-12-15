import { seedDatabase } from "../src/lib/server/seed.js";
import path from "node:path";

const dataDir = path.resolve(process.env.GC_DATA_DIR || "../data");
const dbPath = path.resolve(process.env.GC_DB_PATH || "var/gc.db");
const db = seedDatabase(dbPath, dataDir);
const count = (t) => db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n;
console.log(`Seeded ${dbPath}: ${count("cards")} cards, ${count("arenas")} arenas, ${count("sessions")} sessions, ${count("moves")} moves, ${count("cues")} cues`);
db.close();
