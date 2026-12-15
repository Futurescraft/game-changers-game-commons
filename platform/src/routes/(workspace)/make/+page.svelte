<script>
  import { url } from "#lib/paths.js";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { createExampleEdition } from "#lib/local/example.js";
  import { t } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  let made = $state(false);

  async function example() {
    await createExampleEdition(data.catalogue);
    made = true;
  }

  const tools = $derived([
    { href: "/make/card", title: t("make.card"), text: t("make.cardText"), count: () => workspace.cards.items.length },
    { href: "/make/deck", title: t("make.deck"), text: t("make.deckText"), count: () => workspace.decks.items.length },
    { href: "/make/board", title: t("make.board"), text: t("make.boardText"), count: () => workspace.boards.items.length },
    { href: "/make/edition", title: t("make.edition"), text: t("make.editionText"), count: () => workspace.editions.items.length }
  ]);
</script>

<svelte:head><title>{t("make.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("make.title")}</h1>
  <p class="lede">{t("make.lede")}</p>
</div>

<ul class="rows">
  {#each tools as tool}
    <li>
      <h3><a href={url(tool.href)}>{tool.title}</a></h3>
      <p class="muted" style="margin: 0.25rem 0 0">{tool.text} {#if workspace.cards.ready}<span class="small">{t("make.youHave", { n: tool.count() })}</span>{/if}</p>
    </li>
  {/each}
</ul>

<section>
  <div class="section-head"><h2>{t("make.tryH")}</h2></div>
  <p class="muted" style="max-width: 40rem">{t("make.tryBefore")}<a href={url("/play")}>{t("nav.play")}</a>{t("make.tryAfter")}</p>
  <div class="actions">
    <button class="btn primary" type="button" onclick={example}>{t("make.exampleBtn")}</button>
    {#if made}<span class="status" role="status">{t("make.createdA")}<a href={url("/play")}>{t("nav.play")}</a>{t("make.createdB")}<a href={url("/make/edition?edit=edition-example")}>{t("make.createdLink")}</a>{t("make.createdEnd")}</span>{/if}
  </div>
</section>
