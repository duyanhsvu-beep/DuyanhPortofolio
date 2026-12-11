import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { SERVICES } from '../data';
import { ProjectCategory } from '../types';

interface ServicesProps {
  onSelectCategory: (category: ProjectCategory) => void;
  onInquireService: () => void;
}

export default function Services({ onSelectCategory, onInquireService }: ServicesProps) {
  const [openId, setOpenId] = useState<string>(SERVICES[0].id);

  return (
    <section
      id="services"
      className="relative w-full bg-[#060606] border-t border-white/10 py-24 md:py-32 px-6 md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 md:pb-16">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#F5F5F5]">
              Services
            </h2>
          </div>
          <div className="lg:col-span-7 flex items-end">
            <p className="max-w-xl text-sm sm:text-base text-[#8A8A8A] leading-relaxed">
              From initial concept and on-location camera work to editing, sound design, and color grading. One point of contact, direct communication, and consistent cinematic craft.
            </p>
          </div>
        </div>

        {/* Minimalist Editorial Service Rows */}
        <div className="border-t border-white/10">
          {SERVICES.map((service) => {
            const isOpen = openId === service.id;

            return (
              <div
                key={service.id}
                className="border-b border-white/10 transition-colors duration-200 hover:bg-[#0B0B0B]/60"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : service.id)}
                  aria-expanded={isOpen}
                  className="w-full py-7 md:py-9 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
                >
                  <div className="grid grid-cols-12 items-center gap-4 md:gap-6">
                    <span
                      className={`col-span-2 sm:col-span-1 font-mono-tabular text-xs sm:text-sm transition-colors duration-200 ${
                        isOpen ? 'text-white' : 'text-[#8A8A8A]'
                      }`}
                    >
                      {service.index}
                    </span>

                    <div className="col-span-8 sm:col-span-6 lg:col-span-6">
                      <h3
                        className={`font-display text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight transition-colors duration-200 ${
                          isOpen ? 'text-white' : 'text-[#BFBFBF] hover:text-white'
                        }`}
                      >
                        {service.title}
                      </h3>
                    </div>

                    <div className="hidden sm:block sm:col-span-4 lg:col-span-4 text-sm text-[#8A8A8A]">
                      {service.subtitle}
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex justify-end">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-sm border transition-colors duration-200 ${
                          isOpen
                            ? 'border-white/50 text-white'
                            : 'border-white/15 text-[#8A8A8A]'
                        }`}
                      >
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </div>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-9 pt-1">
                        <div className="lg:col-start-2 lg:col-span-5 space-y-5">
                          <p className="text-sm sm:text-base text-[#BFBFBF] leading-relaxed">
                            {service.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-6 pt-1">
                            <button
                              type="button"
                              onClick={() => onSelectCategory(service.relatedCategory)}
                              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F5F5] hover:text-[#BFBFBF] transition-colors cursor-pointer"
                            >
                              <span>View {service.relatedCategory} work</span>
                              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </button>

                            <button
                              type="button"
                              onClick={onInquireService}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8A8A8A] hover:text-white transition-colors cursor-pointer"
                            >
                              <span>Get in touch</span>
                            </button>
                          </div>
                        </div>

                        <div className="lg:col-start-8 lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/10 pt-5 lg:pt-0 lg:pl-8">
                          <span className="block text-xs text-[#8A8A8A] mb-3">
                            Common deliverables
                          </span>
                          <ul className="space-y-2 text-sm text-[#F5F5F5]">
                            {service.deliverables.map((item) => (
                              <li key={item} className="flex items-center gap-2.5">
                                <span
                                  className="h-1 w-1 rounded-full bg-white/60"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
