import { ArrowUp } from 'lucide-react';
import { BRAND } from '../data';

interface FooterProps {
  onOpenManager: () => void;
}

export default function Footer({ onOpenManager }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#060606] border-t border-white/10 py-10 px-6 md:px-12 text-xs text-[#8A8A8A]">
      <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <span className="font-display font-semibold tracking-[0.18em] text-[#F5F5F5]">
            {BRAND.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>&copy; 2026 {BRAND.founder}</span>
        </div>

        <div className="flex items-center gap-4">
          <span>{BRAND.location}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenManager}
            className="text-[#8A8A8A] hover:text-white transition-colors cursor-pointer"
          >
            Manage projects
          </button>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          className="group inline-flex items-center gap-2 text-[#BFBFBF] hover:text-white transition-colors cursor-pointer"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </footer>
  );
}
