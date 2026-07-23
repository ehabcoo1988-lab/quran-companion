import { Directory, File, Paths } from 'expo-file-system';
import { Ayah } from './quranData';
import { RECITER_ID, getAyahAudioUrl } from './audioSource';

const AUDIO_ROOT = new Directory(Paths.document, 'audio', RECITER_ID);
const COMPLETE_MARKER = '.complete';
const DOWNLOAD_CONCURRENCY = 4;

function surahDirectory(surahNumber: number): Directory {
  return new Directory(AUDIO_ROOT, String(surahNumber));
}

function ayahFile(surahNumber: number, globalAyahNumber: number): File {
  return new File(surahDirectory(surahNumber), `${globalAyahNumber}.mp3`);
}

function markerFile(surahNumber: number): File {
  return new File(surahDirectory(surahNumber), COMPLETE_MARKER);
}

export function isSurahDownloaded(surahNumber: number): boolean {
  return markerFile(surahNumber).exists;
}

export function getSurahSizeBytes(surahNumber: number): number {
  const dir = surahDirectory(surahNumber);
  if (!dir.exists) return 0;
  return dir.list().reduce((sum, entry) => sum + (entry instanceof File ? entry.size : 0), 0);
}

/** Local file URI for an ayah, or null if that surah hasn't finished downloading. */
export function getLocalAyahUri(surahNumber: number, globalAyahNumber: number): string | null {
  if (!isSurahDownloaded(surahNumber)) return null;
  const file = ayahFile(surahNumber, globalAyahNumber);
  return file.exists ? file.uri : null;
}

/** Surah numbers with a complete local download, read from disk at startup. */
export function listDownloadedSurahs(): number[] {
  if (!AUDIO_ROOT.exists) return [];
  return AUDIO_ROOT.list()
    .filter((entry): entry is Directory => entry instanceof Directory)
    .map((dir) => Number(dir.name))
    .filter((surahNumber) => !Number.isNaN(surahNumber) && markerFile(surahNumber).exists);
}

/**
 * Downloads every ayah file for a surah with limited concurrency, reporting
 * progress as files complete (not bytes — simpler, and plenty smooth even
 * for Al-Baqarah's 286 ayahs). On any failure the partial download is
 * removed rather than left half-complete and silently missing files.
 */
export async function downloadSurah(
  surahNumber: number,
  ayahs: Ayah[],
  onProgress: (completed: number, total: number) => void
): Promise<number> {
  const dir = surahDirectory(surahNumber);
  if (!dir.exists) dir.create({ intermediates: true });

  let nextIndex = 0;
  let completed = 0;
  const errors: unknown[] = [];

  async function worker() {
    while (nextIndex < ayahs.length) {
      const ayah = ayahs[nextIndex++];
      const dest = ayahFile(surahNumber, ayah.globalNumber);
      if (!dest.exists) {
        try {
          await File.downloadFileAsync(getAyahAudioUrl(ayah.globalNumber), dest, { idempotent: true });
        } catch (e) {
          errors.push(e);
        }
      }
      completed++;
      onProgress(completed, ayahs.length);
    }
  }

  await Promise.all(Array.from({ length: Math.min(DOWNLOAD_CONCURRENCY, ayahs.length) }, worker));

  if (errors.length > 0) {
    dir.delete();
    throw new Error(`Failed to download ${errors.length} of ${ayahs.length} ayahs for surah ${surahNumber}`);
  }

  markerFile(surahNumber).create();
  return getSurahSizeBytes(surahNumber);
}

export function deleteSurahDownload(surahNumber: number): void {
  const dir = surahDirectory(surahNumber);
  if (dir.exists) dir.delete();
}

export function deleteAllDownloads(): void {
  if (AUDIO_ROOT.exists) AUDIO_ROOT.delete();
}
