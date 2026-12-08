import { X } from "lucide-preact";
import { useApp } from "../context";

export function ErrorBanner() {
  const { error, clearError } = useApp();
  if (!error) return null;
  return (
    <div role="alert" class="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-md bg-surface py-2 pl-4 pr-2 shadow-float">
      <p class="flex-1 text-sm text-danger">{error}</p>
      <button class="icon-btn" onClick={clearError} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}
