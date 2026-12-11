export type ProjectCategory = 'Events' | 'Artists' | 'Brands';

export type VideoAspectRatio = '9:16' | '16:9';

export type VideoType = 'vimeo' | 'youtube' | 'linkedin' | 'mp4' | 'poster';

export type HeroSceneLayout = 'triptych' | 'widescreen';

export type PanelMotionPreset = 'drift-in' | 'drift-out' | 'pan-subtle';

export type MediaKind = 'image' | 'video';

export type MediaPlacement = 'poster' | 'hero' | 'project' | 'portrait';

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  client: string;
  year: string;
  location: string;
  description: string;
  fullDescription: string;
  /** Supports asset:<filename>, /media/..., local:<id>, or https://... */
  poster: string;
  /** Supports Vimeo, YouTube, LinkedIn, direct .mp4 CDN URL, /media/..., or local:<id> */
  videoUrl: string;
  watchUrl?: string;
  videoType: VideoType;
  aspectRatio: VideoAspectRatio;
  featuredInHero: boolean;
  heroDurationSec?: number;
  role: string;
  deliverables: string[];
  services: string[];
}

export interface HeroMediaPanel {
  id: string;
  credit: string;
  /** Optional override; falls back to linked project's poster when omitted */
  poster?: string;
  /** Optional override; falls back to linked project's videoUrl when omitted */
  videoUrl?: string;
  projectId?: string;
  motionPreset?: PanelMotionPreset;
}

export interface HeroScene {
  id: string;
  layout: HeroSceneLayout;
  credit: string;
  projectId?: string;
  durationMs: number;
  panels: HeroMediaPanel[];
}

export interface MediaAssetItem {
  id: string;
  name: string;
  kind: MediaKind;
  placement: MediaPlacement;
  /** Canonical reference string: asset:<file>, local:<id>, /media/..., or https://... */
  ref: string;
  aspectRatio?: VideoAspectRatio;
  sizeBytes?: number;
  source: 'workspace' | 'uploaded' | 'external';
  createdAt?: string;
}

export interface PortfolioStoreData {
  version: number;
  projects: Project[];
  heroReel: HeroScene[];
  externalMedia: MediaAssetItem[];
}

export interface ServiceOffering {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  relatedCategory: ProjectCategory;
}
