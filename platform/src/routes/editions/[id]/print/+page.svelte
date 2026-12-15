<script>
  import { onMount, tick } from "svelte";
  import { url } from "#lib/paths.js";
  import { fileUrl } from "#lib/format.js";
  import { shownImage } from "#lib/local/artwork.svelte.js";
  import { drawCard } from "#lib/local/card-canvas.js";
  import { BOARD_SOURCES } from "#lib/board-art.js";
  import BoardArt from "#lib/components/BoardArt.svelte";

  let { data } = $props();
  const ed = $derived(data.edition);

  const TYPES = [["challenge", "Challenges"], ["intervention", "Interventions"], ["wildcard", "Wildcards"]];
  // Written out in full so the static build finds the files. A scenario card and its two outcomes share their own back.
  const BACKS = {
    challenge: "assets/cards/Challenge/Challenge_Back.jpg",
    intervention: "assets/cards/Intervention/Intervention_Back.jpg",
    wildcard: "assets/cards/Wildcard/Wildcard_Back.jpg",
    scenario: "assets/cards/Wildcard/Scenario_Back.jpg"
  };
  const PER_SHEET = 9;
  // A4 portrait, 10 mm margins, and the assembled board is as large as an A3 sheet allows; neighbouring A4 sheets share 5 mm.
  const USABLE = { w: 190, h: 277 };
  const OVERLAP = 5;
  // Printed files are read away from the site, so the link carries the public address.
  const LEARN = "https://gamechangers.wiki/game-commons-platform-prototype/learn";

  let ready = $state(false);
  let printable = $state([]);
  let art = $state();
  let boardUrl = $state("");
  let boardRatio = $state(1);
  let layout = $state("a4");
  let backs = $state(true);

  const wedgeCount = $derived(ed.wedges.length);
  const hasBoard = $derived(Boolean(BOARD_SOURCES[wedgeCount]));
  const fieldCount = $derived(ed.wedges.reduce((n, w) => n + w.arenas.length, 0));
  const artWedges = $derived(ed.wedges);

  const chunk = (list) => Array.from({ length: Math.ceil(list.length / PER_SHEET) }, (_, i) => list.slice(i * PER_SHEET, (i + 1) * PER_SHEET));
  const groups = $derived(TYPES.map(([type, label]) => ({ type, label, cards: printable.filter((c) => c.type === type) })).filter((g) => g.cards.length).map((g) => ({ ...g, sheets: chunk(g.cards) })));
  // On a double-sided print the backs sit mirrored across the long edge, so each back is in the column opposite its front.
  const backSlots = (sheet) => {
    const slots = Array(PER_SHEET).fill(null);
    sheet.forEach((card, i) => { slots[Math.floor(i / 3) * 3 + (2 - (i % 3))] = card.back; });
    return slots;
  };

  const boardMm = $derived.by(() => {
    const w = Math.min(400, 277 * boardRatio);
    return { w, h: w / boardRatio };
  });
  const tiles = $derived.by(() => {
    const stepW = USABLE.w - OVERLAP;
    const stepH = USABLE.h - OVERLAP;
    const cols = Math.max(1, Math.ceil((boardMm.w - OVERLAP) / stepW));
    const rows = Math.max(1, Math.ceil((boardMm.h - OVERLAP) / stepH));
    return Array.from({ length: cols * rows }, (_, i) => ({ row: Math.floor(i / cols), col: i % cols, x: (i % cols) * stepW, y: Math.floor(i / cols) * stepH, of: cols * rows }));
  });

  // Cards with no picture are drawn on the card template, as in the card maker.
  async function drawn(card) {
    const canvas = document.createElement("canvas");
    await drawCard(canvas, { type: card.type, text: card.text ?? card.title, source: "", effect: "" });
    return canvas.toDataURL("image/png");
  }

  // The picture a card prints with, and the credit line for it. A picture whose permission is still pending is not printed.
  function pick(c) {
    if (c.cardImage) {
      return { src: fileUrl(`assets/${c.cardImage}`), art: `Photograph: “${c.credit.title}”, ${c.credit.creator}, ${c.credit.licence}.`, prompt: ed.book ? `proposed from ${ed.book.title}` : (c.where ?? ""), label: ed.book || !c.where ? "Prompt" : "Source" };
    }
    const list = c.artworks ?? [];
    const shown = shownImage(c);
    let a = list.find((x) => x.image === shown) ?? null;
    if (a?.status === "pending") a = list[0] ?? null;
    const image = a?.image ?? shown;
    let credit = "Text only";
    if (a?.status === "legacy") credit = "Artwork: made with an AI image tool, labelled as AI-made";
    else if (a?.title) credit = `Artwork: ${a.title}, ${a.creator}. ${a.rights}${a.status === "expected" ? ". The artist is still to be asked" : ""}`;
    else if (image) credit = "Artwork: maker not recorded. The artist is still to be asked";
    return { src: image ? fileUrl(image) : null, art: credit, prompt: c.author ?? "" };
  }

  async function buildCards() {
    const out = [];
    for (const c of [...ed.cards, ...data.wildcards]) {
      const p = pick(c);
      const outcomes = data.outcomes[c.id] ?? [];
      const back = outcomes.length ? "scenario" : c.type;
      out.push({ id: c.id, title: c.title, type: c.type, back, src: p.src ?? (await drawn(c)), art: p.art, prompt: p.prompt, label: p.label });
      // A scenario wildcard is printed with its two outcome cards.
      for (const o of outcomes) {
        const op = pick(o);
        out.push({ id: o.id, title: o.title, type: "wildcard", back: "scenario", src: op.src ?? (await drawn({ type: "wildcard", text: o.title })), art: op.art, prompt: op.prompt, label: op.label });
      }
    }
    printable = out;
  }

  // The board is drawn once, at print resolution, and laid out on the sheets as a picture.
  async function buildBoard() {
    const first = ed.wedges[0]?.buzzword ?? "";
    for (let i = 0; i < 100; i += 1) {
      if (art?.svgString?.().includes(`>${first}<`)) break;
      await new Promise((r) => setTimeout(r, 50));
    }
    const blob = await art.pngBlob(3);
    boardUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.src = boardUrl;
    await img.decode();
    boardRatio = img.naturalWidth / img.naturalHeight;
  }

  onMount(async () => {
    await buildCards();
    await layoutCredits();
    if (hasBoard) await buildBoard();
    ready = true;
  });

  const count = (type) => printable.filter((c) => c.type === type).length;
  const pageWord = (n) => `${n} ${n === 1 ? "sheet" : "sheets"}`;
  const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);

  // Credits are measured at the real column width and poured into two columns a page, at the largest type that fits two pages.
  const NOTE = "Images under CC BY or CC BY-SA are used with the credit above, and a share-alike image keeps its licence. Prompts and artwork stay open for everyone to use under the Game Commons terms.";
  const TERMS = "gamechangers.wiki/game-commons-platform-prototype/learn/license";
  const CREDIT_SIZES = [8, 7.5, 7, 6.5, 6];
  const PX_PER_MM = 96 / 25.4;
  let measureSize = $state(8);
  let measureEl = $state();
  let creditSize = $state(7.5);
  let creditPages = $state([]);
  const creditText = (c) => `${c.art.replace(/\.$/, "")}${c.prompt ? `. ${c.label ?? "Prompt"}: ${c.prompt}` : ""}`;

  function packCredits(heights) {
    const room = (page) => (296 - 24) * PX_PER_MM - (page === 0 ? 11 * PX_PER_MM : 0);
    const pages = [[[], []]];
    let col = 0;
    let used = 0;
    heights.forEach((h, i) => {
      if (used > 0 && used + h > room(pages.length - 1)) {
        if (col === 0) col = 1;
        else { pages.push([[], []]); col = 0; }
        used = 0;
      }
      pages.at(-1)[col].push(i);
      used += h;
    });
    return pages;
  }

  async function layoutCredits() {
    await document.fonts.ready;
    let chosen = null;
    for (const size of CREDIT_SIZES) {
      measureSize = size;
      await tick();
      const heights = [...measureEl.querySelectorAll("[data-m]")].map((e) => e.offsetHeight);
      const pages = packCredits(heights);
      if (size === 7) chosen ??= { size, pages };
      if (pages.length <= 2) { chosen = { size, pages }; break; }
    }
    creditSize = chosen.size;
    creditPages = chosen.pages;
  }
</script>

<svelte:head>
  <title>Print {ed.title} · Game-Changers Game Commons</title>
  {@html `<style>@media print { @page { size: A4; margin: 0; } @page board-a3 { size: A3 landscape; margin: 0; } }</style>`}
</svelte:head>

<div class="page-head no-print">
  <p class="eyebrow">Print-and-play</p>
  <h1>{ed.title}</h1>
  <p class="lede">The board, every card and a sheet of credits, ready to print.</p>
</div>

<div class="controls no-print">
  <button class="btn primary" type="button" disabled={!ready} onclick={() => window.print()}>{ready ? "Print or save as PDF" : "Preparing the sheets…"}</button>
  <a class="btn" href={url(`/editions/${ed.id}`)}>Back to the edition</a>
  {#if hasBoard}
    <fieldset>
      <legend>Board</legend>
      <label><input type="radio" bind:group={layout} value="a4" /> On A4 sheets to join</label>
      <label><input type="radio" bind:group={layout} value="a3" /> On one A3 sheet</label>
    </fieldset>
  {/if}
  <label class="check"><input type="checkbox" bind:checked={backs} /> A page of card backs after each page of fronts, for double-sided printing</label>
  <p class="small muted">In the print dialog choose Save as PDF or your printer, paper size A4, scale 100% and no margins.</p>
</div>

{#if hasBoard}
  <div class="live no-print"><BoardArt bind:this={art} size={wedgeCount} wedges={artWedges} /></div>
{/if}

{#if printable.length}
  <div class="credit-measure" aria-hidden="true" bind:this={measureEl} style:font-size="{measureSize}pt">
    {#each printable as c (c.id)}<div class="credit" data-m><span class="t">{c.title}</span><br />{creditText(c)}</div>{/each}
    <p class="note" data-m>{NOTE}<br />See more at:<br />{TERMS}</p>
  </div>
{/if}

{#if ready}
  <div class="sheets print-root">
    <section class="sheet cover">
      <p class="eyebrow">Print-and-play · an edition of Game-Changers: The Game</p>
      <h1>{ed.title}</h1>
      <p class="lede">{ed.text}</p>
      {#if ed.teams?.length === 2}<p><strong>Teams:</strong> {ed.teams[0]} is the status quo team: it plays the challenges and opens. {ed.teams[1]} is the transformation team and plays the interventions.{#each ed.variants ?? [] as v} Another version sets {v.teams[0]} against {v.teams[1]}.{/each}</p>{/if}
      {#if ed.credits}<p>Initiated and co-curated by {list(ed.credits.initiators)}. {list(ed.credits.stewards)} are the co-stewards of the branch.</p>{/if}
      <h2>What is in this file</h2>
      <ul>
        {#if hasBoard}<li>The board: {wedgeCount} wedges and {fieldCount} playing fields, {layout === "a3" ? "on one A3 sheet" : pageWord(tiles.length) + " of A4 to join"}.</li>{/if}
        {#each groups as g (g.type)}<li>{count(g.type)} {g.label.toLowerCase()}, {pageWord(g.sheets.length)} of nine cards{backs ? ", each followed by its backs" : ""}.</li>{/each}
        <li>A sheet of credits for every picture and prompt.</li>
      </ul>
      <h2>Print and cut</h2>
      <ul>
        <li>Print at 100%, on A4, with no margins and no scaling to fit. Cards are 63.5 by 88.9 mm, the usual poker size: cut them out and slide them into sleeves, or glue them on card.</li>
        {#if hasBoard && layout === "a4"}<li>Board: each sheet repeats 5 mm of its neighbour. Trim the white margin on the edge that meets the next sheet, lay it over the 5 mm overlap, line up the picture and glue. The finished board is about {Math.round(boardMm.w / 10)} by {Math.round(boardMm.h / 10)} cm.</li>{/if}
        {#if backs}<li>Backs: print double-sided and flip on the long edge, so that each back lands behind its front.</li>{/if}
      </ul>
      <h2>Also needed</h2>
      <p>A six-sided die, tokens for Co-optation (the status quo team's) and Trojan Horse (the transformation team's), the Wheel of Speculative Fortune, a timer and something to keep the score. The rules, the setup and how to run a table are in <a href={LEARN}>gamechangers.wiki/game-commons-platform-prototype/learn</a>.</p>
      <p class="small">Prompts and artwork stay open for everyone to use under the Game Commons terms. Print it, change it, play it and pass it on.</p>
    </section>

    {#if hasBoard && layout === "a3"}
      <section class="sheet board-a3"><img src={boardUrl} alt={`The board of ${ed.title}`} style:width="{boardMm.w}mm" /></section>
    {:else if hasBoard}
      {#each tiles as tl, i (i)}
        <section class="sheet tile">
          <div class="clip"><img src={boardUrl} alt={i === 0 ? `The board of ${ed.title}, in parts` : ""} style:width="{boardMm.w}mm" style:left="{-tl.x}mm" style:top="{-tl.y}mm" /></div>
          <p class="where">Board, sheet {i + 1} of {tl.of}: row {tl.row + 1}, column {tl.col + 1}</p>
        </section>
      {/each}
    {/if}

    {#each groups as g (g.type)}
      {#each g.sheets as sheet, si}
        <section class="sheet fronts" aria-label={`${g.label}, sheet ${si + 1}`}>
          {#each sheet as card (card.id)}<img src={card.src} alt={card.title} />{/each}
        </section>
        {#if backs}
          <section class="sheet backs" aria-hidden="true">
            {#each backSlots(sheet) as back}
              {#if back}<img src={fileUrl(BACKS[back])} alt="" />{:else}<span></span>{/if}
            {/each}
          </section>
        {/if}
      {/each}
    {/each}

    {#each creditPages as page, pi}
      <section class="sheet credits" style:font-size="{creditSize}pt">
        {#if pi === 0}<h2>Credits</h2>{/if}
        <div class="cols">
          {#each page as col}
            <div>
              {#each col as i (i)}
                {#if i < printable.length}<div class="credit"><span class="t">{printable[i].title}</span><br />{creditText(printable[i])}</div>{:else}<p class="note">{NOTE}<br />See more at:<br />{TERMS}</p>{/if}
              {/each}
            </div>
          {/each}
        </div>
      </section>
    {/each}
  </div>
{/if}

<style>
  .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1.25rem; margin-bottom: 1rem; }
  .controls fieldset { border: 0; padding: 0; margin: 0; display: flex; gap: 1rem; align-items: center; }
  .controls legend { float: left; margin-right: 0.75rem; padding: 0; font-weight: 600; }
  .controls .small { flex-basis: 100%; margin: 0; }
  .live { width: min(100%, 26rem); margin-bottom: 1.5rem; }

  .sheets { display: grid; gap: 1.5rem; justify-content: start; }
  .sheet { box-sizing: border-box; margin: 0; width: 210mm; height: 296mm; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / 0.2); position: relative; overflow: hidden; }
  .sheet.fronts, .sheet.backs { display: grid; grid-template-columns: repeat(3, 63.5mm); grid-auto-rows: 88.9mm; justify-content: center; align-content: start; padding: 8mm 0; }
  .sheet.fronts img, .sheet.backs img { width: 63.5mm; height: 88.9mm; object-fit: fill; display: block; box-shadow: 0 0 0 0.1mm #bbb; }

  .sheet.cover { padding: 18mm 18mm; font-size: 10pt; line-height: 1.45; }
  .cover h1 { font-size: 24pt; margin: 0 0 4mm; }
  .cover h2 { font-size: 12pt; margin: 7mm 0 2mm; }
  .cover .lede { font-size: 11.5pt; }
  .cover ul { margin: 0; padding-left: 1.1rem; }
  .cover li { margin-bottom: 1.5mm; }

  .sheet.tile .clip { position: absolute; left: 10mm; top: 10mm; width: 190mm; height: 277mm; overflow: hidden; }
  .sheet.tile img { position: absolute; max-width: none; display: block; }
  .sheet.tile .where { position: absolute; left: 10mm; bottom: 3mm; margin: 0; font-size: 7pt; color: #777; }

  .sheet.board-a3 { width: 419mm; height: 296mm; page: board-a3; display: grid; place-items: center; }
  .sheet.board-a3 img { display: block; max-width: none; }
  @media screen { .sheet.board-a3 { zoom: 0.5; } }

  .sheet.credits { padding: 12mm 14mm; line-height: 1.3; }
  .credits h2 { font-size: 13pt; margin: 0 0 3mm; }
  .credits .cols { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8mm; align-items: start; }
  .credit { padding-bottom: 1.6mm; }
  .credit-measure { position: absolute; visibility: hidden; pointer-events: none; height: 0; overflow: hidden; width: 87mm; line-height: 1.3; }
  .t { font-family: var(--serif); font-size: 1.13em; }
  .note { margin: 0; padding-top: 1mm; font-size: 0.93em; overflow-wrap: anywhere; }

  @media print {
    .credit-measure { display: none; }
    :global(main.wrap:has(.print-root)) { padding: 0; max-width: none; margin: 0; }
    .sheets { display: block; gap: 0; }
    .sheet { box-shadow: none; break-after: page; }
    .sheet:last-child { break-after: auto; }
  }
</style>
