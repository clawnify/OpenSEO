import { useState, useEffect } from "preact/hooks";
import { Sparkles, Check, X, Loader2, ArrowRight } from "lucide-preact";
import { useApp } from "../context";
import { CardTitle, EmptyState, Page, SubHeading } from "./ui";
import type { OptimizeSuggestion, ResearchSource } from "../types";

function SourceBadge({ source }: { source: ResearchSource }) {
  return source === "live"
    ? <span class="badge badge-success">Live SERP</span>
    : <span class="badge badge-neutral">AI-estimated</span>;
}

export function Optimize({ navigate }: { navigate: (p: string) => void }) {
  const { posts, status, suggestOptimizations, updatePost } = useApp();
  const editable = posts.filter((p) => p.content_html && p.content_html.trim());
  const ai = !!status?.ai;

  const [selectedId, setSelectedId] = useState<number | null>(null);
  useEffect(() => {
    if (selectedId == null && editable.length) {
      // Default to a published article if there is one, else the first editable.
      setSelectedId((editable.find((p) => p.status === "published") ?? editable[0]).id);
    }
  }, [editable, selectedId]);
  const post = editable.find((p) => p.id === selectedId) ?? null;

  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<ResearchSource | null>(null);
  const [suggestions, setSuggestions] = useState<OptimizeSuggestion[]>([]);
  const [applied, setApplied] = useState(0);
  const [applying, setApplying] = useState<number | null>(null);

  const analyze = async () => {
    if (!post) return;
    setBusy(true);
    setSuggestions([]);
    setApplied(0);
    const r = await suggestOptimizations(post.id);
    setBusy(false);
    if (r) { setSuggestions(r.suggestions); setSource(r.source); }
  };

  const apply = async (s: OptimizeSuggestion, idx: number) => {
    if (!post) return;
    setApplying(idx);
    const patch = s.type === "meta"
      ? { meta_description: s.value }
      : { content_html: `${post.content_html}\n${s.value}` };
    const ok = await updatePost(post.id, patch);
    setApplying(null);
    if (ok) { setSuggestions((list) => list.filter((_, i) => i !== idx)); setApplied((n) => n + 1); }
  };

  const dismiss = (idx: number) => setSuggestions((list) => list.filter((_, i) => i !== idx));

  if (editable.length === 0) {
    return (
      <Page title="Optimize">
        <EmptyState
          title="No articles to optimize yet"
          hint="Generate and save an article in Produce, then get concrete, SERP-grounded improvements here."
          action={<button class="btn btn-secondary" onClick={() => navigate("/produce")}>Open Produce <ArrowRight size={16} /></button>}
        />
      </Page>
    );
  }

  return (
    <Page title="Optimize">
      <div class="card overflow-hidden">
        <div class="card-zone">
          <CardTitle>Improve an article</CardTitle>
          <div class="mt-3 flex flex-wrap items-end gap-3">
            <label class="field min-w-[260px] flex-1"><span>Article</span>
              <select class="input" value={selectedId ?? ""}
                onChange={(e) => { setSelectedId(Number((e.target as HTMLSelectElement).value)); setSuggestions([]); setApplied(0); }}>
                {editable.map((p) => <option key={p.id} value={p.id}>{p.title || p.keyword || "Untitled"}{p.status === "published" ? " · published" : ""}</option>)}
              </select>
            </label>
            <button class="btn btn-primary mb-0.5" onClick={analyze} disabled={busy || !post || !ai}>
              {busy ? <Loader2 size={16} class="animate-spin" /> : <Sparkles size={16} />} Analyze
            </button>
          </div>
          <p class="mt-2 text-xs text-muted">
            {!ai && "Add OPENROUTER_API_KEY to generate suggestions. "}
            {status?.research_live
              ? "Suggestions are grounded in the live Google SERP for the article's keyword: real competitors and the questions searchers ask."
              : "Connect SerpAPI in Clawnify → Integrations to ground suggestions in live search data. Until then, they're AI-only."}
          </p>
        </div>

        {applied > 0 && (
          <div class="card-zone py-3">
            <div class="flex items-center justify-between gap-3 rounded-sm bg-success-tint py-1.5 pl-3 pr-1.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-success-solid)_20%,transparent)]">
              <p class="text-sm text-success">Applied {applied} change{applied === 1 ? "" : "s"} to this draft.</p>
              <button class="btn btn-secondary" onClick={() => navigate("/publish")}>Re-publish in Publish <ArrowRight size={16} /></button>
            </div>
          </div>
        )}

        {suggestions.length > 0 && (
          <>
            <div class="card-zone pb-3">
              <SubHeading count={suggestions.length} extra={source && <SourceBadge source={source} />}>Suggestions</SubHeading>
            </div>
            <div class="divide-y divide-rule">
              {suggestions.map((s, idx) => (
                <div key={s.label + idx} class="px-5 py-4">
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="chip">{s.type === "meta" ? "Meta" : "New section"}</span>
                        <span class="text-sm font-medium">{s.label}</span>
                      </div>
                      {s.why && <p class="mt-1 text-[0.8125rem] text-muted">{s.why}</p>}
                    </div>
                    <div class="flex shrink-0 items-center gap-1">
                      <button class="btn btn-secondary" onClick={() => apply(s, idx)} disabled={applying !== null}>
                        {applying === idx ? <Loader2 size={16} class="animate-spin" /> : <Check size={16} />} Apply
                      </button>
                      <button class="icon-btn" onClick={() => dismiss(idx)} aria-label={`Dismiss ${s.label}`}><X size={16} /></button>
                    </div>
                  </div>
                  {s.type === "meta"
                    ? <p class="mt-2 rounded-sm bg-surface-sunken px-3 py-2 text-[0.8125rem]">{s.value}</p>
                    : <div class="article-prose mt-2 rounded-sm bg-surface-sunken px-3 py-2 text-[0.8125rem]" dangerouslySetInnerHTML={{ __html: s.value }} />}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Page>
  );
}
