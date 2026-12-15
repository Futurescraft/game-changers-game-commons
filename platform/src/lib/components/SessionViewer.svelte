<script>
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import MoveRow from "#lib/components/MoveRow.svelte";
  import SoundCloudPane from "#lib/components/SoundCloudPane.svelte";
  import FunkwhalePane from "#lib/components/FunkwhalePane.svelte";
  import { formatClock } from "#lib/format.js";
  import { loadYouTubeApi } from "#lib/youtube.js";
  import { soundcloudAt } from "#lib/soundcloud.js";
  import { funkwhaleHost } from "#lib/funkwhale.js";

  let { session } = $props();

  const recording = $derived(session.recordings[0] ?? null);
  const isYoutube = $derived(recording?.platform === "youtube" && Boolean(recording?.video_id));
  const isSoundcloud = $derived(recording?.platform === "soundcloud");
  const isFunkwhale = $derived(recording?.platform === "funkwhale" && Boolean(recording?.video_id));
  const isAudio = $derived(isSoundcloud || isFunkwhale);
  const canPlay = $derived(isYoutube || isAudio);
  const offset = $derived(recording?.offset_seconds ?? 0);
  const teamName = $derived(Object.fromEntries(session.teams.map((t) => [t.id, t.name])));

  let mount = $state();
  let audio = $state();
  let transcriptEl = $state();
  let player = null;
  let status = $state("idle"); // idle | loading | ready
  let time = $state(0);
  let timer = null;

  const timedMoves = $derived(session.moves.filter((m) => m.start_seconds != null));
  const currentMove = $derived.by(() => {
    if (status !== "ready") return null;
    let found = null;
    for (const m of timedMoves) if (m.start_seconds <= time) found = m;
    return found;
  });
  const currentCue = $derived(status === "ready" && recording ? recording.cues.findLastIndex((c) => c.start + offset <= time) : -1);

  // The YouTube script is only fetched once someone asks to watch, so visiting the page sends nothing to YouTube.
  async function start(seconds = 0) {
    status = "loading";
    await loadYouTubeApi();
    player = new window.YT.Player(mount, {
      videoId: recording.video_id,
      host: "https://www.youtube-nocookie.com",
      playerVars: { start: Math.floor(seconds), autoplay: 1, rel: 0, playsinline: 1 },
      events: {
        onReady: () => {
          status = "ready";
          timer = setInterval(() => { time = player?.getCurrentTime?.() ?? time; }, 500);
        }
      }
    });
  }

  async function seek(seconds) {
    if (isAudio) return audio?.seek(seconds);
    if (!isYoutube) return;
    if (!player) return start(seconds);
    player.seekTo(seconds, true);
    player.playVideo();
  }

  const watchMove = (move) => seek(move.start_seconds);

  $effect(() => {
    if (currentCue < 0 || !transcriptEl) return;
    const el = transcriptEl.querySelector(`[data-cue="${currentCue}"]`);
    if (el) transcriptEl.scrollTop = el.offsetTop - transcriptEl.clientHeight / 3;
  });

  onMount(() => {
    const wanted = page.url.searchParams.get("move");
    const move = wanted && session.moves.find((m) => m.id === wanted && m.start_seconds != null);
    if (move && isYoutube) {
      document.getElementById("watch")?.scrollIntoView();
      start(move.start_seconds);
    }
    if (isAudio) {
      // The audio player reports its position; follow it so the current move and cue light up.
      timer = setInterval(() => {
        if (!audio?.isReady()) return;
        status = "ready";
        time = audio.time() ?? time;
      }, 500);
      if (move) {
        document.getElementById("watch")?.scrollIntoView();
        audio?.seek(move.start_seconds);
      }
    }
    return () => {
      clearInterval(timer);
      player?.destroy?.();
    };
  });
</script>

<div class="session-layout" id="watch">
  <div class="stage">
    {#if recording}
      {#if isSoundcloud}
        <SoundCloudPane bind:this={audio} url={recording.url} />
      {:else if isFunkwhale}
        <FunkwhalePane bind:this={audio} {recording} />
      {:else}
        <div class="video">
          <div bind:this={mount}></div>
          {#if status === "idle"}
            {#if isYoutube}
              <button type="button" onclick={() => start(0)}>Load video from YouTube</button>
            {:else}
              <a href={recording.url} style="color: #fff">Open the recording</a>
            {/if}
          {:else if status === "loading"}
            <span>Loading…</span>
          {/if}
        </div>
      {/if}
      <p class="small muted" style="margin-top: 0.5rem">
        {#if recording.needs_verification}Recording link not verified yet. {/if}
        <a href={recording.url} rel="noopener noreferrer">Open on {{ youtube: "YouTube", peertube: "PeerTube", vimeo: "Vimeo", soundcloud: "SoundCloud", funkwhale: funkwhaleHost(recording.url) }[recording.platform] ?? "the video site"}</a>
      </p>

      {#if recording.cues.length}
        <h3 style="margin-top: 1.5rem">Transcript</h3>
        <div class="transcript" bind:this={transcriptEl} role="list" aria-label="Transcript">
          {#each recording.cues as cue, i}
            <button type="button" data-cue={i} class:is-current={i === currentCue} disabled={!canPlay} onclick={() => seek(cue.start + offset)}>
              <time>{formatClock(cue.start + offset)}</time><span>{cue.text}</span>
            </button>
          {/each}
        </div>
      {:else}
        <p class="notice" style="margin-top: 1.5rem">No timed transcript for this session yet.</p>
      {/if}
    {:else}
      <p class="notice">No recording is linked to this session.</p>
    {/if}
  </div>

  <div>
    <div class="section-head">
      <h2>Moves</h2>
      <span class="muted small">{session.moves.length} recorded</span>
    </div>
    <ul class="rows">
      {#each session.moves as move (move.id)}
        <MoveRow {move} onwatch={canPlay ? watchMove : null} audio={isAudio} current={currentMove?.id === move.id} />
      {/each}
    </ul>

    {#if session.events.length}
      <h3 style="margin-top: 2rem">Between moves</h3>
      <ul class="rows">
        {#each session.events as e}
          <li>
            {#if e.type === "lightning"}
              <strong>Round {e.round} · Lightning round</strong>
              <span class="muted">
                on {e.arena_name}{e.winner ? ` · won by ${teamName[e.winner] ?? e.winner}` : " · tie"}
              </span>
              {#if e.effect}<br /><span class="small muted">{e.effect}</span>{/if}
            {:else}
              <strong>After round {e.after_round} · {e.label?.startsWith("Wildcard: ") ? "Wildcard" : "Wheel of Speculative Fortune"}</strong>
              <span class="muted">{e.label?.replace(/^Wildcard: /, "")}{e.roll ? ` (rolled ${e.roll})` : ""}</span>
              {#if e.effect}<br /><span class="small muted">{e.effect}</span>{/if}
            {/if}
            {#if e.start_seconds != null && canPlay}
              <button type="button" class="watch" onclick={() => seek(e.start_seconds)}>{isAudio ? "Listen" : "Watch"} at {formatClock(e.start_seconds)}</button>
              {#if isSoundcloud}<a class="small" href={soundcloudAt(recording.url, e.start_seconds)} rel="noopener noreferrer">on SoundCloud</a>{/if}
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>
