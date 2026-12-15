// Loads SoundCloud's widget script on demand, so nothing is sent to SoundCloud until someone asks to listen.
let loading = null;

export function loadSoundCloudApi() {
  if (window.SC?.Widget) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://w.soundcloud.com/player/api.js";
      script.onload = () => resolve();
      script.onerror = () => {
        loading = null;
        script.remove();
        reject(new Error("The SoundCloud player could not be loaded."));
      };
      document.head.append(script);
    });
  }
  return loading;
}

export function soundcloudEmbedUrl(trackUrl) {
  const params = new URLSearchParams({ url: trackUrl, auto_play: "true", hide_related: "true", show_comments: "false", visual: "false" });
  return `https://w.soundcloud.com/player/?${params}`;
}

// A link to the track that SoundCloud opens at the given second, as #t=h:mm:ss.
export function soundcloudAt(trackUrl, seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const pad = (n) => String(n).padStart(2, "0");
  return `${trackUrl.split("#")[0]}#t=${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
