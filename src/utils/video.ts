import { VideoType } from '../types';

export interface ParsedVideo {
  type: VideoType;
  embedUrl: string | null;
  heroBackgroundEmbedUrl: string | null;
  directWatchUrl: string | null;
}

/**
 * Automatically parses YouTube, Vimeo, LinkedIn, or direct MP4 URLs
 * into responsive embed URLs, muted background hero URLs, and direct watch links.
 */
export function parseVideoSource(rawUrl?: string, explicitType?: VideoType): ParsedVideo {
  const url = (rawUrl || '').trim();
  if (!url) {
    return { type: 'poster', embedUrl: null, heroBackgroundEmbedUrl: null, directWatchUrl: null };
  }

  // Direct MP4 / WebM / MOV / M4V / OGG local video URL
  if (
    explicitType === 'mp4' ||
    /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url) ||
    url.startsWith('blob:') ||
    url.startsWith('data:video')
  ) {
    return {
      type: 'mp4',
      embedUrl: url,
      heroBackgroundEmbedUrl: url,
      directWatchUrl: url,
    };
  }

  // Vimeo (supports vimeo.com/ID, vimeo.com/ID/HASH, player.vimeo.com/video/ID?h=HASH)
  const vimeoPlayerMatch = url.match(/player\.vimeo\.com\/video\/(\d+)(?:[^#]*?[?&]h=([a-zA-Z0-9]+))?/);
  const vimeoDirectMatch = url.match(/vimeo\.com\/(\d+)(?:\/([a-zA-Z0-9]+))?/);
  const vimeoMatch = vimeoPlayerMatch || vimeoDirectMatch;
  if (explicitType === 'vimeo' || vimeoMatch) {
    const id = vimeoMatch?.[1];
    const hash = vimeoMatch?.[2];
    if (id) {
      const hashParam = hash ? `h=${hash}&` : '';
      return {
        type: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${id}?${hashParam}title=0&byline=0&portrait=0&badge=0&autopause=0&dnt=1`,
        heroBackgroundEmbedUrl: `https://player.vimeo.com/video/${id}?${hashParam}background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1`,
        directWatchUrl: hash ? `https://vimeo.com/${id}/${hash}` : `https://vimeo.com/${id}`,
      };
    }
  }

  // YouTube (supports youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (explicitType === 'youtube' || ytMatch) {
    const id = ytMatch?.[1];
    if (id) {
      return {
        type: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`,
        heroBackgroundEmbedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3`,
        directWatchUrl: `https://www.youtube.com/watch?v=${id}`,
      };
    }
  }

  // LinkedIn (supports linkedin.com/embed/feed/update/URN or linkedin.com/feed/update/URN)
  const liMatch = url.match(/urn:li:(?:ugcPost|share|activity):\d+/);
  if (explicitType === 'linkedin' || liMatch) {
    const urn = liMatch?.[0];
    if (urn) {
      return {
        type: 'linkedin',
        embedUrl: `https://www.linkedin.com/embed/feed/update/${urn}?collapsed=1`,
        heroBackgroundEmbedUrl: null, // LinkedIn iframes do not support clean chromeless muted background autoplay
        directWatchUrl: `https://www.linkedin.com/feed/update/${urn}/`,
      };
    }
  }

  return {
    type: explicitType || 'poster',
    embedUrl: url,
    heroBackgroundEmbedUrl: null,
    directWatchUrl: url,
  };
}
