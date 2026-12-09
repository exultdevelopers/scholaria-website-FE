import { luminance, mixRgb, rgbCss, smoothstep } from '../lib/utils.js';
import { sampleSky } from '../data/sky.js';

const rootStyle = document.documentElement.style;
const INK_LIGHT_SKY = [14, 26, 58]; // #0E1A3A
const INK_DARK_SKY = [244, 241, 255]; // #F4F1FF
const BRAND = [146, 17, 167]; // #9211A7
const BRAND_ON_DARK = [228, 200, 247]; // #E4C8F7

/**
 * Re-colour the interface for the current sky so text always contrasts with it.
 * `dark` runs 0 → 1 as the middle of the sky drops below 45–50 % luminance.
 */
export function applyTheme(progress) {
  const zenith = sampleSky('zenithRgb', progress);
  const horizon = sampleSky('horizonRgb', progress);
  const dark = smoothstep(0.5, 0.45, luminance(mixRgb(zenith, horizon, 0.45)));
  const ink = mixRgb(INK_LIGHT_SKY, INK_DARK_SKY, dark);

  rootStyle.setProperty('--ink', rgbCss(ink));
  rootStyle.setProperty(
    '--ink2',
    `rgba(${ink.map((v) => v | 0)},${(0.74 + dark * 0.04).toFixed(2)})`,
  );
  rootStyle.setProperty('--glass', `rgba(255,255,255,${(0.3 - dark * 0.23).toFixed(3)})`);
  rootStyle.setProperty('--gline', `rgba(255,255,255,${(0.6 - dark * 0.44).toFixed(3)})`);
  rootStyle.setProperty('--cloud', rgbCss(sampleSky('cloudRgb', progress)));
  rootStyle.setProperty('--brandc', rgbCss(mixRgb(BRAND, BRAND_ON_DARK, dark)));
  rootStyle.setProperty('--focus', dark > 0.5 ? '#8FD35A' : '#9211A7');
  rootStyle.background = rgbCss(horizon);
}
