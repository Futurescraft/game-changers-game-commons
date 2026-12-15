<script>
  // A small status word. tone: neutral, open, near, done. The word always carries the meaning, the tone is only a hint.
  let { label, tone = "neutral" } = $props();
</script>

<span class={`ui-chip ui-chip-${tone}`}>{label}</span>
