<script>
  import { url } from "#lib/paths.js";
  import { onMount } from "svelte";
  import { governance } from "#lib/local/governance.svelte.js";
  import { shrinkImage } from "#lib/local/card-canvas.js";
  import { t } from "#lib/i18n/index.svelte.js";

  let { data } = $props();
  const platformPct = $derived(Math.round(data.platformRate * 1000) / 10);
  onMount(() => governance.load());

  let own = $state("own");
  let title = $state("");
  let link = $state("");
  let image = $state("");
  let artist = $state("");
  let contact = $state("");
  let cardId = $state("");
  let terms = $state("open");
  let wish = $state("credit");
  let share = $state(33.3);
  let project = $state("");
  let note = $state("");
  let agreed = $state(false);
  let message = $state("");
  let failed = $state(false);

  const byId = $derived(new Map(data.cards.map((c) => [c.id, c])));

  async function pickImage(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      image = await shrinkImage(file, 700);
      failed = false;
      message = "";
    } catch (e) {
      failed = true;
      message = e.message;
    }
    input.value = "";
  }

  function send(event) {
    event.preventDefault();
    const problem =
      !title.trim() ? t("offer.needTitle")
      : !image && !link.trim() ? t("offer.needWork")
      : !artist.trim() ? t("offer.needArtist")
      : own === "other" && !contact.trim() ? t("offer.needContact")
      : own === "own" && !agreed ? t("offer.needAgree")
      : wish === "share" && !(Number(share) >= 1 && Number(share) <= 50) ? t("offer.needClaim")
      : wish === "benefit" && !project.trim() ? t("offer.needProject")
      : "";
    failed = Boolean(problem);
    if (problem) { message = problem; return; }
    governance.offerArtwork({
      own: own === "own", title: title.trim(), link: link.trim(), image, artist: artist.trim(), contact: contact.trim(), card_id: cardId || null,
      terms, wish, share: wish === "share" ? Number(share) : null, project: wish === "benefit" ? project.trim() : "", note: note.trim()
    });
    message = own === "own" ? t("offer.savedOwn") : t("offer.savedOther");
    title = link = image = artist = contact = project = note = "";
    agreed = false;
  }

  const wishText = (o) => (o.wish === "share" ? t("offer.wishShare", { n: o.share }) : o.wish === "benefit" ? t("offer.wishBenefit") : t("offer.wishCredit"));
</script>

<svelte:head><title>{t("offer.title")} · Game-Changers Game Commons</title></svelte:head>

<p class="small"><a href={url("/patronage")}>{t("offer.back")}</a></p>

<div class="page-head">
  <h1>{t("offer.title")}</h1>
  <p class="lede">{t("offer.intro")}</p>
</div>

<section class="how" aria-labelledby="how-h">
  <h2 id="how-h">{t("offer.howH")}</h2>
  <ol>
    <li>{t("offer.how1")}</li>
    <li>{t("offer.how2", { platform: platformPct })}</li>
    <li>{t("offer.how3")}</li>
  </ol>
</section>

<form class="offer" onsubmit={send}>
  <fieldset>
    <legend>{t("offer.whose")}</legend>
    <label class="check"><input type="radio" bind:group={own} value="own" /> {t("offer.whoseOwn")}</label>
    <label class="check"><input type="radio" bind:group={own} value="other" /> {t("offer.whoseOther")}</label>
    {#if own === "other"}<p class="fine">{t("offer.askFirst")}</p>{/if}
  </fieldset>

  <label>{t("offer.workTitle")} <input type="text" bind:value={title} /></label>
  <label>{t("offer.workLink")} <input type="url" placeholder="https://" bind:value={link} /></label>
  <label>{t("offer.workImage")} <input type="file" accept="image/*" onchange={pickImage} /></label>
  {#if image}<img class="preview" src={image} alt={t("offer.previewAlt")} />{/if}
  <label>{own === "own" ? t("offer.artistOwn") : t("offer.artistOther")} <input type="text" bind:value={artist} /></label>
  {#if own === "other"}<label>{t("offer.contact")} <input type="text" bind:value={contact} /></label>{/if}

  <label>{t("offer.card")}
    <select bind:value={cardId}>
      <option value="">{t("offer.cardAny")}</option>
      {#each data.cards as c (c.id)}<option value={c.id}>{c.title} · {t(`type.${c.type}`)}</option>{/each}
    </select>
  </label>

  <fieldset>
    <legend>{t("offer.termsH")}</legend>
    <label class="check"><input type="radio" bind:group={terms} value="open" /> {t("offer.termsOpen")}</label>
    <label class="check"><input type="radio" bind:group={terms} value="card" /> {t("offer.termsCard")}</label>
  </fieldset>

  <fieldset>
    <legend>{t("offer.wishH")}</legend>
    <label class="check"><input type="radio" bind:group={wish} value="credit" /> {t("offer.wishCreditOpt")}</label>
    <label class="check"><input type="radio" bind:group={wish} value="share" /> {t("offer.wishShareOpt", { platform: platformPct })}</label>
    {#if wish === "share"}<label class="indent">{t("offer.claim")} <input type="number" min="1" max="50" step="0.1" bind:value={share} /></label>{/if}
    <label class="check"><input type="radio" bind:group={wish} value="benefit" /> {t("offer.wishBenefitOpt")}</label>
    {#if wish === "benefit"}
      <label class="indent">{t("offer.project")} <input type="text" bind:value={project} /></label>
      <p class="fine indent">{t("offer.benefitFine")}</p>
    {/if}
  </fieldset>

  <label>{t("offer.note")} <input type="text" bind:value={note} /></label>
  {#if own === "own"}<label class="check"><input type="checkbox" bind:checked={agreed} /> {t("offer.agree")}</label>{/if}

  <p><button type="submit" class="btn primary">{t("offer.send")}</button>
    {#if message}<span class="status" role="status" style={failed ? "color: var(--side-second)" : ""}>{message}</span>{/if}</p>
</form>

{#if governance.offers.length}
  <section aria-labelledby="mine-h">
    <div class="section-head"><h2 id="mine-h">{t("offer.mine")}</h2></div>
    <ul class="rows">
      {#each governance.offers as o (o.id)}
        <li>
          <div>
            <h4>{o.title}</h4>
            <p class="muted small">{o.own ? t("offer.byOwn", { artist: o.artist }) : t("offer.byOther", { artist: o.artist })}{o.card_id && byId.get(o.card_id) ? t("offer.forCard", { card: byId.get(o.card_id).title }) : ""} · {wishText(o)} · {o.status}</p>
            {#if o.project}<p class="small">{o.project}</p>{/if}
          </div>
          <button type="button" class="link-btn" onclick={() => governance.removeOffer(o.id)}>{t("offer.remove")}</button>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .offer { display: grid; gap: 0.9rem; max-width: 40rem; margin: 1rem 0 2rem; }
  .how { max-width: var(--measure); margin-bottom: 2.5rem; }
  .how h2 { font-size: var(--h3); margin-bottom: 1rem; }
  .how ol { margin: 0; padding-left: 1.25rem; display: grid; gap: 0.6rem; font-size: 0.9rem; }
  .offer label { display: grid; gap: 0.25rem; font-size: var(--step--1); }
  .offer label.check { display: flex; gap: 0.5rem; align-items: center; }
  .offer fieldset { border: 1px solid var(--rule); padding: 0.75rem 1rem; display: grid; gap: 0.4rem; }
  .offer legend { font-size: var(--step--1); color: var(--muted); padding: 0 0.4rem; }
  .indent { margin-left: 1.6rem; }
  .preview { max-width: 12rem; border: 1px solid var(--rule); }
</style>
