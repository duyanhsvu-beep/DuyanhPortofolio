import { motion } from 'motion/react';
import { BIOGRAPHY, BRAND } from '../data';
import overmijImg from '../assets/images/Overmij.jpg';

export default function About() {
  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-[#060606] border-t border-white/10 py-24 md:py-32 px-6 md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Left Column: Authentic Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between"
          >
            <div className="relative overflow-hidden rounded-lg bg-[#0D0D0D] border border-white/10 aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[540px] w-full max-w-md lg:max-w-none mx-auto">
              <img
                src={overmijImg}
                alt="Portrait of Duy Anh, founder of VUVISUALS"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060606]/55 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 flex items-center justify-between text-xs text-white/85">
                <span className="font-medium">{BRAND.founder}</span>
                <span className="text-[#BFBFBF]">{BRAND.location}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Story & Studio Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-10"
          >
            <div className="space-y-7 max-w-2xl">
              <div className="space-y-3">
                <span className="block text-xs font-medium text-[#8A8A8A]">
                  About
                </span>
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#F5F5F5] leading-[1.08] text-balance">
                  Capturing stories with rhythm, light, and genuine emotion.
                </h2>
              </div>

              <p className="text-lg sm:text-xl font-normal text-[#F5F5F5]/90 leading-relaxed">
                {BIOGRAPHY.lead}
              </p>

              <div className="space-y-5 text-sm sm:text-base text-[#BFBFBF] leading-relaxed">
                <p>{BIOGRAPHY.paragraph1}</p>
                <p>{BIOGRAPHY.paragraph2}</p>
              </div>

              <p className="font-display text-lg sm:text-xl font-medium text-[#F5F5F5] pt-1">
                {BIOGRAPHY.closing}
              </p>
            </div>

            {/* Clean unboxed editorial metadata strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-white/10 pt-8 text-sm">
              <div>
                <span className="block text-xs text-[#8A8A8A] mb-1">Based in</span>
                <span className="text-[#F5F5F5] font-medium">{BRAND.location}</span>
              </div>
              <div>
                <span className="block text-xs text-[#8A8A8A] mb-1">Focus</span>
                <span className="text-[#F5F5F5] font-medium">Events · Artists · Brands</span>
              </div>
              <div>
                <span className="block text-xs text-[#8A8A8A] mb-1">Workflow</span>
                <span className="text-[#F5F5F5] font-medium">Concept, filming &amp; editing</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
