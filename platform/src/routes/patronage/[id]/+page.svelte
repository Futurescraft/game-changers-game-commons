<script>
  import { url } from "#lib/paths.js";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { listingOf } from "#lib/local/artwork.svelte.js";
  import PatronageDetail from "#lib/components/PatronageDetail.svelte";
  import { t } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  // Listings made in this browser are not known to the server.
  const mine = $derived(data.item ? null : workspace.cards.get(data.id));
  const item = $derived(data.item ?? (mine?.patronage && mine.image ? listingOf(mine, data.economy.window_days) : null));
</script>

{#if item}
  <PatronageDetail {item} economy={data.economy} event={data.event} patron={data.patron} />
{:else if workspace.cards.ready}
  <p class="small"><a href={url("/patronage")}>{t("pd.back")}</a></p>
  <div class="page-head"><h1>{t("pat.noSuch")}</h1><p class="lede">{t("pat.noSuchText")}</p></div>
{/if}
