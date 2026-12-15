<script>
  import { tick } from "svelte";
  import { loadBoardSvg as load, fitText as fit, fitLines } from "#lib/board-art.js";

  // The printed board artwork with the wedge text filled in. `wedges` is [{ buzzword, arenas: [left, right] }] of display names.
  let { size, wedges = [] } = $props();

  let host = $state();
  let markup = $state("");
  let failed = $state(false);

  $effect(() => {
    const n = size;
    failed = false;
    load(n).then((m) => { if (n === size) markup = m; }).catch(() => { failed = true; });
  });

  async function apply() {
    await tick();
    const svg = host?.querySelector("svg");
    if (!svg) return;
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    for (let i = 0; svg.querySelector(`#wedge-${i}-buzzword-text`); i += 1) {
      const w = wedges[i];
      const set = (id, value) => { svg.querySelector(`#${id}`).textContent = value ?? ""; };
      set(`wedge-${i}-buzzword-text`, w?.buzzword);
      set(`wedge-${i}-arena-left-text`, w?.arenas?.[0]);
      set(`wedge-${i}-arena-right-text`, w?.arenas?.[1]);
      fit(svg, `wedge-${i}-buzzword-text`, `wedge-${i}-buzzword-slot`, 18, 10, 18);
      fitLines(svg, `wedge-${i}-arena-left-text`, `wedge-${i}-arena-left-slot`, 16, 8, 14);
      fitLines(svg, `wedge-${i}-arena-right-text`, `wedge-${i}-arena-right-slot`, 16, 8, 14);
    }
  }

  $effect(() => {
    markup;
    JSON.stringify(wedges);
    apply();
  });

  // Serialised SVG with the filled-in text, for download.
  export function svgString() {
    const svg = host?.querySelector("svg");
    if (!svg) return "";
    const copy = svg.cloneNode(true);
    const [, , w, h] = svg.getAttribute("viewBox").split(/\s+/);
    copy.setAttribute("width", w);
    copy.setAttribute("height", h);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    return new XMLSerializer().serializeToString(copy);
  }

  export async function pngBlob(scale = 2) {
    const svg = svgString();
    const [, , w, h] = host.querySelector("svg").getAttribute("viewBox").split(/\s+/).map(Number);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = w * scale;
      canvas.height = h * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    } finally {
      URL.revokeObjectURL(url);
    }
  }
</script>

<div class="board-art" bind:this={host} aria-label="Board preview">
  {#if failed}
    <p class="muted small">The board artwork could not be loaded.</p>
  {:else}
    {@html markup}
  {/if}
</div>
