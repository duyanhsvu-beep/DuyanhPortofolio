import portfolioData from '../content/portfolio.json';
import { HeroScene, HeroMediaPanel, HeroSceneLayout, PanelMotionPreset, PortfolioStoreData } from '../types';

export type { HeroScene, HeroMediaPanel, HeroSceneLayout, PanelMotionPreset };

export const HERO_SCENES: HeroScene[] = (portfolioData as PortfolioStoreData).heroReel;
