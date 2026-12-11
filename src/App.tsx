import { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import Header from './components/Header';
import Hero from './components/Hero';
import Projects, { PortfolioFilter } from './components/Projects';
import Services from './components/Services';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ProjectCaseModal from './components/ProjectCaseModal';
import ProjectManagerModal from './components/ProjectManagerModal';
import { INITIAL_PORTFOLIO_DATA } from './data/projects';
import {
  fetchLivePublicMediaAssets,
  getWorkspaceMediaAssets,
  resolveMediaRef,
} from './content/mediaRegistry';
import {
  deleteLocalMediaFile,
  loadAllLocalMedia,
  saveLocalMediaFile,
} from './utils/mediaStore';
import {
  HeroScene,
  MediaAssetItem,
  MediaPlacement,
  PortfolioStoreData,
  Project,
  ProjectCategory,
} from './types';

const STORAGE_KEY = 'vuvisuals_cms_store_v2';
const POSTER_MIGRATION_KEY = 'vuvisuals_poster_hero123_v1';

function matchRequestedPoster(project: Project): string | null {
  const normalizedTitle = (project.title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const normalizedClient = (project.client || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const combined = `${normalizedTitle} ${normalizedClient}`;

  if (
    normalizedTitle.includes('night craft') ||
    normalizedTitle.includes('nightcraft') ||
    (combined.includes('del') && combined.includes('night'))
  ) {
    return '/media/images/posters/Hero1.jpg';
  }
  if (normalizedTitle.includes('warehouse')) {
    return '/media/images/posters/Hero2.jpg';
  }
  if (normalizedTitle.includes('spanish heat') || normalizedTitle.includes('spanish')) {
    return '/media/images/posters/Hero3.jpg';
  }
  return null;
}

function loadStoredPortfolio(): PortfolioStoreData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioStoreData>;
    if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
      let projects = parsed.projects;
      const alreadyMigrated = window.localStorage.getItem(POSTER_MIGRATION_KEY) === '1';

      if (!alreadyMigrated) {
        let changed = false;
        projects = projects.map((project) => {
          const matchedPoster = matchRequestedPoster(project);
          if (matchedPoster && project.poster !== matchedPoster) {
            changed = true;
            return { ...project, poster: matchedPoster };
          }
          return project;
        });

        const updatedStore: PortfolioStoreData = {
          version: parsed.version || 1,
          projects,
          heroReel:
            Array.isArray(parsed.heroReel) && parsed.heroReel.length > 0
              ? parsed.heroReel
              : INITIAL_PORTFOLIO_DATA.heroReel,
          externalMedia: Array.isArray(parsed.externalMedia)
            ? parsed.externalMedia
            : INITIAL_PORTFOLIO_DATA.externalMedia,
        };

        try {
          if (changed) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStore));
          }
          window.localStorage.setItem(POSTER_MIGRATION_KEY, '1');
        } catch {
          // Ignore storage write errors
        }
        return updatedStore;
      }

      return {
        version: parsed.version || 1,
        projects,
        heroReel:
          Array.isArray(parsed.heroReel) && parsed.heroReel.length > 0
            ? parsed.heroReel
            : INITIAL_PORTFOLIO_DATA.heroReel,
        externalMedia: Array.isArray(parsed.externalMedia)
          ? parsed.externalMedia
          : INITIAL_PORTFOLIO_DATA.externalMedia,
      };
    }
  } catch {
    // Fallback cleanly to centralized portfolio.json
  }
  return INITIAL_PORTFOLIO_DATA;
}

export default function App() {
  const [store, setStore] = useState<PortfolioStoreData>(loadStoredPortfolio);
  const [localMedia, setLocalMedia] = useState<MediaAssetItem[]>([]);
  const [localObjectUrls, setLocalObjectUrls] = useState<Record<string, string>>({});
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [activeCategory, setActiveCategory] = useState<PortfolioFilter>('All');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [managerEditProject, setManagerEditProject] = useState<Project | null>(null);

  const [publicMedia, setPublicMedia] = useState<MediaAssetItem[] | undefined>(undefined);

  const refreshPublicMedia = useCallback(async () => {
    const latest = await fetchLivePublicMediaAssets();
    setPublicMedia(latest);
  }, []);

  useEffect(() => {
    void refreshPublicMedia();
  }, [refreshPublicMedia]);

  useEffect(() => {
    if (isManagerOpen) {
      void refreshPublicMedia();
    }
  }, [isManagerOpen, refreshPublicMedia]);

  const workspaceMedia = useMemo(() => getWorkspaceMediaAssets(publicMedia), [publicMedia]);

  // Load locally dropped images/videos from IndexedDB on startup
  useEffect(() => {
    let active = true;
    const urlsToRevoke: string[] = [];

    loadAllLocalMedia().then(({ items, objectUrls }) => {
      if (!active) {
        Object.values(objectUrls).forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      urlsToRevoke.push(...Object.values(objectUrls));
      setLocalMedia(items);
      setLocalObjectUrls(objectUrls);
    });

    return () => {
      active = false;
      urlsToRevoke.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const resolveUrl = useCallback(
    (ref?: string) => resolveMediaRef(ref, localObjectUrls),
    [localObjectUrls]
  );

  // Resolve all projects' media references into browser-ready URLs
  const resolvedProjects = useMemo<Project[]>(() => {
    return store.projects.map((p) => ({
      ...p,
      poster: resolveUrl(p.poster),
      videoUrl: resolveUrl(p.videoUrl),
    }));
  }, [store.projects, resolveUrl]);

  // Resolve Hero Reel scenes (inheriting poster/video from linked project when not overridden)
  const resolvedHeroScenes = useMemo<HeroScene[]>(() => {
    const projectMap = new Map<string, Project>(
      store.projects.map((p): [string, Project] => [p.id, p])
    );
    return store.heroReel.map((scene) => ({
      ...scene,
      panels: scene.panels.map((panel) => {
        const linked = panel.projectId ? projectMap.get(panel.projectId) : undefined;
        const rawPoster = panel.poster || linked?.poster || store.projects[0]?.poster || '';
        const rawVideo =
          panel.videoUrl !== undefined ? panel.videoUrl : linked?.videoUrl || '';
        return {
          ...panel,
          poster: resolveUrl(rawPoster),
          videoUrl: resolveUrl(rawVideo),
        };
      }),
    }));
  }, [store.heroReel, store.projects, resolveUrl]);

  const selectedProject =
    resolvedProjects.find((p) => p.id === selectedProjectId) || null;

  const handleUpdateStore = useCallback((nextStore: PortfolioStoreData) => {
    setStore(nextStore);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore));
    } catch {
      // Storage full or restricted — live state continues smoothly
    }
  }, []);

  const handleUploadFiles = useCallback(
    async (files: FileList | File[], placement: MediaPlacement): Promise<MediaAssetItem[]> => {
      const fileArray = Array.from(files);
      const uploadedItems: MediaAssetItem[] = [];
      const newUrls: Record<string, string> = {};

      for (const file of fileArray) {
        const { item, objectUrl } = await saveLocalMediaFile(file, placement);
        uploadedItems.push(item);
        newUrls[item.id] = objectUrl;
      }

      if (uploadedItems.length > 0) {
        setLocalMedia((prev) => [...uploadedItems, ...prev]);
        setLocalObjectUrls((prev) => ({ ...prev, ...newUrls }));
      }
      return uploadedItems;
    },
    []
  );

  const handleDeleteLocalMedia = useCallback(async (id: string) => {
    await deleteLocalMediaFile(id);
    setLocalMedia((prev) => prev.filter((item) => item.id !== id));
    setLocalObjectUrls((prev) => {
      const next = { ...prev };
      if (next[id]) {
        URL.revokeObjectURL(next[id]);
        delete next[id];
      }
      return next;
    });
  }, []);

  const handleResetDefaults = useCallback(() => {
    setStore(INITIAL_PORTFOLIO_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Support shareable hash URLs for individual project cases (#project/<id>)
  useEffect(() => {
    const syncFromHash = () => {
      const match = window.location.hash.match(/^#project\/(.+)$/);
      if (match) {
        const targetId = decodeURIComponent(match[1]);
        setSelectedProjectId(targetId);
      } else {
        setSelectedProjectId(null);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const openProjectCase = useCallback((project: Project) => {
    setSelectedProjectId(project.id);
    if (window.location.hash !== `#project/${project.id}`) {
      window.history.replaceState(null, '', `#project/${project.id}`);
    }
  }, []);

  const closeProjectCase = useCallback(() => {
    setSelectedProjectId(null);
    if (window.location.hash.startsWith('#project/')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  // Scroll spy for active nav section
  useEffect(() => {
    const sections = ['hero', 'portfolio', 'services', 'about', 'contact'];
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 220;
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = useCallback(
    (id: string) => {
      if (selectedProjectId) {
        closeProjectCase();
      }
      if (id === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [selectedProjectId, closeProjectCase]
  );

  const handleSelectServiceCategory = useCallback((category: ProjectCategory) => {
    setActiveCategory(category);
    const el = document.getElementById('portfolio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleInquireService = useCallback(() => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const openManager = useCallback(
    (projectToEdit?: Project) => {
      setSelectedProjectId(null);
      // Pass raw un-resolved project from store so references stay canonical (asset:, local:, etc.)
      const rawProject = projectToEdit
        ? store.projects.find((p) => p.id === projectToEdit.id) || null
        : null;
      setManagerEditProject(rawProject);
      setIsManagerOpen(true);
    },
    [store.projects]
  );

  return (
    <div className="relative min-h-screen w-full bg-[#060606] text-[#F5F5F5] font-sans overflow-x-hidden">
      <Header activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="relative flex flex-col w-full">
        <Hero
          projects={resolvedProjects}
          scenes={resolvedHeroScenes}
          onSelectProject={openProjectCase}
          onExplorePortfolio={() => handleNavigate('portfolio')}
        />

        <Projects
          projects={resolvedProjects}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onSelectProject={openProjectCase}
          onOpenManager={() => openManager()}
        />

        <Services
          onSelectCategory={handleSelectServiceCategory}
          onInquireService={handleInquireService}
        />

        <About />

        <Contact />
      </main>

      <Footer onOpenManager={() => openManager()} />

      <AnimatePresence>
        {selectedProject && (
          <ProjectCaseModal
            project={selectedProject}
            allProjects={resolvedProjects}
            onClose={closeProjectCase}
            onSelectProject={openProjectCase}
            onEditProject={(p) => openManager(p)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isManagerOpen && (
          <ProjectManagerModal
            store={store}
            workspaceMedia={workspaceMedia}
            localMedia={localMedia}
            resolveUrl={resolveUrl}
            initialEditProject={managerEditProject}
            onUpdateStore={handleUpdateStore}
            onUploadFiles={handleUploadFiles}
            onDeleteLocalMedia={handleDeleteLocalMedia}
            onRefreshWorkspaceMedia={refreshPublicMedia}
            onResetDefaults={handleResetDefaults}
            onClose={() => {
              setIsManagerOpen(false);
              setManagerEditProject(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
