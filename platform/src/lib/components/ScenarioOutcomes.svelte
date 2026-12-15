<script>
  import { url } from "#lib/paths.js";
  import { fileUrl } from "#lib/format.js";
  import { shownImage } from "#lib/local/artwork.svelte.js";
  import { t } from "#lib/i18n/index.svelte.js";
  import { SIDES, teamOf } from "#lib/card-groups.js";
  import CardFace from "./CardFace.svelte";

  // The two outcome cards of a scenario wildcard, each with the team it belongs to, its effect and a link to its own page.
  let { scenario } = $props();
  const outcomes = $derived(SIDES.filter((s) => scenario?.[s]).map((side) => ({ side, o: scenario[side] })));
  const who = (side, label) => {
    const generic = t(side === "a" ? "scn.sideA" : "scn.sideB");
    const team = teamOf(label);
    return team ? t("scn.side", { who: generic, team }) : generic;
  };
</script>

<div class="box">
  <ul class="outcomes">
    {#each outcomes as { side, o } (o.id)}
      {@const image = shownImage({ id: o.id, image: o.image })}
      <li class="outcome">
        <a class="art" href={url(`/cards/${o.id}`)} tabindex="-1" aria-hidden="true">
          {#if image}<img src={fileUrl(image)} alt="" loading="lazy" />{:else}<CardFace type="wildcard" text={o.text} label={o.label ?? ""} />{/if}
        </a>
        <div class="body">
          <p class="side">{t("scn.tileSide", { side: who(side, o.label) })}</p>
          <a class="title" href={url(`/cards/${o.id}`)}>{o.title}</a>
          {#if o.in_game_effect}<p class="effect">{o.in_game_effect}</p>{/if}
          <p class="when">{t("scn.likelier")}</p>
        </div>
      </li>
    {/each}
  </ul>
</div>

<style>
  .box { container-type: inline-size; }
  .outcomes { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem 1.25rem; }
  .outcome { display: grid; align-content: start; gap: 0.5rem; min-width: 0; }
  .art { display: block; color: inherit; }
  .art img { display: block; width: 100%; aspect-ratio: 2.5 / 3.5; object-fit: contain; background: #efece3; border-radius: 4px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); }
  .body { min-width: 0; }
  .body p { margin: 0; }
  .side { font-size: var(--step--1); color: var(--muted); line-height: 1.35; }
  .title { display: block; margin: 0.15rem 0 0.4rem; font: 600 1rem / 1.25 var(--serif); color: var(--ink); text-decoration: none; overflow-wrap: anywhere; }
  .title:hover { text-decoration: underline; }
  .effect { font-size: 0.9rem; line-height: 1.4; margin-bottom: 0.4rem; }
  .when { font-size: var(--step--1); color: var(--muted); }
  @container (min-width: 28rem) {
    .outcomes { grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
    .outcome { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 1.25rem; }
  }
</style>
