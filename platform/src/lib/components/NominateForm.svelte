<script>
  import { governance } from "#lib/local/governance.svelte.js";
  import { t } from "#lib/i18n/index.svelte.js";

  // `players` are the names that have already played, `email` is where moderators get nominations (none in the prototype).
  let { players = [], email = null } = $props();

  const blank = () => ({ name: "", note: "", series: "monthly", side: "either" });
  let nomination = $state(blank());
  let error = $state("");
  let sentTo = $state("");

  function submit(event) {
    event.preventDefault();
    error = "";
    sentTo = "";
    const name = nomination.name.trim().toLowerCase();
    if (players.some((p) => p.toLowerCase() === name)) {
      error = t("nom.played");
      return;
    }
    const problem = governance.nominate($state.snapshot(nomination));
    if (problem) {
      error = problem;
      return;
    }
    sentTo = nomination.name.trim();
    nomination = blank();
  }

  const mailto = $derived(
    email && sentTo ? `mailto:${email}?subject=${encodeURIComponent(t("nom.subject", { name: sentTo }))}` : null
  );
</script>

<form class="nominate" onsubmit={submit}>
  <div class="field"><label for="nom-name">{t("nom.who")}</label><input id="nom-name" type="text" maxlength="80" bind:value={nomination.name} /></div>
  <div class="field">
    <label for="nom-series">{t("nom.for")}</label>
    <select id="nom-series" bind:value={nomination.series}>
      <option value="monthly">{t("nom.monthly")}</option>
      <option value="any">{t("nom.any")}</option>
    </select>
  </div>
  <div class="field">
    <label for="nom-side">{t("nom.side")}</label>
    <select id="nom-side" bind:value={nomination.side}>
      <option value="either">{t("nom.either")}</option>
      <option value="capitalism">{t("nom.capitalism")}</option>
      <option value="commonism">{t("nom.commonism")}</option>
    </select>
  </div>
  <div class="field wide"><label for="nom-note">{t("nom.why")}</label><textarea id="nom-note" rows="2" maxlength="300" bind:value={nomination.note}></textarea></div>
  <div class="actions wide">
    <button class="btn primary" type="submit">{t("nom.submit")}</button>
    {#if error}<span class="status" style="color: var(--side-second)" role="alert">{error}</span>{/if}
    {#if sentTo}
      <span class="status" role="status">{t("nom.sent", { name: sentTo })}{#if mailto} <a href={mailto}>{t("nom.email")}</a>.{/if}</span>
    {/if}
  </div>
  <p class="hint wide">{t("nom.hint")}</p>
</form>

<style>
  .nominate { display: grid; grid-template-columns: 1.4fr 1.4fr 1fr; gap: 0 1rem; align-items: start; max-width: 46rem; }
  .wide { grid-column: 1 / -1; }
  @media (max-width: 40rem) { .nominate { grid-template-columns: 1fr; } }
</style>
