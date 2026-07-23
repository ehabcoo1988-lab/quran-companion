// Single MVP reciter. Adding another later just means adding another entry
// here and letting the caller pick one — nothing else in the audio layer
// assumes Alafasy specifically.
export const RECITER_ID = 'ar.alafasy';
export const RECITER_NAME = 'Mishary Alafasy';

/**
 * Per-ayah audio, not per-surah: alquran.cloud (backed by cdn.islamic.network)
 * serves one file per verse. Playing a surah as a sequence of these gives
 * exact verse-level playback position for free — no separate timestamp
 * data needed to know which verse is currently sounding.
 */
export function getAyahAudioUrl(globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/128/${RECITER_ID}/${globalAyahNumber}.mp3`;
}
