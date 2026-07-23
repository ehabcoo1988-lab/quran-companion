import { create } from 'zustand';
import { Ayah } from '../services/quranData';
import {
  deleteAllDownloads,
  deleteSurahDownload,
  downloadSurah as downloadSurahFiles,
  getSurahSizeBytes,
  listDownloadedSurahs,
} from '../services/audioDownload';

interface DownloadState {
  hydrated: boolean;
  /** surahNumber -> bytes on disk, for surahs with a complete download. */
  downloaded: Record<number, number>;
  /** surahNumber -> 0..1, present only while a download is in flight. */
  downloadProgress: Record<number, number>;
  hydrate: () => void;
  downloadSurah: (surahNumber: number, ayahs: Ayah[]) => Promise<void>;
  deleteSurah: (surahNumber: number) => void;
  deleteAll: () => void;
}

export const useDownloadStore = create<DownloadState>((set) => ({
  hydrated: false,
  downloaded: {},
  downloadProgress: {},

  hydrate: () => {
    const downloaded: Record<number, number> = {};
    for (const surahNumber of listDownloadedSurahs()) {
      downloaded[surahNumber] = getSurahSizeBytes(surahNumber);
    }
    set({ downloaded, hydrated: true });
  },

  downloadSurah: async (surahNumber, ayahs) => {
    set((state) => ({ downloadProgress: { ...state.downloadProgress, [surahNumber]: 0 } }));
    try {
      const bytes = await downloadSurahFiles(surahNumber, ayahs, (completed, total) => {
        set((state) => ({
          downloadProgress: { ...state.downloadProgress, [surahNumber]: completed / total },
        }));
      });
      set((state) => {
        const { [surahNumber]: _removed, ...restProgress } = state.downloadProgress;
        return {
          downloaded: { ...state.downloaded, [surahNumber]: bytes },
          downloadProgress: restProgress,
        };
      });
    } catch (e) {
      set((state) => {
        const { [surahNumber]: _removed, ...restProgress } = state.downloadProgress;
        return { downloadProgress: restProgress };
      });
      throw e;
    }
  },

  deleteSurah: (surahNumber) => {
    deleteSurahDownload(surahNumber);
    set((state) => {
      const { [surahNumber]: _removed, ...rest } = state.downloaded;
      return { downloaded: rest };
    });
  },

  deleteAll: () => {
    deleteAllDownloads();
    set({ downloaded: {} });
  },
}));

export function useTotalDownloadedBytes(): number {
  return useDownloadStore((s) => Object.values(s.downloaded).reduce((sum, n) => sum + n, 0));
}

// The underlying filesystem checks are synchronous, so the initial scan can
// happen immediately at module load instead of waiting for a component to
// mount and trigger it.
useDownloadStore.getState().hydrate();
