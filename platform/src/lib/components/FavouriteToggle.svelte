<script>
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { t } from "#lib/i18n/index.svelte.js";

  // A small heart that saves a published card to this browser's gallery, for use on tiles.
  let { cardId, title = "" } = $props();
  const saved = $derived(workspace.favourites.items.some((f) => f.card_id === cardId));

  async function toggle() {
    const id = `favourite-${cardId}`;
    if (saved) await workspace.favourites.remove(id);
    else await workspace.favourites.save({ id, card_id: cardId });
  }
</script>

<button
  type="button"
  class="fav"
  class:saved
  aria-pressed={saved}
  aria-label={saved ? t("fav.remove", { title }) : t("fav.save", { title })}
  title={saved ? t("fav.saved") : t("fav.saveCta")}
  onclick={toggle}
>
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" /></svg>
</button>

<style>
  .fav { position: relative; display: inline-grid; place-items: center; width: 1.75rem; height: 1.75rem; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--muted); cursor: pointer; }
  /* A larger touch area on phones, without changing the layout. */
  @media (pointer: coarse) { .fav::after { content: ""; position: absolute; inset: -0.5rem; } }
  .fav svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }
  .fav:hover { color: var(--side-second); background: #f1ece0; }
  .fav.saved { color: var(--side-second); }
  .fav.saved svg { fill: currentColor; }
</style>
