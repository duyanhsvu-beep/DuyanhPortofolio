import portfolioData from '../content/portfolio.json';
import { PortfolioStoreData, Project } from '../types';

export const INITIAL_PORTFOLIO_DATA = portfolioData as PortfolioStoreData;
export const INITIAL_PROJECTS: Project[] = INITIAL_PORTFOLIO_DATA.projects;
