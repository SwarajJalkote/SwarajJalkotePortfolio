export type VideoVariant = 'hd' | 'uhd';

interface Conditions {
  stageCssWidth: number;
  dpr: number;
  saveData?: boolean;
  effectiveType?: string;
}

/** The 4K encodes are used from 1080p of device pixels upwards (they look cleaner even when downscaled). */
const UHD_MIN_DEVICE_PIXELS = 1920;

/** Picks the 4K encodes unless the screen is below 1080p or the connection cannot take them. */
export function pickVariant({
  stageCssWidth,
  dpr,
  saveData,
  effectiveType,
}: Conditions): VideoVariant {
  if (saveData) return 'hd';
  if (effectiveType && effectiveType !== '4g') return 'hd';
  return stageCssWidth * dpr >= UHD_MIN_DEVICE_PIXELS ? 'uhd' : 'hd';
}

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

export function currentVariant(stage: HTMLElement): VideoVariant {
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return pickVariant({
    stageCssWidth: stage.getBoundingClientRect().width,
    dpr: window.devicePixelRatio || 1,
    saveData: conn?.saveData,
    effectiveType: conn?.effectiveType,
  });
}
