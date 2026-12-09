/* A rough "is this a weaker device?" check. On such devices the soft, glowy canvases draw at a lower
   resolution: the difference is invisible on blurred light, but it saves a lot of work per frame. */
const nav = typeof navigator !== 'undefined' ? navigator : {};
export const LOW = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4;
/** device pixel ratio, capped (lower cap on weaker devices) */
export const dprCap = (hi, lo = 1) => Math.min(devicePixelRatio || 1, LOW ? lo : hi);
