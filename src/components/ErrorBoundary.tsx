import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Catches render errors in a section so one failure does not crash the page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <section className="section" aria-label="Something went wrong">
          <div className="alert-error" role="alert">
            <h2>Something did not load</h2>
            <p>{this.state.error.message}</p>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              Reload the page
            </button>{' '}
            <a className="btn btn-outline" href="/">
              Back to homepage
            </a>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
