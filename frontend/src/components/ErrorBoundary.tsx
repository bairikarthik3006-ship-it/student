import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorInfo: any | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: any): State {
    let errorInfo = null;
    try {
      errorInfo = JSON.parse(error.message);
    } catch (e) {
      errorInfo = { error: error.message };
    }
    return { hasError: true, errorInfo };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A192F] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0D1E3A] p-8 rounded-3xl border border-red-500/30 shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="text-red-500" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">Something went wrong</h2>
            <p className="text-gray-400 mb-6">
              {this.state.errorInfo?.error?.includes('permission-denied') 
                ? "You don't have permission to perform this action. Please make sure you're logged in with the correct account."
                : "An unexpected error occurred while processing your request."}
            </p>
            
            {this.state.errorInfo?.path && (
              <div className="bg-black/20 p-3 rounded-lg text-xs font-mono text-gray-500 mb-6 break-all">
                Path: {this.state.errorInfo.path}
              </div>
            )}

            <button
              onClick={() => window.location.reload()}
              className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl transition-all font-medium"
            >
              <RefreshCcw size={18} />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.children;
  }
}
