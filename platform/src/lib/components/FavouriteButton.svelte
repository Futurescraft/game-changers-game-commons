<script>
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { t } from "#lib/i18n/index.svelte.js";

  let { cardId } = $props();
  const saved = $derived(workspace.favourites.items.some((f) => f.card_id === cardId));

  async function toggle() {
    const id = `favourite-${cardId}`;
    if (saved) await workspace.favourites.remove(id);
    else await workspace.favourites.save({ id, card_id: cardId });
  }
</script>

<button type="button" class="btn" aria-pressed={saved} onclick={toggle}>{saved ? t("fav.saved") : t("fav.saveCta")}</button>
