import { useEffect, useState } from 'react';
import { SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';

export interface SurahMeta {
  number: number;
  nameAr: string;
  nameEn: string;
  nameEnTranslation: string;
  revelationType: 'Meccan' | 'Medinan';
  ayahCount: number;
  /** Opening Basmala line, split out of ayah 1 at build time. Null for Al-Faatiha (where it IS ayah 1) and At-Tawbah (which has none). */
  basmala: string | null;
}

export interface Ayah {
  globalNumber: number;
  surahNumber: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
  sajda: boolean;
}

interface SurahRow {
  number: number;
  name_ar: string;
  name_en: string;
  name_en_translation: string;
  revelation_type: string;
  ayah_count: number;
  basmala: string | null;
}

interface AyahRow {
  global_number: number;
  surah_number: number;
  number_in_surah: number;
  text: string;
  juz: number;
  page: number;
  sajda: number;
}

function mapSurah(row: SurahRow): SurahMeta {
  return {
    number: row.number,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    nameEnTranslation: row.name_en_translation,
    revelationType: row.revelation_type as 'Meccan' | 'Medinan',
    ayahCount: row.ayah_count,
    basmala: row.basmala,
  };
}

function mapAyah(row: AyahRow): Ayah {
  return {
    globalNumber: row.global_number,
    surahNumber: row.surah_number,
    numberInSurah: row.number_in_surah,
    text: row.text,
    juz: row.juz,
    page: row.page,
    sajda: row.sajda === 1,
  };
}

export function useSurahList() {
  const db = useSQLiteContext();
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);

  useEffect(() => {
    let cancelled = false;
    db.getAllAsync<SurahRow>('SELECT * FROM surahs ORDER BY number ASC').then((rows) => {
      if (!cancelled) setSurahs(rows.map(mapSurah));
    });
    return () => {
      cancelled = true;
    };
  }, [db]);

  return surahs;
}

/** Non-hook variant for imperative use (e.g. the mini player's skip-surah buttons). */
export async function fetchSurahData(db: SQLiteDatabase, surahNumber: number) {
  const [surahRow, ayahRows] = await Promise.all([
    db.getFirstAsync<SurahRow>('SELECT * FROM surahs WHERE number = ?', surahNumber),
    db.getAllAsync<AyahRow>(
      'SELECT * FROM ayahs WHERE surah_number = ? ORDER BY number_in_surah ASC',
      surahNumber
    ),
  ]);
  return {
    meta: surahRow ? mapSurah(surahRow) : null,
    ayahs: ayahRows.map(mapAyah),
  };
}

export function useSurah(surahNumber: number) {
  const db = useSQLiteContext();
  const [meta, setMeta] = useState<SurahMeta | null>(null);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchSurahData(db, surahNumber).then(({ meta, ayahs }) => {
      if (cancelled) return;
      setMeta(meta);
      setAyahs(ayahs);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [db, surahNumber]);

  return { meta, ayahs, loading };
}
