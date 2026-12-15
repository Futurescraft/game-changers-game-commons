<script>
  import { url } from "#lib/paths.js";
  import { t } from "#lib/i18n/index.svelte.js";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { needsServer } from "#lib/local/notice.svelte.js";

  let { data } = $props();
  const proposals = $derived(workspace.cards.items.filter((c) => c.mechanic_proposal));
</script>

<svelte:head><title>{t("wc.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("wc.title")}</h1>
  <p class="lede">{t("wc.lede")}</p>
</div>

<p class="notice">{t("wc.always")}</p>

{#each Object.entries(data.groups) as [gid, label] (gid)}
  <section id={gid}>
    <div class="section-head"><h2>{label}</h2></div>
    <ul class="plain-list">
      {#each data.mechanics.filter((m) => m.group === gid) as m (m.id)}
        <li id={m.id}>
          <h3>{m.name} <span class="muted small">{m.summary}</span> <span class="muted small">· {m.status === "enforced" ? t("wc.applied") : t("wc.reminder")}</span></h3>
          <p>{m.example}</p>
          {#if m.versions.length}
            <details class="small more">
              <summary>{t("wc.versions", { n: m.versions.length })}</summary>
              <ul class="plain-list">{#each m.versions as v (v.id)}<li><strong>{v.label}.</strong> {v.rule}</li>{/each}</ul>
            </details>
          {/if}
          <p class="small muted">{m.why}</p>
          {#if m.defaultFor.length}<p class="small">{t("wc.defaultFor")} {#each m.defaultFor as c, i (c.id)}<a href={url(`/cards/${c.id}`)}>{c.title}</a>{i < m.defaultFor.length - 1 ? ", " : "."}{/each}</p>{/if}
          {#if m.optionFor.length}<p class="small muted">{t("wc.optionFor")} {#each m.optionFor as c, i (c.id)}<a href={url(`/cards/${c.id}`)}>{c.title}</a>{i < m.optionFor.length - 1 ? ", " : "."}{/each}</p>{/if}
          {#if m.numbers.length}<p class="small muted">{t("wc.numbers")} {m.numbers.map((n) => `${n.name} ${n.range}`).join(", ")}.</p>{/if}
        </li>
      {/each}
    </ul>
  </section>
{/each}

<section id="proposed">
  <div class="section-head"><h2>{t("wc.propH")}</h2><span class="muted small">{t("wc.propSub")}</span></div>
  {#if proposals.length}
    <ul class="plain-list">
      {#each proposals as c (c.id)}
        <li>
          <h3>{c.title} <span class="muted small">{c.submission?.status ? `· ${c.submission.status}` : `· ${t("wc.propDraft")}`}</span></h3>
          <p>{c.mechanic_proposal}</p>
          {#if c.in_game_effect}<p class="small muted">{t("wc.propEffect", { text: c.in_game_effect })}</p>{/if}
          <p class="actions">
            <button type="button" class="btn" onclick={() => needsServer(t("wc.propServer"))}>{t("wc.propAccept")}</button>
            <button type="button" class="btn" onclick={() => needsServer(t("wc.propServer"))}>{t("wc.propAsk")}</button>
            <button type="button" class="btn" onclick={() => needsServer(t("wc.propServer"))}>{t("wc.propDecline")}</button>
          </p>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="small muted">{t("wc.propNone")}</p>
  {/if}
</section>

<p class="small muted">{t("wc.status")} <a href={url("/make/card")}>{t("wc.make")}</a></p>
