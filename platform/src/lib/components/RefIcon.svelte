<script>
  // A small line icon for the kind of source: article, book, video, audio or other.
  let { type = "other", label = "" } = $props();
  const paths = {
    article: ["M3.5 1.5h6.5l2.5 2.5v10.5h-9z", "M5.5 7h5M5.5 9.5h5M5.5 12h3"],
    book: ["M1.5 3.5c2-.8 4-.8 6.500.6 2.500-1.400 4.500-1.400 6.500-.6v9c-2-.8-4-.8-6.500.6-2.500-1.400-4.500-1.400-6.500-.6z", "M8 4.100v9"],
    video: ["M1.5 3.5h13v9h-13z", "M6.500 6l4 2-4 2z"],
    audio: ["M3 10.500V8a5 5 0 0 1 10 0v2.500", "M2.500 10h2v3.500h-2zM11.500 10h2v3.500h-2z"],
    other: ["M8 1.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13z", "M1.500 8h13M8 1.500c-2.200 2.200-2.200 10.800 0 13M8 1.500c2.200 2.200 2.200 10.800 0 13"],
  };
</script>

<svg class="ref-icon" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label={label}>
  <title>{label}</title>
  {#each paths[type] ?? paths.other as d}<path {d} />{/each}
</svg>

<style>
  .ref-icon { flex: none; color: var(--muted); vertical-align: -0.125em; }
</style>
