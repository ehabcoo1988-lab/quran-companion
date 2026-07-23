// One-off build tool: generates assets/data/quran.db from the alquran.cloud
// Uthmani text + surah metadata snapshots checked into scripts/data-source/.
// Not part of the app runtime — run with `node scripts/build-quran-db.js`
// whenever the source snapshots change.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const SOURCE_DIR = path.join(__dirname, 'data-source');
const OUT_DIR = path.join(__dirname, '..', 'assets', 'data');
const OUT_PATH = path.join(OUT_DIR, 'quran.db');

const quranText = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'quran-uthmani.json'), 'utf8'));
const surahMeta = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'surah-meta.json'), 'utf8'));

if (quranText.code !== 200 || surahMeta.code !== 200) {
  throw new Error('Unexpected source data shape — check status codes in snapshots');
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.rmSync(OUT_PATH, { force: true });

const db = new DatabaseSync(OUT_PATH);

db.exec(`
  CREATE TABLE surahs (
    number INTEGER PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_en_translation TEXT NOT NULL,
    revelation_type TEXT NOT NULL,
    ayah_count INTEGER NOT NULL,
    basmala TEXT
  );

  CREATE TABLE ayahs (
    global_number INTEGER PRIMARY KEY,
    surah_number INTEGER NOT NULL,
    number_in_surah INTEGER NOT NULL,
    text TEXT NOT NULL,
    juz INTEGER NOT NULL,
    page INTEGER NOT NULL,
    manzil INTEGER NOT NULL,
    ruku INTEGER NOT NULL,
    hizb_quarter INTEGER NOT NULL,
    sajda INTEGER NOT NULL
  );

  CREATE INDEX idx_ayahs_surah ON ayahs (surah_number);
`);

const insertSurah = db.prepare(
  `INSERT INTO surahs (number, name_ar, name_en, name_en_translation, revelation_type, ayah_count, basmala)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);
const insertAyah = db.prepare(
  `INSERT INTO ayahs (global_number, surah_number, number_in_surah, text, juz, page, manzil, ruku, hizb_quarter, sajda)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

// Every surah but At-Tawbah (9) opens with the Basmala. The source API bakes
// it directly into ayah 1's text instead of treating it as a separate,
// unnumbered line the way printed mushaf pages do. We split it back out here
// (once, at build time) so the Reading screen can render it as its own
// header line. Al-Faatiha (1) is the one exception where the Basmala IS the
// numbered ayah 1, so it's left untouched.
//
// The reference Basmala below is read from the data itself (Surah 1, Ayah 1)
// rather than typed by hand, since hand-typing Arabic string literals through
// this tooling has proven unreliable (silent codepoint substitutions).
const BASMALA_REFERENCE = quranText.data.surahs[0].ayahs[0].text.replace(/﻿/g, '');
const SHADDA = 'ّ'; // U+0651 ARABIC SHADDA

// Matches `candidate` against BASMALA_REFERENCE allowing candidate to contain
// extra shadda marks the reference doesn't have (e.g. surahs 95 and 97 double
// the shadda on the first letter) — a real, textually-attested variant, not a
// data error. Returns null if candidate doesn't open with the Basmala at all.
function splitBasmala(candidate) {
  let i = 0;
  let j = 0;
  while (j < BASMALA_REFERENCE.length) {
    if (candidate[i] === BASMALA_REFERENCE[j]) {
      i++;
      j++;
      continue;
    }
    if (candidate[i] === SHADDA) {
      i++;
      continue;
    }
    return null;
  }
  while (candidate[i] === ' ') i++;
  const rest = candidate.slice(i);
  if (!rest.length) return null;
  return { basmala: candidate.slice(0, i).trimEnd(), rest };
}

const basmalaBySurah = new Map();
for (const surah of quranText.data.surahs) {
  if (surah.number === 1 || surah.number === 9) continue;
  const firstAyahText = surah.ayahs[0].text.replace(/﻿/g, '');
  const split = splitBasmala(firstAyahText);
  if (!split) {
    throw new Error(`Surah ${surah.number}: expected ayah 1 to open with the Basmala, got: ${firstAyahText}`);
  }
  basmalaBySurah.set(surah.number, split);
}

db.exec('BEGIN');
for (const meta of surahMeta.data) {
  insertSurah.run(
    meta.number,
    meta.name,
    meta.englishName,
    meta.englishNameTranslation,
    meta.revelationType,
    meta.numberOfAyahs,
    basmalaBySurah.get(meta.number)?.basmala ?? null
  );
}

for (const surah of quranText.data.surahs) {
  for (const ayah of surah.ayahs) {
    const split = ayah.numberInSurah === 1 ? basmalaBySurah.get(surah.number) : undefined;
    const text = split ? split.rest : ayah.text.replace(/﻿/g, '');
    insertAyah.run(
      ayah.number,
      surah.number,
      ayah.numberInSurah,
      text,
      ayah.juz,
      ayah.page,
      ayah.manzil,
      ayah.ruku,
      ayah.hizbQuarter,
      ayah.sajda ? 1 : 0
    );
  }
}
db.exec('COMMIT');

const surahCount = db.prepare('SELECT COUNT(*) AS c FROM surahs').get().c;
const ayahCount = db.prepare('SELECT COUNT(*) AS c FROM ayahs').get().c;
db.close();

console.log(`Built ${OUT_PATH}`);
console.log(`  surahs: ${surahCount}`);
console.log(`  ayahs:  ${ayahCount}`);
console.log(`  size:   ${(fs.statSync(OUT_PATH).size / 1024 / 1024).toFixed(2)} MB`);
