import { useEffect } from "preact/hooks";
import { AppNav, reportLocation } from "@clawnify/app/client";
import { AppContext } from "./context";
import { useAppState } from "./hooks/use-app";
import { useRouter } from "./hooks/use-router";
import { ErrorBanner } from "./components/error-banner";
import { Research } from "./components/research";
import { Produce } from "./components/produce";
import { Publish } from "./components/publish";
import { Measure } from "./components/measure";
import { Optimize } from "./components/optimize";
import { Composer } from "./components/composer";
import { PageSkeleton } from "./components/ui";

export function App() {
  const appState = useAppState();
  const { view, editId, navigate } = useRouter();

  const renderStage = () => {
    switch (view) {
      case "research": return <Research navigate={navigate} />;
      case "publish": return <Publish navigate={navigate} />;
      case "measure": return <Measure navigate={navigate} />;
      case "optimize": return <Optimize navigate={navigate} />;
      case "compose": return <Composer editId={editId} navigate={navigate} />;
      default: return <Produce navigate={navigate} />;
    }
  };

  const activeStage = view === "compose" ? "produce" : view;

  // Report every route (including /compose/:id) so a dashboard reload reopens it.
  useEffect(() => {
    reportLocation(window.location.pathname + window.location.search);
  }, [view, editId]);

  return (
    <AppContext.Provider value={appState}>
      {/* One <AppNav>: inside Clawnify the dashboard draws this navigation,
          and anywhere else the SDK draws it as the app's sidebar (a rail at
          768px and up, a strip above the page below it). */}
      <div class="flex h-dvh flex-col overflow-hidden md:flex-row">
        <AppNav title="SEO" icon="search" active={activeStage} groups={HOST_NAV}
          onNavigate={(item) => navigate(item.href!)} />
        <main class="min-h-0 min-w-0 flex-1 overflow-y-auto bg-background">
          {appState.loading ? <PageSkeleton /> : renderStage()}
        </main>
      </div>
      <ErrorBanner />
    </AppContext.Provider>
  );
}

// Pipeline order; Produce is the app's home ("/"), opened from the app name.
const HOST_NAV = [{ items: [
  { id: "research", label: "Research", icon: "search", href: "/research" },
  { id: "produce", label: "Produce", icon: "sparkles", href: "/produce", home: true },
  { id: "publish", label: "Publish", icon: "send", href: "/publish" },
  { id: "measure", label: "Measure", icon: "bar-chart-3", href: "/measure" },
  { id: "optimize", label: "Optimize", icon: "zap", href: "/optimize" },
] }];
