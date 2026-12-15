<script>
  import { url } from "#lib/paths.js";
  import { onDestroy } from "svelte";
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import { workspace, download } from "#lib/local/workspace.svelte.js";
  import { isEditionValid, CARD_TYPES } from "#lib/rules.js";
  import { fileUrl, slugify } from "#lib/format.js";
  import * as sim from "#lib/simulator.js";
  import { createExampleEdition, createBranchEdition } from "#lib/local/example.js";
  import { customOf } from "#lib/local/vocab.svelte.js";
  import { STRATEGIES, STARTERS } from "#lib/narrative-strategies.js";
  import PlayBoard from "#lib/components/PlayBoard.svelte";
  import Token from "#lib/components/Token.svelte";
  import { summarize } from "#lib/game-summary.js";
  import { notice } from "#lib/local/notice.svelte.js";

  let { data } = $props();
  const cat = $derived(data.catalogue);
  const buzzById = $derived(new Map([...cat.buzzwords, ...customOf("buzzword")].map((b) => [b.id, b])));
  const arenaById = $derived(new Map([...cat.arenas, ...customOf("arena")].map((a) => [a.id, a])));
  const library = $derived(new Map([...cat.cards, ...workspace.cards.items].map((c) => [c.id, c])));

  // ---- setup ------------------------------------------------------------
  const playable = $derived(
    workspace.editions.items.filter((e) => {
      const board = workspace.boards.get(e.board);
      const decks = Object.fromEntries(CARD_TYPES.map((t) => [t, workspace.decks.get(e[t])]));
      return isEditionValid({ edition: e, board, decks, minimums: cat.minimums });
    })
  );

  let editionId = $state("");
  let mode = $state("2v2");
  let custom = $state({ a: 2, b: 2 });
  let names = $state({ a: "", b: "" });
  let manual = $state({ start: 2, shared: 1, draws: 1, all: false });
  let visibility = $state("open");
  let effectField = $state({});
  let tokenCards = $state(false);
  let opening = $state("first");
  let power = $state({ a: 3, b: 3 });
  let mixed = $state(false);
  let endless = $state(false);
  let audienceDraw = $state(false);
  let timing = $state("move");
  let clockMinutes = $state(null);
  const odds = $derived(sim.openingOdds(power));
  let tokenCard = $state("");
  let setupError = $state("");
  let mirror = $state({ on: false, by: "" });
  let scenarioDie = $state(0);
  let brought = $state("");

  async function bringDeck(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const n = await workspace.restore(JSON.parse(await file.text()));
      brought = n ? `Added ${n} ${n === 1 ? "item" : "items"} from ${file.name}.` : "Nothing new in that file.";
    } catch (e) {
      brought = e.message || "That file could not be read.";
    }
    input.value = "";
  }

  const edition = $derived(workspace.editions.get(editionId));
  let boardId = $state("");
  // Boards this edition's decks are big enough for; the edition's own board comes first.
  const boardOptions = $derived.by(() => {
    if (!edition) return [];
    const decks = Object.fromEntries(CARD_TYPES.map((t) => [t, workspace.decks.get(edition[t])]));
    return [...workspace.boards.items]
      .sort((a, b) => (b.id === edition.board) - (a.id === edition.board) || a.size - b.size)
      .filter((b) => isEditionValid({ edition: { ...edition, board: b.id }, board: b, decks, minimums: cat.minimums }));
  });
  const chosenBoard = $derived(boardOptions.find((b) => b.id === boardId) ?? boardOptions[0] ?? null);
  const fieldCount = $derived((chosenBoard?.size ?? 0) * 2);
  const guide = $derived(sim.BOARD_GUIDE[fieldCount] ?? null);
  const teamSize = $derived(mode === "custom" ? null : +mode[0]);
  const balanced = $derived(fieldCount >= 6 && fieldCount <= 8 && (teamSize === 2 || teamSize === 3));
  const standard = $derived(sim.PROFILES[fieldCount]?.[mode] ?? null);
  // A token that needs a shared card spends one, and about one token comes to each team for every six fields.
  const tokenExtra = $derived(fieldCount >= 12 ? 2 : 1);

  // Each edition, board and team size starts from the suggested setup; the numbers stay editable.
  let setupKey = "";
  $effect(() => {
    const key = `${editionId}|${mode}|${fieldCount}`;
    if (key === setupKey) return;
    setupKey = key;
    manual = { ...sim.suggestedSetup(standard), all: false };
    if (tokenCards) manual.shared += tokenExtra;
  });

  $effect(() => {
    boardId = edition?.board ?? "";
  });

  $effect(() => {
    if (!editionId && playable.length) editionId = playable[0].id;
  });

  // A proposed set (for example from its edition page) is added to the workspace and chosen; opening it again refreshes the same items.
  async function usePlayable(p) {
    const made = await createBranchEdition(cat, p);
    editionId = made.id;
  }
  let proposalHandled = false;
  $effect(() => {
    const wanted = page.url.searchParams.get("edition");
    if (!wanted || proposalHandled || !workspace.editions.ready || !workspace.boards.ready || !workspace.decks.ready) return;
    proposalHandled = true;
    const p = data.playable.find((x) => x.id === wanted);
    if (p) usePlayable(p);
  });

  function playerNames(team, count) {
    const given = names[team].split(",").map((s) => s.trim()).filter(Boolean);
    return Array.from({ length: count }, (_, i) => given[i] || `Player ${i + 1}`);
  }

  function start() {
    setupError = "";
    if (!edition) {
      setupError = "Choose a playable edition first.";
      return;
    }
    const board = chosenBoard;
    const counts = mode === "custom" ? [custom.a, custom.b] : mode === "1v1" ? [1, 1] : mode === "2v2" ? [2, 2] : [3, 3];
    if (counts.some((n) => !Number.isInteger(+n) || +n < 1 || +n > 8)) {
      setupError = "Each team needs between 1 and 8 players.";
      return;
    }
    const decks = Object.fromEntries(CARD_TYPES.map((t) => [t, workspace.decks.get(edition[t]).card_ids.filter((id) => library.has(id))]));
    const cards = Object.fromEntries(
      Object.values(decks).flat().map((id) => {
        const c = library.get(id);
        return [id, { id, type: c.type, title: c.title, text: c.text, image: c.image ?? null, author: c.author ?? null, artist: cat.credits?.[id]?.creator ?? null, rights: cat.credits?.[id]?.rights ?? null, in_game_effect: c.in_game_effect ?? null, kind: c.wildcard_kind ?? null, scenario: c.scenario ?? null, origin: c.origin ?? null, tags: c.tags ?? [], mechanic: c.mechanic ?? null }];
      })
    );
    const named = (id, list) => ({ id, name: list.get(id)?.name ?? id });
    const args = {
      title: `${edition.name} · ${new Date().toLocaleDateString()}`,
      board: {
        size: board.size,
        wedges: board.wedges.map((w) => ({ buzzword: named(w.buzzword, buzzById), arenas: w.arenas.map((a) => named(a, arenaById)) }))
      },
      cards,
      decks: mixed && !mirror.on ? sim.mixDecks(decks) : decks,
      teams: [
        { name: edition.team_a, players: playerNames("a", +counts[0]) },
        { name: edition.team_b, players: playerNames("b", +counts[1]) }
      ],
      profile: mirror.on ? { start: 0, shared: 0, draws: 0 } : { start: Math.max(0, +manual.start || 0), shared: Math.max(0, +manual.shared || 0), draws: manual.all ? "all" : Math.max(0, Math.floor(+manual.draws || 0)) },
      mirror: mirror.on ? { by: mirror.by } : null,
      visibility,
      tokenCards,
      endless: endless && !mirror.on,
      drawChoice: audienceDraw && !mirror.on ? "audience" : "random",
      clock: timing === "clock" && !mirror.on ? { seconds: Math.round((Number(clockMinutes) || fieldCount * 2) * 60) } : null,
      opening: mirror.on || opening === "first" ? null : opening === "coin" ? { mode: "coin" } : { mode: "power", power: { a: power.a, b: power.b } }
    };
    if (!mirror.on && dealMode === "choose" && (args.profile.start > 0 || args.profile.shared > 0)) {
      picks = {};
      activeSlot = { a: slotsOf(args, 0)[0].key, b: slotsOf(args, 1)[0].key };
      drafting = args;
      return;
    }
    commit(sim.setup(args), true);
  }

  // ---- choosing starting cards -------------------------------------------
  let dealMode = $state("random");
  let drafting = $state.raw(null);
  let picks = $state({});
  let activeSlot = $state({ a: "", b: "" });

  // One slot per player, plus one for the team's shared cards.
  function slotsOf(args, i) {
    const id = i === 0 ? "a" : "b";
    return [
      ...args.teams[i].players.map((name, p) => ({ key: `${id}${p + 1}`, label: name, need: args.profile.start })),
      { key: `shared-${id}`, label: "Shared", need: args.profile.shared }
    ].filter((s) => s.need > 0);
  }

  const draftTeams = $derived(
    drafting ? drafting.teams.map((t, i) => ({ id: i === 0 ? "a" : "b", name: t.name, slots: slotsOf(drafting, i), deck: i === 0 ? drafting.decks.challenge : drafting.decks.intervention })) : []
  );
  const takenBy = $derived.by(() => {
    const map = new Map();
    for (const t of draftTeams) for (const s of t.slots) for (const id of picks[s.key] ?? []) map.set(id, s);
    return map;
  });

  function pickCard(team, cardId) {
    const slot = team.slots.find((s) => s.key === activeSlot[team.id]);
    if (!slot) return;
    const mine = picks[slot.key] ?? [];
    if (mine.includes(cardId)) {
      picks[slot.key] = mine.filter((id) => id !== cardId);
      return;
    }
    if (takenBy.has(cardId) || mine.length >= slot.need) return;
    picks[slot.key] = [...mine, cardId];
    if (picks[slot.key].length >= slot.need) {
      const next = team.slots.find((s) => (picks[s.key] ?? []).length < s.need);
      if (next) activeSlot[team.id] = next.key;
    }
  }

  function startDrafted() {
    try {
      const args = { ...drafting, picks: $state.snapshot(picks) };
      drafting = null;
      commit(sim.setup(args), true);
    } catch (e) {
      setupError = e.message;
    }
  }

  // ---- play -------------------------------------------------------------
  let game = $state.raw(null);
  let gameId = $state(null);
  let sel = $state({ playerKey: "", cardId: "", fieldId: "" });
  let problem = $state("");

  // The wildcard or token the wheel has just landed on, shown at full size until the table has read it.
  let reveal = $state(null);
  // The field whose cards are being looked at, and the log lines whose cards are open.
  let inspect = $state(null);
  let openLog = $state(new Set());
  function toggleLog(i) {
    const next = new Set(openLog);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    openLog = next;
  }
  const logView = $derived(game ? game.log.map((entry, i) => ({ entry, i })).reverse().slice(0, 40) : []);

  // Resting on a card for a moment shows it large in the middle of the visible window, wherever the card is; the enlarge button pins it in a window until closed.
  let zoom = $state(null);
  let pinned = $state(null);
  function hoverZoom(node, id) {
    let current = id;
    let timer = 0;
    const show = () => {
      if (!window.matchMedia("(hover: hover)").matches) return;
      clearTimeout(timer);
      timer = setTimeout(() => (zoom = { id: current }), zoom ? 120 : 380);
    };
    const hide = () => {
      clearTimeout(timer);
      // A removed card can fire focusout while the page is tearing it down, where state may not be written.
      queueMicrotask(() => (zoom = null));
    };
    node.addEventListener("mouseenter", show);
    node.addEventListener("mouseleave", hide);
    node.addEventListener("focusin", show);
    node.addEventListener("focusout", hide);
    return {
      update(next) { current = next; },
      destroy() {
        node.removeEventListener("mouseenter", show);
        node.removeEventListener("mouseleave", hide);
        node.removeEventListener("focusin", show);
        node.removeEventListener("focusout", hide);
        queueMicrotask(hide);
      }
    };
  }

  // Full screen: the interface takes the whole window, in the browser's full screen where it is allowed, so it can be shown to an audience.
  let stage = $state(false);
  async function setStage(on) {
    stage = on;
    try {
      if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      else if (!on && document.fullscreenElement) await document.exitFullscreen();
    } catch {
      // the wide layout works without the browser's full screen
    }
  }
  $effect(() => {
    if (stage) document.documentElement.setAttribute("data-stage", "on");
    else document.documentElement.removeAttribute("data-stage");
  });
  $effect(() => {
    const left = () => { if (!document.fullscreenElement) stage = false; };
    document.addEventListener("fullscreenchange", left);
    return () => {
      document.removeEventListener("fullscreenchange", left);
      document.documentElement.removeAttribute("data-stage");
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  });
  $effect(() => {
    if (!game && stage) setStage(false);
  });
  function onKey(e) {
    if (e.key === "Escape") pinned = null;
    else if ((e.key === "f" || e.key === "F") && game && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? "") && !e.target?.isContentEditable) {
      e.preventDefault();
      setStage(!stage);
    }
  }

  // The game board and the action panel each scroll inside the window; the height is what is left under the heading.
  let layoutEl = $state();
  $effect(() => {
    if (!layoutEl) return;
    stage;
    const measure = () => layoutEl.style.setProperty("--desk-top", `${layoutEl.getBoundingClientRect().top + window.scrollY}px`);
    measure();
    requestAnimationFrame(measure);
    const watch = new ResizeObserver(() => requestAnimationFrame(measure));
    watch.observe(layoutEl.parentElement);
    window.addEventListener("resize", measure);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", measure);
    };
  });
  // Who wrote the prompt and who made the picture, as a short line.
  function credit(c) {
    if (!c) return "";
    const parts = [];
    if (c.origin) parts.push(`Community card by ${c.origin.by}`);
    else if (c.author) parts.push(`Prompt: ${c.author}`);
    if (c.artist) parts.push(`Artwork: ${c.artist}${c.rights ? `, ${c.rights}` : ""}`);
    return parts.join(" · ");
  }
  $effect(() => {
    if (!game || game.phase !== "choose") reveal = null;
    if (!game) {
      inspect = null;
      pinned = null;
      openLog = new Set();
    }
  });
  function spin(opts = {}) {
    act((g) => {
      const next = sim.spinWheel(g, { scenarioDie: scenarioDie || undefined, ...opts });
      const w = next.wheel;
      reveal = w?.card_id ? { card: w.card_id } : w && (w.roll === 3 || w.roll === 4) ? { token: w.roll === 3 ? "co-optation" : "trojan-horse", team: sim.teamOf(next, sim.WHEEL[w.roll].team).name } : null;
      return next;
    });
  }

  const PLAYED = new Set(["a", "b", "contested"]);
  function pickField(id) {
    const f = game.fields.find((x) => x.id === id);
    const played = PLAYED.has(f.status);
    if (played) inspect = inspect === id ? null : id;
    if (!played || (game.phase === "choose" && team.tokens.length)) sel.fieldId = sel.fieldId === id && game.forced?.field_id !== id ? "" : id;
  }

  // The states before the last few steps, so a misclick can be taken back. Only steps taken with act() are kept; the session clock is not rewound.
  let history = $state.raw([]);
  const HISTORY_LIMIT = 30;

  async function commit(next, fresh = false, before = null) {
    const saved = await workspace.games.save({ ...next, id: fresh ? undefined : gameId });
    gameId = saved.id;
    if (fresh) history = [];
    else if (before) history = [...history.slice(-(HISTORY_LIMIT - 1)), before];
    game = { ...next };
    problem = "";
    if (fresh) goto(url(`/play?game=${saved.id}`), { replace: true, reset: false });
    resetSelection();
  }

  function resetSelection() {
    sel = { playerKey: "", cardId: "", fieldId: game?.forced?.field_id ?? "" };
  }

  function act(fn) {
    try {
      commit(fn(game), false, game);
    } catch (e) {
      problem = e.message;
    }
  }

  async function undo() {
    if (!history.length) return;
    const previous = history[history.length - 1];
    const rest = history.slice(0, -1);
    await commit(previous);
    history = rest;
  }

  function open(id) {
    const g = workspace.games.get(id);
    if (!g) return false;
    const { id: _id, created_at, updated_at, ...rest } = $state.snapshot(g);
    game = rest;
    gameId = id;
    history = [];
    resetSelection();
    return true;
  }

  let opened = false;
  $effect(() => {
    const id = page.url.searchParams.get("game");
    if (id && !opened && workspace.games.ready) opened = open(id);
  });

  async function remove(g) {
    if (!confirm(`Delete "${g.title}"?`)) return;
    await workspace.games.remove(g.id);
    if (gameId === g.id) leave();
  }

  function leave() {
    if (rec) {
      problem = "Stop the session first, so the recording is saved.";
      return;
    }
    game = null;
    gameId = null;
    history = [];
    opened = false;
    goto(url("/play"), { replace: true });
  }

  const team = $derived(game ? sim.teamOf(game, game.active) : null);
  const up = $derived(game && game.phase !== "over" ? sim.activePlayer(game) : null);
  const handsOpen = $derived(new Set(game && game.phase !== "over" ? sim.playableHands(game) : []));
  const side = $derived(game && game.teams.findIndex((t) => t.id === game.active) === 0 ? "first" : "second");
  const score = $derived(game ? sim.scores(game) : { a: 0, b: 0 });
  const forcedField = $derived(game?.forced ? game.fields.find((f) => f.id === game.forced.field_id) : null);
  const available = $derived(new Set(game ? sim.availableFields(game).map((f) => f.id) : []));
  const pending = $derived(game?.pending ?? null);
  const info = (id) => game?.cards[id] ?? null;
  const info0 = (id) => drafting?.cards[id] ?? null;

  // The move timer is a reference: it never stops a move, and the time used is kept with the move.
  let performStart = $state(null);
  let tick = $state(0);
  $effect(() => {
    if (game?.phase !== "perform") performStart = null;
    else performStart ??= Date.now();
    if (game?.phase !== "perform" && game?.phase !== "lightning") return;
    const id = setInterval(() => (tick += 1), 500);
    return () => clearInterval(id);
  });
  const elapsed = $derived.by(() => {
    tick;
    return performStart ? Math.floor((Date.now() - performStart) / 1000) : 0;
  });
  // A lightning round is one minute for both teams at once; it counts from the moment the round began, so a reload keeps it.
  const LIGHTNING_SECONDS = 60;
  const lightningElapsed = $derived.by(() => {
    tick;
    return game?.phase === "lightning" && game.lightning?.at ? Math.max(0, Math.floor((Date.now() - game.lightning.at) / 1000)) : 0;
  });
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // The facilitator's session clock. Start and Stop stamp the session; every move, roll, lightning round and wheel spin is stamped as it happens.
  let nowMs = $state(Date.now());
  const sessionState = $derived(game ? sim.sessionState(game) : "idle");
  $effect(() => {
    if (sessionState !== "running") return;
    const id = setInterval(() => (nowMs = Date.now()), 1000);
    return () => clearInterval(id);
  });
  const sessionSeconds = $derived(game?.session?.started_at != null ? Math.max(0, Math.floor(((game.session.ended_at ?? nowMs) - game.session.started_at) / 1000)) : 0);
  const hms = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const logTime = (entry) => (game?.session?.started_at != null && entry.at >= game.session.started_at ? hms(Math.floor((entry.at - game.session.started_at) / 1000)) : "");

  let startOpts = $state({ record: false, external: false, lead: 0 });
  let sessionMsg = $state("");
  let rec = $state.raw(null);
  let recorded = $state.raw(null);

  async function beginSession() {
    sessionMsg = "";
    let at = Date.now();
    let recording = null;
    if (startOpts.record) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"].find((m) => window.MediaRecorder?.isTypeSupported(m)) ?? "";
        const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
        const chunks = [];
        recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        // The session clock and the recording start from the same instant, so the times match the recording.
        at = Date.now();
        recorder.start(1000);
        const type = recorder.mimeType || mime || "audio/webm";
        rec = { recorder, stream, chunks, type };
        recording = { source: "browser", started_at: at, mime: type, file: `${slugify(game.title) || "game"}-session.${type.includes("ogg") ? "ogg" : type.includes("mp4") ? "m4a" : "webm"}` };
      } catch (e) {
        sessionMsg = `The microphone could not be opened (${e.message || e.name}), so the session has not started. Untick the recording to start the clock without it.`;
        return;
      }
    } else if (startOpts.external) {
      recording = { source: "external", started_at: at - Math.round(Number(startOpts.lead) || 0) * 1000, mime: null, file: null };
    }
    act((g) => sim.startSession(g, { at, recording }));
  }

  function saveRecording() {
    if (!recorded) return;
    const a = document.createElement("a");
    a.href = recorded.url;
    a.download = recorded.name;
    document.body.append(a);
    a.click();
    a.remove();
  }

  function stopRecorder() {
    return new Promise((resolve) => {
      const r = rec;
      if (!r) return resolve(null);
      rec = null;
      const done = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        if (recorded?.url) URL.revokeObjectURL(recorded.url);
        recorded = { url: URL.createObjectURL(new Blob(r.chunks, { type: r.type })), name: game?.session?.recording?.file ?? "session-recording.webm" };
        saveRecording();
        resolve(recorded);
      };
      if (r.recorder.state === "inactive") done();
      else {
        r.recorder.onstop = done;
        r.recorder.stop();
      }
    });
  }

  async function endSession() {
    if (!confirm("Stop the session? Times stop counting here.")) return;
    const at = Date.now();
    act((g) => sim.stopSession(g, { at }));
    await stopRecorder();
  }

  // A game that ends by itself closes the session, and the recording is saved with it.
  $effect(() => {
    if (rec && game?.session?.ended_at != null) stopRecorder();
  });
  onDestroy(() => rec?.stream.getTracks().forEach((t) => t.stop()));

  // After a failed roll someone tells why it failed. The prompt depends on whether the score was high or low.
  let storyBy = $state("");
  let storyText = $state("");
  let skippedStory = $state(-1);
  const lastIndex = $derived(game ? game.moves.length - 1 : -1);
  const lastMove = $derived(game && lastIndex >= 0 ? game.moves[lastIndex] : null);
  const needsStory = $derived(Boolean(lastMove && !lastMove.success && !lastMove.failure_story && skippedStory !== lastIndex && game.phase !== "over"));
  const reading = $derived(lastMove && !lastMove.success ? sim.failureReading(lastMove.score, lastMove.dice_roll) : null);
  function tellStory() {
    act((g) => sim.addFailureStory(g, lastIndex, { by: storyBy, text: storyText }));
    storyText = "";
  }

  // Anyone can comment on any move, whether or not it landed.
  let commentBy = $state("");
  let commentKind = $state("peerticipant");
  let commentText = $state("");
  function addComment() {
    act((g) => sim.addComment(g, lastIndex, { by: commentBy, kind: commentKind, text: commentText }));
    commentText = "";
  }
  const wrap = $derived(game && game.phase === "over" ? summarize(game) : null);

  // A mirror sends the game in with whatever recordings it has; moderators turn it into an edition.
  let send = $state({ audio: "", video: "", transcript: "", notes: "" });
  async function chooseTranscript(event) {
    const file = event.currentTarget.files?.[0];
    if (file) send.transcript = await file.text();
    event.currentTarget.value = "";
  }
  function submitGame() {
    const recordings = [send.audio && { kind: "audio", url: send.audio.trim() }, send.video && { kind: "video", url: send.video.trim() }, game.session?.recording?.file && { kind: "audio", file: game.session.recording.file, note: "Recorded in the browser during the session. Send this file with the submission." }].filter(Boolean);
    const pack = sim.toSubmission(game, { date: new Date().toISOString().slice(0, 10), recordings, transcript: send.transcript, notes: send.notes });
    download(`${slugify(game.title) || "game"}-submission.json`, JSON.stringify(pack, null, 2));
    commit({ ...game, submission: { status: "with moderators", at: pack.submitted_at } });
    notice.say("Saved and downloaded. In the shared version this goes straight to the moderators. For now, send them the file.");
  }

  function chooseCard(playerKey, cardId, shared = false) {
    sel.cardId = cardId;
    sel.playerKey = shared && !sel.playerKey ? up.key : playerKey;
  }

  function playSelected() {
    act((g) => sim.playCard(g, { playerKey: sel.playerKey, cardId: sel.cardId, fieldId: sel.fieldId }));
  }

  const fieldOwner = (f) => (f.status === "a" || f.status === "b" ? sim.teamOf(game, f.status).name : f.status === "contested" ? "Contested" : "Open");

  function exportDraft() {
    const draft = sim.toSessionDraft(game, { date: new Date().toISOString().slice(0, 10) });
    download(`${slugify(game.title) || "game"}-draft.json`, JSON.stringify(draft, null, 2));
  }

  const handView = $derived(game && team ? team.players.map((p) => ({ ...p, hand: game.hands[p.key], open: handsOpen.has(p.key) })) : []);
  // Closed hands show only the hand being played from; with one player up that is the player who is up.
  const shownHands = $derived.by(() => {
    const rank = (p) => (p.key === up?.key ? 2 : p.open ? 1 : 0);
    const first = [...handView].sort((a, b) => rank(b) - rank(a));
    if (game?.config.visibility !== "closed") return first;
    const choices = first.filter((p) => p.open);
    return choices.length === 1 ? choices : first.filter((p) => p.key === sel.playerKey);
  });
  const lockedWedges = $derived(game ? sim.lockedIn(game) : new Map());
  // The selected field belongs to the other team and sits in a wedge it has locked in.
  const tokenAgainstLock = $derived.by(() => {
    const f = game && sel.fieldId ? game.fields.find((x) => x.id === sel.fieldId) : null;
    const opp = team?.id === "a" ? "b" : "a";
    return Boolean(f && f.status === opp && lockedWedges.get(f.wedge) === opp);
  });
  // While a lightning round is on, its field already shows as contested; the winner's colour replaces that when it ends.
  const inLightning = (f) => game?.phase === "lightning" && game.lightning?.field_id === f.id;
  const boardTiles = $derived(game ? game.fields.map((f) => ({
    id: f.id,
    wedge: f.wedge,
    slot: Number(f.id.split("-")[1]),
    name: f.arena.name,
    owner: inLightning(f) ? "Contested" : fieldOwner(f),
    cards: f.cards.filter((c) => c.card_id).map((c) => info(c.card_id)?.title),
    tokens: f.cards.filter((c) => c.token).map((c) => c.token),
    status: inLightning(f) ? "contested" : f.status,
    locked: lockedWedges.get(f.wedge) ?? "",
    disabled: !PLAYED.has(f.status) && (game.phase !== "choose" || (!available.has(f.id) && !team.tokens.length))
  })) : []);
  const effects = $derived(game ? sim.activeEffects(game) : []);
  // A new card the audience is to pick, or has still to be drawn, comes before any card is played.
  const drawDue = $derived(Boolean(game && !game.mirror && game.phase === "choose" && (game.offer || sim.owedDraws(game) > 0)));
  // What to do next while a team chooses, so the table can tell a game that is waiting for a click from one that has run out of moves.
  const nextStep = $derived.by(() => {
    if (!game || game.phase !== "choose" || !team) return "";
    if (game.offer) return "Next: the audience chooses one of the three cards, then click the one they chose.";
    if (drawDue) return `Next: ${team.name} has a new card to draw. Show three cards to the audience, or draw at random.`;
    const openFields = sim.availableFields(game).length;
    const cards = game.mirror ? 1 : [...handsOpen].reduce((n, k) => n + game.hands[k].length, 0) + team.shared.length;
    const token = team.tokens.length ? " Or use a token: tap a field the other team holds, or a contested one, and press the token button." : "";
    if (!cards) return `${team.name} has no card left to play. Press Pass.${token}`;
    if (!openFields) return `No open field is left to play on. Press Pass.${token}`;
    if (!sel.cardId) return `Next: pick a card${game.mirror ? " from the deck" : ` from ${up.name}'s hand or a shared card`}.${game.forced ? ` The move goes on ${forcedField?.arena.name}, which the other team just claimed.` : ""}`;
    if (!sel.fieldId) return "Next: pick a field on the board.";
    return "Next: press Play card, or pick another card or field first.";
  });
  // A held effect waits in front of its team until it is used; the rest are running.
  const isHeld = (e) => e.uses != null || e.until_round >= 999;
  const running = $derived(effects.filter((e) => !isHeld(e)));
  const holding = $derived(effects.filter(isHeld));
  const teamNames = (e) => (e.teams.length ? e.teams.map((id) => sim.teamOf(game, id).name).join(" and ") : "Nobody");
</script>

<svelte:head><title>Play · Game-Changers Game Commons</title></svelte:head>
<svelte:window onkeydown={onKey} />

{#if !game && drafting}
  <div class="page-head">
    <h1>Choose starting cards</h1>
    <p class="lede">Each player picks their starting cards from their team's deck. Anything left empty is dealt at random.{visibility === "closed" ? " Hands are closed, so let each player choose while the others look away." : ""}</p>
  </div>

  {#each draftTeams as t (t.id)}
    <section class="draft-team">
      <div class="section-head"><h2>{t.name}</h2><span class="muted small">{t.deck.length} cards in the deck</span></div>
      <div class="segmented" role="group" aria-label={`Choosing for, ${t.name}`}>
        {#each t.slots as s (s.key)}
          <button type="button" aria-pressed={activeSlot[t.id] === s.key} onclick={() => (activeSlot[t.id] = s.key)}>{s.label} ({(picks[s.key] ?? []).length}/{s.need})</button>
        {/each}
      </div>
      <ul class="pick-grid">
        {#each t.deck as id (id)}
          {@const owner = takenBy.get(id)}
          {@const mine = owner?.key === activeSlot[t.id]}
          <li>
            <button
              type="button"
              aria-pressed={mine}
              class:taken={owner && !mine}
              disabled={Boolean(owner && !mine)}
              title={owner && !mine ? `Chosen by ${owner.label}` : undefined}
              onclick={() => pickCard(t, id)}
            >
              {#if info0(id)?.image}<img src={fileUrl(info0(id).image)} alt={info0(id).text} />{:else}<div class="own">{info0(id)?.title}</div>{/if}
              <div class="cap">{info0(id)?.title}{owner && !mine ? ` · ${owner.label}` : ""}</div>
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/each}

  <div class="actions sticky-actions">
    <button class="btn primary" type="button" onclick={startDrafted}>Start game</button>
    <button class="btn" type="button" onclick={() => (picks = {})}>Clear choices</button>
    <button class="btn" type="button" onclick={() => (drafting = null)}>Back</button>
    {#if setupError}<span class="status" style="color: var(--side-second)" role="alert">{setupError}</span>{/if}
  </div>
{:else if !game}
  <div class="page-head">
    <h1>Play</h1>
    <p class="lede">A facilitator's table for a game: it deals the cards, tracks fields, scores the audience votes, rolls the dice and spins the wheel. Games are saved in this browser, and a finished one can be exported as a draft session.</p>
  </div>

  <div class="builder">
    <div>
      <h2>New game</h2>
      <p class="small muted" style="margin-top: 0.75rem">Playing with friends? Each can bring their own deck: ask them for a backup file from My gallery, and load it here. Their cards, decks and editions join yours.</p>
      <p><label class="btn file-btn">Load a deck from a file<input type="file" accept="application/json,.json" onchange={bringDeck} /></label>
        {#if brought}<span class="status" role="status">{brought}</span>{/if}
      </p>
      {#if playable.length}
        <div class="field" style="margin-top: 1rem">
          <label for="edition">Edition</label>
          <select id="edition" bind:value={editionId}>
            {#each playable as e}<option value={e.id}>{e.name} ({e.team_a} vs {e.team_b})</option>{/each}
          </select>
          {#each data.playable.filter((p) => !playable.some((e) => e.id === `edition-${p.id}`)) as p (p.id)}
            <p class="small muted" style="margin-top: 0.5rem">Proposed set: {p.name}. <button class="btn" type="button" onclick={() => usePlayable(p)}>Add it to play</button></p>
          {/each}
        </div>
        <div class="field">
          <label for="board">Board size</label>
          <select id="board" bind:value={boardId}>
            {#each boardOptions as b (b.id)}
              {@const g = sim.BOARD_GUIDE[b.size * 2]}
              <option value={b.id}>{b.name}: {b.size * 2} fields{g ? `, about ${g.minutes} min` : ""}{b.size === 3 || b.size === 4 ? " (recommended)" : ""}</option>
            {/each}
          </select>
        </div>

        <div class="segmented" role="group" aria-label="Team size">
          {#each ["1v1", "2v2", "3v3", "custom"] as m}
            <button type="button" aria-pressed={mode === m} onclick={() => (mode = m)}>{m === "custom" ? "Custom" : `${m}${m === "2v2" || m === "3v3" ? " (recommended)" : ""}`}</button>
          {/each}
        </div>

        {#if guide}
          <p class="recommend">
            {fieldCount} fields, about {guide.minutes} minutes. {guide.note}
            {#if balanced}<span class="good">A balanced choice with {mode}.</span>{:else}The most balanced flow is 6 to 8 fields with two or three players per side.{/if}
            <span class="muted">Times exclude introductions and discussion. {guide.brisk} with strict one-minute timers.</span>
          </p>
        {/if}

        {#if mode === "custom"}
          <div class="field-row">
            <div class="field">            <label for="ca">Status quo team players</label><input id="ca" type="number" min="1" max="8" bind:value={custom.a} /></div>
                        <div class="field"><label for="cb">Transformation team players</label><input id="cb" type="number" min="1" max="8" bind:value={custom.b} /></div>
          </div>
        {/if}

        <div class="field-row">
          <div class="field"><label for="na">{edition?.team_a} players (comma separated, optional)</label><input id="na" type="text" bind:value={names.a} placeholder="Max, Beth" /></div>
          <div class="field"><label for="nb">{edition?.team_b} players (comma separated, optional)</label><input id="nb" type="text" bind:value={names.b} placeholder="Ela, Laura" /></div>
        </div>

        <div class="field-row">
          <div class="field"><label for="ms">Start cards per player</label><input id="ms" type="number" min="0" max="12" bind:value={manual.start} /></div>
          <div class="field"><label for="msh">Shared cards per team</label><input id="msh" type="number" min="0" max="12" bind:value={manual.shared} /></div>
          <div class="field">
            <label for="md">Draws after a team's first… cards</label>
            <input id="md" type="number" min="0" max="99" bind:value={manual.draws} disabled={manual.all} />
          </div>
        </div>
        <label class="check"><input type="checkbox" bind:checked={manual.all} /> Keep drawing: one new card after every card played, while the deck lasts</label>
        <label class="check"><input type="checkbox" bind:checked={endless} /> Endless supply: keep drawing, and when a deck runs out its discards are shuffled back in, so nobody runs out of cards</label>
        <label class="check"><input type="checkbox" bind:checked={audienceDraw} /> The audience picks each new card: instead of a random draw, three cards from the team's deck are shown at the start of its next turn and the audience says which one the player gets. Starting hands are unchanged</label>
        <p class="hint">
          {#if standard}
            Standard for {fieldCount} fields, {mode}: {standard.start} start {standard.start === 1 ? "card" : "cards"} per player, {standard.shared} shared, {sim.drawLabel(standard.draws)}. That is about {((standard.start * +mode[0] + standard.shared + standard.draws) / fieldCount).toFixed(1)} cards per field for each team, a few more than the board needs.
            <button type="button" class="link-btn" onclick={() => (manual = { start: standard.start, shared: standard.shared, draws: standard.draws, all: false })}>Use the standard</button>
          {:else}
            There is no standard setup for {mode === "custom" ? "custom team sizes" : mode}. These are suggested numbers.
          {/if}
          Shared cards can be played by any player on the team, once.
        </p>

        <div class="segmented" role="group" aria-label="Starting cards" style="margin-top: 1.25rem">
          <button type="button" aria-pressed={dealMode === "random"} onclick={() => (dealMode = "random")}>Random deal</button>
          <button type="button" aria-pressed={dealMode === "choose"} onclick={() => (dealMode = "choose")}>Players choose their cards</button>
        </div>

        <div class="segmented" role="group" aria-label="Hand visibility">
          <button type="button" aria-pressed={visibility === "open"} onclick={() => (visibility = "open")}>Open hands</button>
          <button type="button" aria-pressed={visibility === "closed"} onclick={() => (visibility = "closed")}>Closed hands</button>
        </div>

        <div class="segmented" role="group" aria-label="Who opens the first round" style="margin-top: 1.25rem">
          <button type="button" aria-pressed={opening === "first"} onclick={() => (opening = "first")}>The status quo team opens</button>
          <button type="button" aria-pressed={opening === "coin"} onclick={() => (opening = "coin")}>Coin flip</button>
          <button type="button" aria-pressed={opening === "power"} onclick={() => (opening = "power")}>By power in the world</button>
        </div>
        {#if opening === "power"}
          <div class="field-row">
            <div class="field"><label for="pw-a">{edition?.team_a}: power, 0 to 6</label><input id="pw-a" type="number" min="0" max="6" bind:value={power.a} /></div>
            <div class="field"><label for="pw-b">{edition?.team_b}: power, 0 to 6</label><input id="pw-b" type="number" min="0" max="6" bind:value={power.b} /></div>
          </div>
          <p class="hint">Ask the room how much power each position has today, outside the game, from 0 to 6, and take the average. Level is a coin flip. Each point of difference gives the stronger team one more chance in twelve, and a gap of six is certain. {edition?.team_a} opens in {odds} chances of 12.</p>
        {:else if opening === "coin"}
          <p class="hint">A fair coin decides who opens the first round. After that, the team that opened keeps opening until the other leads by one point (it opens on a roll of 6), two (a 50:50 roll) or three (it opens).</p>
        {/if}

        <label class="check" style="margin-top: 1rem"><input type="checkbox" bind:checked={mixed} /> Mixed hands: each team gets half of the challenges and half of the interventions, for two teams of one ideology</label>

        <div class="segmented" role="group" aria-label="How time is kept" style="margin-top: 1.25rem">
          <button type="button" aria-pressed={timing === "move"} onclick={() => (timing = "move")}>A limit for each move</button>
          <button type="button" aria-pressed={timing === "clock"} onclick={() => (timing = "clock")}>A clock for each team</button>
        </div>
        {#if timing === "clock"}
          <div class="field"><label for="clock-min">Minutes on each team's clock</label><input id="clock-min" type="number" min="1" max="240" placeholder={String(fieldCount * 2)} bind:value={clockMinutes} /></div>
          <p class="hint">Each team has one clock for the whole game, by default two minutes for each move it will make, about one for each field. The team keeps its own time: it says or signals when its turn has ended, and whoever runs the table presses Performance finished. A move can take what it needs, or say a lot in a little. A Time Gift or Time Squeeze wildcard adds to or takes from the clock once, for the rounds it would have lasted. A clock that runs out does not stop anything: agree beforehand what happens, for example thirty seconds for each remaining move.</p>
        {/if}

        <label class="check" style="margin-top: 1rem"><input type="checkbox" bind:checked={tokenCards} onchange={() => (manual.shared = Math.max(0, (+manual.shared || 0) + (tokenCards ? tokenExtra : -tokenExtra)))} /> Variation: a Trojan Horse or Co-optation token needs a shared card too, and only that card is used for the attempt{tokenCards ? ` (the shared cards went up by ${tokenExtra}, because each token spends one)` : ""}</label>

        <label class="check" style="margin-top: 1.25rem"><input type="checkbox" bind:checked={mirror.on} /> I am mirroring a game played somewhere else, to document it</label>
        {#if mirror.on}
          <div class="field"><label for="mirror-by">Your name, as the documenter</label><input id="mirror-by" type="text" bind:value={mirror.by} placeholder="e.g. Ela" /></div>
          <p class="hint">The mirror follows the game as it happens: pick whichever card was played, the field, the score and the die. Cards are not dealt. Set up the edition first, with every custom card and playing field, so that what was played can be picked. When it is over you can send the game in with the recordings.</p>
        {/if}

        <div class="actions">
          <button class="btn primary" type="button" onclick={start}>Start game</button>
          {#if setupError}<span class="status" style="color: var(--side-second)" role="alert">{setupError}</span>{/if}
        </div>
      {:else}
        <p class="muted" style="margin-top: 1rem">You need a playable edition first: a board, three decks that meet the minimums, and two team names. <a href={url("/make/edition")}>Open the edition builder</a>, or start from an example.</p>
        <div class="actions"><button class="btn primary" type="button" onclick={() => createExampleEdition(cat)}>Create an example edition</button>
          {#each data.playable as p (p.id)}<button class="btn" type="button" onclick={() => usePlayable(p)}>Play the proposed set: {p.name}</button>{/each}
        </div>
      {/if}
    </div>

    <div>
      <h2 style="font-size: 1.25rem">Saved games</h2>
      {#if workspace.games.items.length}
        <ul class="saved-list" style="margin-top: 1rem">
          {#each [...workspace.games.items].sort((a, b) => b.updated_at.localeCompare(a.updated_at)) as g (g.id)}
            <li>
              <span><strong>{g.title}</strong> <span class="muted small">Round {g.round}{g.phase === "over" ? " · finished" : ""}</span></span>
              <span class="small">
                <button type="button" class="link-btn" onclick={() => { opened = open(g.id); goto(url(`/play?game=${g.id}`), { replace: true }); }}>Resume</button> ·
                <button type="button" class="link-btn danger" onclick={() => remove(g)}>Delete</button>
              </span>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="muted" style="margin-top: 1rem">No games yet.</p>
      {/if}
    </div>
  </div>
{:else}
  <div class="play-bar">
    <div class="bar-title">
      <p class="eyebrow">Round {game.round} · {game.phase === "over" ? "Game over" : `${team.name} to play${game.mirror ? "" : `, ${up.name} is up`}`}</p>
      <h1>{game.title}</h1>
    </div>
    <p class="scoreboard">
      <span class="side-0">{game.teams[0].name} <strong>{score.a}</strong>{#each game.teams[0].tokens as k, i}<Token kind={k} size="1.3rem" tilt={i % 2 ? 9 : -9} />{/each}</span>
      <span class="muted">·</span>
      <span class="side-1">{game.teams[1].name} <strong>{score.b}</strong>{#each game.teams[1].tokens as k, i}<Token kind={k} size="1.3rem" tilt={i % 2 ? 9 : -9} />{/each}</span>
    </p>
    {#if game.clock}
      <p class="clocks" role="group" aria-label="Team clocks">
        {#each game.teams as tm, i (tm.id)}
          {@const running = game.phase === "perform" && game.active === tm.id}
          {@const left = sim.clockLeft(game, tm.id, running ? elapsed : 0)}
          <span class={`clockface side-${i}`} class:running class:low={left > 0 && left <= 30} class:over={left <= 0} role="timer" aria-label={`${tm.name} clock`}>
            <span class="small muted">{tm.name}</span>
            <strong>{left < 0 ? "−" : ""}{clock(Math.abs(left))}</strong>
          </span>
        {/each}
      </p>
    {/if}
    <button class="btn undo-btn" type="button" disabled={!history.length} title="Take back the last step, if something was entered by mistake" onclick={undo}>Undo</button>
    <button class="btn stage-btn" type="button" aria-pressed={stage} title="Full screen for an audience (F)" onclick={() => setStage(!stage)}>{stage ? "Exit full screen" : "Full screen"}</button>
  </div>

  {#if problem}<p class="notice" role="alert" style="border-color: var(--side-second); color: var(--side-second); margin-bottom: 0.75rem">{problem}</p>{/if}

  {#snippet facilitatorBox()}
  <section class="facilitator" aria-label="Facilitator">
    <p class="eyebrow">Facilitator</p>
    {#if sessionState === "idle"}
      {#if game.phase !== "over"}
        <p class="small">Start the session to time-stamp the game as it is played. Every card, score, roll, lightning round and wheel spin gets its time, so the export arrives with times and a moderator has less to do.</p>
        <label class="check"><input type="checkbox" bind:checked={startOpts.record} /> Record audio on this device. Everyone at the table agrees first. The file stays on this device and downloads when you stop.</label>
        {#if !startOpts.record}
          <label class="check"><input type="checkbox" bind:checked={startOpts.external} /> I am recording somewhere else</label>
          {#if startOpts.external}
            <div class="field"><label for="lead">My recording started this many seconds before I pressed Start</label><input id="lead" type="number" step="1" bind:value={startOpts.lead} /><p class="hint">0 if you started both at the same moment, a negative number if the recording started later.</p></div>
          {/if}
        {/if}
        <div class="actions"><button class="btn primary" type="button" onclick={beginSession}>Start session</button></div>
      {:else}
        <p class="small muted">The session was not timed.</p>
      {/if}
    {:else if sessionState === "running"}
      <p class="timer"><strong role="timer" aria-label="Session time">{hms(sessionSeconds)}</strong> <span class="small muted">{game.session.recording?.source === "browser" ? "Session running, recording audio." : game.session.recording ? "Session running, timed to your own recording." : "Session running."}</span></p>
      <div class="actions"><button class="btn" type="button" onclick={endSession}>Stop session</button></div>
    {:else}
      <p class="small">Session stopped. It lasted {hms(sessionSeconds)}, and the times are in the export.{#if recorded} <button type="button" class="link-btn" onclick={saveRecording}>Download the recording again</button>{/if}</p>
    {/if}
    {#if sessionMsg}<p class="notice" role="alert">{sessionMsg}</p>{/if}
  </section>
  {/snippet}

  {#snippet cardLine(id)}
    {@const c = info(id)}
    {#if c}
      <div class="card-line">
        {#if c.image}<button type="button" class="zoom-btn" aria-label={`Enlarge ${c.title}`} onclick={() => (pinned = id)} use:hoverZoom={id}><img src={fileUrl(c.image)} alt={c.text} loading="lazy" /></button>{/if}
        <div>
          <p class="card-line-title"><strong>{c.title}</strong> <span class="muted small type-label">{c.type}</span></p>
          {#if c.text && c.text !== c.title}<p class="small">{c.text}</p>{/if}
          {#if credit(c)}<p class="small muted">{credit(c)}</p>{/if}
        </div>
      </div>
    {/if}
  {/snippet}

  {#snippet pickCard(id, { disabled = false, title = undefined, onpick })}
    <li use:hoverZoom={id}>
      <button type="button" aria-pressed={sel.cardId === id} {disabled} class:locked={disabled} {title} onclick={onpick}>
        {#if info(id)?.image}<img src={fileUrl(info(id).image)} alt={info(id).text} />{:else}<div class="own">{info(id)?.title}</div>{/if}
        <div class="cap">{info(id)?.title}</div>
      </button>
      {#if info(id)?.image}<button type="button" class="enlarge" aria-label={`Enlarge ${info(id).title}`} onclick={() => (pinned = id)}>⤢</button>{/if}
    </li>
  {/snippet}

  <div class="builder play-layout" bind:this={layoutEl}>
    <div class="play-left">
      <div class="board-box">
      <PlayBoard
        size={game.board.size}
        buzzwords={game.board.wedges.map((w) => w.buzzword.name)}
        tiles={boardTiles}
        locks={[...lockedWedges].map(([wedge, owner]) => ({ wedge, team: owner }))}
        selectedId={game.phase === "choose" ? sel.fieldId : ""}
        onpick={pickField}
      />
      </div>

      {#if inspect}
        {@const f = game.fields.find((x) => x.id === inspect)}
        {@const history = game.moves.filter((m) => m.arena === (f.arena.id ?? null) && m.buzzword === (f.buzzword.id ?? null))}
        {@const tokensOn = f.cards.filter((c) => c.token)}
        <section class="field-cards" aria-label={`Cards on ${f.arena.name}`}>
          <div class="inspect-head"><p class="eyebrow">On {f.arena.name}: {fieldOwner(f).toLowerCase()}</p><button class="link-btn small" type="button" onclick={() => (inspect = null)}>Close</button></div>
          {#each history as m, i (i)}
            <div class="move-cards">
              {@render cardLine(m.card)}
              <p class="small muted"><span class="chip">{sim.teamOf(game, m.team).name}</span> {m.player}, round {m.round}{m.response ? ", in response" : ""}. Audience {m.score}, die {m.dice_roll}: {m.success ? "it landed" : "it failed and the card was discarded"}.</p>
            </div>
          {/each}
          {#each tokensOn as c, i (i)}
            <div class="move-cards token-line">
              <Token kind={c.token} size="2.5rem" tilt={-8} />
              <p class="small"><strong>{c.token === "trojan-horse" ? "Trojan Horse" : "Co-optation"} token</strong> <span class="muted">· {sim.teamOf(game, c.team).name} took the field with it</span></p>
            </div>
          {/each}
          {#if !history.length && !tokensOn.length}<p class="small muted">Nothing has been played here yet.</p>{/if}
        </section>
      {/if}

      {@render facilitatorBox()}

      <h3 class="log-head">Log</h3>
      <ol class="game-log">
        {#each logView as { entry, i } (i)}
          <li>
            <span class="muted small">R{entry.round}{#if logTime(entry)} · {logTime(entry)}{/if}</span> {entry.text}
            {#if entry.cards?.length}
              <button type="button" class="link-btn small" aria-expanded={openLog.has(i)} onclick={() => toggleLog(i)}>{openLog.has(i) ? "Hide the cards" : "Show the cards"}</button>
              {#if openLog.has(i)}<div class="log-cards">{#each entry.cards as id (id)}{@render cardLine(id)}{/each}</div>{/if}
            {/if}
          </li>
        {/each}
      </ol>
    </div>

    <div class="preview play-right">
      {#if reveal && game.phase === "choose"}
        <section class="reveal" aria-label={reveal.token ? "The wheel gave a token" : "The wheel landed on a wildcard"}>
          {#if reveal.token}
            <p class="eyebrow">The wheel gave a token</p>
            <div class="token-reveal">
              <Token kind={reveal.token} size="7rem" tilt={-9} />
              <div>
                <h3>{reveal.token === "trojan-horse" ? "Trojan Horse" : "Co-optation"} token</h3>
                <p class="small">{reveal.team} may use it on its turn, on a field the other team holds or that is contested.</p>
              </div>
            </div>
          {:else if info(reveal.card)}
            {@const w = info(reveal.card)}
            {@const sc = game.wheel?.scenario}
            <p class="eyebrow">{sc ? "The wheel landed on a scenario wildcard" : "The wheel landed on a wildcard"}</p>
            {#if sc}
              <div class="scenario-pair">
                <figure>
                  {#if w.image}<img class="card-art" src={fileUrl(w.image)} alt={w.text} />{/if}
                  <figcaption><strong>{w.title}</strong></figcaption>
                </figure>
                <figure>
                  {#if sc.outcome.image}<img class="card-art" src={fileUrl(sc.outcome.image)} alt={sc.outcome.text} />{/if}
                  <figcaption><strong>{sc.outcome.title ?? sc.outcome.label ?? "Scenario"}</strong></figcaption>
                </figure>
              </div>
              <p class="prose" style="margin: 0.5rem 0"><span>{sc.outcome.text}</span></p>
              {#if sc.effect}<p class="prose" style="margin: 0.5rem 0"><strong>Effect.</strong> {sc.effect.text}</p><p class="small muted">{sc.effect.how}{sc.effect.note ? ` ${sc.effect.note}` : ""}</p>{/if}
              <p class="small muted">{[credit(w), sc.outcome.author ? `Scenario: ${sc.outcome.author}` : ""].filter(Boolean).join(" · ")}</p>
              <p class="small muted">{sc.explain}</p>
            {:else}
              <div class="pending">
                {#if w.image}<img class="card-art" src={fileUrl(w.image)} alt={w.text} />{/if}
                <h3>{w.title}</h3>
                {#if w.text && w.text !== w.title}<p class="prose" style="margin: 0.5rem 0"><span>{w.text}</span></p>{/if}
                {#if credit(w)}<p class="small muted">{credit(w)}</p>{/if}
                {#each (game.effects ?? []).filter((x) => x.id === game.wheel?.effect_id && x.note) as x (x.id)}<p class="small muted">{x.note}</p>{/each}
              </div>
            {/if}
          {/if}
          <div class="actions"><button class="btn" type="button" onclick={() => (reveal = null)}>Continue</button></div>
        </section>
      {/if}
      {#snippet effectRow(e, held)}
        {@const card = info(e.card_id)}
        {@const art = reveal?.card === e.card_id && game.phase === "choose" ? null : (e.image ?? card?.image)}
        <div class="effect" class:rule-only={!e.enforced && !held} class:with-art={Boolean(art)}>
          {#if art}<button type="button" class="zoom-btn" aria-label={`Enlarge ${e.title ?? card.title}`} onclick={() => (pinned = e.card_id)} use:hoverZoom={e.card_id}><img class="effect-art" src={fileUrl(art)} alt={card?.text} /></button>{/if}
          <div class="effect-body">
            <p class="effect-title"><strong>{e.title ?? card?.title ?? "Wildcard"}</strong>{#if e.title && card} <span class="muted small">· {card.title}</span>{/if}</p>
            <p class="effect-meta small muted"><span class="chip">{held ? `Held by ${teamNames(e)}` : teamNames(e)}</span> {sim.lastsText(game, e)}</p>
            <p class="effect-text">{e.text}</p>
            <p class="small muted">{sim.howItPlays(e)}{e.params.field_id ? ` Field: ${game.fields.find((f) => f.id === e.params.field_id)?.arena.name}.` : ""}{e.note ? ` ${e.note}` : ""}</p>
            {#if e.needs_field}
              <div class="actions">
                <select aria-label="Field for the effect" bind:value={effectField[e.id]}>
                  <option value="">Choose the field</option>
                  {#each game.fields as f}<option value={f.id}>{f.arena.name}</option>{/each}
                </select>
                <button class="btn" type="button" disabled={!effectField[e.id]} onclick={() => act((g) => sim.chooseEffectField(g, e.id, effectField[e.id]))}>Apply to this field</button>
              </div>
            {/if}
            {#if !e.enforced}<button class="link-btn small" type="button" onclick={() => act((g) => sim.dismissEffect(g, e.id))}>{held ? "Used" : "Done"}</button>{/if}
          </div>
        </div>
      {/snippet}
      {#if running.length}
        <section class="effects" aria-label="In effect now">
          <p class="eyebrow">In effect now</p>
          {#each running as e (e.id)}{@render effectRow(e, false)}{/each}
        </section>
      {/if}
      {#if holding.length}
        <section class="effects" aria-label="Held to use later">
          <p class="eyebrow">Held, to use later</p>
          {#each holding as e (e.id)}{@render effectRow(e, true)}{/each}
        </section>
      {/if}
      {#if needsStory}
        <section class="story" aria-label="Why it failed">
          <p class="eyebrow">Why did it fail?</p>
          <p><strong>{reading.label}.</strong> {reading.ask}</p>
          <p class="small muted">Someone in the audience, a player or the facilitator tells it, from what was said. It is feedback for the players, like a comment.</p>
          <div class="field"><label for="story-by">Told by</label><input id="story-by" type="text" bind:value={storyBy} placeholder="Someone in the audience" /></div>
          <div class="field"><label for="story-text">The story</label><textarea id="story-text" rows="3" bind:value={storyText}></textarea></div>
          <div class="actions">
            <button class="btn primary" type="button" disabled={!storyText.trim()} onclick={tellStory}>Add the story</button>
            <button class="btn" type="button" onclick={() => (skippedStory = lastIndex)}>Skip</button>
          </div>
        </section>
      {/if}
      {#if game.phase === "choose"}
        <p class="eyebrow">{team.name}: choose a card and a field</p>
        {#if nextStep}<p class="next-step" role="status">{nextStep}</p>{/if}
        {#if drawDue}
          <section class="draw-pick" aria-label="A new card">
            {#if game.offer}
              <p class="eyebrow">The audience chooses</p>
              <p class="draw-prompt">Which card should {team.name} get? Say the number, or hold up one, two or three fingers.</p>
              <ul class="pick-grid offer-grid">
                {#each game.offer.options as id, i (id)}
                  <li use:hoverZoom={id}>
                    <button type="button" onclick={() => act((g) => sim.pickOffer(g, id))}>
                      {#if info(id)?.image}<img src={fileUrl(info(id).image)} alt={info(id).text} />{:else}<div class="own">{info(id)?.title}</div>{/if}
                      <div class="cap"><strong>{i + 1}</strong> {info(id)?.title}</div>
                    </button>
                    {#if info(id)?.image}<button type="button" class="enlarge" aria-label={`Enlarge ${info(id).title}`} onclick={() => (pinned = id)}>⤢</button>{/if}
                  </li>
                {/each}
              </ul>
              <div class="actions"><button class="btn" type="button" onclick={() => act((g) => sim.pickOffer(g))}>Pick at random instead</button></div>
            {:else}
              <p class="eyebrow">A new card for {team.name}</p>
              <p class="small">Three cards from the deck are shown and the audience picks the one the player receives, or leave it to chance.</p>
              <div class="actions">
                <button class="btn primary" type="button" onclick={() => act((g) => sim.offerDraw(g))}>Show three cards to the audience</button>
                <button class="btn" type="button" onclick={() => act(sim.drawAtRandom)}>Draw at random</button>
              </div>
            {/if}
          </section>
        {/if}
        {#if forcedField}<p class="notice" style="margin-bottom: 1rem">Respond in {forcedField.arena.name}: the other team just claimed it.</p>{/if}

        {#each shownHands as p (p.key)}
          {#if !game.mirror}
          <p class="small muted hand-name" class:is-up={p.key === up.key} style="margin: 0.75rem 0 0.25rem">{p.name}{p.key === up.key ? " · up this round" : !p.open ? " · sits this round out" : ""}</p>
          {#if p.key === up.key && !p.hand.length}<p class="hint">{p.name} has no cards left{team.shared.length ? ": use a shared card, or" : ":"} play a teammate's card.</p>{/if}
          <ul class="pick-grid hand-grid">
            {#each p.hand as id (id)}
              {@render pickCard(id, { disabled: !p.open, title: p.open ? undefined : `Round ${game.round} belongs to ${up.name}`, onpick: () => chooseCard(p.key, id) })}
            {/each}
          </ul>
          {/if}
        {/each}

        {#if game.mirror}
          <p class="small muted" style="margin: 0.75rem 0 0.25rem">Mirroring: pick the card that was played ({game.piles[team.side].length} left in the deck)</p>
          <ul class="pick-grid hand-grid">
            {#each game.piles[team.side] as id (id)}
              {@render pickCard(id, { onpick: () => chooseCard(sel.playerKey, id, true) })}
            {/each}
          </ul>
        {/if}

        {#if game.config.visibility === "closed" && handsOpen.size > 1 && !game.mirror}
          <div class="field" style="margin-top: 0.75rem">
            <label for="who">Whose hand?</label>
            <select id="who" bind:value={sel.playerKey}>
              <option value="">Choose a player…</option>
              {#each team.players.filter((p) => handsOpen.has(p.key)) as p}<option value={p.key}>{p.name}</option>{/each}
            </select>
          </div>
        {/if}

        {#if team.shared.length}
          <p class="small muted" style="margin: 1rem 0 0.25rem">Shared cards (any player, once)</p>
          <ul class="pick-grid hand-grid">
            {#each team.shared as id (id)}
              {@render pickCard(id, { onpick: () => chooseCard(sel.playerKey, id, true) })}
            {/each}
          </ul>
        {/if}

        {#if sel.cardId && (team.shared.includes(sel.cardId) || game.mirror)}
          <div class="field" style="margin-top: 0.75rem">
            <label for="by">Played by</label>
            <select id="by" bind:value={sel.playerKey}>
              {#each team.players as p}<option value={p.key}>{p.name}</option>{/each}
            </select>
          </div>
        {/if}

        <div class="actions sticky-actions">
          <button class="btn primary" type="button" disabled={!sel.cardId || !sel.fieldId || !sel.playerKey || drawDue} onclick={playSelected}>Play card</button>
          <button class="btn" type="button" disabled={Boolean(game.offer)} onclick={() => act(sim.pass)}>Pass</button>
          {#if game.config.tokenCards && team.tokens.length}
            <select aria-label="Shared card to use with the token" bind:value={tokenCard}>
              <option value="">Shared card for the token</option>
              {#each team.shared as id}<option value={id}>{info(id)?.title ?? id}</option>{/each}
            </select>
          {/if}
          {#each team.tokens as _, i}
            <button class="btn" type="button" disabled={Boolean(game.offer) || !sel.fieldId || available.has(sel.fieldId) || (game.config.tokenCards && !tokenCard)} onclick={() => act((g) => sim.useToken(g, { team: team.id, fieldId: sel.fieldId, cardId: tokenCard || null }))}><Token kind={team.tokens[i]} size="1.4rem" tilt={-8} decorative /> {tokenAgainstLock ? "Flip" : "Use"} {team.tokens[i]} token</button>
          {/each}
        </div>
        {#if team.tokens.length}<p class="hint">To use a token, select a contested field or one the other team holds.{game.config.tokenCards ? " Choose the shared card that goes with it." : ""}</p>{/if}
        {#if tokenAgainstLock && team.tokens.length}
          <p class="hint">That wedge is locked in. The token has to win a flip: icon side up and the lock gives way, blank side up and it holds and the token is lost. The button flips for you. If you flip the physical token, press its result: <button type="button" class="link-btn" onclick={() => act((g) => sim.useToken(g, { team: team.id, fieldId: sel.fieldId, cardId: tokenCard || null, flip: "icon" }))}>icon side up</button> or <button type="button" class="link-btn" onclick={() => act((g) => sim.useToken(g, { team: team.id, fieldId: sel.fieldId, cardId: tokenCard || null, flip: "blank" }))}>blank side up</button>.</p>
        {/if}
      {:else if game.phase === "perform"}
        <p class="eyebrow">Performance · {team.name}</p>
        <div class="pending">
          {#if info(pending.card_id)?.image}<img class="card-art" src={fileUrl(info(pending.card_id).image)} alt={info(pending.card_id).text} />{/if}
          <h3>{info(pending.card_id)?.title}</h3>
          <p class="prose" style="margin: 0.5rem 0"><span>{info(pending.card_id)?.text}</span></p>
          <p class="muted small">on {game.fields.find((f) => f.id === pending.field_id).arena.name}</p>
          {#if info(pending.card_id)?.origin}<p class="fine">{credit(info(pending.card_id))} · {info(pending.card_id).origin.call}{info(pending.card_id).origin.votes != null ? ` · ${info(pending.card_id).origin.votes} upvotes` : ""}</p>{:else if credit(info(pending.card_id))}<p class="fine">{credit(info(pending.card_id))}</p>{/if}
        </div>
        {#if game.clock}
          {@const before = sim.clockLeft(game, pending.team)}
          {@const left = before - elapsed}
          <p class="timer" class:over={left <= 0} class:low={left > 0 && left <= 30} role="timer" aria-label="Time left on the team clock">
            <strong>{left < 0 ? "−" : ""}{clock(Math.abs(left))}</strong>
            <span class="small muted">{left <= 0 ? `${team.name} is out of time. Agree what happens, for example thirty seconds for each remaining move.` : `left on ${team.name}'s clock. A reference, not a stop.`}</span>
          </p>
          <div class="meter" aria-hidden="true"><span style={`width: ${Math.min(100, (elapsed / Math.max(1, before)) * 100)}%`}></span></div>
        {:else}
          {@const limit = sim.moveLimit(game, pending.team)}
          <p class="timer" class:over={elapsed > limit} role="timer" aria-label="Time used">
            <strong>{clock(elapsed)}</strong>
            <span class="small muted">{elapsed > limit ? `Past the usual ${clock(limit)}: wrap up, or let it run if it is getting good.` : `Up to ${clock(limit)}. A reference, not a stop: let it run if it is getting good, and newcomers can take a minute to warm up.`}</span>
          </p>
          <div class="meter" aria-hidden="true"><span style={`width: ${Math.min(100, (elapsed / limit) * 100)}%`}></span></div>
        {/if}
        <div class="actions sticky-actions"><button class="btn primary" type="button" onclick={() => act((g) => sim.finishPerformance(g, { seconds: elapsed }))}>Performance finished: audience vote</button></div>
      {:else if game.phase === "score"}
        <p class="eyebrow">Audience vote</p>
        <p>How convincingly did the team perform its own side? 0 is not at all, 6 is completely. It is not about how close it is to your own views.</p>
        <div class="dice-row sticky-actions">
          {#each [0, 1, 2, 3, 4, 5, 6] as n}<button class="btn" type="button" onclick={() => act((g) => sim.setScore(g, n))}>{n}</button>{/each}
        </div>
      {:else if game.phase === "roll"}
        <p class="eyebrow">Roll against the score of {pending.score}</p>
        <p>It succeeds if the die shows {pending.score} or less.{pending.audience_score !== pending.score ? ` The audience gave ${pending.audience_score}; a wildcard effect changed it.` : ""}</p>
        <div class="actions sticky-actions"><button class="btn primary" type="button" onclick={() => act((g) => sim.rollDie(g))}>Roll the die</button></div>
        <p class="hint" style="margin-top: 1rem">Or enter the number from a physical die:</p>
        <div class="dice-row">
          {#each [1, 2, 3, 4, 5, 6] as n}<button class="btn" type="button" onclick={() => act((g) => sim.rollDie(g, { value: n }))}>{n}</button>{/each}
        </div>
      {:else if game.phase === "lightning"}
        <p class="eyebrow">Lightning round</p>
        <p>Both teams succeeded on {game.fields.find((f) => f.id === game.lightning.field_id).arena.name}. One minute, no turns. The audience does not score this round: when time is up they vote for one team or the other.</p>
        <p class="timer" class:over={lightningElapsed > LIGHTNING_SECONDS} role="timer" aria-label="Lightning round time">
          <strong>{clock(lightningElapsed)}</strong>
          <span class="small muted">{lightningElapsed > LIGHTNING_SECONDS ? `Past ${clock(LIGHTNING_SECONDS)}: time to vote, or let it run if it is getting good.` : `Up to ${clock(LIGHTNING_SECONDS)}. A reference, not a stop: both teams speak when they like.`}</span>
        </p>
        <div class="meter" aria-hidden="true"><span style={`width: ${Math.min(100, (lightningElapsed / LIGHTNING_SECONDS) * 100)}%`}></span></div>
        <div class="actions sticky-actions">
          <button class="btn" type="button" onclick={() => act((g) => sim.resolveLightning(g, "a"))}>{game.teams[0].name} wins clearly</button>
          <button class="btn" type="button" onclick={() => act((g) => sim.resolveLightning(g, "b"))}>{game.teams[1].name} wins clearly</button>
          <button class="btn" type="button" onclick={() => act((g) => sim.resolveLightning(g, "tie"))}>About 50:50</button>
        </div>
        <p class="hint">A clear winner takes the field and the other card, and its point, is discarded. At about 50:50 both cards stay on and the field is contested, to be revisited later with a token.</p>
      {:else if game.phase === "wheel"}
        <p class="eyebrow">Wheel of Speculative Fortune</p>
        <p>Round {game.round} is complete. Spin the wheel, or enter a roll from the table.</p>
        <div class="actions sticky-actions">
          <button class="btn primary" type="button" onclick={() => spin()}>Spin</button>
          <button class="btn" type="button" onclick={() => act((g) => sim.skipWheel(g))}>Skip this round</button>
        </div>
        <div class="dice-row" style="margin-top: 1rem">
          {#each [1, 2, 3, 4, 5, 6] as n}<button class="btn" type="button" onclick={() => spin({ value: n })}>{n}</button>{/each}
        </div>
        <p class="small muted" style="margin-top: 0.75rem">
          <label>If it is a scenario wildcard, the scenario die:
            <select bind:value={scenarioDie}><option value={0}>rolled for me</option>{#each [1, 2, 3, 4, 5, 6] as n}<option value={n}>{n}</option>{/each}</select>
          </label>
          A scenario wildcard asks who is ahead: two or more points makes their scenario certain, a narrower lead gives them 4 in 6, and level is 3 in 6 each.
        </p>
        <ul class="small muted" style="margin-top: 1rem; padding-left: 1.1rem">
          {#each Object.entries(sim.WHEEL) as [n, w]}<li>{n}: {w.label}</li>{/each}
        </ul>
      {:else}
        <p class="eyebrow">Game over</p>
        <h2>{game.winner === "tie" ? "A tie" : `${sim.teamOf(game, game.winner).name} wins`}</h2>
        <p class="muted">{game.teams[0].name} {score.a} · {game.teams[1].name} {score.b}</p>
        {#if wrap?.moves}
          <section class="wrapup" aria-label="How the game went">
            <h3>How it went</h3>
            <ul class="wrap-notes">{#each wrap.comments as c}<li>{c}</li>{/each}</ul>
            <table class="wrap-table">
              <thead><tr><td></td>{#each wrap.teams as t}<th scope="col">{t.name}</th>{/each}</tr></thead>
              <tbody>
                <tr><th scope="row">Moves landed</th>{#each wrap.teams as t}<td>{t.landed} of {t.moves}</td>{/each}</tr>
                <tr><th scope="row">Average audience score</th>{#each wrap.teams as t}<td>{t.average ?? "–"}</td>{/each}</tr>
                <tr><th scope="row">Landed, against likely</th>{#each wrap.teams as t}<td>{t.landed} against about {t.expected}</td>{/each}</tr>
                <tr><th scope="row">Time per move</th>{#each wrap.teams as t}<td>{t.averageSeconds != null ? clock(t.averageSeconds) : "not timed"}</td>{/each}</tr>
              </tbody>
            </table>
            {#if wrap.highlights.length}
              <h3>Highlights</h3>
              <ol class="wrap-highlights">
                {#each wrap.highlights as m (m.index)}
                  {@const card = info(m.card)}
                  <li>
                    {#if card?.image}<img src={fileUrl(card.image)} alt={card.text} />{/if}
                    <div>
                      <p class="effect-title"><strong>{card?.title ?? m.card}</strong></p>
                      <p class="small muted">{m.score} from the audience · {m.player} for {sim.teamOf(game, m.team).name}{m.used_seconds != null ? ` · ${clock(m.used_seconds)}` : ""} · {m.success ? "it landed" : "it did not land"}</p>
                      {#if m.comments?.length}<p class="small">{m.comments[0].by}: {m.comments[0].text}</p>{/if}
                      {#if credit(card)}<p class="small muted">{credit(card)}</p>{/if}
                    </div>
                  </li>
                {/each}
              </ol>
            {/if}
            {#if wrap.awards.length}
              <h3>For the players</h3>
              <p class="small muted">Whatever their team. These do not change the score.</p>
              <dl class="wrap-awards">
                {#each wrap.awards as a}
                  <div><dt>{a.title}</dt><dd><strong>{a.player}</strong>{a.team ? ` (${sim.teamOf(game, a.team).name})` : ""}. {a.why}</dd></div>
                {/each}
              </dl>
            {/if}
          </section>
        {/if}
      {/if}

      {#if game.wheel && game.phase !== "wheel" && game.wheel.card_id && (game.wheel.scenario || !game.wheel.effect_id)}
        {@const w = info(game.wheel.card_id)}
        {#if !reveal && !game.wheel.scenario}<p class="notice" style="margin-top: 1.5rem">Wildcard from the wheel: {w.title}. {w.in_game_effect ?? (w.text !== w.title ? w.text : "")}</p>{/if}
        {#if game.wheel.scenario && !reveal}
          {@const sc = game.wheel.scenario}
          <section class="scenario-now" aria-label="The scenario that happened">
            <p class="eyebrow">{sc.outcome.label ?? "Scenario"}</p>
            <div class="scenario-small">
              {#if w.image}<img src={fileUrl(w.image)} alt={w.text} />{/if}
              {#if sc.outcome.image}<img src={fileUrl(sc.outcome.image)} alt={sc.outcome.text} />{/if}
              <div>
                <p class="effect-title"><strong>{w.title}</strong></p>
                <p class="effect-text">{sc.outcome.text}</p>
                {#if sc.effect}<p class="effect-text"><strong>Effect.</strong> {sc.effect.text}</p>{/if}
                <p class="small muted">{sc.explain}</p>
              </div>
            </div>
          </section>
        {/if}
      {/if}

      {#if lastMove}
        <details class="comment-box">
          <summary>Comment on the last move</summary>
          <p class="small muted">"{info(lastMove.card)?.title}": anyone can say something about a move, whether it landed or not. A peerticipant, a commentator, or a player in character.</p>
          <div class="field-row">
            <div class="field"><label for="comment-by">Name</label><input id="comment-by" type="text" bind:value={commentBy} placeholder="Someone in the room" /></div>
            <div class="field"><label for="comment-kind">As</label><select id="comment-kind" bind:value={commentKind}>{#each Object.entries(sim.COMMENT_KINDS) as [k, label]}<option value={k}>{label}</option>{/each}</select></div>
          </div>
          <div class="field"><label for="comment-text">Comment</label><textarea id="comment-text" rows="2" bind:value={commentText}></textarea></div>
          <div class="actions"><button class="btn" type="button" disabled={!commentText.trim()} onclick={addComment}>Add the comment</button></div>
          {#if lastMove.comments?.length}
            <ul class="small comment-list">{#each lastMove.comments as c}<li><strong>{c.by}</strong> <span class="muted">({sim.COMMENT_KINDS[c.kind].toLowerCase()})</span> {c.text}</li>{/each}</ul>
          {/if}
        </details>
      {/if}

      {#if game.phase !== "over"}
        <details class="starter-sheet">
          <summary>Stuck? Things you can say</summary>
          <p class="small muted">Three or four sentences are enough. Fill the gaps with anything, even a guess.</p>
          <ol>
            {#each STARTERS.steps as s}<li><strong>{s.title}.</strong> “{s.say}”</li>{/each}
          </ol>
          <p class="small muted">Openers for {team.name}</p>
          <ul>
            {#each STARTERS[side] as s}<li><strong>{s.title}.</strong> “{s.say}”</li>{/each}
          </ul>
          <p class="small muted">Openers for either team</p>
          <ul>
            {#each STARTERS.both as s}<li><strong>{s.title}.</strong> “{s.say}”</li>{/each}
          </ul>
          <p class="small muted">{STARTERS.note}</p>
        </details>

        <details class="cheat-sheet">
          <summary>Convince the audience by… <span class="muted small">(more ways, for when you know the game)</span></summary>
          <ul>
            {#each STRATEGIES[side] as s}<li><strong>{s.title}.</strong> {s.text}</li>{/each}
          </ul>
          <p class="small muted">Both teams</p>
          <ul>
            {#each STRATEGIES.both as s}<li><strong>{s.title}.</strong> {s.text}</li>{/each}
          </ul>
        </details>
      {/if}

      <div class="actions" style="margin-top: 2rem">
        <button class="btn" type="button" onclick={exportDraft} disabled={!game.moves.length}>Export session draft</button>
        {#if game.phase !== "over"}<button class="btn" type="button" onclick={() => { if (confirm("End the game now and tally the score?")) act(sim.endGame); }}>End game</button>{/if}
        <button class="btn" type="button" onclick={leave}>Back to games</button>
      </div>
      <p class="hint">The game saves after every step. The draft lists each move with its card, field, team, player, audience score, die, time used and failure story. If you started the session clock, each move also has its start and end time, counted from the start of the recording. If not, it is ready for a video link and times.</p>

      {#if game.moves.length && (game.mirror || game.phase === "over")}
        <details class="send-in" open={Boolean(game.mirror) && game.phase === "over"}>
          <summary>Send this game in{game.submission ? ` (${game.submission.status})` : ""}</summary>
          <p class="small muted">Add the recordings you have: audio, video, or just an edited transcript. Moderators check it and work it into the archive as an edition, with everyone credited. {game.mirror ? `Mirrored by ${game.mirror.by}.` : ""}</p>
          <div class="field"><label for="send-audio">Audio link</label><input id="send-audio" type="url" bind:value={send.audio} placeholder="https://" /></div>
          <div class="field"><label for="send-video">Video link</label><input id="send-video" type="url" bind:value={send.video} placeholder="https://" /></div>
          <div class="field"><label for="send-transcript">Edited transcript (paste, or choose a text file)</label><textarea id="send-transcript" rows="4" bind:value={send.transcript}></textarea><input type="file" accept=".txt,.vtt,.srt,text/plain" onchange={chooseTranscript} aria-label="Choose a transcript file" /></div>
          <div class="field"><label for="send-notes">Notes for the moderators</label><textarea id="send-notes" rows="2" bind:value={send.notes}></textarea></div>
          <div class="actions"><button class="btn primary" type="button" onclick={submitGame}>Submit for moderation</button></div>
        </details>
      {/if}
    </div>
  </div>

  {#if zoom && !pinned && info(zoom.id)?.image}
    <img class="zoom-card" class:big={stage} src={fileUrl(info(zoom.id).image)} alt="" />
  {/if}
  {#if pinned && info(pinned)}
    {@const c = info(pinned)}
    <div class="lightbox" role="dialog" aria-modal="true" aria-label={c.title}>
      <button type="button" class="lightbox-bg" aria-label="Close" onclick={() => (pinned = null)}></button>
      <figure>
        {#if c.image}<img src={fileUrl(c.image)} alt={c.text} />{/if}
        <figcaption>
          <p><strong>{c.title}</strong> <span class="muted small type-label">{c.type}</span></p>
          {#if c.text && c.text !== c.title}<p class="small">{c.text}</p>{/if}
          {#if credit(c)}<p class="small muted">{credit(c)}</p>{/if}
          <button class="btn" type="button" onclick={() => (pinned = null)}>Close</button>
        </figcaption>
      </figure>
    </div>
  {/if}
{/if}

<style>
  :global(main.wrap:has(.play-layout)) { padding-top: 1rem; }
  .play-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 2rem; margin-bottom: 0.75rem; padding-bottom: 0.6rem; border-bottom: 1px solid var(--rule); }
  .bar-title { margin-right: auto; min-width: 0; }
  .bar-title .eyebrow { margin: 0; }
  .bar-title h1 { font-size: 1.25rem; margin: 0; }
  .scoreboard { font-family: var(--serif); font-size: 1.0625rem; display: flex; gap: 0.75rem; flex-wrap: wrap; margin: 0; align-items: center; }
  .scoreboard .side-0 { color: var(--side-first); }
  .scoreboard .side-1 { color: var(--side-second); }
  .scoreboard :global(.token) { margin-left: 0.35rem; }
  .play-layout { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 1.5rem; }
  @media (max-width: 62rem) { .play-layout { grid-template-columns: minmax(0, 1fr); } }
  /* Each pane scrolls on its own, so the next action is never below a long board, log or hand. */
  @media (min-width: 62rem) {
    .play-left, .play-right { position: sticky; top: 0.5rem; max-height: calc(100dvh - var(--desk-top, 9rem) - 0.5rem); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; padding-right: 0.4rem; }
  }
  .play-left, .play-right { font-size: 0.9375rem; }
  .play-right :global(.btn) { padding: 0.4rem 0.85rem; }
  .play-right :global(.eyebrow) { margin-bottom: 0.25rem; }
  .board-box { max-width: min(100%, calc((100dvh - var(--desk-top, 9rem)) * 1.15)); margin: 0 auto; }
  .log-head { margin: 1rem 0 0.25rem; font-size: 1rem; }
  .hand-grid { grid-template-columns: repeat(auto-fill, minmax(5.25rem, 1fr)); gap: 0.6rem 0.5rem; }
  .hand-grid li { position: relative; }
  .draw-pick { border: 1px solid var(--accent); border-radius: 4px; padding: 0.6rem 0.75rem; margin: 0.5rem 0 0.75rem; }
  .draw-pick .actions { margin-top: 0.5rem; }
  .draw-prompt { font-family: var(--serif); margin: 0 0 0.6rem; }
  .offer-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.6rem; }
  .offer-grid li { position: relative; }
  .offer-grid :global(.cap) { font-size: 0.75rem; }
  .offer-grid li:hover .enlarge, .offer-grid .enlarge:focus-visible { opacity: 1; }
  .hand-grid :global(.cap) { font-size: 0.6875rem; min-height: 1.9rem; }
  .enlarge { position: absolute; top: 0.2rem; right: 0.2rem; width: 1.4rem; height: 1.4rem; padding: 0; display: grid; place-items: center; border: 0; border-radius: 3px; background: rgb(255 255 255 / 0.85); color: var(--ink); font-size: 0.85rem; line-height: 1; cursor: zoom-in; opacity: 0; transition: opacity 0.12s; }
  .hand-grid li:hover .enlarge, .enlarge:focus-visible { opacity: 1; }
  @media (hover: none) { .enlarge { opacity: 0.85; } }
  .zoom-btn { display: block; padding: 0; margin: 0; border: 0; background: none; cursor: zoom-in; width: 100%; }
  .zoom-card { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 60; height: min(30rem, 86vh); width: auto; max-width: 92vw; border-radius: 6px; box-shadow: 0 6px 28px rgb(0 0 0 / 0.4); pointer-events: none; background: #fff; }
  .zoom-card.big { height: min(40rem, 90vh); }
  .stage-btn, .undo-btn { padding: 0.3rem 0.75rem; font-size: var(--step--1); }
  .undo-btn { margin-left: auto; }
  .undo-btn:disabled { opacity: 0.45; cursor: default; }
  :global(html[data-stage="on"] .site-header), :global(html[data-stage="on"] .site-footer) { display: none; }
  :global(html[data-stage="on"] main.wrap) { max-width: none; padding: 0.6rem 1.25rem; }
  @media (min-width: 62rem) { :global(html[data-stage="on"] .play-layout) { grid-template-columns: minmax(0, 1.5fr) minmax(26rem, 1fr); } }
  @media (min-width: 1300px) { :global(html[data-stage="on"]) { font-size: 112.5%; } }
  @media (min-width: 1700px) { :global(html[data-stage="on"]) { font-size: 125%; } }
  .lightbox { position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; padding: 1rem; }
  .lightbox-bg { position: absolute; inset: 0; border: 0; background: rgb(0 0 0 / 0.6); cursor: zoom-out; }
  .lightbox figure { position: relative; margin: 0; display: grid; grid-template-columns: auto minmax(0, 20rem); gap: 1.25rem; align-items: start; max-width: min(56rem, 100%); max-height: 100%; overflow: auto; background: var(--paper); border-radius: 6px; padding: 1rem; }
  .lightbox img { display: block; max-height: calc(100dvh - 4rem); max-width: 100%; width: auto; height: auto; border-radius: 4px; }
  .lightbox figcaption p { margin: 0 0 0.5rem; }
  @media (max-width: 40rem) { .lightbox figure { grid-template-columns: minmax(0, 1fr); } }
  .hand-name.is-up { color: var(--ink); font-weight: 600; }
  .pick-grid .locked { opacity: 0.45; cursor: not-allowed; }
  .effects { border-bottom: 1px solid var(--rule); padding-bottom: 0.25rem; margin-bottom: 0.75rem; }
  .effect { display: block; border-top: 1px solid var(--rule); padding: 0.5rem 0; font-size: 0.8125rem; }
  .effect:first-of-type { border-top: 0; padding-top: 0.1rem; }
  .effect.with-art { display: grid; grid-template-columns: 4rem minmax(0, 1fr); gap: 0.75rem; align-items: start; }
  .effect-art { display: block; width: 100%; height: auto; border-radius: 3px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.25); }
  .effect p { margin: 0 0 0.3rem; }
  .effect-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; }
  .effect.rule-only .effect-title strong::before { content: "Rule for the table · "; font-weight: 400; color: var(--muted); }
  .effect-text { font-family: var(--serif); }
  .effects .chip { font-size: 0.75rem; border: 1px solid var(--rule); border-radius: 999px; padding: 0.05rem 0.5rem; }
  .reveal { border-bottom: 1px solid var(--rule); padding-bottom: 0.75rem; margin-bottom: 1rem; }
  .pending :global(.card-art) { float: left; width: 8.5rem; max-width: 40%; margin: 0 0.9rem 0.4rem 0; border-radius: 4px; box-shadow: 0 1px 4px rgb(0 0 0 / 0.3); }
  .pending::after { content: ""; display: block; clear: both; }
  .pending h3 { margin-top: 0; }
  .next-step { margin: 0.25rem 0 0.75rem; font-size: var(--step--1); color: var(--accent); }
  .comment-box { margin: 1rem 0; font-size: var(--step--1); }
  .comment-box summary { cursor: pointer; color: var(--muted); }
  .comment-box[open] summary { color: var(--ink); }
  .comment-list { padding-left: 1.1rem; margin: 0.5rem 0 0; }
  .wrapup { margin-top: 1.5rem; }
  .wrapup h3 { margin: 1.5rem 0 0.5rem; }
  .wrap-notes { padding-left: 1.1rem; margin: 0 0 1rem; }
  .wrap-notes li { margin: 0.3rem 0; }
  .wrap-table { border-collapse: collapse; width: 100%; font-size: var(--step--1); }
  .wrap-table th, .wrap-table td { text-align: left; padding: 0.35rem 0.5rem 0.35rem 0; border-top: 1px solid var(--rule); font-weight: 400; }
  .wrap-table thead th { border-top: 0; font-weight: 600; }
  .wrap-table tbody th { color: var(--muted); }
  .wrap-highlights { list-style: none; padding: 0; margin: 0; }
  .wrap-highlights li { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); gap: 0.9rem; padding: 0.6rem 0; border-top: 1px solid var(--rule); align-items: start; }
  .wrap-highlights li:not(:has(img)) { grid-template-columns: minmax(0, 1fr); }
  .wrap-highlights img { display: block; width: 100%; height: auto; border-radius: 3px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.25); }
  .wrap-highlights p { margin: 0 0 0.25rem; }
  .wrap-awards { margin: 0; }
  .wrap-awards div { padding: 0.5rem 0; border-top: 1px solid var(--rule); }
  .wrap-awards dt { font-family: var(--serif); font-size: 1.0625rem; }
  .wrap-awards dd { margin: 0.15rem 0 0; font-size: var(--step--1); }
  .inspect-head { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
  .field-cards { margin-top: 1.25rem; padding-top: 0.5rem; border-top: 1px solid var(--rule); }
  .move-cards { padding: 0.6rem 0; border-top: 1px solid var(--rule); }
  .move-cards:first-of-type { border-top: 0; }
  .move-cards p { margin: 0.25rem 0 0; }
  .token-line { display: flex; gap: 0.75rem; align-items: center; }
  .card-line { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr); gap: 0.7rem; align-items: start; }
  .card-line:not(:has(img)) { grid-template-columns: minmax(0, 1fr); }
  .card-line img { display: block; width: 100%; height: auto; border-radius: 3px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.25); }
  .card-line p { margin: 0 0 0.2rem; }
  .type-label { text-transform: capitalize; }
  .log-cards { margin: 0.5rem 0 0.25rem; padding: 0.5rem 0 0.25rem 0.75rem; border-left: 2px solid var(--rule); display: grid; gap: 0.75rem; }
  .token-slot { display: block; aspect-ratio: 1; }
  .token-reveal { display: flex; gap: 1.25rem; align-items: center; margin: 0.75rem 0; }
  .token-reveal h3 { margin: 0 0 0.25rem; }
  .scenario-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 0.5rem 0; }
  .scenario-pair figure { margin: 0; }
  .scenario-pair img { display: block; width: 100%; height: auto; }
  .scenario-pair figcaption { margin-top: 0.35rem; font-size: var(--step--1); }
  .scenario-now { border-bottom: 1px solid var(--rule); padding-bottom: 0.75rem; margin-top: 1.5rem; }
  .scenario-small { display: grid; grid-template-columns: 4.5rem 4.5rem minmax(0, 1fr); gap: 0.75rem; align-items: start; }
  .scenario-small img { display: block; width: 100%; height: auto; border-radius: 3px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.25); }
  .scenario-small p { margin: 0 0 0.3rem; }
  .starter-sheet { margin-top: 1.25rem; font-size: var(--step--1); }
  .starter-sheet summary { cursor: pointer; font-weight: 600; }
  .starter-sheet ul, .starter-sheet ol { padding-left: 1.1rem; margin: 0.5rem 0; }
  .starter-sheet li { margin: 0.3rem 0; }
  .game-log { padding-left: 0; list-style: none; margin: 0; font-size: 0.78rem; line-height: 1.35; }
  .game-log li { border-top: 1px solid var(--rule); padding: 0.2rem 0; }
  .cheat-sheet { margin-top: 0.6rem; font-size: var(--step--1); }
  .cheat-sheet summary { cursor: pointer; font-weight: 600; }
  .cheat-sheet ul { padding-left: 1.1rem; margin: 0.5rem 0; }
  .cheat-sheet li { margin: 0.3rem 0; }
  .dice-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
  .recommend { margin: 0 0 1.25rem; font-size: var(--step--1); max-width: var(--measure); }
  .recommend .good { color: var(--accent); font-weight: 600; }
  .draft-team { margin-bottom: 2.5rem; }
  .draft-team .taken { opacity: 0.4; cursor: not-allowed; }
  .check { display: flex; gap: 0.5rem; align-items: flex-start; font-size: var(--step--1); margin: 0.25rem 0 0.5rem; }
  .dice-row .btn { min-width: 2.75rem; }
  .timer { display: flex; align-items: baseline; gap: 0.75rem; flex-wrap: wrap; margin: 0.75rem 0; }
  .timer strong { font-family: var(--serif); font-size: 1.75rem; font-variant-numeric: tabular-nums; }
  .timer.over strong { color: var(--side-second); }
  .timer.low strong { color: #a8741a; }
  .meter { height: 4px; border-radius: 2px; background: var(--rule); overflow: hidden; margin: 0 0 1rem; }
  .meter span { display: block; height: 100%; background: var(--accent); transition: width 0.4s linear; }
  .timer.over + .meter span { background: var(--side-second); }
  .clocks { display: flex; flex-wrap: wrap; gap: 0.5rem 2rem; margin: 0.75rem 0 0; font-family: var(--serif); }
  .clockface { display: inline-flex; align-items: baseline; gap: 0.6rem; padding-bottom: 0.15rem; border-bottom: 2px solid transparent; }
  .clockface strong { font-size: 1.75rem; font-variant-numeric: tabular-nums; }
  .clockface.side-0 strong { color: var(--side-first); }
  .clockface.side-1 strong { color: var(--side-second); }
  .clockface.running { border-bottom-color: currentColor; }
  .clockface.low strong { color: #a8741a; }
  .clockface.over strong { color: var(--side-second); text-decoration: underline; }
  .story { border-left: 3px solid var(--accent); padding-left: 1rem; margin-bottom: 1.5rem; }
  .send-in { margin-top: 1.5rem; border-top: 1px solid var(--rule); padding-top: 1rem; }
  .facilitator { border: 1px solid var(--rule); border-radius: 4px; padding: 0.5rem 0.75rem; margin-top: 1rem; font-size: 0.8125rem; }
  .facilitator p { margin: 0 0 0.4rem; }
  .facilitator .eyebrow { margin-bottom: 0.2rem; }
  .facilitator .actions { margin-top: 0.4rem; }
  .send-in summary { cursor: pointer; font-weight: 600; margin-bottom: 0.5rem; }
</style>
