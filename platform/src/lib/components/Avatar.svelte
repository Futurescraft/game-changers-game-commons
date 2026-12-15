<script>
  import { fileUrl } from "#lib/format.js";

  // A round placeholder with initials, or the person's picture when they have sent one.
  let { name, image = null, size = 2.5 } = $props();
  const initials = $derived(name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join(""));
</script>

{#if image}
  <img class="avatar" src={fileUrl(`assets/${image}`)} alt="" style={`width: ${size}rem; height: ${size}rem`} />
{:else}
  <span class="avatar" aria-hidden="true" style={`width: ${size}rem; height: ${size}rem; font-size: ${size * 0.38}rem`}>{initials}</span>
{/if}

<style>
  .avatar { display: inline-grid; place-items: center; border-radius: 50%; background: #e6e2d4; color: var(--muted); font-family: var(--serif); object-fit: cover; flex: none; }
</style>
