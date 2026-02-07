import { Play, Pause, RefreshCw, TrendingUp } from 'lucide-react';
import { useMarketStore } from '../../stores/useMarketStore';
import { useAnalysisStore } from '../../stores/useAnalysisStore'; // <-- Импорт для выбора

export const MarketScanner = () => {
  const { markets, isLoading, isScanning, toggleScan, fetchMarkets } = useMarketStore();
  const selectMarket = useAnalysisStore((state) => state.selectMarket); // <-- Хук выбора

  return (
    <div className="border border-matrix-border-primary bg-matrix-bg-tertiary rounded-lg shadow-lg flex flex-col h-[600px]"> 
      {/* Увеличил высоту до 600px для удобства */}
      
      {/* HEADER: Заголовок и Кнопки */}
      <div className="p-4 border-b border-matrix-border-secondary flex justify-between items-center bg-matrix-bg-secondary/50">
        <div className="flex items-center gap-2">
            <TrendingUp className="text-matrix-text-primary" size={20} />
            <h3 className="font-bold tracking-wider text-matrix-text-primary">MARKET FEED</h3>
            <span className="text-xs text-matrix-text-muted">
                ({markets.length} ACTIVE)
            </span>
        </div>

        <div className="flex gap-2">
            {/* Кнопка Старт/Стоп */}
            <button 
                onClick={toggleScan}
                className={`flex items-center gap-1 px-3 py-1 rounded text-xs font-bold transition-all border
                ${isScanning 
                    ? 'border-matrix-status-warning text-matrix-status-warning hover:bg-matrix-status-warning/10' 
                    : 'border-matrix-text-primary text-matrix-text-primary hover:bg-matrix-text-primary/10'
                }`}
            >
                {isScanning ? <Pause size={14} /> : <Play size={14} />}
                {isScanning ? 'PAUSE' : 'START SCAN'}
            </button>
            
            {/* Кнопка Обновить вручную */}
            <button 
                onClick={() => fetchMarkets()}
                className="p-1 text-matrix-text-secondary hover:text-white transition-colors"
                title="Force Refresh"
            >
                <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            </button>
        </div>
      </div>

      {/* LIST: Список рынков */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        
        {/* Если пусто и не грузится */}
        {!isLoading && markets.length === 0 && (
            <div className="text-center text-matrix-text-muted py-10 opacity-50 font-mono text-sm">
                NO DATA STREAM<br/>PRESS START TO SCAN
            </div>
        )}

        {/* Список рынков */}
        {markets.map((market) => {
            const yesPrice = (Number(market.outcomePrices[0]) * 100).toFixed(1);
            const noPrice = (Number(market.outcomePrices[1]) * 100).toFixed(1);

            return (
                <div 
                    key={market.id} 
                    onClick={() => selectMarket(market)} // <-- ВАЖНО: Выбор рынка
                    className="p-3 border border-matrix-border-secondary/30 rounded bg-black/40 hover:bg-matrix-bg-secondary hover:border-matrix-border-primary/50 transition-all cursor-pointer group relative overflow-hidden"
                >
                    {/* Эффект подсветки при наведении */}
                    <div className="absolute inset-0 bg-matrix-text-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

                    <div className="flex justify-between items-start mb-2 relative z-10">
                        <div className="text-sm font-medium text-matrix-text-primary group-hover:text-white transition-colors line-clamp-2">
                            {market.question}
                        </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs font-mono relative z-10">
                        <span className="text-matrix-text-muted">
                            VOL: ${(market.volume / 1000).toFixed(1)}k
                        </span>
                        
                        <div className="flex gap-2">
                            <span className="text-matrix-status-success">YES {yesPrice}%</span>
                            <span className="text-matrix-status-error">NO {noPrice}%</span>
                        </div>
                    </div>

                    {/* Визуальная полоска вероятности */}
                    <div className="w-full h-1 bg-matrix-bg-primary mt-2 rounded overflow-hidden flex relative z-10">
                        <div style={{ width: `${yesPrice}%` }} className="bg-matrix-status-success/70"></div>
                        <div style={{ width: `${noPrice}%` }} className="bg-matrix-status-error/70"></div>
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
};