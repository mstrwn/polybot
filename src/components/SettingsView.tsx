import { useState } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore'; // Проверь путь к стору

export const SettingsView = () => {
  // Подключаем нашу память
  const { openRouterApiKey, setOpenRouterApiKey } = useSettingsStore();
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="p-8 max-w-2xl mx-auto mt-10 border border-[#00ff00] bg-black/80 rounded-lg shadow-[0_0_20px_rgba(0,255,0,0.2)]">
      
      <h2 className="text-2xl font-bold text-[#00ff00] mb-6 tracking-widest flex items-center gap-2">
        ⚙️ SYSTEM CONFIGURATION
      </h2>

      <div className="space-y-6">
        {/* Блок ввода ключа */}
        <div className="bg-[#0a0a0a] border border-[#003300] p-4 rounded">
          <label className="block text-[#00ff00] text-sm font-bold mb-2 uppercase">
            OpenRouter API Key
          </label>
          <p className="text-gray-500 text-xs mb-3">
            Required for AI Analysis. Stored locally in your browser.
          </p>

          <div className="flex gap-2">
            <input
              type={showKey ? "text" : "password"}
              value={openRouterApiKey}
              onChange={(e) => setOpenRouterApiKey(e.target.value)}
              placeholder="sk-or-v1-..."
              className="flex-1 bg-black border border-[#004400] text-white px-4 py-2 rounded focus:border-[#00ff00] outline-none font-mono"
            />
            <button 
              onClick={() => setShowKey(!showKey)}
              className="px-4 py-2 bg-[#001100] text-[#00ff00] border border-[#004400] rounded hover:bg-[#002200]"
            >
              {showKey ? "HIDE" : "SHOW"}
            </button>
          </div>

          {/* Статус ключа */}
          <div className="mt-3 text-xs font-mono">
            STATUS: {' '}
            {openRouterApiKey ? (
              <span className="text-[#00ff00]">● KEY LOADED</span>
            ) : (
              <span className="text-red-500 animate-pulse">● KEY MISSING</span>
            )}
          </div>
        </div>

        {/* Инструкция */}
        <div className="text-gray-400 text-xs border-l-2 border-[#00ff00] pl-3 py-1">
          Don't have a key? Get one at <a href="https://openrouter.ai/keys" target="_blank" className="text-[#00ff00] underline">openrouter.ai</a>
        </div>
      </div>
    </div>
  );
};