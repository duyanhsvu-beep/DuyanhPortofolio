import { MediaAssetItem } from '../types';

/**
 * Automatically discovers all images inside `src/assets/images/` via Vite.
 * Dropping a new image file into `src/assets/images/` makes it immediately
 * selectable in the Media Library without writing any import statements.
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

  return trimmed;
}

/**
 * Lists all auto-discovered workspace images for the Media Library picker.
 */
export function getWorkspaceMediaAssets(): MediaAssetItem[] {
  return Object.keys(workspaceAssetUrlByFilename)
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
}
