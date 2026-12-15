<script>
  // A Co-optation or Trojan Horse token as the physical game has them: a round disc, black inside its outline, with the glyph in colour.
  // The colours are the board's triangles inverted: the horse red, the briefcase blue. `tilt` leaves it a little off the straight.
  let { kind, size = "1.75rem", tilt = -8, label = "", decorative = false } = $props();
  const horse = kind === "trojan-horse";
  const name = horse ? "Trojan Horse token" : "Co-optation token";
</script>

<svg class="token" viewBox="0 0 100 100" role={decorative ? undefined : "img"} aria-hidden={decorative ? "true" : undefined} aria-label={decorative ? undefined : label || name} style={`width: ${size}; height: ${size}; transform: rotate(${tilt}deg)`}>
  <circle cx="50" cy="50" r="47" fill="#0b0b12" stroke="#0b0b12" stroke-width="6" />
  <circle cx="50" cy="50" r="42" fill="none" stroke="#3a3a46" stroke-width="1.5" />
  {#if horse}
    <path d="M31 76 L35 55 C34 44 38 33 46 27 L44 16 L53 22 C59 20 65 24 69 31 L79 47 C81 51 79 55 75 55 L67 55 C63 55 61 59 59 63 L57 76 Z" fill="#e0372c" />
    <path d="M30 60 l9 -3 M32 52 l9 -4 M35 44 l9 -5 M40 36 l8 -5" stroke="#0b0b12" stroke-width="2.6" stroke-linecap="round" fill="none" />
    <circle cx="60" cy="37" r="2.4" fill="#0b0b12" />
  {:else}
    <rect x="23" y="38" width="54" height="37" rx="5" fill="#3a8fd4" />
    <path d="M39 38 V30 H61 V38" fill="none" stroke="#3a8fd4" stroke-width="5" stroke-linejoin="round" />
    <path d="M23 55 H77" stroke="#0b0b12" stroke-width="2.4" />
    <rect x="45" y="51" width="10" height="9" rx="1.5" fill="#0b0b12" />
  {/if}
</svg>

<style>
  .token { display: inline-block; vertical-align: middle; flex: none; filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.35)); }
</style>
