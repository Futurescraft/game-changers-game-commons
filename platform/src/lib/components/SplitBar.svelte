<script>
  import { t } from "#lib/i18n/index.svelte.js";
  import { money } from "#lib/money.js";
  // One payment drawn as a bar. Give it `segments` (key, label, value), or `parts` from economy.js: the artist, the platform and the
  // commons pool, and for a branch the branch's fund. Keys with a colour: branch, artist, platform, pool, cost, fees.
  let { parts = null, segments = null, unit = "BREAD" } = $props();
  const fmt = (n) => n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rows = $derived.by(() => {
    if (segments) return segments.filter((s) => s.value > 0 || s.keep);
    const withBranch = parts.branch !== undefined;
    return [
      ...(withBranch ? [{ key: "branch", label: t("split.branch"), value: parts.branch, keep: true }] : []),
      ...(!withBranch || parts.artist > 0 ? [{ key: "artist", label: withBranch ? t("split.claim") : t("split.artist"), value: parts.artist, keep: true }] : []),
      { key: "platform", label: t("split.platform"), value: parts.platform, keep: true },
      { key: "pool", label: t("split.pool"), value: parts.pool, keep: true }
    ];
  });
  const total = $derived(parts ? parts.total : rows.reduce((sum, s) => sum + s.value, 0));
  const share = (n) => (total ? (n / total) * 100 : 0);
  const aria = $derived(t("split.ariaAny", { total: fmt(total), unit, list: rows.map((s) => `${s.label} ${fmt(s.value)}`).join(", ") }));
</script>

<div class="split">
  <div class="bar" role="img" aria-label={aria}>
    {#each rows as s (s.key)}<span class={s.key} style={`width: ${s.key === "pool" ? Math.max(share(s.value), 1.5) : share(s.value)}%`}></span>{/each}
  </div>
  <ul class="legend">
    {#each rows as s (s.key)}<li><i class={s.key}></i> {s.label} <strong>{money(s.value, unit)}</strong></li>{/each}
  </ul>
</div>

<style>
  .bar { display: flex; height: 0.9rem; border-radius: 999px; overflow: hidden; background: #e6e2d4; }
  .branch { background: #1b1b1a; }
  .artist { background: var(--accent); }
  .platform { background: #b9b3a1; }
  .pool { background: #d49a1f; }
  .cost { background: #8a8577; }
  .fees { background: #cfc9b8; }
  .legend { display: flex; flex-wrap: wrap; gap: 0.25rem 1.25rem; list-style: none; padding: 0; margin: 0.6rem 0 0; font-size: var(--step--1); color: var(--muted); }
  .legend i { display: inline-block; width: 0.65rem; height: 0.65rem; border-radius: 50%; margin-right: 0.3rem; }
  .legend strong { color: var(--ink); font-variant-numeric: tabular-nums; }
</style>
