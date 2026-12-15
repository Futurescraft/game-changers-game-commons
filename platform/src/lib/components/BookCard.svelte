<script>
  import { fileUrl } from "#lib/format.js";
  import { i18n, t } from "#lib/i18n/index.svelte.js";
  import { listOf } from "#lib/i18n/dates.js";

  let { book } = $props();
</script>

<aside class="book" aria-label={book.title}>
  <a class="cover" href={book.url} rel="noopener noreferrer"><img src={fileUrl(book.cover)} alt={t("book.coverAlt", { title: book.title })} loading="lazy" /></a>
  <div>
    <p class="title"><a href={book.url} rel="noopener noreferrer">{book.title}</a></p>
    {#if book.subtitle}<p class="sub">{book.subtitle}</p>{/if}
    <p class="small muted">{t(book.edited ? "book.editedBy" : "book.by", { authors: listOf(book.authors, i18n.lang) })}</p>
    <p class="small muted">{book.publisher}, {book.year}</p>
  </div>
</aside>

<style>
  .book { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); gap: 1rem; align-items: start; margin: 1.25rem 0; max-width: 26rem; }
  .cover img { display: block; width: 100%; height: auto; box-shadow: 0 1px 2px rgb(0 0 0 / 0.2); }
  .book p { margin: 0 0 0.2rem; }
  .title { font-family: var(--serif); font-size: 1.0625rem; font-weight: 600; }
  .sub { font-family: var(--serif); font-style: italic; color: var(--muted); }
</style>
