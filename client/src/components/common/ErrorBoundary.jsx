// components/common/ErrorBoundary.jsx: if any page crashes while rendering,
// show a friendly message instead of a blank white screen.
// (Error boundaries must be class components: React has no hook for this yet.)
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  // Called by React when a child component throws while rendering
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Page crashed:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page max-w-xl text-center">
          <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-ink/60">Please reload the page. If it keeps happening, go back home.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
            <a href="/" className="btn btn-outline">Go home</a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
