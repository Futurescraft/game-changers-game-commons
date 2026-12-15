// Storage driver for the local-first workspace. Everything a visitor makes lives in this browser.
// A server version replaces this file with one that calls an API; nothing else needs to change.

const PREFIX = "gc:v1:";

function read(kind) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + kind) || "[]");
  } catch {
    return [];
  }
}

function write(kind, items) {
  localStorage.setItem(PREFIX + kind, JSON.stringify(items));
}

export const localDriver = {
  async list(kind) {
    return read(kind);
  },

  async save(kind, item) {
    const items = read(kind);
    const i = items.findIndex((x) => x.id === item.id);
    if (i >= 0) items[i] = item;
    else items.push(item);
    write(kind, items);
    return item;
  },

  async remove(kind, id) {
    write(kind, read(kind).filter((x) => x.id !== id));
  }
};
