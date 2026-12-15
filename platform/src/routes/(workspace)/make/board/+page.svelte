<script>
  import { page } from "$app/state";
  import { workspace, download } from "#lib/local/workspace.svelte.js";
  import { BOARD_SIZES, boardProblems } from "#lib/rules.js";
  import { slugify } from "#lib/format.js";
  import { customOf, byName } from "#lib/local/vocab.svelte.js";
  import BoardArt from "#lib/components/BoardArt.svelte";

  let { data } = $props();
  const cat = $derived(data.catalogue);
  const allBuzz = $derived([...cat.buzzwords, ...customOf("buzzword")].sort(byName));
  const allArenas = $derived([...cat.arenas, ...customOf("arena")].sort(byName));
  const buzzById = $derived(new Map(allBuzz.map((b) => [b.id, b])));
  const arenaById = $derived(new Map(allArenas.map((a) => [a.id, a])));

  let newBuzz = $state("");
  let newArena = $state("");
  let vocabMessage = $state("");

  async function addVocab(kind, raw) {
    const name = raw.trim();
    const list = kind === "buzzword" ? allBuzz : allArenas;
    if (!name) return;
    if (list.some((x) => x.name.toLowerCase() === name.toLowerCase())) {
      vocabMessage = `"${name}" already exists.`;
      return;
    }
    await workspace.vocab.save({ kind, name });
    vocabMessage = `Added "${name}". It is now in the lists below.`;
    if (kind === "buzzword") newBuzz = "";
    else newArena = "";
  }

  async function removeVocab(v) {
    const inUse = workspace.boards.items.some((b) => b.wedges.some((w) => w.buzzword === v.id || w.arenas.includes(v.id)));
    if (inUse) {
      vocabMessage = `"${v.name}" is used by a saved board. Remove it from the board first.`;
      return;
    }
    await workspace.vocab.remove(v.id);
  }

  const emptyWedges = (n) => Array.from({ length: n }, () => ({ buzzword: "", arenas: ["", ""] }));
  const blank = (size = 3) => ({ id: null, name: "", size, wedges: emptyWedges(size) });
  let board = $state(blank());
  let art = $state();
  let status = $state("");
  let error = $state("");
  let opened = false;

  const problems = $derived(boardProblems(board));
  const artWedges = $derived(board.wedges.map((w) => ({
    buzzword: buzzById.get(w.buzzword)?.name ?? "",
    arenas: w.arenas.map((a) => arenaById.get(a)?.name ?? "")
  })));
  const fileBase = $derived(slugify(board.name) || "board");

  $effect(() => {
    const id = page.url.searchParams.get("edit");
    if (id && !opened && workspace.boards.ready) {
      const b = workspace.boards.get(id);
      if (b) { board = structuredClone($state.snapshot(b)); opened = true; }
    }
  });

  function setSize(size) {
    size = Number(size);
    const next = emptyWedges(size).map((w, i) => board.wedges[i] ?? w);
    board.size = size;
    board.wedges = next;
  }

  // Choosing a buzzword fills empty slots with its suggested fields, which can still be changed.
  function pickBuzzword(i, id) {
    const w = board.wedges[i];
    w.buzzword = id;
    const used = new Set(board.wedges.flatMap((x) => x.arenas));
    const free = (cat.suggestions[id] ?? []).filter((a) => !used.has(a));
    w.arenas = w.arenas.map((a) => a || free.shift() || "");
  }

  const arenaOptions = (buzzword) => {
    const suggested = new Set(cat.suggestions[buzzword] ?? []);
    return {
      suggested: allArenas.filter((a) => suggested.has(a.id)),
      rest: allArenas.filter((a) => !suggested.has(a.id))
    };
  };

  async function save() {
    error = "";
    if (!board.name.trim()) {
      error = "Give the board a name.";
      return;
    }
    const saved = await workspace.boards.save({ ...$state.snapshot(board), name: board.name.trim() });
    board = structuredClone(saved);
    status = problems.length ? "Saved as a draft. It is not complete yet." : "Saved.";
  }

  async function remove(b) {
    if (!confirm(`Delete "${b.name}"?`)) return;
    await workspace.boards.remove(b.id);
    if (board.id === b.id) board = blank(board.size);
  }
</script>

<svelte:head><title>Board builder · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>Board builder</h1>
  <p class="lede">A board is a set of wedges. Each wedge has one buzzword and two playing fields to contest.</p>
</div>

<div class="builder">
  <div>
    <div class="field-row">
      <div class="field"><label for="board-name">Board name</label><input id="board-name" type="text" bind:value={board.name} placeholder="Edition board" /></div>
      <div class="field">
        <label for="board-size">Size</label>
        <select id="board-size" value={board.size} onchange={(e) => setSize(e.currentTarget.value)}>
          {#each BOARD_SIZES as n}<option value={n}>{n} wedges ({n * 2} fields)</option>{/each}
        </select>
      </div>
    </div>

    <details class="own-vocab" style="margin: 0.5rem 0 1rem">
      <summary>Need a buzzword or playing field that is not listed?</summary>
      <div class="field-row" style="margin-top: 0.75rem">
        <div class="field">
          <label for="new-buzz">New buzzword</label>
          <input id="new-buzz" type="text" bind:value={newBuzz} placeholder="Convivial" onkeydown={(e) => { if (e.key === "Enter") { e.preventDefault(); addVocab("buzzword", newBuzz); } }} />
          <button class="btn" type="button" style="margin-top: 0.4rem" onclick={() => addVocab("buzzword", newBuzz)}>Add buzzword</button>
        </div>
        <div class="field">
          <label for="new-arena">New playing field</label>
          <input id="new-arena" type="text" bind:value={newArena} placeholder="Repair Café" onkeydown={(e) => { if (e.key === "Enter") { e.preventDefault(); addVocab("arena", newArena); } }} />
          <button class="btn" type="button" style="margin-top: 0.4rem" onclick={() => addVocab("arena", newArena)}>Add playing field</button>
        </div>
      </div>
      {#if vocabMessage}<p class="status" role="status">{vocabMessage}</p>{/if}
      {#if workspace.vocab.items.length}
        <p class="small muted" style="margin: 0.5rem 0 0.25rem">Yours:</p>
        <ul class="saved-list">
          {#each workspace.vocab.items as v (v.id)}
            <li><span>{v.name} <span class="muted small">{v.kind === "buzzword" ? "buzzword" : "playing field"}</span></span><button type="button" class="link-btn danger small" onclick={() => removeVocab(v)}>Remove</button></li>
          {/each}
        </ul>
      {/if}
    </details>

    {#each board.wedges as w, i}
      {@const opts = arenaOptions(w.buzzword)}
      <div class="editor-wedge">
        <h4>Wedge {i + 1}</h4>
        <div class="field">
          <label for={`buzz-${i}`}>Buzzword</label>
          <select id={`buzz-${i}`} value={w.buzzword} onchange={(e) => pickBuzzword(i, e.currentTarget.value)}>
            <option value="">Choose…</option>
            {#each allBuzz as b}<option value={b.id}>{b.name}{b.status === "custom" ? " (yours)" : ""}</option>{/each}
          </select>
        </div>
        <div class="field-row">
          {#each [0, 1] as slot}
            <div class="field">
              <label for={`arena-${i}-${slot}`}>Field {slot + 1}</label>
              <select id={`arena-${i}-${slot}`} bind:value={w.arenas[slot]}>
                <option value="">Choose…</option>
                {#if opts.suggested.length}
                  <optgroup label="Suggested for this buzzword">
                    {#each opts.suggested as a}<option value={a.id}>{a.name}</option>{/each}
                  </optgroup>
                {/if}
                <optgroup label={opts.suggested.length ? "All other fields" : "All fields"}>
                  {#each opts.rest as a}<option value={a.id}>{a.name}{a.status === "proposed" ? " (proposed)" : a.status === "custom" ? " (yours)" : ""}</option>{/each}
                </optgroup>
              </select>
            </div>
          {/each}
        </div>
      </div>
    {/each}

    <div class="actions sticky-actions">
      <button class="btn primary" type="button" onclick={save}>{board.id ? "Save changes" : "Save board"}</button>
      {#if board.id}<button class="btn" type="button" onclick={() => { board = blank(board.size); status = ""; }}>New board</button>{/if}
      {#if error}<span class="status" style="color: var(--side-second)" role="alert">{error}</span>{/if}
      {#if status}<span class="status" role="status">{status}</span>{/if}
    </div>
  </div>

  <div class="preview">
    <p class="eyebrow no-print">Preview</p>
    <BoardArt bind:this={art} size={board.size} wedges={artWedges} />
    <div class="actions no-print">
      <button class="btn" type="button" onclick={() => download(`${fileBase}.svg`, art.svgString(), "image/svg+xml")}>Download SVG</button>
      <button class="btn" type="button" onclick={async () => download(`${fileBase}.png`, await art.pngBlob(2))}>Download PNG</button>
      <button class="btn" type="button" onclick={() => window.print()}>Print or save as PDF</button>
    </div>
    {#if problems.length}
      <ul class="small muted no-print" style="margin-top: 1rem; padding-left: 1.1rem">
        {#each problems as p}<li>{p}</li>{/each}
      </ul>
    {:else}
      <p class="status no-print" style="margin-top: 1rem">Board is complete.</p>
    {/if}
  </div>
</div>

<section>
  <div class="section-head"><h2>Your boards</h2></div>
  {#if workspace.boards.items.length}
    <ul class="saved-list">
      {#each workspace.boards.items as b (b.id)}
        <li class:is-active={board.id === b.id}>
          <span><strong>{b.name}</strong> <span class="muted small">{b.size} wedges{boardProblems(b).length ? " · incomplete" : ""}</span></span>
          <span class="small">
            <button type="button" class="link-btn" onclick={() => (board = structuredClone($state.snapshot(b)))}>Edit</button> ·
            <button type="button" class="link-btn danger" onclick={() => remove(b)}>Delete</button>
          </span>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted">No saved boards yet.</p>
  {/if}
</section>
