#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { migrateLegacy } from "../lib/migrate.mjs";
import { validateAll, validateBundle } from "../lib/validate.mjs";
import { checkParity } from "../lib/parity.mjs";
import { runDetect } from "../lib/detect.mjs";
import { exportCsv, importCsv } from "../lib/csv.mjs";
import { initFromDraft } from "../lib/intake.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const [command, arg] = process.argv.slice(2);

function printValidation(results) {
  let failed = false;
  results.forEach((r) => {
    console.log(`${r.errors.length ? "FAIL" : "ok  "} ${r.slug}: ${r.errors.length} errors, ${r.warnings.length} warnings`);
    r.errors.forEach((e) => console.log(`  error:   ${e}`));
    r.warnings.forEach((w) => console.log(`  warning: ${w}`));
    if (r.errors.length) failed = true;
  });
  return failed;
}

switch (command) {
  case "migrate-legacy": {
    const out = migrateLegacy(root);
    console.log(`Cards exported: ${out.cards}`);
    out.summaries.forEach((s) => console.log(`Session ${s.slug}: ${s.moves} moves`));
    const counts = out.issues.reduce((acc, i) => ({ ...acc, [i.severity]: (acc[i.severity] || 0) + 1 }), {});
    console.log(`Report: data/sessions/MIGRATION_REPORT.md  ${JSON.stringify(counts)}`);
    break;
  }
  case "validate": {
    const results = arg
      ? [{ slug: path.basename(arg), ...validateBundle(root, path.resolve(arg)) }]
      : validateAll(root);
    process.exitCode = printValidation(results) ? 1 : 0;
    break;
  }
  case "parity": {
    const { checked, failures } = checkParity(root);
    console.log(`Checked ${checked} legacy records`);
    failures.forEach((f) => console.log(`  mismatch: ${f}`));
    console.log(failures.length ? "PARITY FAILED" : "PARITY OK");
    process.exitCode = failures.length ? 1 : 0;
    break;
  }
  case "detect": {
    if (!arg) { console.log("Usage: gc-session detect <bundleDir> [--threshold 0.6] [--out file] [--compare]"); process.exitCode = 1; break; }
    const flags = process.argv.slice(4);
    const flag = (name) => { const i = flags.indexOf(name); return i >= 0 ? flags[i + 1] : undefined; };
    const result = runDetect(root, path.resolve(arg), {
      threshold: Number(flag("--threshold")) || 0.5,
      out: flag("--out") ? path.resolve(flag("--out")) : undefined,
      compare: flags.includes("--compare")
    });
    console.log(`Detected ${result.detected} moves -> ${result.target}`);
    if (result.evaluation) {
      const e = result.evaluation;
      console.log(`Confirmed with time: ${e.confirmed}; matched: ${e.truePositives}`);
      console.log(`Precision ${(e.precision * 100).toFixed(0)}%  Recall ${(e.recall * 100).toFixed(0)}%  Median start error ${e.medianAbsErrorSeconds ?? "n/a"} s`);
      e.missed.forEach((m) => console.log(`  missed: ${m}`));
      e.extra.forEach((m) => console.log(`  extra:  ${m}`));
    }
    break;
  }
  case "export-csv": {
    const out = process.argv[4];
    if (!arg || !out) { console.log("Usage: gc-session export-csv <bundleDir> <file.csv>"); process.exitCode = 1; break; }
    console.log(`Wrote ${exportCsv(root, path.resolve(arg), path.resolve(out))} moves to ${out}`);
    break;
  }
  case "import-csv": {
    const file = process.argv[4];
    if (!arg || !file) { console.log("Usage: gc-session import-csv <bundleDir> <file.csv>"); process.exitCode = 1; break; }
    const r = importCsv(root, path.resolve(arg), path.resolve(file));
    console.log(`moves.json now has ${r.total} moves (${r.added} added, ${r.updated} updated)`);
    r.problems.forEach((p) => console.log(`  problem: ${p}`));
    console.log("Run `gc-session validate` next.");
    break;
  }
  case "init": {
    const slugFlag = process.argv.indexOf("--slug");
    if (!arg) { console.log("Usage: gc-session init <draft-or-submission.json> [--slug name]"); process.exitCode = 1; break; }
    try {
      const r = initFromDraft(root, path.resolve(arg), { slug: slugFlag >= 0 ? process.argv[slugFlag + 1] : undefined });
      console.log(`Created ${path.relative(root, r.dir)}: ${r.written.join(", ")}; ${r.moves} moves, ${r.timed} with a time.`);
      console.log("Next: put the recording link in session.json, add the transcript, review the moves, then `gc-session validate`.");
    } catch (e) {
      console.log(`Could not create the bundle: ${e.message}`);
      process.exitCode = 1;
    }
    break;
  }
  default:
    console.log("Usage: gc-session <migrate-legacy | init <draft> | validate [bundleDir] | parity | detect <bundleDir> | export-csv <bundleDir> <file> | import-csv <bundleDir> <file>>");
    process.exitCode = command ? 1 : 0;
}
