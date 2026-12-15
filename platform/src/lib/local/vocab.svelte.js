import { workspace } from "./workspace.svelte.js";

// Buzzwords and playing fields a person added themselves, in the same shape as the published ones.
export function customOf(kind) {
  return workspace.vocab.items
    .filter((v) => v.kind === kind)
    .map((v) => ({ id: v.id, name: v.name, image: null, status: "custom" }));
}

export const byName = (a, b) => a.name.localeCompare(b.name);
