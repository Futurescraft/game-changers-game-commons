<script>
  import { t, tn } from "#lib/i18n/index.svelte.js";

  // The tree of editions as a timeline: years across, one row for each edition under the version it grows from, the original deck as a bar over the years it was made.
  // Select an edition to light up its line back to the original deck and to see what it shares with others.
  let { view, selected = $bindable(null), onselect = () => {}, ariaLabel = "" } = $props();

  const LINEAGE = ["#a07a35", "#4f7f5f", "#b4513c", "#6b6f8a", "#a35f9a", "#3b7fb8", "#7a8f3c", "#c0803a", "#2f8a8a", "#8a5a7a"];
  const INK = "#2b2a27";

  const byId = $derived(new Map(view.nodes.map((n) => [n.id, n])));
  const root = $derived(view.nodes.find((n) => !n.parent));
  const editions = $derived(view.nodes.filter((n) => n.parent));
  let hover = $state(null);

  // The line from the selected edition back to the original deck, and the editions that grow from it.
  const focus = $derived(selected && selected !== root.id);
  const lineage = $derived.by(() => {
    const ids = new Set();
    for (let n = byId.get(selected); n; n = byId.get(n.parent)) ids.add(n.id);
    return ids;
  });
  const kids = $derived(new Set(view.nodes.filter((n) => n.parent === selected).map((n) => n.id)));
  const shared = $derived(view.links.filter((l) => l.a === selected || l.b === selected));

  const colour = (n) => (n.lineage == null ? INK : LINEAGE[n.lineage % LINEAGE.length]);
  const labelled = (n) => !n.fictional || n.id === selected || n.id === hover || lineage.has(n.id) || kids.has(n.id);
  const leafPath = (r) => `M 0 ${r * 1.5} C ${r * 1.4} ${r * 0.6} ${r * 1.4} ${-r * 0.8} 0 ${-r * 1.5} C ${-r * 1.4} ${-r * 0.8} ${-r * 1.4} ${r * 0.6} 0 ${r * 1.5} Z`;
  const base = (n) => byId.get(n.parent)?.title ?? "";
  const arc = (a, b) => {
    const bow = Math.min(view.width - 6, Math.max(a.x, b.x) + 56);
    return `M ${a.x} ${a.y} C ${bow} ${a.y} ${bow} ${b.y} ${b.x} ${b.y}`;
  };
  const strip = (p) => {
    const step = Math.min(7, (view.colW - 12) / p.events.length);
    return p.events.map((e, i) => ({ ...e, x: p.x - ((p.events.length - 1) * step) / 2 + i * step }));
  };
  const labelW = (n) => Math.min(46, n.title.length) * 0.52 * fontSize;
  // Labels shrink with the rows, so a crowded picture stays readable.
  const fontSize = $derived(Math.min(14, view.rowH * 0.8));
  const short = (s, n = 46) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

  function pick(id) {
    selected = id;
    onselect(id);
  }
  const key = (id) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(id);
    }
  };
</script>

<div class="scroll">
<svg viewBox={`0 0 ${view.width} ${view.height}`} class="tree" role="group" aria-label={ariaLabel}>
  {#each view.years as y (y.year)}
    <line x1={y.edge} x2={y.edge} y1="26" y2={view.height - 12} class="grid" />
    <text x={y.x} y="18" text-anchor="middle" class="year">{y.year}</text>
  {/each}
  <line x1={view.edge} x2={view.edge} y1="26" y2={view.height - 12} class="grid" />

  {#if view.today}
    <line x1={view.today} x2={view.today} y1="26" y2={view.height - 12} class="today" />
    <text x={view.today + 5} y="36" class="today-label">{t("tree.today")}</text>
  {/if}

  <!-- events where the game was played and nothing is processed yet -->
  {#each view.played as p (p.year)}
    <g class="played">
      {#each strip(p) as e (e.id)}<circle cx={e.x} cy="50" r="2.6" />{/each}
      <title>{tn("tree.playedIn", p.events.length, { year: p.year })}: {p.events.map((e) => e.name).join(", ")}</title>
    </g>
  {/each}
  <text x={view.edge + 8} y="53" class="strip-label">{t("tree.playedKey")}</text>

  <!-- descent: each edition hangs from the one it grows from -->
  {#each editions as n (n.id)}
    <path d={n.stem} class="edge" class:ghost={n.fictional} class:dim={focus && !lineage.has(n.id)} class:on={focus && lineage.has(n.id)} stroke={colour(n)}>
      <title>{n.title}: {t("tree.basedOn")} {base(n)}</title>
    </path>
  {/each}

  <!-- what the selected edition shares with others -->
  {#each shared as l (l.a + l.b)}
    {@const a = byId.get(l.a)}
    {@const b = byId.get(l.b)}
    <path d={arc(a, b)} class="relation"><title>{a.title} and {b.title}{l.cards ? `, ${tn("tree.sharedCards", l.cards)}` : ""}{l.players ? `, ${tn("tree.sharedPlayers", l.players)}` : ""}</title></path>
  {/each}

  <!-- the original deck -->
  {#if root}
    <g class="bar" class:picked={selected === root.id} role="button" tabindex="0" aria-label={`${root.title}: ${t("tree.originalAria")}`} onclick={() => pick(root.id)} onkeydown={key(root.id)}>
      <rect x={view.bar.x1} y={view.bar.y - 10} width={view.bar.x2 - view.bar.x1} height="20" rx="10" />
      <text x={(view.bar.x1 + view.bar.x2) / 2} y={view.bar.y + 4.5} text-anchor="middle">{t("tree.original")}</text>
    </g>
  {/if}

  <!-- editions -->
  {#each editions as n (n.id)}
    <g transform={`translate(${n.x} ${n.y})`} class={`node state-${n.state}`} class:fiction={n.fictional} class:picked={selected === n.id} class:dim={focus && !lineage.has(n.id) && !kids.has(n.id) && hover !== n.id} role="button" tabindex="0" aria-label={`${n.title}, ${n.state}`} style={`--c: ${colour(n)}`} onclick={() => pick(n.id)} onkeydown={key(n.id)} onpointerenter={() => (hover = n.id)} onpointerleave={() => (hover = null)} onfocus={() => (hover = n.id)} onblur={() => (hover = null)}>
      <rect x={-n.r - 9} y={-view.rowH / 2} width={n.labelX - n.x + (labelled(n) ? labelW(n) + 6 : n.r + 9)} height={view.rowH} class="target" />
      {#if selected === n.id}<circle r={n.r + 5} class="halo" />{/if}
      {#each n.plays as p (p.id)}
        <line x1={n.r} x2={p.x - n.x} y1="0" y2="0" class="play-line" />
      {/each}
      {#if n.state === "leaf"}
        <path d={leafPath(n.r)} transform="rotate(-35)" class="glyph" />
      {:else if n.state === "thread"}
        <path d={`M 0 ${-n.r - 1} L ${n.r + 1} 0 L 0 ${n.r + 1} L ${-n.r - 1} 0 Z`} class="glyph" />
      {:else}
        <circle r={n.r} class="glyph" />
      {/if}
      {#each n.plays as p (p.id)}
        <circle cx={p.x - n.x} cy="0" r="4.2" class="play"><title>{p.title}, {p.year}{p.place ? `, ${p.place}` : ""}. {t("tree.playedWith")}</title></circle>
      {/each}
      {#if labelled(n)}<text x={n.labelX - n.x} y={fontSize * 0.32} class="label" style={`font-size: ${fontSize}px`}>{short(n.title)}</text>{/if}
      <title>{n.title}{n.year ? ` (${n.year})` : ""}</title>
    </g>
  {/each}
</svg>
</div>

<style>
  .scroll { overflow-x: auto; }
  .tree { width: 100%; height: auto; display: block; }
  /* A phone cannot read a picture shrunk to its width, so the picture keeps a readable size and scrolls. */
  @media (max-width: 52rem) { .tree { min-width: 40rem; } }
  .grid { stroke: #e7e3d8; stroke-width: 1; }
  .year { font-size: 12.5px; fill: var(--muted); }
  .today { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 4 4; opacity: 0.55; }
  .today-label { font-size: 12.5px; fill: var(--ink); font-weight: 600; }
  .played circle { fill: #8a887f; }
  .played:hover circle { fill: var(--accent); }
  .strip-label { font-size: 12.5px; fill: var(--muted); }
  .edge { fill: none; stroke-width: 2; stroke-linecap: round; opacity: 0.8; }
  .edge.ghost { stroke-dasharray: 3 4; opacity: 0.55; stroke-width: 1.6; }
  .edge.dim { opacity: 0.16; }
  .edge.on { opacity: 1; stroke-width: 3.2; stroke-dasharray: none; }
  .relation { fill: none; stroke: var(--ink); stroke-width: 1.4; stroke-dasharray: 2 4; opacity: 0.7; stroke-linecap: round; }
  .bar { cursor: pointer; outline: none; }
  .bar rect { fill: var(--ink); }
  .bar text { font-size: 13.5px; fill: #fff; font-weight: 600; pointer-events: none; }
  .bar.picked rect, .bar:focus-visible rect { stroke: var(--accent); stroke-width: 3; }
  .node { cursor: pointer; outline: none; }
  .node .target { fill: transparent; }
  .node .glyph { fill: var(--c); stroke: #fff; stroke-width: 1.5; }
  .state-bud .glyph { fill: #fff; stroke: var(--c); stroke-width: 2.2; stroke-dasharray: 3.5 2.5; }
  .state-pending .glyph { fill: #fff; stroke: var(--c); stroke-width: 2; stroke-dasharray: 1.5 3; stroke-linecap: round; }
  .state-thread .glyph { fill: #fff; stroke: var(--c); stroke-width: 2.2; }
  .play { fill: #fff; stroke: var(--c); stroke-width: 2; }
  .play-line { stroke: var(--c); stroke-width: 1.6; stroke-dasharray: 2 3; }
  .node.fiction .glyph { opacity: 0.7; }
  .node.dim { opacity: 0.4; }
  .halo { fill: none; stroke: var(--ink); stroke-width: 2; }
  .node:hover .target, .node:focus-visible .target { fill: rgb(0 0 0 / 0.045); }
  .node:focus-visible .target { stroke: var(--accent); stroke-width: 2; }
  .label { fill: var(--ink); pointer-events: none; paint-order: stroke; stroke: var(--paper); stroke-width: 3px; stroke-linejoin: round; }
  .node.picked .label { font-weight: 700; }
</style>
