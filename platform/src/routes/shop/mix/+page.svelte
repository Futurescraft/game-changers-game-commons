<script>
  import { onMount } from "svelte";
  import { url } from "#lib/paths.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";
  import { workspace, download } from "#lib/local/workspace.svelte.js";
  import { governance } from "#lib/local/governance.svelte.js";
  import { needsServer } from "#lib/local/notice.svelte.js";
  import { discountFor, setPrice } from "#lib/shop.js";
  import { eur } from "#lib/money.js";
  import { fileUrl } from "#lib/format.js";
  import { sizesOf, check, quote, blankSet, startFromPreset, fillFromSuggested, suggestedIds, clean, encodeSet, decodeSet, setFromHash, plainList, fieldsOf, EXPANSION, SET_HASH, FIELDS_PER_BUZZWORD } from "#lib/mix.js";
  import SplitBar from "#lib/components/SplitBar.svelte";
  import CardFace from "#lib/components/CardFace.svelte";
  import StatusChip from "#lib/components/ui/StatusChip.svelte";

  let { data } = $props();
  const shop = $derived(data.shop);
  const mix = $derived(data.mix);
  const sizes = $derived(sizesOf(shop, mix.minimums));
  const byId = $derived(new Map(mix.cards.map((c) => [c.id, c])));
  const buzzById = $derived(new Map(mix.buzzwords.map((b) => [b.id, b])));
  const fieldById = $derived(new Map(mix.fields.map((f) => [f.id, f])));
  const ctx = $derived({ shop, sizes, byId });
  const catalogue = $derived({ ...mix, sizes });
  const buzzName = (id) => buzzById.get(id)?.name ?? id;
  const fieldName = (id) => fieldById.get(id)?.name ?? id;

  const KEY = "gc:v1:shop-mix";
  let sel = $state(blankSet("workshop"));
  let restored = $state(false);
  let notice = $state("");
  let started = $state(null);
  let origin = $state("");
  let copied = $state("");
  let pendingSaved = $state(false);

  const perk = $derived(discountFor(governance.pledgedTotal, shop.patron));
  const q = $derived(quote(sel, ctx, perk.percent));
  const isExp = $derived(sel.size === EXPANSION);
  const size = $derived(sizes.find((s) => s.id === sel.size) ?? null);
  const used = $derived(new Set(fieldsOf(sel)));
  const chosenBuzz = $derived(new Set(sel.wedges.map((w) => w.buzzword)));
  const savedIds = $derived(workspace.favourites.items.map((f) => f.card_id).filter((id) => byId.has(id)));
  const link = $derived(origin ? `${origin}#${SET_HASH}${encodeSet(sel)}` : "");
  const tierPrice = (s) => setPrice(shop, { size: s.id }).list;
  const fromPrice = $derived(setPrice(shop, { cards: 1 }).list);
  const percentOf = (n) => Math.round(n * 1000) / 10;

  // The selection is kept in this browser, and a link carries it in the part after the #.
  // A link is applied once for each tab, so a reload keeps the edits made since.
  const FROM = `${KEY}:from`;
  onMount(() => {
    governance.load();
    origin = location.origin + location.pathname;
    applyHash(true);
    restored = true;
    const onHash = () => applyHash(false);
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  });

  function applyHash(first) {
    const hash = location.hash;
    const code = /^#set=([A-Za-z0-9_-]+)$/.exec(hash)?.[1];
    const shared = code ? setFromHash(hash) : null;
    let seen = false;
    try {
      seen = first && sessionStorage.getItem(FROM) === code;
      if (shared && !seen) sessionStorage.setItem(FROM, code);
    } catch {
      /* private mode */
    }
    if (shared && !seen) {
      sel = clean(shared, catalogue);
      notice = t("mix.opened");
      started = null;
      return;
    }
    if (/^#start=saved$/.test(hash)) {
      pendingSaved = true;
      return;
    }
    if (!first) return;
    try {
      const mine = decodeSet(localStorage.getItem(KEY) ?? "");
      if (mine) sel = clean(mine, catalogue);
    } catch {
      /* private mode: nothing is kept */
    }
  }

  $effect(() => {
    if (!restored) return;
    const code = encodeSet(sel);
    try {
      localStorage.setItem(KEY, code);
    } catch {
      /* private mode: nothing is kept */
    }
  });

  $effect(() => {
    if (pendingSaved && workspace.favourites.ready) {
      pendingSaved = false;
      startSaved();
    }
  });

  function begin(next, name) {
    started = { name, before: sel };
    sel = next;
    notice = "";
  }

  function undo() {
    if (started) sel = started.before;
    started = null;
  }

  function setSize(id) {
    const toExpansion = id === EXPANSION;
    const cards = toExpansion ? sel.cards : sel.cards.filter((c) => byId.get(c)?.type !== "wildcard");
    sel = { ...sel, size: id, random: !toExpansion, cards };
  }

  function startSaved() {
    const ids = savedIds.filter((id) => !(sel.random && !isExp && byId.get(id).type === "wildcard"));
    begin({ ...sel, cards: [...new Set([...sel.cards, ...ids])] }, t("mix.startSavedH"));
  }

  function startPreset(p) {
    begin({ ...startFromPreset(p, sel.size, sizes, byId), random: !isExp }, p.name);
  }

  function startNothing() {
    begin({ ...blankSet(sel.size), random: !isExp }, t("mix.startNothingH"));
  }

  function toggleBuzz(id) {
    if (chosenBuzz.has(id)) sel = { ...sel, wedges: sel.wedges.filter((w) => w.buzzword !== id) };
    else sel = { ...sel, wedges: [...sel.wedges, { buzzword: id, fields: [] }] };
  }

  function toggleField(buzzword, field) {
    sel = {
      ...sel,
      wedges: sel.wedges.map((w) => (w.buzzword !== buzzword ? w : { ...w, fields: w.fields.includes(field) ? w.fields.filter((f) => f !== field) : [...w.fields, field] }))
    };
  }

  function toggleCard(id) {
    sel = { ...sel, cards: sel.cards.includes(id) ? sel.cards.filter((c) => c !== id) : [...sel.cards, id] };
  }

  function setRandom(on) {
    sel = { ...sel, random: on, cards: on ? sel.cards.filter((c) => byId.get(c)?.type !== "wildcard") : sel.cards };
  }

  const fill = () => (sel = fillFromSuggested(sel, catalogue, sizes));

  function reset() {
    sel = blankSet(sel.size);
    started = null;
    notice = "";
  }

  // The card list: filters, with the cards that go with the chosen playing fields first.
  let fType = $state("all");
  let fTag = $state("");
  let fEdition = $state("");
  let fQuery = $state("");
  let limit = $state(24);
  const suggested = $derived(suggestedIds(sel, catalogue));
  const suggestedSet = $derived(new Set(suggested));
  // The order of the grid does not change when a card is picked, so it does not jump under the pointer.
  const linked = $derived(new Set(suggestedIds({ ...sel, cards: [] }, catalogue)));
  const tags = $derived.by(() => {
    const n = new Map();
    for (const c of mix.cards) for (const tag of c.tags ?? []) n.set(tag, (n.get(tag) ?? 0) + 1);
    return [...n].filter(([, count]) => count >= 4).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag]) => tag);
  });
  const editions = $derived([...new Set(mix.cards.map((c) => c.edition).filter(Boolean))].sort());
  const shown = $derived.by(() => {
    const words = fQuery.trim().toLowerCase();
    const list = mix.cards.filter((c) => {
      if (c.type === "wildcard" && !isExp && sel.random) return false;
      if (fType !== "all" && c.type !== fType) return false;
      if (fTag && !c.tags?.includes(fTag)) return false;
      if (fEdition && c.edition !== fEdition) return false;
      return !words || `${c.title} ${c.text}`.toLowerCase().includes(words);
    });
    const rank = (c) => (linked.has(c.id) ? 0 : 1);
    return list.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([c]) => c);
  });
  $effect(() => {
    fType; fTag; fEdition; fQuery;
    limit = 24;
  });
  const types = $derived(isExp || !sel.random ? ["all", "challenge", "intervention", "wildcard"] : ["all", "challenge", "intervention"]);

  const rowLabel = (key) => t(`mix.row${key[0].toUpperCase()}${key.slice(1)}`);
  const rowValue = (r) => (r.key === "wildcard" && r.random ? t("mix.chosenByUs") : t("mix.ofN", { have: r.have, need: r.need }));
  const rowOk = (r) => (r.key === "wildcard" && r.random) || r.have === r.need || (r.key !== "buzzwords" && r.key !== "fields" && r.have > r.need);
  function problemText(p) {
    if (p.code === "buzzwords") return p.n > 0 ? tn("mix.needBuzz", p.n) : tn("mix.tooBuzz", -p.n);
    if (p.code === "fields") return tn("mix.needFields", p.n, { name: buzzName(p.buzzword) });
    if (p.code === "cards") return tn(`mix.need.${p.type}`, p.n);
    return t("mix.empty");
  }

  const segments = $derived([
    { key: "cost", label: t("split.cost"), value: q.cost },
    { key: "fees", label: t("split.fees"), value: q.fees },
    { key: "platform", label: t("split.platform"), value: q.platform },
    { key: "pool", label: t("split.pool"), value: q.pool }
  ]);

  const sizeName = $derived(isExp ? t("mix.expansionName") : size?.name ?? "");
  const listText = $derived(
    plainList(sel, { byId, buzzwordName: buzzName, fieldName }, {
      title: t("mix.listTitle"), size: sizeName, buzzwords: t("mix.listBuzz"), challenge: t("mix.rowChallenge"), intervention: t("mix.rowIntervention"), wildcard: t("mix.rowWildcard"), randomWildcards: t("mix.listWild")
    }, link)
  );
  const status = $derived(q.problems.length ? { label: tn("mix.missing", q.problems.length), tone: "near" } : q.expansion ? { label: t("mix.expansionName"), tone: "open" } : { label: t("mix.summaryOk"), tone: "done" });

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      copied = t("mix.copied");
    } catch {
      copied = t("mix.copyFailed");
    }
  }

  const order = () => needsServer(t("shop.orderSetServer"));
  const save = () => download(t("mix.fileName"), listText, "text/plain");
</script>

<svelte:head><title>{t("mix.title")} · {t("shop.title")} · Game-Changers Game Commons</title></svelte:head>

{#snippet counter()}
  <ul class="counter">
    {#if q.expansion}
      <li><span>{t("mix.rowBuzzwords")}</span><strong>{sel.wedges.length}</strong></li>
      <li><span>{t("mix.rowFields")}</span><strong>{used.size}</strong></li>
      <li><span>{t("mix.rowChallenge")}</span><strong>{q.have.challenge}</strong></li>
      <li><span>{t("mix.rowIntervention")}</span><strong>{q.have.intervention}</strong></li>
      <li><span>{t("mix.rowWildcard")}</span><strong>{q.have.wildcard}</strong></li>
    {:else}
      {#each q.rows as r (r.key)}
        <li class:ok={rowOk(r)}><span>{rowLabel(r.key)}</span><strong>{rowValue(r)}</strong></li>
      {/each}
    {/if}
  </ul>
{/snippet}

<div class="page-head">
  <p class="small"><a href={url("/shop")}>{t("mix.back")}</a></p>
  <h1>{t("mix.title")}</h1>
  <p class="lede">{t("mix.lede")}</p>
</div>

<div class="mix">
  <div class="steps">
    <section class="ui-section first" aria-labelledby="size-h" id="size">
      <div class="ui-section-head"><h2 id="size-h">{t("mix.step1H")}</h2></div>
      <p class="ui-lead">{t("mix.step1Note")}</p>
      <ul class="opts sizes">
        {#each sizes as s (s.id)}
          <li>
            <button type="button" class="opt" aria-pressed={sel.size === s.id} onclick={() => setSize(s.id)}>
              <span class="opt-name">{s.name} <span class="opt-price">{eur(tierPrice(s))}</span></span>
              <span class="opt-line">{t("mix.sizeBuzz", { n: s.wedges, fields: s.fields })}</span>
              <span class="opt-line">{t("mix.sizeCards", s)}</span>
              <span class="opt-line">{t("mix.sizeTime", { n: s.minutes })}. {s.good_for}.</span>
            </button>
          </li>
        {/each}
        <li>
          <button type="button" class="opt" aria-pressed={isExp} onclick={() => setSize(EXPANSION)}>
            <span class="opt-name">{t("mix.expansionH")}</span>
            <span class="opt-line">{t("mix.expansionText")}</span>
            <span class="opt-line">{t("mix.expansionPrice", { price: eur(fromPrice) })}</span>
          </button>
        </li>
      </ul>
    </section>

    <section class="ui-section" aria-labelledby="start-h" id="start">
      <div class="ui-section-head"><h2 id="start-h">{t("mix.step2H")}</h2></div>
      <p class="ui-lead">{t("mix.step2Note")}</p>
      <ul class="opts starts">
        <li>
          <button type="button" class="opt" onclick={startSaved} disabled={!savedIds.length}>
            <span class="opt-name">{t("mix.startSavedH")}</span>
            <span class="opt-line">{savedIds.length ? t("mix.startSavedText", { n: savedIds.length }) : t("mix.startSavedNone")}</span>
          </button>
        </li>
        {#each mix.presets as p (p.id)}
          <li>
            <button type="button" class="opt" onclick={() => startPreset(p)}>
              <span class="opt-name">{p.name}</span>
              <span class="opt-line">{p.text}</span>
            </button>
          </li>
        {/each}
        <li>
          <button type="button" class="opt" onclick={startNothing}>
            <span class="opt-name">{t("mix.startNothingH")}</span>
            <span class="opt-line">{t("mix.startNothingText")}</span>
          </button>
        </li>
      </ul>
      {#if started}<p class="status" role="status">{t("mix.startedFrom", { name: started.name })} <button type="button" class="link-btn" onclick={undo}>{t("mix.undo")}</button></p>{/if}
      {#if notice}<p class="status" role="status">{notice}</p>{/if}
    </section>

    <section class="ui-section" aria-labelledby="fields-h" id="fields">
      <div class="ui-section-head">
        <h2 id="fields-h">{t("mix.step3H")}</h2>
        <span class="count" class:enough={!isExp && sel.wedges.length === size?.wedges}>{isExp ? t("mix.buzzCountAny", { have: sel.wedges.length }) : t("mix.buzzCount", { have: sel.wedges.length, need: size?.wedges ?? 0 })}</span>
      </div>
      <p class="ui-lead">{t("mix.step3Note")}</p>
      <ul class="chips">
        {#each mix.buzzwords as b (b.id)}
          <li><button type="button" aria-pressed={chosenBuzz.has(b.id)} disabled={!chosenBuzz.has(b.id) && !isExp && sel.wedges.length >= (size?.wedges ?? 0)} onclick={() => toggleBuzz(b.id)}>{b.name}</button></li>
        {/each}
      </ul>
      {#if sel.wedges.length}
        {#each sel.wedges as w (w.buzzword)}
          {@const b = buzzById.get(w.buzzword)}
          <div class="group">
            <h3 class="ui-row-title">{isExp ? t("mix.fieldsForAny", { name: buzzName(w.buzzword) }) : t("mix.fieldsFor", { name: buzzName(w.buzzword), n: FIELDS_PER_BUZZWORD })} {#if !isExp}<span class="muted small">{t("mix.ofN", { have: w.fields.length, need: FIELDS_PER_BUZZWORD })}</span>{/if}</h3>
            <ul class="chips">
              {#each b?.fields ?? [] as f (f)}
                {@const elsewhere = used.has(f) && !w.fields.includes(f)}
                <li><button type="button" aria-pressed={w.fields.includes(f)} disabled={elsewhere || (!isExp && !w.fields.includes(f) && w.fields.length >= FIELDS_PER_BUZZWORD)} title={elsewhere ? t("mix.fieldsTaken") : undefined} onclick={() => toggleField(w.buzzword, f)}>{fieldName(f)}</button></li>
              {/each}
            </ul>
          </div>
        {/each}
      {:else}
        <p class="ui-note">{t("mix.noBuzz")}</p>
      {/if}
    </section>

    <section class="ui-section" aria-labelledby="cards-h" id="cards">
      <div class="ui-section-head"><h2 id="cards-h">{t("mix.step4H")}</h2></div>
      <p class="ui-lead">{t("mix.step4Note")}</p>
      {@render counter()}
      {#if !isExp}
        <label class="check"><input type="checkbox" checked={sel.random} onchange={(e) => setRandom(e.currentTarget.checked)} /> {t("mix.wildRandom")}</label>
        {#if sel.random}<p class="ui-note">{t("mix.wildRandomNote", { n: size?.wildcard ?? 0 })}</p>{/if}
      {/if}
      <div class="segmented" role="group" aria-label={t("mix.fType")}>
        {#each types as ty}
          <button type="button" aria-pressed={fType === ty} onclick={() => (fType = ty)}>{ty === "all" ? t("mix.fAll") : t(`mix.row${ty[0].toUpperCase()}${ty.slice(1)}`)}</button>
        {/each}
      </div>
      <div class="field-row filters">
        <div class="field"><label for="f-tag">{t("mix.fTag")}</label>
          <select id="f-tag" bind:value={fTag}><option value="">{t("mix.fAny")}</option>{#each tags as tag}<option value={tag}>{tag}</option>{/each}</select></div>
        <div class="field"><label for="f-ed">{t("mix.fEdition")}</label>
          <select id="f-ed" bind:value={fEdition}><option value="">{t("mix.fAny")}</option>{#each editions as e}<option value={e}>{e}</option>{/each}</select></div>
        <div class="field"><label for="f-q">{t("mix.fSearch")}</label><input id="f-q" type="search" bind:value={fQuery} /></div>
      </div>
      {#if sel.cards.length}
        <details class="yours">
          <summary>{t("mix.yourCardsH", { n: sel.cards.length })}</summary>
          <ul class="saved-list">
            {#each sel.cards as id (id)}
              <li><span>{byId.get(id)?.title ?? id} <span class="muted small">{t(`type.${byId.get(id)?.type}`)}</span></span><button type="button" class="link-btn small" aria-label={`${t("mix.remove")} ${byId.get(id)?.title ?? id}`} onclick={() => toggleCard(id)}>{t("mix.remove")}</button></li>
            {/each}
          </ul>
        </details>
      {/if}
      <p class="actions-line">
        <span class="muted small">{t("mix.cardsShown", { n: shown.length })}</span>
        {#if !isExp && size && suggested.length}<button type="button" class="btn" onclick={fill}>{t("mix.fill")}</button>{/if}
      </p>
      {#if suggested.length}<h3 class="ui-row-title">{t("mix.suggestedH")}</h3>{/if}
      {#if shown.length}
        <ul class="pick-grid">
          {#each shown.slice(0, limit) as c (c.id)}
            <li>
              <button type="button" aria-pressed={sel.cards.includes(c.id)} onclick={() => toggleCard(c.id)} title={c.title}>
                {#if c.image}<img src={fileUrl(c.image)} alt="" loading="lazy" draggable="false" />{:else}<CardFace type={c.type} text={c.text} />{/if}
                <div class="cap">{c.title}</div>
              </button>
              {#if suggestedSet.has(c.id) && !sel.cards.includes(c.id)}<span class="tag">{t("mix.suggestedTag")}</span>{/if}
            </li>
          {/each}
        </ul>
        {#if shown.length > limit}<p class="more"><button type="button" class="btn" onclick={() => (limit += 36)}>{t("mix.more")}</button></p>{/if}
      {:else}
        <p class="ui-note">{t("mix.noCards")}</p>
      {/if}
    </section>

    <section class="ui-section" aria-labelledby="check-h" id="check">
      <div class="ui-section-head"><h2 id="check-h">{t("mix.step5H")}</h2><StatusChip label={status.label} tone={status.tone} /></div>
      {#if q.expansion}
        {#if q.ok}<p class="ui-lead">{t("mix.expansionHas", { cards: q.cards, buzzwords: sel.wedges.length, fields: used.size })}</p>{:else}<p class="ui-lead">{t("mix.empty")}</p>{/if}
      {:else if q.ok}
        <p class="ui-lead ok">{t("mix.playable")}</p>
      {:else}
        <p class="ui-lead">{t("mix.notPlayable")}</p>
        <ul class="missing">{#each q.problems as p}<li>{problemText(p)}</li>{/each}</ul>
      {/if}
      {#if q.ok && q.short}<p class="ui-lead warn">{t("mix.tooBig")}</p>{/if}
      {#if q.extra > 0}<p class="ui-note">{tn("mix.extra", q.extra, { price: eur(shop.mix.extra_card) })}</p>{/if}
      {#if q.ok}
        <h3 class="ui-row-title">{t("mix.priceH")}</h3>
        <p class="price"><strong>{eur(q.price)}</strong> {#if q.saved > 0}<s class="muted small">{eur(q.list)}</s>{/if}</p>
        {#if size}<p class="ui-note">{t("mix.priceTier", { name: size.name, tier: eur(size.price), fee: eur(shop.mix.picking_fee) })}</p>{/if}
        {#if q.saved > 0}<p class="ui-note">{t("mix.pricePerk", { percent: perk.percent, saved: eur(q.saved) })}</p>{/if}
        {#if q.capped}<p class="ui-note">{t("mix.priceCap")}</p>{/if}
        <div class="split-line"><SplitBar {segments} unit="EUR" /></div>
        <p class="ui-note">{t("shop.productLine", { price: eur(q.price), pool: eur(q.pool) })} <a href={url("/shop#editions")}>{t("shop.whereH")}</a></p>
      {/if}
      <details class="why">
        <summary>{t("mix.whyH")}</summary>
        <p class="ui-lead">{t("mix.whyText")}</p>
        <p class="ui-note">{t("shop.whereWorking")}</p>
      </details>
    </section>

    <section class="ui-section" aria-labelledby="send-h" id="send">
      <div class="ui-section-head"><h2 id="send-h">{t("mix.step6H")}</h2></div>
      <p class="actions">
        <button type="button" class="btn primary" disabled={!q.orderable} onclick={order}>{t("shop.orderSet")}</button>
      </p>
      <p class="ui-lead">{t("mix.sendText")}</p>
      <div class="field">
        <label for="share-link">{t("mix.linkLabel")}</label>
        <input id="share-link" type="text" readonly value={link} onfocus={(e) => e.currentTarget.select()} />
      </div>
      <p class="actions">
        <button type="button" class="btn" onclick={() => copy(link)}>{t("mix.copyLink")}</button>
        <button type="button" class="btn" onclick={() => copy(listText)}>{t("mix.copyList")}</button>
        <button type="button" class="btn" onclick={save}>{t("mix.download")}</button>
        {#if copied}<span class="status" role="status">{copied}</span>{/if}
      </p>
      <p class="ui-note">{t("mix.remembered")} <button type="button" class="link-btn" onclick={reset}>{t("mix.reset")}</button></p>
    </section>
  </div>

  <aside class="summary" aria-labelledby="sum-h">
    <div class="ui-box">
      <h2 id="sum-h" class="sum-title">{t("mix.summaryH")}: {sizeName}</h2>
      <StatusChip label={status.label} tone={status.tone} />
      {@render counter()}
      {#if q.ok}
        <p class="price"><strong>{eur(q.price)}</strong> {#if q.saved > 0}<s class="muted small">{eur(q.list)}</s>{/if}</p>
      {/if}
      <p class="actions">
        <button type="button" class="btn primary" disabled={!q.orderable} onclick={order}>{t("shop.orderSet")}</button>
        <a class="small" href="#check">{t("mix.toCheck")}</a>
      </p>
    </div>
  </aside>
</div>

<div class="bar" aria-label={t("mix.summaryH")}>
  <div class="bar-text">
    <strong>{sizeName}</strong>
    <span class="small muted">{status.label}{q.ok ? ` · ${eur(q.price)}` : ""}</span>
  </div>
  <a class="btn" href="#check">{t("mix.toCheck")}</a>
</div>

<style>
  .mix { display: grid; grid-template-columns: minmax(0, 1fr) 19rem; gap: 2.5rem; align-items: start; }
  .steps > .first { margin-top: 0; }
  .summary { position: sticky; top: 0.75rem; }
  .sum-title { font-size: 1rem; font-family: var(--sans); font-weight: 600; margin-bottom: 0.5rem; }
  .bar { display: none; }
  .opts { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(13.5rem, 1fr)); gap: 0.75rem; }
  .opt { display: grid; gap: 0.25rem; align-content: start; width: 100%; height: 100%; text-align: left; font: inherit; color: inherit; background: #fffdf8; border: 1px solid var(--rule); border-radius: 4px; padding: 0.75rem 1rem; cursor: pointer; }
  .opt:hover:not(:disabled) { border-color: var(--ink); }
  .opt:disabled { opacity: 0.55; cursor: default; }
  .opt[aria-pressed="true"] { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
  .opt-name { font-weight: 600; display: flex; justify-content: space-between; gap: 0.5rem; }
  .opt-price { font-weight: 400; color: var(--muted); }
  .opt-line { font-size: 0.8rem; color: var(--muted); }
  .chips { list-style: none; padding: 0; margin: 0 0 1rem; display: flex; flex-wrap: wrap; gap: 0.4rem 0.5rem; }
  .chips button { font: inherit; font-size: 0.9rem; color: var(--ink); background: none; border: 1px solid var(--rule); border-radius: 999px; padding: 0.2rem 0.8rem; cursor: pointer; }
  .chips button:hover:not(:disabled) { border-color: var(--ink); }
  .chips button[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: #fff; }
  .chips button:disabled { opacity: 0.4; cursor: default; }
  .group { margin-top: 1rem; }
  .group h3 { margin-bottom: 0.4rem; }
  .counter { list-style: none; padding: 0; margin: 0.5rem 0 1rem; display: grid; gap: 0.15rem; font-size: 0.9rem; }
  .counter li { display: flex; justify-content: space-between; gap: 1rem; border-bottom: 1px solid var(--rule); padding: 0.2rem 0; color: var(--muted); }
  .counter li strong { color: var(--ink); font-weight: 600; }
  .counter li.ok strong { color: var(--accent); }
  .count { font-size: 0.8rem; color: var(--side-second); }
  .count.enough { color: var(--accent); }
  .check { display: flex; align-items: center; gap: 0.5rem; color: var(--ink); font-size: 0.9rem; margin: 0 0 0.5rem; }
  .filters { margin-top: 0.5rem; }
  .actions-line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 1rem; margin: 0 0 0.75rem; }
  .pick-grid li { position: relative; flex-direction: column; }
  .tag { position: absolute; top: auto; bottom: 2.7rem; left: 0.35rem; font-size: 0.7rem; line-height: 1.4; background: var(--accent); color: #fff; padding: 0 0.4rem; border-radius: 999px; pointer-events: none; }
  .more { margin: 1rem 0 0; }
  .missing { margin: 0 0 1rem; padding-left: 1.25rem; font-size: 0.9rem; display: grid; gap: 0.2rem; }
  .ok { color: var(--accent); }
  .warn { color: var(--side-second); }
  .price { margin: 0.25rem 0 0.5rem; font-family: var(--serif); font-size: var(--step-1); }
  .price s { font-family: var(--sans); }
  .split-line { max-width: 30rem; margin: 0.5rem 0; }
  .why { margin-top: 1rem; }
  .why summary { cursor: pointer; font-size: 0.9rem; font-weight: 600; }
  .why p { margin-top: 0.75rem; }
  .summary .actions { margin-top: 0.75rem; }
  @media (max-width: 62rem) {
    .mix { grid-template-columns: minmax(0, 1fr); padding-bottom: 4.5rem; }
    .summary { display: none; }
    .bar { display: flex; position: fixed; left: 0; right: 0; bottom: 0; z-index: 15; align-items: center; justify-content: space-between; gap: 1rem; background: var(--paper); border-top: 1px solid var(--rule); padding: 0.6rem 1rem; box-shadow: 0 -4px 16px rgb(0 0 0 / 0.08); }
    .bar-text { display: grid; min-width: 0; }
  }
</style>
