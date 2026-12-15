<script>
  let { name } = $props();
</script>

<div class="tile"><span>{name}</span></div>

<style>
  /* The proportions of a field slot on the printed boards (160.6 x 154.1) with softly rounded corners, as in the board previews. */
  .tile { container-type: inline-size; aspect-ratio: 160.6 / 154.1; display: grid; place-items: center; padding: 8%; background: #fff; border-radius: 5%; text-align: center; }
  .tile span { font-weight: 600; font-size: 12cqw; line-height: 1.2; text-wrap: balance; color: var(--ink); }
</style>
