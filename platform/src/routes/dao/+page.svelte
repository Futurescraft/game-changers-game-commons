<script>
  import { url } from "#lib/paths.js";
  import { onMount } from "svelte";
  import { governance } from "#lib/local/governance.svelte.js";
  import NominateForm from "#lib/components/NominateForm.svelte";
  import SplitBar from "#lib/components/SplitBar.svelte";
  import StatBlock from "#lib/components/ui/StatBlock.svelte";
  import ListRow from "#lib/components/ui/ListRow.svelte";
  import ProgressBar from "#lib/components/ui/ProgressBar.svelte";
  import { splitAdopt } from "#lib/economy.js";
  import { needsServer } from "#lib/local/notice.svelte.js";
  import { eur, bread, amount as num, money as moneyOf } from "#lib/money.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  onMount(() => governance.load());

  const pct = (n) => Math.round(n * 1000) / 10;
  const total = $derived(data.budgets.voice);
  const left = $derived(total - governance.voiceUsed);
  const platformPct = $derived(pct(data.economy.platform_rate));
  const poolShare = $derived(1 - data.economy.commission.artist_share - data.economy.platform_rate);
  const slice = $derived(Math.round((data.treasury.free * data.treasury.slice_percent) / 100));
  const current = $derived(data.steps.find((s) => s.id === data.cycle.current));
  const currentIndex = $derived(data.steps.findIndex((s) => s.id === data.cycle.current));
  const sessionFees = $derived(data.fees.facilitator + 3 * data.fees.commentator + data.fees.researcher + data.fees.artist);
  const link = (to) => (to.startsWith("/") ? url(to) : `#${to}`);
  const candidateTone = { nominated: "neutral", asked: "neutral", yes: "open", ballot: "open", chosen: "done" };

  const back = (id) => governance.back(id, total);

  let monthly = $state(false);
  let method = $state("bread");
  let giveAmount = $state(25);
  let thanks = $state("");
  const unit = $derived(method === "bread" ? data.economy.currency : "EUR");
  const short = (n) => (unit === "EUR" ? moneyOf(n, "EUR") : num(n));
  const gift = $derived(Math.max(0, Number(giveAmount) || 0));
  const giftParts = $derived(splitAdopt(gift, 0, data.economy));
  const given = $derived(governance.givenInLast(data.patron.months));
  const patronNow = $derived(governance.isPatron(data.patron));

  function giveToPool() {
    if (gift <= 0) return;
    governance.pledge("pool", gift, monthly);
    thanks = t(monthly ? "dao.thanksMonthly" : "dao.thanksOnce", { amount: num(gift), unit });
    needsServer(t("dao.giveServer"));
  }

  let ask = $state({ title: "", who: "", needs: "", amount: "", returns: "" });
  let askError = $state("");
  let askSaved = $state(false);
  function sendAsk(event) {
    event.preventDefault();
    askSaved = false;
    askError = governance.askPool($state.snapshot(ask)) ? "" : t("dao.askNeed");
    if (!askError) {
      askSaved = true;
      ask = { title: "", who: "", needs: "", amount: "", returns: "" };
    }
  }
</script>

<svelte:head><title>{t("dao.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("dao.title")}</h1>
  <p class="lede">{t("dao.lede")}</p>
  <p class="fine">{t("dao.fine")}</p>
</div>

<div class="ui-subnav">
  <nav aria-label={t("dao.sections")}>
    <a href="#next-session">{t("dao.navNext")}</a>
    <a href="#who-plays">{t("dao.navWho")}</a>
    <a href="#the-pool">{t("dao.navPool")}</a>
    <a href="#keeping-it-running">{t("dao.navKeep")}</a>
  </nav>
  <div class="voice" role="status">
    <span class="voice-text"><strong>{t("dao.voiceLeft", { left, total })}</strong>{#if governance.voiceUsed > 0} <button type="button" class="link-btn small" onclick={() => governance.reset()}>{t("dao.voiceReset")}</button>{/if}</span>
    <span class="voice-bar"><ProgressBar value={left} max={total} label={t("dao.voiceLeft", { left, total })} /></span>
  </div>
</div>

{#snippet backControls(id, title)}
  {@const mine = governance.voice[id] ?? 0}
  <div class="back">
    <button type="button" class="btn" onclick={() => back(id)} disabled={governance.nextCost(id) > left} aria-label={`${tn("dao.backBtn", governance.nextCost(id))}: ${title}`}>{tn("dao.backBtn", governance.nextCost(id))}</button>
    {#if mine > 0}<button type="button" class="link-btn small" onclick={() => governance.unback(id)} aria-label={`${t("dao.takeBack")}: ${title}`}>{t("dao.takeBack")}</button>{/if}
  </div>
{/snippet}

<section class="ui-section" id="next-session" aria-labelledby="next-h">
  <div class="ui-section-head"><h2 id="next-h">{t("dao.nextH")}</h2></div>
  <p class="ui-lead">{t("dao.cycleLead")}</p>
  <ol class="timeline">
    {#each data.steps as step, i (step.id)}
      <li class:now={step.id === data.cycle.current} class:done={i < currentIndex} aria-current={step.id === data.cycle.current ? "step" : undefined}>
        <span class="dot">{i + 1}</span>
        <span class="step-label">{step.label}</span>
        {#if step.id === data.cycle.current}<span class="now-tag">{t("dao.now")}</span>{/if}
      </li>
    {/each}
  </ol>
  {#if current}<p class="ui-lead step-text">{current.text}</p>{/if}
  <details class="all-steps">
    <summary>{t("dao.stepsAll")}</summary>
    <ol class="plain">
      {#each data.steps as step (step.id)}<li><strong>{step.label}.</strong> {step.text}</li>{/each}
    </ol>
  </details>

  <div class="ui-box open-now">
    <h3>{t("dao.openNowH")}</h3>
    <ul class="ui-list">
      {#each data.cycle.open_now as o (o.id)}
        <ListRow title={o.label} meta={[o.closes]} id={`open-${o.id}`}>
          {#snippet action()}<a class="btn" href={link(o.to)}>{o.to.startsWith("/") ? t("dao.openGo") : t("dao.openShow")}</a>{/snippet}
        </ListRow>
      {/each}
    </ul>
    <p class="ui-note">{t("dao.openNowNote")}</p>
  </div>

  <h3 class="sub">{t("dao.theme")}</h3>
  <p class="ui-lead">{t("dao.themeNote2")}</p>
  {#each data.playedThemes as p (p.id)}<p class="ui-note">{t("dao.played", { title: p.title, date: p.played })}</p>{/each}
  <ul class="ui-list">
    {#each data.themes as th (th.id)}
      {@const mine = governance.voice[th.id] ?? 0}
      <ListRow title={th.title} description={th.description} meta={[th.topic, tn("dao.votes", th.votes + mine)]}>
        {#snippet action()}{@render backControls(th.id, th.title)}{/snippet}
      </ListRow>
    {/each}
  </ul>
  <p class="ui-note">{t("dao.voiceNote")}</p>
</section>

<section class="ui-section" id="who-plays" aria-labelledby="who-h">
  <div class="ui-section-head"><h2 id="who-h">{t("dao.whoH")}</h2></div>
  <p class="ui-lead">{t("dao.whoLead")}</p>
  <p class="ui-note">{data.candidatesNote}</p>
  <ul class="ui-list">
    {#each data.candidates as c (c.id)}
      <ListRow title={c.name} meta={c.tags.slice(0, 3)} chip={{ label: t(`dao.cand.${c.status}`), tone: candidateTone[c.status] }} />
    {/each}
  </ul>
  <p class="ui-note">{t("dao.realPool")}<a href={url("/program#have-say")}>{t("dao.programLink")}</a>.</p>

  <h3 class="sub">{t("dao.nominateH")}</h3>
  <p class="ui-lead">{t("dao.nominateText")}</p>
  <NominateForm players={data.players.map((p) => p.name)} email={data.moderationEmail} />

  {#if governance.nominations.length}
    <h3 class="sub">{t("dao.yourNominations")}</h3>
    <ul class="ui-list">
      {#each governance.nominations as n (n.id)}
        <ListRow title={n.name} description={n.note} meta={[n.status ?? t("dao.status"), n.series === "any" ? t("dao.seriesAny") : t("dao.seriesMonthly"), t("dao.sideLabel", { side: t(`nom.${n.side}`) })]}>
          {#snippet action()}{@render backControls(n.id, n.name)}{/snippet}
          <button type="button" class="link-btn small" onclick={() => governance.removeNomination(n.id)}>{t("dao.withdraw")}</button>
        </ListRow>
      {/each}
    </ul>
    <p class="ui-note">{t("dao.nomVoice")}</p>
  {/if}

  <details class="past">
    <summary>{t("dao.pastSummary", { n: data.players.length })}</summary>
    <ul class="past-list">
      {#each [...data.players].sort((a, b) => a.name.localeCompare(b.name)) as p (p.slug)}
        <li><a href={url(`/players/${p.slug}`)}>{p.name}</a> <span class="muted small">{tn("players.sessions", p.sessions)}</span></li>
      {/each}
    </ul>
  </details>
</section>

<section class="ui-section" id="the-pool" aria-labelledby="pool-h">
  <div class="ui-section-head"><h2 id="pool-h">{t("dao.poolH")}</h2><span class="muted small">{t("dao.unitNote")}</span></div>

  <div class="ui-grid stats">
    <StatBlock label={t("dao.inPool")} value={eur(data.treasury.total)} note={t("dao.inPoolNote")} />
    <StatBlock label={t("dao.promised")} value={eur(data.treasury.promised)} note={t("dao.promisedNote")} />
    <StatBlock label={t("dao.free")} value={eur(data.treasury.free)} note={t("dao.freeNote")} />
  </div>
  <p class="ui-note">{t("dao.sumNote", { total: eur(data.treasury.total), promised: eur(data.treasury.promised), free: eur(data.treasury.free) })}</p>

  <h3 class="sub">{t("dao.moneyH")}</h3>
  <div class="inout">
    <div class="ui-box">
      <h4>{t("dao.inH")}</h4>
      <ul class="plain">
        <li>{t("dao.in1", { platform: platformPct })}</li>
        <li>{t("dao.in2", { platform: platformPct })}</li>
        <li>{t("dao.in3")}</li>
        <li>{t("dao.in4")}</li>
        <li>{t("dao.in5")}</li>
      </ul>
      <p class="ui-note">{t("dao.platformNote", { platform: platformPct })}</p>
    </div>
    <div class="ui-box">
      <h4>{t("dao.outH")}</h4>
      <ul class="plain">
        <li>{t("dao.out1", { total: eur(sessionFees), facilitator: eur(data.fees.facilitator), commentators: eur(3 * data.fees.commentator), researcher: eur(data.fees.researcher), artist: eur(data.fees.artist) })}</li>
        <li>{t("dao.out2")}</li>
        <li>{t("dao.out3")}</li>
        <li>{t("dao.out4")}</li>
        <li>{t("dao.out5")}</li>
      </ul>
    </div>
  </div>
  <p class="ui-lead honest">{t("dao.honest", { needed: bread(Math.round(sessionFees / poolShare)), pool: pct(poolShare) })}</p>

  <div class="ui-box give" id="give">
    <h3>{t("dao.giveH")}</h3>
    <p class="ui-lead">{t("dao.giveLead", { platform: platformPct })}</p>
    <div class="segmented" role="group" aria-label={t("dao.giveWhen")}>
      <button type="button" aria-pressed={!monthly} onclick={() => (monthly = false)}>{t("dao.once")}</button>
      <button type="button" aria-pressed={monthly} onclick={() => (monthly = true)}>{t("dao.monthly")}</button>
    </div>
    <div class="segmented" role="group" aria-label={t("pd.howToPay")}>
      <button type="button" aria-pressed={method === "bread"} onclick={() => (method = "bread")}>{t("pd.payWith", { currency: data.economy.currency })}</button>
      <button type="button" aria-pressed={method === "fiat"} onclick={() => (method = "fiat")}>{t("pd.card")}</button>
    </div>
    <div class="amounts" role="group" aria-label={t("pd.amount")}>
      {#each data.economy.amounts as a}
        <button type="button" class="btn" aria-pressed={Number(giveAmount) === a} onclick={() => (giveAmount = a)}>{a}</button>
      {/each}
      <label class="custom">{t("pd.other")} <input type="number" min="1" step="1" bind:value={giveAmount} aria-label={t("pd.otherAria")} /></label>
    </div>
    <SplitBar
      unit={unit}
      segments={[
        { key: "platform", label: t("split.platform"), value: giftParts.platform, keep: true },
        { key: "pool", label: t("split.pool"), value: giftParts.pool, keep: true }
      ]}
    />
    <p class="did" aria-live="polite">{t("dao.giveDid", { amount: moneyOf(gift, unit), pool: short(giftParts.pool), platform: short(giftParts.platform) })}</p>
    <div class="actions"><button type="button" class="btn primary" onclick={giveToPool} disabled={gift <= 0} aria-label={t("dao.tryAria", { amount: num(gift), unit })}>{t("dao.tryBtn")}</button></div>
    {#if thanks}<p class="status" role="status">{thanks}</p>{/if}
    <p class="ui-note patron">{t("dao.patronLine", { from: data.patron.from, months: data.patron.months, percent: data.patron.percent, given: bread(given) })} <strong>{patronNow ? t("dao.patronYes") : t("dao.patronNo")}</strong> <a href={url("/shop")}>{t("pd.patronLink")}</a></p>
  </div>

  <h3 class="sub" id="proposals">{t("dao.proposals")}</h3>
  <p class="ui-lead">{t("dao.slice", { percent: data.treasury.slice_percent, slice: eur(slice) })}</p>
  <ul class="ui-list">
    {#each [...data.proposals].sort((a, b) => (a.status === "decided") - (b.status === "decided")) as p (p.id)}
      {@const mine = governance.voice[p.id] ?? 0}
      <ListRow
        title={p.title}
        description={p.description}
        chip={{ label: p.status === "decided" ? t("dao.stDecided") : t("dao.stOpen"), tone: p.status === "decided" ? "done" : "open" }}
        meta={[t("dao.cost", { cost: eur(p.cost) }), p.who, p.deadline, tn("dao.backers", p.backers + (mine > 0 ? 1 : 0))]}
      >
        <ul class="ui-meta breakdown">
          {#each p.breakdown as b}<li>{b.label} {eur(b.amount)}</li>{/each}
        </ul>
        <p class="ui-row-desc returns">{t("dao.returns", { text: p.returns })}</p>
        {#snippet action()}{#if p.status !== "decided"}{@render backControls(p.id, p.title)}{/if}{/snippet}
      </ListRow>
    {/each}
  </ul>

  <h3 class="sub">{t("dao.decidedH")}</h3>
  <ul class="ui-list">
    {#each data.fundedLastMonth as f (f.id)}
      <ListRow title={f.title} description={f.outcome} meta={[eur(f.amount)]}>
        {#if f.to}<a class="small" href={url(f.to)}>{t("dao.seeIt")}</a>{/if}
      </ListRow>
    {/each}
  </ul>

  <div class="ask" id="ask-the-pool">
    <h3 class="sub">{t("dao.askH")}</h3>
    <p class="ui-lead"><strong>{data.maintenance.pool_access.title}.</strong> {data.maintenance.pool_access.text}</p>
    <form class="ask-form" onsubmit={sendAsk}>
      <div class="field"><label for="ask-title">{t("dao.askTitle")}</label><input id="ask-title" type="text" maxlength="120" bind:value={ask.title} /></div>
      <div class="field"><label for="ask-who">{t("dao.askWho")}</label><input id="ask-who" type="text" maxlength="200" bind:value={ask.who} /></div>
      <div class="field"><label for="ask-needs">{t("dao.askNeeds")}</label><textarea id="ask-needs" rows="2" maxlength="400" bind:value={ask.needs}></textarea></div>
      <div class="field"><label for="ask-amount">{t("dao.askAmount")}</label><input id="ask-amount" type="number" min="1" step="1" bind:value={ask.amount} /></div>
      <div class="field wide"><label for="ask-returns">{t("dao.askReturns")}</label><textarea id="ask-returns" rows="2" maxlength="400" bind:value={ask.returns}></textarea><p class="hint">{t("dao.askReturnsHint")}</p></div>
      <div class="actions wide">
        <button class="btn primary" type="submit">{t("dao.askBtn")}</button>
        {#if askError}<span class="status err" role="alert">{askError}</span>{/if}
        {#if askSaved}<span class="status" role="status">{t("dao.askSaved")}</span>{/if}
      </div>
    </form>
    {#if governance.poolRequests.length}
      <h4 class="sub">{t("dao.askMine")}</h4>
      <ul class="ui-list">
        {#each governance.poolRequests as r (r.id)}
          <ListRow title={r.title} description={r.needs} meta={[eur(r.amount), r.who, r.status]}>
            <p class="ui-row-desc returns">{t("dao.returns", { text: r.returns })}</p>
            {#snippet action()}
              <button type="button" class="btn" onclick={() => needsServer(t("dao.askPoolServer"))}>{t("dao.askSend")}</button>
              <button type="button" class="link-btn small" onclick={() => governance.removePoolRequest(r.id)}>{t("dao.withdraw")}</button>
            {/snippet}
          </ListRow>
        {/each}
      </ul>
    {/if}
  </div>

  <h3 class="sub">{t("dao.rhythmH")}</h3>
  <ol class="rhythm">
    {#each [["dao.r1", "dao.r1d"], ["dao.r2", "dao.r2d"], ["dao.r3", "dao.r3d"], ["dao.r4", ""], ["dao.r5", ""]] as [label, when]}
      <li><strong>{t(label)}</strong>{#if when}<span class="muted small">{t(when)}</span>{/if}</li>
    {/each}
  </ol>
  <p class="ui-note">{t("dao.rhythmNote")}</p>
</section>

<section class="ui-section" id="keeping-it-running" aria-labelledby="keep-h">
  <div class="ui-section-head"><h2 id="keep-h">{t("dao.keepH")}</h2></div>
  <p class="ui-lead">{data.maintenance.summary}</p>
  <ul class="ui-grid covers">
    {#each data.maintenance.covers as c (c.id)}
      <li><strong class="cover-title">{c.title}</strong><p class="cover-text">{c.text}</p></li>
    {/each}
  </ul>
  <h3 class="sub">{t("dao.creator")}</h3>
  <p class="ui-lead">{data.maintenance.creator.line} {data.maintenance.creator.note}</p>
  <p class="ui-lead">{t("dao.roadmap")}<a href={url("/learn/funding#first-steps-next-and-stretch-goals")}>{t("dao.fundingPage")}</a>.</p>
</section>

<style>
  .ui-subnav { position: sticky; top: 0; z-index: 5; background: var(--paper); border-bottom: 1px solid var(--rule); margin: 0 0 1rem; padding: 0.5rem 0; display: grid; gap: 0.4rem; }
  .ui-subnav nav { display: flex; gap: 0.25rem 1.25rem; overflow-x: auto; white-space: nowrap; }
  .ui-subnav nav a { color: var(--ink); text-decoration: none; border-bottom: 2px solid transparent; padding: 0.1rem 0; }
  .ui-subnav nav a:hover { border-bottom-color: var(--accent); }
  .voice { display: grid; grid-template-columns: auto minmax(6rem, 14rem); gap: 0.25rem 1rem; align-items: center; font-size: 0.85rem; }
  .voice-bar :global(.ui-progress-bar) { height: 0.4rem; }
  @media (max-width: 40rem) { .voice { grid-template-columns: 1fr; } }
  section[id], div[id] { scroll-margin-top: 6rem; }
  .sub { margin: 2.5rem 0 1rem; font-size: var(--h3); }
  .ask .sub:first-child { margin-top: 2.5rem; }
  h4.sub { font-size: 1rem; font-family: var(--sans); margin: 1.5rem 0 0.75rem; }
  .timeline { list-style: none; padding: 0; margin: 0 0 1rem; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0.5rem; counter-reset: none; }
  .timeline li { display: grid; justify-items: start; gap: 0.25rem; border-top: 3px solid var(--rule); padding-top: 0.5rem; font-size: 0.85rem; color: var(--muted); }
  .timeline li.done { border-top-color: var(--accent); }
  .timeline li.now { border-top-color: var(--accent); color: var(--ink); font-weight: 600; }
  .dot { display: grid; place-items: center; width: 1.4rem; height: 1.4rem; border-radius: 50%; border: 1px solid currentColor; font-size: 0.75rem; }
  .timeline li.now .dot { background: var(--accent); border-color: var(--accent); color: #fff; }
  .now-tag { font-size: 0.75rem; color: var(--accent); }
  @media (max-width: 40rem) { .timeline { grid-template-columns: 1fr; gap: 0.35rem; } .timeline li { grid-template-columns: auto 1fr auto; align-items: center; border-top: 0; border-left: 3px solid var(--rule); padding: 0.1rem 0 0.1rem 0.6rem; } .timeline li.done, .timeline li.now { border-left-color: var(--accent); } }
  .step-text { margin-top: 0.5rem; }
  .all-steps { margin: 0 0 1rem; font-size: 0.9rem; }
  .all-steps summary, .past summary { cursor: pointer; color: var(--accent); }
  .plain { margin: 0.75rem 0 0; padding-left: 1.1rem; display: grid; gap: 0.5rem; font-size: 0.9rem; }
  .open-now { margin: 1.5rem 0 0; }
  .open-now h3 { margin-bottom: 0.5rem; }
  .open-now .ui-note { margin: 0.75rem 0 0; }
  .back { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.75rem; justify-content: flex-end; }
  .past { margin-top: 1.5rem; font-size: 0.9rem; }
  .past-list { list-style: none; padding: 0; margin: 0.75rem 0 0; columns: 14rem; gap: 1.5rem; }
  .past-list li { break-inside: avoid; padding: 0.15rem 0; }
  .stats { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-bottom: 0.5rem; }
  @media (max-width: 40rem) { .stats { grid-template-columns: 1fr; } }
  .inout { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; margin-bottom: 1rem; }
  .inout h4 { margin: 0 0 0.5rem; font-size: 1rem; font-family: var(--sans); }
  .inout .ui-note { margin: 0.75rem 0 0; }
  .honest { margin-top: 1rem; }
  .give { margin-top: 2.5rem; max-width: 34rem; }
  .give h3 { margin-bottom: 0.5rem; }
  .amounts { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin-bottom: 1rem; }
  .amounts .btn[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
  .custom { display: flex; align-items: center; gap: 0.5rem; font-size: var(--step--1); color: var(--muted); }
  .custom input { width: 5rem; }
  .did { margin: 0.75rem 0 0; font-size: 0.9rem; }
  .actions { margin-top: 1rem; }
  .patron { margin: 1rem 0 0; }
  .breakdown { margin-top: 0.5rem; }
  .returns { color: var(--muted); font-size: 0.8rem; margin-top: 0.35rem; }
  .ask-form { display: grid; grid-template-columns: 1fr 1fr; gap: 0 1rem; max-width: 46rem; }
  .ask-form .wide { grid-column: 1 / -1; }
  .ask-form textarea, .ask-form input { width: 100%; }
  @media (max-width: 40rem) { .ask-form { grid-template-columns: 1fr; } }
  .status.err { color: var(--side-second); }
  .rhythm { list-style: none; padding: 0; margin: 0 0 0.5rem; display: flex; flex-wrap: wrap; gap: 0.5rem 0; }
  .rhythm li { display: grid; padding: 0.4rem 1rem 0.4rem 0; margin-right: 1rem; border-right: 1px solid var(--rule); font-size: 0.9rem; }
  .rhythm li:last-child { border-right: 0; }
  .covers { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  @media (max-width: 52rem) { .covers { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 36rem) { .covers { grid-template-columns: 1fr; } }
  .covers li { border-top: 1px solid var(--rule); padding-top: 0.6rem; }
  .cover-title { font-size: 1rem; }
  .cover-text { margin: 0.2rem 0 0; font-size: 0.9rem; color: var(--muted); }
</style>
