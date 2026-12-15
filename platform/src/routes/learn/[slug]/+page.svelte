<script>
  import { url } from "#lib/paths.js";
  import { i18n, t } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  const page = $derived(data.page);

  // The contents link of the section being read is the last heading that has reached the top of the window.
  let active = $state("");
  $effect(() => {
    const ids = page.toc.map((h) => h.id);
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      }
      if (ids.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = ids[ids.length - 1];
      active = current;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  });
</script>

<svelte:head><title>{page.title} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <p class="eyebrow">{t("learn.eyebrow")}</p>
  <h1>{page.title}</h1>
  {#if page.summary}<p class="lede">{page.summary}</p>{/if}
  {#if page.translation}<p class="fine">{t("learn.machine")}</p>{#if page.stale}<p class="fine">{t("learn.stale")}</p>{/if}{:else if i18n.lang !== "en"}<p class="fine">{t("learn.untranslated")}</p>{/if}
</div>

<nav class="learn-tabs" aria-label={t("learn.tabs")}>
  {#each data.tabs as tab (tab.slug)}
    <a href={url(`/learn/${tab.slug}`)} data-label={tab.tab} aria-current={tab.slug === page.slug ? "page" : undefined}>{tab.tab}</a>
  {/each}
</nav>

<div class="learn">
  {#if page.toc.length > 2}
    <aside class="toc" aria-label={t("learn.toc")}>
      <p class="eyebrow">{t("learn.toc")}</p>
      <ol>
        {#each page.toc as h (h.id)}<li><a href={`#${h.id}`} data-label={h.text} aria-current={active === h.id ? "location" : undefined}>{h.text}</a></li>{/each}
      </ol>
    </aside>
  {/if}
  <article class="doc">{@html page.html}</article>
</div>

<style>
  .learn-tabs { display: flex; flex-wrap: wrap; gap: 0.25rem 1.1rem; border-bottom: 1px solid var(--rule); margin-bottom: 2.5rem; font-size: 0.875rem; }
  .learn-tabs a { display: inline-block; padding: 0.6rem 0; color: var(--muted); text-decoration: none; border-bottom: 2px solid transparent; margin-bottom: -1px; white-space: nowrap; }
  /* The bold label is laid out invisibly, so the tab keeps its width when it becomes the current one. */
  .learn-tabs a::after { content: attr(data-label); display: block; height: 0; overflow: hidden; visibility: hidden; font-weight: 600; }
  .learn-tabs a:hover { color: var(--ink); }
  .learn-tabs a[aria-current="page"] { color: var(--ink); border-bottom-color: var(--ink); font-weight: 600; }
  @media (max-width: 52rem) { .learn-tabs { flex-wrap: nowrap; overflow-x: auto; } }
  .learn { display: grid; grid-template-columns: 14rem minmax(0, 1fr); gap: 3rem; align-items: start; }
  .learn:not(:has(.toc)) { grid-template-columns: minmax(0, 1fr); }
  .toc { position: sticky; top: 1.5rem; font-size: var(--step--1); }
  .toc ol { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
  .toc a { color: var(--muted); text-decoration: none; }
  /* The bold label is laid out invisibly, so a link keeps its width and wrapping when it turns bold. */
  .toc a::after { content: attr(data-label); display: block; height: 0; overflow: hidden; visibility: hidden; font-weight: 600; }
  .toc a:hover, .toc a[aria-current="location"] { color: var(--ink); font-weight: 600; }
  @media (max-width: 52rem) {
    .learn { grid-template-columns: 1fr; gap: 1.5rem; }
    .toc { position: static; }
  }
  .doc { max-width: var(--measure); font-family: var(--serif); font-size: 1.0625rem; line-height: 1.65; }
  .doc :global(h2) { font-size: var(--h2); margin: 3rem 0 0.75rem; scroll-margin-top: 1.5rem; }
  .doc :global(h2:first-child) { margin-top: 0; }
  .doc :global(h3) { font-size: var(--h3); margin: 2rem 0 0.5rem; }
  .doc :global(p), .doc :global(ul), .doc :global(ol) { margin: 0 0 1.1rem; }
  .doc :global(ul), .doc :global(ol) { padding-left: 1.4rem; }
  .doc :global(li) { margin-bottom: 0.4rem; }
  .doc :global(a) { text-underline-offset: 0.15em; }
  .doc :global(table) { width: 100%; border-collapse: collapse; margin: 1.25rem 0 1.75rem; font-family: var(--sans); font-size: var(--step--1); line-height: 1.4; }
  .doc :global(th), .doc :global(td) { text-align: left; padding: 0.55rem 0.75rem 0.55rem 0; border-bottom: 1px solid var(--rule); vertical-align: top; }
  .doc :global(th) { font-weight: 600; color: var(--muted); }
  .doc :global(em) { font-style: italic; }
</style>
