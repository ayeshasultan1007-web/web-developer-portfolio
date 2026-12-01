import { Edit3, Loader2, Plus, Search, Star, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PortfolioImage } from '../../components/common/PortfolioImage';
import { useToast } from '../../components/common/Toast';
import { ProjectPlaceholder } from '../../components/public/ProjectPlaceholder';
import { formatErrorMessage } from '../../firebase/errorHandler';
import { deleteProject, subscribeAdminProjects, updateProject } from '../../services/projectsService';
import { deleteStorageFile, uploadPortfolioImage } from '../../services/storageService';
import type { Project } from '../../types/portfolio';

export function AdminProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploadingProjectId, setUploadingProjectId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeAdminProjects((data) => {
      setProjects(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, search, categoryFilter]);

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setDeleting(true);
    try {
      await deleteProject(projectToDelete);
      showToast(`Deleted "${projectToDelete.title}" and cleaned up uploaded images.`, 'success');
      setProjectToDelete(null);
    } catch (err) {
      showToast(formatErrorMessage(err, 'Failed to delete project.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleQuickImageUpload = async (project: Project, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingProjectId(project.id);
    try {
      const uploaded = await uploadPortfolioImage(file, 'projects', project.id);
      if (project.thumbnailPath && project.thumbnailPath !== uploaded.path) {
        await deleteStorageFile(project.thumbnailPath);
      }
      await updateProject(project.id, {
        title: project.title,
        slug: project.slug,
        shortDescription: project.shortDescription,
        fullDescription: project.fullDescription,
        category: project.category,
        thumbnailUrl: uploaded.url,
        thumbnailPath: uploaded.path,
        galleryImages: project.galleryImages,
        technologies: project.technologies,
        liveUrl: project.liveUrl,
        githubUrl: project.githubUrl,
        featured: project.featured,
        status: project.status,
        projectDate: project.projectDate,
      });
      showToast(`Uploaded screenshot for "${project.title}".`, 'success');
    } catch (err) {
      showToast(formatErrorMessage(err, 'Failed to upload project image.'), 'error');
    } finally {
      setUploadingProjectId(null);
    }
  };

  return (
    <AdminLayout
      title="Projects"
      subtitle="Manage portfolio projects, screenshots, technologies, and visibility"
      action={
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </Link>
      }
    >
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title or technology..."
            className="w-full rounded-lg border border-slate-700 bg-[#0B1120] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          <label htmlFor="category-filter" className="text-xs font-medium text-slate-400 shrink-0">
            Category:
          </label>
          <select
            id="category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects List */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading projects...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-300">No matching projects found.</p>
            <Link
              to="/admin/projects/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              Add New Project
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-[#0B1120] text-xs font-semibold text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Category &amp; Status</th>
                  <th className="px-4 py-3.5">Technologies</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filtered.map((project) => (
                  <tr key={project.id} className="hover:bg-[#162033]/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <Link
                          to={`/admin/projects/edit/${project.id}`}
                          title="Edit project & upload screenshot"
                          className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-[#0B1120] hover:border-blue-500/60 transition-colors block"
                        >
                          {project.thumbnailUrl ? (
                            <PortfolioImage
                              src={project.thumbnailUrl}
                              alt={project.title}
                              className="h-full w-full object-cover"
                              fallback={
                                <ProjectPlaceholder
                                  title={project.title}
                                  category={project.category}
                                  compact
                                />
                              }
                            />
                          ) : (
                            <ProjectPlaceholder
                              title={project.title}
                              category={project.category}
                              compact
                            />
                          )}
                        </Link>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-white truncate max-w-[220px]">
                              {project.title}
                            </p>
                            {project.featured && (
                              <Star className="h-3.5 w-3.5 text-violet-400 fill-violet-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-400 truncate max-w-[240px]">
                            /{project.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="text-xs font-medium text-slate-200">{project.category}</p>
                      <p className="text-xs text-slate-400">{project.status}</p>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {project.technologies.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-slate-700 bg-[#0B1120] px-2 py-0.5 text-[11px] font-medium text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                        {project.technologies.length > 3 && (
                          <span className="text-[11px] text-slate-400 tabular-nums px-1">
                            +{project.technologies.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-300 whitespace-nowrap tabular-nums">
                      {project.projectDate || '—'}
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <div className="group relative inline-flex overflow-hidden rounded-lg">
                          <button
                            type="button"
                            disabled={uploadingProjectId === project.id}
                            onClick={(e) =>
                              (e.currentTarget.nextElementSibling as HTMLInputElement | null)?.click()
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-500/40 bg-blue-600/15 px-2.5 py-1.5 text-xs font-medium text-blue-300 group-hover:bg-blue-600/25 transition-colors disabled:opacity-50"
                          >
                            {uploadingProjectId === project.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            Upload Project Image
                          </button>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            disabled={uploadingProjectId === project.id}
                            onChange={(e) => void handleQuickImageUpload(project, e)}
                            aria-label={`Upload Project Image for ${project.title}`}
                            className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                          />
                        </div>
                        <Link
                          to={`/admin/projects/edit/${project.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500/60 hover:text-blue-400 transition-colors"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setProjectToDelete(project)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(projectToDelete)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${projectToDelete?.title}"? Any uploaded thumbnail and gallery images will also be removed.`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setProjectToDelete(null)}
      />
    </AdminLayout>
  );
}
