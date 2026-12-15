<script>
  import { url } from "#lib/paths.js";
  import { onMount } from "svelte";
  import { governance } from "#lib/local/governance.svelte.js";
  import { needsServer } from "#lib/local/notice.svelte.js";
  import { t, tn } from "#lib/i18n/index.svelte.js";
  import TreeViz from "#lib/components/TreeViz.svelte";
  import BookCard from "#lib/components/BookCard.svelte";
  import SplitBar from "#lib/components/SplitBar.svelte";
  import { splitBranch } from "#lib/economy.js";

  let { data } = $props();
  const { branches, tree } = $derived(data);

  onMount(() => governance.load());

  const money = (n) => Math.round(n).toLocaleString("en");
  // What the cards that crowdfund a branch have been given: the examples, and this visitor's own pledges.
  const fundRaised = (f) => f.items.reduce((sum, i) => sum + i.raised + (governance.pledges[i.id] ?? 0) * f.share, 0);
  const pct = (n) => Math.round(n * 1000) / 10;

  const VIEWS = ["now", "one_year", "five_year"];
  let viewId = $state("now");
  let selected = $state("game-changers");
  const view = $derived(tree[viewId]);
  const node = $derived(view.nodes.find((n) => n.id === selected) ?? view.nodes.find((n) => !n.parent));
  const parentOf = (n) => view.nodes.find((x) => x.id === n.parent);
  const imagined = $derived(viewId !== "now");
  const counts = $derived({ branch: view.nodes.filter((n) => n.state === "branch").length, bud: view.nodes.filter((n) => n.state === "bud").length, leaf: view.nodes.filter((n) => n.state === "leaf").length, pending: view.nodes.filter((n) => n.state === "pending").length, thread: view.nodes.filter((n) => n.state === "thread").length });
  // What the picture shows in numbers, so the three views can be compared: how big, how deep and how forked.
  const growth = $derived({ n: view.nodes.length - 1, b: counts.branch, g: Math.max(...view.nodes.map((n) => n.depth)), f: Math.max(...view.nodes.map((n) => n.forks)) });
  const shared = $derived(view.links.filter((l) => l.a === node.id || l.b === node.id).map((l) => ({ other: view.nodes.find((n) => n.id === (l.a === node.id ? l.b : l.a)), cards: l.cards, players: l.players })));
  const sharedLine = (s) => [s.cards ? tn("tree.sharedCards", s.cards) : "", s.players ? tn("tree.sharedPlayers", s.players) : ""].filter(Boolean).join(", ");

  function choose(id) {
    viewId = id;
    if (!tree[id].nodes.some((n) => n.id === selected)) selected = "game-changers";
  }

  const KINDS = ["book", "quest", "movement", "solo", "meme"];
  const blank = () => ({ kind: "book", title: "", source: "", link: "", parent: "game-changers", why: "", archive: "", sourcing: "", consent: false });
  let form = $state(blank());
  let message = $state("");
  let failed = $state(false);

  const parentName = (id) => tree.now.nodes.find((n) => n.id === id)?.title ?? governance.branchProposals.find((b) => b.id === id)?.title ?? branches.root.title;

  function submit(event) {
    event.preventDefault();
    const problem = governance.proposeBranch(form);
    failed = Boolean(problem);
    message = problem || t("br.saved");
    if (!problem) form = { ...blank(), parent: form.parent };
  }

  function fork(id) {
    form.parent = id;
    document.getElementById("propose")?.scrollIntoView({ behavior: "smooth" });
  }
</script>

<svelte:head><title>{t("br.title")} · Game-Changers Game Commons</title></svelte:head>

<div class="page-head">
  <h1>{t("br.title")}</h1>
  <p class="lede">{t("br.lede")}</p>
  <p class="small"><a href={url("/shelf")}>{t("shelf.fromBranches")}</a></p>
</div>

<section id="tree" aria-labelledby="tree-h">
  <div class="section-head"><h2 id="tree-h">{t("tree.h")}</h2><span class="muted small">{t("tree.sub")}</span></div>
  <div class="segmented" role="group" aria-label={t("tree.viewAria")}>
    {#each VIEWS as v}<button type="button" aria-pressed={viewId === v} onclick={() => choose(v)}>{t(`tree.view.${v}`)}</button>{/each}
  </div>
  {#if imagined}<p class="notice">{t("tree.imagined")}</p>{/if}
  <p class="small muted growth">{tn("tree.growth", growth.g, { e: growth.n, b: growth.b, f: growth.f })}</p>

  <div class="tree-wrap">
    <TreeViz {view} bind:selected ariaLabel={t("tree.aria")} />
    <aside class="panel" aria-live="polite" aria-label={t("tree.panel")}>
      <p class="eyebrow">{t(`tree.state.${node.state}`)}{node.fictional ? ` · ${t("tree.fiction")}` : ""}</p>
      <h3>{node.title}</h3>
      <p class="small muted">{t(`tree.kind.${node.kind}`)}{node.place ? ` · ${node.place}` : ""}{node.year ? ` · ${node.year}` : ""}</p>
      {#if node.note}<p class="small">{node.note}</p>{/if}
      {#if node.parent}
        <p class="small">{t("tree.basedOn")} <button type="button" class="link-btn" onclick={() => (selected = node.parent)}>{parentOf(node)?.title}</button>.</p>
        {#if node.state !== "thread"}
          <p class="small">{t("tree.own", { own: node.own, needed: node.needed })}{node.state === "branch" ? "" : ` ${t("tree.needs", { n: node.to_branch })}`}</p>
        {/if}
        <p class="small muted">{t("tree.used", { forks: node.forks, sessions: node.sessions ?? 0, uses: node.uses })}</p>
        {#if node.plays?.length}
          <p class="small">{t("tree.alsoPlayed")} {#each node.plays as p, i (p.id)}<a href={url(p.link ?? `/sessions`)}>{p.title}</a> ({p.year}){i < node.plays.length - 1 ? ", " : "."}{/each}</p>
        {/if}
      {:else}
        <p class="small muted">{t("tree.trunkUsed", { n: node.sessions, forks: node.forks })}</p>
      {/if}
      {#if shared.length}
        <p class="small muted shares">{t("tree.shares")}</p>
        <ul class="small shared">
          {#each shared as s (s.other.id)}<li><button type="button" class="link-btn" onclick={() => (selected = s.other.id)}>{s.other.title}</button> <span class="muted">{sharedLine(s)}</span></li>{/each}
        </ul>
      {/if}
      <p class="actions">
        {#if node.link && !node.fictional}<a class="btn" href={url(node.link)}>{node.parent ? t("tree.openEdition") : t("tree.openTrunk")}</a>{/if}
        {#if (node.session || node.branch) && !node.fictional && !node.link?.startsWith("/editions/")}<a class="btn" href={url(`/editions/${node.id}`)}>{t("ed.browse")}</a>{/if}
        {#if !node.fictional}<button type="button" class="btn" onclick={() => fork(node.id)}>{t("tree.fork")}</button>{/if}
      </p>
    </aside>
  </div>

  <ul class="legend small" aria-label={t("tree.legend")}>
    <li><span class="dot branch"></span>{t("tree.legendBranch", { n: counts.branch })}</li>
    <li><span class="dot bud"></span>{t("tree.legendBud", { n: counts.bud })}</li>
    <li><span class="dot leaf"></span>{t("tree.legendLeaf", { n: counts.leaf })}</li>
    <li><span class="dot pending"></span>{t("tree.legendPending", { n: counts.pending })}</li>
    {#if counts.thread}<li><span class="dot thread"></span>{t("tree.legendThread", { n: counts.thread })}</li>{/if}
    <li class="muted">{t("tree.legendHow")}</li>
  </ul>

  <details class="small more">
    <summary>{t("tree.listH")}</summary>
    <ul class="plain-list">
      {#each view.nodes.filter((n) => n.parent) as n (n.id)}
        <li><button type="button" class="link-btn" onclick={() => (selected = n.id)}>{n.title}</button> <span class="muted">{t(`tree.state.${n.state}`)}; {t("tree.basedOn")} {parentOf(n)?.title}</span></li>
      {/each}
    </ul>
  </details>

  <div class="rules">
    <h3>{t("tree.rulesH")}</h3>
    <ol>
      <li>{t("tree.rule1")}</li>
      <li>{t("tree.rule2")}</li>
      <li>{t("tree.rule3")}</li>
      <li>{t("tree.rule4")}</li>
    </ol>
    <p class="small muted">{t("tree.metaphor")}</p>
  </div>
</section>

{#each branches.branches as b (b.id)}
  <section id={b.id}>
    <div class="section-head"><h2>{b.title}</h2><span class="muted small">{t(`tree.kind.${b.kind}`)} · {b.status}</span></div>
    <p>{b.why}</p>
    {#if b.book}<BookCard book={b.book} />{/if}
    <p class="small muted">{t("br.from")} {b.source}. {b.partner}.</p>

    <p>{t(b.kind === "book" ? "ed.setLine" : "ed.setLineResearch", { ...b.set_counts, partner: /^(Members|The)\b/.test(b.partner) ? b.partner.charAt(0).toLowerCase() + b.partner.slice(1) : b.partner })}</p>
    <p class="small"><a href={url(`/editions/${b.id}`)}>{t("ed.browse")}</a></p>

    {#if b.fund}
      {@const inFund = fundRaised(b.fund)}
      {@const cardsAsk = b.fund.items.reduce((sum, i) => sum + i.ask, 0)}
      {@const asked = b.fund.proposals.reduce((sum, p) => sum + p.ask, 0)}
      <div class="fund" id={`fund-${b.id}`}>
        <h3>{t("br.fundH")}</h3>
        <p>{b.fund.lead}</p>
        <p class="small muted">{t("br.fundHow", { fund: pct(b.fund.share), stewards: b.fund.stewards, platform: pct(b.fund.limits.platform_rate) })}</p>
        <SplitBar parts={splitBranch(10, b.fund.share, 0, b.fund.limits.platform_rate)} unit="BREAD" />
        <p class="small muted">{t("br.fundClaim", { floor: pct(1 - b.fund.limits.max_combined) })}</p>
        <p class="small muted">{t("br.fundQualifies", b.fund.qualify)}</p>
        <p class="small">{t("br.fundRaised", { raised: money(inFund), ask: money(cardsAsk), n: b.fund.items.length })}</p>

        <p class="eyebrow">{t("br.fundProposalsH")}</p>
        <ul class="proposals">
          {#each b.fund.proposals as p (p.id)}
            <li>
              <div><strong>{p.title}</strong><p class="small muted">{p.text} {t("br.fundWho", { who: p.who })}</p></div>
              <div class="amount"><span>{money(p.ask)} BREAD</span><span class="chip small">{t(`br.fundStatus.${p.status}`)}</span></div>
            </li>
          {/each}
        </ul>
        <p class="small muted">{t("br.fundDecide", { asked: money(asked), who: b.fund.deciders })}</p>
      </div>
    {/if}

    <p class="actions">
      <button type="button" class="btn" onclick={() => fork(b.id)}>{t("br.fork")}</button>
    </p>
  </section>
{/each}

{#if governance.branchProposals.length}
  <section>
    <div class="section-head"><h2>{t("br.proposalsH")}</h2><span class="muted small">{t("br.proposalsSub")}</span></div>
    <ul class="plain-list">
      {#each governance.branchProposals as p (p.id)}
        <li>
          <h3>{p.title} <span class="muted small">{t(`tree.kind.${p.kind}`)} · {p.status}</span></h3>
          <p class="small muted">{t("br.from")} {p.source}{p.link ? " · " : ""}{#if p.link}<a href={p.link} rel="noopener noreferrer">{p.link}</a>{/if}. {t("br.forkOf", { name: parentName(p.parent) })} {p.tree_consent ? t("br.consentYes") : t("br.consentNo")}</p>
          {#if p.why}<p>{p.why}</p>{/if}
          {#if p.archive}<p class="small">{t("br.archiveFrom", { text: p.archive })}</p>{/if}
          {#if p.sourcing}<p class="small">{t("br.sourcingBy", { text: p.sourcing })}</p>{/if}
          <p class="actions"><button type="button" class="btn" onclick={() => needsServer(t("br.sendServer"))}>{t("br.send")}</button> <button type="button" class="btn" onclick={() => governance.removeBranchProposal(p.id)}>{t("br.remove")}</button></p>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<section id="propose">
  <div class="section-head"><h2>{t("br.proposeH")}</h2><span class="muted small">{t("br.proposeSub")}</span></div>
  <ol class="steps">
    <li>{t("br.step1")}</li>
    <li>{t("br.step2")}</li>
    <li>{t("br.step3")}</li>
    <li>{t("br.step4")}</li>
    <li>{t("br.step5")}</li>
  </ol>
  <form onsubmit={submit} class="stack">
    <div class="segmented" role="group" aria-label={t("br.kindAria")}>
      {#each KINDS as k}<button type="button" aria-pressed={form.kind === k} onclick={() => (form.kind = k)}>{t(`tree.kind.${k}`)}</button>{/each}
    </div>
    <div class="field"><label for="br-title">{t("br.fTitle")}</label><input id="br-title" type="text" bind:value={form.title} /></div>
    <div class="field"><label for="br-source">{t(`br.fSource.${form.kind}`)}</label><input id="br-source" type="text" bind:value={form.source} /></div>
    <div class="field"><label for="br-link">{t("br.fLink")}</label><input id="br-link" type="url" bind:value={form.link} placeholder="https://" /></div>
    <div class="field">
      <label for="br-parent">{t("br.fParent")}</label>
      <select id="br-parent" bind:value={form.parent}>
        {#each tree.now.nodes as n (n.id)}<option value={n.id}>{n.title}</option>{/each}
        {#each governance.branchProposals as p (p.id)}<option value={p.id}>{p.title}</option>{/each}
      </select>
    </div>
    <div class="field"><label for="br-why">{t("br.fWhy")}</label><textarea id="br-why" rows="3" bind:value={form.why}></textarea></div>
    <div class="field"><label for="br-archive">{t("br.fArchive")}</label><textarea id="br-archive" rows="2" bind:value={form.archive}></textarea><p class="hint">{t("br.hArchive")}</p></div>
    <div class="field"><label for="br-sourcing">{t("br.fSourcing")}</label><textarea id="br-sourcing" rows="2" bind:value={form.sourcing}></textarea><p class="hint">{t("br.hSourcing")}</p></div>
    <label class="check"><input type="checkbox" bind:checked={form.consent} /> {t("br.fConsent")}</label>
    <p class="actions"><button type="submit" class="btn primary">{t("br.save")}</button></p>
    {#if message}<p role="status" class:error={failed} class="small">{message}</p>{/if}
  </form>
</section>

<style>
  .tree-wrap { display: grid; grid-template-columns: minmax(0, 1fr) 19rem; gap: 1.5rem; align-items: start; margin-top: 1rem; }
  .panel { border-left: 1px solid var(--rule); padding-left: 1.25rem; position: sticky; top: 5rem; }
  .panel h3 { margin: 0.25rem 0 0.4rem; }
  @media (max-width: 52rem) { .tree-wrap { grid-template-columns: 1fr; } .panel { border-left: 0; padding-left: 0; position: static; } }
  .legend { list-style: none; display: flex; flex-wrap: wrap; gap: 0.4rem 1.5rem; padding: 0; margin: 0.75rem 0; }
  .growth { margin: 0.5rem 0 0; }
  .shares { margin: 0.75rem 0 0.25rem; }
  .shared { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.25rem; }
  .dot { display: inline-block; width: 0.8rem; height: 0.8rem; border-radius: 50%; margin-right: 0.4rem; vertical-align: -0.1rem; }
  .dot.branch { background: var(--ink); }
  .dot.bud { border: 2px dashed var(--ink); background: #fff; }
  .dot.leaf { background: var(--ink); border-radius: 80% 0; transform: rotate(45deg); }
  .dot.pending { border: 2px dotted var(--ink); }
  .dot.thread { border: 2px solid var(--ink); background: #fff; border-radius: 0; transform: rotate(45deg) scale(0.85); }
  .rules { margin-top: 1.5rem; max-width: 46rem; }
  .rules ol { padding-left: 1.2rem; }
  .rules li { margin-bottom: 0.35rem; }
  .fund { border-top: 1px solid var(--ink); margin-top: 2rem; padding-top: 1rem; max-width: 46rem; }
  .fund h3 { margin-bottom: 0.5rem; }
  .proposals { list-style: none; margin: 0.5rem 0 1rem; padding: 0; }
  .proposals li { display: flex; justify-content: space-between; gap: 1.5rem; padding: 0.75rem 0; border-top: 1px solid var(--rule); }
  .proposals li:last-child { border-bottom: 1px solid var(--rule); }
  .proposals p { margin: 0.2rem 0 0; }
  .proposals .amount { display: grid; justify-items: end; align-content: start; gap: 0.3rem; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .chip { border: 1px solid var(--rule); border-radius: 999px; padding: 0 0.5rem; color: var(--muted); }
  @media (max-width: 40rem) { .proposals li { flex-direction: column; gap: 0.4rem; } .proposals .amount { justify-items: start; grid-auto-flow: column; gap: 0.75rem; } }
  .steps { padding-left: 1.2rem; margin: 0 0 1.5rem; }
  .steps li { margin-bottom: 0.4rem; }
  .stack { display: grid; gap: 1rem; max-width: 40rem; }
  .error { color: var(--side-second); }
</style>
