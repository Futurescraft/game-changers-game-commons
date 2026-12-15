<script>
  import { url } from "#lib/paths.js";
  import { governance } from "#lib/local/governance.svelte.js";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { itemImage, focusStyle } from "#lib/local/artwork.svelte.js";
  import { supporterImage, releasedImage } from "#lib/local/supporter.js";
  import { standing, giftParts, splitBranch, doorOf } from "#lib/economy.js";
  import { amount as num, bread, money as moneyOf } from "#lib/money.js";
  import Avatar from "#lib/components/Avatar.svelte";
  import SplitBar from "#lib/components/SplitBar.svelte";
  import ProgressBar from "#lib/components/ui/ProgressBar.svelte";
  import { i18n, t, tn } from "#lib/i18n/index.svelte.js";
  import { longDate, clock } from "#lib/i18n/dates.js";

  let { item, economy, event = null, patron = null } = $props();
  const eventWhen = (e) => `${longDate(e.date, i18n.lang, { day: "numeric", month: "long", year: "numeric" })}, ${clock(e.time, i18n.lang)}`;
  const { currency, eur_per_bread: rate, amounts } = $derived(economy);

  let amount = $state(10);
  let method = $state("bread");
  let thanks = $state("");

  const door = $derived(doorOf(item));
  const pledged = $derived(governance.pledges[item.id] ?? 0);
  const s = $derived(standing(item, pledged, economy));
  const give = $derived(Math.min(Math.max(Number(amount) || 0, 0), s.room));
  const pay = $derived(giftParts(item, give, s.given, economy));
  const r2 = (n) => Math.round(n * 100) / 100;
  const pct = (n) => Math.round(n * 1000) / 10;
  const unit = $derived(method === "bread" ? currency : "EUR");
  const short = (n) => (unit === "EUR" ? moneyOf(n, "EUR") : num(n));
  const supporters = $derived(item.supporters + (pledged > 0 ? 1 : 0));
  const platformPct = $derived(pct(economy.platform_rate));
  const goalSplit = $derived(door === "branch" ? splitBranch(s.goal, s.branchShare, s.claim, economy.platform_rate) : null);
  const segments = $derived(
    door === "adopt"
      ? [
          { key: "artist", label: t("split.claim"), value: pay.total.artist },
          { key: "platform", label: t("split.platform"), value: pay.total.platform, keep: true },
          { key: "pool", label: t("split.pool"), value: pay.total.pool, keep: true }
        ]
      : null
  );
  const patronNow = $derived(patron ? governance.isPatron(patron) : false);

  const did = $derived(
    door === "commission"
      ? t("pd.didCommission", { amount: moneyOf(give, unit), artist: short(pay.total.artist) })
      : door === "branch"
      ? t("pd.didBranch", { amount: moneyOf(give, unit), fund: short(pay.total.branch) })
      : s.claim > 0
      ? t("pd.didAdoptClaim", { amount: moneyOf(give, unit), pool: short(pay.total.pool), platform: short(pay.total.platform), claim: short(pay.total.artist), who: item.artist.handle })
      : t("pd.didAdopt", { amount: moneyOf(give, unit), pool: short(pay.total.pool), platform: short(pay.total.platform) })
  );

  // What a supporter receives: the card with the badge in the corner, drawn in the browser.
  let copyPreview = $state("");
  $effect(() => {
    if (item.local) return;
    let current = true;
    supporterImage({ src: itemImage(item), type: item.type, text: item.text ?? item.title, focus: item.focus }).then((d) => { if (current) copyPreview = d; }).catch(() => {});
    return () => { current = false; };
  });

  // The bar at the bottom of a phone screen gives way to the payment box once that is on screen.
  let giveBox = $state(null);
  let giveShown = $state(false);
  $effect(() => {
    if (!giveBox || typeof IntersectionObserver === "undefined") return;
    const watcher = new IntersectionObserver(([entry]) => (giveShown = entry.isIntersecting));
    watcher.observe(giveBox);
    return () => watcher.disconnect();
  });

  // Reaching the goal releases the card: it joins the official community gallery and can go into decks.
  async function release() {
    const at = new Date().toISOString();
    const mine = item.local ? workspace.cards.get(item.id) : workspace.cards.get(`released-${item.id}`);
    if (mine?.released) return;
    if (item.local) {
      if (mine) await workspace.cards.save({ ...mine, released: { at, patronage: item.id, artist: item.artist.handle } });
      return;
    }
    const image = await releasedImage({ src: itemImage(item), type: item.type, text: item.text, focus: item.focus });
    const exampleNote = item.showcase ? t("pd.showcaseNote", { title: item.showcase.title, creator: item.showcase.creator, licence: item.showcase.licence }) : null;
    await workspace.cards.save({
      id: `released-${item.id}`, type: item.type, title: item.title, text: item.text, tags: ["released", "open patronage"], author: item.artist.handle, source: null,
      in_game_effect: item.effect?.text ?? null, wildcard_kind: item.type === "wildcard" ? "regular" : undefined, variation_of: item.for_card ?? null, artwork: null, image,
      visibility: "commons", submission: { status: "accepted", at }, patronage: null, status: "private",
      released: { at, patronage: item.id, artist: item.artist.handle, supporters: item.supporters + 1, profile: { place: item.artist.place || null, bio: item.artist.bio || null, commissioned_by: item.commissioned_by ?? null, note: [exampleNote, item.note].filter(Boolean).join(" ") || null } },
      origin: { edition: "patronage", call: "Open patronage", by: item.prompt?.by ?? item.artist.handle }
    });
  }

  async function support() {
    if (give <= 0) return;
    const wasFunded = s.funded;
    const vars = { amount: num(give), unit, artist: item.artist.handle };
    governance.pledge(item.id, give);
    thanks = door === "adopt" ? t("pd.thanksAdopt", vars) : door === "branch" ? t("pd.thanksBranch", vars) : wasFunded ? t("pd.thanksBeyond", vars) : t("pd.thanksHeld", vars);
    if (door !== "adopt" && !wasFunded && standing(item, pledged + give, economy).funded) {
      await release();
      thanks = t("pd.thanksReleased", { title: item.title });
    }
    if (await supporterCopy()) thanks += t("pd.thanksCopy");
  }

  // Any amount earns a special copy of the card, with a mark, for the supporter's own gallery, decks and games with friends.
  async function supporterCopy() {
    const id = `supporter-${item.id}`;
    if (item.local || workspace.cards.get(id)) return false;
    const at = new Date().toISOString();
    try {
      const image = await supporterImage({ src: itemImage(item), type: item.type, text: item.text ?? item.title, focus: item.focus });
      await workspace.cards.save({
        id, type: item.type, title: item.title, text: item.text ?? item.title, tags: ["supporter", "open patronage"], author: item.prompt?.by ?? item.artist.handle, source: null,
        in_game_effect: null, wildcard_kind: item.type === "wildcard" ? "regular" : undefined, variation_of: null, artwork: null, image,
        visibility: "me", submission: null, patronage: null, status: "private",
        supporter: { patronage: item.id, at, artist: item.artist.handle },
        origin: { edition: "patronage", call: "Supporter's copy", by: item.prompt?.by ?? item.artist.handle }
      });
      return true;
    } catch {
      return false;
    }
  }
</script>

<svelte:head><title>{item.title} · {t("pat.title")} · Game-Changers Game Commons</title></svelte:head>

<p class="small"><a href={url("/patronage")}>{t("pd.back")}</a></p>

<div class="detail">
  <figure class="artwork">
    <img class="card-art art-only" src={itemImage(item)} style={focusStyle(item)} alt={t("pd.artAlt", { title: item.title })} draggable="false" />
    <figcaption class="fine">{#if item.showcase}{@const k = item.showcase.kind ?? "photo"}{t(`pd.showcaseBefore.${k}`, { title: item.showcase.title, by: item.showcase.year ? `${item.showcase.creator}, ${item.showcase.year}` : item.showcase.creator, licence: item.showcase.licence })}<a href={item.showcase.source_url} rel="noopener noreferrer">{t("pd.showcaseSource")}</a>{t(`pd.showcaseEnd.${k}`)}{:else}{t("pd.artOnly")}{item.placeholder_art ? t("pd.placeholder") : ""}{t("pd.artCaption")}{/if}</figcaption>
  </figure>

  <div>
    <p class="eyebrow">{item.local ? t("pd.eyebrowLocal") : item.for_card && door === "commission" ? t("pd.eyebrowRendition") : t(`pd.door.${door}`)}</p>
    <h1>{item.title}</h1>
    {#if !item.local}<p class="ui-note example-note">{t("pat.examples")}</p>{/if}

    {#if item.edition}
      <p class="edition-tag"><span class="chip">{event?.title ?? item.edition}</span> {#if event}{#if event.upcoming}<a href={url("/program#abundance")}>{eventWhen(event)}, {event.venue}</a>{:else}<a href={url(`/editions/${event.edition}`)}>{eventWhen(event)}, {event.venue}</a>{/if} · <a href={event.link.url} rel="noopener noreferrer">{event.link.label}</a>{/if}</p>
    {/if}
    {#if item.text}
      <section class="prompt" aria-label={t("pd.promptAria")}>
        <p class={`eyebrow type-${item.type}`}>{t("pd.prompt", { type: t(`type.${item.type}`) })}</p>
        <p class="prompt-text">{item.text}</p>
        {#if item.effect}
          <p class="small"><strong>{t("pd.effectH", { name: item.effect.name })}</strong> {item.effect.text} <span class="muted">{item.effect.why}</span></p>
          <p class="small muted">{t("pd.effectBy", { by: item.prompt?.by ?? t("pd.unknown") })}</p>
        {/if}
        <p class="small muted">{t("pd.promptBy")} {item.prompt?.by ?? t("pd.unknown")}{item.prompt?.label ? ` · ${item.prompt.label}` : ""}</p>
        {#if item.prompt?.note}<p class="small muted">{item.prompt.note}</p>{/if}
        {#if item.prompt?.quote}<blockquote class="small">{item.prompt.quote} <span class="muted">{item.prompt.location}</span></blockquote>{/if}
        {#if item.commissioned_by}<p class="small muted">{t("pd.commissioned", { name: item.commissioned_by })}</p>{/if}
        {#if item.edition}<p class="small muted">{t("pd.forEditionNote", { edition: item.edition })}</p>{/if}
        {#if item.for_card}<p class="small">{t("pd.renditionBefore")}<a href={url(`/cards/${item.for_card}`)}>{item.for_card_title}</a>{t("pd.renditionAfter", { note: item.note ?? "" })}</p>{/if}
      </section>
    {/if}

    <div class="artist">
      <Avatar name={item.artist.handle.replace(/^@/, "").replace(/[._]/g, " ")} size={3} />
      <div>
        <strong>{item.artist.handle}</strong>
        <p class="muted small">{item.artist.place}</p>
      </div>
    </div>
    {#if item.artist.bio}<p class="prose">{item.artist.bio}</p>{/if}

    <dl class="facts">
      {#if door === "commission"}
        <dt>{t("pd.rate")}</dt><dd><strong>{bread(item.ask)}</strong> <span class="muted">{t("pd.about", { n: num(item.ask * rate) })}</span></dd>
        <dt>{t("pd.paysFor")}</dt><dd>{item.ask_note || t("pd.defaultNote")}</dd>
        <dt>{t("pd.goalName")}</dt><dd>{t("pd.goalCommission", { goal: bread(s.goal), artist: bread(item.ask), commons: bread(r2(s.goal - item.ask)) })}</dd>
      {:else if door === "branch"}
        <dt>{t("pd.fundAsk")}</dt><dd><strong>{bread(item.ask)}</strong> <span class="muted">{t("pd.about", { n: num(item.ask * rate) })}</span></dd>
        <dt>{t("pd.fundsLabel")}</dt><dd>{item.ask_note || t("pd.defaultNote")}</dd>
        <dt>{t("pd.goalName")}</dt><dd>{t("pd.goalBranch", { goal: bread(s.goal), fund: bread(goalSplit.branch), platform: bread(goalSplit.platform), pool: bread(goalSplit.pool) })}</dd>
        {#if s.claim > 0}
          <dt>{t("pd.claimAgreed")}</dt><dd>{t("pd.claimAgreedText", { share: pct(s.claim) })}</dd>
        {:else}
          <dt>{t("pd.claimLabel")}</dt><dd>{t("pd.claimText", { artist: item.artist.handle })}</dd>
        {/if}
      {:else}
        <dt>{t("pd.goalName")}</dt><dd>{t("pd.goalAdopt", { platform: platformPct })}</dd>
        {#if s.claim > 0}<dt>{t("pd.claimAgreed")}</dt><dd>{t("pd.claimAgreedText", { share: pct(s.claim) })} {item.claim_note ?? ""}</dd>{/if}
      {/if}
      <dt>{t("pd.supporters")}</dt><dd>{supporters}</dd>
      {#if door !== "adopt" && !s.funded && item.days_left}<dt>{t("pd.timeLeft")}</dt><dd>{t("pd.days", { n: item.days_left })}</dd>{/if}
    </dl>

    {#if door === "adopt"}
      <p class="given">{t("pat.givenAdopt", { given: bread(s.given) })}</p>
    {:else}
      <div class="progress">
        <ProgressBar value={s.given} max={s.goal} text={t("pat.givenOf", { given: num(s.given), goal: bread(s.goal) })} />
        <p class="small muted">{t(door === "branch" ? "pd.reachedFund" : "pd.reachedArtist", { reached: num(s.recipientReached), need: bread(s.recipientNeed) })}{s.beyond > 0 ? ` ${t("pd.beyondNow", { beyond: bread(s.beyond) })}` : ""}</p>
        {#if s.funded}<p class="small goal-reached"><strong>{t("pd.goalReached")}</strong></p>{/if}
        <p class="small muted">{door === "branch" ? t("pd.ruleBranch") : t("pd.ruleBeyond", { cap: bread(r2(item.ask * economy.beyond.max_over_goal)), pct: pct(economy.beyond.max_over_goal), platform: platformPct })}</p>
      </div>
    {/if}
    {#if s.funded}
      <p class="released">{t("pd.releasedBefore")}<a href={url("/cards")}>{t("pd.seeGallery")}</a> · <a href={url("/make/deck")}>{t("pd.makeDeck")}</a></p>
    {/if}

    <section class="perks-block" aria-labelledby="perks-h">
      <h3 id="perks-h">{t("pd.perksH")}</h3>
      <div class="perk-row">
        {#if copyPreview}
          <figure class="copy">
            <img src={copyPreview} alt={t("pd.copyAlt", { title: item.title })} draggable="false" />
            <figcaption class="fine">{t("pd.copyCaption")}</figcaption>
          </figure>
        {/if}
        <ul class="perks small">
          <li>{t("pd.perkName")}</li>
          <li>{t("pd.perkDid")}</li>
          <li>{t("pd.perkCopyBefore")}<a href={url("/me")}>{t("pd.perkCopyLink")}</a>{t("pd.perkCopyAfter")}</li>
          {#if patron}
            <li>{t("pd.perkPatron", { percent: patron.percent, from: patron.from, months: patron.months })} <strong>{patronNow ? t("pd.patronYes") : t("pd.patronNo")}</strong> <a href={url("/shop")}>{t("pd.patronLink")}</a></li>
          {/if}
        </ul>
      </div>
    </section>

    {#if s.room > 0}
      <div class="support" id="give" bind:this={giveBox}>
        <h3>{s.funded ? t("pd.keep") : t(`pd.give${door === "commission" ? "Commission" : door === "branch" ? "Branch" : "Adopt"}`)}</h3>
        {#if door === "branch"}
          <p class="hint branch-how">{t("pd.branchHow", { fund: pct(s.branchShare), platform: platformPct })}<a href={url(`/branches#fund-${item.branch_fund}`)}>{t("pd.branchHintLink")}</a>.</p>
        {/if}
        <div class="segmented" role="group" aria-label={t("pd.howToPay")}>
          <button type="button" aria-pressed={method === "bread"} onclick={() => (method = "bread")}>{t("pd.payWith", { currency })}</button>
          <button type="button" aria-pressed={method === "fiat"} onclick={() => (method = "fiat")}>{t("pd.card")}</button>
        </div>
        <div class="amounts" role="group" aria-label={t("pd.amount")}>
          {#each amounts as a}
            <button type="button" class="btn" aria-pressed={Number(amount) === a} disabled={a > s.room} onclick={() => (amount = a)}>{a}</button>
          {/each}
          <label class="custom">{t("pd.other")} <input type="number" min="1" max={Number.isFinite(s.room) ? s.room : undefined} step="1" bind:value={amount} aria-label={t("pd.otherAria")} /></label>
        </div>
        <SplitBar parts={pay.total} {segments} {unit} />
        <p class="did" aria-live="polite">{did}</p>
        {#if Number.isFinite(s.room) && Number(amount) > s.room}<p class="hint">{t("pd.maxRoom", { room: num(s.room), currency })}</p>{/if}
        {#if door === "commission" && !s.funded && pay.beyond > 0}
          <p class="hint">{t("pd.crosses", { toGoal: num(pay.toGoal), unit, beyond: num(pay.beyond) })}</p>
        {/if}
        <div class="actions">
          <button class="btn primary" type="button" onclick={support} disabled={give <= 0} aria-label={t("pd.tryAria", { amount: num(give), unit })}>{t("pd.tryBtn")}</button>
        </div>
        {#if method === "fiat"}<p class="hint">{t("pd.fiatHint", { currency, rate })}</p>{/if}
        {#if thanks}<p class="status" role="status">{thanks}</p>{/if}
        {#if door === "adopt"}<p class="hint">{t("pd.notHeld")}</p>{:else if !s.funded}<p class="hint">{t("pd.heldGoal", { days: economy.window_days })}</p>{/if}
      </div>
    {:else}
      <p class="hint">{t("pd.fullCard")}</p>
      {#if thanks}<p class="status" role="status">{thanks}</p>{/if}
    {/if}

    {#if pledged > 0}<p class="small">{t("pd.yourGifts", { amount: num(pledged), unit: currency })}</p>{/if}
    <p class="fine">{t("pd.local")}</p>
  </div>
</div>

{#if s.room > 0 && !giveShown}
  <div class="sticky-bar">
    <span class="sticky-text">{door === "adopt" ? t("pat.givenAdopt", { given: bread(s.given) }) : t("pat.givenOf", { given: num(s.given), goal: bread(s.goal) })}</span>
    <a class="btn primary" href="#give">{t("pd.stickyGive")}</a>
  </div>
{/if}

<style>
  .edition-tag { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem 0.75rem; margin: 0 0 1rem; font-size: var(--step--1); }
  .chip { border: 1px solid var(--ink); padding: 0 0.5rem; border-radius: 999px; }
  .example-note { margin: 0.5rem 0 1rem; padding-left: 0.75rem; border-left: 3px solid var(--rule); }
  .artist { display: flex; align-items: center; gap: 0.9rem; margin: 1rem 0 0.5rem; }
  .artist p { margin: 0; }
  .progress { max-width: 30rem; }
  .progress p { margin: 0.25rem 0 0; }
  .given { margin: 0 0 1rem; }
  .perks-block { margin-top: 2.5rem; max-width: 34rem; }
  .perks-block h3 { margin-bottom: 1rem; }
  .support { margin-top: 2.5rem; border-top: 1px solid var(--rule); padding-top: 1rem; max-width: 30rem; scroll-margin-top: 1rem; }
  .support h3 { margin-bottom: 1rem; }
  .perks { margin: 0; padding-left: 1.1rem; display: grid; gap: 0.5rem; }
  .perk-row { display: flex; gap: 1.25rem; align-items: flex-start; }
  .copy { margin: 0; flex: 0 0 9rem; }
  .copy img { display: block; width: 100%; height: auto; border: 1px solid var(--rule); user-select: none; -webkit-user-drag: none; }
  .copy figcaption { margin-top: 0.35rem; }
  @media (max-width: 30rem) { .perk-row { flex-direction: column; } .copy { flex-basis: auto; width: 9rem; } }
  .amounts { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin-bottom: 1rem; }
  .amounts .btn[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
  .custom { display: flex; align-items: center; gap: 0.5rem; font-size: var(--step--1); color: var(--muted); }
  .custom input { width: 5rem; }
  .did { margin: 0.75rem 0 0; font-size: 0.9rem; }
  .actions { margin-top: 1rem; }
  .released { border-left: 3px solid var(--accent); padding-left: 0.9rem; max-width: 30rem; }
  .art-only { aspect-ratio: 5 / 7; object-fit: cover; width: 100%; user-select: none; -webkit-user-drag: none; }
  .artwork { margin: 0; }
  .artwork figcaption { max-width: 22rem; margin-top: 0.5rem; }
  .prompt { border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); max-width: var(--measure); margin: 1rem 0; padding: 1rem 0; }
  .prompt p { margin: 0 0 0.4rem; }
  .prompt-text { font-family: var(--serif); font-size: 1.125rem; line-height: 1.5; }
  .prompt blockquote { border-left: 2px solid var(--rule); margin: 0.5rem 0; padding-left: 0.8rem; font-style: italic; }
  .sticky-bar { display: none; }
  @media (max-width: 40rem) {
    .sticky-bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.7rem 1rem; background: var(--paper); border-top: 1px solid var(--rule); box-shadow: 0 -4px 16px rgb(0 0 0 / 0.08); }
    .sticky-text { font-size: 0.9rem; }
    :global(main.wrap) { padding-bottom: 4.5rem; }
  }
</style>
