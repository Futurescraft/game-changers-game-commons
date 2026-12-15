<script>
  import { url } from "#lib/paths.js";
  import FieldTile from "#lib/components/FieldTile.svelte";
  import Constellation from "#lib/components/Constellation.svelte";
  import { fileUrl } from "#lib/format.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  let query = $state("");
  let buzz = $state("");

  const buzzLine = (f) => {
    const names = f.buzzwords.slice(0, 2).map((b) => b.name);
    return names.length === 2 ? t("fields.and", { a: names[0], b: names[1] }) : names[0] ?? "";
  };
  const metaParts = (f) => [f.status === "proposed" ? t("fields.proposed") : "", f.plays ? tn("fields.moves", f.plays) : ""].filter(Boolean);

  const shown = $derived(
    data.fields.filter((f) => (!buzz || f.buzzwords.some((b) => b.id === buzz)) && (!query.trim() || `${f.name} ${f.full_name ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())))
  );
</script>

<svelte:head><title>{t("fields.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("fields.title")}</h1>
  <p class="lede">{t("fields.lede")}</p>
</div>

<div class="field" style="max-width: 24rem">
  <label for="field-search">{t("fields.search")}</label>
  <input id="field-search" type="search" bind:value={query} />
</div>

<div class="segmented buzz-filter" role="group" aria-label={t("fields.buzzFilter")}>
  <button type="button" aria-pressed={buzz === ""} onclick={() => (buzz = "")}>{t("fields.allBuzz")}</button>
  {#each data.buzzwords as b (b.id)}
    <button type="button" aria-pressed={buzz === b.id} onclick={() => (buzz = buzz === b.id ? "" : b.id)}>{b.name}</button>
  {/each}
</div>

<p class="muted small" aria-live="polite">{t("fields.count", { n: shown.length })}</p>

{#if shown.length}
  <ul class="arena-grid">
    {#each shown as f (f.id)}
      <li>
        <a href={url(`/fields/${f.id}`)}>
          <FieldTile name={f.name} />
          <div class="caption">{#if f.full_name}<span class="buzz">{f.full_name}</span>{/if}<span class="buzz" class:muted={f.full_name}>{buzzLine(f)}</span>{#each metaParts(f) as part}<span class="muted meta">{part}</span>{/each}</div>
        </a>
      </li>
    {/each}
  </ul>
{:else}
  <p class="muted">{t("fields.noMatch")}</p>
{/if}

{#snippet fieldPreview(n)}
  {#if n.kind === "b"}
    <div class="preview"><FieldTile name={n.short ?? n.label} /></div>
  {:else if n.image}
    <img class="buzz-img" src={fileUrl(n.image)} alt="" loading="lazy" />
  {/if}
{/snippet}

<section id="map" aria-labelledby="map-h">
  <div class="section-head"><h2 id="map-h">{t("fmap.h")}</h2><span class="muted small">{t("fmap.sub")}</span></div>
  <p class="muted small">{t("fmap.lede")}</p>
  <!-- The two sides of the game own blue and red. Buzzwords and fields are not sides, so they get the site's own colours. -->
  <Constellation map={data.constellation} ns="fmap" colors={{ a: "var(--accent)", b: "#8a5a14" }} hrefOf={(n) => (n.kind === "b" ? url(`/fields/${n.slug}`) : null)} preview={fieldPreview} />
</section>

<style>
  /* Inline chips so the browser balances the lines instead of leaving a few on the last one. */
  .buzz-filter.segmented { display: block; text-wrap: balance; line-height: 2; }
  .buzz-filter button { display: inline-block; margin-right: 1.1rem; }
  .caption { margin-top: 0.5rem; display: grid; gap: 0.1rem; text-align: center; text-wrap: balance; line-height: 1.35; }
  .caption .buzz { font-size: var(--step--1); }
  .caption .meta { font-size: 0.75rem; }
  #map > p { margin: 0 0 1rem; max-width: var(--measure); }
  .preview { width: 8rem; margin: 0.5rem 0 0.75rem; }
  .buzz-img { display: block; width: 100%; height: auto; border-radius: 4px; margin: 0.5rem 0 0.75rem; background: #efece3; }
</style>
