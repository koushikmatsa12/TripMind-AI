import React from 'react';
import { Compass, RotateCcw, Home } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('TripMind UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white dark:bg-[#0F0F10] flex items-center justify-center p-6">
          <div className="max-w-md w-full p-8 rounded-2xl border border-[#EBEBEB] dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_6px_24px_rgba(0,0,0,0.06)] text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF8F6] dark:bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#222222] dark:text-white">
                Something went wrong
              </h1>
              <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1.5 leading-relaxed">
                {this.state.message}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reload page</span>
              </button>
              <a
                href="/"
                className="px-5 py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-white text-xs font-semibold hover:border-[#222222] flex items-center gap-1.5 transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Go home</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
