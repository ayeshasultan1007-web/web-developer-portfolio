import { Calendar, ExternalLink, FolderCode, Github, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Project } from '../../types/portfolio';
import { PortfolioImage } from '../common/PortfolioImage';
import { ProjectPlaceholder } from './ProjectPlaceholder';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const allImages: string[] = [];
  if (project.thumbnailUrl) allImages.push(project.thumbnailUrl);
  for (const img of project.galleryImages || []) {
    if (img.url && !allImages.includes(img.url)) {
      allImages.push(img.url);
    }
  }

  const currentUrl = allImages[activeImageIndex] || '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] shadow-2xl"
      >
        {/* Top Close Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <span className="text-blue-400">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.status}</span>
            {project.projectDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar className="h-3.5 w-3.5" />
                  {project.projectDate}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[82vh] overflow-y-auto p-6 sm:p-8">
          {/* Media Stage */}
          <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120]">
            {currentUrl ? (
              <PortfolioImage
                src={currentUrl}
                alt={`${project.title} preview ${activeImageIndex + 1}`}
                className="h-full w-full object-cover"
                fallback={<ProjectPlaceholder title={project.title} category={project.category} />}
              />
            ) : (
              <ProjectPlaceholder title={project.title} category={project.category} />
            )}
          </div>

          {/* Gallery Thumbnails */}
          {allImages.length > 1 && (
            <div className="mt-3 flex items-center gap-2.5 overflow-x-auto pb-1">
              {allImages.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-all ${
                    activeImageIndex === idx
                      ? 'border-blue-500 ring-2 ring-blue-500/30'
                      : 'border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <PortfolioImage
                    src={url}
                    alt={`${project.title} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Details Body */}
          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2
                id="project-modal-title"
                className="font-display text-2xl font-bold text-white sm:text-3xl"
              >
                {project.title}
              </h2>
              {project.featured && (
                <span className="text-xs font-semibold text-violet-400">Featured Project</span>
              )}
            </div>

            <p className="mt-4 text-base leading-relaxed text-slate-300 whitespace-pre-line">
              {project.fullDescription || project.shortDescription}
            </p>

            {/* Technologies */}
            {project.technologies.length > 0 && (
              <div className="mt-6 border-t border-slate-800 pt-5">
                <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-400">
                  <FolderCode className="h-4 w-4 text-blue-400" />
                  Technologies Used
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-700/80 bg-[#0B1120] px-3 py-1 text-xs font-medium text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Links */}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-6">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1120] px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-blue-500/60 hover:text-white transition-colors"
                >
                  <Github className="h-4 w-4" />
                  Source Code
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="ml-auto rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
