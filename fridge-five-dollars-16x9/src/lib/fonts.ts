// Loads the two bundled fonts from public/fonts before the first frame renders. No network at render time.
import {continueRender, delayRender, staticFile} from 'remotion';

let started = false;
let ready = false;
let resolveReady: () => void = () => {};
// Resolves once both fonts are registered. Canvas layers wait for it so their first draw uses the right font.
export const fontsReady: Promise<void> = new Promise((r) => {
  resolveReady = r;
});
export const areFontsReady = () => ready;

export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('fonts');
  const faces = [
    new FontFace('Bricolage', `url(${staticFile('fonts/bricolage.woff2')}) format('woff2')`, {weight: '200 800', stretch: '75% 100%'}),
    new FontFace('Special Elite', `url(${staticFile('fonts/special-elite.woff2')}) format('woff2')`, {weight: '400'}),
    new FontFace('JetBrains Mono', `url(${staticFile('fonts/jetbrains-mono.woff2')}) format('woff2')`, {weight: '100 800'}),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => (document.fonts as unknown as {add: (x: FontFace) => void}).add(f));
      ready = true;
      resolveReady();
      continueRender(handle);
    })
    .catch((e) => {
      console.error('font load failed', e);
      ready = true;
      resolveReady();
      continueRender(handle);
    });
};
