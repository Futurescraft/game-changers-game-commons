<script>
  import { url, unbase } from "#lib/paths.js";
  import { page } from "$app/state";
  import { t } from "#lib/i18n/index.svelte.js";

  let { children } = $props();

  const tools = $derived([
    { href: "/make/card", label: t("make.card") },
    { href: "/make/deck", label: t("make.deck") },
    { href: "/make/board", label: t("make.board") },
    { href: "/make/edition", label: t("make.edition") }
  ]);
</script>

<nav class="filters subnav" aria-label={t("make.builders")}>
  {#each tools as tool}
    <a href={url(tool.href)} aria-current={unbase(page.url.pathname) === tool.href}>{tool.label}</a>
  {/each}
</nav>

<p class="notice" style="margin-bottom: 2rem">
  {t("make.noticeBefore")}<a href={url("/me")}>{t("nav.me")}</a>{t("make.noticeAfter")}
</p>

{@render children()}
