import { AboutSection } from '../../components/public/AboutSection';
import { ContactSection } from '../../components/public/ContactSection';
import { Footer } from '../../components/public/Footer';
import { HeroSection } from '../../components/public/HeroSection';
import { Navbar } from '../../components/public/Navbar';
import { ProjectsSection } from '../../components/public/ProjectsSection';
import { SkillsSection } from '../../components/public/SkillsSection';
import { usePortfolioData } from '../../hooks/usePortfolioData';

export function HomePage() {
  const { profile, settings, skills, projects, loading } = usePortfolioData();

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <Navbar brandName={settings.websiteName || profile.name} />
      <main>
        <HeroSection profile={profile} settings={settings} />
        <AboutSection profile={profile} />
        <SkillsSection skills={skills} loading={loading} />
        <ProjectsSection projects={projects} loading={loading} />
        <ContactSection profile={profile} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
