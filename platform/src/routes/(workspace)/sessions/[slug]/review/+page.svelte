<script>
  import { url } from "#lib/paths.js";
  import { workspace, download } from "#lib/local/workspace.svelte.js";
  import VideoPane from "#lib/components/VideoPane.svelte";
  import SoundCloudPane from "#lib/components/SoundCloudPane.svelte";
  import FunkwhalePane from "#lib/components/FunkwhalePane.svelte";
  import { formatClock, parseClock, TYPE_LABEL } from "#lib/format.js";

  let { data } = $props();
  const session = $derived(data.bundle.session);
  const original = $derived(data.bundle.moves);
  const cat = $derived(data.catalogue);

  const recording = $derived(session.recordings[0] ?? null);
  const isFunkwhale = $derived(recording?.platform === "funkwhale" && Boolean(recording?.video_id));
  const isAudio = $derived(recording?.platform === "soundcloud" || isFunkwhale);
  const canWatch = $derived(isAudio || (recording?.platform === "youtube" && Boolean(recording?.video_id)));
  const draftId = $derived(`review-${session.slug}`);
  const arenaName = $derived(new Map(cat.arenas.map((a) => [a.id, a.name])));
  const boardArenas = $derived(session.board.wedges.flatMap((w) => w.arenas.map((a) => ({ id: a, buzzword: w.buzzword }))));
  const roster = $derived(session.teams.flatMap((t) => t.players.map((p) => p.name)));
  const cardsByType = $derived(["challenge", "intervention", "wildcard"].map((t) => ({ type: t, cards: cat.cards.filter((c) => c.type === t && !c.proposed) })));

  let moves = $state([]);
  let video = $state();
  let selected = $state("");
  let status = $state("");
  let hasDraft = $state(false);
  let initialised = false;
  let timer;

  $effect(() => {
    if (initialised || !workspace.reviews.ready) return;
    initialised = true;
    const draft = workspace.reviews.get(draftId);
    moves = structuredClone(draft ? $state.snapshot(draft.moves) : original.moves);
    hasDraft = Boolean(draft);
  });

  function queueSave() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      await workspace.reviews.save({ id: draftId, slug: session.slug, moves: $state.snapshot(moves) });
      hasDraft = true;
      status = "Draft saved in this browser.";
    }, 400);
  }

  async function discard() {
    if (!confirm("Throw away your edits and start again from the published moves?")) return;
    clearTimeout(timer);
    await workspace.reviews.remove(draftId);
    moves = structuredClone(original.moves);
    hasDraft = false;
    status = "Edits discarded.";
  }

  function addMove() {
    const used = new Set(moves.map((m) => m.id));
    let n = moves.length + 1;
    while (used.has(`${session.slug}-m${String(n).padStart(2, "0")}`)) n += 1;
    const id = `${session.slug}-m${String(n).padStart(2, "0")}`;
    moves.push({
      id, order: moves.length + 1, round: null, recording: recording?.id ?? "main", start_seconds: video?.time?.() ?? null, end_seconds: null,
      card: null, field: { buzzword: null, arena: null }, player: null, team: null, score: null, dice_roll: null,
      quote: null, quote_source: null, status: "draft", provenance: { source: "human", confidence: 1 }
    });
    selected = id;
    queueSave();
  }

  function removeMove(m) {
    if (!confirm("Remove this move?")) return;
    moves = moves.filter((x) => x.id !== m.id);
    queueSave();
  }

  const num = (v) => (v === "" || v == null ? null : Number(v));

  function setTime(m, text) {
    const s = parseClock(text);
    m.start_seconds = text.trim() === "" ? null : s;
    queueSave();
  }

  function setNow(m) {
    const t = video?.time?.();
    if (t == null) {
      status = "Load the video first, then play to the moment.";
      return;
    }
    m.start_seconds = t;
    queueSave();
  }

  function setField(m, arena) {
    const w = boardArenas.find((a) => a.id === arena);
    m.field = { arena: arena || null, buzzword: w?.buzzword ?? null };
  }

  function setCard(m, id) {
    m.card = id || null;
    if (m.card) m.card_unknown = false;
  }

  const problems = $derived.by(() => {
    const out = [];
    const teamIds = new Set(session.teams.map((t) => t.id));
    moves.forEach((m, i) => {
      const where = `Move ${i + 1}`;
      if (m.start_seconds != null && !(m.start_seconds >= 0)) out.push(`${where}: the time cannot be read.`);
      if (m.score != null && !(m.score >= 0 && m.score <= 6)) out.push(`${where}: the score must be 0 to 6.`);
      if (m.dice_roll != null && !(m.dice_roll >= 1 && m.dice_roll <= 6)) out.push(`${where}: the die must be 1 to 6.`);
      if (m.team && !teamIds.has(m.team)) out.push(`${where}: unknown team.`);
    });
    return out;
  });

  const summary = $derived({
    untimed: moves.filter((m) => m.start_seconds == null).length,
    noCard: moves.filter((m) => !m.card && !m.card_unknown).length,
    noPlayer: moves.filter((m) => !m.player).length
  });

  function downloadMoves() {
    const before = new Map(original.moves.map((m) => [m.id, JSON.stringify(m)]));
    const ordered = moves
      .map((m, index) => ({ m, index }))
      .sort((a, b) => (a.m.round ?? 999) - (b.m.round ?? 999) || (a.m.start_seconds ?? 1e9) - (b.m.start_seconds ?? 1e9) || a.index - b.index)
      .map(({ m }, i) => {
        const copy = structuredClone($state.snapshot(m));
        copy.order = i + 1;
        if (copy.card_unknown === false) delete copy.card_unknown;
        if (copy.quote && !copy.quote_source) copy.quote_source = "manual";
        if (before.get(m.id) !== JSON.stringify(m)) {
          copy.provenance = { ...(copy.provenance ?? { source: "human", confidence: 1 }), notes: [...(copy.provenance?.notes ?? []).filter((n) => n !== "edited in the review screen"), "edited in the review screen"] };
        }
        return copy;
      });
    const doc = { ...original, moves: ordered };
    download("moves.json", JSON.stringify(doc, null, 2));
    status = `Downloaded. Replace data/sessions/${session.slug}/moves.json with it.`;
  }
</script>

<svelte:head><title>Review · {session.title} · Game-Changers Game Commons</title></svelte:head>

<p class="small"><a href={url(`/sessions/${session.slug}`)}>← {session.title}</a></p>

<div class="page-head">
  <p class="eyebrow">Review moves</p>
  <h1>{session.title}</h1>
  <p class="lede">Watch the recording, set each move's time, and fix card, field, player and score. Your edits are saved in this browser as a draft; download the result when you are done.</p>
</div>

<div class="session-layout">
  <div class="stage">
    {#if canWatch}
      {#if isFunkwhale}
        <FunkwhalePane bind:this={video} {recording} />
        <p class="small muted" style="margin-top: 0.5rem">Play the recording to a move's start, then press "Set time to now" on that move.</p>
      {:else if isAudio}
        <SoundCloudPane bind:this={video} url={recording.url} />
        <p class="small muted" style="margin-top: 0.5rem">Play the recording to a move's start, then press "Set time to now" on that move.</p>
      {:else}
        <VideoPane bind:this={video} videoId={recording.video_id} />
        <p class="small muted" style="margin-top: 0.5rem">Play the video to a move's start, then press "Set time to now" on that move.</p>
      {/if}
    {:else}
      <p class="notice">This session has no recording to play here. You can still edit the moves.</p>
    {/if}

    <ul class="small" style="margin: 1rem 0 0; padding-left: 1.1rem">
      <li>{moves.length} moves · {summary.untimed} without a time · {summary.noCard} without a card · {summary.noPlayer} without a player</li>
      {#each problems as p}<li style="color: var(--side-second)">{p}</li>{/each}
    </ul>
  </div>

  <div>
    <ul class="rows" oninput={queueSave} onchange={queueSave}>
      {#each moves as m, i (m.id)}
        <li class="review-row" class:is-current={selected === m.id}>
          <div class="review-head">
            <strong>Move {i + 1}</strong>
            <span class="muted small">{m.team ? session.teams.find((t) => t.id === m.team)?.name : "no team"}{m.round ? ` · round ${m.round}` : ""}</span>
            <span class="small">
              {#if canWatch && m.start_seconds != null}<button type="button" class="link-btn" onclick={() => { selected = m.id; video.seek(m.start_seconds); }}>Watch</button> ·{/if}
              <button type="button" class="link-btn" onclick={() => { selected = m.id; setNow(m); }}>Set time to now</button> ·
              <button type="button" class="link-btn danger" onclick={() => removeMove(m)}>Remove</button>
            </span>
          </div>

          <div class="field-row">
            <div class="field"><label for={`t-${m.id}`}>Time</label><input id={`t-${m.id}`} type="text" value={formatClock(m.start_seconds)} placeholder="1:58:00" onchange={(e) => setTime(m, e.currentTarget.value)} /></div>
            <div class="field"><label for={`r-${m.id}`}>Round</label><input id={`r-${m.id}`} type="number" min="1" value={m.round ?? ""} onchange={(e) => (m.round = num(e.currentTarget.value))} /></div>
            <div class="field">
              <label for={`tm-${m.id}`}>Team</label>
              <select id={`tm-${m.id}`} value={m.team ?? ""} onchange={(e) => (m.team = e.currentTarget.value || null)}>
                <option value="">—</option>
                {#each session.teams as t}<option value={t.id}>{t.name}</option>{/each}
              </select>
            </div>
            <div class="field">
              <label for={`p-${m.id}`}>Player</label>
              <select id={`p-${m.id}`} value={m.player ?? ""} onchange={(e) => (m.player = e.currentTarget.value || null)}>
                <option value="">—</option>
                {#each roster as name}<option value={name}>{name}</option>{/each}
              </select>
            </div>
          </div>

          <div class="field-row">
            <div class="field">
              <label for={`c-${m.id}`}>Card</label>
              <select id={`c-${m.id}`} value={m.card ?? ""} onchange={(e) => setCard(m, e.currentTarget.value)}>
                <option value="">{m.card_unknown ? "Not known" : "Not chosen"}</option>
                {#each cardsByType as g}
                  <optgroup label={TYPE_LABEL[g.type]}>{#each g.cards as c}<option value={c.id}>{c.title}</option>{/each}</optgroup>
                {/each}
              </select>
              <label class="small" style="margin: 0.3rem 0 0; display: flex; gap: 0.4rem; align-items: center">
                <input type="checkbox" checked={Boolean(m.card_unknown)} onchange={(e) => { m.card_unknown = e.currentTarget.checked; if (m.card_unknown) m.card = null; }} /> Nobody knows which card
              </label>
            </div>
            <div class="field">
              <label for={`f-${m.id}`}>Field</label>
              <select id={`f-${m.id}`} value={m.field?.arena ?? ""} onchange={(e) => setField(m, e.currentTarget.value)}>
                <option value="">—</option>
                {#each boardArenas as a}<option value={a.id}>{arenaName.get(a.id) ?? a.id}</option>{/each}
              </select>
            </div>
            <div class="field"><label for={`s-${m.id}`}>Score (0–6)</label><input id={`s-${m.id}`} type="number" min="0" max="6" value={m.score ?? ""} onchange={(e) => (m.score = num(e.currentTarget.value))} /></div>
            <div class="field"><label for={`d-${m.id}`}>Die (1–6)</label><input id={`d-${m.id}`} type="number" min="1" max="6" value={m.dice_roll ?? ""} onchange={(e) => (m.dice_roll = num(e.currentTarget.value))} /></div>
          </div>

          <div class="field-row">
            <div class="field" style="grid-column: 1 / -1">
              <label for={`q-${m.id}`}>Quote</label>
              <textarea id={`q-${m.id}`} rows="2" value={m.quote ?? ""} onchange={(e) => { m.quote = e.currentTarget.value.trim() || null; m.quote_source = m.quote ? "manual" : null; }}></textarea>
            </div>
            <div class="field">
              <label for={`st-${m.id}`}>Status</label>
              <select id={`st-${m.id}`} value={m.status} onchange={(e) => (m.status = e.currentTarget.value)}>
                <option value="draft">Draft</option>
                <option value="confirmed">Confirmed</option>
              </select>
            </div>
          </div>
        </li>
      {/each}
    </ul>

    <div class="actions sticky-actions">
      <button class="btn primary" type="button" onclick={downloadMoves} disabled={problems.length > 0}>Download moves.json</button>
      <button class="btn" type="button" onclick={addMove}>Add a move</button>
      {#if hasDraft}<button class="btn" type="button" onclick={discard}>Discard my edits</button>{/if}
      {#if status}<span class="status" role="status">{status}</span>{/if}
    </div>
    <p class="hint">To publish: replace <code>data/sessions/{session.slug}/moves.json</code> with the downloaded file, run <code>node tools/gc-session/bin/gc-session.mjs validate</code>, then reload the site (it rebuilds from <code>data/</code> automatically in development).</p>
  </div>
</div>

<style>
  .review-row { padding: 1rem 0; }
  .review-row.is-current { background: #f0ede2; }
  .review-head { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; align-items: baseline; justify-content: space-between; margin-bottom: 0.5rem; }
  code { font-size: 0.85em; background: #efece3; padding: 0.05rem 0.3rem; border-radius: 3px; }
</style>
