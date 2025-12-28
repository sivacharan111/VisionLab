
import React from 'react';

interface AnalysisViewProps {
  result: string | null;
  isAnalyzing: boolean;
  progressMessage: string;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, isAnalyzing, progressMessage }) => {
  if (isAnalyzing) {
    return (
      <div className="p-8 flex flex-col items-center justify-center space-y-4 animate-pulse">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-indigo-400 font-medium">{progressMessage}</p>
        <p className="text-slate-500 text-sm">Gemini 3 Pro is thinking...</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="mt-8 bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-800 bg-slate-800/50 flex items-center justify-between">
        <h3 className="font-semibold text-slate-200">Analysis Result</h3>
        <button 
          onClick={() => navigator.clipboard.writeText(result)}
          className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          <span>Copy</span>
        </button>
      </div>
      <div className="p-6">
        <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-slate">
          {result.split('\n').map((line, i) => (
            <p key={i} className="mb-4 text-slate-300 whitespace-pre-wrap">{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
};
