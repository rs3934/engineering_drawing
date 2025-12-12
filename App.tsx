import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { EmptyState } from './components/EmptyState';
import { analyzeDrawing } from './services/geminiService';
import { ReviewConfig, AppState } from './types';
import { 
  Upload, 
  X, 
  Search, 
  Maximize2, 
  Loader2, 
  ChevronDown, 
  Ruler, 
  ScanLine 
} from 'lucide-react';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [reviewResult, setReviewResult] = useState<string | null>(null);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [config, setConfig] = useState<ReviewConfig>({ focusArea: 'general' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setReviewResult(null);
      setAppState(AppState.IDLE);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setReviewResult(null);
      setAppState(AppState.IDLE);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setAppState(AppState.ANALYZING);
    try {
      const result = await analyzeDrawing(file, userPrompt, config);
      setReviewResult(result);
      setAppState(AppState.SUCCESS);
    } catch (error) {
      setAppState(AppState.ERROR);
      console.error(error);
    }
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setReviewResult(null);
    setUserPrompt('');
    setAppState(AppState.IDLE);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 font-sans selection:bg-blueprint-500/30">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Input Area */}
        <section className="flex flex-col gap-4 h-[calc(100vh-8rem)]">
          {/* Image Preview / Drop Zone */}
          <div 
            className={`flex-1 relative rounded-xl border-2 transition-all duration-300 overflow-hidden group
              ${!file 
                ? 'border-dashed border-slate-700 bg-slate-900/50 hover:border-blueprint-500 hover:bg-slate-900' 
                : 'border-solid border-slate-700 bg-black'
              }`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {!file ? (
              <div 
                className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-20 h-20 rounded-full bg-slate-800/80 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 ring-1 ring-slate-600 group-hover:ring-blueprint-500">
                  <Upload className="w-10 h-10 text-slate-400 group-hover:text-blueprint-400 transition-colors" />
                </div>
                <h2 className="text-xl font-semibold text-slate-200 mb-2">Upload Drawing</h2>
                <p className="text-slate-400 text-sm max-w-xs text-center">
                  Drag & drop your PDF, PNG, or JPG here, or click to browse files.
                </p>
              </div>
            ) : (
              <div className="relative h-full w-full flex items-center justify-center bg-slate-950">
                <img 
                  src={previewUrl!} 
                  alt="Engineering Drawing Preview" 
                  className="max-h-full max-w-full object-contain"
                />
                
                {/* Image Controls Overlay */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button 
                    onClick={reset}
                    className="p-2 bg-slate-900/80 backdrop-blur text-white rounded-lg hover:bg-red-500/80 transition-colors border border-slate-700"
                    title="Remove Image"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <button className="p-2 bg-slate-900/80 backdrop-blur text-white rounded-lg hover:bg-blueprint-600/80 transition-colors border border-slate-700">
                    <Maximize2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*,.pdf" // Note: PDF handling client side image conversion is complex, kept simple for now
              onChange={handleFileChange}
            />
          </div>

          {/* Controls Area */}
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 shadow-xl">
            <div className="flex flex-col gap-4">
              
              {/* Focus Selector */}
              <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                {(['general', 'dimensions', 'tolerances', 'standards'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setConfig({ ...config, focusArea: type })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all border ${
                      config.focusArea === type
                        ? 'bg-blueprint-600 border-blueprint-500 text-white shadow-lg shadow-blueprint-900/50'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>

              {/* Prompt Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Add specific instructions (e.g., 'Check the hole tolerances')..."
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blueprint-500/50 focus:border-blueprint-500 transition-all"
                  disabled={!file || appState === AppState.ANALYZING}
                />
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
              </div>

              {/* Action Button */}
              <button
                onClick={handleAnalyze}
                disabled={!file || appState === AppState.ANALYZING}
                className={`w-full py-3.5 rounded-lg font-bold text-base flex items-center justify-center gap-2 transition-all relative overflow-hidden
                  ${!file 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
                    : appState === AppState.ANALYZING
                      ? 'bg-blueprint-700 text-white cursor-wait'
                      : 'bg-gradient-to-r from-blueprint-600 to-blueprint-500 hover:from-blueprint-500 hover:to-blueprint-400 text-white shadow-lg shadow-blueprint-900/50 border border-blueprint-400/20'
                  }`}
              >
                {appState === AppState.ANALYZING ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing Structure...</span>
                  </>
                ) : (
                  <>
                    <ScanLine className="w-5 h-5" />
                    <span>Run Engineering Review</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Output Area */}
        <section className="h-[calc(100vh-8rem)] relative">
          {appState === AppState.IDLE && !reviewResult && (
             <EmptyState />
          )}

          {appState === AppState.ANALYZING && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-900/30 rounded-xl border border-slate-800 animate-pulse">
               <div className="relative">
                 <div className="w-20 h-20 border-4 border-slate-700 border-t-blueprint-500 rounded-full animate-spin"></div>
                 <div className="absolute inset-0 flex items-center justify-center">
                   <Ruler className="w-8 h-8 text-slate-500" />
                 </div>
               </div>
               <p className="mt-6 text-slate-400 font-mono text-sm">Processing Geometry & Tolerances...</p>
            </div>
          )}

          {appState === AppState.ERROR && (
            <div className="h-full flex flex-col items-center justify-center text-red-400 bg-red-950/20 border border-red-900/50 rounded-xl p-8">
              <div className="bg-red-900/30 p-4 rounded-full mb-4">
                <X className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">Analysis Failed</h3>
              <p className="text-center text-red-300/80 mb-6">
                We encountered an error processing your drawing. Please try uploading a clearer image or a different format.
              </p>
              <button 
                onClick={() => setAppState(AppState.IDLE)}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {(appState === AppState.SUCCESS || reviewResult) && (
             <AnalysisDisplay content={reviewResult || ''} />
          )}
        </section>

      </main>
    </div>
  );
};

export default App;