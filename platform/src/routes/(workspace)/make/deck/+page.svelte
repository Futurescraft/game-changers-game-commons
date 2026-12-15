<script>
  import { url } from "#lib/paths.js";
  import { page } from "$app/state";
  import { workspace } from "#lib/local/workspace.svelte.js";
  import { deckMinimum, BOARD_SIZES, CARD_TYPES } from "#lib/rules.js";
  import { fileUrl, TYPE_LABEL } from "#lib/format.js";

  let { data } = $props();
  const cat = $derived(data.catalogue);

  const blank = (type = "challenge") => ({ id: null, name: "", type, board_size: 3, card_ids: [] });
  let deck = $state(blank());
  let query = $state("");
  let status = $state("");
  let error = $state("");
  let opened = false;

  // Published cards plus the ones this person made, keyed by id.
  const library = $derived([
    ...cat.cards.map((c) => ({ ...c, own: false })),
    ...workspace.cards.items.map((c) => ({ ...c, own: true, image: null }))
  ]);
  const byId = $derived(new Map(library.map((c) => [c.id, c])));
  const shown = $derived(
    library.filter((c) => c.type === deck.type && (!query.trim() || `${c.title} ${c.text} ${c.tags?.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase())))
  );
  const needed = $derived(deckMinimum(cat.minimums, deck.type, deck.board_size));
  const enough = $derived(deck.card_ids.length >= needed);
  const kindCounts = $derived.by(() => {
    const kinds = deck.card_ids.map((id) => byId.get(id)?.wildcard_kind ?? null);
    return { regular: kinds.filter((k) => k === "regular").length, scenario: kinds.filter((k) => k === "scenario").length, unset: kinds.filter((k) => !k).length, known: cat.cards.some((c) => c.wildcard_kind) };
  });

  $effect(() => {
    const id = page.url.searchParams.get("edit");
    if (id && !opened && workspace.decks.ready) {
      const d = workspace.decks.get(id);
      if (d) { deck = { ...d, card_ids: [...d.card_ids] }; opened = true; }
    }
  });

  function toggle(id) {
    deck.card_ids = deck.card_ids.includes(id) ? deck.card_ids.filter((x) => x !== id) : [...deck.card_ids, id];
  }

  function setType(type) {
    if (type === deck.type) return;
    if (deck.card_ids.length && !confirm("Changing the deck type clears the selected cards. Continue?")) return;
    deck.type = type;
    deck.card_ids = [];
  }

  async function save() {
    error = "";
    if (!deck.name.trim()) {
      error = "Give the deck a name.";
      return;
    }
    const saved = await workspace.decks.save({ ...deck, name: deck.name.trim() });
    deck = { ...saved, card_ids: [...saved.card_ids] };
    status = enough ? "Saved." : `Saved. ${needed - deck.card_ids.length} more cards are needed for a ${deck.board_size}-wedge board.`;
  }

  async function remove(d) {
    if (!confirm(`Delete "${d.name}"?`)) return;
    await workspace.decks.remove(d.id);
    if (deck.id === d.id) deck = blank(deck.type);
  }
</script>

<svelte:head><title>Deck builder · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>Deck builder</h1>
  <p class="lede">Choose cards from the commons and from your own. A deck holds one type of card and must be big enough for the board it is played on.</p>
</div>

<div class="builder">
  <div>
    <div class="segmented" role="group" aria-label="Deck type">
      {#each CARD_TYPES as t}
        <button type="button" aria-pressed={deck.type === t} onclick={() => setType(t)}>{TYPE_LABEL[t]}</button>
      {/each}
    </div>

    <div class="field-row">
      <div class="field"><label for="deck-name">Deck name</label><input id="deck-name" type="text" bind:value={deck.name} placeholder="Edition deck" /></div>
      <div class="field">
        <label for="deck-size">Board size</label>
        <select id="deck-size" bind:value={deck.board_size}>
          {#each BOARD_SIZES as n}<option value={n}>{n} wedges ({n * 2} fields)</option>{/each}
        </select>
      </div>
    </div>

    <p class={`count ${enough ? "enough" : "short"}`} role="status">
      {deck.card_ids.length} selected · {needed} needed for {deck.board_size} wedges{enough ? "" : ` · ${needed - deck.card_ids.length} to go`}
    </p>
    {#if deck.type === "wildcard" && kindCounts.known}
      <p class="hint">{kindCounts.regular} regular, {kindCounts.scenario} scenario{kindCounts.unset ? `, ${kindCounts.unset} not classified` : ""}. A balanced set has half of each.</p>
    {/if}

    {#if deck.card_ids.length}
      <ul class="saved-list" style="margin-top: 1rem">
        {#each deck.card_ids as id (id)}
          {@const c = byId.get(id)}
          <li>
            <span>{c ? c.title : `Missing card (${id})`}{#if c?.own}{" "}<span class="muted small">· yours</span>{/if}</span>
            <button type="button" class="link-btn danger small" onclick={() => toggle(id)}>Remove</button>
          </li>
        {/each}
      </ul>
    {/if}

    <div class="actions sticky-actions">
      <button class="btn primary" type="button" onclick={save}>{deck.id ? "Save changes" : "Save deck"}</button>
      {#if deck.id}<a class="btn" href={url(`/print?deck=${deck.id}`)}>Print cards</a>{/if}
      {#if deck.id}<button class="btn" type="button" onclick={() => { deck = blank(deck.type); status = ""; }}>New deck</button>{/if}
      {#if error}<span class="status" style="color: var(--side-second)" role="alert">{error}</span>{/if}
      {#if status}<span class="status" role="status">{status}</span>{/if}
    </div>

    <h3 style="margin-top: 2.5rem">Your decks</h3>
    {#if workspace.decks.items.length}
      <ul class="saved-list">
        {#each workspace.decks.items as d (d.id)}
          <li class:is-active={deck.id === d.id}>
            <span><strong>{d.name}</strong> <span class="muted small">{TYPE_LABEL[d.type]} · {d.card_ids.length} cards · {d.board_size} wedges</span></span>
            <span class="small">
              <button type="button" class="link-btn" onclick={() => (deck = { ...d, card_ids: [...d.card_ids] })}>Edit</button> ·
              <button type="button" class="link-btn danger" onclick={() => remove(d)}>Delete</button>
            </span>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="muted">No saved decks yet.</p>
    {/if}
  </div>

  <div>
    <div class="field">
      <label for="search">Find {TYPE_LABEL[deck.type].toLowerCase()} cards</label>
      <input id="search" type="search" bind:value={query} placeholder="Search text or tags" />
    </div>
    <p class="muted small">{shown.length} cards. Select to add, select again to remove.</p>
    <ul class="pick-grid">
      {#each shown as c (c.id)}
        <li>
          <button type="button" aria-pressed={deck.card_ids.includes(c.id)} onclick={() => toggle(c.id)}>
            {#if c.image}<img src={fileUrl(c.image)} alt={c.text} loading="lazy" />{:else}<div class="own">{c.title}</div>{/if}
            <div class="cap">{c.title}{#if c.own} · yours{/if}</div>
          </button>
        </li>
      {/each}
    </ul>
  </div>
</div>
