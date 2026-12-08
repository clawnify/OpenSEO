import type { ComponentChildren } from "preact";
import { ArrowLeft } from "lucide-preact";
import { ConnectionsPill } from "./connections-pill";
import type { PostStatus } from "../types";

const STATUS_BADGE: Record<PostStatus, string> = {
  draft: "badge-neutral",
  scheduled: "badge-info",
  published: "badge-success",
  failed: "badge-danger",
};

const STATUS_LABEL: Record<PostStatus, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  published: "Published",
  failed: "Failed",
};

export function StatusBadge({ status }: { status: PostStatus }) {
  return <span class={`badge ${STATUS_BADGE[status]}`}>{STATUS_LABEL[status]}</span>;
}

/**
 * The page toolbar: 40px, the same height as the sidebar's brand row so their
 * rules run across as one line. The title in 14px / 600 with its count or
 * status beside it, the connections pill and the page's actions at the right.
 * `back` adds the way back for a page opened from a list.
 */
export function Toolbar({ title, count, back, children }: {
  title: string;
  count?: ComponentChildren;
  back?: { label: string; onClick: () => void };
  children?: ComponentChildren;
}) {
  return (
    <header class="sticky top-0 z-10 flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-border bg-background px-4 py-1 md:h-10 md:flex-nowrap md:py-0">
      <div class="flex min-w-0 items-center gap-2">
        {back && (
          <button class="icon-btn -ml-1.5" onClick={back.onClick} aria-label={back.label}>
            <ArrowLeft size={16} />
          </button>
        )}
        <h1 class="truncate text-sm font-semibold">{title}</h1>
        {count !== undefined && <span class="tnum shrink-0 text-[0.8125rem] text-muted">{count}</span>}
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <ConnectionsPill />
        {children}
      </div>
    </header>
  );
}

/**
 * Standard stage layout: the 40px toolbar over a left-aligned content column
 * capped at the container width, on the same 16px edge as the toolbar title.
 */
export function Page({ title, actions, children }: {
  title: string; actions?: ComponentChildren; children: ComponentChildren;
}) {
  return (
    <>
      <Toolbar title={title}>{actions}</Toolbar>
      <div class="max-w-[80rem] space-y-4 px-4 py-5">{children}</div>
    </>
  );
}

/** A card's title row: sentence case, 17px / 600, its count beside it. */
export function CardTitle({ children, count, actions }: {
  children: ComponentChildren; count?: number | string; actions?: ComponentChildren;
}) {
  return (
    <div class="flex min-h-7 items-center justify-between gap-3">
      <h2 class="card-title flex items-baseline gap-2">
        {children}
        {count !== undefined && <span class="tnum text-[0.8125rem] font-normal text-muted">{count}</span>}
      </h2>
      {actions && <div class="flex items-center gap-1.5">{actions}</div>}
    </div>
  );
}

/** A heading inside a card (heading-3, 15px / 600) with its count beside it. */
export function SubHeading({ children, count, extra }: { children: ComponentChildren; count?: number; extra?: ComponentChildren }) {
  return (
    <h3 class="flex flex-wrap items-center gap-2 text-[0.9375rem] font-semibold">
      {children}
      {count !== undefined && <span class="tnum text-[0.8125rem] font-normal text-muted">{count}</span>}
      {extra}
    </h3>
  );
}

/** An empty state offers a way forward: one line, then the action. Never inside a card. */
export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ComponentChildren }) {
  return (
    <div class="flex flex-col items-center justify-center gap-1 px-6 py-12 text-center">
      <p class="text-[0.9375rem] font-semibold">{title}</p>
      {hint && <p class="max-w-sm text-sm text-muted">{hint}</p>}
      {action && <div class="mt-3">{action}</div>}
    </div>
  );
}

/** Loading is the shape of the answer: a toolbar, a card and rows, never a spinner. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div class="flex h-10 items-center border-b border-border px-4">
        <div class="skeleton h-3 w-28" />
      </div>
      <div class="max-w-[80rem] space-y-4 px-4 py-5">
        <div class="card space-y-3 p-5">
          <div class="skeleton h-3.5 w-40" />
          <div class="skeleton h-3 w-2/3" />
        </div>
        <div class="card space-y-4 p-5">
          {[64, 80, 52, 72, 60].map((w, i) => (
            <div key={i} class="flex items-center gap-4">
              <div class="skeleton h-3 w-40 shrink-0" />
              <div class="skeleton h-3" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** datetime-local <input> value (YYYY-MM-DDTHH:mm) from an ISO/SQL string. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** datetime-local value → ISO-8601 (UTC) for the API. */
export function fromLocalInput(v: string): string | null {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

/** Stat tile: the value first (20px, tabular), the label under it, an optional meta line. */
export function StatTile({ value, label, meta }: { value: number | string; label: string; meta?: string }) {
  return (
    <div class="tile">
      <div class="tnum text-xl font-semibold leading-7">{value}</div>
      <div class="text-[0.8125rem] text-muted">{label}</div>
      {meta !== undefined && <div class="tnum h-4 text-xs leading-4 text-muted">{meta}</div>}
    </div>
  );
}

/** Designed empty state for a stage/section not yet wired (honest about Phase 2). */
export function Phase2Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div class="flex flex-col items-center justify-center gap-1 px-6 py-12 text-center">
      <span class="badge badge-neutral mb-2">Phase 2</span>
      <p class="text-[0.9375rem] font-semibold">{title}</p>
      <p class="max-w-md text-sm text-muted">{hint}</p>
    </div>
  );
}
