// A recording kept on a Funkwhale server (such as open.audio) is played straight from its audio file, so the
// page can seek and follow the time. `video_id` holds the track's listen id; the server is the one in `url`.
export function funkwhaleAudioUrl(recording) {
  if (!recording?.video_id) return null;
  return `${new URL(recording.url).origin}/api/v2/listen/${recording.video_id}/`;
}

export const funkwhaleHost = (url) => new URL(url).hostname;
