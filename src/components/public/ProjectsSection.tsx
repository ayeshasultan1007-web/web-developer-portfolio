import { ArrowUpRight, Eye, Github } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Project } from '../../types/portfolio';
import { PortfolioImage } from '../common/PortfolioImage';
import { ProjectModal } from './ProjectModal';
import { ProjectPlaceholder } from './ProjectPlaceholder';

interface ProjectsSectionProps {
  projects: Project[];
  loading: boolean;
}

export function ProjectsSection({ projects, loading }: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    const hasFeatured = projects.some((p) => p.featured);
    return hasFeatured ? ['All', 'Featured', ...unique] : ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projects;
    if (activeFilter === 'Featured') return projects.filter((p) => p.featured);
    return projects.filter((p) => p.category === activeFilter);
  }, [projects, activeFilter]);

  return (
    <section id="projects" className="border-t border-slate-800/90 bg-[#0B1120] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-400">Selected Work</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              Web development projects
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Responsive web applications, e-commerce platforms, and full-stack software built for real-world usability.
            </p>
          </div>

          {/* Interactive Category Filter Controls */}
          {categories.length > 1 && (
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1.5"
            >
              {categories.map((cat) => {
                const isActive = activeFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(cat)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {loading && projects.length === 0 ? (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-[#111827]"
              />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-slate-800 bg-[#111827] p-12 text-center">
            <p className="text-sm font-medium text-slate-300">
              No projects found in this category yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('All')}
              className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
              >
                {/* Thumbnail or Clean Wireframe Placeholder */}
                <div
                  onClick={() => setSelectedProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  aria-label={`View details for ${project.title}`}
                  className="aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-slate-800 bg-[#0B1120]"
                >
                  {project.thumbnailUrl ? (
                    <PortfolioImage
                      src={project.thumbnailUrl}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      fallback={
                        <ProjectPlaceholder title={project.title} category={project.category} />
                      }
                    />
                  ) : (
                    <ProjectPlaceholder title={project.title} category={project.category} />
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-medium text-blue-400">{project.category}</span>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      {project.featured && (
                        <>
                          <span className="font-medium text-violet-400">Featured</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{project.projectDate || project.status}</span>
                    </div>
                  </div>

                  <h3 className="mt-2.5 font-display text-xl font-semibold text-white group-hover:text-blue-400 transition-colors">
                    {project.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300 line-clamp-3">
                    {project.shortDescription}
                  </p>

                  {/* Tech stack tokens */}
                  {project.technologies.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-slate-700/80 bg-[#0B1120] px-2.5 py-0.5 text-xs font-medium text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 5 && (
                        <span className="px-1.5 py-0.5 text-xs text-slate-400 tabular-nums">
                          +{project.technologies.length - 5}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-800 pt-5 mt-6">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </button>

                    <div className="flex items-center gap-2">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub repository`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/50 hover:text-white transition-colors"
                        >
                          <Github className="h-3.5 w-3.5" />
                          Code
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} Live Demo`}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500 transition-colors"
                        >
                          Live
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
