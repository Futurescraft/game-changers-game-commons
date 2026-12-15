<script>
  import { url } from "#lib/paths.js";
  import { fileUrl } from "#lib/format.js";
  import { shownImage } from "#lib/local/artwork.svelte.js";
  import { i18n, t, tn } from "#lib/i18n/index.svelte.js";
  import { longDate, FULL_DAY, SHORT_DAY } from "#lib/i18n/dates.js";
  import CardFace from "#lib/components/CardFace.svelte";
  import BookCard from "#lib/components/BookCard.svelte";

  let { data } = $props();
  const ed = $derived(data.edition);
  const lang = $derived(i18n.lang);
  // A pile has no board and no borrowed cards: one gallery, newest first, each card tagged with the day it was added.
  const pile = $derived(ed.kind === "pile");
  const isReading = $derived(pile && ed.pileKind === "reading");
  const fresh = $derived(ed.cards.filter((c) => c.category === "new"));
  const borrowed = $derived(ed.cards.filter((c) => c.category === "borrowed"));
  const ordered = $derived([...fresh, ...borrowed]);
  const when = $derived(ed.when && /^\d{4}-\d{2}-\d{2}$/.test(ed.when) ? longDate(ed.when, lang, FULL_DAY) : (ed.when ?? ""));
  const where = $derived([ed.place ?? ed.where, when].filter(Boolean).join(" · "));
  const day = (iso) => (iso ? longDate(iso, lang, SHORT_DAY) : "");
  const tag = (c) => (pile ? (isReading ? "" : day(c.added)) : c.category === "new" ? (c.fromBook ? t("ed.tag.fromBook") : t("ed.tag.new")) : c.from === "original" ? t("ed.tag.original") : c.from);
  const names = (list) => list.map((x) => typeof x === "string" ? { label: x } : ({ id: x.id, label: x.label ?? x.full_name ?? x.name }));

  let dialog = $state();
  let openId = $state(null);
  const index = $derived(ordered.findIndex((c) => c.id === openId));
  const current = $derived(ordered[index]);

  function open(id) { openId = id; dialog.showModal(); }
  function step(d) { openId = ordered[(index + d + ordered.length) % ordered.length].id; }
  function keys(e) {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  }
</script>

<svelte:head><title>{ed.title} · Game-Changers Game Commons</title></svelte:head>

{#snippet face(c)}
  {#if c.cardImage}
    <img src={fileUrl(`assets/${c.cardImage}`)} alt="" loading="lazy" draggable="false" />
  {:else if shownImage(c)}
    <img src={fileUrl(shownImage(c))} alt="" loading="lazy" draggable="false" />
  {:else}
    <CardFace type={c.type} text={c.text} label={c.scenario_label ?? ""} />
  {/if}
{/snippet}

{#snippet gallery(list)}
  <ul class="gallery">
    {#each list as c (c.id)}
      <li>
        <button type="button" class="tile" aria-label={t("ed.openAria", { title: c.title, type: t(`type.${c.type}`) })} onclick={() => open(c.id)}>
          <span class="face">{@render face(c)}</span>
          <span class="title">{c.title}</span>
          {#if tag(c)}<span class="tag" class:fresh={c.category === "new"}>{tag(c)}</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
{/snippet}

{#snippet fieldLinks(items)}{#each names(items) as f, i (f.id ?? f.label)}{i ? ", " : ""}{#if f.id}<a href={url(`/fields/${f.id}`)}>{f.label}</a>{:else}{f.label}{/if}{:else}<span class="muted">{t("ed.none")}</span>{/each}{/snippet}

<div class="page-head">
  <p class="eyebrow">{isReading ? t("ed.eyebrowReading") : pile ? t("ed.eyebrowThread") : `${t("ed.eyebrow")} · ${t(`tree.kind.${ed.nodeKind}`)}`}</p>
  <h1>{ed.title}</h1>
  <p class="lede">{ed.text}</p>
  {#if where}<p class="small muted">{where}</p>{/if}
  {#if pile && !isReading && ed.since}<p class="small muted">{t("ed.sinceLine", { date: day(ed.since) })}</p>{/if}
  {#if ed.note}<p class="small note">{ed.note}</p>{/if}
  {#if ed.kind === "branch" && ed.teams?.length === 2}
    <p class="small note">{t("ed.teamsLine", { a: ed.teams[0], b: ed.teams[1] })}{#each ed.variants ?? [] as v}{" "}{t("ed.variantLine", { a: v.teams[0], b: v.teams[1] })} {v.note}{/each}</p>
  {/if}
  {#if ed.book?.cover}<BookCard book={ed.book} />{/if}
  <p class="links small">
    {#if ed.links.session}<a href={url(ed.links.session)}>{t("ed.linkSession")}</a>{/if}
    {#if ed.links.program}<a href={url(ed.links.program)}>{t("ed.linkProgram")}</a>{/if}
    {#if ed.links.branch}<a href={url(ed.links.branch)}>{t(ed.fund ? "ed.linkBranch" : "ed.linkBranchOnly")}</a>{/if}
    {#if ed.links.patronage}<a href={url(ed.links.patronage)}>{t("ed.linkPatronage")}</a>{/if}
    {#if ed.links.play}<a href={url(ed.links.play)}>{t("ed.linkPlay")}</a>{/if}
    <a href={url(ed.links.print)}>{t("ed.linkPrint")}</a>
    {#each ed.more ?? [] as l (l.url)}<a href={l.url} rel="noopener noreferrer">{l.label}</a>{/each}
  </p>
</div>

{#if ed.hero}
  <figure class="hero">
    <img src={fileUrl(`assets/${ed.hero.image}`)} alt="" />
    <figcaption class="small muted">{ed.hero.caption}{ed.hero.credit ? ` ${ed.hero.credit}` : ""}</figcaption>
  </figure>
{/if}

{#if pile}
  <p class="count">{tn(isReading ? "ed.readingCount" : "ed.pileCount", ed.counts.total)}</p>
{:else}
<section class="glance-wrap" aria-label={t("ed.fieldsH")}>
  <p>{t("ed.countsLine", { total: ed.counts.total, fresh: ed.counts.fresh, borrowed: ed.counts.borrowed })}</p>
  <table class="glance">
    <thead><tr><td></td><th scope="col">{t("ed.newLabel")}</th><th scope="col">{t("ed.oldLabel")}</th></tr></thead>
    <tbody>
      <tr><th scope="row">{t("ed.fieldsH")}</th><td>{@render fieldLinks(ed.fields.fresh)}</td><td>{@render fieldLinks(ed.fields.old)}</td></tr>
      <tr><th scope="row">{t("ed.buzzH")}</th><td>{#each ed.buzzwords.fresh as b, i (b.id)}{i ? ", " : ""}{b.name}{:else}<span class="muted">{t("ed.none")}</span>{/each}</td><td>{#each ed.buzzwords.old as b, i (b.id)}{i ? ", " : ""}{b.name}{:else}<span class="muted">{t("ed.none")}</span>{/each}</td></tr>
    </tbody>
  </table>
</section>
{/if}

{#snippet reading(list)}
  <dl class="readings">
    {#each list as r (r.id)}
      <div>
        <dt><a href={url(`/fields/${r.id}`)}>{r.label}</a>{r.name.toLowerCase() === r.label.toLowerCase() ? "" : `: ${r.name}`}</dt>
        <dd>
          <p>{r.text}</p>
          {#if r.distinct_from}<p class="small"><a href={url(`/fields/${r.distinct_from.id}`)}>{r.distinct_from.label}</a>: {r.distinct_from.text}</p>{/if}
          {#if r.market}
            <p class="claim"><span class="muted">{t("ed.claimMarket")}</span> {r.market}</p>
            <p class="claim"><span class="muted">{t("ed.claimCommons")}</span> {r.commons}</p>
          {/if}
          <p class="muted small">{r.source}</p>
        </dd>
      </div>
    {/each}
  </dl>
{/snippet}

{#if ed.readings?.length}
  <section aria-labelledby="read-h">
    <div class="section-head"><h2 id="read-h">{t("ed.readH")}</h2></div>
    <p class="small muted sub">{t(ed.readings.some((r) => r.onBoard === false) ? "ed.readSub" : "ed.readSubBoard")}</p>
    {@render reading(ed.readings.filter((r) => r.onBoard !== false))}
    {#if ed.readings.some((r) => r.onBoard === false)}
      <h3 class="others">{t("ed.readOthers")}</h3>
      {@render reading(ed.readings.filter((r) => r.onBoard === false))}
    {/if}
  </section>
{/if}

{#if pile}
  <section aria-labelledby="pile-h">
    <div class="section-head"><h2 id="pile-h">{t(isReading ? "ed.readingH" : "ed.pileH")}</h2><span class="muted small">{fresh.length}</span></div>
    <p class="small muted sub">{t(isReading ? "ed.readingSub" : "ed.pileSub")}</p>
    {@render gallery(fresh)}
  </section>
{:else}
{#if fresh.length}
  <section aria-labelledby="fresh-h">
    <div class="section-head"><h2 id="fresh-h">{t("ed.freshH")}</h2><span class="muted small">{fresh.length}</span></div>
    <p class="small muted sub">{t("ed.freshSub")}</p>
    {@render gallery(fresh)}
  </section>
{/if}

{#if borrowed.length}
  <section aria-labelledby="borrowed-h">
    <div class="section-head"><h2 id="borrowed-h">{t("ed.borrowedH")}</h2><span class="muted small">{borrowed.length}</span></div>
    <p class="small muted sub">{t("ed.borrowedSub")}</p>
    {@render gallery(borrowed)}
  </section>
{/if}
{/if}

{#if ed.kind === "branch" || isReading}<p class="fine">{t("ed.picturesNote")}</p>{/if}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dialog} aria-labelledby="ed-dialog-title" onclose={() => (openId = null)} onkeydown={keys} onclick={(e) => e.target === dialog && dialog.close()}>
  {#if current}
    <div class="sheet">
      <div class="big">{@render face(current)}</div>
      <div class="info">
        <p class="eyebrow">{t(`type.${current.type}`)}{#if tag(current)} · <span class="tag" class:fresh={current.category === "new"}>{tag(current)}</span>{/if}</p>
        <h2 id="ed-dialog-title">{current.title}</h2>
        {#if current.archive_text}
          <p><span class="label">{t("ed.inEdition")}</span> {current.text}</p>
          <p class="muted"><span class="label">{t("ed.inArchive")}</span> {current.archive_text}</p>
        {:else}
          <p class="text">{current.text}</p>
        {/if}
        <dl class="rows small">
          {#if current.fields?.length}<div><dt>{t("ed.onField")}</dt><dd>{@render fieldLinks(current.fields)}</dd></div>{/if}
          {#if current.where}<div><dt>{t(ed.book ? "ed.inBook" : "ed.fromSource")}</dt><dd>{current.where}</dd></div>{/if}
          {#if current.why}<div><dt>{t("ed.why")}</dt><dd>{current.why}</dd></div>{/if}
          {#if pile && !isReading && current.added}<div><dt>{t("ed.added")}</dt><dd>{day(current.added)}</dd></div>{/if}
          {#if current.author}<div><dt>&nbsp;</dt><dd class="muted">{t("ed.writtenBy", { author: current.author })}</dd></div>{/if}
        </dl>
        {#if current.credit}<p class="fine">{t("ed.photo", { title: current.credit.title, by: current.credit.year ? `${current.credit.creator}, ${current.credit.year}` : current.credit.creator, licence: current.credit.licence })}<a href={current.credit.source_url} rel="noopener noreferrer">{t("ed.source")}</a></p>{/if}
        {#if current.href}<p><a class="btn" href={url(current.href)}>{current.kind === "proposed" ? t("ed.support") : t("ed.openCard")}</a></p>{/if}
      </div>
    </div>
    <div class="bar">
      <button type="button" class="step" onclick={() => step(-1)} aria-label={t("ed.prev")}>←</button>
      <span class="muted small">{index + 1} / {ordered.length}</span>
      <button type="button" class="step" onclick={() => step(1)} aria-label={t("ed.next")}>→</button>
      <button type="button" class="btn close" onclick={() => dialog.close()}>{t("ed.close")}</button>
    </div>
  {/if}
</dialog>

<style>
  .note { max-width: var(--measure); }
  .hero { margin: 0 0 2.5rem; }
  .hero img { display: block; width: 100%; max-height: 30rem; object-fit: cover; border-radius: 4px; }
  .hero figcaption { margin-top: 0.5rem; }
  .readings { display: grid; gap: 1rem; margin: 0; max-width: 52rem; }
  .readings > div { display: grid; gap: 0.15rem; }
  .readings dt { font-family: var(--serif); }
  .readings dd { margin: 0; }
  .readings dd p { margin: 0 0 0.25rem; }
  .others { margin: 2rem 0 1rem; font-size: var(--step-0); }
  .links { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; margin-top: 0.75rem; }
  .glance-wrap { margin-bottom: 3rem; }
  .count { margin: 0 0 3rem; }
  .glance-wrap > p { margin: 0 0 1rem; }
  .glance { border-collapse: collapse; width: 100%; max-width: 52rem; table-layout: fixed; font-size: var(--step--1); }
  .glance th, .glance td { text-align: left; vertical-align: top; padding: 0.5rem 1rem 0.5rem 0; border-top: 1px solid var(--rule); font-weight: normal; }
  .glance thead th { color: var(--muted); border-top: 0; text-transform: uppercase; letter-spacing: 0.06em; white-space: nowrap; }
  .glance tbody th { color: var(--muted); }
  .glance th:first-child, .glance td:first-child { width: 8rem; }
  .glance th:last-child, .glance td:last-child { width: 38%; }
  section + section { margin-top: 3.5rem; }
  .sub { margin: -0.5rem 0 1.25rem; }
  .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr)); gap: 1.75rem 1.25rem; list-style: none; padding: 0; margin: 0; }
  .tile { display: grid; grid-template-rows: auto 2.5em auto; gap: 0.5rem; width: 100%; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; }
  .face { display: block; }
  .face :global(img) { display: block; width: 100%; aspect-ratio: 473 / 650; object-fit: cover; border-radius: 4px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); background: #efece3; user-select: none; transition: box-shadow 0.15s, transform 0.15s; }
  .tile:hover .face :global(img), .tile:focus-visible .face :global(img) { box-shadow: 0 4px 12px rgb(0 0 0 / 0.25); transform: translateY(-2px); }
  .tile:focus-visible { outline: 2px solid var(--ink); outline-offset: 4px; border-radius: 4px; }
  .title { font-family: var(--serif); line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .tag { font-size: var(--step--1); color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile .tag { justify-self: start; max-width: 100%; border: 1px solid var(--rule); border-radius: 999px; padding: 0 0.55rem; }
  .tag.fresh { color: var(--ink); border-color: var(--ink); }
  dialog { border: 0; padding: 0; border-radius: 6px; max-width: min(56rem, calc(100vw - 2rem)); width: 100%; background: var(--paper); color: var(--ink); box-shadow: 0 10px 40px rgb(0 0 0 / 0.35); }
  dialog::backdrop { background: rgb(0 0 0 / 0.5); }
  .sheet { display: grid; grid-template-columns: minmax(12rem, 18rem) minmax(0, 1fr); gap: 2rem; padding: 1.75rem 1.75rem 1rem; align-items: start; }
  @media (max-width: 40rem) { .sheet { grid-template-columns: 1fr; } .big { max-width: 14rem; } }
  .big :global(img) { display: block; width: 100%; aspect-ratio: 473 / 650; object-fit: cover; border-radius: 4px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.25); }
  .info h2 { margin: 0 0 0.75rem; }
  .info .text { font-family: var(--serif); font-size: var(--lede); margin: 0 0 1rem; }
  .info .eyebrow .tag { border: 0; padding: 0; text-transform: none; letter-spacing: 0; }
  .label { color: var(--muted); }
  .rows { display: grid; gap: 0.6rem; margin: 0 0 1rem; }
  .rows > div { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 1rem; margin: 0; }
  .rows dt { color: var(--muted); margin: 0; }
  .rows dd { margin: 0; }
  .bar { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 0.75rem 1.75rem 1.25rem; border-top: 1px solid var(--rule); margin-top: 0.5rem; }
  .step { font: inherit; font-size: 1.25rem; background: none; border: 1px solid var(--ink); border-radius: 3px; width: 2.5rem; height: 2.25rem; cursor: pointer; color: var(--ink); }
  .step:hover { background: var(--ink); color: var(--paper); }
  .close { margin-left: auto; }
</style>
