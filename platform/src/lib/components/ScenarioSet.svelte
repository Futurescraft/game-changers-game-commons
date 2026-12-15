<script>
  import { url } from "#lib/paths.js";
  import { fileUrl } from "#lib/format.js";
  import { shownImage } from "#lib/local/artwork.svelte.js";
  import { t } from "#lib/i18n/index.svelte.js";
  import CardFace from "./CardFace.svelte";
  import FavouriteToggle from "./FavouriteToggle.svelte";
  import ScenarioOutcomes from "./ScenarioOutcomes.svelte";

  // One scenario wildcard in the gallery: the general card large, with its two outcome cards next to it, or under it on a phone.
  let { card } = $props();
  const image = $derived(shownImage(card));
</script>

<li class="set">
  <div class="card-tile mother">
    <a href={url(`/cards/${card.id}`)} tabindex="-1" aria-hidden="true">
      {#if image}<img src={fileUrl(image)} alt="" loading="lazy" />{:else}<CardFace type={card.type} text={card.text} label={card.topic ?? ""} />{/if}
    </a>
    <div class="caption">
      <div class="meta">
        <span>{card.plays === undefined ? "" : card.plays ? t("tile.played", { n: card.plays }) : t("tile.notPlayed")}</span>
        <FavouriteToggle cardId={card.id} title={card.title} />
      </div>
      <a class="title" href={url(`/cards/${card.id}`)}><strong>{card.title}</strong></a>
      <span class="muted small">{t("scn.general")}</span>
    </div>
  </div>
  <div class="outcomes-side">
    <p class="muted small label">{t("scn.outcomes")}</p>
    <ScenarioOutcomes scenario={card.scenario} />
  </div>
</li>

<style>
  .set { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
  .mother { max-width: 22rem; }
  .mother :global(.caption strong) { min-height: 0; font-size: 1rem; }
  .label { margin: 0 0 1rem; }
  .outcomes-side { border-top: 1px solid var(--rule); padding-top: 1rem; }
  @media (min-width: 42rem) {
    .set { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 1.5rem; align-items: start; }
    .mother { max-width: none; }
    .outcomes-side { border-top: 0; border-left: 1px solid var(--rule); padding: 0 0 0 1.5rem; }
  }
</style>
