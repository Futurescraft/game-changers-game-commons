<script>
  import { invalidateAll } from "$app/navigation";
  import { page } from "$app/state";
  import { LANGS, COOKIE, htmlLang } from "#lib/i18n/languages.js";
  import { i18n, t } from "#lib/i18n/index.svelte.js";
  import { STATIC, OFFERED_LANGS, pageInLang } from "#lib/paths.js";

  const offered = STATIC ? LANGS.filter((l) => OFFERED_LANGS.includes(l.code)) : LANGS;

  async function choose(event) {
    const code = event.currentTarget.value;
    document.cookie = `${COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
    // The static site has one copy per language, so choosing means going to the same page in the other copy.
    if (STATIC) {
      location.assign(pageInLang(code, { pathname: page.url.pathname, search: location.search, hash: location.hash }));
      return;
    }
    document.documentElement.lang = htmlLang(code);
    i18n.set(code);
    await invalidateAll();
  }
</script>

<label class="lang">
  <span class="visually-hidden">{t("lang.label")}</span>
  <select value={i18n.lang} onchange={choose}>
    {#each offered as l (l.code)}<option value={l.code}>{l.native}</option>{/each}
  </select>
</label>

<style>
  .lang select { font: inherit; font-size: var(--step--1); background: transparent; border: 1px solid var(--rule); border-radius: 4px; padding: 0.2rem 0.4rem; color: var(--ink); }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
