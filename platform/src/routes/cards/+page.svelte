<script>
  import { url } from "#lib/paths.js";
  import CardTile from "#lib/components/CardTile.svelte";
  import CardFace from "#lib/components/CardFace.svelte";
  import Constellation from "#lib/components/Constellation.svelte";
  import ScenarioSet from "#lib/components/ScenarioSet.svelte";
  import { groupCards } from "#lib/card-groups.js";
  import { fileUrl } from "#lib/format.js";
  import { shownImage } from "#lib/local/artwork.svelte.js";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";
  import { page } from "$app/state";

  let { data } = $props();
  // On the static site the page gets every card and filters here; otherwise the server already filtered by the address.
  const TYPES = ["challenge", "intervention", "wildcard"];
  // The address is read in the browser only: a prerendered page has no query string to read.
  const SORTS = ["played", "saved"];
  const COLLECTIONS = ["original", "books", "loose", "editions"];
  let asked = $state({ type: null, tag: null, sort: null, collection: null });
  $effect(() => {
    const type = page.url.searchParams.get("type");
    const sort = page.url.searchParams.get("sort");
    const collection = page.url.searchParams.get("collection");
    asked = { type: TYPES.includes(type) ? type : null, tag: page.url.searchParams.get("tag") || null, sort: SORTS.includes(sort) ? sort : null, collection: COLLECTIONS.includes(collection) ? collection : null };
  });
  const wantSort = $derived(asked.sort);
  const wantType = $derived(data.everything ? asked.type : data.type);
  const wantTag = $derived(data.everything ? asked.tag : data.tag);
  const wantCollection = $derived(data.everything ? asked.collection : data.collection);
  const shown = $derived(data.everything ? data.cards.filter((c) => (!wantType || c.type === wantType) && (!wantTag || c.tags.includes(wantTag)) && (!wantCollection || c.collection === wantCollection)) : data.cards);
  const tagList = $derived(data.everything ? (wantType ? data.tagsByType[wantType] : data.tags) : data.tags);
  const released = $derived(workspace.cards.items.filter((c) => c.released && !c.variation_of && (!wantType || c.type === wantType)));
  // Most played counts the documented moves of each card. Saved first puts the cards saved in this browser on top; ties keep the usual order.
  const savedIds = $derived(new Set(workspace.favourites.items.map((f) => f.card_id)));
  const ordered = $derived.by(() => {
    if (wantSort === "played") return [...shown].sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0));
    if (wantSort === "saved") return [...shown].sort((a, b) => Number(savedIds.has(b.id)) - Number(savedIds.has(a.id)));
    return shown;
  });
  const sorts = $derived([{ id: null, label: t("cards.sortDefault") }, { id: "played", label: t("cards.sortPlayed") }, { id: "saved", label: t("cards.sortSaved") }]);
  // Scenario wildcards are sets of their own. The grid holds every other card, regular wildcards included.
  const groups = $derived(groupCards(ordered));

  const types = $derived([{ id: null, label: t("cards.all") }, ...["challenge", "intervention", "wildcard"].map((id) => ({ id, label: t(`type.${id}`) }))]);
  const collections = $derived([{ id: null, label: t("coll.all") }, ...COLLECTIONS.map((id) => ({ id, label: t(`coll.${id}`) }))]);
  const tiles = $derived(data.tiles);
  const href = (type, tag, sort = wantSort, collection = wantCollection) => {
    const q = new URLSearchParams();
    if (type) q.set("type", type);
    if (tag) q.set("tag", tag);
    if (sort) q.set("sort", sort);
    if (collection) q.set("collection", collection);
    return q.size ? url(`/cards?${q}`) : url("/cards");
  };
</script>

<svelte:head><title>{t("cards.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("cards.title")}</h1>
  <p class="lede">{t("cards.lede")}</p>
</div>

<section class="collections" aria-label={t("cards.collectionsH")}>
  <ul>
    <li><a href={url("/cards?collection=original")}><strong>{t("coll.original")}</strong><span class="muted small">{tn("cards.count", tiles.original)}. {t("coll.originalD")}</span></a></li>
    <li>
      <a href={url("/editions/loose-cards")}>
        <strong>{t("coll.loose")}</strong>
        <span class="muted small">{tn("cards.count", tiles.loose.n)}. {t("coll.looseD")}</span>
        {#if tiles.loose.latest}<span class="preview"><img src={fileUrl(tiles.loose.latest.image)} alt="" loading="lazy" /><span class="small">{t("coll.latest", { title: tiles.loose.latest.title })}</span></span>{/if}
      </a>
    </li>
    <li>
      <a href={url("/shelf")}>
        <strong>{t("coll.shelf")}</strong>
        <span class="muted small">{tn("cards.count", tiles.shelf.n)}. {t("coll.shelfD")}</span>
        <span class="covers">{#each tiles.shelf.covers as b (b.cover)}<img src={fileUrl(b.cover)} alt={b.title} title={b.title} loading="lazy" />{/each}</span>
      </a>
    </li>
    <li><a href={url("/cards?collection=editions")}><strong>{t("coll.editions")}</strong><span class="muted small">{tn("cards.count", tiles.editions)}. {t("coll.editionsD")}</span></a></li>
  </ul>
</section>

<nav class="filters" aria-label={t("cards.typeNav")}>
  {#each types as type}
    <a href={href(type.id, null)} aria-current={wantType === type.id}>{type.label}</a>
  {/each}
</nav>

<nav class="filters collection" aria-label={t("cards.collectionNav")}>
  <span class="muted small">{t("cards.collection")}</span>
  {#each collections as c}
    <a href={href(wantType, null, wantSort, c.id)} aria-current={wantCollection === c.id}>{c.label}</a>
  {/each}
</nav>

<div class="toolbar">
  <details class="tag-filter" open={Boolean(wantTag)}>
    <summary>{t("cards.filterTag")}{wantTag ? `: ${wantTag}` : ""}</summary>
    <nav class="filters tags" aria-label={t("cards.tags")}>
      {#each tagList as tag}
        <a href={href(wantType, wantTag === tag.tag ? null : tag.tag)} aria-current={wantTag === tag.tag}>{tag.tag}</a>
      {/each}
    </nav>
  </details>
  <nav class="filters sort" aria-label={t("cards.sort")}>
    <span class="muted small">{t("cards.sort")}</span>
    {#each sorts as s}<a href={href(wantType, wantTag, s.id)} aria-current={wantSort === s.id}>{s.label}</a>{/each}
  </nav>
</div>
{#if wantSort === "saved"}<p class="muted small">{t("cards.sortSavedNote")}</p>{/if}

<p class="muted small">{tn("cards.count", shown.length)}</p>
{#if wantType === "wildcard" && groups.tiles.length}
  <section class="group" aria-labelledby="regular-h">
    <div class="section-head"><h2 id="regular-h">{t("scn.regularH")}</h2><span class="muted small">{groups.tiles.length}</span></div>
    <p class="muted small">{t("scn.regularIntro")}</p>
    <ul class="card-grid">
      {#each groups.tiles as card (card.id)}<CardTile {card} />{/each}
    </ul>
  </section>
{:else if groups.tiles.length}
  <ul class="card-grid">
    {#each groups.tiles as card (card.id)}<CardTile {card} />{/each}
  </ul>
{/if}

{#if groups.scenarios.length}
  <section class="group" aria-labelledby="scenario-h">
    <div class="section-head"><h2 id="scenario-h">{t("scn.sectionH")}</h2><span class="muted small">{groups.scenarios.length}</span></div>
    <p class="muted small">{t("scn.intro")}</p>
    <ul class="scenario-list">
      {#each groups.scenarios as card (card.id)}<ScenarioSet {card} />{/each}
    </ul>
  </section>
{/if}

{#if released.length}
  <section class="released group">
    <div class="section-head"><h2>{t("cards.released")}</h2><span class="muted small">{released.length}</span></div>
    <p class="muted small">{t("cards.releasedText")}</p>
    <ul class="card-grid">
      {#each released as c (c.id)}
        <li class="card-tile">
          <a href={url(`/patronage/${c.released.patronage}`)} tabindex="-1" aria-hidden="true"><img src={fileUrl(c.image)} alt="" loading="lazy" /></a>
          <div class="caption">
            <a class="title" href={url(`/patronage/${c.released.patronage}`)}><strong>{c.title}</strong></a>
            <span class="muted small">{t("cards.by", { type: t(`type.${c.type}`), artist: c.released.artist })}</span>
          </div>
        </li>
      {/each}
    </ul>
  </section>
{/if}

{#snippet cardPreview(n)}
  <a class="preview" href={url(`/cards/${n.id}`)} tabindex="-1" aria-hidden="true">
    {#if shownImage(n)}<img src={fileUrl(shownImage(n))} alt="" loading="lazy" />{:else}<CardFace type={n.type} text={n.text} />{/if}
  </a>
{/snippet}

<section id="map" class="group" aria-labelledby="map-h">
  <div class="section-head"><h2 id="map-h">{t("cmap.h")}</h2><span class="muted small">{t("cmap.sub")}</span></div>
  <p class="muted small">{t("cmap.lede")}</p>
  <Constellation map={data.constellation} ns="cmap" hrefOf={(n) => url(`/cards/${n.id}`)} preview={cardPreview} />
</section>

<style>
  .toolbar { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 0.5rem 2rem; margin-bottom: 1.25rem; font-size: var(--step--1); }
  .toolbar .tag-filter { margin-bottom: 0; }
  .toolbar .sort { margin-bottom: 0; align-items: baseline; gap: 0.4rem 1.25rem; }
  .sort > span, .collection > span { font-size: inherit; margin-right: -0.25rem; }
  .collection { align-items: baseline; gap: 0.4rem 1.25rem; }
  .collections { margin: 0 0 2rem; }
  .collections ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
  .collections a { display: flex; flex-direction: column; gap: 0.35rem; height: 100%; padding: 0.85rem 1rem; border: 1px solid var(--rule); border-radius: 4px; color: inherit; text-decoration: none; }
  .collections a:hover, .collections a:focus-visible { border-color: var(--ink); }
  .collections strong { font-family: var(--serif); font-size: var(--step-0); }
  .collections .preview { display: flex; align-items: center; gap: 0.6rem; margin-top: auto; padding-top: 0.4rem; }
  .collections .preview img { width: 2.6rem; aspect-ratio: 473 / 650; object-fit: cover; border-radius: 2px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.2); }
  .collections .covers { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-top: auto; padding-top: 0.4rem; }
  .collections .covers img { width: 1.7rem; aspect-ratio: 2 / 3; object-fit: cover; box-shadow: 0 1px 2px rgb(0 0 0 / 0.2); }
  @media (max-width: 52rem) { .collections ul { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .tag-filter { margin-bottom: 1rem; }
  .tag-filter summary { cursor: pointer; color: var(--accent); font-size: var(--step--1); width: fit-content; }
  .tag-filter nav { margin-top: 0.6rem; }
  .group { margin-top: 2.5rem; }
  .group .section-head { margin-bottom: 0.75rem; }
  .group > p { margin: 0 0 1rem; max-width: var(--measure); }
  .scenario-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 2.5rem; }
  .scenario-list > :global(li + li) { border-top: 1px solid var(--rule); padding-top: 2.5rem; }
  #map > p { margin: 0 0 1rem; max-width: var(--measure); }
  .preview { display: block; width: 9rem; margin: 0.5rem 0 0.75rem; }
  .preview img { display: block; width: 100%; aspect-ratio: 2.5 / 3.5; object-fit: contain; background: #efece3; border-radius: 4px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); }
</style>
