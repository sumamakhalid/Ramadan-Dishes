/**
 * Generates the Android app icons from:
 *   src/assets/images/app-icon.svg             (full icon, black background)
 *   src/assets/images/app-icon-foreground.svg  (Android adaptive foreground, transparent)
 *   src/assets/images/app-icon-monochrome.svg  (Android 13+ themed icon, transparent)
 * Replace those files with the final artwork (SVG or 1024px PNG) and run:
 *   node scripts/generate-app-icons.js
 */
const { Buffer } = require('buffer');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const full = path.join(root, 'src/assets/images/app-icon.svg');
const foreground = path.join(root, 'src/assets/images/app-icon-foreground.svg');
const monochrome = path.join(root, 'src/assets/images/app-icon-monochrome.svg');
const res = path.join(root, 'android/app/src/main/res');
const BACKGROUND = '#000000';

const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

async function png(input, size, output, { round = false } = {}) {
  let image = sharp(input, { density: 512 }).resize(size, size);
  if (round) {
    const mask = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`,
    );
    image = image.composite([{ input: mask, blend: 'dest-in' }]);
  }
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await image.png().toFile(output);
}

(async () => {
  for (const [name, scale] of Object.entries(densities)) {
    const dir = path.join(res, `mipmap-${name}`);
    await png(full, 48 * scale, path.join(dir, 'ic_launcher.png'));
    await png(full, 48 * scale, path.join(dir, 'ic_launcher_round.png'), { round: true });
    await png(foreground, 108 * scale, path.join(dir, 'ic_launcher_foreground.png'));
    await png(monochrome, 108 * scale, path.join(dir, 'ic_launcher_monochrome.png'));
  }

  const anydpi = path.join(res, 'mipmap-anydpi-v26');
  fs.mkdirSync(anydpi, { recursive: true });
  const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anydpi, 'ic_launcher.xml'), adaptive);
  fs.writeFileSync(path.join(anydpi, 'ic_launcher_round.xml'), adaptive);
  fs.writeFileSync(
    path.join(res, 'values/ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BACKGROUND}</color>\n</resources>\n`,
  );

  console.log('App icons generated.');
})();
