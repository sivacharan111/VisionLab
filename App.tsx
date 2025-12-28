
import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { MediaUploader } from './components/MediaUploader';
import { AnalysisView } from './components/AnalysisView';
import { MediaType, MediaFile, AnalysisState } from './types';
import { analyzeMedia } from './services/gemini';

const App: React.FC = () => {
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [analysis, setAnalysis] = useState<AnalysisState>({
    isAnalyzing: false,
    result: null,
    error: null,
    progressMessage: '',
  });

  const handleMediaSelect = (media: MediaFile) => {
    setSelectedMedia(media);
    setAnalysis({ ...analysis, result: null, error: null });
    
    // Set default prompt based on type
    if (media.type === MediaType.IMAGE) {
      setPrompt('Describe this image in detail, identifying objects, colors, and mood.');
    } else {
      setPrompt('Provide a summary of this video, listing key events and important visual details.');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedMedia) return;

    setAnalysis({
      isAnalyzing: true,
      result: null,
      error: null,
      progressMessage: 'Initializing AI model...',
    });

    try {
      const result = await analyzeMedia(
        selectedMedia.base64,
        selectedMedia.type,
        prompt || 'Analyze this content.',
        (msg) => setAnalysis(prev => ({ ...prev, progressMessage: msg }))
      );
      setAnalysis({
        isAnalyzing: false,
        result: result,
        error: null,
        progressMessage: '',
      });
    } catch (err: any) {
      setAnalysis({
        isAnalyzing: false,
        result: null,
        error: err.message || 'Failed to analyze media.',
        progressMessage: '',
      });
    }
  };

  const reset = () => {
    setSelectedMedia(null);
    setPrompt('');
    setAnalysis({
      isAnalyzing: false,
      result: null,
      error: null,
      progressMessage: '',
    });
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Media & Controls */}
        <div className="space-y-6">
          {!selectedMedia ? (
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8">
              <h2 className="text-xl font-bold mb-4 text-slate-100">Upload Media</h2>
              <p className="text-slate-400 mb-6">Select a photo or video to begin deep analysis with Gemini 3 Pro.</p>
              <MediaUploader onMediaSelect={handleMediaSelect} />
            </div>
          ) : (
            <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
              <div className="aspect-video relative bg-black flex items-center justify-center">
                {selectedMedia.type === MediaType.IMAGE ? (
                  <img 
                    src={selectedMedia.previewUrl} 
                    alt="Preview" 
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <video 
                    src={selectedMedia.previewUrl} 
                    controls 
                    className="max-h-full max-w-full"
                  />
                )}
                <button 
                  onClick={reset}
                  className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 rounded-full transition-colors text-white"
                  title="Remove media"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-200">Analysis Parameters</h3>
                  <span className="text-xs uppercase tracking-wider font-bold text-slate-500">
                    {selectedMedia.type} Mode
                  </span>
                </div>
                
                <textarea
                  className="w-full h-32 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-none"
                  placeholder="Ask a specific question about the media..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={analysis.isAnalyzing}
                />

                <button
                  onClick={handleAnalyze}
                  disabled={analysis.isAnalyzing}
                  className={`mt-6 w-full py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center space-x-2
                    ${analysis.isAnalyzing 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'}
                  `}
                >
                  {analysis.isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <span>Run Analysis</span>
                    </>
                  )}
                </button>

                {analysis.error && (
                  <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">
                    {analysis.error}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Results */}
        <div className="space-y-6">
          {!selectedMedia && !analysis.isAnalyzing && !analysis.result ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-800 rounded-2xl opacity-50">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 21h6l-.75-4M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-slate-400">Waiting for Media</h3>
              <p className="text-slate-500 text-sm mt-2">Results will appear here once analysis starts.</p>
            </div>
          ) : (
            <AnalysisView 
              result={analysis.result} 
              isAnalyzing={analysis.isAnalyzing}
              progressMessage={analysis.progressMessage}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default App;
