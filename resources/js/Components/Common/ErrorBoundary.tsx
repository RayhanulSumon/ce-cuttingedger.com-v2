import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught React Error caught by ErrorBoundary:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-[60vh] w-full flex-col items-center justify-center p-6 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
                        <AlertCircle size={28} />
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-ink">Something went wrong</h2>
                    <p className="mt-2 max-w-md text-xs text-subtle leading-relaxed">
                        An unexpected display error occurred while rendering this section.
                    </p>
                    {this.state.error?.message && (
                        <pre className="mt-3 max-w-lg overflow-x-auto rounded-xl border border-ink/10 bg-surface-2 p-3 text-left font-mono text-2xs text-danger">
                            {this.state.error.message}
                        </pre>
                    )}
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground shadow transition-transform hover:scale-105"
                    >
                        <RefreshCw size={14} />
                        <span>Reload Page</span>
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
