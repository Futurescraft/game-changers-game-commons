<script>
  import { url, unbase, STATIC, BUILD_LANG, OFFERED_LANGS, pageInLang } from "#lib/paths.js";
  import { COOKIE, isLang } from "#lib/i18n/languages.js";
  import "@fontsource-variable/source-serif-4";
  import "@fontsource-variable/inter";
  import "../app.css";
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { governance } from "#lib/local/governance.svelte.js";
  import { notice } from "#lib/local/notice.svelte.js";
  import { i18n, t } from "#lib/i18n/index.svelte.js";
  import LanguageSwitch from "#lib/components/LanguageSwitch.svelte";

  let { data, children } = $props();

  // Set before anything renders so the server and the first client render agree, then follow later changes.
  i18n.set(data.lang);
  $effect.pre(() => i18n.set(data.lang));

  const links = [
    { href: "/learn", key: "nav.learn" },
    { href: "/program", key: "nav.program" },
    { href: "/cards", key: "nav.cards", also: ["/shelf", "/editions/loose-cards"] },
    { href: "/fields", key: "nav.fields" },
    { href: "/players", key: "nav.players" },
    { href: "/sessions", key: "nav.sessions" },
    { href: "/make", key: "nav.make" },
    { href: "/play", key: "nav.play" },
    { href: "/dao", key: "nav.dao" },
    { href: "/patronage", key: "nav.patronage" },
    { href: "/shop", key: "nav.shop" },
    { href: "/me", key: "nav.me" }
  ];

  const current = (link) => {
    const here = unbase(page.url.pathname);
    return [link.href, ...(link.also ?? [])].some((href) => here === href || here.startsWith(`${href}/`));
  };

  let menuOpen = $state(false);
  // Close the phone menu whenever the page changes.
  $effect(() => { page.url.pathname; menuOpen = false; });

  onMount(() => {
    workspace.loadAll();
    governance.load();
    // A visitor who chose another language before is taken to that copy of the static site.
    if (STATIC) {
      const saved = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`))?.split("=")[1];
      if (isLang(saved) && OFFERED_LANGS.includes(saved) && saved !== BUILD_LANG) location.replace(pageInLang(saved, { pathname: page.url.pathname, search: location.search, hash: location.hash }));
    }
  });
</script>

<svelte:head>
  <title>Game-Changers Game Commons</title>
</svelte:head>

<header class="site-header">
  <div class="wrap">
    <a class="wordmark" href={url("/")}>Game-Changers <span>Game Commons</span></a>
    <button type="button" class="menu-toggle" aria-expanded={menuOpen} aria-controls="site-nav" onclick={() => (menuOpen = !menuOpen)}>{t("nav.menu")}</button>
    <nav id="site-nav" class="site-nav" class:open={menuOpen} aria-label={t("nav.primary")}>
      {#each links as link}
        <a href={url(link.href)} aria-current={current(link) ? "page" : undefined}>{t(link.key)}</a>
      {/each}
      <LanguageSwitch />
    </nav>
  </div>
</header>

<main class="wrap">
  {@render children()}
</main>

{#if notice.text}
  <div class="toast" role="status">
    <span>{notice.text}</span>
    <button type="button" onclick={() => notice.clear()} aria-label={t("toast.dismiss")}>×</button>
  </div>
{/if}

<footer class="site-footer">
  <div class="wrap">
    <p>{t("footer.licenceBefore")}<a href={url("/learn/license")}>{t("footer.licenceLink")}</a>{t("footer.licenceAfter")}</p>
    <p>{t("footer.creditBefore")}<a href="https://webresidencies.akademie-solitude.de/game-changers-the-game" rel="noopener noreferrer">{t("footer.creditLink")}</a>{t("footer.creditAfter")}</p>
  </div>
</footer>
