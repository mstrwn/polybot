import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  openRouterApiKey: string;
  setOpenRouterApiKey: (key: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      openRouterApiKey: '', // По умолчанию пусто
      setOpenRouterApiKey: (key) => set({ openRouterApiKey: key }),
    }),
    {
      name: 'polymarket-bot-settings', // Имя сохранения в браузере
    }
  )
);