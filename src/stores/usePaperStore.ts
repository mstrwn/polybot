import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 1. Добавляем поле reasoning в интерфейсы
interface Position {
  id: string;
  question: string;
  type: "YES" | "NO";
  entryPrice: number;
  amount: number;
  invested: number;
  timestamp: number;
  reasoning: string; // <-- Текст анализа
}

interface HistoryItem {
  id: string;
  question: string;
  type: "YES" | "NO";
  entryPrice: number;
  exitPrice: number;
  invested: number;
  pnlValue: number;
  pnlPercent: number;
  closedAt: number;
  reason: string;
  reasoning: string; // <-- Сохраняем и в истории
}

interface PaperState {
  balance: number;
  positions: Position[];
  history: HistoryItem[];
  
  // Обновляем сигнатуру buy: теперь она принимает reasoning
  buy: (marketId: string, question: string, type: "YES" | "NO", price: number, amountUSDC: number, reasoning: string) => void;
  sellPosition: (marketId: string, currentPrice: number, reason: string) => void;
  resetPaper: () => void;
}

export const usePaperStore = create<PaperState>()(
  persist(
    (set, get) => ({
      balance: 1000,
      positions: [],
      history: [],

      // 2. Обновляем функцию покупки
      buy: (marketId, question, type, price, amountUSDC, reasoning) => {
        const { balance, positions } = get();
        if (balance < amountUSDC) return;

        const shareCount = amountUSDC / price;

        const newPosition: Position = {
            id: marketId,
            question,
            type,
            entryPrice: price,
            amount: shareCount,
            invested: amountUSDC,
            timestamp: Date.now(),
            reasoning: reasoning || "No analysis data recorded." // Защита от пустых данных
        };

        set({
            balance: balance - amountUSDC,
            positions: [...positions, newPosition]
        });
      },

      sellPosition: (marketId, currentPrice, reason) => {
          const { positions, balance, history } = get();
          const pos = positions.find(p => p.id === marketId);
          if (!pos) return;

          const revenue = pos.amount * currentPrice;
          const pnlValue = revenue - pos.invested;
          const pnlPercent = ((currentPrice - pos.entryPrice) / pos.entryPrice) * 100;

          const historyItem: HistoryItem = {
              id: pos.id,
              question: pos.question,
              type: pos.type,
              entryPrice: pos.entryPrice,
              exitPrice: currentPrice,
              invested: pos.invested,
              pnlValue,
              pnlPercent,
              closedAt: Date.now(),
              reason,
              reasoning: pos.reasoning // 3. Переносим анализ в архив при продаже
          };

          set({
              balance: balance + revenue,
              positions: positions.filter(p => p.id !== marketId),
              history: [historyItem, ...history]
          });
          
          console.log(`🤑 SOLD ${pos.type} on "${pos.question}". PnL: ${pnlValue.toFixed(2)}$ (${reason})`);
      },

      resetPaper: () => set({ balance: 1000, positions: [], history: [] })
    }),
    {
      name: 'polymarket-paper-storage',
    }
  )
);