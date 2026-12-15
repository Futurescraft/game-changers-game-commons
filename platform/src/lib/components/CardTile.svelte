<script>
  import { url } from "#lib/paths.js";
  import { fileUrl } from "#lib/format.js";
  import { shownImage } from "#lib/local/artwork.svelte.js";
  import { t } from "#lib/i18n/index.svelte.js";
  import FavouriteToggle from "./FavouriteToggle.svelte";
  import CardFace from "./CardFace.svelte";

  // The card says what type it is, so the caption holds only: plays and a save heart, the title, and an optional note.
  let { card, note = "" } = $props();
</script>

<li class="card-tile">
  <a href={url(`/cards/${card.id}`)} tabindex="-1" aria-hidden="true">
    {#if shownImage(card)}<img src={fileUrl(shownImage(card))} alt="" loading="lazy" />{:else}<CardFace type={card.type} text={card.text} label={card.topic ?? card.scenario_label ?? ""} />{/if}
  </a>
  <div class="caption" class:has-note={note}>
    <div class="meta">
      <span>{card.plays === undefined ? "" : card.plays ? t("tile.played", { n: card.plays }) : t("tile.notPlayed")}</span>
      <FavouriteToggle cardId={card.id} title={card.title} />
    </div>
    <a class="title" href={url(`/cards/${card.id}`)}><strong>{card.title}</strong></a>
    {#if card.scenario}<span class="muted small">{t("tile.scenarios")}</span>{/if}
    {#if note}<span class="muted small note">{note}</span>{/if}
  </div>
</li>

<style>
  /* The two-line title space keeps rows aligned in galleries, but with a note under the title it only leaves a gap. */
  .caption.has-note :global(strong) { min-height: 0; }
  .note { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 0.15rem; }
</style>
