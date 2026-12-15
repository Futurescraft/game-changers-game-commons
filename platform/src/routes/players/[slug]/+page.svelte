<script>
  import { url } from "#lib/paths.js";
  import MoveRow from "#lib/components/MoveRow.svelte";
  import Avatar from "#lib/components/Avatar.svelte";
  import { t, tn } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  const p = $derived(data.player);
  const profile = $derived(data.profile);
</script>

<svelte:head><title>{p.name} · Game-Changers Game Commons</title></svelte:head>

<p class="small"><a href={url("/players")}>{t("players.back")}</a></p>

<div class="page-head">
  <p class="eyebrow">{t("players.eyebrow")}</p>
  <div class="who">
    <Avatar name={p.name} image={profile?.image} size={4} />
    <div>
      <h1>{p.name}</h1>
      <p class="muted">
        {tn("players.sessions", p.sessions.length)} · {tn("players.moves", p.moves.length)}{#if p.avg_score != null}{t("players.average", { n: p.avg_score })}{/if}
      </p>
    </div>
  </div>
</div>

{#if profile && (profile.bio || profile.statement || profile.plays_as || profile.links.length)}
  <section class="profile">
    {#if profile.bio}<p class="prose">{profile.bio}</p>{/if}
    {#if profile.plays_as}<p class="small"><strong>{t("players.playsAs")}</strong> {profile.plays_as}</p>{/if}
    {#if profile.statement}
      <blockquote>
        {profile.statement}
        {#if profile.statement_source}<footer>{profile.statement_source}</footer>{/if}
      </blockquote>
    {/if}
    {#if profile.links.length}
      <p class="small">{#each profile.links as l, i}<a href={l.url} rel="noopener noreferrer">{l.label}</a>{i < profile.links.length - 1 ? " · " : ""}{/each}</p>
    {/if}
  </section>
{/if}

<section>
  <div class="section-head"><h2>{t("players.sessionsH")}</h2></div>
  <ul class="rows">
    {#each p.sessions as s}
      <li><a href={url(`/sessions/${s.slug}`)}>{s.title}</a> <span class="muted">{t("players.playedFor", { date: s.date, team: s.team_name })}</span></li>
    {/each}
  </ul>
</section>

<section>
  <div class="section-head"><h2>{t("players.movesH")}</h2></div>
  {#if p.moves.length}
    <ul class="rows">
      {#each p.moves as move (move.id)}<MoveRow {move} showSession />{/each}
    </ul>
  {:else}
    <p class="muted">{t("players.noMoves")}</p>
  {/if}
</section>

<style>
  .who { display: flex; align-items: center; gap: 1.25rem; }
  .who h1 { margin: 0; }
  .who p { margin: 0.25rem 0 0; }
  .profile { margin-bottom: 2.5rem; max-width: var(--measure); }
  .profile blockquote { margin: 1rem 0; padding-left: 1rem; border-left: 3px solid var(--rule); font-family: var(--serif); }
  .profile blockquote footer { font: var(--step--1) var(--sans); color: var(--muted); margin-top: 0.5rem; }
</style>
