import { useEffect, useRef } from 'react';
import { useMarketStore } from '../../stores/useMarketStore';
import { useAnalysisStore } from '../../stores/useAnalysisStore';
import { useBotStore } from '../../stores/useBotStore';
import { usePaperStore } from '../../stores/usePaperStore';

export const AutoPilot = () => {
  const { markets, fetchMarkets } = useMarketStore();
  const { selectMarket, analyzeMarket, isAnalyzing, result } = useAnalysisStore();
  const { isBotRunning, markAsProcessed, addLog } = useBotStore();
  const { buy, sellPosition } = usePaperStore(); 

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isWaitingRef = useRef(false);

  // --- 1. ЦИКЛ ПОКУПКИ (HUNTER) ---
  // Сканирует отфильтрованные в MarketStore рынки и отправляет их на анализ
  useEffect(() => {
    if (!isBotRunning) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        isWaitingRef.current = false;
        return;
    }

    const runHunterLoop = async () => {
      if (isWaitingRef.current) return;

      if (markets.length === 0) {
          addLog("Scanner empty. Fetching markets...", 'info');
          isWaitingRef.current = true;
          await fetchMarkets();
          isWaitingRef.current = false;
          return;
      }

      const processedIds = useBotStore.getState().processedIds;
      const currentPositions = usePaperStore.getState().positions;

      // Ищем следующий рынок, который мы еще не трогали
      const nextMarket = markets.find(m => {
          const isProcessed = processedIds.includes(m.id);
          const isOwned = currentPositions.some(p => p.id === m.id);
          return !isProcessed && !isOwned;
      });

      if (!nextMarket) {
          addLog("All markets analyzed. Sleeping 60s...", 'info');
          isWaitingRef.current = true;
          timeoutRef.current = setTimeout(async () => {
              addLog("Waking up! Refreshing markets...", 'info');
              await fetchMarkets();
              isWaitingRef.current = false;
          }, 60000); 
          return;
      }

      if (isAnalyzing) return;

      addLog(`Targeting: ${nextMarket.question.slice(0, 40)}...`);
      selectMarket(nextMarket);
      
      // Пауза для визуального эффекта в UI
      await new Promise(r => setTimeout(r, 1500));
      
      try {
          await analyzeMarket(); 
          
          const stateAfter = useAnalysisStore.getState();
          if (stateAfter.error) {
              addLog(`ANALYSIS FAILED: ${stateAfter.error}`, 'error');
          } 

          markAsProcessed(nextMarket.id);
      } catch (e) {
          addLog("Critical error during analysis call.", 'error');
          markAsProcessed(nextMarket.id);
      }
    };

    const interval = setInterval(runHunterLoop, 5000);
    return () => clearInterval(interval);

  }, [isBotRunning, markets, isAnalyzing]);

  
  // --- 2. ЦИКЛ ПРОДАЖИ (MANAGER) ---
  // Проверяет текущие позиции и закрывает их по TP (+30%) или SL (-15%)
  useEffect(() => {
      if (!isBotRunning) return;

      const checkPositions = async () => {
          const currentPositions = usePaperStore.getState().positions;
          if (currentPositions.length === 0) return;

          for (const pos of currentPositions) {
              try {
                  // Получаем свежие цены для рынка
                  const response = await fetch(`/gamma/markets/${pos.id}`);
                  if (!response.ok) continue;

                  const data = await response.json();
                  let prices = Array.isArray(data.outcomePrices) ? data.outcomePrices : JSON.parse(data.outcomePrices);
                  
                  const yesPrice = Number(prices[0]);
                  // Если ставили на NO, наша цена = (1 - YES)
                  const currentPrice = pos.type === 'YES' ? yesPrice : (1 - yesPrice);
                  const pnlPercent = ((currentPrice - pos.entryPrice) / pos.entryPrice);
                  
                  // ОБНОВЛЕННЫЕ ТРИГГЕРЫ (Согласно твоей стратегии)
                  // Тейк Профит: +30%
                  if (pnlPercent >= 0.30) {
                      sellPosition(pos.id, currentPrice, "TAKE PROFIT (+30%)");
                      addLog(`💰 TARGET REACHED: Hit +30% profit on "${pos.question}"`, 'trade');
                  }
                  // Стоп Лосс: -15%
                  else if (pnlPercent <= -0.15) {
                      sellPosition(pos.id, currentPrice, "STOP LOSS (-15%)");
                      addLog(`🚨 SYSTEM EXIT: SL hit at -15% on "${pos.question}"`, 'error');
                  }
              } catch (e) { console.error("Position monitor error:", e); }
          }
      };

      const interval = setInterval(checkPositions, 30000); // Проверка каждые 30 секунд
      return () => clearInterval(interval);

  }, [isBotRunning]);


  // --- 3. ИСПОЛНЕНИЕ РЕШЕНИЯ (EXECUTION) ---
  // Срабатывает, когда LLM возвращает результат анализа
  useEffect(() => {
      if (!isBotRunning || !result || !useAnalysisStore.getState().selectedMarket) return;
      
      const market = useAnalysisStore.getState().selectedMarket!;

      if (result.decision === 'SKIP') {
          addLog(`DECISION: SKIP. Confidence ${result.confidence}% (Pass).`, 'info');
          return;
      }

      const type = result.decision === 'BET_YES' ? 'YES' : 'NO';
      const price = type === 'YES' ? Number(market.outcomePrices[0]) : Number(market.outcomePrices[1]);
      
      const currentPositions = usePaperStore.getState().positions;
      if (currentPositions.some(p => p.id === market.id)) return;

      const currentBalance = usePaperStore.getState().balance;
      
      // Размер ставки: 5% от текущего капитала
      let betAmount = Number((currentBalance * 0.05).toFixed(2));

      // Защита от слишком мелких ставок
      if (betAmount < 5) betAmount = currentBalance > 5 ? 5 : currentBalance;
      
      if (currentBalance < 1) {
          addLog("Insufficient funds for trade execution.", 'error');
          return;
      }

      // Открываем позицию
      buy(market.id, market.question, type, price, betAmount, result.analysis);
      addLog(`EXECUTED: Bought ${type} for $${betAmount} at ${(price*100).toFixed(1)}¢`, 'trade');

  }, [result]);

  return null;
};