// One-off asset generator for the app icon/splash screen. Not part of the
// app runtime — run with `node scripts/generate-icons.js` after installing
// `sharp` as a throwaway dev dependency (`npm install --no-save sharp`).
const sharp = require('sharp');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'assets');

const GREEN = '#2F6F4E';
const CREAM = '#FAF7F2';

// An 8-pointed star (octagram) — the union of two squares rotated 45° apart,
// a traditional Islamic geometric motif. Purely decorative/geometric, no
// figurative or textual religious content, so there's no risk of
// misrepresenting anything sacred.
function starPoints(cx, cy, outerR, innerR) {
  const points = [];
  const step = Math.PI / 8; // 16 vertices total (8 points, 8 valleys)
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = i * step - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return points.join(' ');
}

function starSvg({ size, background, starColor, starScale }) {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = (size * starScale) / 2;
  const innerR = outerR * 0.42;
  const bg = background ? `<rect width="${size}" height="${size}" fill="${background}"/>` : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  ${bg}
  <polygon points="${starPoints(cx, cy, outerR, innerR)}" fill="${starColor}"/>
</svg>`;
}

async function render(svg, size, outPath, { opaqueBackground } = {}) {
  let pipeline = sharp(Buffer.from(svg)).resize(size, size);
  // Apple's App Store validation rejects icons with an alpha channel, even
  // when every pixel is fully opaque — sharp adds one by default, so it has
  // to be explicitly flattened away for fully-opaque assets.
  if (opaqueBackground) pipeline = pipeline.flatten({ background: opaqueBackground });
  await pipeline.png().toFile(outPath);
  console.log(`Wrote ${outPath}`);
}

async function main() {
  // Main app icon: opaque background required (no transparency) for iOS.
  await render(
    starSvg({ size: 1024, background: GREEN, starColor: CREAM, starScale: 0.6 }),
    1024,
    path.join(OUT_DIR, 'icon.png'),
    { opaqueBackground: GREEN }
  );

  // Splash: same look as the icon; the splash-screen config supplies its own
  // matching background color, so this can be reused as-is.
  await render(
    starSvg({ size: 1024, background: GREEN, starColor: CREAM, starScale: 0.5 }),
    1024,
    path.join(OUT_DIR, 'splash-icon.png'),
    { opaqueBackground: GREEN }
  );

  // Android adaptive icon: foreground content must sit within the inner
  // ~66% safe zone since masks (circle/squircle/rounded-square) crop the rest.
  await render(
    starSvg({ size: 512, background: null, starColor: CREAM, starScale: 0.42 }),
    512,
    path.join(OUT_DIR, 'android-icon-foreground.png')
  );
  await render(
    starSvg({ size: 512, background: GREEN, starColor: GREEN, starScale: 0 }),
    512,
    path.join(OUT_DIR, 'android-icon-background.png'),
    { opaqueBackground: GREEN }
  );
  // Android 13+ themed icon: single-color silhouette, OS applies its own tint.
  await render(
    starSvg({ size: 432, background: null, starColor: '#FFFFFF', starScale: 0.42 }),
    432,
    path.join(OUT_DIR, 'android-icon-monochrome.png')
  );

  await render(
    starSvg({ size: 48, background: GREEN, starColor: CREAM, starScale: 0.6 }),
    48,
    path.join(OUT_DIR, 'favicon.png'),
    { opaqueBackground: GREEN }
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
