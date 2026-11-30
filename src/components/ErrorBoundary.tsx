import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        readable = `Unable to complete ${parsed.operationType || 'action'} on ${parsed.path || 'record'}: ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#1F2120] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-[#F2ECE1] border border-[#E0D6C6] rounded-2xl p-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#5C605B]">JUST ONCE</p>
            <h1 className="font-editorial text-3xl font-semibold text-[#1F2120]">
              Something interrupted your session
            </h1>
            <p className="text-sm text-[#5C605B] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#343735] transition-colors whitespace-nowrap"
            >
              Reload marketplace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
