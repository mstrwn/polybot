import { useState, useEffect } from 'react';
import { X, TrendingUp, Clock, RefreshCw, History, List, Trash2, AlertTriangle, FileText, Bot } from 'lucide-react'; // <-- Bot icon
import { usePaperStore } from '../../stores/usePaperStore';
import { useBotStore } from '../../stores/useBotStore';

interface PortfolioModalProps {
  onClose: () => void;
}

export const PortfolioModal = ({ onClose }: PortfolioModalProps) => {
  const { positions, history, balance, resetPaper } = usePaperStore();
  const { clearMemory } = useBotStore();
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  // --- НОВОЕ СОСТОЯНИЕ ДЛЯ ПРОСМОТРА АНАЛИЗА ---
  const [selectedAnalysis, setSelectedAnalysis] = useState<{title: string, text: string} | null>(null);

  const handleFullReset = () => {
      if (window.confirm("⚠️ WARNING: SYSTEM RESET\n\nThis will wipe your balance, positions, history, and bot memory.\nAre you sure you want to restart the simulation?")) {
          resetPaper();
          clearMemory();
          onClose();
          window.location.reload();
      }
  };

  const formatCentPrice = (price: number) => (price * 100).toFixed(1) + '¢';

  // --- ЗАГРУЗКА ЦЕН ---
  const [liveData, setLiveData] = useState<Record<string, { yes: number, no: number }>>({});
  const [isLoading, setIsLoading] = useState(false);

  const fetchPortfolioPrices = async () => {
      if (positions.length === 0) return;
      setIsLoading(true);
      const uniqueIds = Array.from(new Set(positions.map(p => p.id)));
      const newPrices: Record<string, { yes: number, no: number }> = {};
      await Promise.all(uniqueIds.map(async (id) => {
          try {
              const response = await fetch(`/gamma/markets/${id}`);
              if (response.ok) {
                  const data = await response.json();
                  let prices = Array.isArray(data.outcomePrices) ? data.outcomePrices : JSON.parse(data.outcomePrices);
                  if (prices.length >= 2) newPrices[id] = { yes: Number(prices[0]), no: Number(prices[1]) };
              }
          } catch (e) { console.error(e); }
      }));
      setLiveData(newPrices);
      setIsLoading(false);
  };

  useEffect(() => {
      if (activeTab === 'active') {
          fetchPortfolioPrices();
          const interval = setInterval(fetchPortfolioPrices, 5000);
          return () => clearInterval(interval);
      }
  }, [activeTab]);

  const getActiveStats = (position: any) => {
      const marketPrices = liveData[position.id];
      if (!marketPrices) return { currentPrice: position.entryPrice, pnlPercent: "0.0", pnlValue: 0, isLive: false };
      const currentPrice = position.type === 'YES' ? marketPrices.yes : marketPrices.no;
      const pnlRaw = ((currentPrice - position.entryPrice) / position.entryPrice) * 100;
      const pnlValue = (pnlRaw / 100) * position.invested;
      return { currentPrice, pnlPercent: pnlRaw.toFixed(1), pnlValue, isLive: true };
  };

  const totalInvested = positions.reduce((acc, p) => acc + p.invested, 0);
  const unrealizedPnL = positions.reduce((acc, pos) => acc + getActiveStats(pos).pnlValue, 0);
  const realizedPnL = history.reduce((acc, item) => acc + item.pnlValue, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      
      {/* --- МОДАЛКА С АНАЛИЗОМ --- */}
      {selectedAnalysis && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in zoom-in-95 duration-200">
              <div className="bg-matrix-bg-secondary border border-matrix-primary w-full max-w-2xl max-h-[80vh] flex flex-col rounded shadow-[0_0_50px_rgba(0,255,0,0.3)]">
                  <div className="p-4 border-b border-matrix-border-primary flex justify-between items-center bg-black/40">
                      <div className="flex items-center gap-2 text-matrix-text-primary">
                          <Bot size={20} />
                          <h3 className="font-bold tracking-widest">AI REASONING LOG</h3>
                      </div>
                      <button onClick={() => setSelectedAnalysis(null)} className="text-matrix-text-muted hover:text-white"><X size={20}/></button>
                  </div>
                  <div className="p-6 overflow-y-auto custom-scrollbar font-mono text-sm leading-relaxed text-gray-300 whitespace-pre-wrap">
                      <div className="mb-4 text-xs text-matrix-text-muted uppercase border-b border-matrix-border-secondary/50 pb-2">Target Market</div>
                      <div className="mb-6 font-bold text-white">{selectedAnalysis.title}</div>
                      
                      <div className="mb-2 text-xs text-matrix-text-muted uppercase border-b border-matrix-border-secondary/50 pb-2">Analysis Data</div>
                      {selectedAnalysis.text}
                  </div>
                  <div className="p-4 border-t border-matrix-border-primary bg-black/40 text-right">
                      <button 
                          onClick={() => setSelectedAnalysis(null)}
                          className="px-4 py-2 bg-matrix-text-primary text-black font-bold text-xs rounded hover:bg-white transition-colors"
                      >
                          CLOSE LOG
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* --- ГЛАВНОЕ ОКНО --- */}
      <div className="bg-matrix-bg-primary border border-matrix-border-primary w-full max-w-7xl h-[85vh] flex flex-col rounded-lg shadow-[0_0_50px_rgba(0,255,0,0.2)] relative">
        
        <div className="absolute top-4 right-4 flex gap-2">
            <button onClick={handleFullReset} className="text-matrix-status-error hover:text-white transition-colors p-1 border border-transparent hover:border-matrix-status-error rounded" title="RESET SIMULATION"><Trash2 size={24} /></button>
            <div className="w-px bg-matrix-border-secondary mx-2"></div>
            <button onClick={onClose} className="text-matrix-text-muted hover:text-white transition-colors"><X size={24} /></button>
        </div>

        <div className="p-6 border-b border-matrix-border-secondary">
            <h2 className="text-2xl font-bold text-matrix-text-primary tracking-widest flex items-center gap-3">
                <TrendingUp /> PORTFOLIO TRACKER
            </h2>
            <div className="flex flex-wrap gap-4 mt-4">
                <div className="bg-black/40 px-4 py-2 rounded border border-matrix-border-secondary/30">
                    <span className="text-matrix-text-muted text-xs block">CASH BALANCE</span>
                    <span className="text-white font-bold text-xl">${balance.toFixed(2)}</span>
                </div>
                <div className="bg-black/40 px-4 py-2 rounded border border-matrix-border-secondary/30">
                    <span className="text-matrix-text-muted text-xs block">ACTIVE INVESTED</span>
                    <span className="text-white font-bold text-xl">${totalInvested.toFixed(2)}</span>
                </div>
                <div className="bg-black/40 px-4 py-2 rounded border border-matrix-border-secondary/30">
                    <span className="text-matrix-text-muted text-xs block">REALIZED PnL</span>
                    <span className={`font-bold text-xl ${realizedPnL >= 0 ? 'text-matrix-status-success' : 'text-matrix-status-error'}`}>{realizedPnL >= 0 ? '+' : ''}{realizedPnL.toFixed(2)}$</span>
                </div>
                <div className="bg-black/40 px-4 py-2 rounded border border-matrix-border-secondary/30 opacity-80">
                    <span className="text-matrix-text-muted text-xs block">FLOATING PnL</span>
                    <span className={`font-bold text-xl ${unrealizedPnL >= 0 ? 'text-matrix-status-success' : 'text-matrix-status-error'}`}>{unrealizedPnL >= 0 ? '+' : ''}{unrealizedPnL.toFixed(2)}$</span>
                </div>
            </div>
            <div className="flex gap-4 mt-6">
                <button onClick={() => setActiveTab('active')} className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold transition-all ${activeTab === 'active' ? 'bg-matrix-text-primary text-black' : 'text-matrix-text-muted hover:text-white border border-transparent hover:border-matrix-border-secondary'}`}><List size={16} /> ACTIVE POSITIONS ({positions.length})</button>
                <button onClick={() => setActiveTab('history')} className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-matrix-text-primary text-black' : 'text-matrix-text-muted hover:text-white border border-transparent hover:border-matrix-border-secondary'}`}><History size={16} /> TRADE HISTORY ({history.length})</button>
            </div>
        </div>

        {/* --- TAB 1: ACTIVE --- */}
        {activeTab === 'active' && (
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar relative">
                <button onClick={fetchPortfolioPrices} disabled={isLoading} className="absolute top-2 right-6 text-matrix-text-secondary hover:text-white transition-colors z-10"><RefreshCw size={16} className={isLoading ? "animate-spin" : ""} /></button>
                {positions.length === 0 ? (
                    <div className="text-center text-matrix-text-muted opacity-50 mt-20">NO ACTIVE POSITIONS</div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead className="text-xs text-matrix-text-muted uppercase border-b border-matrix-border-secondary bg-black/20 sticky top-0 backdrop-blur-md">
                            <tr>
                                <th className="pb-3 pl-2 w-20">Time</th>
                                <th className="pb-3 w-1/3">Market</th>
                                <th className="pb-3 text-center">Side</th>
                                <th className="pb-3 text-right text-matrix-text-secondary">Shares</th>
                                <th className="pb-3 text-right text-white">Invested</th>
                                <th className="pb-3 text-right">Entry</th>
                                <th className="pb-3 text-right">Now</th>
                                <th className="pb-3 text-right">PnL $</th>
                                <th className="pb-3 text-right pr-2">PnL %</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-mono">
                            {positions.slice().reverse().map((pos, idx) => {
                                const stats = getActiveStats(pos);
                                const isProfit = Number(stats.pnlPercent) >= 0;
                                const shareCount = (pos.invested / pos.entryPrice).toFixed(1);
                                return (
                                    <tr key={idx} className="border-b border-matrix-border-secondary/30 hover:bg-matrix-bg-secondary/50">
                                        <td className="py-3 pl-2 text-matrix-text-muted text-xs">
                                            <div className="flex items-center gap-1"><Clock size={12} />{new Date(pos.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                        </td>
                                        
                                        {/* MARKET NAME + CLICK HANDLER */}
                                        <td className="py-3 pr-4 text-white font-medium max-w-sm">
                                            <div 
                                                onClick={() => setSelectedAnalysis({title: pos.question, text: pos.reasoning})}
                                                className="group flex items-center gap-2 cursor-pointer hover:text-matrix-text-primary transition-colors"
                                                title="Click to view AI Reasoning"
                                            >
                                                <FileText size={14} className="text-matrix-text-muted group-hover:text-matrix-text-primary shrink-0" />
                                                <span className="truncate underline decoration-dotted underline-offset-4 decoration-matrix-text-muted/50 group-hover:decoration-matrix-text-primary">{pos.question}</span>
                                            </div>
                                        </td>

                                        <td className="py-3 text-center"><span className={`px-2 py-1 rounded text-[10px] font-bold ${pos.type === 'YES' ? 'bg-matrix-status-success/20 text-matrix-status-success' : 'bg-matrix-status-error/20 text-matrix-status-error'}`}>{pos.type}</span></td>
                                        <td className="py-3 text-right text-matrix-text-secondary">{shareCount}</td>
                                        <td className="py-3 text-right text-white font-bold">${pos.invested.toFixed(2)}</td>
                                        <td className="py-3 text-right text-matrix-text-muted">{formatCentPrice(pos.entryPrice)}</td>
                                        <td className="py-3 text-right text-white">{stats.isLive ? formatCentPrice(stats.currentPrice) : '...'}</td>
                                        <td className={`py-3 text-right font-bold ${isProfit ? 'text-matrix-status-success' : 'text-matrix-status-error'}`}>{isProfit ? '+' : ''}{stats.pnlValue.toFixed(2)}$</td>
                                        <td className={`py-3 text-right font-bold pr-2 opacity-80 ${isProfit ? 'text-matrix-status-success' : 'text-matrix-status-error'}`}>{isProfit ? '+' : ''}{stats.pnlPercent}%</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        )}

        {/* --- TAB 2: HISTORY --- */}
        {activeTab === 'history' && (
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                {history.length === 0 ? (
                    <div className="text-center text-matrix-text-muted opacity-50 mt-20">NO CLOSED TRADES YET</div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead className="text-xs text-matrix-text-muted uppercase border-b border-matrix-border-secondary bg-black/20 sticky top-0 backdrop-blur-md">
                            <tr>
                                <th className="pb-3 pl-2 w-20">Time</th>
                                <th className="pb-3 w-1/3">Market</th>
                                <th className="pb-3 text-center">Side</th>
                                <th className="pb-3 text-right text-matrix-text-secondary">Shares</th>
                                <th className="pb-3 text-right text-white">Invested</th>
                                <th className="pb-3 text-right">In/Out</th>
                                <th className="pb-3 text-right">PnL $</th>
                                <th className="pb-3 text-right">PnL %</th>
                                <th className="pb-3 text-right pr-2">Reason</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-mono">
                            {history.map((item, idx) => {
                                const isProfit = item.pnlValue >= 0;
                                const shareCount = (item.invested / item.entryPrice).toFixed(1);
                                return (
                                    <tr key={idx} className="border-b border-matrix-border-secondary/30 hover:bg-matrix-bg-secondary/50">
                                        <td className="py-3 pl-2 text-matrix-text-muted text-xs">
                                            <div className="flex items-center gap-1"><Clock size={12} />{new Date(item.closedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                        </td>
                                        
                                        {/* HISTORY MARKET NAME + CLICK */}
                                        <td className="py-3 pr-4 text-white font-medium max-w-sm">
                                            <div 
                                                onClick={() => setSelectedAnalysis({title: item.question, text: item.reasoning})}
                                                className="group flex items-center gap-2 cursor-pointer hover:text-matrix-text-primary transition-colors"
                                                title="View Historical Analysis"
                                            >
                                                <FileText size={14} className="text-matrix-text-muted group-hover:text-matrix-text-primary shrink-0" />
                                                <span className="truncate underline decoration-dotted underline-offset-4 decoration-matrix-text-muted/50 group-hover:decoration-matrix-text-primary">{item.question}</span>
                                            </div>
                                        </td>

                                        <td className="py-3 text-center"><span className={`px-2 py-1 rounded text-[10px] font-bold border ${isProfit ? 'border-matrix-status-success text-matrix-status-success' : 'border-matrix-status-error text-matrix-status-error'}`}>{item.type}</span></td>
                                        <td className="py-3 text-right text-matrix-text-secondary">{shareCount}</td>
                                        <td className="py-3 text-right text-white">${item.invested.toFixed(2)}</td>
                                        <td className="py-3 text-right text-xs">
                                            <div className="text-matrix-text-muted">In: {formatCentPrice(item.entryPrice)}</div>
                                            <div className="text-white">Out: {formatCentPrice(item.exitPrice)}</div>
                                        </td>
                                        <td className={`py-3 text-right font-bold ${isProfit ? 'text-matrix-status-success' : 'text-matrix-status-error'}`}>{isProfit ? '+' : ''}{item.pnlValue.toFixed(2)}$</td>
                                        <td className={`py-3 text-right font-bold opacity-80 ${isProfit ? 'text-matrix-status-success' : 'text-matrix-status-error'}`}>{isProfit ? '+' : ''}{item.pnlPercent.toFixed(1)}%</td>
                                        <td className="py-3 text-right pr-2 text-xs text-white opacity-70">{item.reason}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        )}

        <div className="p-4 border-t border-matrix-border-secondary bg-black/50 text-[10px] text-matrix-text-muted text-center flex justify-between px-10">
             <div className="flex items-center gap-2"><AlertTriangle size={12} className="text-matrix-status-warning" /><span>PAPER TRADING MODE</span></div>
             <span>AUTO-PILOT MANAGER ACTIVE</span>
        </div>
      </div>
    </div>
  );
};