<script>
  import { tick } from "svelte";
  import { loadSoundCloudApi, soundcloudEmbedUrl } from "#lib/soundcloud.js";

  // A SoundCloud player the parent can read the time from and seek, with the same calls as VideoPane.
  // Nothing loads until the button is pressed.
  let { url } = $props();

  let frame = $state();
  let widget = null;
  let position = 0;
  let wanted = 0;
  let status = $state("idle"); // idle | loading | ready | failed

  export const time = () => (status === "ready" ? Math.round(position) : null);
  export const isReady = () => status === "ready";

  export async function seek(seconds) {
    if (status === "ready") {
      widget.seekTo(seconds * 1000);
      widget.play();
    } else if (status === "idle" || status === "failed") {
      await start(seconds);
    } else {
      wanted = seconds;
    }
  }

  async function start(seconds = 0) {
    status = "loading";
    wanted = seconds;
    try {
      await loadSoundCloudApi();
    } catch {
      status = "failed";
      return;
    }
    await tick();
    const { Widget } = window.SC;
    widget = Widget(frame);
    widget.bind(Widget.Events.READY, () => {
      status = "ready";
      widget.bind(Widget.Events.PLAY_PROGRESS, (e) => { position = e.currentPosition / 1000; });
      if (wanted > 0) widget.seekTo(wanted * 1000);
      widget.play();
    });
  }
</script>

<div class="audio">
  {#if status === "idle"}
    <button type="button" onclick={() => start(0)}>Load audio from SoundCloud</button>
  {:else if status === "failed"}
    <p class="small">The SoundCloud player could not be loaded. <a href={url} rel="noopener noreferrer">Open the recording on SoundCloud</a>.</p>
  {:else}
    <iframe bind:this={frame} title="Recording on SoundCloud" src={soundcloudEmbedUrl(url)} allow="autoplay"></iframe>
  {/if}
</div>

<style>
  .audio { min-height: 166px; background: #111; display: grid; place-items: center; color: #fff; }
  .audio iframe { width: 100%; height: 166px; border: 0; }
  .audio button { font: inherit; color: #fff; background: none; border: 1px solid #fff; padding: 0.6rem 1.1rem; cursor: pointer; }
  .audio button:hover { background: #fff; color: #111; }
  .audio a { color: #fff; }
</style>
