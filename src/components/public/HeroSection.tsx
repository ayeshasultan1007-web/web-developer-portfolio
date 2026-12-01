import { ArrowRight, Code2, FileText, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import type { Profile, WebsiteSettings } from '../../types/portfolio';
import { PortfolioImage } from '../common/PortfolioImage';

interface HeroSectionProps {
  profile: Profile;
  settings: WebsiteSettings;
}

export function HeroSection({ profile, settings }: HeroSectionProps) {
  const displayName = settings.heroTitle || profile.name || 'Ayesha Sultan';
  const displayIntro = profile.heroIntroduction || settings.heroDescription;

  const placeholder = (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#0B1120] to-[#131B2E] p-8 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative flex h-28 w-28 items-center justify-center rounded-2xl border border-blue-500/30 bg-[#111827] shadow-lg">
        <span className="font-display text-3xl font-bold tracking-tight text-blue-400">AS</span>
      </div>

      <div className="relative mt-5 max-w-xs">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400">
          <Code2 className="h-3.5 w-3.5" />
          <span>Web Developer Portrait</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
          Profile photo placeholder — upload your portrait anytime from the Admin Panel.
        </p>
      </div>
    </div>
  );

  return (
    <section id="home" className="relative overflow-hidden bg-[#070B14] py-16 sm:py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-blue-950/35 via-[#070B14] to-[#070B14]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Typography & Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <p className="text-sm font-semibold tracking-wide text-blue-400">
              {profile.professionalTitle || 'Web Developer'}
            </p>

            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl text-balance">
              {displayName}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg tracking-[0.005em]">
              {displayIntro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                View My Projects
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-6 py-3 text-sm font-medium text-slate-200 hover:border-blue-500/60 hover:bg-[#162033] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="h-4 w-4 text-blue-400" />
                Contact Me
              </a>

              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-slate-300 hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <FileText className="h-4 w-4" />
                  Resume
                </a>
              )}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-800/90 pt-6 text-sm text-slate-400">
              <span>Full-Stack Web Development</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>React &amp; Python / Flask</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>Cloud Firestore &amp; SQLite</span>
            </div>
          </motion.div>

          {/* Right Column: Profile Portrait or Clean Placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex lg:col-span-5"
          >
            <div className="relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] shadow-lg min-h-[340px] lg:min-h-[420px] flex items-center justify-center">
              {profile.profileImage ? (
                <PortfolioImage
                  src={profile.profileImage}
                  alt={`${displayName} — ${profile.professionalTitle || 'Web Developer'}`}
                  className="h-full w-full object-cover"
                  fallback={placeholder}
                />
              ) : (
                placeholder
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
