<script>
  import { url } from "#lib/paths.js";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { drawCard } from "#lib/local/card-canvas.js";
  import { fileUrl, TYPE_LABEL } from "#lib/format.js";
  import { CARD_TYPES } from "#lib/rules.js";

  let { data } = $props();

  let ready = $state(false);
  let title = $state("");
  let cards = $state([]); // [{ id, title, src }]
  let credits = $state([]); // [{ id, title, art, prompt, supporter }]

  const PER_SHEET = 9;
  const sheets = $derived(Array.from({ length: Math.ceil(cards.length / PER_SHEET) }, (_, i) => cards.slice(i * PER_SHEET, (i + 1) * PER_SHEET)));

  // Own cards have no artwork file, so they are drawn on the template and printed as images.
  async function imageFor(card) {
    if (card.image) return fileUrl(card.image);
    const canvas = document.createElement("canvas");
    await drawCard(canvas, { type: card.type, text: card.text, source: card.source ?? "", effect: card.in_game_effect ?? "" });
    return canvas.toDataURL("image/png");
  }

  // The line on the credits sheet: who made the picture and under what terms, and who wrote the prompt.
  function creditFor(c) {
    const a = data.catalogue.credits?.[c.id];
    let art = "Text only";
    if (c.supporter) art = "Supporter's copy, with the supporter's badge";
    else if (a?.status === "legacy") art = "Artwork: made with an AI image tool, labelled as AI-made";
    else if (a) art = `Artwork: ${a.title}, ${a.creator}. ${a.rights}${a.status === "expected" ? ". The artist is still to be asked" : ""}`;
    else if (c.artwork || c.image) art = `Artwork: ${c.author ?? "the card's maker"}`;
    return { id: c.id, title: c.title, art, prompt: c.author ?? c.origin?.by ?? "", supporter: Boolean(c.supporter) };
  }

  onMount(async () => {
    await workspace.loadAll();
    const library = new Map([...data.catalogue.cards, ...workspace.cards.items].map((c) => [c.id, c]));
    let ids = [];

    const editionId = page.url.searchParams.get("edition");
    const deckId = page.url.searchParams.get("deck");
    if (editionId) {
      const ed = workspace.editions.get(editionId);
      title = ed ? `${ed.name} · cards` : "";
      ids = ed ? CARD_TYPES.flatMap((t) => workspace.decks.get(ed[t])?.card_ids ?? []) : [];
    } else if (deckId) {
      const deck = workspace.decks.get(deckId);
      title = deck ? `${deck.name} · ${TYPE_LABEL[deck.type]} deck` : "";
      ids = deck?.card_ids ?? [];
    }

    const found = ids.map((id) => library.get(id)).filter(Boolean);
    // A scenario wildcard is printed with its two outcome cards.
    const sides = (c) => ["a", "b"].map((s) => c.scenario[s]).filter(Boolean).map((o) => ({ ...o, type: "wildcard", source: o.label }));
    const expanded = found.flatMap((c) => (c.scenario ? [{ ...c, source: c.source ?? c.topic ?? "" }, ...sides(c)] : [c]));
    cards = await Promise.all(expanded.map(async (c) => ({ id: c.id, title: c.title, src: await imageFor(c) })));
    credits = expanded.map((c) => creditFor({ ...c, author: c.author ?? library.get(c.id.replace(/-[ab]$/, ""))?.author }));
    ready = true;
  });
</script>

<svelte:head>
  <title>{title || "Print cards"} · Game-Changers Game Commons</title>
  {@html `<style>@media print { @page { size: A4; margin: 0; } }</style>`}
</svelte:head>

<div class="page-head no-print">
  <h1>Print cards</h1>
  {#if title}<p class="lede">{title}</p>{/if}
</div>

{#if !ready}
  <p class="muted no-print">Preparing cards…</p>
{:else if !cards.length}
  <p class="muted no-print">There is nothing to print. Open this page from a saved deck or edition in the <a href={url("/make")}>builders</a>.</p>
{:else}
  <div class="actions no-print" style="margin-top: 0">
    <button class="btn primary" type="button" onclick={() => window.print()}>Print or save as PDF</button>
    <span class="muted small">{cards.length} cards on {sheets.length} {sheets.length === 1 ? "page" : "pages"}. In the print dialog choose “Save as PDF”, paper size A4, scale 100%, margins none.</span>
  </div>

  <div class="sheets">
    {#each sheets as sheet}
      <div class="sheet">
        {#each sheet as card}<img src={card.src} alt={card.title} />{/each}
      </div>
    {/each}
    <div class="sheet credits">
      <h2>Credits</h2>
      <ul>
        {#each credits as c (c.id)}
          <li><span class="t">{c.title}</span>{#if c.supporter} <img class="mini-badge" src={fileUrl("assets/icons/supporter-badge.svg")} alt="Supporter's badge" />{/if}<br />{c.art}{c.prompt ? `. Prompt: ${c.prompt}` : ""}</li>
        {/each}
      </ul>
      <p class="note">Images under CC BY or CC BY-SA are used with the credit above, and a share-alike image keeps its licence. Prompts and artwork stay open for everyone to use under the Game Commons terms.</p>
    </div>
  </div>
{/if}

<style>
  .sheets { margin-top: 1.5rem; display: grid; gap: 1.5rem; justify-content: start; }
  .sheet {
    display: grid;
    grid-template-columns: repeat(3, 63.5mm);
    grid-auto-rows: 88.9mm;
    justify-content: center;
    align-content: start;
    width: 210mm;
    height: 297mm;
    padding: 8mm 0;
    background: #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);
  }
  .sheet img { width: 63.5mm; height: 88.9mm; object-fit: fill; display: block; }
  .sheet.credits { display: block; height: auto; min-height: 297mm; padding: 12mm 14mm; font-size: 7.5pt; line-height: 1.3; box-sizing: border-box; }
  .credits h2 { font-size: 13pt; margin: 0 0 3mm; }
  .credits ul { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 8mm; }
  .credits li { break-inside: avoid; margin-bottom: 1.6mm; }
  .credits .t { font-family: var(--serif); font-size: 8.5pt; }
  .credits .note { margin-top: 3mm; font-size: 7pt; }
  .credits img.mini-badge { width: 3.5mm; height: 3.5mm; display: inline; vertical-align: -0.6mm; object-fit: contain; }

  @media print {
    .sheets { margin: 0; gap: 0; display: block; }
    .sheet { box-shadow: none; break-after: page; }
    .sheet:last-child { break-after: auto; }
  }
</style>
