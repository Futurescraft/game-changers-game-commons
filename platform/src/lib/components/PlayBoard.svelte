<script>
  import { tick } from "svelte";
  import { BOARD_SOURCES, loadBoardSvg, fitText, slotGeometry } from "#lib/board-art.js";
  import Token from "./Token.svelte";

  // The game's board drawn from the printed artwork. Each playing field is a rounded square tilted to sit on its slot, and the
  // buzzword is the one printed on the wedge. `tiles` is [{ id, wedge, slot, name, owner, cards, status, disabled }].
  let { size, buzzwords = [], tiles = [], locks = [], selectedId = "", onpick } = $props();

  let host = $state();
  let markup = $state("");
  let geo = $state(null);
  let failed = $state(false);
  const supported = $derived(Boolean(BOARD_SOURCES[size]));

  $effect(() => {
    const n = size;
    failed = false;
    geo = null;
    markup = "";
    if (!BOARD_SOURCES[n]) return;
    loadBoardSvg(n).then((m) => { if (n === size) markup = m; }).catch(() => { failed = true; });
  });

  // Text printed for players on the far side of the table is turned the right way up for a screen.
  function upright(text) {
    const m = /rotate\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s*\)/.exec(text.getAttribute("transform") ?? "");
    if (!m) return;
    const a = ((Number(m[1]) % 360) + 360) % 360;
    if (a > 90 && a <= 270) text.setAttribute("transform", `rotate(${a - 180} ${m[2]} ${m[3]})`);
  }

  async function paint() {
    await tick();
    const svg = host?.querySelector("svg");
    if (!svg) return;
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.setAttribute("aria-hidden", "true");
    for (let i = 0; svg.querySelector(`#wedge-${i}-buzzword-text`); i += 1) {
      const word = svg.querySelector(`#wedge-${i}-buzzword-text`);
      word.textContent = buzzwords[i] ?? "";
      upright(word);
      for (const side of ["left", "right"]) svg.querySelector(`#wedge-${i}-arena-${side}-text`).textContent = "";
      fitText(svg, `wedge-${i}-buzzword-text`, `wedge-${i}-buzzword-slot`, 18, 9, 18);
    }
    geo = slotGeometry(svg);
  }

  $effect(() => {
    markup;
    JSON.stringify(buzzwords);
    paint();
  });

  // A locked-in wedge is outlined around its buzzword and both fields: the convex hull of their (tilted) slots, a little padded.
  function outline(wedge) {
    const slots = [geo?.wedges[wedge]?.buzzword, ...(geo?.wedges[wedge]?.arenas ?? [])].filter(Boolean);
    const pts = slots.flatMap((s) => {
      const r = (s.angle * Math.PI) / 180;
      const [c, n] = [Math.cos(r), Math.sin(r)];
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
        const x = (sx * (s.w + 14)) / 2;
        const y = (sy * (s.h + 14)) / 2;
        return [s.cx + x * c - y * n, s.cy + x * n + y * c];
      });
    });
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (list) => {
      const h = [];
      for (const p of list) {
        while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();
        h.push(p);
      }
      return h;
    };
    const hull = [...half(pts).slice(0, -1), ...half([...pts].reverse()).slice(0, -1)];
    return hull.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
  }

  // A tile is a little larger than its guide rectangle, so the white of the printed slot never shows around it.
  const COVER = 1.03;
  const place = (t) => {
    const s = geo?.wedges[t.wedge]?.arenas[t.slot];
    if (!s) return "display: none";
    const pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;
    return `left: ${pct(s.cx, geo.width)}; top: ${pct(s.cy, geo.height)}; width: ${pct(s.w * COVER, geo.width)}; height: ${pct(s.h * COVER, geo.height)}; --tilt: ${s.angle}deg; --u: calc(100cqw / ${geo.width}); --tw: calc(var(--u) * ${s.w});`;
  };
</script>

{#if supported && !failed}
  <div class="play-board" bind:this={host}>
    {@html markup}
    {#if geo && locks.length}
      <svg class="locks" viewBox={`0 0 ${geo.width} ${geo.height}`} aria-hidden="true">
        {#each locks as l (l.wedge)}<polygon class={`lock lock-${l.team}`} points={outline(l.wedge)} />{/each}
      </svg>
    {/if}
    {#if geo}
      {#each tiles as t (t.id)}
        <button type="button" class={`field-tile status-${t.status}`} class:is-selected={selectedId === t.id} style={place(t)} disabled={t.disabled} aria-pressed={selectedId === t.id} onclick={() => onpick?.(t.id)}>
          <strong>{t.name}</strong>
          <span class="owner">{t.owner}</span>
          {#each t.cards as c}<span class="played">{c}</span>{/each}
          {#if t.tokens?.length}<span class="toks">{#each t.tokens as k, i}<Token kind={k} size="calc(var(--tw) * 0.2)" tilt={i % 2 ? 10 : -10} />{/each}</span>{/if}
        </button>
      {/each}
    {/if}
  </div>
{:else}
  <ul class="grid">
    {#each tiles as t (t.id)}
      <li>
        <button type="button" class={`field-tile flat status-${t.status}`} class:locked-a={t.locked === "a"} class:locked-b={t.locked === "b"} class:is-selected={selectedId === t.id} disabled={t.disabled} aria-pressed={selectedId === t.id} onclick={() => onpick?.(t.id)}>
          <span class="buzz">{buzzwords[t.wedge]}</span>
          <strong>{t.name}</strong>
          <span class="owner">{t.owner}</span>
          {#each t.cards as c}<span class="played">{c}</span>{/each}
          {#if t.tokens?.length}<span class="toks">{#each t.tokens as k, i}<Token kind={k} size="1.1rem" tilt={i % 2 ? 10 : -10} />{/each}</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .play-board { position: relative; container-type: inline-size; }
  .play-board :global(svg) { display: block; width: 100%; height: auto; }
  .play-board :global(svg.locks) { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
  .lock { fill: none; stroke-width: 6; stroke-linejoin: round; animation: shine 2.6s ease-in-out infinite; }
  .lock-a { stroke: var(--side-first); color: var(--side-first); }
  .lock-b { stroke: var(--side-second); color: var(--side-second); }
  @keyframes shine {
    0%, 100% { stroke-opacity: 0.7; filter: drop-shadow(0 0 2px currentColor); }
    50% { stroke-opacity: 1; filter: drop-shadow(0 0 12px currentColor) drop-shadow(0 0 4px currentColor); }
  }
  @media (prefers-reduced-motion: reduce) { .lock { animation: none; filter: drop-shadow(0 0 5px currentColor); } }
  .field-tile.flat.locked-a { box-shadow: 0 0 0 2px var(--side-first), 0 0 10px var(--side-first); }
  .field-tile.flat.locked-b { box-shadow: 0 0 0 2px var(--side-second), 0 0 10px var(--side-second); }

  .field-tile { font: inherit; color: #04040d; text-align: center; cursor: pointer; background: #fff; border: 0; padding: 0; }
  .field-tile:disabled { cursor: default; }
  .field-tile .owner { color: #555; }

  .play-board .field-tile {
    position: absolute;
    box-sizing: border-box;
    transform: translate(-50%, -50%) rotate(var(--tilt));
    border-radius: calc(var(--tw) * 0.14);
    border: calc(var(--tw) * 0.035) solid transparent;
    padding: calc(var(--tw) * 0.05);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(var(--tw) * 0.02);
    overflow: hidden;
    line-height: 1.12;
    font-size: calc(var(--tw) * 0.09);
  }
  .play-board .field-tile strong { font-size: calc(var(--tw) * 0.125); overflow-wrap: anywhere; hyphens: auto; }
  .play-board .field-tile .owner { font-size: calc(var(--tw) * 0.085); }
  .play-board .field-tile .played { font-size: calc(var(--tw) * 0.08); font-style: italic; }
  .field-tile .toks { display: flex; gap: calc(var(--tw) * 0.02); }

  .field-tile.status-a { background: #dbe7fa; border-color: var(--side-first); }
  .field-tile.status-b { background: #f8dfdb; border-color: var(--side-second); }
  .field-tile.status-contested { background: repeating-linear-gradient(135deg, #dbe7fa 0 0.6em, #f8dfdb 0.6em 1.2em); border-color: #04040d; }
  .field-tile.is-selected { outline: 3px solid var(--ink); outline-offset: 2px; z-index: 1; }
  .field-tile.is-selected::after { content: "\2713"; position: absolute; top: 0; right: 0; width: 1.6em; height: 1.6em; display: grid; place-items: center; background: var(--ink); color: var(--paper); font-size: 0.8rem; font-weight: 700; border-bottom-left-radius: 0.5em; }
  .play-board .field-tile.is-selected::after { font-size: calc(var(--tw) * 0.1); }
  .play-board .field-tile:not(:disabled):not(.is-selected):hover { box-shadow: 0 0 0 calc(var(--tw) * 0.03) rgb(27 27 26 / 0.4); }

  .grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr)); grid-auto-rows: 1fr; gap: 0.75rem; }
  .field-tile.flat { position: relative; width: 100%; height: 100%; text-align: left; border: 1px solid var(--rule); border-left-width: 6px; border-radius: 4px; padding: 0.6rem 0.7rem; display: grid; align-content: start; gap: 0.15rem; }
  .field-tile.flat .buzz { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
  .field-tile.flat .owner { font-size: 0.8125rem; }
</style>
