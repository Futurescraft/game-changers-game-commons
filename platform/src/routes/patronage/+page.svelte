<script>
  import { url } from "#lib/paths.js";
  import { governance } from "#lib/local/governance.svelte.js";
  import { localListings, itemImage, focusStyle } from "#lib/local/artwork.svelte.js";
  import { standing, splitCommission, doorOf } from "#lib/economy.js";
  import { amount as num, bread } from "#lib/money.js";
  import SplitBar from "#lib/components/SplitBar.svelte";
  import ProgressBar from "#lib/components/ui/ProgressBar.svelte";
  import StatusChip from "#lib/components/ui/StatusChip.svelte";
  import { t } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  const economy = $derived(data.economy);
  const pct = (n) => Math.round(n * 1000) / 10;
  const stand = (item) => standing(item, governance.pledges[item.id] ?? 0, economy);
  const mine = $derived(localListings(economy.window_days));
  const everything = $derived([...data.patronage]);

  const NEARLY = 75;
  const statusOf = (item) => {
    const s = stand(item);
    return s.door === "adopt" ? "open" : s.funded ? "released" : s.percent >= NEARLY ? "near" : "open";
  };
  const tone = { open: "open", near: "near", released: "done" };
  const label = (status) => t({ open: "pat.fOpen", near: "pat.fNear", released: "pat.fReleased" }[status]);

  let status = $state("all");
  let type = $state("all");
  let edition = $state("all");
  const matches = (item) => {
    const st = statusOf(item);
    return (status === "all" || (status === "open" ? st !== "released" : st === status)) && (type === "all" || item.type === type) && (edition === "all" || Boolean(item.edition_id));
  };
  const inDoor = (name) => everything.filter((i) => doorOf(i) === name && matches(i));
  const doors = $derived(["commission", "adopt", "branch"].map((name) => ({ name, items: inDoor(name) })));
  const shown = $derived(doors.reduce((sum, d) => sum + d.items.length, 0));
  const editionEvent = $derived(Object.values(data.events).find((e) => data.patronage.some((i) => i.edition_id === e.id)) ?? null);
  const split = $derived(splitCommission(10, economy));
</script>

<svelte:head><title>{t("pat.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("pat.title")}</h1>
  <p class="lede">{t("pat.intro")}</p>
  <p class="ui-note examples-note">{t("pat.examples")}</p>
</div>

<section class="ui-section how" aria-label={t("pat.stepPickT")}>
  <ol class="steps">
    <li><strong>{t("pat.stepPickT")}</strong><span>{t("pat.stepPick")}</span></li>
    <li><strong>{t("pat.stepGiveT")}</strong><span>{t("pat.stepGive")}</span></li>
    <li><strong>{t("pat.stepFreeT")}</strong><span>{t("pat.stepFree")}</span></li>
  </ol>
  <div class="example">
    <p class="eyebrow">{t("pat.exCommission", { currency: economy.currency })}</p>
    <SplitBar parts={split} unit={economy.currency} />
    <p class="small muted">{t("pat.exUp", { artist: pct(economy.commission.artist_share), platform: pct(economy.platform_rate), pool: pct(1 - economy.commission.artist_share - economy.platform_rate) })}<a href={url("/learn/funding")}>{t("pat.exLink")}</a>.</p>
  </div>
</section>

<section class="ui-section filters-block" aria-label={t("pat.filterH")}>
  <div class="filter-group" role="group" aria-label={t("pat.filterH")}>
    {#each [["all", t("pat.fAll")], ["open", t("pat.fOpen")], ["near", t("pat.fNear")], ["released", t("pat.fReleased")]] as [v, text] (v)}
      <button type="button" class="ui-filter" aria-pressed={status === v} onclick={() => (status = v)}>{text}</button>
    {/each}
  </div>
  <div class="filter-group" role="group" aria-label={t("pat.typeH")}>
    {#each [["all", t("pat.typeAll")], ["challenge", t("type.challenge")], ["intervention", t("type.intervention")], ["wildcard", t("type.wildcard")]] as [v, text] (v)}
      <button type="button" class="ui-filter" aria-pressed={type === v} onclick={() => (type = v)}>{text}</button>
    {/each}
  </div>
  {#if editionEvent}
    <div class="filter-group" role="group" aria-label={t("pat.editionH")}>
      <button type="button" class="ui-filter" aria-pressed={edition === "all"} onclick={() => (edition = "all")}>{t("pat.editionAll")}</button>
      <button type="button" class="ui-filter" aria-pressed={edition === "this"} onclick={() => (edition = "this")}>{editionEvent.title}</button>
    </div>
  {/if}
  <p class="small muted count" role="status">{t("pat.count", { n: shown, total: everything.length })}</p>
</section>

{#snippet tile(item)}
  {@const s = stand(item)}
  {@const st = statusOf(item)}
  <li class="art-tile">
    <a href={url(`/patronage/${item.id}`)}>
      <span class="pic">
        <img src={itemImage(item)} style={focusStyle(item)} alt="" loading="lazy" draggable="false" />
        <span class="tile-chip"><StatusChip label={label(st)} tone={tone[st]} /></span>
      </span>
      <strong class="title">{item.title}</strong>
      <span class="line small muted">{t("pat.tileLine", { type: t(`type.${item.type}`), who: item.artist.handle })}</span>
      {#if s.goal}
        <ProgressBar value={s.given} max={s.goal} text={t("pat.givenOf", { given: num(s.given), goal: bread(s.goal) })} />
      {:else}
        <span class="small muted">{t("pat.givenAdopt", { given: bread(s.given) })}</span>
      {/if}
    </a>
  </li>
{/snippet}

{#snippet doorSection(name, items)}
  <section class="ui-section" id={name} aria-labelledby={`${name}-h`}>
    <div class="ui-section-head"><h2 id={`${name}-h`}>{t(`pat.${name}H`)}</h2><span class="muted small">{items.length}</span></div>
    <p class="ui-lead">{t(`pat.${name}Text`, { artist: pct(economy.commission.artist_share), platform: pct(economy.platform_rate), pool: pct(1 - economy.commission.artist_share - economy.platform_rate) })}</p>
    {#if name === "branch" && editionEvent}
      <p class="small links"><a href={url("/program#abundance")}>{t("pat.programLink")}</a> · <a href={url(`/branches#fund-${data.patronage.find((i) => i.branch_fund)?.branch_fund}`)}>{t("pat.branchLink")}</a>{#if editionEvent.edition} · <a href={url(`/editions/${editionEvent.edition}`)}>{t("ed.browse")}</a>{/if}</p>
    {/if}
    {#if items.length}
      <ul class="card-grid gallery">
        {#each items as item (item.id)}{@render tile(item)}{/each}
      </ul>
    {:else}
      <p class="muted small">{t("pat.none")}</p>
    {/if}
  </section>
{/snippet}

{#if mine.length}
  <section class="ui-section" aria-labelledby="mine-h">
    <div class="ui-section-head"><h2 id="mine-h">{t("pat.yourListings")}</h2><span class="muted small">{mine.length}</span></div>
    <ul class="card-grid gallery">
      {#each mine as item (item.id)}{@render tile(item)}{/each}
    </ul>
  </section>
{/if}

{#each doors as d (d.name)}{@render doorSection(d.name, d.items)}{/each}

<p class="ui-note sponsor">{t("pat.sponsor")}</p>

<section class="ui-section lend">
  <div class="ui-section-head"><h2>{t("pat.lendH")}</h2></div>
  <p class="ui-lead">{t("pat.lendShort")}<a href={url("/learn/prompts")}>{t("pat.lendLink")}</a>.</p>
  <p><a class="btn" href={url("/patronage/offer")}>{t("pat.lendBtn")}</a></p>
</section>

<style>
  .example { border-left: 3px solid var(--rule); padding-left: 0.75rem; margin: 0; }
  .how { display: grid; grid-template-columns: 1.3fr 1fr; gap: 1.5rem 2.5rem; align-items: start; }
  @media (max-width: 52rem) { .how { grid-template-columns: 1fr; } }
  .steps { list-style: none; counter-reset: step; padding: 0; margin: 0; display: grid; gap: 1rem; }
  .steps li { counter-increment: step; display: grid; grid-template-columns: 2rem 1fr; column-gap: 0.75rem; }
  .steps li::before { content: counter(step); grid-row: span 2; display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 50%; border: 1px solid var(--ink); font-family: var(--serif); font-size: var(--step--1); }
  .steps strong { font-family: var(--serif); }
  .steps span { color: var(--muted); font-size: 0.9rem; }
  .example :global(.eyebrow) { margin-bottom: 0.6rem; }
  .filters-block { display: grid; gap: 0.6rem; }
  .filter-group { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .ui-filter { font: inherit; font-size: 0.85rem; background: none; color: var(--ink); border: 1px solid var(--rule); border-radius: 999px; padding: 0.2rem 0.8rem; cursor: pointer; }
  .ui-filter[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--paper); }
  .count { margin: 0; }
  .gallery { grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); grid-auto-rows: auto; align-items: start; }
  @media (max-width: 40rem) { .gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem 0.75rem; } }
  .art-tile a { display: grid; gap: 0.25rem; align-content: start; color: inherit; text-decoration: none; }
  .pic { position: relative; display: block; margin-bottom: 0.35rem; }
  .art-tile img { width: 100%; aspect-ratio: 5 / 7; object-fit: cover; border-radius: 4px; background: #efece3; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); display: block; user-select: none; -webkit-user-drag: none; }
  .tile-chip { position: absolute; top: 0.4rem; left: 0.4rem; }
  .tile-chip :global(.ui-chip-open), .tile-chip :global(.ui-chip-near) { background: var(--paper); }
  .art-tile a:hover .title { text-decoration: underline; }
  .title { font-family: var(--serif); font-size: 1rem; line-height: 1.3; }
  .line { overflow-wrap: anywhere; }
  .links { margin: 0 0 1rem; }
  .sponsor { margin-top: 2.5rem; }
  .examples-note { border-left: 3px solid var(--rule); padding-left: 0.75rem; margin: 1rem 0 0; }
</style>
