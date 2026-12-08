import { useState } from "preact/hooks";
import { Plus, Trash2, ArrowRight, Search, Radar, FileText, Loader2, ExternalLink } from "lucide-preact";
import { useApp } from "../context";
import { CardTitle, EmptyState, Page, SubHeading } from "./ui";
import type { KeywordDiscovery, CompetitorResult, Difficulty, ResearchSource } from "../types";

const DIFF_BADGE: Record<Difficulty, string> = {
  Low: "badge-success",
  Medium: "badge-warning",
  High: "badge-danger",
};

function SourceBadge({ source }: { source: ResearchSource }) {
  return source === "live"
    ? <span class="badge badge-success">Live SERP</span>
    : <span class="badge badge-neutral">AI-estimated</span>;
}

export function Research({ navigate }: { navigate: (p: string) => void }) {
  const { plans, createPlan, deletePlan, status, discoverKeywords, researchCompetitors, generateArticle } = useApp();
  const live = !!status?.research_live;

  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", keyword: "", audience: "" });

  // Keyword discovery
  const [seed, setSeed] = useState("");
  const [audience, setAudience] = useState("");
  const [discBusy, setDiscBusy] = useState(false);
  const [discovery, setDiscovery] = useState<KeywordDiscovery | null>(null);

  // Competitor SERP
  const [coSeed, setCoSeed] = useState("");
  const [coBusy, setCoBusy] = useState(false);
  const [competitors, setCompetitors] = useState<CompetitorResult | null>(null);

  // Shared: turn any discovered keyword into a draft (flows into Produce).
  const [draftingKw, setDraftingKw] = useState<string | null>(null);

  const submitPlan = async () => {
    if (!form.name.trim()) return;
    const created = await createPlan(form);
    if (created) { setForm({ name: "", keyword: "", audience: "" }); setCreating(false); }
  };

  const discover = async () => {
    if (!seed.trim()) return;
    setDiscBusy(true);
    setDiscovery(await discoverKeywords(seed.trim(), audience.trim() || undefined));
    setDiscBusy(false);
  };

  const analyze = async () => {
    if (!coSeed.trim()) return;
    setCoBusy(true);
    setCompetitors(await researchCompetitors(coSeed.trim()));
    setCoBusy(false);
  };

  const draft = async (keyword: string) => {
    setDraftingKw(keyword);
    const post = await generateArticle({ keyword });
    setDraftingKw(null);
    if (post) navigate(`/compose/${post.id}`);
  };

  return (
    <Page title="Research" actions={
      <button class="btn btn-secondary" onClick={() => setCreating((v) => !v)}>
        <Plus size={16} /> New plan
      </button>
    }>
      {/* Keyword discovery */}
      <div class="card overflow-hidden">
        <div class="card-zone">
          <CardTitle actions={live
            ? <span class="badge badge-success">Live · SerpAPI</span>
            : <span class="badge badge-neutral">AI-estimated</span>}>Keyword discovery</CardTitle>
          <div class="mt-3 flex flex-wrap items-end gap-3">
            <label class="field min-w-[240px] flex-1"><span>Seed topic or keyword</span>
              <input class="input" value={seed} placeholder="wordpress seo"
                onInput={(e) => setSeed((e.target as HTMLInputElement).value)}
                onKeyDown={(e) => e.key === "Enter" && discover()} />
            </label>
            <label class="field w-52"><span>Audience (optional)</span>
              <input class="input" value={audience} placeholder="small business owners"
                onInput={(e) => setAudience((e.target as HTMLInputElement).value)}
                onKeyDown={(e) => e.key === "Enter" && discover()} />
            </label>
            <button class="btn btn-primary mb-0.5" onClick={discover} disabled={discBusy || !seed.trim()}>
              {discBusy ? <Loader2 size={16} class="animate-spin" /> : <Search size={16} />} Discover
            </button>
          </div>
          <p class="mt-2 text-xs text-muted">
            {live
              ? "Pulls real related searches, People-Also-Ask questions, and page-1 competitors from live Google results."
              : "Connect SerpAPI in Clawnify → Integrations to pull live Google data. Until then, ideas are AI-estimated."}
          </p>
        </div>

        {discovery && (
          <>
            <div class="card-zone pb-3">
              <SubHeading count={discovery.ideas.length} extra={<SourceBadge source={discovery.source} />}>Opportunities</SubHeading>
            </div>
            {discovery.ideas.length === 0 ? (
              <p class="px-5 pb-5 text-sm text-muted">No ideas returned. Try a broader seed.</p>
            ) : (
              <div class="overflow-x-auto">
                <table class="tbl min-w-[50rem]">
                  <thead><tr><th>Keyword</th><th>Intent</th><th>Difficulty</th><th>Opportunity</th><th class="w-24"></th></tr></thead>
                  <tbody>
                    {discovery.ideas.map((k) => (
                      <tr key={k.keyword}>
                        <td class="font-medium">{k.keyword}</td>
                        <td><span class="chip">{k.intent}</span></td>
                        <td><span class={`badge ${DIFF_BADGE[k.difficulty]}`}>{k.difficulty}</span></td>
                        <td class="text-muted">{k.angle || "—"}</td>
                        <td class="text-right">
                          <button class="btn btn-secondary" onClick={() => draft(k.keyword)} disabled={draftingKw !== null}>
                            {draftingKw === k.keyword ? <Loader2 size={16} class="animate-spin" /> : <FileText size={16} />} Draft
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Competitor SERP (live-only) */}
      <div class="card overflow-hidden">
        <div class="card-zone">
          <CardTitle>Competitor SERP</CardTitle>
          <div class="mt-3 flex flex-wrap items-end gap-3">
            <label class="field min-w-[240px] flex-1"><span>Keyword to analyze</span>
              <input class="input" value={coSeed} placeholder="best wordpress seo plugin"
                onInput={(e) => setCoSeed((e.target as HTMLInputElement).value)}
                onKeyDown={(e) => e.key === "Enter" && analyze()} />
            </label>
            <button class="btn btn-secondary mb-0.5" onClick={analyze} disabled={coBusy || !coSeed.trim() || !live}>
              {coBusy ? <Loader2 size={16} class="animate-spin" /> : <Radar size={16} />} Analyze
            </button>
          </div>
          {!live && (
            <p class="mt-2 text-xs text-warning">
              Connect SerpAPI in Clawnify → Integrations: competitor analysis reads live Google rankings, which can't be estimated.
            </p>
          )}
        </div>

        {competitors && (competitors.live === false ? (
          <div class="card-zone">
            <p class="text-sm text-muted">No live results. Connect SerpAPI to see who currently ranks.</p>
          </div>
        ) : (
          <>
            <div class="card-zone pb-3">
              <SubHeading>Ranking now · “{competitors.seed}”</SubHeading>
            </div>
            <div class="overflow-x-auto">
              <table class="tbl min-w-[50rem]">
                <thead><tr><th class="num w-12">#</th><th>Domain</th><th>Title</th><th class="w-12"></th></tr></thead>
                <tbody>
                  {competitors.competitors.map((c) => (
                    <tr key={c.position + c.url}>
                      <td class="num text-muted">{c.position}</td>
                      <td class="font-medium">{c.domain}</td>
                      <td class="text-muted">{c.title || "—"}</td>
                      <td class="text-right">
                        {c.url && <a class="icon-btn" href={c.url} target="_blank" rel="noreferrer" aria-label={`Open ${c.domain}`}><ExternalLink size={16} /></a>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {competitors.gaps.length > 0 && (
              <>
                <div class="border-t border-border px-5 pb-3 pt-5">
                  <SubHeading count={competitors.gaps.length}>Content gaps · what searchers also ask</SubHeading>
                </div>
                <div class="overflow-x-auto">
                  <table class="tbl">
                    <thead><tr><th>Gap keyword or question</th><th class="w-24"></th></tr></thead>
                    <tbody>
                      {competitors.gaps.map((g) => (
                        <tr key={g}>
                          <td>{g}</td>
                          <td class="text-right">
                            <button class="btn btn-secondary" onClick={() => draft(g)} disabled={draftingKw !== null}>
                              {draftingKw === g ? <Loader2 size={16} class="animate-spin" /> : <FileText size={16} />} Draft
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        ))}
      </div>

      {/* Content plans: the title row sits on the page, so an empty list is never an empty card. */}
      <section class="space-y-2 pt-2">
        <CardTitle count={plans.length}>Content plans</CardTitle>

        {creating && (
          <div class="card p-5">
            <div class="grid gap-3 sm:grid-cols-3">
              <label class="field"><span>Cluster or pillar topic</span>
                <input class="input" value={form.name} placeholder="WordPress SEO basics"
                  onInput={(e) => setForm({ ...form, name: (e.target as HTMLInputElement).value })} />
              </label>
              <label class="field"><span>Primary keyword</span>
                <input class="input" value={form.keyword} placeholder="wordpress seo"
                  onInput={(e) => setForm({ ...form, keyword: (e.target as HTMLInputElement).value })} />
              </label>
              <label class="field"><span>Target audience</span>
                <input class="input" value={form.audience} placeholder="small business owners"
                  onInput={(e) => setForm({ ...form, audience: (e.target as HTMLInputElement).value })} />
              </label>
            </div>
            <div class="mt-4 flex justify-end gap-2">
              <button class="btn btn-ghost" onClick={() => setCreating(false)}>Cancel</button>
              <button class="btn btn-primary" onClick={submitPlan} disabled={!form.name.trim()}>Create plan</button>
            </div>
          </div>
        )}

        {plans.length === 0 && !creating ? (
          <EmptyState
            title="No content plans yet"
            hint="A plan groups articles around a pillar topic so you build topical authority. Discover keywords above, or create one, then produce articles against it."
            action={<button class="btn btn-secondary" onClick={() => setCreating(true)}><Plus size={16} /> New plan</button>}
          />
        ) : plans.length > 0 && (
          <div class="card overflow-x-auto">
            <table class="tbl min-w-[50rem]">
              <thead><tr><th>Cluster</th><th>Primary keyword</th><th>Audience</th><th class="w-36"></th></tr></thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.id}>
                    <td class="font-medium">{p.name}</td>
                    <td>{p.keyword ? <span class="chip">{p.keyword}</span> : <span class="text-muted">—</span>}</td>
                    <td class="text-muted">{p.audience || "—"}</td>
                    <td>
                      <div class="flex items-center justify-end gap-1">
                        <button class="btn btn-secondary" onClick={() => navigate("/produce")}>Produce <ArrowRight size={16} /></button>
                        <button class="icon-btn icon-btn-danger" onClick={() => deletePlan(p.id)} aria-label={`Delete plan ${p.name}`}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Page>
  );
}
