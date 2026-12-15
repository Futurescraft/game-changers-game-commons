<script>
  import { url } from "#lib/paths.js";
  import MoveRow from "#lib/components/MoveRow.svelte";
  import FieldTile from "#lib/components/FieldTile.svelte";
  import { t } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  const arena = $derived(data.arena);
  const title = $derived(arena.full_name ?? arena.name);
</script>

<svelte:head><title>{title} · Game-Changers Game Commons</title></svelte:head>

<p class="small"><a href={url("/fields")}>{t("fields.back")}</a></p>

<div class="detail">
  <div style="max-width: 16rem">
    <FieldTile name={arena.name} />
  </div>
  <div>
    <p class="eyebrow">{arena.status === "proposed" ? t("fields.eyebrowProposed") : t("fields.eyebrow")}</p>
    <h1>{title}</h1>
    {#if arena.description}<p class="lede">{arena.description}</p>{/if}
    <dl class="facts">
      {#if arena.full_name}
        <dt>{t("fields.shortName")}</dt><dd>{arena.name}</dd>
      {/if}
      {#if arena.buzzwords.length}
        <dt>{t("fields.buzzwords")}</dt><dd>{arena.buzzwords.map((b) => b.name).join(", ")}</dd>
      {/if}
      {#if arena.sessions.length}
        <dt>{t("fields.usedIn")}</dt>
        <dd>{#each arena.sessions as s, i}<a href={url(`/sessions/${s.slug}`)}>{s.title}</a>{i < arena.sessions.length - 1 ? ", " : ""}{/each}</dd>
      {/if}
    </dl>
  </div>
</div>

<section>
  <div class="section-head"><h2>{t("fields.relSame")}</h2></div>
  {#if arena.related.sameBuzzword.length}
    <ul class="rel">
      {#each arena.related.sameBuzzword as r (r.id)}
        <li><a href={url(`/fields/${r.id}`)}>{r.name}</a> <span class="muted small">{t("fields.relVia", { names: r.via.join(", ") })}</span></li>
      {/each}
    </ul>
  {:else}
    <p class="muted">{t("fields.relNone")}</p>
  {/if}

  <div class="section-head" style="margin-top: 1.5rem"><h2>{t("fields.relPlayed")}</h2></div>
  {#if arena.related.playedWith.length}
    <ul class="rel">
      {#each arena.related.playedWith as r (r.id)}
        <li><a href={url(`/fields/${r.id}`)}>{r.name}</a> <span class="muted small">{t("fields.relTimes", { n: r.n })}</span></li>
      {/each}
    </ul>
  {:else}
    <p class="muted">{t("fields.relNone")}</p>
  {/if}
</section>

<section>
  <div class="section-head"><h2>{t("fields.movesHere")}</h2><span class="muted small">{t("fields.recorded", { n: arena.moves.length })}</span></div>
  {#if arena.moves.length}
    <ul class="rows">
      {#each arena.moves as move (move.id)}<MoveRow {move} showSession />{/each}
    </ul>
  {:else}
    <p class="muted">{t("fields.noMoves")}</p>
  {/if}
</section>

<style>
  .rel { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.35rem; }
</style>
