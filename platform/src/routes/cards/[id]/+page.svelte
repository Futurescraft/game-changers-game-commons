<script>
  import { url } from "#lib/paths.js";
  import MoveRow from "#lib/components/MoveRow.svelte";
  import CardTile from "#lib/components/CardTile.svelte";
  import MechanicsBlock from "#lib/components/MechanicsBlock.svelte";
  import ScenarioOutcomes from "#lib/components/ScenarioOutcomes.svelte";
  import FavouriteButton from "#lib/components/FavouriteButton.svelte";
  import RefIcon from "#lib/components/RefIcon.svelte";
  import CardFace from "#lib/components/CardFace.svelte";
  import { scenarioChances } from "#lib/scenario.js";
  import { chancesFor, teamOf } from "#lib/card-groups.js";
  import { fileUrl } from "#lib/format.js";
  import { versionsOf, bestVersion } from "#lib/local/artwork.svelte.js";
  import { governance } from "#lib/local/governance.svelte.js";
  import { i18n, t, tn } from "#lib/i18n/index.svelte.js";
  import { longDate, SHORT_DAY } from "#lib/i18n/dates.js";

  let { data } = $props();
  const card = $derived(data.card);
  const versions = $derived(versionsOf(card));
  const best = $derived(versions.findIndex((v) => v.id === bestVersion(card).id));
  let pick = $state(null);
  const at = $derived(Math.min(pick ?? best, versions.length - 1));
  const shown = $derived(versions[at]);
  const chosen = $derived(governance.artChoice[card.id] ?? "default");
  const bestId = $derived(bestVersion(card).id);

  const REF_TYPES = ["article", "book", "video", "audio", "other"];
  const blankRef = () => ({ url: "", title: "", type: "article", note: "" });
  let refForm = $state(blankRef());
  let refMsg = $state("");
  let refErr = $state("");
  const mySuggestions = $derived(governance.referenceSuggestions.filter((r) => r.card_id === card.id));

  $effect(() => {
    card.id;
    pick = null;
    refForm = blankRef();
    refMsg = "";
    refErr = "";
  });

  function suggest(e) {
    e.preventDefault();
    const problem = governance.suggestReference(card.id, refForm);
    refMsg = problem ? "" : t("card.refSaved");
    refErr = problem ? t(problem === "link" ? "card.refErrLink" : "card.refErrTitle") : "";
    if (!problem) refForm = blankRef();
  }

  const step = (d) => (pick = (at + d + versions.length) % versions.length);
  const title = (v) => (v.kind === "placeholder" ? t("card.titleOriginal") : v.kind === "rendition" ? t("card.titleRendition", { artist: v.artist }) : v.kind === "variation" ? t("card.titleVariation") : v.title);
  const credit = (v) => (v.kind === "placeholder" ? t("card.creditPlaceholder") : v.kind === "rendition" ? t("card.creditRendition", { artist: v.artist }) : v.kind === "variation" ? t("card.creditYou") : v.creator);
  const chip = (v) => (v.kind === "placeholder" ? t("card.chipOriginal") : v.status === "pending" ? t("card.chipPending") : v.status === "expected" ? t("card.chipExpected") : v.status === "open" ? t("card.chipOpen") : "");
  const voteLabel = (v) => (v.id === "default" ? (bestId === "default" ? t("card.shownInGallery") : t("card.voteFor")) : chosen === v.id ? (bestId === v.id ? t("card.yourVoteShown") : t("card.yourVote")) : t("card.voteFor"));
  const kindLabel = $derived(card.wildcard_kind === "scenario" ? ` · ${t("card.eyebrowScenario")}` : card.wildcard_kind === "scenario-outcome" ? ` · ${t("card.eyebrowOutcome")}` : card.wildcard_kind ? ` · ${card.wildcard_kind}` : "");

  // A scenario outcome belongs to one team, and the other outcome of the same general card is its sibling.
  const parent = $derived(card.scenario_parent);
  const sibling = $derived(parent?.scenario?.[card.scenario_side === "a" ? "b" : "a"] ?? null);
  const sideName = $derived.by(() => {
    if (!card.scenario_side) return "";
    const who = t(card.scenario_side === "a" ? "scn.sideA" : "scn.sideB");
    const team = teamOf(card.scenario_label);
    return team ? t("scn.side", { who, team }) : who;
  });
  const rolls = (c) => (c.from === null ? "" : c.from === c.to ? t("scn.rollsSingle", c) : c.to === c.from + 1 ? t("scn.rollsPair", c) : t("scn.rollsRange", c));
  const chanceText = (c) => (c.n >= 6 ? t("scn.always") : c.n <= 0 ? t("scn.never") : t("scn.chance", { n: c.n, rolls: rolls(c) }));
  const ROWS = ["card.row1", "card.row2", "card.row3", "card.row4", "card.row5"];
</script>

<svelte:head><title>{card.title} · Game-Changers Game Commons</title></svelte:head>

<p class="small"><a href={url("/cards")}>{t("card.back")}</a></p>

<div class="detail">
  <div class="stage">
    <div class="frame">
      {#if shown.image}<img class="card-art" src={fileUrl(shown.image)} alt={card.text} />{:else}<CardFace type={card.type} text={card.text} label={card.scenario_label ?? ""} />{/if}
      {#if versions.length > 1}
        <button type="button" class="nav prev" onclick={() => step(-1)} aria-label={t("card.prev")}><span aria-hidden="true">‹</span></button>
        <button type="button" class="nav next" onclick={() => step(1)} aria-label={t("card.next")}><span aria-hidden="true">›</span></button>
      {/if}
    </div>
    <p class="stage-caption caption-fixed small muted">{t("card.caption", { at: at + 1, total: versions.length, credit: credit(shown) })}{shown.id === bestId ? t("card.shownDefault") : ""}</p>
    {#if versions.length > 1}
      <ul class="thumbs alt-art-list">
        {#each versions as v, i (v.id)}
          <li>
            <button type="button" class="thumb" class:on={i === at} aria-pressed={i === at} aria-label={t("card.preview", { title: title(v) })} onclick={() => (pick = i)}>
              {#if v.image}<img src={fileUrl(v.image)} alt="" loading="lazy" draggable="false" />{:else}<CardFace type={card.type} text={card.text} label={card.scenario_label ?? ""} />{/if}
            </button>
            <span class="sr-only">{v.id === bestId ? t("card.thumbDefault") : chip(v) || t("card.thumbOption")}</span>
          </li>
        {/each}
      </ul>
    {/if}
    {#if i18n.lang !== "en" && card.translated}<p class="stage-caption fine">{t("card.translatedNote")}</p>{/if}
  </div>

  <div>
    <p class={`eyebrow type-${card.type}`}>{t(`type.${card.type}`)}{kindLabel}</p>
    <h1>{card.title}</h1>
    <div class="prose" style="margin-top: 1rem"><p>{card.text}</p></div>

    <p><FavouriteButton cardId={card.id} /> <a class="btn" href={url(`/make/card?variation=${card.id}`)}>{t("card.makeVariation")}</a></p>

    {#if card.in_game_effect && !data.effects}
      <p class="notice">{t("card.effect", { text: card.in_game_effect })}</p>
    {/if}

    {#if parent}
      <p class="notice" id="parent">{t("card.parentBefore")}<a href={url(`/cards/${parent.id}`)}>{parent.title}</a>{t("card.parentAfter", { side: sideName })}{#if sibling}{" "}{t("scn.siblingBefore")}<a href={url(`/cards/${sibling.id}`)}>{sibling.title}</a>.{/if}</p>
    {/if}

    {#if data.effects}
      <MechanicsBlock effects={data.effects} />
    {/if}

    {#if card.scenario_side}
      <section class="when" aria-labelledby="when-h">
        <h2 id="when-h" class="eyebrow">{t("scn.whenH")}</h2>
        <p class="small">{t("card.howText")}</p>
        <table class="odds">
          <thead><tr><th>{t("card.oddsWho")}</th><th>{t("scn.whenChance")}</th></tr></thead>
          <tbody>
            {#each chancesFor(card.scenario_side) as c, i}
              <tr><td>{t(ROWS[i])}</td><td>{chanceText(c)}</td></tr>
            {/each}
          </tbody>
        </table>
      </section>
    {/if}

    {#if card.scenario}
      <section class="outcomes-block" aria-labelledby="outcomes-h">
        <h2 id="outcomes-h" class="eyebrow">{t("scn.outcomes")}</h2>
        <ScenarioOutcomes scenario={card.scenario} />
        <p class="small muted">{t("scn.noEffect")}</p>
      </section>
    {/if}

    <section class="art-profile" aria-label={t("card.aboutArt")}>
      <p class="eyebrow">{t("card.aboutArt")}</p>
      <div class="art-body" tabindex="0" role="group" aria-label={t("card.aboutArt")}>
      {#if shown.kind === "placeholder"}
        <p class="small">{t(shown.id === bestId ? "card.aboutPlaceholderDefault" : "card.aboutPlaceholder")}</p>
      {:else if shown.kind === "rendition"}
        <p class="small">{shown.artist}{shown.profile?.place ? `, ${shown.profile.place}` : ""}. {shown.profile?.bio ?? ""}</p>
        <p class="small muted">{t("card.aboutRendition", { supporters: shown.supporters, votes: tn("card.votes", shown.votes) })}{shown.profile?.commissioned_by ? t("card.commissionedBy", { name: shown.profile.commissioned_by }) : ""}{shown.profile?.note ? ` ${shown.profile.note}` : ""}</p>
      {:else if shown.kind === "variation"}
        <p class="small">{t("card.aboutVariation")}</p>
      {:else}
        <p class="small"><em>{shown.title}</em>, {shown.creator}. <span class={`rights ${shown.status}`}>{chip(shown)}</span></p>
        <p class="small muted">{shown.status === "open" ? t("card.rightsOpen", { rights: shown.rights }) : shown.status === "expected" ? t("card.rightsExpected", { rights: shown.rights }) : t("card.rightsPending", { rights: shown.rights })}</p>
        {#if shown.fit}<p class="small">{shown.fit}</p>{/if}
        <details class="small more">
          <summary>{t("card.moreAbout")}</summary>
          <dl class="facts">
            {#if shown.rights_note}<dt>{t("card.rightsNote")}</dt><dd>{shown.rights_note}</dd>{/if}
            {#if shown.provenance}<dt>{t("card.provenance")}</dt><dd>{shown.provenance}</dd>{/if}
            {#if shown.crop_note}<dt>{t("card.cropNote")}</dt><dd>{shown.crop_note}</dd>{/if}
            {#if shown.researched}<dt>{t("card.added")}</dt><dd>{shown.researched}</dd>{/if}
          </dl>
        </details>
      {/if}
      </div>
      <p class="small links">
        {#if shown.kind !== "placeholder" && shown.kind !== "rendition" && shown.kind !== "variation"}
          {#if shown.source_url}<a href={shown.source_url} rel="noopener noreferrer">{t("card.viewSource")}</a>{/if}
          {#if shown.rights_url && shown.rights_url !== shown.source_url}<a href={shown.rights_url} rel="noopener noreferrer">{t("card.viewLicence")}</a>{/if}
        {/if}
      </p>
      <p class="vote">
        <button type="button" class="btn" aria-pressed={chosen === shown.id} onclick={() => governance.chooseArt(card.id, shown.id)}>{voteLabel(shown)}</button>
        <span class="muted small">{tn("card.votes", shown.votes)}</span>
        {#if shown.kind === "variation"}<a class="small" href={url(`/make/card?edit=${shown.id}`)}>{t("card.edit")}</a>{/if}
      </p>
    </section>

    <div class="invite">
      <p class="small muted">{t("card.inviteTitle")}{t("card.inviteText")}</p>
      {#each data.inProgress as p (p.id)}
        <p class="small">{t("card.inProgress", { artist: p.artist })} <a href={url(`/patronage/${p.id}`)}>{t("card.seeIt")}</a></p>
      {/each}
    </div>

    <dl class="facts">
      {#if card.author}<dt>{t("card.promptBy")}</dt><dd>{card.author}</dd>{/if}
      <dt>{t("card.artwork")}</dt><dd>{credit(shown)}</dd>
      {#if card.origin_edition}<dt>{t("card.from")}</dt><dd>{card.origin_edition}</dd>{/if}
      {#if card.added}<dt>{t("card.added")}</dt><dd>{longDate(card.added, i18n.lang, SHORT_DAY)}</dd>{/if}
      {#if data.editions.length}
        <dt>{t("card.usedIn")}</dt>
        <dd>{#each data.editions as e, i (e.id)}{i ? ", " : ""}<a href={url(e.href)}>{e.title}</a>{/each}</dd>
      {/if}
      {#if card.source_note}<dt>{t("card.source")}</dt><dd>{card.source_note}</dd>{/if}
      {#if card.tags.length}
        <dt>{t("card.tags")}</dt>
        <dd class="chips">{#each card.tags as tag}<a href={url(`/cards?tag=${encodeURIComponent(tag)}`)}>{tag}</a>{/each}</dd>
      {/if}
    </dl>

    <section class="refs" aria-label={t("card.references")}>
      <p class="eyebrow">{t("card.references")}</p>
      {#if card.sources.length}
        <ul class="ref-list">
          {#each card.sources as s}
            <li><RefIcon type={s.type} label={t(`ref.${s.type ?? "other"}`)} />{#if s.url}<a href={s.url} rel="noopener noreferrer">{s.title}</a>{:else}<span>{s.title}</span>{/if}</li>
          {/each}
        </ul>
      {:else}
        <p class="small muted">{t("card.refNone")}</p>
      {/if}
      <details class="small more suggest">
        <summary>{t("card.refSuggest")}</summary>
        <p class="fine">{t("card.refIntro")}</p>
        <form onsubmit={suggest}>
          <div class="field"><label for="ref-url">{t("card.refUrl")}</label><input id="ref-url" type="text" inputmode="url" autocomplete="off" bind:value={refForm.url} /></div>
          <div class="field"><label for="ref-title">{t("card.refTitle")}</label><input id="ref-title" bind:value={refForm.title} /></div>
          <div class="field">
            <label for="ref-type">{t("card.refType")}</label>
            <select id="ref-type" bind:value={refForm.type}>{#each REF_TYPES as ty}<option value={ty}>{t(`ref.${ty}`)}</option>{/each}</select>
          </div>
          <div class="field"><label for="ref-note">{t("card.refNote")}</label><input id="ref-note" bind:value={refForm.note} /></div>
          <p><button type="submit" class="btn">{t("card.refSend")}</button></p>
          {#if refErr}<p class="small" role="alert">{refErr}</p>{/if}
          {#if refMsg}<p class="small" role="status">{refMsg}</p>{/if}
        </form>
      </details>
      {#if mySuggestions.length}
        <ul class="ref-list mine" aria-label={t("card.refYours")}>
          {#each mySuggestions as r (r.id)}
            <li><RefIcon type={r.type} label={t(`ref.${r.type}`)} /><span><a href={r.url} rel="noopener noreferrer">{r.title}</a> <span class="muted">{t("card.refWith")}</span> <button type="button" class="linklike" onclick={() => governance.removeReferenceSuggestion(r.id)}>{t("card.refRemove")}</button></span></li>
          {/each}
        </ul>
      {/if}
    </section>
  </div>
</div>

{#if card.scenario}
  <section class="scenarios" id="scenarios">
    <div class="section-head"><h2>{t("card.howTitle")}</h2><span class="muted small">{t("card.howSub")}</span></div>
    <p class="muted small">{t("card.howText")}</p>
    <table class="odds">
      <caption class="small muted">{t("card.oddsCaption")}</caption>
      <thead><tr><th>{t("card.oddsWho")}</th><th>{t("card.oddsFirst")}</th><th>{t("card.oddsSecond")}</th></tr></thead>
      <tbody>
        {#each [[2, "card.row1"], [1, "card.row2"], [0, "card.row3"], [-1, "card.row4"], [-2, "card.row5"]] as [diff, key]}
          {@const c = scenarioChances(diff, 0)}
          <tr><td>{t(key)}</td><td>{t("card.inSixths", { n: c.a })}</td><td>{t("card.inSixths", { n: c.b })}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>
{/if}

<section>
  <div class="section-head">
    <h2>{t("card.performances")}</h2>
    <span class="muted small">{t("card.recorded", { n: card.moves.length })}</span>
  </div>
  {#if card.moves.length}
    <ul class="rows">
      {#each card.moves as move (move.id)}<MoveRow {move} showSession showCard={false} />{/each}
    </ul>
  {:else}
    <p class="muted">{t("card.noPlays")}</p>
  {/if}
</section>

{#if data.related.length}
  <section>
    <div class="section-head">
      <h2>{t("card.related")}</h2>
      <span class="muted small">{t("card.relatedSub")}</span>
    </div>
    <ul class="card-grid">
      {#each data.related as r (r.id)}<CardTile card={r} note={t("card.shares", { tags: r.shared_tags })} />{/each}
    </ul>
  </section>
{/if}

{#if data.together.length}
  <section>
    <div class="section-head">
      <h2>{t("card.together")}</h2>
      <span class="muted small">{t("card.togetherSub")}</span>
    </div>
    <ul class="card-grid">
      {#each data.together as r (r.id)}<CardTile card={r} note={r.session_titles} />{/each}
    </ul>
  </section>
{/if}

<style>
  .stage { position: relative; }
  .frame { position: relative; }
  .frame .nav { position: absolute; top: 0; bottom: 0; width: 28%; border: 0; background: transparent; color: var(--paper); font-size: 2.4rem; cursor: pointer; display: flex; align-items: center; opacity: 0; transition: opacity 0.15s; }
  .frame .nav.prev { left: 0; justify-content: flex-start; padding-left: 0.6rem; background: linear-gradient(to right, rgb(0 0 0 / 0.35), transparent); }
  .frame .nav.next { right: 0; justify-content: flex-end; padding-right: 0.6rem; background: linear-gradient(to left, rgb(0 0 0 / 0.35), transparent); }
  .frame:hover .nav, .frame .nav:focus-visible { opacity: 1; }
  @media (hover: none) { .frame .nav { opacity: 0.85; } }
  .stage-caption { margin: 0.5rem 0 0; }
  .caption-fixed { line-height: 1.45; height: 2.9em; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.25rem 0.9rem; }
  .invite { max-width: var(--measure); margin: 0.5rem 0 1.25rem; }
  .invite p { margin: 0 0 0.35rem; }
  .art-profile { background: #f3f0e7; border-radius: 4px; padding: 0.75rem 1rem; margin: 1.25rem 0 0.75rem; max-width: var(--measure); }
  .art-profile .eyebrow { color: var(--ink); }
  .art-profile p { margin: 0 0 0.35rem; }
  .odds { border-collapse: collapse; margin-top: 1rem; font-size: var(--step--1); }
  .when, .outcomes-block { margin: 1.25rem 0 0.75rem; max-width: var(--measure); }
  .when .eyebrow, .outcomes-block .eyebrow { font-family: var(--sans); font-weight: 400; color: var(--ink); }
  .when p, .outcomes-block p { margin: 0 0 0.35rem; }
  .outcomes-block :global(.box) { margin-bottom: 0.75rem; }
  .when .odds { margin-top: 0.5rem; }
  .odds th, .odds td { text-align: left; padding: 0.3rem 1.25rem 0.3rem 0; border-bottom: 1px solid var(--rule); }
  .odds caption { text-align: left; padding-bottom: 0.4rem; }
  .thumbs { list-style: none; margin: 0.75rem 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .thumbs li { width: 3.6rem; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .thumb { padding: 0; border: 2px solid transparent; background: none; cursor: pointer; border-radius: 4px; display: block; width: 100%; }
  .thumb img { display: block; width: 100%; aspect-ratio: 2.5 / 3.5; object-fit: cover; border-radius: 3px; }
  .thumb.on { border-color: var(--accent); }
  .thumb:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .art-profile .vote { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin-top: 0.75rem; }
  .art-profile .vote .btn[aria-pressed="true"] { border-color: var(--accent); color: var(--accent); }
  .art-profile .art-body { height: 12.5rem; overflow-y: auto; overscroll-behavior: contain; scrollbar-gutter: stable; padding-right: 0.25rem; }
  .art-profile .art-body:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .art-profile .links { display: flex; gap: 1rem; align-items: center; height: 1.6rem; margin-top: 0.35rem; overflow: hidden; }
  .refs { margin: 1.25rem 0 2rem; max-width: var(--measure); }
  .refs p { margin: 0 0 0.35rem; }
  .ref-list { list-style: none; margin: 0 0 0.5rem; padding: 0; font-size: var(--step--1); max-height: 7.5rem; overflow-y: auto; }
  .ref-list li { display: flex; gap: 0.5rem; align-items: baseline; padding: 0.15rem 0; }
  .ref-list.mine { max-height: 5rem; }
  .refs .suggest summary { cursor: pointer; color: var(--muted); }
  .refs form { margin-top: 0.5rem; }
  .linklike { border: 0; background: none; padding: 0; font: inherit; color: var(--accent); text-decoration: underline; cursor: pointer; }
  .art-profile .more { margin: 0.25rem 0 0.5rem; }
  .art-profile .more summary { cursor: pointer; color: var(--muted); }
  .rights { font-size: var(--step--1); padding: 0.05rem 0.5rem; border-radius: 999px; border: 1px solid var(--rule); white-space: nowrap; }
  .rights.open { border-color: #5d7f5b; color: #3f6a3c; }
  .rights.expected { border-color: #5d7f5b; color: #3f6a3c; border-style: dashed; }
  .rights.pending { border-color: #b58b2a; color: #7a5c12; }
</style>
