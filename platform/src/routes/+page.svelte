<script>
  import { url } from "#lib/paths.js";
  import CardTile from "#lib/components/CardTile.svelte";
  import { sessionFileUrl, fileUrl } from "#lib/format.js";
  import { i18n, t } from "#lib/i18n/index.svelte.js";
  import { longDate, clock, listOf, FULL_DAY } from "#lib/i18n/dates.js";

  let { data } = $props();
  const lang = $derived(i18n.lang);
  const soonFull = $derived(data.soon ? longDate(data.soon.date, lang, FULL_DAY) : "");
  const soonTime = $derived(data.soon ? clock(data.soon.time, lang) : "");

  const start = $derived([
    { href: "/learn/pitch", key: "pitch" },
    { href: "/learn/game", key: "play" },
    { href: "/cards", key: "cards", n: data.stats.cards },
    { href: "/sessions", key: "sessions", n: data.stats.sessions },
    { href: "/make", key: "make" },
    { href: "/patronage", key: "patronage" },
    { href: "/shelf", key: "shelf" },
    { href: "/editions/loose-cards", key: "loose" },
    { href: "/branches", key: "branches" }
  ]);
</script>

<header class="intro">
  <h1>{t("home.h1")}</h1>
  <p class="lead">{t("home.lead")}</p>
</header>

<div class="front">
  <section aria-labelledby="start-h">
    <h2 id="start-h">{t("home.startH")}</h2>
    <ul class="start">
      {#each start as s (s.key)}
        <li><a href={url(s.href)}>{t(`home.s.${s.key}`)}</a><span class="muted">{t(`home.s.${s.key}.d`, { n: s.n ?? "" })}</span></li>
      {/each}
    </ul>
  </section>

  <aside aria-labelledby="soon-h">
    <h2 id="soon-h">{t("home.soonH")}</h2>
    <ol class="dates">
      {#if data.soon}
        <li id="soon">
          {#if data.soon.image}<img class="poster" src={fileUrl(data.soon.image)} alt={data.soon.image_alt} width="1467" height="768" loading="lazy" decoding="async" />{/if}
          <p class="when">{t("home.soonWhen", { when: soonFull, time: soonTime })}</p>
          <p><a href={url(`/program#${data.soon.id}`)}>{data.soon.title}</a>, {t("home.soonAt", { venue: data.soon.venue })}</p>
          {#if data.soon.edition}
            <p class="small muted">{t("home.soonNote")}<a href={url("/patronage")}>{t("home.soonPatronage")}</a>.</p>
          {:else if data.soon.blurb}
            <p class="small muted">{data.soon.blurb}</p>
          {/if}
        </li>
      {/if}
      {#if data.next}
        <li>
          <p class="when">{t("home.thenWhen")}</p>
          <p><a href={url("/program")}>{t("home.thenLink")}</a></p>
          <p class="small muted">{t("home.thenNote", { curators: listOf(data.next.curators, lang), host: listOf(data.next.host, lang), invited: listOf(data.next.invited, lang) })}</p>
        </li>
      {/if}
    </ol>
  </aside>
</div>

<section>
  <div class="section-head">
    <h2>{t("home.cardsH")}</h2>
    <a href={url("/cards")}>{t("home.allCards")}</a>
  </div>
  <ul class="card-row">
    {#each data.featured as card}<CardTile {card} />{/each}
  </ul>
</section>

<section>
  <div class="section-head">
    <h2>{t("home.sessions")}</h2>
    <a href={url("/sessions")}>{t("home.allSessions")}</a>
  </div>
  <ul class="rows">
    {#each data.sessions as s}
      <li class="session-row">
        {#if s.event_image}<img src={sessionFileUrl(s.slug, s.event_image)} alt="" loading="lazy" />{:else}<div></div>{/if}
        <div>
          <h3><a href={url(`/sessions/${s.slug}`)}>{s.title}</a></h3>
          <p class="muted small">{s.date} · {s.location}</p>
          <p class="prose">{s.blurb || s.summary}</p>
        </div>
      </li>
    {/each}
  </ul>
</section>

<style>
  .intro { margin-bottom: 3rem; max-width: 52rem; }
  .lead { font-family: var(--serif); font-size: var(--lede); line-height: 1.55; margin: 1rem 0 0; }

  .front { display: grid; grid-template-columns: minmax(0, 1fr) 21rem; gap: 4rem; align-items: start; margin-bottom: 4rem; }
  .front h2 { font-size: var(--h2); border-bottom: 1px solid var(--ink); padding-bottom: 0.4rem; margin-bottom: 0.25rem; }
  @media (max-width: 52rem) { .front { grid-template-columns: minmax(0, 1fr); gap: 3rem; } }

  .start { list-style: none; margin: 0; padding: 0; }
  .start li { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: 0.25rem 1.5rem; padding: 0.7rem 0; border-bottom: 1px solid var(--rule); }
  .start a { font-family: var(--serif); font-size: 1.0625rem; }
  @media (max-width: 40rem) { .start li { grid-template-columns: minmax(0, 1fr); padding: 0.85rem 0; } }

  .dates { list-style: none; margin: 0; padding: 0; }
  .dates li { padding: 0.9rem 0; border-bottom: 1px solid var(--rule); }
  .dates p { margin: 0 0 0.25rem; }
  .dates .when { font-size: var(--step--1); letter-spacing: 0.04em; color: var(--muted); }
  .dates .poster { display: block; width: 100%; height: auto; aspect-ratio: 1467 / 768; margin: 0 0 0.75rem; background: var(--rule); }

  .card-row { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1.75rem 1.25rem; }
  @media (max-width: 62rem) { .card-row { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 30rem) { .card-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
