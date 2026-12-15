<script>
  import { url } from "#lib/paths.js";
  import { fileUrl, sessionFileUrl, sessionLine } from "#lib/format.js";
  import { t, i18n } from "#lib/i18n/index.svelte.js";
  import { listOf } from "#lib/i18n/dates.js";

  let { data } = $props();
  const format = (f) => t(`format.${f}`);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthName = (d) => (d.length > 4 ? `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : d);
</script>

<svelte:head><title>{t("sessions.title")} · Game-Changers Game Commons</title></svelte:head>
<div class="page-head">
  <h1>{t("sessions.title")}</h1>
  <p class="lede">{t("sessions.lede")}</p>
</div>

<ul class="rows">
  {#each data.sessions as s (s.slug)}
    <li class="session-row">
      {#if s.event_image}<img src={sessionFileUrl(s.slug, s.event_image)} alt="" loading="lazy" />{:else}<div></div>{/if}
      <div>
        <h2><a href={url(`/sessions/${s.slug}`)}>{s.title}</a></h2>
        <p class="muted small">{sessionLine(s, format)} · {t("sessions.wedges", { n: s.board_size })}</p>
        <p class="prose">{s.blurb || s.summary}</p>
        <p class="muted small">{t("sessions.moveCount", { moves: s.move_count, timed: s.timed_count })}</p>
      </div>
    </li>
  {/each}
</ul>

{#snippet editionRows(list)}
  <ul class="rows">
    {#each list as b (b.id)}
      <li class="session-row">
        {#if b.image}<img class:cover={b.cover} src={fileUrl(b.image)} alt={b.cover ? t("book.coverAlt", { title: b.book.title }) : ""} loading="lazy" />{:else}<div></div>{/if}
        <div>
          <h3><a href={url(`/editions/${b.id}`)}>{b.title}</a></h3>
          {#if b.book}<p class="book">{t("sessions.ongoingBook")} <cite>{b.book.title}: {b.book.subtitle}</cite>. {t("book.by", { authors: listOf(b.book.authors, i18n.lang) })} ({b.book.publisher}, {b.book.year}).</p>{/if}
          <p class="muted small">{b.partner} · {b.status}</p>
          <p class="prose">{b.why}</p>
          <p class="small">
            <a href={url(`/editions/${b.id}`)}>{t("sessions.ongoingEdition")}</a> ·
            <a href={url(`/branches#${b.id}`)}>{t("sessions.ongoingBranch")}</a>
            {#each b.links as l (l.url)}{" · "}<a href={l.url} rel="noopener noreferrer">{l.label}</a>{/each}
          </p>
        </div>
      </li>
    {/each}
  </ul>
{/snippet}

{#if data.ongoing.length}
  <section id="ongoing" class="ongoing">
    <h2>{t("sessions.ongoingTitle")}</h2>
    <p class="muted">{t("sessions.ongoingLede")}</p>
    {@render editionRows(data.ongoing)}
  </section>
{/if}

{#if data.forEvent.length}
  <section id="for-event" class="ongoing">
    <h2>{t("sessions.forEventTitle")}</h2>
    <p class="muted">{t("sessions.forEventLede")}</p>
    {@render editionRows(data.forEvent)}
  </section>
{/if}

<section id="past" class="past">
  <h2>{t("sessions.pastTitle")}</h2>
  <p class="muted">{t("sessions.pastLede", { n: data.past.total })}</p>

  {#if data.past.next.length}
    <div class="year"><h3>{t("sessions.nextTitle")}</h3>
    <ul class="plain-list">
      {#each data.past.next as e (e.id)}
        <li>{#if e.link}<a href={e.link} rel="noopener noreferrer">{e.name}</a>{:else}{e.name}{/if} <span class="muted small">{e.place}{e.date ? `, ${monthName(e.date)}` : ""}</span>{#if e.note}<span class="muted small"> · {e.note}</span>{/if}</li>
      {/each}
    </ul></div>
  {/if}

  {#each data.past.years as y (y.year)}
    <div class="year"><h3>{y.year}</h3>
    <ul class="plain-list">
      {#each y.events as e (e.id)}
        <li>{#if e.link}<a href={e.link} rel="noopener noreferrer">{e.name}</a>{:else}{e.name}{/if} <span class="muted small">{e.place}{e.date && e.date.length > 4 ? `, ${monthName(e.date)}` : ""}</span>{#if e.note}<span class="muted small"> · {e.note}</span>{/if}{#if e.edition_title}<span class="small"> · {t("sessions.pastEdition")} <a href={url(`/editions/${e.edition}`)}>{e.edition_title}</a></span>{/if}</li>
      {/each}
    </ul></div>
  {/each}

</section>

<style>
  .ongoing { margin-top: 3rem; }
  .ongoing > h2 { margin: 0 0 0.4rem; }
  .ongoing > p { margin: 0 0 1rem; }
  .ongoing h3 { margin: 0; font-size: var(--step-1); }
  .ongoing img.cover { object-position: center bottom; }
  .ongoing .book { margin: 0.2rem 0 0; font-size: var(--step--1); }
  .ongoing .book cite { font-family: var(--serif); font-weight: 600; }
  .past { margin-top: 3rem; }
  .past h2 { margin: 0 0 0.4rem; }
  .past > p { margin: 0 0 1rem; }
  .year { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 0 1rem; border-top: 1px solid var(--rule); padding: 0.55rem 0; }
  .past h3 { margin: 0; font-size: var(--step-0); }
  .plain-list { margin: 0; padding: 0; list-style: none; columns: 2 18rem; column-gap: 2rem; }
  .plain-list li { margin-bottom: 0.2rem; break-inside: avoid; font-size: var(--step--1); }
  @media (max-width: 40rem) { .year { grid-template-columns: minmax(0, 1fr); } }
</style>
