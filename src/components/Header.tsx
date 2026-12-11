import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BRAND } from '../data';

interface HeaderProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

const NAV_LINKS = [
  { label: 'Portfolio', id: 'portfolio' },
  { label: 'Services', id: 'services' },
  { label: 'About', id: 'about' },
  { label: 'Contact', id: 'contact' },
];

export default function Header({ activeSection, onNavigate }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleLinkClick = (id: string) => {
    setIsMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-transparent">
        <div className="mx-auto flex h-16 md:h-20 max-w-[1440px] items-center justify-between gap-8 px-6 md:px-12">
          {/* Logo wordmark floating over footage */}
          <button
            type="button"
            onClick={() => handleLinkClick('hero')}
            className="font-display text-lg md:text-xl font-bold tracking-[0.22em] text-white [text-shadow:0_1px_14px_rgba(0,0,0,0.65)] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
          >
            {BRAND.name}
          </button>

          {/* Floating navigation text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 lg:gap-10"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  className={`py-1.5 text-sm font-medium [text-shadow:0_1px_12px_rgba(0,0,0,0.65)] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Mobile menu toggle (no border or box) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            className="flex md:hidden h-11 w-11 items-center justify-center text-white drop-shadow-[0_1px_10px_rgba(0,0,0,0.75)] transition-opacity duration-200 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile full-screen navigation overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-[#060606]/98 backdrop-blur-xl px-6 pt-28 pb-10 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-2">
              {NAV_LINKS.map((link, index) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleLinkClick(link.id)}
                    className="group flex items-baseline gap-5 border-b border-white/10 py-5 text-left transition-colors duration-200 cursor-pointer"
                  >
                    <span className="font-mono-tabular text-xs text-[#8A8A8A]">
                      0{index + 1}
                    </span>
                    <span
                      className={`font-display text-3xl font-semibold tracking-tight ${
                        isActive ? 'text-white' : 'text-[#A3A3A3]'
                      }`}
                    >
                      {link.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => handleLinkClick('contact')}
                className="w-full rounded-sm bg-[#F5F5F5] py-3.5 text-sm font-semibold text-[#060606] transition-colors duration-200 hover:bg-white cursor-pointer"
              >
                Book a shoot
              </button>
              <div className="flex items-center justify-between text-xs text-[#8A8A8A]">
                <span>{BRAND.founder}</span>
                <span>{BRAND.location}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
