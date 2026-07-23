import { create } from 'zustand';
import { createAudioPlaylist, setAudioModeAsync, type AudioPlaylistStatus } from 'expo-audio';
import { Ayah, SurahMeta } from '../services/quranData';
import { getAyahAudioUrl } from '../services/audioSource';
import { getLocalAyahUri } from '../services/audioDownload';

setAudioModeAsync({
  playsInSilentMode: true,
  shouldPlayInBackground: true,
  // Exclusive audio focus: recitation shouldn't play under/over other audio.
  interruptionMode: 'doNotMix',
}).catch(() => {});

// Singleton: created once at module load and shared across every screen, so
// playback survives navigating away from the Reading screen — the mini
// player reads from this same store. `loop: 'none'` means the playlist just
// stops after the surah's last ayah.
const playlist = createAudioPlaylist({ updateInterval: 250, loop: 'none' });

interface AudioState {
  surah: SurahMeta | null;
  currentAyahIndex: number;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isBuffering: boolean;
  playSurah: (surah: SurahMeta, ayahs: Ayah[]) => void;
  togglePlayPause: () => void;
  pause: () => void;
}

export const useAudioStore = create<AudioState>((set, get) => {
  playlist.addListener('playlistStatusUpdate', (status: AudioPlaylistStatus) => {
    set({
      currentAyahIndex: status.currentIndex,
      currentTime: status.currentTime,
      duration: status.duration,
      isPlaying: status.playing,
      isBuffering: status.isBuffering,
    });
  });

  return {
    surah: null,
    currentAyahIndex: 0,
    currentTime: 0,
    duration: 0,
    isPlaying: false,
    isBuffering: false,

    playSurah: (surah, ayahs) => {
      if (get().surah?.number === surah.number) {
        playlist.play();
        return;
      }
      playlist.clear();
      ayahs.forEach((ayah) => {
        const localUri = getLocalAyahUri(surah.number, ayah.globalNumber);
        playlist.add(localUri ?? getAyahAudioUrl(ayah.globalNumber));
      });
      set({ surah, currentAyahIndex: 0, currentTime: 0, duration: 0 });
      playlist.play();
    },

    togglePlayPause: () => {
      if (get().isPlaying) {
        playlist.pause();
      } else {
        playlist.play();
      }
    },

    pause: () => playlist.pause(),
  };
});
