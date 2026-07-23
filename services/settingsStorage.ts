import { File, Paths } from 'expo-file-system';
import { ArabicFontSize } from '../theme/tokens';

export interface AppSettings {
  arabicFontSize: ArabicFontSize;
}

const DEFAULT_SETTINGS: AppSettings = {
  arabicFontSize: 'medium',
};

const SETTINGS_FILE = new File(Paths.document, 'settings.json');
const VALID_FONT_SIZES: ArabicFontSize[] = ['small', 'medium', 'large'];

export function loadSettings(): AppSettings {
  if (!SETTINGS_FILE.exists) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(SETTINGS_FILE.textSync());
    if (VALID_FONT_SIZES.includes(parsed.arabicFontSize)) {
      return { arabicFontSize: parsed.arabicFontSize };
    }
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  SETTINGS_FILE.write(JSON.stringify(settings));
}
