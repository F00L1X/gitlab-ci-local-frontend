import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { PipelineView } from './components/pipeline/PipelineView';
import { SettingsView } from './components/settings/SettingsView';
import { BuilderView } from './components/builder/BuilderView';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { ToastContainer, useToast } from './components/shared/Toast';
import type { WsConnectionStatus } from './hooks/use-websocket';

function App() {
  const [connected, setConnected] = useState(false);
  const { toasts, toast, dismiss } = useToast();

  const handleConnectionStatus = (status: WsConnectionStatus) => {
    setConnected(status === 'connected');
  };

  return (
    <ErrorBoundary>
      <AppShell connected={connected}>
        {(activeView) =>
          activeView === 'settings' ? (
            <SettingsView />
          ) : activeView === 'builder' ? (
            <BuilderView />
          ) : (
            <PipelineView
              onConnectionStatusChange={handleConnectionStatus}
              onToast={toast}
            />
          )
        }
      </AppShell>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ErrorBoundary>
  );
}

export default App;
