import { useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { X, ArrowUpRight, ArrowLeft, ArrowRight, Film } from 'lucide-react';
import { Project } from '../types';
import { parseVideoSource } from '../utils/video';

interface ProjectCaseModalProps {
  project: Project;
  allProjects: Project[];
  onClose: () => void;
  onSelectProject: (project: Project) => void;
  onEditProject: (project: Project) => void;
}

export default function ProjectCaseModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
  onEditProject,
}: ProjectCaseModalProps) {
  const parsedVideo = useMemo(
    () => parseVideoSource(project.videoUrl, project.videoType),
    [project.videoUrl, project.videoType]
  );

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects.length > 1
      ? allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    allProjects.length > 1
      ? allProjects[(currentIndex + 1) % allProjects.length]
      : null;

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

  const isVertical = project.aspectRatio === '9:16';
  const externalLink = project.watchUrl || parsedVideo.directWatchUrl;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#060606]/96 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
    >
      {/* Top sticky utility bar */}
      <div className="sticky top-0 z-20 border-b border-white/10 bg-[#060606]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 md:px-10">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#BFBFBF] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to portfolio</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs text-[#8A8A8A]">
            <span className="text-white">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{project.aspectRatio}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project"
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 text-[#F5F5F5] hover:border-white/45 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Case Content */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-[1280px] px-6 md:px-10 py-10 md:py-14"
      >
        {/* Case Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-[#BFBFBF]">
              <span className="text-white font-medium">{project.category}</span>
              <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
              <span>{project.client}</span>
              {project.location && (
                <>
                  <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
                  <span>{project.location}</span>
                </>
              )}
              <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
              <span className="font-mono-tabular">{project.year}</span>
            </div>

            <h1
              id="case-title"
              className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#F5F5F5] text-balance"
            >
              {project.title}
            </h1>
          </div>

          {externalLink && (
            <a
              href={externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#F5F5F5] whitespace-nowrap shrink-0 hover:border-white/60 hover:bg-white/5 transition-colors"
            >
              <span>Watch original video</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>

        {/* Responsive Video Stage — respects 9:16 vertical and 16:9 widescreen */}
        <div className="mb-12 rounded-lg bg-[#0B0B0B] border border-white/10 p-4 sm:p-6 md:p-8">
          {parsedVideo.type === 'mp4' && parsedVideo.embedUrl ? (
            <div
              className={`relative mx-auto overflow-hidden rounded-md bg-black ${
                isVertical ? 'w-full max-w-[400px] aspect-[9/16]' : 'w-full aspect-video'
              }`}
            >
              <video
                key={parsedVideo.embedUrl}
                src={parsedVideo.embedUrl}
                poster={project.poster || undefined}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain bg-black"
              >
                Your browser does not support video playback.
              </video>
            </div>
          ) : parsedVideo.type === 'vimeo' && parsedVideo.embedUrl ? (
            <div
              className={`relative mx-auto overflow-hidden rounded-md bg-black ${
                isVertical ? 'w-full max-w-[400px] aspect-[9/16]' : 'w-full aspect-video'
              }`}
            >
              <iframe
                key={parsedVideo.embedUrl}
                src={parsedVideo.embedUrl}
                title={project.title}
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : parsedVideo.type === 'youtube' && parsedVideo.embedUrl ? (
            <div
              className={`relative mx-auto overflow-hidden rounded-md bg-black ${
                isVertical ? 'w-full max-w-[400px] aspect-[9/16]' : 'w-full aspect-video'
              }`}
            >
              <iframe
                key={parsedVideo.embedUrl}
                src={parsedVideo.embedUrl}
                title={project.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : parsedVideo.type === 'linkedin' && parsedVideo.embedUrl ? (
            <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-md bg-[#060606] aspect-video">
              <iframe
                key={parsedVideo.embedUrl}
                src={parsedVideo.embedUrl}
                title={project.title}
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center text-center">
              <div
                className={`relative mx-auto overflow-hidden rounded-md bg-black ${
                  isVertical ? 'w-full max-w-[360px] aspect-[9/16]' : 'w-full max-w-4xl aspect-video'
                }`}
              >
                {project.poster && (
                  <img
                    src={project.poster}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#060606]/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-5 px-5 flex flex-col items-center gap-2">
                  <div className="inline-flex items-center gap-2 text-xs text-[#BFBFBF]">
                    <Film className="h-3.5 w-3.5 text-white" />
                    <span>No video URL linked to this project yet</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditProject(project)}
                    className="rounded-sm bg-[#F5F5F5] px-4 py-2 text-xs font-semibold text-[#060606] hover:bg-white transition-colors cursor-pointer"
                  >
                    Add video URL in Project Manager
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Case Details & Credits Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 border-t border-white/10 pt-10">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">
              About this project
            </h2>
            <p className="text-base text-[#BFBFBF] leading-relaxed">
              {project.fullDescription || project.description}
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <span className="block text-xs text-[#8A8A8A] mb-1">Client / Artist</span>
              <span className="text-[#F5F5F5] font-medium">{project.client}</span>
            </div>

            <div>
              <span className="block text-xs text-[#8A8A8A] mb-1">Year &amp; Location</span>
              <span className="text-[#F5F5F5] font-medium font-mono-tabular">
                {project.year}
                {project.location ? ` · ${project.location}` : ''}
              </span>
            </div>

            <div>
              <span className="block text-xs text-[#8A8A8A] mb-1">Role</span>
              <span className="text-[#F5F5F5] font-medium">{project.role}</span>
            </div>

            <div>
              <span className="block text-xs text-[#8A8A8A] mb-1">Category</span>
              <span className="text-[#F5F5F5] font-medium">{project.category}</span>
            </div>

            {project.deliverables.length > 0 && (
              <div className="sm:col-span-2 border-t border-white/10 pt-5">
                <span className="block text-xs text-[#8A8A8A] mb-2">Deliverables</span>
                <ul className="space-y-1.5 text-[#BFBFBF]">
                  {project.deliverables.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="h-1 w-1 rounded-full bg-white/60" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Previous / Next Case Navigation */}
        {(prevProject || nextProject) && (
          <div className="mt-14 flex items-center justify-between border-t border-white/10 pt-8">
            {prevProject ? (
              <button
                type="button"
                onClick={() => onSelectProject(prevProject)}
                className="group flex flex-col items-start text-left cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[#8A8A8A] group-hover:text-white transition-colors">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous project</span>
                </span>
                <span className="mt-1 font-display text-base sm:text-lg font-medium text-[#F5F5F5] group-hover:text-white">
                  {prevProject.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextProject ? (
              <button
                type="button"
                onClick={() => onSelectProject(nextProject)}
                className="group flex flex-col items-end text-right cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[#8A8A8A] group-hover:text-white transition-colors">
                  <span>Next project</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="mt-1 font-display text-base sm:text-lg font-medium text-[#F5F5F5] group-hover:text-white">
                  {nextProject.title}
                </span>
              </button>
            ) : (
              <div />
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
