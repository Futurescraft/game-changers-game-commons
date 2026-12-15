import { merge, translate } from "./translate.js";
import { DEFAULT_LANG, isLang } from "./languages.js";
import { namespaces } from "./messages.js";

const messages = merge(namespaces);

class I18n {
  lang = $state(DEFAULT_LANG);

  set(code) {
    if (isLang(code)) this.lang = code;
  }

  t = (key, vars) => translate(messages, this.lang, key, vars);

  // Singular and plural messages are two keys, key.one and key.other; {n} is the count.
  tn = (key, n, vars) => translate(messages, this.lang, `${key}.${n === 1 ? "one" : "other"}`, { n, ...vars });
}

export const i18n = new I18n();
export const t = i18n.t;
export const tn = i18n.tn;
