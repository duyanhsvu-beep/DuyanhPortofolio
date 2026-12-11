import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Plus,
  Trash2,
  Pencil,
  Star,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  RotateCcw,
  Film,
  Image as ImageIcon,
  Columns3,
  Maximize2,
  Link as LinkIcon,
  FolderOpen,
  RefreshCw,
} from 'lucide-react';
import {
  HeroScene,
  HeroSceneLayout,
  MediaAssetItem,
  MediaPlacement,
  PanelMotionPreset,
  PortfolioStoreData,
  Project,
  ProjectCategory,
  VideoAspectRatio,
} from '../types';
import { parseVideoSource } from '../utils/video';
import { formatFileSize } from '../utils/mediaStore';

interface ProjectManagerModalProps {
  store: PortfolioStoreData;
  workspaceMedia: MediaAssetItem[];
  localMedia: MediaAssetItem[];
  resolveUrl: (ref?: string) => string;
  initialEditProject?: Project | null;
  onUpdateStore: (nextStore: PortfolioStoreData) => void;
  onUploadFiles: (files: FileList | File[], placement: MediaPlacement) => Promise<MediaAssetItem[]>;
  onDeleteLocalMedia: (id: string) => Promise<void>;
  onRefreshWorkspaceMedia?: () => Promise<void>;
  onResetDefaults: () => void;
  onClose: () => void;
}

type ManagerTab = 'projects' | 'hero' | 'media';

const CATEGORIES: ProjectCategory[] = ['Events', 'Artists', 'Brands'];

interface ProjectFormState {
  id: string;
  title: string;
  category: ProjectCategory;
  client: string;
  year: string;
  location: string;
  description: string;
  fullDescription: string;
  poster: string;
  videoUrl: string;
  aspectRatio: VideoAspectRatio;
  featuredInHero: boolean;
  role: string;
  deliverablesText: string;
}

const createEmptyForm = (): ProjectFormState => ({
  id: '',
  title: '',
  category: 'Events',
  client: '',
  year: String(new Date().getFullYear()),
  location: 'Breda',
  description: '',
  fullDescription: '',
  poster: '',
  videoUrl: '',
  aspectRatio: '9:16',
  featuredInHero: true,
  role: 'Videographer & Editor',
  deliverablesText: '9:16 Social Reel, Aftermovie',
});

const projectToForm = (p: Project): ProjectFormState => ({
  id: p.id,
  title: p.title,
  category: p.category,
  client: p.client,
  year: p.year,
  location: p.location,
  description: p.description,
  fullDescription: p.fullDescription,
  poster: p.poster,
  videoUrl: p.videoUrl,
  aspectRatio: p.aspectRatio,
  featuredInHero: p.featuredInHero,
  role: p.role,
  deliverablesText: p.deliverables.join(', '),
});

export default function ProjectManagerModal({
  store,
  workspaceMedia,
  localMedia,
  resolveUrl,
  initialEditProject,
  onUpdateStore,
  onUploadFiles,
  onDeleteLocalMedia,
  onRefreshWorkspaceMedia,
  onResetDefaults,
  onClose,
}: ProjectManagerModalProps) {
  const [activeTab, setActiveTab] = useState<ManagerTab>('projects');
  const [editingId, setEditingId] = useState<string | 'new' | null>(
    initialEditProject ? initialEditProject.id : null
  );
  const [form, setForm] = useState<ProjectFormState>(
    initialEditProject ? projectToForm(initialEditProject) : createEmptyForm()
  );

  // Media Library state
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video'>('all');
  const [uploadPlacement, setUploadPlacement] = useState<MediaPlacement>('poster');
  const [isDragging, setIsDragging] = useState(false);
  const [extMediaName, setExtMediaName] = useState('');
  const [extMediaUrl, setExtMediaUrl] = useState('');
  const [extMediaRatio, setExtMediaRatio] = useState<VideoAspectRatio>('9:16');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const allMedia = useMemo(
    () => [...localMedia, ...store.externalMedia, ...workspaceMedia],
    [localMedia, store.externalMedia, workspaceMedia]
  );

  const imageAssets = useMemo(
    () => allMedia.filter((m) => m.kind === 'image'),
    [allMedia]
  );

  const videoAssets = useMemo(
    () => allMedia.filter((m) => m.kind === 'video'),
    [allMedia]
  );

  const filteredMedia = useMemo(() => {
    if (mediaFilter === 'all') return allMedia;
    return allMedia.filter((m) => m.kind === mediaFilter);
  }, [allMedia, mediaFilter]);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 2800);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  // --- PROJECT ACTIONS ---

  const startNew = () => {
    setForm(createEmptyForm());
    setEditingId('new');
    setActiveTab('projects');
  };

  const startEdit = (project: Project) => {
    setForm(projectToForm(project));
    setEditingId(project.id);
    setActiveTab('projects');
  };

  const syncProjectIntoHero = (
    project: Project,
    currentHero: HeroScene[]
  ): HeroScene[] => {
    const alreadyReferenced = currentHero.some(
      (scene) =>
        scene.projectId === project.id ||
        scene.panels.some((panel) => panel.projectId === project.id)
    );
    if (!project.featuredInHero || alreadyReferenced) {
      return currentHero;
    }

    // Automatically append a matching hero scene when newly marked featured
    const newScene: HeroScene =
      project.aspectRatio === '9:16'
        ? {
            id: `hero-${project.id}-${Date.now().toString().slice(-4)}`,
            layout: 'triptych',
            credit: project.client || project.title,
            projectId: project.id,
            durationMs: 8500,
            panels: [
              {
                id: `p-l-${Date.now()}`,
                credit: project.title,
                projectId: project.id,
                motionPreset: 'drift-in',
              },
              {
                id: `p-c-${Date.now() + 1}`,
                credit: project.title,
                projectId: project.id,
                motionPreset: 'drift-out',
              },
              {
                id: `p-r-${Date.now() + 2}`,
                credit: project.title,
                projectId: project.id,
                motionPreset: 'pan-subtle',
              },
            ],
          }
        : {
            id: `hero-${project.id}-${Date.now().toString().slice(-4)}`,
            layout: 'widescreen',
            credit: project.client || project.title,
            projectId: project.id,
            durationMs: 8500,
            panels: [
              {
                id: `p-w-${Date.now()}`,
                credit: project.title,
                projectId: project.id,
                motionPreset: 'drift-in',
              },
            ],
          };

    return [...currentHero, newScene];
  };

  const handleToggleFeatured = (id: string) => {
    let toggledProject: Project | undefined;
    const nextProjects = store.projects.map((p) => {
      if (p.id !== id) return p;
      toggledProject = { ...p, featuredInHero: !p.featuredInHero };
      return toggledProject;
    });

    let nextHero = store.heroReel;
    if (toggledProject) {
      if (toggledProject.featuredInHero) {
        nextHero = syncProjectIntoHero(toggledProject, store.heroReel);
        flashStatus(`Added "${toggledProject.title}" to Hero Reel`);
      } else {
        // Remove standalone scenes exclusively for this project
        const filtered = store.heroReel.filter(
          (scene) =>
            !(
              scene.projectId === toggledProject!.id &&
              scene.panels.every((p) => p.projectId === toggledProject!.id)
            )
        );
        nextHero = filtered.length > 0 ? filtered : store.heroReel;
        flashStatus(`Removed "${toggledProject.title}" from featured`);
      }
    }

    onUpdateStore({ ...store, projects: nextProjects, heroReel: nextHero });
  };

  const handleMoveProject = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= store.projects.length) return;
    const copy = [...store.projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onUpdateStore({ ...store, projects: copy });
  };

  const handleDeleteProject = (id: string) => {
    const nextProjects = store.projects.filter((p) => p.id !== id);
    const nextHero = store.heroReel.filter(
      (scene) =>
        !(
          scene.projectId === id &&
          scene.panels.every((panel) => panel.projectId === id)
        )
    );
    onUpdateStore({
      ...store,
      projects: nextProjects,
      heroReel: nextHero.length > 0 ? nextHero : store.heroReel,
    });
    if (editingId === id) setEditingId(null);
    flashStatus('Project removed');
  };

  const handleInlineFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'poster' | 'videoUrl'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const placement: MediaPlacement = field === 'poster' ? 'poster' : 'project';
    const uploaded = await onUploadFiles(files, placement);
    if (uploaded[0]) {
      setForm((prev) => ({ ...prev, [field]: uploaded[0].ref }));
      flashStatus(`Uploaded ${uploaded[0].name}`);
    }
    e.target.value = '';
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedForParse = resolveUrl(form.videoUrl);
    const parsed = parseVideoSource(resolvedForParse);
    const slugBase = form.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const deliverables = form.deliverablesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextProject: Project = {
      id:
        editingId === 'new'
          ? `${slugBase || 'project'}-${Date.now().toString().slice(-4)}`
          : form.id,
      title: form.title.trim(),
      category: form.category,
      client: form.client.trim() || 'VUVISUALS',
      year: form.year.trim() || String(new Date().getFullYear()),
      location: form.location.trim() || 'Netherlands',
      description: form.description.trim(),
      fullDescription: form.fullDescription.trim() || form.description.trim(),
      poster: form.poster.trim() || store.projects[0]?.poster || '',
      videoUrl: form.videoUrl.trim(),
      watchUrl:
        form.videoUrl.startsWith('http')
          ? parsed.directWatchUrl || form.videoUrl.trim()
          : undefined,
      videoType: form.videoUrl.startsWith('local:') ? 'mp4' : parsed.type,
      aspectRatio: form.aspectRatio,
      featuredInHero: form.featuredInHero,
      heroDurationSec: 9,
      role: form.role.trim() || 'Videographer & Editor',
      deliverables: deliverables.length > 0 ? deliverables : ['Video Production'],
      services: [form.category],
    };

    const nextProjects =
      editingId === 'new'
        ? [nextProject, ...store.projects]
        : store.projects.map((p) => (p.id === nextProject.id ? nextProject : p));

    const nextHero = syncProjectIntoHero(nextProject, store.heroReel);

    onUpdateStore({ ...store, projects: nextProjects, heroReel: nextHero });
    setEditingId(null);
    flashStatus(`Saved "${nextProject.title}"`);
  };

  // --- HERO REEL ACTIONS ---

  const handleAddHeroScene = (layout: HeroSceneLayout) => {
    const verticalProjects = store.projects.filter((p) => p.aspectRatio === '9:16');
    const horizontalProjects = store.projects.filter((p) => p.aspectRatio === '16:9');
    const fallbackProject = store.projects[0];

    const now = Date.now();
    const newScene: HeroScene =
      layout === 'triptych'
        ? {
            id: `hero-triptych-${now.toString().slice(-5)}`,
            layout: 'triptych',
            credit: verticalProjects[0]?.client || fallbackProject?.title || 'New Triptych',
            projectId: verticalProjects[0]?.id || fallbackProject?.id,
            durationMs: 8500,
            panels: [0, 1, 2].map((i) => {
              const proj =
                verticalProjects[i % Math.max(verticalProjects.length, 1)] || fallbackProject;
              const presets: PanelMotionPreset[] = ['drift-in', 'drift-out', 'pan-subtle'];
              return {
                id: `panel-${now}-${i}`,
                credit: proj?.title || `Panel ${i + 1}`,
                projectId: proj?.id,
                motionPreset: presets[i],
              };
            }),
          }
        : {
            id: `hero-wide-${now.toString().slice(-5)}`,
            layout: 'widescreen',
            credit: horizontalProjects[0]?.title || fallbackProject?.title || 'Widescreen Reel',
            projectId: horizontalProjects[0]?.id || fallbackProject?.id,
            durationMs: 8500,
            panels: [
              {
                id: `panel-${now}-w`,
                credit: horizontalProjects[0]?.title || fallbackProject?.title || 'Main',
                projectId: horizontalProjects[0]?.id || fallbackProject?.id,
                motionPreset: 'drift-in',
              },
            ],
          };

    onUpdateStore({ ...store, heroReel: [...store.heroReel, newScene] });
    flashStatus(
      layout === 'triptych' ? 'Added 3-vertical triptych scene' : 'Added widescreen hero scene'
    );
  };

  const handleMoveHeroScene = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= store.heroReel.length) return;
    const copy = [...store.heroReel];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onUpdateStore({ ...store, heroReel: copy });
  };

  const handleDeleteHeroScene = (id: string) => {
    if (store.heroReel.length <= 1) {
      flashStatus('Keep at least one active hero scene');
      return;
    }
    onUpdateStore({
      ...store,
      heroReel: store.heroReel.filter((s) => s.id !== id),
    });
    flashStatus('Removed hero scene');
  };

  const handleUpdateHeroScene = (id: string, patch: Partial<HeroScene>) => {
    onUpdateStore({
      ...store,
      heroReel: store.heroReel.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const handleUpdateHeroPanel = (
    sceneId: string,
    panelIndex: number,
    patch: Partial<{ projectId?: string; poster?: string; videoUrl?: string; credit: string }>
  ) => {
    onUpdateStore({
      ...store,
      heroReel: store.heroReel.map((scene) => {
        if (scene.id !== sceneId) return scene;
        const nextPanels = scene.panels.map((panel, idx) =>
          idx === panelIndex ? { ...panel, ...patch } : panel
        );
        // Update scene-level linked project when main/center panel changes
        const leadPanel = scene.layout === 'triptych' ? nextPanels[1] : nextPanels[0];
        return {
          ...scene,
          projectId: leadPanel?.projectId || scene.projectId,
          panels: nextPanels,
        };
      }),
    });
  };

  // --- MEDIA LIBRARY ACTIONS ---

  const handleDropZone = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const added = await onUploadFiles(e.dataTransfer.files, uploadPlacement);
      if (added.length > 0) {
        flashStatus(`Added ${added.length} file${added.length > 1 ? 's' : ''} to Media Library`);
      }
    }
  };

  const handleBrowseUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const added = await onUploadFiles(e.target.files, uploadPlacement);
      if (added.length > 0) {
        flashStatus(`Added ${added.length} file${added.length > 1 ? 's' : ''} to Media Library`);
      }
      e.target.value = '';
    }
  };

  const handleAddExternalMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extMediaUrl.trim()) return;
    const item: MediaAssetItem = {
      id: `ext-${Date.now().toString().slice(-6)}`,
      name: extMediaName.trim() || extMediaUrl.trim().slice(0, 40),
      kind: 'video',
      placement: 'hero',
      ref: extMediaUrl.trim(),
      aspectRatio: extMediaRatio,
      source: 'external',
      createdAt: new Date().toISOString(),
    };
    onUpdateStore({
      ...store,
      externalMedia: [item, ...store.externalMedia],
    });
    setExtMediaName('');
    setExtMediaUrl('');
    flashStatus('Saved hosted video URL');
  };

  const handleDeleteExternalMedia = (id: string) => {
    onUpdateStore({
      ...store,
      externalMedia: store.externalMedia.filter((m) => m.id !== id),
    });
  };

  // --- EXPORT / IMPORT PORTFOLIO.JSON ---

  const handleDownloadJson = () => {
    const jsonText = JSON.stringify(store, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'portfolio.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    flashStatus('Downloaded portfolio.json — drop into src/content/portfolio.json to publish');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioStoreData;
        if (Array.isArray(parsed.projects) && Array.isArray(parsed.heroReel)) {
          onUpdateStore({
            version: parsed.version || 1,
            projects: parsed.projects,
            heroReel: parsed.heroReel,
            externalMedia: Array.isArray(parsed.externalMedia)
              ? parsed.externalMedia
              : store.externalMedia,
          });
          flashStatus('Imported portfolio.json successfully');
        }
      } catch {
        flashStatus('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resolvePanelPreview = (panel: HeroScene['panels'][number]): string => {
    if (panel.poster) return resolveUrl(panel.poster);
    const linked = store.projects.find((p) => p.id === panel.projectId);
    return resolveUrl(linked?.poster);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-[#060606]/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cms-title"
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex h-full w-full max-w-3xl flex-col bg-[#0B0B0B] border-l border-white/10"
      >
        {/* Top Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 id="cms-title" className="font-display text-xl font-semibold text-[#F5F5F5]">
              Portfolio &amp; Media Manager
            </h2>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              {store.projects.length} projects · {store.heroReel.length} hero scenes · {allMedia.length} media assets
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close manager"
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 text-[#F5F5F5] hover:border-white/45 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-3 bg-[#080808]">
          <div role="tablist" className="inline-flex items-center gap-1 rounded-sm bg-[#0D0D0D] p-1 border border-white/10">
            {(
              [
                { id: 'projects', label: 'Projects' },
                { id: 'hero', label: 'Hero Reel' },
                { id: 'media', label: 'Media Library' },
              ] as { id: ManagerTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'projects') setEditingId(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F5F5F5] text-[#060606]'
                      : 'text-[#BFBFBF] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {statusMessage && (
            <span className="truncate text-xs text-white/85">{statusMessage}</span>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* ================= TAB 1: PROJECTS ================= */}
          {activeTab === 'projects' &&
            (editingId ? (
              <form onSubmit={handleSaveForm} className="space-y-5">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <h3 className="font-display text-lg font-medium text-[#F5F5F5]">
                    {editingId === 'new' ? 'Add new project' : 'Edit project'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-xs text-[#8A8A8A] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#BFBFBF] mb-1.5">Project title *</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. Awakenings Aftermovie"
                      className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#BFBFBF] mb-1.5">
                      Client, artist or event *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.client}
                      onChange={(e) => setForm({ ...form, client: e.target.value })}
                      placeholder="e.g. Wijnfestival Ontkurkt"
                      className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-[#BFBFBF] mb-1.5">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value as ProjectCategory })
                      }
                      className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BFBFBF] mb-1.5">Year</label>
                    <input
                      type="text"
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                      placeholder="2026"
                      className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] font-mono-tabular focus:border-white/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#BFBFBF] mb-1.5">Location</label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="Breda"
                      className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Aspect Ratio & Featured Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs text-[#BFBFBF] mb-1.5">Video aspect ratio</span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['9:16', '16:9'] as VideoAspectRatio[]).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => setForm({ ...form, aspectRatio: ratio })}
                          className={`py-2 px-3 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                            form.aspectRatio === ratio
                              ? 'bg-[#F5F5F5] text-[#060606] border-[#F5F5F5]'
                              : 'bg-[#060606] text-[#BFBFBF] border-white/15 hover:border-white/40'
                          }`}
                        >
                          {ratio === '9:16' ? '9:16 Vertical' : '16:9 Widescreen'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-end">
                    <label className="flex w-full items-center gap-3 rounded-sm bg-[#060606] border border-white/15 px-3.5 py-2 text-xs text-[#F5F5F5] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.featuredInHero}
                        onChange={(e) => setForm({ ...form, featuredInHero: e.target.checked })}
                        className="h-4 w-4 accent-white"
                      />
                      <span>Featured in homepage hero</span>
                    </label>
                  </div>
                </div>

                {/* Main Video Selector + Upload + Hosted URL */}
                <div className="space-y-2">
                  <label className="block text-xs text-[#BFBFBF]">
                    Main video (Vimeo, YouTube, CDN .mp4, /media/videos/... or upload MP4)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.videoUrl}
                      onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                      placeholder="https://vimeo.com/... or /media/videos/hero/clip.mp4"
                      className="flex-1 rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-white/50 cursor-pointer whitespace-nowrap shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload MP4</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => handleInlineFileUpload(e, 'videoUrl')}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {videoAssets.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setForm({ ...form, videoUrl: e.target.value });
                      }}
                      className="w-full rounded-sm bg-[#080808] border border-white/10 px-3 py-1.5 text-xs text-[#8A8A8A] focus:border-white/40 focus:outline-none"
                    >
                      <option value="">Pick a video from Media Library...</option>
                      {videoAssets.map((v) => (
                        <option key={v.id} value={v.ref}>
                          {v.name} ({v.source})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Thumbnail / Poster Selector + Upload + Visual Strip */}
                <div className="space-y-2.5">
                  <label className="block text-xs text-[#BFBFBF]">
                    Thumbnail / poster image (URL, /media/images/posters/... or upload)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.poster}
                      onChange={(e) => setForm({ ...form, poster: e.target.value })}
                      placeholder="asset:Ontkurkt.jpg or /media/images/posters/my-poster.jpg"
                      className="flex-1 rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-white/50 cursor-pointer whitespace-nowrap shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleInlineFileUpload(e, 'poster')}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Quick Visual Poster Picker from Media Library */}
                  {imageAssets.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                      {imageAssets.map((img) => {
                        const selected = form.poster === img.ref;
                        const thumbSrc = resolveUrl(img.ref);
                        return (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => setForm({ ...form, poster: img.ref })}
                            title={img.name}
                            className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-sm border bg-[#060606] transition-all cursor-pointer ${
                              selected
                                ? 'border-white ring-1 ring-white'
                                : 'border-white/15 opacity-70 hover:opacity-100'
                            }`}
                          >
                            {thumbSrc && (
                              <img
                                src={thumbSrc}
                                alt={img.name}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-[#BFBFBF] mb-1.5">Short description *</label>
                  <textarea
                    rows={2}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Concise overview displayed on the portfolio card..."
                    className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#BFBFBF] mb-1.5">
                    Full project description
                  </label>
                  <textarea
                    rows={3}
                    value={form.fullDescription}
                    onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                    placeholder="Optional detailed story shown inside the project case view..."
                    className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#BFBFBF] mb-1.5">Role</label>
                    <input
                      type="text"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      placeholder="Camera, Editing & Color Grading"
                      className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#BFBFBF] mb-1.5">
                      Deliverables (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={form.deliverablesText}
                      onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                      placeholder="9:16 Aftermovie, Social Reels"
                      className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-sm text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-sm border border-white/15 px-4 py-2.5 text-xs font-medium text-[#BFBFBF] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-sm bg-[#F5F5F5] px-5 py-2.5 text-xs font-semibold text-[#060606] hover:bg-white transition-colors cursor-pointer"
                  >
                    Save project
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={startNew}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#F5F5F5] px-4 py-2.5 text-xs font-semibold text-[#060606] hover:bg-white transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add project</span>
                  </button>
                  <span className="text-xs text-[#8A8A8A]">
                    Star toggles featured hero status
                  </span>
                </div>

                <div className="divide-y divide-white/10 border-t border-b border-white/10">
                  {store.projects.map((project, index) => {
                    const thumbSrc = resolveUrl(project.poster);
                    return (
                    <div key={project.id} className="flex items-center gap-4 py-4">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-[#060606] border border-white/10">
                        {thumbSrc && (
                          <img
                            src={thumbSrc}
                            alt={project.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-[#8A8A8A]">
                          <span className="text-white font-medium">{project.category}</span>
                          <span>·</span>
                          <span className="font-mono-tabular">{project.aspectRatio}</span>
                          <span>·</span>
                          <span className="font-mono-tabular">{project.year}</span>
                          {project.location && (
                            <>
                              <span>·</span>
                              <span>{project.location}</span>
                            </>
                          )}
                        </div>
                        <p className="truncate font-display text-sm font-semibold text-[#F5F5F5]">
                          {project.title}
                        </p>
                        <p className="truncate text-xs text-[#8A8A8A]">{project.client}</p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(project.id)}
                          title={
                            project.featuredInHero
                              ? 'Featured in hero (click to toggle)'
                              : 'Not featured in hero (click to feature)'
                          }
                          className={`flex h-9 w-9 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                            project.featuredInHero
                              ? 'border-white/50 bg-white/10 text-white'
                              : 'border-white/10 text-[#8A8A8A] hover:text-white'
                          }`}
                        >
                          <Star
                            className={`h-4 w-4 ${project.featuredInHero ? 'fill-current' : ''}`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleMoveProject(index, -1)}
                          disabled={index === 0}
                          aria-label="Move project up"
                          className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/10 text-[#8A8A8A] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleMoveProject(index, 1)}
                          disabled={index === store.projects.length - 1}
                          aria-label="Move project down"
                          className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/10 text-[#8A8A8A] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => startEdit(project)}
                          aria-label={`Edit ${project.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/10 text-[#BFBFBF] hover:border-white/40 hover:text-white cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteProject(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/10 text-[#8A8A8A] hover:border-white/50 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            ))}

          {/* ================= TAB 2: HERO REEL ================= */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddHeroScene('triptych')}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#F5F5F5] px-4 py-2.5 text-xs font-semibold text-[#060606] hover:bg-white transition-colors cursor-pointer"
                  >
                    <Columns3 className="h-3.5 w-3.5" />
                    <span>Add 3-vertical scene</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddHeroScene('widescreen')}
                    className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-4 py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-white/50 transition-colors cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Add widescreen scene</span>
                  </button>
                </div>

                <span className="text-xs text-[#8A8A8A]">
                  Plays top to bottom on loop
                </span>
              </div>

              <div className="space-y-4">
                {store.heroReel.map((scene, sceneIdx) => (
                  <div
                    key={scene.id}
                    className="rounded-md bg-[#080808] border border-white/10 p-4 space-y-4"
                  >
                    {/* Scene Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular text-xs text-white">
                          {String(sceneIdx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs text-[#BFBFBF]">
                          {scene.layout === 'triptych'
                            ? '3 Vertical Side-by-Side (9:16)'
                            : 'Full-Bleed Widescreen (16:9)'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveHeroScene(sceneIdx, -1)}
                          disabled={sceneIdx === 0}
                          aria-label="Move scene earlier"
                          className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/10 text-[#8A8A8A] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveHeroScene(sceneIdx, 1)}
                          disabled={sceneIdx === store.heroReel.length - 1}
                          aria-label="Move scene later"
                          className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/10 text-[#8A8A8A] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHeroScene(scene.id)}
                          aria-label="Remove scene"
                          className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/10 text-[#8A8A8A] hover:border-white/50 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Scene Credit & Duration */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-[#8A8A8A] mb-1">
                          Corner project credit
                        </label>
                        <input
                          type="text"
                          value={scene.credit}
                          onChange={(e) =>
                            handleUpdateHeroScene(scene.id, { credit: e.target.value })
                          }
                          className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-1.5 text-xs text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#8A8A8A] mb-1">
                          Duration (seconds)
                        </label>
                        <input
                          type="number"
                          min={4}
                          max={20}
                          value={Math.round(scene.durationMs / 1000)}
                          onChange={(e) =>
                            handleUpdateHeroScene(scene.id, {
                              durationMs: Math.max(4, Number(e.target.value) || 8) * 1000,
                            })
                          }
                          className="w-full rounded-sm bg-[#060606] border border-white/15 px-3 py-1.5 text-xs text-[#F5F5F5] font-mono-tabular focus:border-white/60 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Panel Slots (3 columns for triptych, 1 column for widescreen) */}
                    <div
                      className={`grid gap-3 ${
                        scene.layout === 'triptych'
                          ? 'grid-cols-1 sm:grid-cols-3'
                          : 'grid-cols-1'
                      }`}
                    >
                      {scene.panels.map((panel, pIdx) => {
                        const slotLabel =
                          scene.layout === 'triptych'
                            ? ['Left panel', 'Center panel', 'Right panel'][pIdx]
                            : 'Main background';
                        const previewSrc = resolvePanelPreview(panel);

                        return (
                          <div
                            key={panel.id}
                            className="rounded-sm bg-[#060606] border border-white/10 p-3 space-y-2.5"
                          >
                            <div className="flex items-center justify-between text-[11px] text-[#8A8A8A]">
                              <span>{slotLabel}</span>
                              {panel.videoUrl && <Film className="h-3 w-3 text-white/70" />}
                            </div>

                            <div
                              className={`w-full overflow-hidden rounded-sm bg-[#0D0D0D] ${
                                scene.layout === 'triptych' ? 'aspect-[9/14]' : 'aspect-video'
                              }`}
                            >
                              {previewSrc ? (
                                <img
                                  src={previewSrc}
                                  alt={panel.credit}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-[11px] text-[#8A8A8A]">
                                  No poster
                                </div>
                              )}
                            </div>

                            {/* Linked Portfolio Project */}
                            <select
                              value={panel.projectId || ''}
                              onChange={(e) => {
                                const proj = store.projects.find((p) => p.id === e.target.value);
                                handleUpdateHeroPanel(scene.id, pIdx, {
                                  projectId: e.target.value || undefined,
                                  credit: proj?.title || panel.credit,
                                  poster: undefined,
                                  videoUrl: undefined,
                                });
                              }}
                              className="w-full rounded-sm bg-[#0B0B0B] border border-white/15 px-2 py-1.5 text-[11px] text-[#F5F5F5] focus:border-white/50 focus:outline-none"
                            >
                              <option value="">Custom media only</option>
                              {store.projects.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.title} ({p.aspectRatio})
                                </option>
                              ))}
                            </select>

                            {/* Optional Video Override from Media Library */}
                            <select
                              value={panel.videoUrl || ''}
                              onChange={(e) =>
                                handleUpdateHeroPanel(scene.id, pIdx, {
                                  videoUrl: e.target.value || undefined,
                                })
                              }
                              className="w-full rounded-sm bg-[#0B0B0B] border border-white/10 px-2 py-1.5 text-[11px] text-[#8A8A8A] focus:border-white/40 focus:outline-none"
                            >
                              <option value="">Use linked project video</option>
                              {videoAssets.map((v) => (
                                <option key={v.id} value={v.ref}>
                                  Video: {v.name}
                                </option>
                              ))}
                            </select>

                            {/* Optional Poster Override */}
                            <select
                              value={panel.poster || ''}
                              onChange={(e) =>
                                handleUpdateHeroPanel(scene.id, pIdx, {
                                  poster: e.target.value || undefined,
                                })
                              }
                              className="w-full rounded-sm bg-[#0B0B0B] border border-white/10 px-2 py-1.5 text-[11px] text-[#8A8A8A] focus:border-white/40 focus:outline-none"
                            >
                              <option value="">Use linked project poster</option>
                              {imageAssets.map((img) => (
                                <option key={img.id} value={img.ref}>
                                  Image: {img.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 3: MEDIA LIBRARY ================= */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              {/* Drag & Drop Upload Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDropZone}
                className={`rounded-md border border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? 'border-white bg-white/10'
                    : 'border-white/20 bg-[#080808] hover:border-white/40'
                }`}
              >
                <Upload className="mx-auto h-5 w-5 text-[#BFBFBF] mb-2" />
                <p className="text-sm font-medium text-[#F5F5F5]">
                  Drop photos or MP4 video clips here
                </p>
                <p className="text-xs text-[#8A8A8A] mt-1">
                  Files are saved immediately in browser storage (IndexedDB) for instant live preview.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                  <select
                    value={uploadPlacement}
                    onChange={(e) => setUploadPlacement(e.target.value as MediaPlacement)}
                    className="rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-xs text-[#F5F5F5] focus:border-white/50 focus:outline-none"
                  >
                    <option value="poster">Folder: Posters &amp; Thumbnails</option>
                    <option value="hero">Folder: Hero Footage</option>
                    <option value="project">Folder: Project Videos</option>
                    <option value="portrait">Folder: Portraits</option>
                  </select>

                  <label className="inline-flex items-center gap-2 rounded-sm bg-[#F5F5F5] px-4 py-2 text-xs font-semibold text-[#060606] hover:bg-white cursor-pointer">
                    <span>Browse files</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/mp4,video/webm,video/quicktime"
                      onChange={handleBrowseUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Register External Hosted Video URL (Vimeo, Cloudflare R2, Bunny, YouTube) */}
              <form
                onSubmit={handleAddExternalMedia}
                className="rounded-md bg-[#080808] border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-[#F5F5F5]">
                  <LinkIcon className="h-3.5 w-3.5 text-[#8A8A8A]" />
                  <span>Register hosted video URL (recommended for large videos)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={extMediaName}
                    onChange={(e) => setExtMediaName(e.target.value)}
                    placeholder="Clip label (e.g. Awakenings Loop)"
                    className="sm:col-span-4 rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-xs text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                  />
                  <input
                    type="url"
                    required
                    value={extMediaUrl}
                    onChange={(e) => setExtMediaUrl(e.target.value)}
                    placeholder="https://vimeo.com/... or https://cdn.../video.mp4"
                    className="sm:col-span-5 rounded-sm bg-[#060606] border border-white/15 px-3 py-2 text-xs text-[#F5F5F5] focus:border-white/60 focus:outline-none"
                  />
                  <select
                    value={extMediaRatio}
                    onChange={(e) => setExtMediaRatio(e.target.value as VideoAspectRatio)}
                    className="sm:col-span-1 rounded-sm bg-[#060606] border border-white/15 px-2 py-2 text-xs text-[#F5F5F5] focus:outline-none"
                  >
                    <option value="9:16">9:16</option>
                    <option value="16:9">16:9</option>
                  </select>
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-sm bg-[#F5F5F5] px-3 py-2 text-xs font-semibold text-[#060606] hover:bg-white cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>
              </form>

              {/* Workspace Folder Reference */}
              <div className="rounded-md bg-[#080808] border border-white/10 p-4 text-xs text-[#8A8A8A] space-y-1.5">
                <div className="flex items-center gap-2 text-[#F5F5F5] font-medium">
                  <FolderOpen className="h-3.5 w-3.5 text-[#8A8A8A]" />
                  <span>Workspace folders for permanent files</span>
                </div>
                <p>
                  Drop images into <code className="text-[#BFBFBF]">src/assets/images/</code> (auto-detected) or <code className="text-[#BFBFBF]">public/media/images/posters/</code>. Place short muted MP4 hero loops in <code className="text-[#BFBFBF]">public/media/videos/hero/</code>, and host full-length videos on Vimeo, Cloudflare R2, or Bunny CDN.
                </p>
              </div>

              {/* Filter & Media Asset Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1 rounded-sm bg-[#0D0D0D] p-1 border border-white/10">
                    {(['all', 'image', 'video'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setMediaFilter(f)}
                        className={`px-3 py-1 text-xs rounded-sm capitalize cursor-pointer ${
                          mediaFilter === f
                            ? 'bg-[#F5F5F5] text-[#060606] font-medium'
                            : 'text-[#8A8A8A] hover:text-white'
                        }`}
                      >
                        {f === 'all' ? 'All' : f === 'image' ? 'Images' : 'Videos'}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    {onRefreshWorkspaceMedia && (
                      <button
                        type="button"
                        onClick={async () => {
                          await onRefreshWorkspaceMedia();
                          flashStatus('Refreshed media library from /public/media/');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs text-[#BFBFBF] hover:text-white transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Refresh</span>
                      </button>
                    )}
                    <span className="text-xs text-[#8A8A8A] font-mono-tabular">
                      {filteredMedia.length} items
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {filteredMedia.map((asset) => {
                    const resolved = resolveUrl(asset.ref);
                    const isDirectPlayableVideo =
                      asset.kind === 'video' &&
                      Boolean(resolved) &&
                      (asset.source === 'uploaded' || parseVideoSource(resolved).type === 'mp4');
                    return (
                      <div
                        key={asset.id}
                        className="group rounded-sm bg-[#060606] border border-white/10 overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-[4/3] w-full bg-[#0D0D0D] overflow-hidden">
                          {asset.kind === 'image' && resolved ? (
                            <img
                              src={resolved}
                              alt={asset.name}
                              className="h-full w-full object-cover"
                            />
                          ) : asset.kind === 'image' ? (
                            <div className="flex h-full items-center justify-center text-[#8A8A8A]">
                              <ImageIcon className="h-5 w-5 text-white/40" />
                            </div>
                          ) : isDirectPlayableVideo ? (
                            <video
                              src={resolved}
                              muted
                              playsInline
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full flex-col items-center justify-center gap-1.5 text-[#8A8A8A] px-3 text-center">
                              <Film className="h-5 w-5 text-white/60" />
                              <span className="text-[10px] truncate max-w-full">
                                Hosted video
                              </span>
                            </div>
                          )}

                          {(asset.source === 'uploaded' || asset.source === 'external') && (
                            <button
                              type="button"
                              onClick={() => {
                                if (asset.source === 'uploaded') {
                                  onDeleteLocalMedia(asset.id);
                                } else {
                                  handleDeleteExternalMedia(asset.id);
                                }
                              }}
                              aria-label={`Delete ${asset.name}`}
                              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-sm bg-[#060606]/80 text-white/75 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="p-2.5 space-y-0.5">
                          <div className="flex items-center gap-1.5 text-[10px] text-[#8A8A8A]">
                            {asset.kind === 'image' ? (
                              <ImageIcon className="h-3 w-3 shrink-0" />
                            ) : (
                              <Film className="h-3 w-3 shrink-0" />
                            )}
                            <span className="capitalize">{asset.source}</span>
                            {asset.sizeBytes ? (
                              <>
                                <span>·</span>
                                <span className="font-mono-tabular">
                                  {formatFileSize(asset.sizeBytes)}
                                </span>
                              </>
                            ) : null}
                          </div>
                          <p className="truncate text-xs text-[#F5F5F5]" title={asset.name}>
                            {asset.name}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Persistent Bottom Publish / Sync Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#080808] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#F5F5F5] px-3.5 py-2 text-xs font-semibold text-[#060606] hover:bg-white transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download portfolio.json</span>
            </button>

            <label className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-2 text-xs text-[#BFBFBF] hover:border-white/45 hover:text-white transition-colors cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              onResetDefaults();
              flashStatus('Reset to portfolio.json defaults');
            }}
            className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-2 text-xs text-[#8A8A8A] hover:border-white/45 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
