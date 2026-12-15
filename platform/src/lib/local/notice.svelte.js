import { t } from "#lib/i18n/index.svelte.js";

// A small message for things that need the shared server, which is not live yet.
class Notice {
  text = $state("");
  #timer;

  say(text) {
    this.text = text;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => (this.text = ""), 7000);
  }

  clear() {
    clearTimeout(this.#timer);
    this.text = "";
  }
}

export const notice = new Notice();

export const needsServer = (what) => notice.say(t("notice.needsServer", { what }));
