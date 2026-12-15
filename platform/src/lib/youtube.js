// Loads YouTube's player script on demand, so nothing is sent to YouTube until someone asks to watch.
let loading = null;

export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        resolve();
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.append(script);
    });
  }
  return loading;
}
