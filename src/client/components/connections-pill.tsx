import { Sparkles, Globe } from "lucide-preact";
import { embedded } from "@clawnify/app/client";
import { useApp } from "../context";

// Readiness as one pill: an icon per connection, lit when ready and dimmed
// when not, then a green dot once all are ready (no warning colour when one
// is missing: its dimmed icon says so). Read-only: connecting happens in the
// Clawnify dashboard. Inside the dashboard it draws nothing, because the
// dashboard's own top bar shows the app's integrations in the same kind of pill.
export function ConnectionsPill() {
  const { status } = useApp();
  if (embedded || !status) return null;
  const items = [
    { key: "ai", label: "AI generation", on: status.ai, Icon: Sparkles },
    { key: "wordpress", label: "WordPress", on: status.wordpress_connected, Icon: Globe },
  ];
  const missing = items.filter((i) => !i.on);
  const summary =
    missing.length === 0
      ? "AI generation ready, WordPress connected"
      : `Not ready: ${missing.map((m) => m.label).join(", ")}. Connect your site in Clawnify, Integrations`;
  // The summary shows on hover and keyboard focus (no native title: it is slow
  // and never appears on focus); screen readers read it as the pill's label.
  return (
    <span
      role="img"
      tabIndex={0}
      aria-label={summary}
      class="group relative inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 shadow-[var(--edge-rest)] outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--color-ring),0_0_0_3px_var(--color-ring-halo)]"
    >
      {items.map(({ key, on, Icon }) => (
        <Icon key={key} size={14} class={on ? "text-foreground" : "text-muted opacity-50"} />
      ))}
      {missing.length === 0 && <span aria-hidden class="size-1.5 rounded-full bg-success-solid" />}
      <span
        aria-hidden
        class="pointer-events-none absolute right-0 top-full z-20 mt-1.5 w-max max-w-64 rounded-sm bg-surface px-2 py-1 text-xs text-foreground opacity-0 shadow-float transition-opacity group-hover:opacity-100 group-focus:opacity-100"
      >
        {summary}
      </span>
    </span>
  );
}
