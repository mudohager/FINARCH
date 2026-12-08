/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected error occurred',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyHint = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error) {
          friendlyHint = `${parsed.operationType || 'operation'} (${parsed.path || 'database'}): ${parsed.error}`;
        }
      } catch {
        // non-JSON error string
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#080D0B] text-[#E6ECE8] p-6">
          <div className="max-w-lg w-full rounded-2xl border border-[#D4AF37]/30 bg-[#111916] p-8 text-center shadow-2xl space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertTriangle size={28} />
            </div>
            <h2 className="text-xl font-bold text-[#F1ECE0]">
              حدث خطأ أثناء معالجة البيانات / Application Error
            </h2>
            <p className="text-xs text-[#A3B1A9] leading-relaxed break-words" dir="ltr">
              {friendlyHint}
            </p>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B18A35] to-[#D4AF37] text-slate-950 font-bold text-sm hover:opacity-95 transition-opacity"
            >
              <RotateCcw size={16} />
              <span>إعادة تحميل النظام / Reload</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
