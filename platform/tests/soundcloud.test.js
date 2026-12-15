import { test } from "node:test";
import assert from "node:assert/strict";
import { soundcloudAt, soundcloudEmbedUrl } from "../src/lib/soundcloud.js";

const track = "https://soundcloud.com/futurescraft/game-changers-matadero";

test("a SoundCloud link at a time uses #t=h:mm:ss, and replaces an earlier time", () => {
  assert.equal(soundcloudAt(track, 721), `${track}#t=0:12:01`);
  assert.equal(soundcloudAt(track, 4707), `${track}#t=1:18:27`);
  assert.equal(soundcloudAt(`${track}#t=0:01:00`, 0), `${track}#t=0:00:00`);
});

test("the embedded player is asked for the track and not for related tracks or comments", () => {
  const u = new URL(soundcloudEmbedUrl(track));
  assert.equal(u.origin + u.pathname, "https://w.soundcloud.com/player/");
  assert.equal(u.searchParams.get("url"), track);
  assert.equal(u.searchParams.get("hide_related"), "true");
  assert.equal(u.searchParams.get("show_comments"), "false");
});
