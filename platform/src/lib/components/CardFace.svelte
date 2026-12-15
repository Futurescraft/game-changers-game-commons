<script>
  // A card face drawn with text alone, for cards whose artwork is not in yet. Same proportions and look as the printed cards.
  let { type, text, label = "" } = $props();
  const NAME = { challenge: "CHALLENGE", intervention: "INTERVENTION", wildcard: "WILDCARD" };
</script>

<div class={`card-face face-${type}`} role="img" aria-label={`${NAME[type] ?? ""}: ${text}`}>
  <span class="pill">{NAME[type] ?? ""}</span>
  <div class="bubble">
    <p class="words" class:long={text.length > 120} class:longer={text.length > 170}>{text}</p>
    {#if label}<p class="label">[{label}]</p>{/if}
  </div>
</div>

<style>
  .card-face { position: relative; width: 100%; aspect-ratio: 2.5 / 3.5; border-radius: 4px; overflow: hidden; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); background: linear-gradient(160deg, #2a2f33, #5a6168 55%, #2a2f33); color: #000; container-type: inline-size; }
  .pill { position: absolute; left: 3.4%; right: 3.4%; top: 3.2%; height: 11.4%; display: grid; place-items: center; border-radius: 999px; background: #000; color: #fff; font-weight: 700; font-size: 9cqw; letter-spacing: 0.01em; }
  .face-challenge .pill { background: #4291cf; }
  .face-intervention .pill { background: #ef322e; }
  .bubble { position: absolute; left: 4.4%; right: 4.4%; bottom: 3.5%; padding: 4.5cqw 5cqw; border-radius: 4cqw; background: rgb(255 255 255 / 0.7); }
  .words { margin: 0; font-size: 7.4cqw; line-height: 1.2; }
  .words.long { font-size: 6.4cqw; }
  .words.longer { font-size: 5.7cqw; }
  .label { margin: 3cqw 0 0; font-size: 4.4cqw; color: #222; }
</style>
