import { Brain, AlertTriangle, Loader2, Bot } from 'lucide-react';
import { useAnalysisStore } from '../../stores/useAnalysisStore';
import { useBotStore } from '../../stores/useBotStore';

export const AnalysisPanel = () => {
  const { selectedMarket, isAnalyzing, result, error, analyzeMarket } = useAnalysisStore();
  const { isBotRunning } = useBotStore();

  if (!selectedMarket) {
    return (
      <div className="border border-matrix-border-primary bg-matrix-bg-tertiary rounded-lg p-6 flex flex-col items-center justify-center h-full text-matrix-text-muted space-y-4 shadow-lg">
        <div className="relative"><Brain size={64} className="text-matrix-text-primary opacity-50" /></div>
        <div className="text-center">
            <h3 className="text-lg font-bold tracking-widest text-white">NEURAL ENGINE IDLE</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-matrix-border-primary bg-matrix-bg-tertiary rounded-lg flex flex-col h-full shadow-lg overflow-hidden">
      
      <div className="p-4 border-b border-matrix-border-secondary bg-matrix-bg-secondary/50 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <Brain className="text-matrix-text-primary" size={20} />
            <h3 className="font-bold tracking-wider text-matrix-text-primary uppercase">Analysis Protocol</h3>
        </div>
        {isBotRunning && (
            <div className="flex items-center gap-2 px-3 py-1 rounded bg-matrix-text-primary/10 border border-matrix-text-primary/50">
                <Bot size={14} className="animate-bounce text-matrix-text-primary"/>
                <span className="text-[10px] font-bold text-matrix-text-primary uppercase animate-pulse">Auto-Pilot Active</span>
            </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {/* ЗАГОЛОВОК */}
        <div className="space-y-2">
            <div className="text-[10px] text-matrix-text-muted uppercase tracking-widest">Target Question</div>
            <h2 className="text-lg font-bold text-white leading-tight font-mono border-l-2 border-matrix-text-primary pl-4 uppercase">
                {selectedMarket.question}
            </h2>
        </div>

        {/* --- НОВЫЙ БЛОК ПРАВИЛ (КАК РАНЬШЕ) --- */}
        <div className="p-3 bg-black/40 border border-matrix-border-secondary/40 rounded space-y-2">
            <div className="flex items-center gap-2 text-[10px] text-matrix-text-secondary font-bold uppercase tracking-tighter">
                <AlertTriangle size={12} /> Market Resolution Rules
            </div>
            <div className="text-[11px] font-mono text-matrix-text-muted leading-relaxed max-h-24 overflow-y-auto custom-scrollbar">
                {selectedMarket.description}
            </div>
        </div>

        {isAnalyzing && (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
                <Loader2 size={40} className="text-matrix-text-primary animate-spin" />
                <div className="text-xs font-mono text-matrix-text-primary animate-pulse">DECRYPTING MARKET DATA...</div>
            </div>
        )}

        {error && (
            <div className="bg-matrix-status-error/10 border border-matrix-status-error/50 p-4 rounded text-matrix-status-error text-xs">
                <div className="font-bold uppercase mb-1">Critical Error</div>
                {error}
            </div>
        )}

        {result && !isAnalyzing && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4">
                <div className={`p-4 rounded border-2 flex items-center justify-between ${result.decision === 'BET_YES' ? 'border-matrix-status-success bg-matrix-status-success/5' : result.decision === 'BET_NO' ? 'border-matrix-status-error bg-matrix-status-error/5' : 'border-matrix-text-muted bg-black/20'}`}>
                    <div>
                        <div className="text-[10px] uppercase opacity-70 font-bold mb-1 tracking-widest">Recommendation</div>
                        <div className={`text-xl font-black ${result.decision === 'BET_YES' ? 'text-matrix-status-success' : result.decision === 'BET_NO' ? 'text-matrix-status-error' : 'text-matrix-text-muted'}`}>
                            {result.decision.replace('_', ' ')}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-[10px] uppercase opacity-70 font-bold mb-1 tracking-widest">Confidence</div>
                        <div className="text-2xl font-bold text-white">{result.confidence}%</div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="text-[10px] text-matrix-text-muted uppercase tracking-widest flex items-center gap-2">AI Reasoning</div>
                    <div className="text-[12px] font-mono text-gray-300 leading-relaxed bg-black/40 p-3 border border-matrix-border-secondary/30 rounded">
                        {result.analysis}
                    </div>
                </div>
            </div>
        )}
      </div>

      {!isBotRunning && (
          <div className="p-4 border-t border-matrix-border-secondary bg-matrix-bg-secondary/30">
            <button 
                onClick={analyzeMarket}
                disabled={isAnalyzing}
                className="w-full flex items-center justify-center gap-2 bg-matrix-text-primary text-black font-bold py-3 rounded hover:bg-white transition-all disabled:opacity-50"
            >
                {isAnalyzing ? 'PROCESSING...' : 'INITIATE ANALYSIS'}
            </button>
          </div>
      )}
    </div>
  );
};