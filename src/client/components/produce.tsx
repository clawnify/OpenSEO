import { useState } from "preact/hooks";
import { Sparkles, FileText, Loader2, Pencil, Trash2, ArrowRight } from "lucide-preact";
import { useApp } from "../context";
import { CardTitle, EmptyState, formatDateTime, Page } from "./ui";

export function Produce({ navigate }: { navigate: (p: string) => void }) {
  const { plans, posts, generateArticle, generateIdeas, deletePost } = useApp();
  const [keyword, setKeyword] = useState("");
  const [planId, setPlanId] = useState<number | null>(null);
  const [genning, setGenning] = useState(false);

  const [topic, setTopic] = useState("");
  const [ideas, setIdeas] = useState<string[]>([]);
  const [ideasBusy, setIdeasBusy] = useState(false);
  const [draftingIdx, setDraftingIdx] = useState<number | null>(null);

  const drafts = posts.filter((p) => p.status === "draft");

  const generate = async () => {
    if (!keyword.trim()) return;
    setGenning(true);
    const post = await generateArticle({ keyword: keyword.trim(), plan_id: planId ?? undefined });
    setGenning(false);
    if (post) navigate(`/compose/${post.id}`);
  };

  const runIdeas = async () => {
    if (!topic.trim()) return;
    setIdeasBusy(true);
    setIdeas(await generateIdeas(topic.trim(), undefined, 8));
    setIdeasBusy(false);
  };

  const draftIdea = async (title: string, idx: number) => {
    setDraftingIdx(idx);
    const post = await generateArticle({ keyword: topic.trim() || title, title, plan_id: planId ?? undefined });
    setDraftingIdx(null);
    if (post) navigate(`/compose/${post.id}`);
  };

  return (
    <Page title="Produce">
      <div class="card overflow-hidden">
        {/* Generate a single article */}
        <div class="card-zone">
          <CardTitle>Generate article</CardTitle>
          <div class="mt-3 flex flex-wrap items-end gap-3">
            <label class="field min-w-[240px] flex-1"><span>Target keyword</span>
              <input class="input" value={keyword} placeholder="wordpress seo for small business"
                onInput={(e) => setKeyword((e.target as HTMLInputElement).value)}
                onKeyDown={(e) => e.key === "Enter" && generate()} />
            </label>
            <label class="field w-56"><span>Content plan (optional)</span>
              <select class="input" value={planId ?? ""}
                onChange={(e) => setPlanId((e.target as HTMLSelectElement).value ? Number((e.target as HTMLSelectElement).value) : null)}>
                <option value="">No plan</option>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <button class="btn btn-primary mb-0.5" onClick={generate} disabled={genning || !keyword.trim()}>
              {genning ? <Loader2 size={16} class="animate-spin" /> : <Sparkles size={16} />} Generate article
            </button>
          </div>
        </div>

        {/* Idea expansion */}
        <div class="card-zone">
          <CardTitle>Ideas from a topic</CardTitle>
          <div class="mt-3 flex flex-wrap items-end gap-3">
            <label class="field min-w-[240px] flex-1"><span>Topic or cluster</span>
              <input class="input" value={topic} placeholder="wordpress seo basics"
                onInput={(e) => setTopic((e.target as HTMLInputElement).value)}
                onKeyDown={(e) => e.key === "Enter" && runIdeas()} />
            </label>
            <button class="btn btn-secondary mb-0.5" onClick={runIdeas} disabled={ideasBusy || !topic.trim()}>
              {ideasBusy ? <Loader2 size={16} class="animate-spin" /> : <Sparkles size={16} />} Generate ideas
            </button>
          </div>
        </div>
        {ideas.length > 0 && (
          <div class="overflow-x-auto border-t border-border">
            <table class="tbl">
              <thead><tr><th>Article idea</th><th class="w-24"></th></tr></thead>
              <tbody>
                {ideas.map((title, idx) => (
                  <tr key={idx}>
                    <td>{title}</td>
                    <td class="text-right">
                      <button class="btn btn-secondary" onClick={() => draftIdea(title, idx)} disabled={draftingIdx !== null}>
                        {draftingIdx === idx ? <Loader2 size={16} class="animate-spin" /> : <FileText size={16} />} Draft
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Drafts: the title row sits on the page, so an empty list is never an empty card. */}
      <section class="space-y-2 pt-2">
        <CardTitle count={drafts.length} actions={drafts.length > 0 && (
          <button class="btn btn-ghost" onClick={() => navigate("/publish")}>Schedule drafts in Publish <ArrowRight size={16} /></button>
        )}>Drafts</CardTitle>
        {drafts.length === 0 ? (
          <EmptyState title="No drafts yet" hint="Generate an article above. It lands here as a draft you can edit, then schedule from Publish." />
        ) : (
          <div class="card overflow-x-auto">
            <table class="tbl min-w-[50rem]">
              <thead><tr><th>Title</th><th>Keyword</th><th>Plan</th><th class="num">Updated</th><th class="w-20"></th></tr></thead>
              <tbody>
                {drafts.map((p) => {
                  const plan = plans.find((pl) => pl.id === p.plan_id);
                  return (
                    <tr key={p.id} class="cursor-pointer" onClick={() => navigate(`/compose/${p.id}`)}>
                      <td class="font-medium">{p.title || "Untitled"}</td>
                      <td>{p.keyword ? <span class="chip">{p.keyword}</span> : <span class="text-muted">—</span>}</td>
                      <td class="text-muted">{plan?.name || "—"}</td>
                      <td class="num whitespace-nowrap text-muted">{formatDateTime(p.updated_at)}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div class="flex items-center justify-end gap-1">
                          <button class="icon-btn" onClick={() => navigate(`/compose/${p.id}`)} aria-label={`Edit ${p.title || "draft"}`}><Pencil size={16} /></button>
                          <button class="icon-btn icon-btn-danger" onClick={() => deletePost(p.id)} aria-label={`Delete ${p.title || "draft"}`}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Page>
  );
}
