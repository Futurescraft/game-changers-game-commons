<script>
  import ProgressBar from "./ProgressBar.svelte";
  import StatusChip from "./StatusChip.svelte";

  // One list item: a title (a link if `href` is given), one description line, small meta chips, an action on the right and a full-width
  // progress bar. Put it inside a <ul class="ui-list">. `chip` is { label, tone }, `progress` is { value, max, text, label }.
  // `children` is anything that belongs under the description (a breakdown, a note), `action` is the button.
  let { title, href = "", description = "", meta = [], chip = null, progress = null, id = undefined, children, action } = $props();
</script>

<li class="ui-row" {id}>
  <div class="ui-row-main">
    <h4 class="ui-row-title">{#if href}<a {href}>{title}</a>{:else}{title}{/if}{#if chip} <StatusChip label={chip.label} tone={chip.tone} />{/if}</h4>
    {#if description}<p class="ui-row-desc">{description}</p>{/if}
    {#if meta.length}<ul class="ui-meta">{#each meta as m}<li>{m}</li>{/each}</ul>{/if}
    {@render children?.()}
  </div>
  {#if action}<div class="ui-row-action">{@render action()}</div>{/if}
  {#if progress}<div class="ui-row-progress"><ProgressBar {...progress} /></div>{/if}
</li>
