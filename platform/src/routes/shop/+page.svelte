<script>
  import { url } from "#lib/paths.js";
  import { onMount } from "svelte";
  import { governance } from "#lib/local/governance.svelte.js";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { needsServer } from "#lib/local/notice.svelte.js";
  import { t } from "#lib/i18n/index.svelte.js";
  import { discountFor, codeFor, sale } from "#lib/shop.js";
  import { eur, bread } from "#lib/money.js";
  import { fileUrl } from "#lib/format.js";
  import SplitBar from "#lib/components/SplitBar.svelte";
  import StatBlock from "#lib/components/ui/StatBlock.svelte";
  import StatusChip from "#lib/components/ui/StatusChip.svelte";

  let { data } = $props();
  const { shop, contents } = $derived(data);

  onMount(() => governance.load());

  // Interest in the founding run, kept in this browser until the shared version can count and confirm it.
  const runProducts = $derived(shop.products.filter((p) => shop.first_run.products.includes(p.id)));
  let picked = $state("");
  const runProduct = $derived(picked || runProducts[0]?.id || "");
  let runQty = $state(1);
  let runSupporter = $state(true);
  let runEmail = $state("");
  let runNote = $state("");
  let runMessage = $state("");
  let runFailed = $state(false);
  const productName = (id) => shop.products.find((p) => p.id === id)?.name ?? id;

  function sendInterest(event) {
    event.preventDefault();
    const problem = governance.expressInterest({ product: runProduct, quantity: runQty, supporterRun: runSupporter, email: runEmail, note: runNote });
    runFailed = Boolean(problem);
    runMessage = problem || t("shop.runSaved");
    if (!problem) { runEmail = ""; runNote = ""; runQty = 1; }
  }

  const given = $derived(governance.pledgedTotal);
  const perk = $derived(discountFor(given, shop.patron));
  const code = $derived(codeFor(given, shop.patron, Object.keys(governance.pledges).sort().join(",")));
  const savedCount = $derived(workspace.favourites.items.length);
  const buildFrom = $derived(shop.mix.sizes[0].price + shop.mix.picking_fee);
  const segments = (s) => [
    { key: "cost", label: t("split.cost"), value: s.cost },
    { key: "fees", label: t("split.fees"), value: s.fees },
    { key: "platform", label: t("split.platform"), value: s.platform },
    { key: "pool", label: t("split.pool"), value: s.pool }
  ];
  const pct = (rate) => Math.round(rate * 1000) / 10;
</script>

<svelte:head><title>{t("shop.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("shop.title")}</h1>
  <p class="lede">{t("shop.lede", { pct: pct(shop.platform_rate) })}</p>
  <p class="fine">{t("shop.fine")}</p>
</div>

<section class="ui-section" aria-labelledby="three-h">
  <div class="ui-section-head"><h2 id="three-h">{t("shop.threeH")}</h2></div>
  <ul class="ui-grid ways">
    <li class="ui-box">
      <h3 class="ui-row-title">{t("shop.wayFreeH")}</h3>
      <p class="ui-row-desc">{t("shop.wayFreeText")}</p>
      <p class="way-link"><button type="button" class="btn" onclick={() => needsServer(t("shop.downloadServer"))}>{t("shop.wayFreeLink")}</button></p>
    </li>
    <li class="ui-box">
      <h3 class="ui-row-title">{t("shop.wayReadyH")}</h3>
      <p class="ui-row-desc">{t("shop.wayReadyText")}</p>
      <p class="way-link"><a class="btn" href="#editions">{t("shop.wayReadyLink")}</a></p>
    </li>
    <li class="ui-box">
      <h3 class="ui-row-title">{t("shop.wayBuildH")}</h3>
      <p class="ui-row-desc">{t("shop.wayBuildText")}</p>
      <p class="way-link"><a class="btn primary" href={url("/shop/mix")}>{t("shop.wayBuildLink")}</a></p>
      <p class="small way-saved"><a href={url("/shop/mix#start=saved")}>{savedCount ? t("shop.savedLinkN", { n: savedCount }) : t("shop.savedLink")}</a></p>
    </li>
  </ul>
</section>

<section class="ui-section" aria-labelledby="editions-h" id="editions">
  <div class="ui-section-head"><h2 id="editions-h">{t("shop.editionsH")}</h2></div>
  <ul class="ui-list">
    {#each shop.products as p (p.id)}
      {@const s = p.price ? sale(p, { percent: perk.percent }, shop) : null}
      <li class="ui-row product" id={p.id}>
        {#if p.image_ai}
          <figure class="shotbox">
            <img class="shot" src={fileUrl(p.image)} alt={t("shop.aiAlt", { name: p.name })} loading="lazy" draggable="false" />
            <figcaption>{t("shop.aiLabel")}</figcaption>
          </figure>
        {:else if p.image}
          <figure class="shotbox"><img class="shot" src={fileUrl(p.image)} alt="" loading="lazy" draggable="false" /></figure>
        {/if}
        <div class="ui-row-main">
          <h4 class="ui-row-title">{p.name}</h4>
          <p class="ui-row-desc">{p.text}</p>
          {#if p.id === "card-edition"}<ul class="ui-meta"><li>{t("shop.contents", contents)}</li></ul>{/if}
          {#if p.builder}
            <ul class="ui-meta"><li>{t("shop.buildNote")}</li></ul>
          {:else if s}
            <div class="split-line">
              <SplitBar segments={segments(s)} unit="EUR" />
              <p class="line">{t("shop.productLine", { price: eur(s.price), pool: eur(s.pool) })}</p>
            </div>
          {/if}
        </div>
        <div class="ui-row-action buy">
          {#if p.builder}
            <strong>{t("shop.from", { price: eur(buildFrom) })}</strong>
            <a class="btn primary" href={url("/shop/mix")}>{t("shop.wayBuildLink")}</a>
          {:else}
            <strong>{s ? eur(s.price) : t("shop.free")}</strong>
            {#if s && s.saved > 0}<span class="muted small"><s>{eur(s.list)}</s></span>{/if}
            <button type="button" class="btn" onclick={() => needsServer(p.price ? t("shop.orderServer") : t("shop.downloadServer"))}>{p.price ? t("shop.order") : t("shop.getFiles")}</button>
          {/if}
        </div>
      </li>
    {/each}
  </ul>
  <details class="where">
    <summary>{t("shop.whereH")}</summary>
    <p class="ui-lead">{t("shop.whereText", { fees: pct(shop.fees_rate), pct: pct(shop.platform_rate) })}</p>
    <p class="ui-lead">{t("shop.whereDiscount")}</p>
    <p class="ui-note">{t("shop.whereWorking")}</p>
  </details>
  <p class="ui-note">{t("shop.expansions")}</p>
</section>

<section class="ui-section" aria-labelledby="run-h" id="run">
  <div class="ui-section-head"><h2 id="run-h">{shop.first_run.title}</h2><span class="muted small">{t("shop.runCount", { n: shop.first_run.threshold })}</span></div>
  <p class="ui-lead">{shop.first_run.text}</p>
  <form class="run-form" onsubmit={sendInterest}>
    <label>{t("shop.runProduct")}
      <select value={runProduct} onchange={(e) => (picked = e.currentTarget.value)}>
        {#each runProducts as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
      </select>
    </label>
    <label>{t("shop.runQty")} <input type="number" min="1" max="50" bind:value={runQty} /></label>
    <label>{t("shop.runEmail")} <input type="email" autocomplete="email" bind:value={runEmail} /></label>
    <label class="wide">{t("shop.runNote")} <input type="text" bind:value={runNote} /></label>
    <label class="check wide"><input type="checkbox" bind:checked={runSupporter} /> {t("shop.runSupporter")}</label>
    <p class="wide"><button type="submit" class="btn primary">{t("shop.tellMe")}</button>
      {#if runMessage}<span class="status" role="status" style={runFailed ? "color: var(--side-second)" : ""}>{runMessage}</span>{/if}</p>
  </form>
  <p class="ui-note">{shop.first_run.note}</p>
  {#if governance.interest.length}
    <h3 class="ui-row-title mine-h">{t("shop.runMine")}</h3>
    <ul class="plain-list">
      {#each governance.interest as i (i.id)}
        <li>{t("shop.runLine", { qty: i.quantity, name: productName(i.product) })}{i.supporter_run ? t("shop.runSupporterTag") : ""}
          <button type="button" class="link-btn" onclick={() => governance.removeInterest(i.id)}>{t("shop.runRemove")}</button></li>
      {/each}
    </ul>
  {/if}
  <h3 class="ui-row-title mine-h">{t("shop.waysH")}</h3>
  <ul class="plain-list">
    {#each shop.first_run.ways as w}<li><strong>{w.title}.</strong> {w.text}</li>{/each}
  </ul>
  <p class="small after"><a href={url("/patronage/offer")}>{t("shop.offerLink")}</a></p>
</section>

<section class="ui-section" aria-labelledby="perk-h" id="perk">
  <div class="ui-section-head"><h2 id="perk-h">{t("shop.perkH")}</h2><span class="muted small">{t("shop.perkSub")}</span></div>
  <p class="ui-lead">{t("shop.perkText", { from: shop.patron.from, percent: shop.patron.percent, months: shop.patron.months })}</p>
  <div class="ui-grid perk">
    <StatBlock label={t("shop.given")} value={bread(given)} />
    <StatBlock label={t("shop.perkYours")} value={perk.earned ? t("shop.perkOn", { percent: perk.percent }) : t("shop.perkOff")} note={perk.earned ? t("shop.perkApplies") : t("shop.perkLeft", { n: perk.left.toLocaleString("en", { maximumFractionDigits: 2 }) })} />
    {#if code}<StatBlock label={t("shop.yourCode")} value={code} note={t("shop.perkCodeNote")} />{/if}
  </div>
  <p class="small"><a href={url("/patronage")}>{t("shop.perkLinkCards")}</a> · <a href={url("/dao")}>{t("shop.perkLinkPool")}</a></p>
</section>

<section class="ui-section" aria-labelledby="first-h">
  <div class="ui-section-head"><h2 id="first-h">{shop.first_edition.title}</h2><StatusChip label={t("shop.notOpen")} /></div>
  <p class="ui-lead">{shop.first_edition.text}</p>
  <div class="ui-grid goal">
    <StatBlock label={t("shop.firstGoal")} value={eur(shop.first_edition.working_goal)} note={t("shop.firstGoalNote")} />
  </div>
  <h3 class="ui-row-title mine-h">{t("shop.beforeH")}</h3>
  <ul class="plain-list">
    {#each shop.first_edition.before_opening as step}<li>{step}</li>{/each}
  </ul>
  <div class="two">
    <div>
      <h3 class="ui-row-title">{t("shop.moneyGo")}</h3>
      <ul class="plain-list">
        {#each shop.first_edition.budget as b}<li>{b.name}{b.note ? ` (${b.note})` : ""}</li>{/each}
      </ul>
    </div>
    <div>
      <h3 class="ui-row-title">{t("shop.moreMoney")}</h3>
      <ul class="plain-list">
        {#each shop.first_edition.thresholds as th}<li><strong>{th.name}.</strong> {th.text}</li>{/each}
      </ul>
    </div>
  </div>
  <p class="ui-note after">{t("shop.budgetFine")}</p>
  <ul class="plain-list">
    {#each shop.first_edition.principles as p}<li>{p}</li>{/each}
  </ul>
  <p class="after"><a class="btn" href="#run">{t("shop.tellMe")}</a></p>
</section>

<style>
  .ways { margin-bottom: 0; }
  .way-link { margin: 0.75rem 0 0; }
  .way-saved { margin: 0.5rem 0 0; }
  .product { grid-template-columns: 8rem minmax(0, 1fr) auto; }
  .shotbox { margin: 0; width: 8rem; }
  .shot { display: block; width: 8rem; height: 8rem; object-fit: cover; background: #efece3; border-radius: 4px; }
  .shotbox figcaption { margin-top: 0.25rem; font-size: 0.8rem; line-height: 1.3; color: var(--muted); }
  .split-line { margin-top: 0.75rem; max-width: 30rem; }
  .line { margin: 0.5rem 0 0; font-size: 0.8rem; color: var(--muted); }
  .buy { display: grid; gap: 0.35rem; justify-items: end; white-space: nowrap; }
  .where { margin-top: 1rem; }
  .where summary { cursor: pointer; font-size: 0.9rem; font-weight: 600; }
  .where p { margin: 0.75rem 0 0; }
  .perk, .goal { margin-bottom: 1rem; }
  .perk :global(.ui-stat-value) { word-break: break-word; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem 2rem; margin-top: 1rem; }
  .plain-list { margin: 0.5rem 0 0; padding-left: 1.25rem; display: grid; gap: 0.35rem; max-width: var(--measure); font-size: 0.9rem; }
  .mine-h { margin-top: 1rem; }
  .after { margin-top: 1rem; }
  .run-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0.75rem 1rem; margin: 1rem 0; max-width: 46rem; }
  .run-form label { display: grid; gap: 0.25rem; font-size: 0.8rem; }
  .run-form .wide { grid-column: 1 / -1; }
  .run-form .check { display: flex; gap: 0.5rem; align-items: center; }
  @media (max-width: 52rem) {
    .two { grid-template-columns: 1fr; }
  }
  @media (max-width: 40rem) {
    .product { grid-template-columns: 5rem minmax(0, 1fr); }
    .shotbox, .shot { width: 5rem; }
    .shot { height: 5rem; }
    .shotbox figcaption { display: none; }
    .buy { grid-column: 1 / -1; grid-template-columns: auto auto 1fr; align-items: center; justify-items: start; }
    .buy .btn { justify-self: end; width: auto; }
  }
</style>
