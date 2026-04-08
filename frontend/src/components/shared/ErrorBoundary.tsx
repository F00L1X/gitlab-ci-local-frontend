import { Component, type ReactNode, type ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (error) {
      if (this.props.fallback) {
        return this.props.fallback(error, this.reset);
      }
      return (
        <div className="flex flex-col items-center justify-center h-full gap-3 p-6 text-center">
          <div className="text-[var(--gl-color-red)] text-sm font-medium">
            Something went wrong
          </div>
          <div className="text-xs text-[var(--gl-text-secondary)] max-w-sm font-mono">
            {error.message}
          </div>
          <button
            type="button"
            onClick={this.reset}
            className="px-3 py-1.5 text-xs rounded border border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] hover:border-[var(--gl-text-secondary)] transition-colors duration-150"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
