<script>
  import { url } from "#lib/paths.js";
  import { governance } from "#lib/local/governance.svelte.js";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import Avatar from "#lib/components/Avatar.svelte";
  import BookCard from "#lib/components/BookCard.svelte";
  import { needsServer } from "#lib/local/notice.svelte.js";
  import { itemImage, focusStyle } from "#lib/local/artwork.svelte.js";
  import { i18n, t } from "#lib/i18n/index.svelte.js";
  import { longDate, clock, listOf, FULL_DAY } from "#lib/i18n/dates.js";
  import { fileUrl } from "#lib/format.js";

  let { data } = $props();
  const lang = $derived(i18n.lang);
  const { series, curators, layer_options: options, editions } = $derived(data.program);
  const ed = $derived(editions.find((e) => e.status === "planning"));
  const later = $derived(editions.filter((e) => e !== ed));
  const curator = (id) => curators.find((c) => c.id === id);
  const curatorNames = $derived(ed ? ed.curators.map((id) => curator(id)?.name).filter(Boolean) : []);
  const joined = (list) => listOf(list, lang);
  const themes = $derived(ed ? ed.theme_ids.map((id) => data.themes.find((th) => th.id === id)).filter(Boolean) : []);
  const votesLeft = $derived(data.budgets.voice - governance.votesUsed);
  const mine = $derived(ed ? workspace.cards.items.filter((c) => c.open_call === ed.id) : []);
  const pool = $derived(data.invited);

  const group = (name) => `${name}-${ed.id}`;
  const left = (name, max) => max - (governance.picks[group(name)] ?? []).length;
  let proposal = $state({ title: "", note: "" });
  let proposeError = $state("");
  const communitySeats = $derived(ed ? Array.from({ length: ed.players.from_community }, (_, i) => pool.filter((p) => governance.picked(group("players"), p.id))[i] ?? null) : []);
  const sideOf = (id) => (governance.picked(group("side-first"), id) ? "first" : governance.picked(group("side-second"), id) ? "second" : "");
  function setSide(id, side) {
    const now = sideOf(id);
    if (now) governance.pick(group(`side-${now}`), id, 6);
    if (now !== side) governance.pick(group(`side-${side}`), id, 6);
  }
  const chosenPlayers = $derived(ed ? pool.filter((p) => governance.picked(group("players"), p.id)) : []);
  const statusLabel = (s) => (s === "with moderators" ? t("dao.status") : s);
</script>

<svelte:head><title>{t("prog.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("prog.title")}</h1>
  <p class="lede">{series.summary}</p>
  <p class="fine">{t("prog.fineBefore")}<a href={url("/dao")}>{t("prog.fineLink")}</a>{t("prog.fineAfter")}</p>
</div>

{#each data.program.upcoming as e (e.id)}
  <section class="event" id={e.id} aria-labelledby={`event-${e.id}`}>
    <p class="eyebrow">{t("prog.comingUp")}</p>
    <h2 id={`event-${e.id}`}>{e.title}</h2>
    <p class="when"><strong>{longDate(e.date, lang, FULL_DAY)}, {clock(e.time, lang)}</strong> · {e.venue}, {e.place}</p>
    {#if e.image}<img class="poster" src={fileUrl(e.image)} alt={e.image_alt ?? ""} loading="lazy" />{/if}
    <p class="prose">{e.text}</p>
    {#if e.book}<BookCard book={e.book} />{/if}
    {#if e.games?.length}
      <h3>{t("prog.games")}</h3>
      <ul class="games">
        {#each e.games as g (g.title)}<li><a href={g.url} rel="noopener noreferrer">{g.title}</a>, {g.by}</li>{/each}
      </ul>
    {/if}
    {#if e.with}<p class="small">{t("prog.curatedBy", { names: joined(e.curators.map((id) => curator(id)?.name).filter(Boolean)), with: e.with })}<a href={e.link.url} rel="noopener noreferrer">{e.link.label}</a></p>
    {:else}<p class="small">{#if e.credits}{e.credits}{" "}{/if}<a href={e.link.url} rel="noopener noreferrer">{e.link.label}</a></p>{/if}
    {#if e.edition}<p class="small">{t("prog.branchBefore")}<a href={url("/branches")}>{t("prog.branchLink")}</a>{t("prog.branchAfter")}</p>{/if}
    {#if e.edition}<p class="small"><a href={url(`/editions/${e.edition}`)}>{t("ed.browse")}</a></p>{/if}
    {#if data.eventCards[e.id]?.length}
      <h3>{t("prog.itsCards")}</h3>
      <ul class="event-cards">
        {#each data.eventCards[e.id] as c (c.id)}
          <li>
            <a href={url(`/patronage/${c.id}`)}>
              <img src={itemImage(c)} style={focusStyle(c)} alt="" loading="lazy" draggable="false" />
              <strong>{c.title}</strong>
              <span class="muted small">{t(`type.${c.type}`)}</span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{/each}

{#if ed}
  <section class="edition" aria-labelledby="next-h">
    <p class="eyebrow">{t("prog.firstEyebrow")}</p>
    <h2 id="next-h">{ed.title}</h2>
    {#if ed.note}<p class="note">{ed.note}</p>{/if}
    <dl class="facts">
      <dt>{curatorNames.length > 1 ? t("prog.curators") : t("prog.curator")}</dt><dd><strong>{joined(curatorNames)}</strong></dd>
      <dt>{t("prog.when")}</dt><dd>{ed.session_date ? longDate(ed.session_date, lang, FULL_DAY) : t("prog.whenTba")}</dd>
      <dt>{t("prog.format")}</dt><dd>{series.format}</dd>
      {#if ed.place}<dt>{t("prog.place")}</dt><dd>{ed.place}</dd>{/if}
      <dt>{t("prog.setup")}</dt><dd>{ed.bundle}. <a href={url("/learn/layers")}>{t("prog.layersLink")}</a></dd>
      <dt>{t("prog.players")}</dt><dd>{t("prog.playersLine", { total: ed.players.total, fromCurator: ed.players.from_curator, fromCommunity: ed.players.from_community, brief: ed.players.brief })}</dd>
      <dt>{t("prog.theme")}</dt><dd>{options.theme[ed.layers.theme]}</dd>
      <dt>{t("prog.cards")}</dt><dd>{options.cards[ed.layers.cards]} {ed.deck.note}</dd>
      <dt>{t("prog.commissions")}</dt><dd>{options.commissions[ed.layers.commissions]} {ed.commission.researcher}</dd>
      {#if ed.facilitation}<dt>{t("prog.facilitation")}</dt><dd>{ed.facilitation}</dd>{/if}
      {#if ed.funding}<dt>{t("prog.funding")}</dt><dd>{ed.funding}</dd>{/if}
    </dl>
  </section>

  <section aria-labelledby="timeline-h">
    <div class="section-head"><h2 id="timeline-h">{t("prog.unfolds")}</h2></div>
    <ol class="phases">
      {#each ed.steps as p, i (p.id)}
        <li>
          <span class="step">{t("prog.step", { n: i + 1 })}</span>
          <div><strong>{p.label}</strong><span class="muted small">{p.text}</span></div>
        </li>
      {/each}
    </ol>
  </section>

  <section aria-labelledby="seats-h">
    <div class="section-head"><h2 id="seats-h">{t("prog.table")}</h2><span class="muted small">{t("prog.tableSub", { n: ed.players.total })}</span></div>
    <div class="seat-groups">
      <div class="curated">
        <p class="muted small">{t("prog.chosenByCurators")} · {t("prog.announced")}</p>
        <ul class="seats" style={`--n: ${ed.players.from_curator}`}>
          {#each ed.players.seats ?? Array.from({ length: ed.players.from_curator }, () => null) as s, i}
            <li class:filled={s}>{t("prog.seat", { n: i + 1 })}{#if s}<span>{curator(s.by[0])?.name?.split(" - ")[0]}</span>{/if}</li>
          {/each}
        </ul>
      </div>
      <div class="community">
        <p class="muted small">{t("prog.chosenCommunity")}</p>
        <ul class="seats" style={`--n: ${ed.players.from_community}`}>
          {#each communitySeats as p, i}<li class:filled={p}>{t("prog.seat", { n: ed.players.from_curator + i + 1 })}<span>{p ? p.name : t("prog.open")}</span></li>{/each}
        </ul>
      </div>
    </div>
    {#if ed.players.sides}<p class="muted small" style="margin-top: 0.75rem">{ed.players.sides}</p>{/if}
  </section>

  <section aria-labelledby="have-say">
    <div class="section-head"><h2 id="have-say">{t("prog.saysH")}</h2></div>

    <h3>{t("prog.h1")}</h3>
    <p class="muted small">{t("prog.themeBefore", { n: data.budgets.voice })}<a href={url("/dao")}>{t("nav.dao")}</a>{t("prog.themeAfter", { left: votesLeft })}</p>
    <ul class="rows compact">
      {#each themes as th (th.id)}
        {@const v = governance.votes[th.id] ?? 0}
        <li class="vote-row">
          <div><h4>{th.title}</h4><p class="muted small">{th.description}</p></div>
          <div class="vote-controls">
            <button class="btn" onclick={() => governance.vote(th.id, -1, data.budgets.voice)} disabled={v === 0} aria-label={t("dao.removeVote", { title: th.title })}>−</button>
            <span class="vote-count" aria-label={t("dao.votesAria", { n: th.votes + v })}>{th.votes + v}</span>
            <button class="btn" onclick={() => governance.vote(th.id, 1, data.budgets.voice)} disabled={governance.nextCost(th.id) > votesLeft} aria-label={t("dao.addVote", { title: th.title })}>+</button>
          </div>
        </li>
      {/each}
    </ul>

    <h4 style="margin-top: 1.25rem">{t("prog.proposeH")}</h4>
    <p class="muted small">{t("prog.proposeNote")}</p>
    <form class="propose" onsubmit={(e) => { e.preventDefault(); proposeError = governance.proposeTheme(ed.id, proposal.title, proposal.note); if (!proposeError) proposal = { title: "", note: "" }; }}>
      <div class="field"><label for="theme-title">{t("prog.themeLabel")}</label><input id="theme-title" type="text" maxlength="80" bind:value={proposal.title} placeholder={t("prog.placeholder")} /></div>
      <div class="field"><label for="theme-note">{t("prog.why")}</label><input id="theme-note" type="text" maxlength="200" bind:value={proposal.note} /></div>
      <button class="btn" type="submit">{t("prog.proposeBtn")}</button>
      {#if proposeError}<span class="status" role="alert">{proposeError}</span>{/if}
    </form>
    {#each governance.themeProposals.filter((p) => p.edition === ed.id) as p (p.id)}
      <p class="small">{p.title} <span class="muted">· {statusLabel(p.status)}</span> <button type="button" class="link-btn" onclick={() => governance.removeThemeProposal(p.id)}>{t("dao.withdraw")}</button></p>
    {/each}

    <h3>{t("prog.h2")}</h3>
    <p class="muted small">{ed.players.candidate_pool}{t("prog.playersChoose", { n: ed.players.from_community })}{left("players", ed.players.from_community)}{t("prog.leftAfter")}{t("prog.alsoBefore")}<a href={url("/dao")}>{t("prog.nominateNew")}</a>{t("prog.alsoAfter")}</p>
    <ul class="rows compact pool">
      {#each pool as p (p.id)}
        {@const on = governance.picked(group("players"), p.id)}
        <li class="vote-row">
          <div class="who">
            <Avatar name={p.name} />
            <div>
              <h4>{#if p.played}<a href={url(`/players/${p.played.slug}`)}>{p.name}</a>{:else}{p.name}{/if}{#if p.played} <span class="chip">{t("prog.playedBefore")}</span>{/if}{#if p.nominated_by} <span class="chip">{t("prog.nominatedBy", { name: curator(p.nominated_by)?.name })}</span>{/if}</h4>
              <p class="muted small bio">{p.bio}</p>
            </div>
          </div>
          <button class="btn" aria-pressed={on} onclick={() => governance.pick(group("players"), p.id, ed.players.from_community)} disabled={!on && left("players", ed.players.from_community) === 0}>{on ? t("prog.chosen") : t("prog.choose")}</button>
        </li>
      {/each}
    </ul>

    {#if chosenPlayers.length}
      <h4 style="margin-top: 1.25rem">{t("prog.sidesH")}</h4>
      <p class="muted small">{t("prog.sidesNote")}</p>
      <ul class="rows compact">
        {#each chosenPlayers as p (p.id)}
          <li class="vote-row">
            <div><strong>{p.name}</strong></div>
            <div class="segmented" role="group" aria-label={t("prog.sideFor", { name: p.name })}>
              {#each [["first", t("prog.sideFirst")], ["second", t("prog.sideSecond")]] as [v, label] (v)}
                <button type="button" aria-pressed={sideOf(p.id) === v} onclick={() => setSide(p.id, v)}>{label}</button>
              {/each}
            </div>
          </li>
        {/each}
      </ul>
    {/if}

    <h3>{t("prog.h3")}</h3>
    <p class="muted small">{t("prog.callA")}<a href={url("/make/card")}>{t("prog.callLink")}</a>{t("prog.callB", { n: ed.deck.community_cards_in_deck })}</p>
    {#if mine.length}
      <h4 style="margin-top: 0.75rem">{t("prog.yourSubs")}</h4>
      <ul class="plain">
        {#each mine as c (c.id)}<li>{c.title} <span class="muted small">· {t(`type.${c.type}`)} · {statusLabel(c.submission?.status ?? "with moderators")}</span> <a class="small" href={url(`/make/card?edit=${c.id}`)}>{t("card.edit")}</a></li>{/each}
      </ul>
    {/if}

    <h3>{t("prog.h4")}</h3>
    <p class="muted small">{t("prog.commissionNote", { researcher: ed.commission.fee_eur.researcher, artist: ed.commission.fee_eur.artist })} <button type="button" class="link-btn" onclick={() => needsServer(t("prog.nominateRAServer"))}>{t("prog.nominateRA")}</button></p>
    <p class="fine">{t("prog.sharedNote")}</p>
  </section>
{/if}

<section aria-labelledby="later-h">
  <div class="section-head"><h2 id="later-h">{t("prog.laterH")}</h2></div>
  <ul class="rows compact">
    {#each later as e (e.id)}
      <li><h4>{e.title}</h4><p class="muted small">{e.teaser ?? t("prog.toBeAnnounced")}</p></li>
    {/each}
  </ul>
</section>

<p class="small" style="margin-top: 3rem">{t("prog.curatorsMoved")}<a href={url("/players")}>{t("prog.curatorsMovedLink")}</a></p>
<p class="small">{t("prog.readMore")}<a href={url("/learn/pitch")}>{t("prog.rmPitch")}</a> · <a href={url("/learn/layers")}>{t("prog.rmLayers")}</a> · <a href={url("/learn/funding")}>{t("prog.rmFunding")}</a></p>

<style>
  .event { border: 1px solid var(--ink); padding: 1.25rem 1.5rem; margin-bottom: 2.5rem; }
  .event h2 { margin: 0 0 0.25rem; }
  .event .when { margin: 0 0 0.75rem; }
  .poster { display: block; width: 100%; max-width: 40rem; height: auto; margin: 0 0 1rem; }
  .games { margin: 0.25rem 0 1rem; padding-left: 1.2rem; }
  .event h3 { margin: 1.25rem 0 0.4rem; font-size: var(--step-0); }
  .event-cards { list-style: none; margin: 0.5rem 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr)); gap: 0.9rem; }
  .event-cards a { display: grid; gap: 0.15rem; color: inherit; text-decoration: none; font-size: var(--step--1); line-height: 1.3; }
  .event-cards img { width: 100%; aspect-ratio: 5 / 7; object-fit: cover; border-radius: 3px; background: #efece3; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); margin-bottom: 0.25rem; user-select: none; -webkit-user-drag: none; }
  .event-cards a:hover strong { text-decoration: underline; }
  .seat-groups { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1rem 0.5rem; align-items: start; }
  .seat-groups p { margin: 0 0 0.5rem; }
  .curated { grid-column: span 4; }
  .community { grid-column: span 2; }
  .seats { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(var(--n, 1), minmax(0, 1fr)); gap: 0.5rem; }
  .seats li { border: 1px solid var(--rule); padding: 0.6rem 0.75rem; font-size: var(--step--1); color: var(--muted); height: 3.75rem; box-sizing: border-box; }
  .seats li.filled { border-color: var(--ink); color: var(--ink); }
  .seats li span { display: block; margin-top: 0.2rem; font-size: var(--step-0); color: var(--ink); }
  .seats li:not(.filled) span { color: var(--muted); }
  @media (max-width: 40rem) {
    .seat-groups { grid-template-columns: minmax(0, 1fr); }
    .curated, .community { grid-column: auto; }
    .seats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  .chip { font-size: var(--step--1); border: 1px solid var(--rule); padding: 0 0.4rem; border-radius: 999px; color: var(--muted); font-weight: 400; white-space: nowrap; }
  .chip.confirmed { border-color: var(--ink); color: var(--ink); }
  .vote-row { display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; }
  .vote-row h4 { margin: 0 0 0.25rem; }
  .vote-row p { margin: 0.2rem 0 0; }
  .vote-controls { display: flex; align-items: center; gap: 0.5rem; }
  .vote-count { min-width: 2.5rem; text-align: center; font-variant-numeric: tabular-nums; }
  .edition h2 { font-size: var(--h1); }
  .propose { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end; margin-bottom: 0.75rem; }
  .propose .field { flex: 1 1 14rem; margin: 0; }
  .phases { list-style: none; padding: 0; margin: 0; display: grid; gap: 0; border-left: 2px solid var(--rule); }
  .phases li { display: grid; grid-template-columns: 10rem 1fr; gap: 1rem; padding: 0.45rem 0 0.45rem 1.25rem; position: relative; }
  .phases li::before { content: ""; position: absolute; left: -0.4rem; top: 0.8rem; width: 0.7rem; height: 0.7rem; border-radius: 50%; background: var(--paper); border: 2px solid var(--ink); }
  .phases .step { font-size: var(--step--1); color: var(--muted); padding-top: 0.15rem; }
  .phases div { display: grid; }
  @media (max-width: 40rem) { .phases li { grid-template-columns: 1fr; gap: 0.15rem; } }
  h3 { margin: 2.25rem 0 0.4rem; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
  @media (max-width: 52rem) { .two { grid-template-columns: 1fr; } }
  .note { margin: 0 0 1rem; padding-left: 1rem; border-left: 3px solid var(--rule); color: var(--muted); font-size: var(--step--1); max-width: var(--measure); }
  .compact { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 2.5rem; }
  .compact > li { padding: 0.6rem 0; }
  .compact > li:last-child { border-bottom: 0; }
  .compact h4 { margin: 0 0 0.1rem; }
  .pool .bio { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  @media (max-width: 52rem) { .compact { grid-template-columns: minmax(0, 1fr); } }
  .plain { list-style: none; padding: 0; margin: 0.5rem 0 0; }
  .who { display: flex; align-items: center; gap: 0.9rem; }
  .btn[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
  .type-badge { font-family: var(--sans); font-size: var(--step--1); font-weight: 600; margin-right: 0.35rem; }
  .type-badge.challenge { color: var(--side-first, #1a4f8b); }
  .type-badge.intervention { color: var(--side-second, #a3281e); }
  .type-badge.wildcard { color: var(--muted); }
</style>
