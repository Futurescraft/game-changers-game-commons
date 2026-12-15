<script>
  // One stat: a small label, a serif number and one plain line that says what the number means.
  let { label, value, note = "" } = $props();
</script>

<div class="ui-stat">
  <p class="ui-stat-label">{label}</p>
  <p class="ui-stat-value">{value}</p>
  {#if note}<p class="ui-stat-note">{note}</p>{/if}
</div>
