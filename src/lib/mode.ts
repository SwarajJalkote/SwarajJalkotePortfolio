/** Below this width the timeline is vertical and phones get the list layout. Keep in sync with list.css and timeline.css. */
export const NARROW_QUERY = '(max-width: 767px)';
/** Phones and portrait screens get the scrolling list layout instead of the cafe stage. */
export const LIST_QUERY = `${NARROW_QUERY}, (orientation: portrait)`;
/** A touch screen held upright: the cafe is a landscape picture, so these visitors get asked to turn the phone. */
export const ROTATE_QUERY = '(orientation: portrait) and (hover: none) and (pointer: coarse)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const isListMode = () => window.matchMedia(LIST_QUERY).matches;
export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
