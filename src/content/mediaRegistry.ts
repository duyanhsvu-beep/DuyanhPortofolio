import publicMediaAssets from 'virtual:public-media';
import { MediaAssetItem } from '../types';

/**
 * Automatically discovers all images inside `src/assets/images/` via Vite.
 * Dropping a new image file into `src/assets/images/` or any image/video into
 * `public/media/` makes it immediately selectable in the Media Library without
 * writing any manual import statements.
 */
const discoveredImages = import.meta.glob<string>(
  '../assets/images/*.{png,jpg,jpeg,webp,avif}',
  { eager: true, import: 'default' }
);

const workspaceAssetUrlByFilename: Record<string, string> = {};

Object.entries(discoveredImages).forEach(([path, resolvedUrl]) => {
  const filename = path.split('/').pop();
  if (filename) {
    workspaceAssetUrlByFilename[filename] = resolvedUrl;
  }
});

const publicMediaRefByLowerPath: Record<string, string> = {};
publicMediaAssets.forEach((asset) => {
  publicMediaRefByLowerPath[asset.ref.toLowerCase()] = asset.ref;
});

/**
 * Resolves any media reference (`asset:<file>`, `local:<id>`, `/media/...`, or `https://...`)
 * into a browser-ready URL.
 */
export function resolveMediaRef(
  ref: string | undefined,
  localObjectUrls: Record<string, string> = {}
): string {
  if (!ref) return '';
  const trimmed = ref.trim();

  if (trimmed.startsWith('asset:')) {
    const filename = trimmed.slice('asset:'.length);
    return workspaceAssetUrlByFilename[filename] || '';
  }

  if (trimmed.startsWith('local:')) {
    const id = trimmed.slice('local:'.length);
    return localObjectUrls[id] || '';
  }

  if (trimmed.toLowerCase().startsWith('/media/')) {
    return publicMediaRefByLowerPath[trimmed.toLowerCase()] || trimmed;
  }

  return trimmed;
}

/**
 * Fetches the live `/public/media/` manifest (updated dynamically by Vite dev server
 * and generated at build time), falling back cleanly to the bundled list.
 */
export async function fetchLivePublicMediaAssets(): Promise<MediaAssetItem[]> {
  try {
    const res = await fetch('/__public-media-manifest.json', { cache: 'no-store' });
    if (!res.ok) return publicMediaAssets;
    const data = await res.json();
    if (Array.isArray(data)) {
      return data as MediaAssetItem[];
    }
  } catch {
    // Fallback cleanly to build-time scanned list
  }
  return publicMediaAssets;
}

/**
 * Lists all auto-discovered workspace media (`public/media/**` + `src/assets/images/*`)
 * for the Media Library, Project editor, and Hero Reel pickers.
 */
export function getWorkspaceMediaAssets(
  discoveredPublicMedia: MediaAssetItem[] = publicMediaAssets
): MediaAssetItem[] {
  const bundledAssets: MediaAssetItem[] = Object.keys(workspaceAssetUrlByFilename)
    .sort()
    .map((filename) => {
      const lower = filename.toLowerCase();
      const isPortrait = lower.includes('overmij') || lower.includes('section1');
      const isHero = lower.includes('hero_');
      return {
        id: `workspace-${filename}`,
        name: filename,
        kind: 'image',
        placement: isPortrait ? 'portrait' : isHero ? 'hero' : 'poster',
        ref: `asset:${filename}`,
        source: 'workspace',
      };
    });

  const seenRefs = new Set<string>();
  const combined: MediaAssetItem[] = [];

  for (const item of [...discoveredPublicMedia, ...bundledAssets]) {
    if (!seenRefs.has(item.ref)) {
      seenRefs.add(item.ref);
      combined.push(item);
    }
  }

  return combined;
}
