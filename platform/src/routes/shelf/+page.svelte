<script>
  import { url } from "#lib/paths.js";
  import { fileUrl } from "#lib/format.js";
  import { i18n, t } from "#lib/i18n/index.svelte.js";
  import { listOf, longDate, SHORT_DAY } from "#lib/i18n/dates.js";

  let { data } = $props();
  const { readings, editions } = $derived(data.shelf);
  const when = (w) => (/^\d{4}-\d{2}-\d{2}$/.test(w) ? longDate(w, i18n.lang, SHORT_DAY) : w);
</script>

<svelte:head><title>{t("shelf.title")} · Game-Changers Game Commons</title></svelte:head>

{#snippet book(b)}
  <li class="book">
    {#if b.book?.cover}
      <a class="cover" href={b.book.url} rel="noopener noreferrer"><img src={fileUrl(b.book.cover)} alt={t("shelf.coverAlt", { title: b.book.title })} loading="lazy" /></a>
    {:else}
      <span class="cover blank" aria-hidden="true">{b.book?.title ?? b.title}</span>
    {/if}
    <div>
      <p class="eyebrow">{t(`shelf.stage.${b.stage}`)}{b.when ? ` · ${when(b.when)}` : ""}</p>
      <h3><a href={url(b.href)}>{b.title}</a></h3>
      {#if b.book}
        <p class="small muted">
          <cite>{b.book.title}{b.book.subtitle ? `: ${b.book.subtitle}` : ""}</cite>.
          {t(b.book.edited ? "book.editedBy" : "shelf.by", { authors: listOf(b.book.authors, i18n.lang) })}
          ({t("shelf.published", { publisher: b.book.publisher, year: b.book.year })})
        </p>
      {/if}
      <p class="text">{b.text}</p>
      <p class="small muted">{#if b.counts.fromBook}{t("shelf.countsBook", { n: b.counts.fromBook, total: b.counts.total })}{:else if b.stage === "edition"}{t("shelf.counts", { total: b.counts.total, fresh: b.counts.fresh })}{:else}{t("shelf.countsReading", { n: b.counts.total })}{/if}</p>
      <p class="links small">
        <a href={url(b.href)}>{t(b.stage === "edition" ? "shelf.openEdition" : "shelf.openReading")}</a>
        {#if b.book?.url}<a href={b.book.url} rel="noopener noreferrer">{t("shelf.bookLink")}</a>{/if}
      </p>
    </div>
  </li>
{/snippet}

<div class="page-head">
  <p class="eyebrow">{t("shelf.eyebrow")}</p>
  <h1>{t("shelf.title")}</h1>
  <p class="lede">{t("shelf.lede")}</p>
  <p class="small how">{t("shelf.how")}</p>
  <p class="small"><a href={url("/branches")}>{t("shelf.tree")}</a></p>
</div>

<section aria-labelledby="readings-h">
  <div class="section-head"><h2 id="readings-h">{t("shelf.readingsH")}</h2><span class="muted small">{readings.length}</span></div>
  <p class="small muted sub">{t("shelf.readingsSub")}</p>
  {#if readings.length}
    <ul class="books">{#each readings as b (b.id)}{@render book(b)}{/each}</ul>
  {:else}
    <p class="muted">{t("shelf.readingsNone")}</p>
  {/if}
</section>

<section aria-labelledby="editions-h">
  <div class="section-head"><h2 id="editions-h">{t("shelf.editionsH")}</h2><span class="muted small">{editions.length}</span></div>
  <p class="small muted sub">{t("shelf.editionsSub")}</p>
  <ul class="books">{#each editions as b (b.id)}{@render book(b)}{/each}</ul>
</section>

<style>
  .how { max-width: var(--measure); }
  section + section { margin-top: 3.5rem; }
  .sub { margin: -0.5rem 0 1.25rem; }
  .books { list-style: none; margin: 0; padding: 0; display: grid; gap: 2rem; }
  .book { display: grid; grid-template-columns: 6rem minmax(0, 1fr); gap: 1.5rem; align-items: start; padding-bottom: 2rem; border-bottom: 1px solid var(--rule); }
  .cover { display: block; width: 100%; }
  .cover img { display: block; width: 100%; height: auto; box-shadow: 0 1px 2px rgb(0 0 0 / 0.2); }
  .cover.blank { aspect-ratio: 2 / 3; display: flex; align-items: center; padding: 0.5rem; background: var(--rule); font-family: var(--serif); font-size: 0.8rem; line-height: 1.2; overflow: hidden; }
  .book h3 { margin: 0 0 0.25rem; }
  .book p { margin: 0 0 0.4rem; max-width: 46rem; }
  .text { font-family: var(--serif); }
  .links { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; }
  @media (max-width: 40rem) { .book { grid-template-columns: 4rem minmax(0, 1fr); gap: 1rem; } }
</style>
