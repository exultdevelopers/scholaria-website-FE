import { hexToRgb, lerp, mixRgb } from '../lib/utils.js';

/**
 * The eight sky stages, one per `[data-alt]` section in index.html, in page order.
 * zenith = top of the screen, horizon = bottom, cloud = cloud tint, cloudAlpha = cloud opacity.
 */
const STOPS = [
  { name: 'Dawn', zenith: '#9FC7F0', horizon: '#FCE3D2', cloud: '#FFF1E8', cloudAlpha: 0.95 },
  { name: 'Morning', zenith: '#6FB2F2', horizon: '#DFF1FF', cloud: '#FFFFFF', cloudAlpha: 0.95 },
  { name: 'Noon', zenith: '#3E8EEA', horizon: '#BFE3FF', cloud: '#FFFFFF', cloudAlpha: 0.9 },
  { name: 'Afternoon', zenith: '#3A73C9', horizon: '#F6E2B8', cloud: '#FFF8EC', cloudAlpha: 0.85 },
  { name: 'Golden hour', zenith: '#4B5FA8', horizon: '#F7B98B', cloud: '#FFDCC4', cloudAlpha: 0.8 },
  { name: 'Dusk', zenith: '#2B2D6B', horizon: '#C9789A', cloud: '#E7B2CC', cloudAlpha: 0.55 },
  { name: 'Twilight', zenith: '#121436', horizon: '#3B2C5E', cloud: '#6E62A0', cloudAlpha: 0.28 },
  { name: 'Night', zenith: '#000000', horizon: '#0B0E1F', cloud: '#2C2F52', cloudAlpha: 0.12 },
];

export const SKY_STOPS = STOPS.map((stop) => ({
  ...stop,
  zenithRgb: hexToRgb(stop.zenith),
  horizonRgb: hexToRgb(stop.horizon),
  cloudRgb: hexToRgb(stop.cloud),
}));

export const LAST_STOP = SKY_STOPS.length - 1;

/** Altitude shown on the altimeter for each stop. */
export const ALTITUDES = [
  { metres: 0, label: '0 m' },
  { metres: 500, label: '500 m' },
  { metres: 1200, label: '1.2 km' },
  { metres: 2000, label: '2 km' },
  { metres: 3500, label: '3.5 km' },
  { metres: 5000, label: '5 km' },
  { metres: 8000, label: '8 km' },
  { metres: 12000, label: '∞' },
];

/**
 * Value of a stop property at a fractional progress (0 … 7).
 * Works for colour arrays (mixed per channel) and plain numbers.
 */
export function sampleSky(key, progress) {
  const i = Math.min(LAST_STOP - 1, Math.floor(progress));
  const t = progress - i;
  const from = SKY_STOPS[i][key];
  const to = SKY_STOPS[i + 1][key];
  return Array.isArray(from) ? mixRgb(from, to, t) : lerp(from, to, t);
}
