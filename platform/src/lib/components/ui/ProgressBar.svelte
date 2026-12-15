<script>
  // A bar the full width of its container. `text` is the line under it ("216 of 450 BREAD given"), `label` names it for screen readers.
  let { value, max, text = "", label = "" } = $props();
  const percent = $derived(max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0);
</script>

<div class="ui-progress">
  <div class="ui-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent} aria-label={label || text}>
    <span style={`width: ${percent}%`}></span>
  </div>
  {#if text}<p class="ui-progress-text">{text}</p>{/if}
</div>
