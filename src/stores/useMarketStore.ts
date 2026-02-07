import { create } from 'zustand';

export interface Market {
  id: string;
  question: string;
  description: string; 
  outcomePrices: string[];
  volume: number;
  endDate: string;
}

interface MarketState {
  markets: Market[];
  isLoading: boolean;
  error: string | null;
  isScanning: boolean;
  
  fetchMarkets: () => Promise<void>;
  toggleScan: () => void;
}

export const useMarketStore = create<MarketState>((set) => ({
  markets: [],
  isLoading: false,
  error: null,
  isScanning: false,

  fetchMarkets: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch('/gamma/markets?limit=100&active=true&closed=false&order=volume&ascending=false'); 
      if (!response.ok) throw new Error('Failed to fetch markets');
      
      const rawData = await response.json();
      
      const blacklist = ["Dota", "LoL", "League of Legends", "CS:GO", "Counter-Strike", "FIFA", "Valorant", "Esports"];

      const validMarkets: Market[] = rawData
        .filter((m: any) => {
            const volume = Number(m.volume || 0);
            const question = m.question.toLowerCase();

            // 1. ЖЕСТКИЙ БАН КИБЕРСПОРТА И СПАМА
            if (blacklist.some(word => question.includes(word.toLowerCase()))) return false;
            if (question.includes("up or down")) return false;

            // 2. ФИЛЬТР ПО ОБЪЕМУ (> $2,000)
            if (volume < 2000) return false;

            let prices = typeof m.outcomePrices === 'string' ? JSON.parse(m.outcomePrices) : m.outcomePrices;
            if (!prices || prices.length < 2) return false;

            const yesPrice = Number(prices[0]);
            const noPrice = Number(prices[1]);

            // 3. ДИАПАЗОН ВЕРОЯТНОСТИ (35% - 65%)
            if (yesPrice < 0.35 || yesPrice > 0.65) return false;
            
            // 4. ПРОВЕРКА НА СПРЕД (Spread < 5%)
            // Если сумма YES и NO меньше 0.95, значит ликвидности нет и выход будет болезненным
            const totalProb = yesPrice + noPrice;
            if (totalProb < 0.95) return false;

            return true;
        })
        .map((m: any) => ({
          id: m.id,
          question: m.question,
          description: m.description || "No rules provided.",
          outcomePrices: typeof m.outcomePrices === 'string' ? JSON.parse(m.outcomePrices) : m.outcomePrices,
          volume: Number(m.volume || 0),
          endDate: m.endDate || m.end_date || new Date(Date.now() + 86400000).toISOString()
        }));

      set({ markets: validMarkets, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  toggleScan: () => set((state) => ({ isScanning: !state.isScanning }))
}));