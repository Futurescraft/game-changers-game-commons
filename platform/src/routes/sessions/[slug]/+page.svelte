<script>
  import { url } from "#lib/paths.js";
  import SessionViewer from "#lib/components/SessionViewer.svelte";
  import BookCard from "#lib/components/BookCard.svelte";
  import { sessionFileUrl, sessionLine } from "#lib/format.js";
  import { t } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  const s = $derived(data.session);
  const linkLabels = $derived({ event: t("sessions.linkEvent"), extras: t("sessions.linkExtras"), residency: t("sessions.linkResidency"), audio: t("sessions.linkAudio"), book: t("sessions.linkBook") });
  const format = (f) => t(`format.${f}`);
</script>

<svelte:head><title>{s.title} · Game-Changers Game Commons</title></svelte:head>

<p class="small"><a href={url("/sessions")}>{t("sessions.back")}</a></p>

<div class="page-head">
  <p class="eyebrow">{sessionLine(s, format)}</p>
  <h1>{s.title}</h1>
  {#if s.summary}<p class="lede">{s.summary}</p>{/if}
  {#if s.book}<BookCard book={s.book} />{/if}
  <p class="small"><a href={url(`/sessions/${s.slug}/review`)}>{t("sessions.review")}</a>{#if data.edition} · <a href={url(`/editions/${data.edition}`)}>{t("ed.browse")}</a>{/if}</p>
</div>

<SessionViewer session={s} />

<section>
  <div class="section-head"><h2>{t("sessions.board")}</h2><span class="muted small">{t("sessions.wedges", { n: s.board_size })}</span></div>
  <ul class="board-list">
    {#each s.wedges as w}
      <li>
        <strong>{w.buzzword_name}</strong>
        <a href={url(`/fields/${w.arena1}`)}>{w.arena1_name}</a><br />
        <a href={url(`/fields/${w.arena2}`)}>{w.arena2_name}</a>
      </li>
    {/each}
  </ul>
  {#if s.board_image}
    <img src={sessionFileUrl(s.slug, s.board_image)} alt={t("sessions.boardAlt", { title: s.title })} style="max-width: 100%; margin-top: 2rem" loading="lazy" />
  {/if}
</section>

<section>
  <div class="section-head"><h2>{t("sessions.teams")}</h2></div>
  <ul class="board-list">
    {#each s.teams as team}
      <li>
        <strong>{team.name}</strong>
        {team.players.join(", ")}
        {#if team.notes}<br /><span class="muted small">{team.notes}</span>{/if}
      </li>
    {/each}
  </ul>
</section>

{#if s.credits || Object.keys(s.links).length}
  <section>
    <div class="section-head"><h2>{t("sessions.credits")}</h2></div>
    <div class="prose">
      {#if s.credits}<p>{s.credits}</p>{/if}
    </div>
    <ul class="rows" style="max-width: 30rem">
      {#each Object.entries(s.links) as [key, url]}
        <li><a href={url} rel="noopener noreferrer">{linkLabels[key] ?? key}</a></li>
      {/each}
    </ul>
  </section>
{/if}
