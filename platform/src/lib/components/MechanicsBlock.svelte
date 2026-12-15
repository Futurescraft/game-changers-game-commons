<script>
  import { url } from "#lib/paths.js";
  import { t } from "#lib/i18n/index.svelte.js";

  // What a wildcard does to the game: the default effect with its rule, then the other effects a table could choose.
  let { effects } = $props();
  const d = $derived(effects.default);
</script>

<section class="mechanics" aria-labelledby="mechanics-h">
  <h2 id="mechanics-h" class="eyebrow">{t("card.effectsH")}</h2>
  <p class="name"><strong>{d.mechanic}</strong> <span class="muted small">{d.group} · {t(d.status === "enforced" ? "wc.applied" : "wc.reminder")}</span></p>
  <p class="rule">{d.rule}</p>
  <p class="why muted small">{t(d.whyCard ? "mech.whyFits" : "mech.whyAbout")} {d.why}</p>
  {#if effects.candidates.length}
    <h3 class="others">{t("card.effectsOthers")}</h3>
    <ul class="options">
      {#each effects.candidates as c}
        <li><strong>{c.mechanic}.</strong> {c.text} <span class="muted">{c.why}</span></li>
      {/each}
    </ul>
  {/if}
  <p class="muted small hint">{t("card.effectsHintBefore")}<a href={url("/wildcards")}>{t("card.effectsHintLink")}</a>{t("card.effectsHintAfter")}</p>
</section>

<style>
  .mechanics { background: #f3f0e7; border-radius: 4px; padding: 0.75rem 1rem; margin: 1.25rem 0 0.75rem; max-width: var(--measure); }
  .mechanics p { margin: 0 0 0.35rem; }
  .eyebrow { color: var(--ink); font-family: var(--sans); font-weight: 400; }
  .name { font-family: var(--serif); font-size: 1rem; }
  .rule { font-size: 0.9rem; }
  .why { line-height: 1.45; }
  .others { font: 600 0.9rem / 1.3 var(--serif); margin: 1rem 0 0.4rem; padding-top: 0.75rem; border-top: 1px solid var(--rule); }
  .options { list-style: none; margin: 0 0 0.75rem; padding: 0; font-size: 0.9rem; line-height: 1.45; }
  .options li { padding: 0.35rem 0; }
  .hint { margin: 0; }
</style>
