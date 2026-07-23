import { create } from 'zustand';
import { ArabicFontSize } from '../theme/tokens';
import { loadSettings, saveSettings } from '../services/settingsStorage';

interface SettingsState {
  arabicFontSize: ArabicFontSize;
  setArabicFontSize: (size: ArabicFontSize) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  ...loadSettings(),

  setArabicFontSize: (size) => {
    set({ arabicFontSize: size });
    saveSettings({ arabicFontSize: size });
  },
}));
