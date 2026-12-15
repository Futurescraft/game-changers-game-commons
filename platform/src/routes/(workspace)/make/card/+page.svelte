<script>
  import { url } from "#lib/paths.js";
  import { page } from "$app/state";
  import { workspace, download } from "#lib/local/workspace.svelte.js";
  import { drawCard, canvasToPng, loadImage, shrinkImage, renderCardImage, artSize, CARD_PX } from "#lib/local/card-canvas.js";
  import { TYPE_LABEL, slugify, fileUrl } from "#lib/format.js";
  import { fillRule, paramsFor } from "#lib/mechanics.js";

  let { data } = $props();

  const noArt = () => ({ src: null, zoom: 1, x: 0, y: 0 });
  const blank = (type = "challenge") => ({ id: null, type, title: "", text: "", tags: "", author: "", source: "", topical: "", effect: "", mechanic: "", mparams: {}, proposal: "", variation_of: null, withArt: false, art: noArt(), share: "me", ask: "", ask_note: "", call: false });
  let form = $state(blank());
  let canvas = $state();
  let status = $state("");
  let error = $state("");
  let opened = false;
  let artImg = $state.raw(null);
  const original = $derived(form.variation_of ? data.catalogue.cards.find((c) => c.id === form.variation_of) : null);

  // Wildcard effects: pick a mechanic, set its numbers, and the rule is written into the effect. The text can still be edited.
  const PARAM_LABEL = { target: "Who it applies to", seconds: "Seconds", rounds: "Rounds", moves: "Moves", amount: "Amount", tag: "Cards tagged", field: "Or cards on a field", variant: "Version", token: "Token" };
  const TOKEN_OPTIONS = { "co-optation": "Co-optation", "trojan-horse": "Trojan Horse" };
  const mechanics = $derived(data.mechanics);
  const mech = $derived(mechanics.mechanics.find((m) => m.id === form.mechanic) ?? null);
  const mparams = $derived(mech ? paramsFor(mech, form.mparams) : {});
  const mechGroups = $derived(Object.entries(mechanics.groups).map(([id, label]) => ({ id, label, items: mechanics.mechanics.filter((m) => m.group === id) })));
  function chooseMechanic(id) {
    form.mechanic = id;
    form.mparams = {};
    if (id) writeRule();
  }
  function setParam(name, value, number) {
    form.mparams = { ...form.mparams, [name]: number ? Number(value) : value };
    writeRule();
  }
  function writeRule() {
    if (mech) form.effect = fillRule(mechanics, mech, form.mparams);
  }
  const optionLabel = (name, option) => (name === "target" ? mechanics.targets[option] : name === "token" ? TOKEN_OPTIONS[option] : name === "variant" ? mech.variants[option].label : option);

  const parseTags = (s) => [...new Set(s.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))];

  // Have we seen this before? Cards of the same type that share tags or words with what is being written. None means a gap in the archive.
  const STOP = new Set(["their", "there", "which", "about", "these", "those", "being", "would", "could", "should", "where", "while", "other", "every", "under", "through", "because"]);
  const wordsOf = (s) => new Set((s.toLowerCase().match(/[a-zà-ž]{5,}/g) ?? []).filter((w) => !STOP.has(w)));
  const seenBefore = $derived.by(() => {
    if (form.text.trim().length < 25) return null;
    const mine = wordsOf(`${form.title} ${form.text}`);
    const myTags = new Set(parseTags(form.tags));
    const scored = data.catalogue.cards
      .filter((c) => c.type === form.type && c.id !== form.id)
      .map((c) => {
        const theirs = wordsOf(`${c.title} ${c.text}`);
        const shared = [...mine].filter((w) => theirs.has(w)).length;
        const tagHits = c.tags.filter((t) => myTags.has(t)).length;
        return { card: c, score: shared + tagHits * 2 };
      })
      .filter((x) => x.score >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    return scored.map((x) => x.card);
  });

  const suggestions = $derived.by(() => {
    const counts = new Map();
    data.catalogue.cards.filter((c) => c.type === form.type).forEach((c) => c.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    const have = new Set(parseTags(form.tags));
    return [...counts].sort((a, b) => b[1] - a[1]).map(([t]) => t).filter((t) => !have.has(t)).slice(0, 12);
  });

  $effect(() => {
    const src = form.art.src;
    if (!src) {
      artImg = null;
      return;
    }
    let live = true;
    loadImage(src).then((img) => { if (live) artImg = img; }).catch(() => { error = "That image could not be read."; });
    return () => { live = false; };
  });

  $effect(() => {
    if (!canvas) return;
    const artwork = form.withArt ? { img: artImg, zoom: form.art.zoom, x: form.art.x, y: form.art.y } : undefined;
    drawCard(canvas, { type: form.type, text: form.text, source: form.source, effect: form.type === "wildcard" ? form.effect : "", artwork });
  });

  $effect(() => {
    const id = page.url.searchParams.get("edit");
    if (id && !opened && workspace.cards.ready) {
      const card = workspace.cards.get(id);
      if (card) { edit(card); opened = true; }
    }
  });

  // "Make a variation" on a card page arrives here with the prompt filled in, ready for new artwork or new wording.
  $effect(() => {
    const id = page.url.searchParams.get("variation");
    if (id && !opened) {
      const card = data.catalogue.cards.find((c) => c.id === id);
      if (card) {
        form = { ...blank(card.type), title: `${card.title} (variation)`, text: card.text, tags: card.tags.join(", "), variation_of: card.id, withArt: true };
        opened = true;
      }
    }
  });

  function edit(card) {
    form = {
      id: card.id, type: card.type, title: card.title, text: card.text, tags: card.tags.join(", "), author: card.author ?? "", source: card.source ?? "", topical: card.topical ?? "", effect: card.in_game_effect ?? "", mechanic: card.mechanic?.id ?? "", mparams: { ...(card.mechanic?.params ?? {}) }, proposal: card.mechanic_proposal ?? "",
      variation_of: card.variation_of ?? null, withArt: Boolean(card.artwork), art: card.artwork ? { ...card.artwork } : noArt(),
      share: card.visibility ?? "me", ask: card.patronage?.ask ?? "", ask_note: card.patronage?.note ?? "", call: Boolean(card.open_call)
    };
    status = "";
    error = "";
  }

  async function chooseFile(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      form.art = { src: await shrinkImage(file), zoom: 1, x: 0, y: 0 };
      error = "";
    } catch (e) {
      error = e.message;
    }
    input.value = "";
  }

  // Dragging the preview moves the picture; the sliders do the same with the keyboard.
  let drag = null;
  const clamp = (n) => Math.max(-100, Math.min(100, n));
  function dragStart(e) {
    if (!form.withArt || !artImg) return;
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  }
  function dragMove(e) {
    if (!drag) return;
    const k = CARD_PX.width / canvas.clientWidth;
    const { w, h } = artSize(artImg, form.art.zoom);
    const rx = (w - CARD_PX.width) / 2;
    const ry = (h - CARD_PX.height) / 2;
    if (rx > 0) form.art.x = clamp(form.art.x + (((e.clientX - drag.x) * k) / rx) * 100);
    if (ry > 0) form.art.y = clamp(form.art.y + (((e.clientY - drag.y) * k) / ry) * 100);
    drag = { x: e.clientX, y: e.clientY };
  }
  const dragEnd = () => { drag = null; };

  function addTag(tag) {
    form.tags = [...parseTags(form.tags), tag].join(", ");
  }

  async function save(event) {
    event.preventDefault();
    error = "";
    if (!form.title.trim() || !form.text.trim()) {
      error = "A card needs a title and prompt text.";
      return;
    }
    if (form.withArt && !form.art.src) {
      error = "Upload an image for the artwork, or switch to text only.";
      return;
    }
    const asking = form.share === "commons" && form.withArt && Number(form.ask) > 0;
    if (asking && (Number(form.ask) < 10 || Number(form.ask) > 5000)) {
      error = "Name a rate between 10 and 5,000 BREAD.";
      return;
    }
    const existing = form.id ? workspace.cards.get(form.id) : null;
    const effect = form.type === "wildcard" ? form.effect.trim() : "";
    try {
      const image = form.withArt ? await renderCardImage({ type: form.type, text: form.text.trim(), effect, artwork: { img: artImg, zoom: form.art.zoom, x: form.art.x, y: form.art.y } }) : null;
      await workspace.cards.save({
        ...(existing ?? {}),
        id: form.id,
        type: form.type,
        title: form.title.trim(),
        text: form.text.trim(),
        tags: parseTags(form.tags),
        author: form.author.trim() || null,
        source: form.source.trim() || null,
        topical: form.topical.trim() || null,
        in_game_effect: effect || null,
        mechanic: effect && form.type === "wildcard" && form.mechanic ? { id: form.mechanic, params: $state.snapshot(form.mparams) } : null,
        mechanic_proposal: form.type === "wildcard" && form.proposal.trim() ? form.proposal.trim() : null,
        variation_of: form.variation_of,
        artwork: form.withArt ? $state.snapshot(form.art) : null,
        image,
        visibility: form.share,
        open_call: form.share === "commons" && form.call && data.openCall ? data.openCall.id : null,
        submission: form.share === "commons" ? (existing?.submission ?? { status: "with moderators", at: new Date().toISOString() }) : null,
        patronage: asking ? { ask: Number(form.ask), note: form.ask_note.trim() } : null,
        status: "private"
      });
    } catch {
      error = "This browser's storage is full. Download a backup from My gallery, then delete some cards with artwork.";
      return;
    }
    status = { me: "Saved to this browser.", friends: "Saved. Download the share file to send it to friends.", commons: asking ? "Submitted to the moderators and listed in Open patronage." : "Submitted to the moderators for the commons." }[form.share];
    form = blank(form.type);
  }

  // Friends get a file they can restore on My gallery; with accounts this becomes a private link.
  function shareFile(card) {
    const doc = { format: "gc-workspace", version: 1, exported_at: new Date().toISOString(), items: { cards: [$state.snapshot(card)] } };
    download(`${slugify(card.title) || "card"}.share.json`, JSON.stringify(doc, null, 2));
  }

  const SHARE_LABEL = { me: "Only you", friends: "Friends", commons: "The commons" };

  async function remove(card) {
    if (!confirm(`Delete "${card.title}"?`)) return;
    await workspace.cards.remove(card.id);
    if (form.id === card.id) form = blank(form.type);
  }

  async function downloadPng(card) {
    const c = document.createElement("canvas");
    const artwork = card.artwork?.src ? { ...card.artwork, img: await loadImage(card.artwork.src) } : undefined;
    await drawCard(c, { type: card.type, text: card.text, source: card.source ?? "", effect: card.in_game_effect ?? "", artwork });
    download(`${slugify(card.title) || "card"}.png`, await canvasToPng(c));
  }
</script>

<svelte:head><title>Card maker · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>Card maker</h1>
  <p class="lede">Write a prompt. Challenges name the ways the status quo is reproduced and maintained, interventions are strategies and tactics that go beyond it, wildcards are shocks that can help or hurt either team.</p>
</div>

<div class="builder">
  <form onsubmit={save}>
    <div class="segmented" role="group" aria-label="Card type">
      {#each Object.entries(TYPE_LABEL) as [id, label]}
        <button type="button" aria-pressed={form.type === id} onclick={() => (form.type = id)}>{label}</button>
      {/each}
    </div>

    {#if original}
      <p class="notice" style="margin-bottom: 1rem">A variation of <a href={url(`/cards/${original.id}`)}>{original.title}</a>. Add your own artwork or change the wording. It appears with the other artworks on that card's page.</p>
    {/if}

    <div class="segmented" role="group" aria-label="Card look">
      <button type="button" aria-pressed={!form.withArt} onclick={() => (form.withArt = false)}>Text only</button>
      <button type="button" aria-pressed={form.withArt} onclick={() => (form.withArt = true)}>With artwork</button>
    </div>

    {#if form.withArt}
      <div class="art-tools">
        <div class="field">
          <label for="art-file">Artwork image</label>
          <input id="art-file" type="file" accept="image/*" onchange={chooseFile} />
          <p class="hint">It fills the card, and the type label and text box are added on top. The picture stays in this browser; use art you have the right to share.</p>
        </div>
        {#if form.art.src}
          <div class="field-row">
            <div class="field"><label for="art-zoom">Zoom</label><input id="art-zoom" type="range" min="1" max="3" step="0.01" bind:value={form.art.zoom} /></div>
            <div class="field"><label for="art-x">Left and right</label><input id="art-x" type="range" min="-100" max="100" step="1" bind:value={form.art.x} /></div>
            <div class="field"><label for="art-y">Up and down</label><input id="art-y" type="range" min="-100" max="100" step="1" bind:value={form.art.y} /></div>
          </div>
          <p class="hint">You can also drag the picture in the preview.
            <button type="button" class="link-btn" onclick={() => (form.art = { ...form.art, zoom: 1, x: 0, y: 0 })}>Reset position</button> ·
            <button type="button" class="link-btn" onclick={() => (form.art = noArt())}>Remove image</button>
          </p>
        {/if}
      </div>
    {/if}

    <div class="field">
      <label for="title">Title</label>
      <input id="title" type="text" bind:value={form.title} placeholder="Platform Lock-In Spiral" />
      <p class="hint">A short name for lists and search. It is not printed on the card.</p>
    </div>

    <div class="field">
      <label for="text">Prompt text</label>
      <textarea id="text" rows="5" bind:value={form.text} placeholder="Describe the barrier, tactic, or shock."></textarea>
      <p class="hint">{form.text.length} characters. Shorter prompts print larger.</p>
      {#if seenBefore}
        <p class="hint" role="status">
          {#if seenBefore.length}We have seen this before: {#each seenBefore as c, i (c.id)}<a href={url(`/cards/${c.id}`)}>{c.title}</a>{i < seenBefore.length - 1 ? ", " : "."}{/each} A new card can still say it differently.
          {:else}Nothing like this is in the archive yet. That is a gap, and a good reason for a new card, or a new edition.{/if}
        </p>
      {/if}
    </div>

    {#if form.type === "wildcard"}
      <div class="field">
        <label for="mechanic">What the card does</label>
        <select id="mechanic" value={form.mechanic} onchange={(e) => chooseMechanic(e.currentTarget.value)}>
          <option value="">Write my own effect, or none</option>
          {#each mechGroups as g}
            <optgroup label={g.label}>{#each g.items as m}<option value={m.id}>{m.name}: {m.summary}</option>{/each}</optgroup>
          {/each}
        </select>
        <p class="hint">Pick a mechanic, set its numbers, and its rule is written into the effect below. You can still edit the words.</p>
      </div>
      {#if mech}
        <div class="field-row">
          {#each Object.entries(mech.params) as [name, spec]}
            {#if spec.options}
              <div class="field"><label for="mp-{name}">{PARAM_LABEL[name]}</label>
                <select id="mp-{name}" value={mparams[name]} onchange={(e) => setParam(name, e.currentTarget.value)}>{#each spec.options as o}<option value={o}>{optionLabel(name, o)}</option>{/each}</select></div>
            {:else if spec.type === "number"}
              <div class="field"><label for="mp-{name}">{PARAM_LABEL[name]}</label>
                <input id="mp-{name}" type="number" min={spec.min} max={spec.max} value={mparams[name]} oninput={(e) => e.currentTarget.value !== "" && setParam(name, e.currentTarget.value, true)} /></div>
            {:else}
              <div class="field"><label for="mp-{name}">{PARAM_LABEL[name]}</label>
                <input id="mp-{name}" type="text" value={mparams[name] ?? ""} oninput={(e) => setParam(name, e.currentTarget.value.trim().toLowerCase())} /></div>
            {/if}
          {/each}
        </div>
        <p class="hint">{mech.why}</p>
      {/if}
      <div class="field">
        <label for="effect">In-game effect</label>
        <textarea id="effect" rows="2" bind:value={form.effect} placeholder="For the next 2 rounds, …"></textarea>
        <p class="hint">What is printed on the card. Players follow it at the table; the Play simulator applies 13 of the 23 mechanics and shows the rest as a reminder.</p>
      </div>
      <div class="field">
        <label for="proposal">Is there a mechanic missing?</label>
        <textarea id="proposal" rows="2" bind:value={form.proposal} placeholder="An effect none of the mechanics above can express, and why the game needs it."></textarea>
        <p class="hint">Optional. Moderators read proposals when they review the card, and good ones are added to the menu.</p>
      </div>
    {/if}

    <div class="field">
      <label for="tags">Tags, separated by commas</label>
      <input id="tags" type="text" bind:value={form.tags} placeholder="platforms, governance, data" />
      {#if suggestions.length}
        <p class="hint tags">Used on other {TYPE_LABEL[form.type].toLowerCase()} cards:
          {#each suggestions as t, i}<button type="button" class="link-btn" onclick={() => addTag(t)}>{t}</button>{i < suggestions.length - 1 ? ", " : ""}{/each}
        </p>
      {/if}
    </div>

    <div class="field-row">
      <div class="field"><label for="author">Author</label><input id="author" type="text" bind:value={form.author} placeholder="Your name" /></div>
      <div class="field"><label for="source">Source</label><input id="source" type="text" bind:value={form.source} placeholder="Book, link, or context" /></div>
    </div>
    <div class="field">
      <label for="topical">In response to (optional)</label>
      <input id="topical" type="text" bind:value={form.topical} placeholder="A headline or event, with a link if you have one" />
      <p class="hint">For a card that answers something happening now. Cards like this can be shared as images, and can grow into a meme edition on the tree.</p>
    </div>

    <div class="share">
      <p class="label">Who can see it</p>
      <div class="segmented" role="group" aria-label="Who can see this card">
        <button type="button" aria-pressed={form.share === "me"} onclick={() => (form.share = "me")}>Only me</button>
        <button type="button" aria-pressed={form.share === "friends"} onclick={() => (form.share = "friends")}>Friends</button>
        <button type="button" aria-pressed={form.share === "commons"} onclick={() => (form.share = "commons")}>The commons</button>
      </div>
      {#if form.share === "me"}
        <p class="hint">It stays in your gallery in this browser.</p>
      {:else if form.share === "friends"}
        <p class="hint">Only people you send it to. Save, then use "Share file" in your cards list: friends restore it on My gallery. Accounts will turn this into a private link.</p>
      {:else}
        <p class="hint">Moderators review it first. Once accepted it joins the commons for everyone to use in decks and games. Sharing it means you accept the <a href={url("/learn/license")}>experimental Game Commons Peer Production License</a>. A card keeps its prompt author and its artist. With artwork you can send it to the commons right away (leave the rate empty), or name a rate and let it go through open patronage.</p>
        {#if data.openCall}
          <label class="check"><input type="checkbox" bind:checked={form.call} /> Enter it in the open call for {data.openCall.title.toLowerCase()}. The community votes on submissions, and the top cards join the deck with your name on them.</label>
        {/if}
        {#if form.withArt}
          <div class="field-row">
            <div class="field"><label for="ask">Your rate (BREAD, optional)</label><input id="ask" type="number" min="10" max="5000" step="10" bind:value={form.ask} placeholder="e.g. 360" /></div>
            <div class="field"><label for="ask-note">What it pays for</label><input id="ask-note" type="text" maxlength="120" bind:value={form.ask_note} placeholder="Two weeks of studio time" /></div>
          </div>
          <p class="hint">Your rate is what the artwork pays you. It is listed in Open patronage as a commission. 80% of every gift goes to you, so the goal is your rate divided by 0.8, and 10% of each gift goes to the platform and 10% to the commons pool. Typical rates are 240 to 480 BREAD. When the goal is reached the card and artwork are free for everyone and the card joins the community gallery. Gifts can go on past the goal, up to another 20% of your rate. Of those, one third goes to you, 10% to the platform and the rest to the commons pool.</p>
        {:else}
          <p class="hint">Add artwork if you would like to name a rate.</p>
        {/if}
      {/if}
    </div>

    <div class="actions sticky-actions">
      <button class="btn primary" type="submit">{form.id ? "Save changes" : "Save card"}</button>
      {#if form.id}<button class="btn" type="button" onclick={() => (form = blank(form.type))}>New card</button>{/if}
      {#if error}<span class="status" style="color: var(--side-second)" role="alert">{error}</span>{/if}
      {#if status}<span class="status" role="status">{status}</span>{/if}
    </div>
  </form>

  <div class="preview">
    <p class="eyebrow">Preview</p>
    <canvas
      bind:this={canvas}
      aria-label="Card preview"
      style={form.withArt && artImg ? "touch-action: none; cursor: grab" : ""}
      onpointerdown={dragStart}
      onpointermove={dragMove}
      onpointerup={dragEnd}
      onpointercancel={dragEnd}
    ></canvas>
  </div>
</div>

<section>
  <div class="section-head"><h2>Your cards</h2><span class="muted small">{workspace.cards.items.length}</span></div>
  {#if workspace.cards.items.length}
    <ul class="saved-list">
      {#each workspace.cards.items as card (card.id)}
        <li class:is-active={form.id === card.id}>
          <span class="saved-card">
            {#if card.image}<img class="thumb" src={fileUrl(card.image)} alt="" />{/if}
            <span>
              <strong>{card.title}</strong> <span class={`type-${card.type}`}>{TYPE_LABEL[card.type]}</span>{#if card.variation_of}{" "}<span class="muted small">· variation</span>{/if}
              <span class="muted small share-badge">{SHARE_LABEL[card.visibility ?? "me"]}{card.submission ? ` · ${card.submission.status}` : ""}{card.patronage ? ` · rate ${card.patronage.ask} BREAD` : ""}{card.origin ? ` · ${card.origin.call}, by ${card.origin.by}${card.origin.votes != null ? `, ${card.origin.votes} upvotes` : ""}` : ""}{card.released ? " · released" : ""}</span>
            </span>
          </span>
          <span class="small">
            <button type="button" class="link-btn" onclick={() => edit(card)}>Edit</button> ·
            {#if card.patronage}<a href={url(`/patronage/${card.id}`)}>Open patronage page</a> ·{/if}
            {#if card.visibility === "friends"}<button type="button" class="link-btn" onclick={() => shareFile(card)}>Share file</button> ·{/if}
            <button type="button" class="link-btn" onclick={() => downloadPng(card)}>Download PNG</button> ·
            <button type="button" class="link-btn danger" onclick={() => remove(card)}>Delete</button>
          </span>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted">Nothing yet. Cards you save appear here and can be used in the deck builder.</p>
  {/if}
</section>

<style>
  .share { margin: 1.5rem 0 0.5rem; }
  .share .label { font-size: var(--step--1); color: var(--muted); margin: 0 0 0.4rem; }
  .share .hint { margin-bottom: 0.9rem; }
  .share-badge { display: block; }
  .art-tools { margin-bottom: 1.25rem; }
  .saved-card { display: flex; align-items: center; gap: 0.75rem; }
  .thumb { width: 2.25rem; aspect-ratio: 473 / 650; object-fit: cover; border-radius: 2px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.2); }
</style>
