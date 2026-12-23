import rawContent from './content.json';
import rawHotspots from './hotspots.json';
import { stripNotes } from './strip';
import type { Content, HotspotConfig } from './types';

export const content = stripNotes(rawContent) as unknown as Content;
export const hotspotConfig = stripNotes(rawHotspots) as unknown as HotspotConfig;
export type * from './types';
