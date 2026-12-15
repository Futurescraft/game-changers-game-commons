<script>
  import { url } from "#lib/paths.js";
  import { page } from "$app/state";
  import { workspace, download } from "#lib/local/workspace.svelte.js";
  import { editionChecks, isEditionValid, CARD_TYPES } from "#lib/rules.js";
  import { slugify, TYPE_LABEL, fileUrl } from "#lib/format.js";
  import { customOf } from "#lib/local/vocab.svelte.js";
  import BoardArt from "#lib/components/BoardArt.svelte";

  let { data } = $props();
  const cat = $derived(data.catalogue);
  const buzzById = $derived(new Map([...cat.buzzwords, ...customOf("buzzword")].map((b) => [b.id, b])));
  const arenaById = $derived(new Map([...cat.arenas, ...customOf("arena")].map((a) => [a.id, a])));

  const blank = () => ({ id: null, name: "", description: "", team_a: "", team_b: "", board: "", challenge: "", intervention: "", wildcard: "", forked_from: "", on_tree: false });
  let ed = $state(blank());
  let status = $state("");
  let error = $state("");
  let opened = false;

  const board = $derived(workspace.boards.get(ed.board));
  const decks = $derived({
    challenge: workspace.decks.get(ed.challenge),
    intervention: workspace.decks.get(ed.intervention),
    wildcard: workspace.decks.get(ed.wildcard)
  });
  const args = $derived({ edition: ed, board, decks, minimums: cat.minimums });
  const checks = $derived(editionChecks(args));
  const valid = $derived(isEditionValid(args));

  const artWedges = $derived((board?.wedges ?? []).map((w) => ({
    buzzword: buzzById.get(w.buzzword)?.name ?? "",
    arenas: w.arenas.map((a) => arenaById.get(a)?.name ?? "")
  })));

  const library = $derived(new Map([...cat.cards, ...workspace.cards.items].map((c) => [c.id, c])));
  const cardsUsed = $derived(
    CARD_TYPES.flatMap((t) => (decks[t]?.card_ids ?? []).map((id) => library.get(id)).filter(Boolean))
  );
  const contributors = $derived([...new Set(cardsUsed.map((c) => c.author).filter(Boolean))].sort());

  // The tree: an edition is based on another version, and counts as a branch when at least half of the minimum set of challenges and interventions for its board is new, the maker's own.
  const ownIds = $derived(new Set(workspace.cards.items.map((c) => c.id)));
  const playCards = $derived(cardsUsed.filter((c) => c.type === "challenge" || c.type === "intervention"));
  const own = $derived(playCards.filter((c) => ownIds.has(c.id)).length);
  const minimum = $derived(cat.minimums?.by_wedges?.[board?.wedges?.length]);
  const minSet = $derived(minimum ? minimum.challenge + minimum.intervention : playCards.length);
  const needed = $derived(Math.ceil(minSet / 2));
  const toBranch = $derived(Math.max(0, needed - own));
  const basis = $derived([...data.treeNodes, ...workspace.editions.items.filter((e) => e.id !== ed.id).map((e) => ({ id: e.id, title: `${e.name} (yours)` }))]);

  $effect(() => {
    const fork = page.url.searchParams.get("fork");
    if (fork && !opened && !ed.forked_from) ed.forked_from = fork;
  });

  // A few cards spread through each deck, so the preview shows its range rather than only its first cards.
  const peek = $derived(
    CARD_TYPES.map((t) => {
      const cards = (decks[t]?.card_ids ?? []).map((id) => library.get(id)).filter(Boolean);
      const n = Math.min(4, cards.length);
      return { type: t, deck: decks[t], total: cards.length, cards: Array.from({ length: n }, (_, i) => cards[Math.floor((i * cards.length) / n)]) };
    }).filter((p) => p.deck)
  );

  $effect(() => {
    const id = page.url.searchParams.get("edit");
    if (id && !opened && workspace.editions.ready) {
      const e = workspace.editions.get(id);
      if (e) { ed = { ...blank(), ...$state.snapshot(e) }; opened = true; }
    }
  });

  async function save() {
    error = "";
    if (!ed.name.trim()) {
      error = "Give the edition a name.";
      return;
    }
    const saved = await workspace.editions.save({ ...$state.snapshot(ed), name: ed.name.trim() });
    ed = { ...blank(), ...saved };
    status = valid ? "Saved. This edition is playable." : "Saved as a draft. It does not pass every check yet.";
  }

  // A self-contained file: everything needed to print or re-import the edition.
  function exportEdition() {
    const pack = {
      format: "gc-edition",
      version: 1,
      exported_at: new Date().toISOString(),
      edition: { name: ed.name, description: ed.description, teams: [ed.team_a, ed.team_b], valid },
      board: board ? $state.snapshot(board) : null,
      decks: Object.fromEntries(CARD_TYPES.map((t) => [t, decks[t] ? $state.snapshot(decks[t]) : null])),
      cards: cardsUsed.map((c) => ({ id: c.id, type: c.type, title: c.title, text: c.text, author: c.author ?? null }))
    };
    download(`${slugify(ed.name) || "edition"}.json`, JSON.stringify(pack, null, 2));
  }

  async function remove(e) {
    if (!confirm(`Delete "${e.name}"?`)) return;
    await workspace.editions.remove(e.id);
    if (ed.id === e.id) ed = blank();
  }
</script>

<svelte:head><title>Edition builder · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>Edition builder</h1>
  <p class="lede">An edition is a playable setup: two teams, a board and three decks. The checks show what is still missing.</p>
</div>

<div class="builder">
  <div>
    <div class="field"><label for="ed-name">Edition name</label><input id="ed-name" type="text" bind:value={ed.name} placeholder="Circular Care Edition" /></div>
    <div class="field"><label for="ed-desc">Short description</label><textarea id="ed-desc" rows="3" bind:value={ed.description}></textarea></div>

    <div class="field-row">
      <div class="field"><label for="team-a">Status quo team (plays challenges)</label><input id="team-a" type="text" bind:value={ed.team_a} placeholder="Capitalism" /></div>
      <div class="field"><label for="team-b">Transformation team (plays interventions)</label><input id="team-b" type="text" bind:value={ed.team_b} placeholder="Commonism" /></div>
    </div>
    <div class="field">
      <label for="ed-pair">Start from an example pair</label>
      <select id="ed-pair" onchange={(e) => { const p = data.pairs.find((x) => x.id === e.currentTarget.value); if (p) { ed.team_a = p.teams[0]; ed.team_b = p.teams[1]; } e.currentTarget.value = ""; }}>
        <option value="">Choose a pair</option>
        {#each data.pairs as p (p.id)}<option value={p.id}>{p.title}</option>{/each}
      </select>
      <p class="hint">The status quo team argues for change that leaves things much as they are, so it frames the terms: it plays the challenges and opens. The transformation team argues for radical, transformative change toward post-capitalist futures and plays the interventions.</p>
    </div>

    <div class="field" style="margin-top: 1.25rem">
      <label for="ed-board">Board</label>
      <select id="ed-board" bind:value={ed.board}>
        <option value="">Choose a board…</option>
        {#each workspace.boards.items as b}<option value={b.id}>{b.name} ({b.size} wedges)</option>{/each}
      </select>
      {#if !workspace.boards.items.length}<p class="hint">No boards yet. <a href={url("/make/board")}>Build one</a>.</p>{/if}
    </div>

    {#each CARD_TYPES as t}
      {@const options = workspace.decks.items.filter((d) => d.type === t)}
      {@const p = peek.find((x) => x.type === t)}
      <div class="field">
        <label for={`ed-${t}`}>{TYPE_LABEL[t]} deck</label>
        <select id={`ed-${t}`} bind:value={ed[t]}>
          <option value="">Choose a deck…</option>
          {#each options as d}<option value={d.id}>{d.name} ({d.card_ids.length} cards)</option>{/each}
        </select>
        {#if !options.length}<p class="hint">No {t} decks yet. <a href={url("/make/deck")}>Build one</a>.</p>{/if}
        {#if p}
          <ul class="deck-peek" aria-label={`Example cards from ${p.deck.name}`}>
            {#each p.cards as c (c.id)}
              <li title={c.title}>
                {#if c.image}<img src={fileUrl(c.image)} alt={c.title} loading="lazy" />{:else}<div class="own">{c.title}</div>{/if}
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    {/each}

    <div class="field" style="margin-top: 1.25rem">
      <p class="eyebrow">The tree</p>
      <label for="ed-basis">Based on</label>
      <select id="ed-basis" bind:value={ed.forked_from}>
        <option value="">Nothing yet, or I am not sure</option>
        {#each basis as b (b.id)}<option value={b.id}>{b.title}</option>{/each}
      </select>
      <p class="hint">Pick the version this edition grows from. The trunk is the original deck.</p>
      {#if cardsUsed.length}
        <p class="small" role="status">{own} of your own challenges and interventions are in these decks. A branch needs at least {needed}, half of the minimum for this board. Wildcards and fields do not count. {own >= needed && needed > 0 ? "You have that, so it counts as a branch." : `${toBranch} more of your own would make it a branch. Until then it is a bud, or a leaf if it is simply played.`}</p>
      {/if}
      <label class="check"><input type="checkbox" bind:checked={ed.on_tree} /> I consent to this edition being on the tree. I can ask to come off it.</label>
      <p class="hint">It goes to moderators first, and only an edition with a version it is based on can be placed.</p>
    </div>

    <div class="actions sticky-actions">
      <button class="btn primary" type="button" onclick={save}>{ed.id ? "Save changes" : "Save edition"}</button>
      <button class="btn" type="button" onclick={exportEdition} disabled={!board}>Export edition file</button>
      {#if ed.id}<a class="btn" href={url(`/print?edition=${ed.id}`)}>Print cards</a>{/if}
      {#if ed.id}<button class="btn" type="button" onclick={() => { ed = blank(); status = ""; }}>New edition</button>{/if}
      {#if error}<span class="status" style="color: var(--side-second)" role="alert">{error}</span>{/if}
      {#if status}<span class="status" role="status">{status}</span>{/if}
    </div>
  </div>

  <div class="preview">
    {#if board}
      <p class="eyebrow">Board</p>
      <BoardArt size={board.size} wedges={artWedges} />
    {/if}

    <p class="eyebrow" style="margin-top: 2rem">Checks · {valid ? "playable" : "not playable yet"}</p>
    <ul class="checks">
      {#each checks as c}
        <li>
          <span class={c.ok ? "ok" : "bad"} aria-hidden="true">{c.ok ? "✓" : "✗"}</span>
          <span>{c.label}{#if c.detail}{" "}<span class="muted small">· {c.detail}</span>{/if}</span>
        </li>
      {/each}
    </ul>

    {#if contributors.length}
      <p class="eyebrow" style="margin-top: 2rem">Contributors</p>
      <p class="small">Authors of the cards in these decks: {contributors.join(", ")}.</p>
    {/if}
  </div>
</div>

<section>
  <div class="section-head"><h2>Your editions</h2></div>
  {#if workspace.editions.items.length}
    <ul class="saved-list">
      {#each workspace.editions.items as e (e.id)}
        <li class:is-active={ed.id === e.id}>
          <span><strong>{e.name}</strong> <span class="muted small">{e.team_a} vs {e.team_b}{e.on_tree ? (e.forked_from ? " · offered to the tree" : " · wants to be on the tree, needs a version to be based on") : ""}</span></span>
          <span class="small">
            <button type="button" class="link-btn" onclick={() => (ed = { ...blank(), ...$state.snapshot(e) })}>Edit</button> ·
            <button type="button" class="link-btn danger" onclick={() => remove(e)}>Delete</button>
          </span>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted">No saved editions yet.</p>
  {/if}
</section>
