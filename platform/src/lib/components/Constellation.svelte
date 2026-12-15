<script>
  import { adjacency, detailLayout } from "#lib/constellation.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";

  // A map of themes. The overview is one bubble per theme, tied to the themes it shares links with. A theme opens below as two columns joined by lines.
  // ns is the prefix of the texts (cmap, fmap). Kind a is the left column, b the right column, c is listed apart. hrefOf(node) gives a node its page, preview(node) draws a picture for it.
  let { map, ns, colors = {}, hrefOf = () => null, preview = null } = $props();
  const palette = $derived({ a: "var(--side-first)", b: "var(--side-second)", c: "var(--muted)", ...colors });

  const KINDS = ["a", "b", "c"];
  let cluster = $state(null);
  let node = $state(null);
  let hoverCluster = $state(null);
  let hoverNode = $state(null);

  const byId = $derived(new Map(map.nodes.map((n) => [n.id, n])));
  const themes = $derived(new Map(map.clusters.map((c) => [c.id, c])));
  const adj = $derived(adjacency(map.links));
  const theme = $derived(cluster ? themes.get(cluster) : null);
  const picked = $derived(node ? byId.get(node) : null);
  const detail = $derived(cluster ? detailLayout(map, cluster, { top: 30 }) : null);
  const activeCluster = $derived(hoverCluster ?? cluster);
  const activeNode = $derived(hoverNode ?? node);
  const crossing = $derived(map.ties.reduce((s, x) => s + x.n, 0));
  const inTheme = (kind) => map.nodes.filter((n) => n.cluster === cluster && n.kind === kind);
  const tiesOf = (id) => map.ties.filter((x) => x.a === id || x.b === id).map((x) => ({ with: x.a === id ? x.b : x.a, n: x.n })).sort((x, y) => y.n - x.n || themes.get(x.with).name.localeCompare(themes.get(y.with).name));
  const partners = (id) => (adj.get(id) ?? []).map((p) => byId.get(p)).sort((x, y) => x.cluster.localeCompare(y.cluster) || x.label.localeCompare(y.label));
  const outside = (n) => (adj.get(n.id) ?? []).filter((p) => byId.get(p).cluster !== n.cluster).length;
  const inside = (n) => (adj.get(n.id) ?? []).length - outside(n);
  const countLine = (c) => KINDS.filter((k) => c.counts[k]).map((k) => tn(`${ns}.cnt.${k}`, c.counts[k])).join(" · ");
  // Where a member with no line in its theme is linked instead, or that it is not linked yet.
  const noteOf = (n) => {
    const names = [...new Set((adj.get(n.id) ?? []).map((id) => byId.get(id)).filter((p) => p.cluster !== n.cluster).map((p) => themes.get(p.cluster).name))];
    return names.length ? t(`${ns}.note.${n.kind}`, { themes: names.join(", ") }) : t(`${ns}.gap.${n.kind}`);
  };

  function pickCluster(id) {
    node = null;
    cluster = cluster === id ? null : id;
  }
  function pickNode(id) {
    node = node === id ? null : id;
    if (node) cluster = byId.get(id).cluster;
  }
  const keyed = (act) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      act();
    }
  };

  // ---- overview ----
  const wrap = (name, max = 12) => {
    const lines = [];
    for (const word of name.split(" ")) {
      if (lines.length && (lines[lines.length - 1] + " " + word).length <= max) lines[lines.length - 1] += " " + word;
      else lines.push(word);
    }
    return lines;
  };
  const ring = (c) => {
    const R = c.r - 4;
    const C = 2 * Math.PI * R;
    let at = 0;
    const total = c.size || 1;
    return KINDS.filter((k) => c.counts[k]).map((k) => {
      const len = (c.counts[k] / total) * C;
      const seg = { kind: k, R, dash: `${Math.max(0, len - 1.5)} ${C - Math.max(0, len - 1.5)}`, offset: -at };
      at += len;
      return seg;
    });
  };
  const tieLine = (x) => {
    const a = themes.get(x.a);
    const b = themes.get(x.b);
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ux = (b.x - a.x) / d;
    const uy = (b.y - a.y) / d;
    return { x1: a.x + ux * a.r, y1: a.y + uy * a.r, x2: b.x - ux * b.r, y2: b.y - uy * b.r, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  };
  const tieState = (x) => (activeCluster ? (x.a === activeCluster || x.b === activeCluster ? "on" : "off") : "rest");

  // ---- the open theme ----
  const clip = (s, n = 44) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  const rowState = (n) => {
    if (!activeNode) return "rest";
    if (n.id === activeNode) return "on";
    return (adj.get(activeNode) ?? []).includes(n.id) ? "pal" : "off";
  };
  const lineState = (l) => (!activeNode ? "rest" : l.a === activeNode || l.b === activeNode ? "on" : "off");
  const curve = (l) => `M 316 ${l.y1} C 450 ${l.y1} 450 ${l.y2} 584 ${l.y2}`;
</script>

{#snippet nodeButton(n)}
  <button type="button" class={`pick kind-${n.kind}`} aria-pressed={node === n.id} onclick={() => pickNode(n.id)}>{n.label}</button>
{/snippet}

{#snippet partnerList(n)}
  {#if n.kind !== "c"}
    {@const list = partners(n.id)}
    <h4>{t(`${ns}.rel.${n.kind}`)}</h4>
    {#if list.length}
      <ul class="plain">
        {#each list as p (p.id)}
          <li>{@render nodeButton(p)}{#if p.cluster !== n.cluster}<span class="muted small in">{t(`${ns}.in`, { name: themes.get(p.cluster).name })}</span>{/if}</li>
        {/each}
      </ul>
    {:else}
      <p class="muted small">{t(`${ns}.gap.${n.kind}`)}</p>
    {/if}
  {:else}
    <p class="muted small">{t(`${ns}.shockNote`)}</p>
  {/if}
{/snippet}

<!-- The same theme as a list, for a narrow screen: each left-hand member with what it is joined to, then the members that have no line inside the theme. -->
{#snippet listBody()}
  {#each inTheme("a") as n (n.id)}
    <div class="item">
      {@render nodeButton(n)}
      <div class="small muted">
        {#each partners(n.id) as p, i (p.id)}{i ? ", " : `${t(`${ns}.rel.a`)}: `}{@render nodeButton(p)}{#if p.cluster !== n.cluster} <span class="in">{t(`${ns}.in`, { name: themes.get(p.cluster).name })}</span>{/if}{:else}{t(`${ns}.gap.a`)}{/each}
      </div>
    </div>
  {/each}
  {#if inTheme("b").some((n) => !inside(n))}
    <h4>{t(`${ns}.looseH`)}</h4>
    {#each inTheme("b").filter((n) => !inside(n)) as n (n.id)}
      <div class="item">
        {@render nodeButton(n)}
        <div class="small muted">{noteOf(n)}</div>
      </div>
    {/each}
  {/if}
  {#if inTheme("c").length}
    <h4>{t(`${ns}.shocks`)}</h4>
    {#each inTheme("c") as n (n.id)}<div class="item">{@render nodeButton(n)}</div>{/each}
  {/if}
{/snippet}

{#snippet nodePanel()}
  {#if picked}
    <p class="eyebrow">{t(`${ns}.one.${picked.kind}`)}{picked.status === "proposed" ? ` · ${t(`${ns}.proposed`)}` : ""}</p>
    <h3>{picked.label}</h3>
    {#if preview}{@render preview(picked)}{/if}
    {#if picked.text}<p class="small">{picked.text}</p>{/if}
    {#if hrefOf(picked)}<p class="small"><a href={hrefOf(picked)}>{t(`${ns}.open.${picked.kind}`)}</a></p>{/if}
    {@render partnerList(picked)}
  {:else}
    <p class="small muted">{t(`${ns}.pickHint`)}</p>
  {/if}
{/snippet}

<div class="cons" style={`--ka: ${palette.a}; --kb: ${palette.b}; --kc: ${palette.c}`}>
  <ul class="key small" aria-hidden="true">
    {#each KINDS.filter((k) => map.clusters.some((c) => c.counts[k])) as k}<li><span class={`swatch kind-${k}`}></span>{t(`${ns}.kind.${k}`)}</li>{/each}
    {#if map.nodes.some((n) => n.status === "proposed")}<li><span class="swatch hollow"></span>{t(`${ns}.hollowKey`)}</li>{/if}
  </ul>

  <div class="top">
    <div class="sky-scroll">
      <svg class="sky" viewBox={`0 0 ${map.width} ${map.height}`} role="group" aria-label={t(`${ns}.aria`)}>
        {#each map.ties.filter((x) => x.n > 1 || tieState(x) === "on") as x (x.a + x.b)}
          {@const l = tieLine(x)}
          <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} class={`tie ${tieState(x)}`} stroke-width={1.2 + Math.min(10, x.n * 0.9)} />
        {/each}
        {#each map.ties.filter((x) => tieState(x) === "on") as x (x.a + x.b)}
          {@const l = tieLine(x)}
          <text x={l.mx} y={l.my + 5} text-anchor="middle" class="tie-n">{x.n}</text>
        {/each}
        {#each map.clusters as c (c.id)}
          {@const lines = wrap(c.name)}
          {@const top = c.y - (lines.length * 17 + 20) / 2 + 13}
          <g class="theme" class:picked={cluster === c.id} class:off={activeCluster && activeCluster !== c.id && !map.ties.some((x) => (x.a === c.id && x.b === activeCluster) || (x.b === c.id && x.a === activeCluster))} role="button" tabindex="0" aria-pressed={cluster === c.id} aria-label={`${c.name}. ${countLine(c)}`} onclick={() => pickCluster(c.id)} onkeydown={keyed(() => pickCluster(c.id))} onpointerenter={() => (hoverCluster = c.id)} onpointerleave={() => (hoverCluster = null)} onfocus={() => (hoverCluster = c.id)} onblur={() => (hoverCluster = null)}>
            <circle cx={c.x} cy={c.y} r={c.r} class="body" />
            {#each ring(c) as s}
              <circle cx={c.x} cy={c.y} r={s.R} class={`seg kind-${s.kind}`} stroke-dasharray={s.dash} stroke-dashoffset={s.offset} transform={`rotate(-90 ${c.x} ${c.y})`} />
            {/each}
            <text x={c.x} text-anchor="middle" class="name">
              {#each lines as line, i}<tspan x={c.x} y={top + i * 17}>{line}</tspan>{/each}
            </text>
            <text x={c.x} y={top + lines.length * 17 + 3} text-anchor="middle" class="nums">
              {#each KINDS.filter((k) => c.counts[k]) as k, i}<tspan class={`kind-${k}`}>{i ? "  " : ""}{c.counts[k]}</tspan>{/each}
            </text>
            <title>{c.name}. {countLine(c)}</title>
          </g>
        {/each}
      </svg>
    </div>

    <aside class="panel" aria-live="polite">
      {#if theme}
        <p class="eyebrow">{t(`${ns}.theme`)}</p>
        <h3>{theme.name}</h3>
        <p class="small">{theme.blurb}</p>
        <p class="small muted">{countLine(theme)}</p>
        {#if theme.tags?.length}
          <p class="small"><span class="muted">{t(`${ns}.tags`)}</span> {theme.tags.join(", ")}</p>
        {/if}
        {@const ties = tiesOf(theme.id)}
        {#if ties.length}
          <h4>{t(`${ns}.ties`)}</h4>
          <ul class="plain">
            {#each ties as x (x.with)}
              <li><button type="button" class="link-btn" onclick={() => pickCluster(x.with)}>{themes.get(x.with).name}</button> <span class="muted small">{tn(`${ns}.tie`, x.n)}</span></li>
            {/each}
          </ul>
        {/if}
        {#if inTheme("c").length}
          <h4>{t(`${ns}.shocks`)}</h4>
          <ul class="plain">{#each inTheme("c") as n (n.id)}<li>{@render nodeButton(n)}</li>{/each}</ul>
        {/if}
        <p class="small back"><button type="button" class="link-btn" onclick={() => pickCluster(theme.id)}>{t(`${ns}.back`)}</button></p>
      {:else}
        <p class="small">{t(`${ns}.how`)}</p>
        <p class="small muted">{t(`${ns}.stats`, { n: map.nodes.length, themes: map.clusters.length, links: map.links.length, cross: crossing })}</p>
      {/if}
    </aside>
  </div>

  {#if theme && detail}
    <section class="detail-view" aria-labelledby={`${ns}-theme-h`}>
      <div class="detail-head">
        <h3 id={`${ns}-theme-h`}>{theme.name}</h3>
        <span class="muted small">{countLine(theme)}</span>
      </div>
      <p class="small muted howto">{t(`${ns}.howDetail`)}</p>

      <div class="detail-grid">
        <svg class="detail-svg" viewBox={`0 0 900 ${detail.height}`} role="group" aria-label={t(`${ns}.detailAria`)}>
          <text x="302" y="16" text-anchor="end" class="colhead kind-a">{t(`${ns}.kind.a`)}</text>
          <text x="598" y="16" class="colhead kind-b">{t(`${ns}.kind.b`)}</text>
          {#each detail.lines as l (l.a + l.b)}
            <path d={curve(l)} class={`line ${lineState(l)}`} />
          {/each}
          {#if detail.hasLoose}
            <line x1="0" x2="900" y1={detail.dividerY} y2={detail.dividerY} class="divider" />
            <text x="450" y={detail.captionY} text-anchor="middle" class="caption">{t(`${ns}.looseH`)}</text>
          {/if}
          {#each [...detail.left, ...detail.right] as r (r.node.id)}
            {@const n = r.node}
            {@const left = n.kind === "a"}
            {@const out = outside(n)}
            {@const note = r.loose ? noteOf(n) : ""}
            <g class={`row kind-${n.kind} ${rowState(n)}`} class:proposed={n.status === "proposed"} class:loose={r.loose} role="button" tabindex="0" aria-pressed={node === n.id} aria-label={`${n.label}, ${t(`${ns}.one.${n.kind}`)}${r.loose ? `. ${note}` : out ? `, ${tn(`${ns}.elsewhere`, out)}` : ""}`} onclick={() => pickNode(n.id)} onkeydown={keyed(() => pickNode(n.id))} onpointerenter={() => (hoverNode = n.id)} onpointerleave={() => (hoverNode = null)} onfocus={() => (hoverNode = n.id)} onblur={() => (hoverNode = null)}>
              <rect x={left ? 0 : 450} y={r.loose ? r.y - 18 : r.y - 15} width="450" height={r.loose ? 38 : 30} class="hit" />
              <circle cx={left ? 316 : 584} cy={r.y + (r.loose ? -3 : 0)} r="5" class="dot" />
              <text x={left ? 302 : 598} y={r.y + (r.loose ? 1.5 : 4.5)} text-anchor={left ? "end" : "start"} class="label">{clip(n.label)}</text>
              {#if r.loose}<text x={left ? 302 : 598} y={r.y + 15} text-anchor={left ? "end" : "start"} class="note">{clip(note, 46)}</text>
              {:else if out}<text x={left ? 4 : 896} y={r.y + 4.5} text-anchor={left ? "start" : "end"} class="out">↗ {out}</text>{/if}
              <title>{n.label}{r.loose ? `. ${note}` : out ? `. ${tn(`${ns}.elsewhere`, out)}` : ""}</title>
            </g>
          {/each}
        </svg>
        <aside class="node-panel" aria-live="polite">{@render nodePanel()}</aside>
      </div>

      <div class="as-list">{@render listBody()}</div>
    </section>
  {/if}
</div>

<style>
  .cons { margin-top: 1rem; }
  .key { list-style: none; display: flex; flex-wrap: wrap; gap: 0.3rem 1.25rem; padding: 0; margin: 0 0 0.75rem; color: var(--muted); }
  .swatch { display: inline-block; width: 0.7rem; height: 0.7rem; border-radius: 50%; margin-right: 0.4rem; vertical-align: -0.05rem; }
  .kind-a { --k: var(--ka); } .kind-b { --k: var(--kb); } .kind-c { --k: var(--kc); }
  .swatch { background: var(--k); }
  .swatch.hollow { background: #fff; border: 2px solid var(--muted); }
  .top, .detail-grid { display: grid; grid-template-columns: minmax(0, 1fr) 19rem; gap: 1.5rem; align-items: start; }
  .panel, .node-panel { border-left: 1px solid var(--rule); padding-left: 1.25rem; }
  .panel { position: sticky; top: 1rem; max-height: calc(100vh - 2rem); overflow: auto; }
  .node-panel { position: sticky; top: 1rem; max-height: calc(100vh - 2rem); overflow: auto; min-height: 8rem; }
  .panel h3, .node-panel h3 { margin: 0.2rem 0 0.4rem; }
  .panel h4, .node-panel h4, .as-list h4 { font-family: var(--sans); font-size: var(--step--1); letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); font-weight: 500; margin: 1rem 0 0.35rem; }
  .panel .back { margin-top: 1.25rem; }
  .in { margin-left: 0.4rem; }
  .plain { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.3rem; font-size: var(--step--1); }
  .pick { font: inherit; text-align: left; background: none; border: 0; padding: 0; cursor: pointer; color: var(--k, var(--accent)); text-decoration: underline; text-underline-offset: 0.18em; }
  .pick[aria-pressed="true"] { font-weight: 600; text-decoration-thickness: 2px; }

  .sky { width: 100%; height: auto; display: block; }
  .sky-scroll { overflow-x: auto; }
  @media (max-width: 52rem) {
    .top, .detail-grid { grid-template-columns: 1fr; }
    .panel, .node-panel { border-left: 0; padding-left: 0; position: static; max-height: none; min-height: 0; }
    .sky { min-width: 40rem; }
  }
  .tie { stroke: #8a887f; stroke-linecap: round; transition: opacity 0.12s; }
  .tie.rest { opacity: 0.35; }
  .tie.off { opacity: 0.1; }
  .tie.on { opacity: 0.8; stroke: var(--ink); }
  .tie-n { font-size: 14px; font-weight: 600; fill: var(--ink); paint-order: stroke; stroke: var(--paper); stroke-width: 4px; }
  .theme { cursor: pointer; outline: none; transition: opacity 0.12s; }
  .theme.off { opacity: 0.35; }
  .theme .body { fill: #fff; stroke: var(--rule); stroke-width: 1.5; }
  .theme:hover .body, .theme:focus-visible .body { stroke: var(--ink); }
  .theme.picked .body { stroke: var(--ink); stroke-width: 3; }
  .theme:focus-visible .body { stroke: var(--accent); stroke-width: 3; }
  .seg { fill: none; stroke: var(--k); stroke-width: 6; }
  .name { font-size: 15px; font-weight: 600; fill: var(--ink); font-family: var(--serif); }
  .nums { font-size: 14px; font-weight: 600; }
  .nums tspan { fill: var(--k); }

  .detail-view { margin-top: 2.25rem; border-top: 1px solid var(--ink); padding-top: 1rem; }
  .detail-head { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; flex-wrap: wrap; }
  .howto { margin: 0.35rem 0 0.5rem; max-width: var(--measure); }
  .detail-svg { width: 100%; height: auto; display: block; }
  .colhead { font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; fill: var(--k); }
  .line { fill: none; stroke: #8a887f; stroke-width: 1.4; transition: opacity 0.12s; }
  .line.rest { opacity: 0.5; }
  .line.off { opacity: 0.08; }
  .line.on { opacity: 1; stroke: var(--ink); stroke-width: 2.4; }
  .divider { stroke: var(--rule); stroke-width: 1; stroke-dasharray: 3 4; }
  .caption { font-size: 12px; fill: var(--muted); }
  .row { cursor: pointer; outline: none; }
  .row .hit { fill: transparent; }
  .row:hover .hit, .row:focus-visible .hit { fill: rgb(0 0 0 / 0.04); }
  .row:focus-visible .hit { stroke: var(--accent); stroke-width: 2; }
  .row .dot { fill: var(--k); }
  .row.loose .dot, .row.proposed .dot { fill: #fff; stroke: var(--k); stroke-width: 2; }
  .row .label { font-size: 14px; fill: var(--ink); }
  .row .out { font-size: 12px; fill: var(--muted); }
  .row .note { font-size: 12px; fill: var(--muted); }
  .row.off { opacity: 0.35; }
  .row.on .label, .row.pal .label { font-weight: 600; }
  .row.on .hit { fill: rgb(0 0 0 / 0.06); }

  /* The two columns need room to read. On a narrow screen the same theme is a list, and on a wide one it is only the picture. */
  .as-list { display: none; margin-top: 1rem; }
  .as-list .item { margin-bottom: 0.7rem; }
  @media (max-width: 52rem) { .detail-svg { display: none; } .as-list { display: block; } .detail-grid { grid-template-columns: 1fr; } .node-panel { order: 2; } }
</style>
