import { useState, useEffect } from 'react';
import { Header } from './Header';
import { Sidebar, type SidebarView } from './Sidebar';
import { StatusBar } from './StatusBar';
import { usePipelineStore } from '../../stores/pipeline-store';
import { useNavStore } from '../../stores/nav-store';

interface AppShellProps {
  children: (activeView: SidebarView) => React.ReactNode;
  connected: boolean;
}

export function AppShell({ children, connected }: AppShellProps) {
  const [activeView, setActiveView] = useState<SidebarView>('pipeline');
  const requestedView = useNavStore((s) => s.requestedView);
  const clearRequest = useNavStore((s) => s.clearRequest);

  useEffect(() => {
    if (requestedView) {
      setActiveView(requestedView);
      clearRequest();
    }
  }, [requestedView, clearRequest]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const status = usePipelineStore((s) => s.status);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--gl-bg-default)]">
      <Header connected={connected} />

      <div className="flex flex-1 overflow-hidden">
        <div className="relative flex">
          <Sidebar
            activeView={activeView}
            onViewChange={setActiveView}
            collapsed={sidebarCollapsed}
          />
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="absolute -right-3 top-4 z-10 h-6 w-6 flex items-center justify-center rounded-full border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] shadow-sm transition-colors duration-150"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={sidebarCollapsed ? '' : 'rotate-180'}
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        </div>

        <main className="flex-1 overflow-hidden flex flex-col">
          {children(activeView)}
        </main>
      </div>

      <StatusBar
        connectionStatus={connected ? 'connected' : 'disconnected'}
        lastPipelineStatus={status !== 'idle' ? status : undefined}
      />
    </div>
  );
}
