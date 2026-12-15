<script>
  import { url } from "#lib/paths.js";
  import { workspace, download } from "#lib/local/workspace.svelte.js";
  import { CARD_TYPES } from "#lib/rules.js";
  import CardTile from "#lib/components/CardTile.svelte";
  import BoardArt from "#lib/components/BoardArt.svelte";
  import { shownImage } from "#lib/local/artwork.svelte.js";
  import { fileUrl } from "#lib/format.js";
  import { customOf } from "#lib/local/vocab.svelte.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  const byId = $derived(new Map(data.catalogue.cards.map((c) => [c.id, c])));
  // Oldest save first, so a card keeps its place as the gallery grows.
  const favourites = $derived(
    [...workspace.favourites.items]
      .sort((a, b) => (a.created_at ?? "").localeCompare(b.created_at ?? ""))
      .map((f) => byId.get(f.card_id))
      .filter(Boolean)
  );
  const byType = $derived(Object.fromEntries(CARD_TYPES.map((ty) => [ty, favourites.filter((c) => c.type === ty)])));
  const PREVIEW = 12;
  let show = $state("all");
  const visible = $derived(show === "all" ? CARD_TYPES.filter((ty) => byType[ty].length) : [show]);

  let message = $state("");
  let failed = $state(false);

  function backup() {
    const stamp = new Date().toISOString().slice(0, 10);
    download(`game-commons-workspace-${stamp}.json`, JSON.stringify(workspace.snapshot(), null, 2));
  }

  async function restore(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const n = await workspace.restore(JSON.parse(await file.text()));
      failed = false;
      message = n ? tn("me.restored", n) : t("me.nothing");
    } catch (e) {
      failed = true;
      message = e.message || t("me.unreadable");
    }
    input.value = "";
  }

  const cardsGroup = $derived({ title: t("me.gCards"), items: workspace.cards.items, href: "/make/card", label: (c) => `${c.title} · ${t(`type.${c.type}`)}${c.origin ? t("me.originBy", { call: c.origin.call, by: c.origin.by }) : ""}` });

  // Boards and decks are shown as small pictures: the printed board with the wedge words, and the top of the deck fanned out.
  const library = $derived(new Map([...data.catalogue.cards, ...workspace.cards.items].map((c) => [c.id, c])));
  const arenaName = $derived(new Map([...data.catalogue.arenas, ...customOf("arena")].map((x) => [x.id, x.name])));
  const buzzName = $derived(new Map([...data.catalogue.buzzwords, ...customOf("buzzword")].map((x) => [x.id, x.name])));
  const wedgesOf = (b) => b.wedges.map((w) => ({ buzzword: buzzName.get(w.buzzword) ?? "", arenas: w.arenas.map((x) => arenaName.get(x) ?? "") }));
  const topOf = (d) => d.card_ids.map((id) => library.get(id)).filter(Boolean).slice(0, 3);
  const myFields = $derived(workspace.vocab.items.filter((v) => v.kind === "arena"));
  const myBuzz = $derived(workspace.vocab.items.filter((v) => v.kind === "buzzword"));
  const games = $derived([...workspace.games.items].sort((x, y) => (y.updated_at ?? "").localeCompare(x.updated_at ?? "")));
</script>

<svelte:head><title>{t("me.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("me.title")}</h1>
  <p class="lede">{t("me.lede")}</p>
</div>

<section>
  <div class="section-head"><h2>{t("me.backup")}</h2></div>
  <div class="actions" style="margin-top: 0">
    <button class="btn" type="button" onclick={backup}>{t("me.download")}</button>
    <label class="btn file-btn">
      {t("me.restore")}
      <input type="file" accept="application/json,.json" onchange={restore} />
    </label>
    {#if message}<span class="status" style={failed ? "color: var(--side-second)" : ""} role="status">{message}</span>{/if}
  </div>
  <p class="hint">{t("me.hint")}</p>
</section>

<section>
  <div class="section-head"><h2>{t("me.saved")}</h2><span class="muted small">{favourites.length}</span></div>
  {#if favourites.length}
    <div class="segmented" role="group" aria-label={t("me.showType")}>
      <button type="button" aria-pressed={show === "all"} onclick={() => (show = "all")}>{t("me.allN", { n: favourites.length })}</button>
      {#each CARD_TYPES as ty}
        <button type="button" aria-pressed={show === ty} onclick={() => (show = ty)} disabled={!byType[ty].length}>{t("me.typeN", { type: t(`type.${ty}`), n: byType[ty].length })}</button>
      {/each}
    </div>
    {#each visible as ty (ty)}
      {@const all = byType[ty]}
      {@const shown = show === "all" ? all.slice(0, PREVIEW) : all}
      {#if show === "all"}<h3 class={`type-${ty} group-title`}>{t(`type.${ty}`)}</h3>{/if}
      <ul class="card-grid">
        {#each shown as c (c.id)}
          <CardTile card={c} />
        {/each}
      </ul>
      {#if show === "all" && all.length > PREVIEW}
        <p class="small"><button type="button" class="link-btn" onclick={() => (show = ty)}>{t("me.showAll", { n: all.length, type: t(`type.${ty}`).toLowerCase() })}</button></p>
      {/if}
    {/each}
  {:else}
    <p class="muted">{t("me.emptyBefore")}<a href={url("/cards")}>{t("me.emptyLink")}</a>{t("me.emptyAfter")}</p>
  {/if}
</section>

<section>
  <div class="section-head"><h2>{cardsGroup.title}</h2><span class="muted small">{cardsGroup.items.length}</span></div>
  {#if cardsGroup.items.length}
    <ul class="saved-list">
      {#each cardsGroup.items as item (item.id)}
        <li><span>{cardsGroup.label(item)}</span><a class="small" href={url(`${cardsGroup.href}?edit=${item.id}`)}>{t("me.open")}</a></li>
      {/each}
    </ul>
  {:else}
    <p class="muted">{t("me.noneBefore")}<a href={url(cardsGroup.href)}>{t("me.makeOne")}</a>{t("me.noneAfter")}</p>
  {/if}
</section>

<section>
  <div class="section-head"><h2>{t("me.gBoards")}</h2><span class="muted small">{workspace.boards.items.length}</span></div>
  {#if workspace.boards.items.length}
    <ul class="tiles">
      {#each workspace.boards.items as b (b.id)}
        <li>
          <a class="tile" href={url(`/make/board?edit=${b.id}`)}>
            <span class="board-prev"><BoardArt size={b.size} wedges={wedgesOf(b)} /></span>
            <strong>{b.name}</strong>
            <span class="muted small">{t("sessions.wedges", { n: b.size })}</span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted">{t("me.noneBefore")}<a href={url("/make/board")}>{t("me.makeOne")}</a>{t("me.noneAfter")}</p>
  {/if}
</section>

<section>
  <div class="section-head"><h2>{t("me.gDecks")}</h2><span class="muted small">{workspace.decks.items.length}</span></div>
  {#if workspace.decks.items.length}
    <ul class="tiles">
      {#each workspace.decks.items as d (d.id)}
        <li>
          <a class="tile" href={url(`/make/deck?edit=${d.id}`)}>
            <span class="fan">
              {#each topOf(d) as c (c.id)}
                {#if shownImage(c)}<img src={fileUrl(shownImage(c))} alt="" loading="lazy" draggable="false" />{:else}<span class={`blank face-${c.type}`}>{t(`type.${c.type}`)}</span>{/if}
              {/each}
            </span>
            <strong>{d.name}</strong>
            <span class="muted small">{t("me.deckCount", { type: t(`type.${d.type}`), n: d.card_ids.length })}</span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted">{t("me.noneBefore")}<a href={url("/make/deck")}>{t("me.makeOne")}</a>{t("me.noneAfter")}</p>
  {/if}
</section>

<section>
  <div class="section-head"><h2>{t("me.gEditions")}</h2><span class="muted small">{workspace.editions.items.length}</span></div>
  {#if workspace.editions.items.length}
    <ul class="saved-list">
      {#each workspace.editions.items as e (e.id)}
        <li><span>{e.name}{e.team_a ? t("me.vs", { a: e.team_a, b: e.team_b }) : ""}</span><a class="small" href={url(`/make/edition?edit=${e.id}`)}>{t("me.open")}</a></li>
      {/each}
    </ul>
  {:else}
    <p class="muted">{t("me.noneBefore")}<a href={url("/make/edition")}>{t("me.makeOne")}</a>{t("me.noneAfter")}</p>
  {/if}
</section>

<section>
  <div class="section-head"><h2>{t("me.gFields")}</h2><span class="muted small">{myFields.length + myBuzz.length}</span></div>
  {#if myFields.length || myBuzz.length}
    <div class="vocab-cols">
      <div>
        <h3>{t("me.fieldsH")}</h3>
        {#if myFields.length}<ul class="plain-list">{#each myFields as v (v.id)}<li>{v.name}</li>{/each}</ul>{:else}<p class="muted small">{t("me.noneShort")}</p>{/if}
      </div>
      <div>
        <h3>{t("me.buzzH")}</h3>
        {#if myBuzz.length}<ul class="plain-list">{#each myBuzz as v (v.id)}<li>{v.name}</li>{/each}</ul>{:else}<p class="muted small">{t("me.noneShort")}</p>{/if}
      </div>
    </div>
  {:else}
    <p class="muted">{t("me.fieldsNone")}<a href={url("/make/board")}>{t("me.fieldsLink")}</a>{t("me.noneAfter")}</p>
  {/if}
</section>

<section>
  <div class="section-head"><h2>{t("me.gGames")}</h2><span class="muted small">{games.length}</span></div>
  {#if games.length}
    <ul class="saved-list">
      {#each games as g (g.id)}
        <li>
          <span><strong>{g.title}</strong> <span class="muted small">{t("me.round", { n: g.round })}{g.phase === "over" ? t("me.finished") : ""}</span></span>
          <span class="small"><a href={url(`/play?game=${g.id}`)}>{t("me.resume")}</a> · <button type="button" class="link-btn danger" onclick={() => workspace.games.remove(g.id)}>{t("me.delete")}</button></span>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted">{t("me.gamesNone")}<a href={url("/play")}>{t("me.gamesLink")}</a>{t("me.noneAfter")}</p>
  {/if}
</section>

<style>
  .tiles { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, 15rem); gap: 1.5rem 1.25rem; }
  .tile { display: grid; gap: 0.2rem; color: inherit; text-decoration: none; align-content: start; }
  .tile:hover strong { text-decoration: underline; }
  .board-prev { display: block; width: 100%; background: #fff; border: 1px solid var(--rule); border-radius: 4px; padding: 0.4rem; box-sizing: border-box; }
  .fan { display: flex; height: 9.5rem; align-items: flex-start; padding-left: 0.2rem; }
  .fan > img, .fan > .blank { width: 6.25rem; aspect-ratio: 2.5 / 3.5; object-fit: cover; border-radius: 4px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.3); background: #efece3; }
  .fan > * + * { margin-left: -3.4rem; }
  .fan > .blank { display: grid; place-items: center; font-size: var(--step--1); color: var(--muted); }
  .vocab-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
  .vocab-cols h3 { margin: 0 0 0.25rem; font-size: var(--step-0); }
  @media (max-width: 40rem) { .vocab-cols { grid-template-columns: 1fr; } }
</style>
