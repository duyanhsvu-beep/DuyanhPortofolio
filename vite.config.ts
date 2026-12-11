import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogg']);
const VIRTUAL_PUBLIC_MEDIA_ID = 'virtual:public-media';
const RESOLVED_VIRTUAL_PUBLIC_MEDIA_ID = '\0' + VIRTUAL_PUBLIC_MEDIA_ID;

interface DiscoveredPublicMedia {
  id: string;
  name: string;
  kind: 'image' | 'video';
  placement: 'poster' | 'hero' | 'project' | 'portrait';
  ref: string;
  sizeBytes: number;
  source: 'workspace';
}

function inferPublicMediaPlacement(
  relativePosixPath: string,
  kind: 'image' | 'video'
): 'poster' | 'hero' | 'project' | 'portrait' {
  const lower = relativePosixPath.toLowerCase();
  if (lower.startsWith('videos/hero/') || lower.includes('/hero/')) return 'hero';
  if (lower.startsWith('videos/projects/') || lower.startsWith('videos/')) return 'project';
  if (lower.startsWith('images/portraits/') || lower.includes('/portraits/')) return 'portrait';
  if (lower.startsWith('images/posters/') || lower.includes('/posters/')) return 'poster';
  return kind === 'video' ? 'project' : 'poster';
}

function scanPublicMediaDirectory(publicMediaRoot: string): DiscoveredPublicMedia[] {
  if (!fs.existsSync(publicMediaRoot)) return [];
  const results: DiscoveredPublicMedia[] = [];

  const walk = (dir: string) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
        continue;
      }
      if (!entry.isFile()) continue;

      const ext = path.extname(entry.name).toLowerCase();
      const isImage = IMAGE_EXTENSIONS.has(ext);
      const isVideo = VIDEO_EXTENSIONS.has(ext);
      if (!isImage && !isVideo) continue;

      const stat = fs.statSync(fullPath);
      const relPosix = path
        .relative(publicMediaRoot, fullPath)
        .split(path.sep)
        .join('/');
      const encodedRel = relPosix
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');
      const kind: 'image' | 'video' = isVideo ? 'video' : 'image';

      results.push({
        id: `public-${relPosix}`,
        name: entry.name,
        kind,
        placement: inferPublicMediaPlacement(relPosix, kind),
        ref: `/media/${encodedRel}`,
        sizeBytes: stat.size,
        source: 'workspace',
      });
    }
  };

  walk(publicMediaRoot);
  return results.sort((a, b) => a.ref.localeCompare(b.ref));
}

function publicMediaDiscoveryPlugin(): Plugin {
  const publicMediaRoot = path.resolve(__dirname, 'public/media');

  return {
    name: 'vuvisuals-public-media-discovery',
    resolveId(id) {
      if (id === VIRTUAL_PUBLIC_MEDIA_ID) {
        return RESOLVED_VIRTUAL_PUBLIC_MEDIA_ID;
      }
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_PUBLIC_MEDIA_ID) {
        const items = scanPublicMediaDirectory(publicMediaRoot);
        return `export default ${JSON.stringify(items)};`;
      }
      return null;
    },
    configureServer(server) {
      server.middlewares.use('/__public-media-manifest.json', (_req, res) => {
        const items = scanPublicMediaDirectory(publicMediaRoot);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(items));
      });
    },
    generateBundle() {
      const items = scanPublicMediaDirectory(publicMediaRoot);
      this.emitFile({
        type: 'asset',
        fileName: '__public-media-manifest.json',
        source: JSON.stringify(items, null, 2),
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), publicMediaDiscoveryPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
