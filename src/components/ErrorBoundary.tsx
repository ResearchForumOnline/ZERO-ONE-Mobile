import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ZERO ONE error boundary", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="fatal">
          <div className="fatal-card">
            <img className="brand-logo lg" src="./logo.png" alt="" width={64} height={64} />
            <h1>Something went wrong</h1>
            <p className="muted">
              The shell hit an unexpected error. Your notes and favorites are still on this device. Reload to continue.
            </p>
            <p className="error-text">{this.state.error.message}</p>
            <button type="button" className="btn primary block" onClick={() => window.location.reload()}>
              Reload ZERO ONE
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
