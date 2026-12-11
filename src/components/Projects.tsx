import { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { Project, ProjectCategory } from '../types';

export type PortfolioFilter = 'All' | ProjectCategory;

interface ProjectsProps {
  projects: Project[];
  activeCategory: PortfolioFilter;
  onCategoryChange: (category: PortfolioFilter) => void;
  onSelectProject: (project: Project) => void;
  onOpenManager: () => void;
}

const CATEGORIES: PortfolioFilter[] = ['All', 'Events', 'Artists', 'Brands'];

export default function Projects({
  projects,
  activeCategory,
  onCategoryChange,
  onSelectProject,
  onOpenManager,
}: ProjectsProps) {
  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const counts = useMemo(() => {
    return {
      All: projects.length,
      Events: projects.filter((p) => p.category === 'Events').length,
      Artists: projects.filter((p) => p.category === 'Artists').length,
      Brands: projects.filter((p) => p.category === 'Brands').length,
    };
  }, [projects]);

  /**
   * Computes balanced 12-column spans that respect 9:16 vs 16:9 framing
   * without leaving empty editorial gaps.
   */
  const getCardLayout = (project: Project, index: number, list: Project[]) => {
    const isVertical = project.aspectRatio === '9:16';

    if (list.length === 2) {
      const other = list[index === 0 ? 1 : 0];
      if (isVertical && other.aspectRatio === '16:9') {
        return { col: 'md:col-span-4', aspect: 'aspect-[9/14]' };
      }
      if (!isVertical && other.aspectRatio === '9:16') {
        return { col: 'md:col-span-8', aspect: 'aspect-[16/10]' };
      }
      return isVertical
        ? { col: 'md:col-span-6', aspect: 'aspect-[4/5]' }
        : { col: 'md:col-span-6', aspect: 'aspect-[16/10]' };
    }

    if (isVertical) {
      return { col: 'md:col-span-5 lg:col-span-4', aspect: 'aspect-[9/14]' };
    }

    const prev = list[index - 1];
    const next = list[index + 1];
    const hasVerticalNeighbor =
      (prev && prev.aspectRatio === '9:16') || (next && next.aspectRatio === '9:16');

    if (hasVerticalNeighbor) {
      return { col: 'md:col-span-7 lg:col-span-8', aspect: 'aspect-[16/10]' };
    }

    return { col: 'md:col-span-6', aspect: 'aspect-[16/10]' };
  };

  return (
    <section
      id="portfolio"
      className="relative w-full bg-[#060606] border-t border-white/10 py-24 md:py-32 px-6 md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header + Category Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-white/10 pb-8 mb-12 md:mb-16">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#F5F5F5]">
              Selected work
            </h2>
            <p className="text-sm sm:text-base text-[#8A8A8A] leading-relaxed">
              Filmed and edited with a focus on rhythm, light, and authentic moments—from vertical reels to widescreen films.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
            {/* Interactive Segmented Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex items-center gap-1 rounded-sm bg-[#0D0D0D] p-1 border border-white/10"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onCategoryChange(category)}
                    className={`relative px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 rounded-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer ${
                      isActive
                        ? 'bg-[#F5F5F5] text-[#060606]'
                        : 'text-[#BFBFBF] hover:text-white'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`ml-1.5 font-mono-tabular text-[11px] ${
                        isActive ? 'text-[#060606]/65' : 'text-[#8A8A8A]'
                      }`}
                    >
                      {counts[category]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Subtle CMS Manager trigger */}
            <button
              type="button"
              onClick={onOpenManager}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-[#8A8A8A] hover:text-white border border-white/10 hover:border-white/30 rounded-sm whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Manage projects</span>
            </button>
          </div>
        </div>

        {/* Portfolio Grid */}
        <AnimatePresence mode="wait">
          {filteredProjects.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="py-20 text-center border border-white/10 rounded-lg bg-[#0D0D0D]"
            >
              <p className="text-base text-[#BFBFBF]">
                No projects in {activeCategory} yet.
              </p>
              <button
                type="button"
                onClick={onOpenManager}
                className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#F5F5F5] px-5 py-2.5 text-xs font-semibold text-[#060606] hover:bg-white transition-colors cursor-pointer"
              >
                Add a project
              </button>
            </motion.div>
          ) : filteredProjects.length === 1 ? (
            /* Single-project Spotlight Split */
            <motion.div
              key={`single-${activeCategory}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              {(() => {
                const project = filteredProjects[0];
                const isVertical = project.aspectRatio === '9:16';
                return (
                  <>
                    <div
                      onClick={() => onSelectProject(project)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectProject(project);
                        }
                      }}
                      className={`group relative overflow-hidden rounded-lg bg-[#0D0D0D] border border-white/10 hover:border-white/40 transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                        isVertical
                          ? 'lg:col-span-5 aspect-[9/14] max-w-md w-full mx-auto lg:mx-0'
                          : 'lg:col-span-7 aspect-[16/10]'
                      }`}
                    >
                      {project.poster && (
                        <img
                          src={project.poster}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060606]/75 via-transparent to-transparent" />
                      <div className="absolute right-5 bottom-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F5F5] text-[#060606] transition-transform duration-300 group-hover:scale-105">
                        <Play className="h-4 w-4 fill-current ml-0.5" />
                      </div>
                    </div>

                    <div className={`${isVertical ? 'lg:col-span-7' : 'lg:col-span-5'} space-y-6`}>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#BFBFBF]">
                        <span className="text-white font-medium">{project.category}</span>
                        <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
                        <span>{project.client}</span>
                        <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
                        <span className="font-mono-tabular">{project.year}</span>
                        <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
                        <span className="font-mono-tabular text-[#8A8A8A]">{project.aspectRatio}</span>
                      </div>

                      <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F5]">
                        {project.title}
                      </h3>

                      <p className="text-base text-[#BFBFBF] leading-relaxed max-w-xl">
                        {project.fullDescription || project.description}
                      </p>

                      <div className="grid grid-cols-2 gap-6 border-t border-white/10 pt-6 text-sm">
                        <div>
                          <span className="block text-xs text-[#8A8A8A] mb-1">Role</span>
                          <span className="text-[#F5F5F5]">{project.role}</span>
                        </div>
                        <div>
                          <span className="block text-xs text-[#8A8A8A] mb-1">Deliverables</span>
                          <span className="text-[#F5F5F5]">
                            {project.deliverables.slice(0, 2).join(', ')}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-2.5 rounded-sm bg-[#F5F5F5] px-6 py-3 text-sm font-semibold text-[#060606] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>View project</span>
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          ) : (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              {filteredProjects.map((project, index) => {
                const layout = getCardLayout(project, index, filteredProjects);
                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{
                      duration: 0.65,
                      ease: [0.16, 1, 0.3, 1],
                      delay: Math.min(index * 0.06, 0.24),
                    }}
                    className={`group flex flex-col ${layout.col}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className={`relative w-full overflow-hidden rounded-lg bg-[#0D0D0D] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${layout.aspect}`}
                    >
                      {/* Natural-color poster thumbnail */}
                      {project.poster && (
                        <img
                          src={project.poster}
                          alt={project.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
                        />
                      )}

                      {/* Measured legibility scrim */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060606]/90 via-[#060606]/20 to-transparent" />

                      {/* Hairline outline hover reveal */}
                      <div className="pointer-events-none absolute inset-0 rounded-lg border border-white/10 transition-colors duration-300 group-hover:border-white/45" />

                      {/* Top-right subtle open cue on hover */}
                      <div className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#060606]/65 text-white backdrop-blur-sm opacity-0 transition-all duration-300 group-hover:opacity-100">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>

                      {/* Clean unboxed editorial caption inside bottom frame */}
                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col justify-end">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#BFBFBF]">
                          <span className="text-white font-medium">{project.category}</span>
                          <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
                          <span>{project.client}</span>
                          <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
                          <span className="font-mono-tabular">{project.year}</span>
                          <span aria-hidden="true" className="text-[#8A8A8A]">·</span>
                          <span className="font-mono-tabular text-[#8A8A8A]">
                            {project.aspectRatio}
                          </span>
                        </div>

                        <h3 className="mt-1.5 font-display text-xl sm:text-2xl lg:text-[26px] font-semibold tracking-tight text-[#F5F5F5] leading-snug">
                          {project.title}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 max-w-lg text-xs sm:text-sm text-[#BFBFBF]/85">
                          {project.description}
                        </p>
                      </div>
                    </button>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
