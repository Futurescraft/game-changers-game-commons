<script>
  import { funkwhaleAudioUrl, funkwhaleHost } from "#lib/funkwhale.js";

  // An audio player the parent can read the time from and seek, with the same calls as SoundCloudPane.
  // Nothing is fetched from the Funkwhale server until the button is pressed.
  let { recording } = $props();

  let el = $state();
  let position = 0;
  let wanted = 0;
  let status = $state("idle"); // idle | loading | ready | failed
  const src = $derived(funkwhaleAudioUrl(recording));
  const host = $derived(funkwhaleHost(recording.url));

  export const time = () => (status === "ready" ? Math.round(position) : null);
  export const isReady = () => status === "ready";

  export async function seek(seconds) {
    if (status === "ready") {
      el.currentTime = seconds;
      el.play();
    } else if (status === "idle" || status === "failed") {
      await start(seconds);
    } else {
      wanted = seconds;
    }
  }

  async function start(seconds = 0) {
    status = "loading";
    wanted = seconds;
  }

  function loaded() {
    status = "ready";
    if (wanted > 0) el.currentTime = wanted;
    el.play().catch(() => {});
  }
</script>

<div class="audio">
  {#if status === "idle"}
    <button type="button" onclick={() => start(0)}>Load audio from {host}</button>
  {:else if status === "failed"}
    <p class="small">The audio could not be loaded. <a href={recording.url} rel="noopener noreferrer">Open the recording on {host}</a>.</p>
  {:else if status === "loading"}
    <span>Loading…</span>
  {/if}
  {#if status !== "idle" && status !== "failed"}
    <!-- svelte-ignore a11y_media_has_caption -->
    <audio bind:this={el} {src} controls preload="auto" onloadedmetadata={loaded} ontimeupdate={() => (position = el.currentTime)} onerror={() => (status = "failed")}></audio>
  {/if}
</div>

<style>
  .audio { min-height: 120px; background: #111; display: grid; place-items: center; gap: 0.5rem; padding: 1rem; color: #fff; }
  .audio audio { width: 100%; }
  .audio button { font: inherit; color: #fff; background: none; border: 1px solid #fff; padding: 0.6rem 1.1rem; cursor: pointer; }
  .audio button:hover { background: #fff; color: #111; }
  .audio a { color: #fff; }
</style>
