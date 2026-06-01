"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Discipline OS error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-lg font-semibold text-white">Something went wrong</p>
          <p className="max-w-sm text-sm text-zinc-500">
            Try refreshing the page. If you installed the app before, clear site data once in browser settings.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-emerald-400/15 px-5 py-2.5 text-sm font-semibold text-emerald-400"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
