/// <reference types="vite/client" />

declare module 'virtual:public-media' {
  import type { MediaAssetItem } from './types';
  const publicMedia: MediaAssetItem[];
  export default publicMedia;
}
