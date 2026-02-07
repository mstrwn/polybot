import { create } from 'zustand';
import { persist } from 'zustand/middleware'; // 1. Добавили persist

interface Log {
  id: number;
  time: string;
  message: string;
  type: 'info' | 'trade' | 'error';
}

interface BotState {
  isBotRunning: boolean;
  logs: Log[];
  processedIds: string[]; // "Черный список" (уже проверенные)

  startBot: () => void;
  stopBot: () => void;
  addLog: (message: string, type?: 'info' | 'trade' | 'error') => void;
  markAsProcessed: (id: string) => void;
  clearMemory: () => void; // Кнопка для ручного сброса (если захотим проверить заново)
}

export const useBotStore = create<BotState>()(
  persist(
    (set, get) => ({
      isBotRunning: false,
      logs: [],
      processedIds: [],

      startBot: () => {
          // 2. УБРАЛИ очистку processedIds: []
          set({ isBotRunning: true }); 
          get().addLog("SYSTEM: Auto-Pilot sequence initiated.");
      },

      stopBot: () => {
          set({ isBotRunning: false });
          get().addLog("SYSTEM: Auto-Pilot disengaged.");
      },

      addLog: (message, type = 'info') => {
        const newLog = {
            id: Date.now(),
            time: new Date().toLocaleTimeString(),
            message,
            type
        };
        // Храним последние 100 логов
        set(state => ({ logs: [newLog, ...state.logs].slice(0, 100) }));
      },

      markAsProcessed: (id) => {
          set(state => {
              // Если ID уже есть, не дублируем
              if (state.processedIds.includes(id)) return state;
              return { processedIds: [...state.processedIds, id] };
          });
      },

      // Если вы захотите, чтобы он забыл всё и начал с нуля
      clearMemory: () => {
          set({ processedIds: [], logs: [] });
          get().addLog("SYSTEM: Memory wiped.");
      }
    }),
    {
      name: 'polymarket-bot-memory', // Имя файла в памяти браузера
      // Сохраняем ТОЛЬКО список ID и логи. Статус запуска не сохраняем (после F5 бот должен стоять).
      partialize: (state) => ({ processedIds: state.processedIds, logs: state.logs }),
    }
  )
);