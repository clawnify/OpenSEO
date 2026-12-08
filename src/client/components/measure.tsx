import { useState } from "preact/hooks";
import { Loader2, RefreshCw } from "lucide-preact";
import { useApp } from "../context";
import { CardTitle, StatTile, formatDate, formatDateTime, Page } from "./ui";
import type { Post } from "../types";

function RankCell({ post }: { post: Post }) {
  if (!post.rank_checked_at) return <span class="text-muted">—</span>;
  if (post.rank == null) return <span class="badge badge-neutral">Not top 10</span>;
  const cls = post.rank <= 3 ? "badge-success" : "badge-warning";
  return <span class={`badge ${cls}`}>#{post.rank}</span>;
}

export function Measure(_: { navigate: (p: string) => void }) {
  const { stats, posts, status, refreshRankings } = useApp();
  const daily = stats?.daily ?? [];
  const max = Math.max(1, ...daily.map((d) => d.count));
  const publishedRate = stats && stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0;
  const live = !!status?.research_live;

  // Rank tracking (Measure Phase 2) — derived from posts, refreshed on demand.
  const tracked = posts.filter((p) => p.status === "published" && p.keyword);
  const onPage1 = tracked.filter((p) => p.rank != null);
  const top3 = tracked.filter((p) => p.rank != null && p.rank <= 3);
  const best = onPage1.reduce<number | null>((m, p) => (m == null || (p.rank as number) < m ? (p.rank as number) : m), null);
  const lastChecked = tracked
    .map((p) => p.rank_checked_at)
    .filter(Boolean)
    .sort()
    .pop() as string | undefined;

  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const check = async () => {
    setBusy(true);
    const r = await refreshRankings();
    setBusy(false);
    if (r && r.live) setNote(`Checked ${r.checked} article${r.checked === 1 ? "" : "s"}${r.unchecked ? ` · ${r.unchecked} still unchecked — run again` : ""}.`);
    else if (r) setNote(null);
  };

  return (
    <Page title="Measure">
      {/* Pipeline KPIs (live): a row of tiles, not a card around them. */}
      <section class="space-y-2">
        <CardTitle>Content pipeline</CardTitle>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatTile value={stats?.total ?? 0} label="Articles" meta={`${stats?.plans ?? 0} plans`} />
          <StatTile value={stats?.drafts ?? 0} label="Drafts" meta="" />
          <StatTile value={stats?.scheduled ?? 0} label="Scheduled" meta="" />
          <StatTile value={stats?.published ?? 0} label="Published" meta={`${publishedRate}% of total`} />
          <StatTile value={stats?.failed ?? 0} label="Failed" meta="" />
          <StatTile value={stats?.plans ?? 0} label="Content plans" meta="" />
        </div>
      </section>

      {/* Keyword rankings (live SerpAPI) */}
      <div class="card overflow-hidden">
        <div class="card-zone">
          <CardTitle actions={
            <>
              {lastChecked && <span class="text-xs text-muted">Checked {formatDateTime(lastChecked)}</span>}
              <button class="btn btn-secondary" onClick={check} disabled={busy || !live || tracked.length === 0}>
                {busy ? <Loader2 size={16} class="animate-spin" /> : <RefreshCw size={16} />} Check rankings
              </button>
            </>
          }>Keyword rankings</CardTitle>

          {!live ? (
            <p class="mt-2 text-sm text-muted">
              Connect SerpAPI in Clawnify → Integrations to track where your published articles rank on Google. Positions are read from live search results, which can't be estimated.
            </p>
          ) : tracked.length === 0 ? (
            <p class="mt-2 text-sm text-muted">Publish articles to start tracking their live Google positions here.</p>
          ) : (
            <>
              <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatTile value={tracked.length} label="Tracked keywords" meta="" />
                <StatTile value={onPage1.length} label="On page 1" meta={`of ${tracked.length}`} />
                <StatTile value={top3.length} label="In top 3" meta="" />
                <StatTile value={best != null ? `#${best}` : "—"} label="Best position" meta="" />
              </div>
              {note && <p class="mt-3 text-xs text-muted">{note}</p>}
            </>
          )}
        </div>
        {live && tracked.length > 0 && (
          <div class="overflow-x-auto border-t border-border">
            <table class="tbl min-w-[50rem]">
              <thead><tr><th>Article</th><th>Keyword</th><th class="num">Position</th><th class="num">Checked</th></tr></thead>
              <tbody>
                {tracked.map((p) => (
                  <tr key={p.id}>
                    <td class="font-medium">{p.published_url ? <a class="text-link underline" href={p.published_url} target="_blank" rel="noreferrer">{p.title || "Untitled"}</a> : p.title || "Untitled"}</td>
                    <td>{p.keyword ? <span class="chip">{p.keyword}</span> : <span class="text-muted">—</span>}</td>
                    <td class="num"><RankCell post={p} /></td>
                    <td class="num text-muted">{p.rank_checked_at ? formatDate(p.rank_checked_at) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Publishing activity (live) */}
      <div class="card">
        <div class="card-zone">
          <CardTitle count="Last 30 days">Publishing activity</CardTitle>
          {daily.length === 0 ? (
            <p class="mt-2 text-sm text-muted">No scheduled activity yet. Schedule articles in Publish to see the cadence here.</p>
          ) : (
            <div class="mt-4 flex h-32 items-end gap-1.5">
              {daily.map((d) => (
                <div key={d.day} class="group flex h-full max-w-10 flex-1 flex-col items-center justify-end gap-1" title={`${formatDate(d.day)}: ${d.count}`}>
                  <span class="tnum text-xs text-muted opacity-0 group-hover:opacity-100">{d.count}</span>
                  <div class="w-full rounded-t-sm bg-info-solid" style={{ height: `${Math.round((d.count / max) * 100)}%` }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent published (live) */}
      {posts.some((p) => p.status === "published") && (
        <section class="space-y-2 pt-2">
          <CardTitle>Recently published</CardTitle>
          <div class="card overflow-x-auto">
            <table class="tbl min-w-[50rem]">
              <thead><tr><th>Title</th><th>Keyword</th><th class="num">Published</th></tr></thead>
              <tbody>
                {posts.filter((p) => p.status === "published").slice(0, 8).map((p) => (
                  <tr key={p.id}>
                    <td class="font-medium">{p.published_url ? <a class="text-link underline" href={p.published_url} target="_blank" rel="noreferrer">{p.title}</a> : p.title}</td>
                    <td>{p.keyword ? <span class="chip">{p.keyword}</span> : <span class="text-muted">—</span>}</td>
                    <td class="num text-muted">{formatDate(p.published_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </Page>
  );
}
