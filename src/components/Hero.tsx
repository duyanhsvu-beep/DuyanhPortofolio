import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from '../types';
import { HERO_SCENES, HeroMediaPanel, HeroScene } from '../data/heroReel';
import { parseVideoSource } from '../utils/video';

interface HeroProps {
  projects: Project[];
  scenes?: HeroScene[];
  onSelectProject: (project: Project) => void;
  onExplorePortfolio?: () => void;
}

interface MediaPanelCanvasProps {
  panel: HeroMediaPanel;
  mode: 'vertical' | 'widescreen';
  onOpenLinkedProject?: () => void;
}

function MediaPanelCanvas({ panel, mode, onOpenLinkedProject }: MediaPanelCanvasProps) {
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const parsed = useMemo(() => parseVideoSource(panel.videoUrl), [panel.videoUrl]);

  const canPlayMp4 = !videoError && parsed.type === 'mp4' && Boolean(parsed.heroBackgroundEmbedUrl);
  const canPlayIframe =
    !videoError &&
    (parsed.type === 'vimeo' || parsed.type === 'youtube') &&
    Boolean(parsed.heroBackgroundEmbedUrl);

  useEffect(() => {
    setVideoReady(false);
    setVideoError(false);
  }, [panel.id, panel.videoUrl]);

  useEffect(() => {
    if (!canPlayMp4) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.defaultMuted = true;
    videoEl.muted = true;

    if (videoEl.readyState >= 2) {
      setVideoReady(true);
    }

    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay may be deferred by browser policy until user interaction
      });
    }
  }, [canPlayMp4, parsed.heroBackgroundEmbedUrl]);

  return (
    <div
      onClick={onOpenLinkedProject}
      className={`group relative h-full w-full overflow-hidden bg-[#060606] ${
        onOpenLinkedProject ? 'cursor-pointer' : ''
      }`}
    >
      {/* Native HTML5 video layer (direct playback without poster or preview thumbnail) */}
      {canPlayMp4 && parsed.heroBackgroundEmbedUrl && (
        <video
          ref={videoRef}
          key={parsed.heroBackgroundEmbedUrl}
          src={parsed.heroBackgroundEmbedUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Chromeless muted autoplay Vimeo / YouTube layer */}
      {canPlayIframe && parsed.heroBackgroundEmbedUrl && (
        <div
          className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <iframe
            key={parsed.heroBackgroundEmbedUrl}
            src={parsed.heroBackgroundEmbedUrl}
            title={panel.credit}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setVideoReady(true)}
            className={
              mode === 'vertical'
                ? 'absolute left-1/2 top-1/2 h-[112%] w-[112%] min-w-[56.25vh] -translate-x-1/2 -translate-y-1/2 border-0'
                : 'absolute left-1/2 top-1/2 h-[56.25vw] min-h-[112%] w-[177.78vh] min-w-[112%] -translate-x-1/2 -translate-y-1/2 border-0'
            }
          />
        </div>
      )}
    </div>
  );
}

export default function Hero({ projects, scenes, onSelectProject }: HeroProps) {
  const activeScenes = scenes && scenes.length > 0 ? scenes : HERO_SCENES;
  const [sceneIndex, setSceneIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);

  useEffect(() => {
    if (sceneIndex >= activeScenes.length) {
      setSceneIndex(0);
      setCycleKey((k) => k + 1);
    }
  }, [sceneIndex, activeScenes.length]);

  const activeScene = activeScenes[sceneIndex] || activeScenes[0];

  const goToScene = useCallback(
    (nextIdx: number) => {
      if (activeScenes.length === 0) return;
      const wrapped = (nextIdx + activeScenes.length) % activeScenes.length;
      setSceneIndex(wrapped);
      setCycleKey((k) => k + 1);
    },
    [activeScenes.length]
  );

  // Subtle automatic looping progression across hero scenes
  useEffect(() => {
    if (activeScenes.length <= 1) return;
    const timer = window.setTimeout(() => {
      goToScene(sceneIndex + 1);
    }, activeScene.durationMs);
    return () => window.clearTimeout(timer);
  }, [sceneIndex, activeScene.durationMs, goToScene, cycleKey, activeScenes.length]);

  const findLinkedProject = useCallback(
    (projectId?: string) => {
      if (!projectId) return undefined;
      return projects.find((p) => p.id === projectId);
    },
    [projects]
  );

  const activeLinkedProject = findLinkedProject(activeScene.projectId);

  return (
    <section
      id="hero"
      aria-label="VUVISUALS Showreel"
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#060606]"
    >
      {/* Full-Bleed Cinema Visual Stage */}
      <AnimatePresence mode="sync">
        <motion.div
          key={activeScene.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-0 h-full w-full"
        >
          {activeScene.layout === 'triptych' ? (
            /* Three Vertical Video Panels Side by Side (full-bleed edge-to-edge) */
            <div className="grid h-full w-full grid-cols-1 md:grid-cols-3 gap-[3px] bg-[#060606]">
              {activeScene.panels.slice(0, 3).map((panel, idx) => {
                const linked = findLinkedProject(panel.projectId);
                // On mobile (< md), showcase the primary center vertical panel cleanly full-bleed
                const mobileVisibility =
                  activeScene.panels.length === 1 || idx === 1 ? 'block' : 'hidden md:block';
                return (
                  <div key={panel.id} className={`relative h-full w-full ${mobileVisibility}`}>
                    <MediaPanelCanvas
                      panel={panel}
                      mode="vertical"
                      onOpenLinkedProject={linked ? () => onSelectProject(linked) : undefined}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            /* Full-Bleed Widescreen Cinema Frame */
            <div className="h-full w-full">
              {activeScene.panels[0] && (
                <MediaPanelCanvas
                  panel={activeScene.panels[0]}
                  mode="widescreen"
                  onOpenLinkedProject={
                    activeLinkedProject
                      ? () => onSelectProject(activeLinkedProject)
                      : undefined
                  }
                />
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Subtle Atmospheric Vignette & Legibility Scrims (minimal, never muddying footage) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#060606]/40 via-[#060606]/10 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44%] bg-gradient-to-t from-[#060606]/90 via-[#060606]/35 to-transparent" />

      {/* Minimalist Editorial Overlay: Main Positioning + Discreet Project Credit */}
      <div className="pointer-events-none relative z-20 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end px-6 md:px-12 pb-10 md:pb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          {/* Primary Positioning Typography — Elegant, Restrained, Supporting the Footage */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-light tracking-[-0.025em] text-[#F5F2EB] text-[clamp(1.75rem,3.4vw,3.35rem)] leading-[1.12] text-balance"
          >
            <span className="block">Artist, Brands &amp; Event </span>
            <span className="block text-[#F5F2EB]/70">Filmmaking</span>
          </motion.h1>

          {/* Discreet Project Credit + Minimal Scene Hairlines */}
          <div className="pointer-events-auto flex flex-col items-start md:items-end gap-3.5 shrink-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={`credit-${activeScene.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeLinkedProject ? (
                  <button
                    type="button"
                    onClick={() => onSelectProject(activeLinkedProject)}
                    className="text-xs sm:text-[13px] font-normal tracking-[0.04em] text-[#F5F2EB]/75 hover:text-[#F5F2EB] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F2EB]/50 cursor-pointer"
                  >
                    {activeScene.credit}
                  </button>
                ) : (
                  <span className="text-xs sm:text-[13px] font-normal tracking-[0.04em] text-[#F5F2EB]/70">
                    {activeScene.credit}
                  </span>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Whisper-thin scene indicators (no boxes, no icons, pure cinema rhythm) */}
            {activeScenes.length > 1 && (
              <div
                className="flex items-center gap-2"
                role="tablist"
                aria-label="Hero showreel scenes"
              >
                {activeScenes.map((scene, idx) => {
                  const isActive = idx === sceneIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={scene.credit}
                      onClick={() => goToScene(idx)}
                      className="group py-2 focus-visible:outline-none cursor-pointer"
                    >
                      <span className="relative block h-[1.5px] w-7 sm:w-8 overflow-hidden bg-[#F5F2EB]/20 transition-colors duration-200 group-hover:bg-[#F5F2EB]/45">
                        {isActive && (
                          <motion.span
                            key={`bar-${cycleKey}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration: activeScene.durationMs / 1000,
                              ease: 'linear',
                            }}
                            className="block h-full w-full origin-left bg-[#F5F2EB]/90"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
