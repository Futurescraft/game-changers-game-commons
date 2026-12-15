<script>
  import { loadYouTubeApi } from "#lib/youtube.js";

  // A YouTube player the parent can read the time from and seek. Nothing loads until the button is pressed.
  let { videoId } = $props();

  let mount = $state();
  let player = null;
  let status = $state("idle"); // idle | loading | ready

  export function time() {
    return player?.getCurrentTime ? Math.round(player.getCurrentTime()) : null;
  }

  export async function seek(seconds) {
    if (!player) await start(seconds);
    else {
      player.seekTo(seconds, true);
      player.playVideo();
    }
  }

  async function start(seconds = 0) {
    status = "loading";
    await loadYouTubeApi();
    player = new window.YT.Player(mount, {
      videoId,
      host: "https://www.youtube-nocookie.com",
      playerVars: { start: Math.floor(seconds), autoplay: 1, rel: 0, playsinline: 1 },
      events: { onReady: () => { status = "ready"; } }
    });
  }

  export const isReady = () => status === "ready";
</script>

<div class="video">
  <div bind:this={mount}></div>
  {#if status === "idle"}
    <button type="button" onclick={() => start(0)}>Load video from YouTube</button>
  {:else if status === "loading"}
    <span>Loading…</span>
  {/if}
</div>
