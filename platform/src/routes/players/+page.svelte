<script>
  import { url } from "#lib/paths.js";
  import Avatar from "#lib/components/Avatar.svelte";
  import NominateForm from "#lib/components/NominateForm.svelte";
  import { governance } from "#lib/local/governance.svelte.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  let order = $state("name");
  const byName = (a, b) => a.name.localeCompare(b.name);
  const players = $derived(
    [...data.players].sort(order === "score" ? (a, b) => (b.avg_score ?? -1) - (a.avg_score ?? -1) || byName(a, b) : byName)
  );
</script>

<svelte:head><title>{t("players.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("players.title")}</h1>
  <p class="lede">{t("players.lede")}</p>
</div>

<nav class="jump small" aria-label={t("players.jumpAria")}>
  <a href="#players">{t("players.hPlayers")}</a>
  <a href="#curators">{t("players.hCurators")}</a>
  <a href="#facilitation">{t("players.hFacilitation")}</a>
  <a href="#translation">{t("players.hTranslation")}</a>
</nav>

<h2 id="players" class="sec">{t("players.hPlayers")}</h2>
<p class="muted small">{t("players.playersNote")}</p>

<details class="nominate-box">
  <summary>{t("players.nominate")}{governance.nominations.length ? t("players.nominateSoFar", { n: governance.nominations.length }) : ""}</summary>
  <NominateForm players={data.players.map((p) => p.name)} email={data.moderationEmail} />
  {#if governance.nominations.length}<p class="small"><a href={url("/dao")}>{t("players.seeVote")}</a></p>{/if}
</details>

<div class="segmented" role="group" aria-label={t("players.sortAria")}>
  <button type="button" aria-pressed={order === "name"} onclick={() => (order = "name")}>{t("players.alpha")}</button>
  <button type="button" aria-pressed={order === "score"} onclick={() => (order = "score")}>{t("players.byScore")}</button>
</div>

<div class="row-grid list-head muted small" aria-hidden="true">
  <span>{t("players.colPlayer")}</span>
  <span class="score">{t("players.colScore")}</span>
</div>
<ul class="rows players-list">
  {#each players as p (p.slug)}
    <li class="row-grid">
      <div class="who">
        <Avatar name={p.name} image={p.image} />
        <div>
          <h3><a href={url(`/players/${p.slug}`)}>{p.name}</a></h3>
          <p class="muted small meta-line" style="margin: 0.15rem 0 0">
            {tn("players.sessions", p.sessions)} · {tn("players.moves", p.moves)}{p.bio ? ` · ${p.bio}` : ""}
          </p>
        </div>
      </div>
      <span class="score" aria-label={p.avg_score != null ? t("players.avgAria", { n: p.avg_score }) : t("players.noScore")}>{p.avg_score ?? "–"}</span>
    </li>
  {/each}
</ul>

<h2 id="curators" class="sec">{t("players.hCurators")}</h2>
<p class="muted small">{t("players.curatorsNote")} <a href={url("/program")}>{t("players.seeProgram")}</a></p>
<ul class="profiles">
  {#each data.curators as c (c.id)}
    <li>
      <div class="who"><Avatar name={c.name} /><div><h4>{c.name}</h4><p class="muted small">{c.kind === "organisation" ? t("prog.organisation") : t("prog.person")}{c.place ? ` · ${c.place}` : ""}</p></div></div>
      <p class="small"><span class={`chip ${c.status}`}>{c.status === "confirmed" ? t("prog.statusConfirmed") : c.status === "proposed" ? t("prog.statusProposed") : t("prog.statusPossible")}</span> {c.role}</p>
      <p class="small">{c.bio}</p>
      {#if c.links.length}<p class="small">{#each c.links as l, i}{#if i}, {/if}<a href={l.url} rel="noopener noreferrer">{l.label}</a>{/each}</p>{/if}
    </li>
  {/each}
</ul>

<h2 id="facilitation" class="sec">{t("players.hFacilitation")}</h2>
<p class="muted small">{t("players.facilitationNote")}</p>
<h3>{t("players.hFacilitators")}</h3>
<ul class="profiles">
  {#each data.people.facilitators as f (f.id)}
    <li><div class="who"><Avatar name={f.name} /><div><h4>{f.name}</h4></div></div><p class="small">{f.note}</p></li>
  {/each}
</ul>
<h3 style="margin-top: 1.5rem">{t("players.hCommentators")}</h3>
{#if data.people.commentators.length}
  <ul class="profiles">
    {#each data.people.commentators as f (f.id)}
      <li><div class="who"><Avatar name={f.name} /><div><h4>{f.name}</h4></div></div><p class="small">{f.note}</p></li>
    {/each}
  </ul>
{:else}
  <p class="muted small">{t("players.commentatorsNone")}</p>
{/if}

<h2 id="translation" class="sec">{t("players.hTranslation")}</h2>
<p class="muted small">{t("players.translationNote")}</p>
<ul class="profiles">
  {#each data.people.translation_verifiers as v (v.id)}
    <li><div class="who"><Avatar name={v.name} /><div><h4>{v.name}</h4><p class="muted small">{t(`players.lang.${v.language}`)}</p></div></div></li>
  {/each}
</ul>

<style>
  .players-list > li { padding: 0.5rem 0; }
  .players-list h3 { margin: 0; font-size: var(--step-0); }
  .meta-line { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .jump { display: flex; flex-wrap: wrap; gap: 0.4rem 1.25rem; margin-bottom: 2rem; }
  .sec { margin: 3rem 0 0.5rem; border-bottom: 1px solid var(--ink); padding-bottom: 0.4rem; }
  #players.sec { margin-top: 0; }
  .profiles { list-style: none; padding: 0; margin: 1rem 0 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr)); gap: 1rem; }
  .profiles li { border-top: 1px solid var(--ink); padding-top: 0.75rem; display: grid; gap: 0.35rem; align-content: start; }
  .profiles h4 { margin: 0; }
  .profiles p { margin: 0; }
  .chip { font-size: var(--step--1); border: 1px solid var(--rule); padding: 0 0.4rem; border-radius: 999px; color: var(--muted); font-weight: 400; white-space: nowrap; }
  .chip.confirmed { border-color: var(--ink); color: var(--ink); }
  .nominate-box { margin-bottom: 1.75rem; }
  .nominate-box summary { cursor: pointer; color: var(--accent); width: fit-content; margin-bottom: 1rem; }
  .row-grid { display: grid; grid-template-columns: 1fr 9rem; gap: 1rem; align-items: center; }
  .list-head { padding-bottom: 0.4rem; text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.7rem; }
  .who { display: flex; align-items: center; gap: 0.9rem; }
  .who h3 { margin: 0; }
  .score { text-align: right; font-family: var(--serif); font-size: var(--step-1); font-variant-numeric: tabular-nums; }
  .list-head .score { font: inherit; }
</style>
