import { create } from 'zustand';
import { useSettingsStore } from './useSettingsStore';

interface AnalysisResult {
  decision: 'BET_YES' | 'BET_NO' | 'SKIP';
  confidence: number;
  analysis: string;
}

interface Market {
  id: string;
  question: string;
  description: string;
  outcomePrices: string[];
  volume: number;
  endDate: string;
}

interface AnalysisState {
  selectedMarket: Market | null;
  isAnalyzing: boolean;
  result: AnalysisResult | null;
  error: string | null;

  selectMarket: (market: Market) => void;
  analyzeMarket: () => Promise<void>;
  resetAnalysis: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set, get) => ({
  selectedMarket: null,
  isAnalyzing: false,
  result: null,
  error: null,

  selectMarket: (market) => set({ selectedMarket: market, result: null, error: null }),

  analyzeMarket: async () => {
    const { selectedMarket } = get();
    if (!selectedMarket) return;

    set({ isAnalyzing: true, error: null });

    try {
      // 1. ПОЛУЧЕНИЕ API КЛЮЧА (Сначала из настроек, потом из .env)
      const userKey = useSettingsStore.getState().openRouterApiKey;
      const envKey = import.meta.env.VITE_OPENROUTER_API_KEY;
      const apiKey = userKey || envKey;

      if (!apiKey) {
        throw new Error("API KEY MISSING. Please enter your OpenRouter Key in the Settings tab.");
      }

      // 2. ОЧИСТКА ПРАВИЛ (Защита от спецсимволов и разрывов строк)
      const cleanDescription = (selectedMarket.description || "No specific rules provided.")
        .replace(/[\x00-\x1F\x7F-\x9F]/g, " ") 
        .replace(/[\r\n]+/g, " ")             
        .replace(/"/g, "'")                   
        .trim()
        .slice(0, 4000);                      

      console.log(`[AI Analysis] Strategic Arbitrage Mode: ${selectedMarket.question}`);

      // 3. ЗАПРОС К OPENROUTER
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "Polymarket Matrix Bot"
        },
        body: JSON.stringify({
          model: "deepseek/deepseek-v3.2", 
          messages: [
            { 
              role: "system", 
              content: `You are a strategic arbitrage trader. Your goal is to identify outcomes with a higher probability than the current market price suggests.
              
              GUIDELINES:
              1. OBJECTIVITY: Analyze the rules to understand EXACTLY how the market resolves. 
              2. EVALUATION: If the current price seems mispriced based on current facts and rules, suggest a bet.
              3. PRACTICALITY: Only suggest SKIP if the rules are completely broken, nonsensical, or the event is already decided.
              4. DECISIVENESS: Be willing to take calculated risks. Do not be overly pedantic about minor rule ambiguities.
              
              OUTPUT FORMAT: Respond ONLY with a clean JSON object on a single line: {"decision": "BET_YES"|"BET_NO"|"SKIP", "confidence": 0-100, "analysis": "Quick logic"}` 
            },
            { 
              role: "user", 
              content: `
                MARKET: "${selectedMarket.question}"
                RULES: "${cleanDescription}"
                PRICES: YES=${selectedMarket.outcomePrices?.[0] || 'N/A'}, NO=${selectedMarket.outcomePrices?.[1] || 'N/A'}
                
                Identify the best value opportunity and output JSON.` 
            }
          ],
          temperature: 0.2 // Чуть выше для большей гибкости решений
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.error?.message || `API Error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";

      // 4. ПАРСИНГ JSON ИЗ ОТВЕТА
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("AI failed to return a valid JSON object.");
      }

      // Дополнительная очистка ответа ИИ перед парсингом
      const safeJsonString = jsonMatch[0].replace(/[\x00-\x1F\x7F-\x9F]/g, " ");
      const parsed = JSON.parse(safeJsonString);

      set({ 
        result: {
            decision: parsed.decision || 'SKIP',
            confidence: Number(parsed.confidence) || 0,
            analysis: parsed.analysis || 'Strategic assessment completed.'
        }, 
        isAnalyzing: false 
      });

    } catch (err: any) {
      console.error("[Analysis Store Error]", err);
      set({ 
        error: err.message.includes('JSON') ? "Data Error: Parsing failed." : err.message, 
        isAnalyzing: false 
      });
    }
  },

  resetAnalysis: () => set({ selectedMarket: null, result: null, error: null })
}));