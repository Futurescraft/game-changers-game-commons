<script>
  import { url } from "#lib/paths.js";
  import { formatClock, moveOutcome, slugify } from "#lib/format.js";
  import { t } from "#lib/i18n/index.svelte.js";

  // `onwatch` is given on the session page, where the video lives; elsewhere the watch link goes there.
  let { move, showSession = false, showCard = true, current = false, onwatch = null, audio = false } = $props();

  const outcome = $derived(moveOutcome(move));
  const watchKey = $derived(audio || move.recording_platform === "soundcloud" || move.recording_platform === "funkwhale" ? "move.listenAt" : "move.watchAt");
  const sessionHref = $derived(url(`/sessions/${move.session}?move=${move.id}#watch`));
</script>

<li class={`move side-${move.side ?? 0}`} class:is-current={current} id={move.id}>
  <span class="bar" aria-hidden="true"></span>
  <div>
    <header>
      {#if move.player}<a class="who" href={url(`/players/${slugify(move.player)}`)}>{move.player}</a>{:else}<span class="who">{t("move.noPlayer")}</span>{/if}
      {#if move.team_name}<span class="muted">{move.team_name}</span>{/if}
      {#if move.round}<span class="muted">{t("move.round", { n: move.round })}</span>{/if}
      {#if showSession}<a href={url(`/sessions/${move.session}`)}>{move.session_title}</a>{/if}
    </header>

    <div class="meta">
      {#if showCard}
        {#if move.card_id}
          <span>{t("move.card")} <a href={url(`/cards/${move.card_id}`)}>{move.card_title}</a></span>
        {:else}
          <span>{t("move.cardUnknown")}</span>
        {/if}
      {/if}
      {#if move.arena_id}
        <span>{t("move.field")} <a href={url(`/fields/${move.arena_id}`)}>{move.arena_name}</a>{#if move.buzzword_name}{" "}<span class="muted">({move.buzzword_name})</span>{/if}</span>
      {/if}
      {#if move.score != null}<span>{t("move.score", { n: move.score })}</span>{/if}
      {#if move.dice_roll != null}
        <span>{t("move.rolled", { n: move.dice_roll })}{#if outcome}: <span class={`outcome-${outcome}`}>{outcome === "success" ? t("move.success") : t("move.failed")}</span>{/if}</span>
      {/if}
      {#if move.start_seconds != null}
        {#if onwatch}
          <button type="button" class="watch" onclick={() => onwatch(move)}>{t(watchKey, { time: formatClock(move.start_seconds) })}</button>
        {:else}
          <a href={sessionHref}>{t(watchKey, { time: formatClock(move.start_seconds) })}</a>
        {/if}
      {:else}
        <span>{t("move.noTime")}</span>
      {/if}
    </div>

    {#if move.quote}<blockquote>“{move.quote}”</blockquote>{/if}
  </div>
</li>
