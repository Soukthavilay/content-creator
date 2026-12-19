// Fonts are bundled from npm (@fontsource), so renders never depend on a CDN.
import '@fontsource/noto-sans-lao/400.css';
import '@fontsource/noto-sans-lao/700.css';
import '@fontsource/noto-sans-lao/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import {continueRender, delayRender} from 'remotion';

let started = false;

// Hold the first frame until the web fonts are ready, so Lao text never renders in a fallback face.
export const waitForFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading fonts');
  const faces = [
    '700 40px "Noto Sans Lao"',
    '900 40px "Noto Sans Lao"',
    '400 40px "Noto Sans Lao"',
    '500 40px "JetBrains Mono"',
    '700 40px "JetBrains Mono"',
  ];
  Promise.all(faces.map((f) => document.fonts.load(f, 'ກຂຄ abc')))
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
};
