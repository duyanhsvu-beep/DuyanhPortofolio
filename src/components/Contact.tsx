import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CONTACT_LINKS } from '../data';

export default function Contact() {
  return (
    <section
      id="contact"
      className="relative w-full overflow-hidden bg-[#060606] border-t border-white/10 py-24 md:py-36 px-6 md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end"
        >
          {/* Left Column: Minimal Editorial Heading */}
          <div className="lg:col-span-7 space-y-4">
            <span className="block text-xs font-medium text-[#8A8A8A]">
              Contact
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-semibold tracking-tight text-[#F5F5F5] leading-[1.05] text-balance max-w-2xl">
              Let&apos;s create something that lasts.
            </h2>
          </div>

          {/* Right Column: Minimal Clickable Email & Instagram */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-white/10 border-t border-b border-white/10">
            <a
              href={`mailto:${CONTACT_LINKS.email}`}
              className="group flex items-center justify-between py-6 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <div>
                <span className="block text-xs text-[#8A8A8A] mb-1">Email</span>
                <span className="font-display text-xl sm:text-2xl font-medium text-[#F5F5F5] group-hover:text-white transition-colors">
                  {CONTACT_LINKS.email}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 text-[#8A8A8A] group-hover:text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </a>

            <a
              href={CONTACT_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-6 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <div>
                <span className="block text-xs text-[#8A8A8A] mb-1">Instagram</span>
                <span className="font-display text-xl sm:text-2xl font-medium text-[#F5F5F5] group-hover:text-white transition-colors">
                  {CONTACT_LINKS.instagramHandle}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 text-[#8A8A8A] group-hover:text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
