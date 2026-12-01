import {
  ArrowLeft,
  FolderOpen,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ImageUploader, type ImageUploaderHandle } from '../../components/admin/ImageUploader';
import { PortfolioImage } from '../../components/common/PortfolioImage';
import { useToast } from '../../components/common/Toast';
import { formatErrorMessage } from '../../firebase/errorHandler';
import { createProject, getProjectById, updateProject } from '../../services/projectsService';
import { deleteStorageFile, uploadPortfolioImage } from '../../services/storageService';
import type { GalleryImage, ProjectStatus } from '../../types/portfolio';
import { generateSlug } from '../../utils/slugify';
import { isSafeHttpUrl, VALIDATION_LIMITS } from '../../utils/validation';

const PROJECT_CATEGORIES = [
  'Portfolio Website',
  'Web Application',
  'E-Commerce Website',
  'Full-Stack App',
  'API & Backend',
  'Landing Page',
];

const STATUS_OPTIONS: ProjectStatus[] = ['Live', 'Completed', 'In Progress', 'Draft'];

export function AdminProjectFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const galleryInputId = useId();
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const thumbnailUploaderRef = useRef<ImageUploaderHandle | null>(null);

  const [uploadEntityId] = useState(() => id || `proj_${Date.now()}`);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [galleryDragging, setGalleryDragging] = useState(false);
  const [slugTouched, setSlugTouched] = useState(isEditing);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [category, setCategory] = useState('Web Application');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [thumbnailPath, setThumbnailPath] = useState('');
  const [initialThumbnailPath, setInitialThumbnailPath] = useState('');
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [techInput, setTechInput] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<ProjectStatus>('Completed');
  const [projectDate, setProjectDate] = useState('2026');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      try {
        const project = await getProjectById(id);
        if (!active) return;
        if (!project) {
          showToast('Project not found.', 'error');
          navigate('/admin/projects', { replace: true });
          return;
        }
        setTitle(project.title);
        setSlug(project.slug);
        setShortDescription(project.shortDescription);
        setFullDescription(project.fullDescription);
        setCategory(project.category);
        setThumbnailUrl(project.thumbnailUrl);
        setThumbnailPath(project.thumbnailPath);
        setInitialThumbnailPath(project.thumbnailPath);
        setGalleryImages(project.galleryImages || []);
        setTechnologies(project.technologies || []);
        setLiveUrl(project.liveUrl);
        setGithubUrl(project.githubUrl);
        setFeatured(project.featured);
        setStatus(project.status);
        setProjectDate(project.projectDate || '2026');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load project.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, navigate, showToast]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(generateSlug(val));
    }
  };

  const handleAddTech = () => {
    const cleaned = techInput.trim();
    if (!cleaned) return;
    if (technologies.length >= VALIDATION_LIMITS.PROJECT.TECH_MAX_COUNT) {
      showToast(`Maximum ${VALIDATION_LIMITS.PROJECT.TECH_MAX_COUNT} technologies allowed.`, 'info');
      return;
    }
    if (!technologies.includes(cleaned)) {
      setTechnologies((prev) => [...prev, cleaned.slice(0, VALIDATION_LIMITS.PROJECT.TECH_ITEM_MAX)]);
    }
    setTechInput('');
  };

  const uploadGalleryFiles = async (files: File[]) => {
    if (files.length === 0) return;

    const remainingSlots = VALIDATION_LIMITS.PROJECT.GALLERY_MAX - galleryImages.length;
    if (remainingSlots <= 0) {
      showToast(`Maximum ${VALIDATION_LIMITS.PROJECT.GALLERY_MAX} gallery images allowed.`, 'info');
      return;
    }

    setGalleryUploading(true);
    try {
      const selected = files.slice(0, remainingSlots);
      const uploaded: GalleryImage[] = [];
      for (const file of selected) {
        const res = await uploadPortfolioImage(file, 'projects', uploadEntityId);
        uploaded.push({ url: res.url, path: res.path });
      }
      setGalleryImages((prev) => [...prev, ...uploaded]);
      showToast(`Uploaded ${uploaded.length} gallery image(s).`, 'success');
    } catch (err) {
      showToast(formatErrorMessage(err, 'Gallery upload failed.'), 'error');
    } finally {
      setGalleryUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    await uploadGalleryFiles(files);
  };

  const handleGalleryDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setGalleryDragging(false);
    if (galleryUploading || galleryImages.length >= VALIDATION_LIMITS.PROJECT.GALLERY_MAX) return;
    const files = Array.from(e.dataTransfer.files || []);
    void uploadGalleryFiles(files);
  };

  const handleRemoveGalleryImage = async (index: number) => {
    const target = galleryImages[index];
    if (target?.path) {
      await deleteStorageFile(target.path);
    }
    setGalleryImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg(null);

    if (title.trim().length < VALIDATION_LIMITS.PROJECT.TITLE_MIN) {
      setErrorMsg('Project title must be at least 2 characters.');
      return;
    }
    if (shortDescription.trim().length < VALIDATION_LIMITS.PROJECT.SHORT_DESC_MIN) {
      setErrorMsg('Short description must be at least 10 characters.');
      return;
    }
    if (fullDescription.trim().length < VALIDATION_LIMITS.PROJECT.FULL_DESC_MIN) {
      setErrorMsg('Detailed description must be at least 10 characters.');
      return;
    }
    if (liveUrl.trim() && !isSafeHttpUrl(liveUrl)) {
      setErrorMsg('Live Website URL must start with http:// or https://');
      return;
    }
    if (githubUrl.trim() && !isSafeHttpUrl(githubUrl)) {
      setErrorMsg('GitHub Repository URL must start with http:// or https://');
      return;
    }

    setSaving(true);
    try {
      // Ensure any staged thumbnail image is uploaded before saving project record
      let finalThumbUrl = thumbnailUrl.trim();
      let finalThumbPath = thumbnailPath.trim();
      if (thumbnailUploaderRef.current) {
        const uploadedThumb = await thumbnailUploaderRef.current.ensureUploaded();
        finalThumbUrl = uploadedThumb.url.trim();
        finalThumbPath = uploadedThumb.path.trim();
      }

      const payload = {
        title: title.trim(),
        slug: generateSlug(slug || title),
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim(),
        category: category.trim() || 'Web Application',
        thumbnailUrl: finalThumbUrl,
        thumbnailPath: finalThumbPath,
        galleryImages,
        technologies,
        liveUrl: liveUrl.trim(),
        githubUrl: githubUrl.trim(),
        featured,
        status,
        projectDate: projectDate.trim() || '2026',
      };

      if (isEditing && id) {
        await updateProject(id, payload);
        if (initialThumbnailPath && initialThumbnailPath !== finalThumbPath) {
          await deleteStorageFile(initialThumbnailPath);
        }
        showToast('Project updated successfully.', 'success');
      } else {
        await createProject(payload, uploadEntityId);
        showToast('Project published to your portfolio.', 'success');
      }
      navigate('/admin/projects');
    } catch (err) {
      const msg = formatErrorMessage(err, 'Failed to save project.');
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title={isEditing ? 'Edit Project' : 'Add Project'}
      subtitle="Upload screenshots, configure technologies, and publish to your portfolio"
      action={
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-12 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-400" />
          <p className="mt-2 text-sm text-slate-400">Loading project details...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Prominent Project Image & Gallery Upload Section */}
          <section className="rounded-xl border border-slate-800 bg-[#111827] p-6">
            <div className="border-b border-slate-800 pb-4 mb-5">
              <h2 className="font-display text-base font-semibold text-white">
                Project Images &amp; Screenshots
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Upload a primary cover thumbnail and optional gallery screenshots from your computer (JPG, JPEG, PNG, WebP).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ImageUploader
                  ref={thumbnailUploaderRef}
                  label="Project Thumbnail / Cover Screenshot"
                  imageUrl={thumbnailUrl}
                  imagePath={thumbnailPath}
                  folder="projects"
                  entityId={uploadEntityId}
                  uploadButtonLabel="Upload Project Screenshot"
                  browseButtonLabel="Browse from Computer"
                  onChange={({ url, path }) => {
                    setThumbnailUrl(url);
                    setThumbnailPath(path);
                  }}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-200">
                    Project Gallery Screenshots ({galleryImages.length}/
                    {VALIDATION_LIMITS.PROJECT.GALLERY_MAX})
                  </span>
                  <div className="group relative inline-flex overflow-hidden rounded-lg">
                    <button
                      type="button"
                      disabled={
                        galleryUploading ||
                        galleryImages.length >= VALIDATION_LIMITS.PROJECT.GALLERY_MAX
                      }
                      onClick={() => galleryInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 group-hover:border-blue-500/60 group-hover:text-white transition-colors disabled:opacity-50"
                    >
                      {galleryUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
                      ) : (
                        <FolderOpen className="h-3.5 w-3.5 text-blue-400" />
                      )}
                      Browse from Computer
                    </button>
                    <input
                      id={galleryInputId}
                      ref={galleryInputRef}
                      type="file"
                      multiple
                      accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                      disabled={
                        galleryUploading ||
                        galleryImages.length >= VALIDATION_LIMITS.PROJECT.GALLERY_MAX
                      }
                      onChange={(e) => void handleGalleryUpload(e)}
                      aria-label="Upload Gallery Screenshots"
                      className="sr-only"
                    />
                  </div>
                </div>

                {galleryImages.length === 0 ? (
                  <label
                    htmlFor={galleryUploading ? undefined : galleryInputId}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setGalleryDragging(true);
                    }}
                    onDragLeave={() => setGalleryDragging(false)}
                    onDrop={handleGalleryDrop}
                    className={`mt-3 flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors min-h-[180px] ${
                      galleryDragging
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-slate-700 bg-[#0B1120] hover:border-blue-500/70'
                    }`}
                  >
                    {galleryUploading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                        <p className="mt-2.5 text-xs font-medium text-slate-300">
                          Uploading gallery screenshots...
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload className="h-5 w-5 text-blue-400" />
                        <p className="mt-2.5 text-xs font-semibold text-white">
                          Upload Multiple Gallery Screenshots
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Click to browse or drag and drop PNG, JPG, JPEG, or WebP files
                        </p>
                      </>
                    )}
                  </label>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {galleryImages.map((img, idx) => (
                      <div
                        key={img.url}
                        className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-slate-700 bg-[#0B1120]"
                      >
                        <PortfolioImage
                          src={img.url}
                          alt={`Gallery screenshot ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => void handleRemoveGalleryImage(idx)}
                          aria-label="Remove gallery image"
                          className="absolute right-1.5 top-1.5 rounded-md bg-slate-900/90 border border-slate-700 p-1 text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Main Details */}
            <div className="space-y-5 rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-8">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-title" className="block text-sm font-medium text-slate-200">
                    Project Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.PROJECT.TITLE_MAX}
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g., E-Commerce Website"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="proj-slug" className="block text-sm font-medium text-slate-200">
                    Project Slug
                  </label>
                  <input
                    id="proj-slug"
                    type="text"
                    maxLength={VALIDATION_LIMITS.PROJECT.SLUG_MAX}
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(generateSlug(e.target.value));
                    }}
                    placeholder="e-commerce-website"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm font-mono text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="proj-short" className="block text-sm font-medium text-slate-200">
                  Short Description <span className="text-red-400">*</span>
                </label>
                <textarea
                  id="proj-short"
                  rows={2}
                  required
                  maxLength={VALIDATION_LIMITS.PROJECT.SHORT_DESC_MAX}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Concise summary displayed on the project card..."
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="proj-full" className="block text-sm font-medium text-slate-200">
                  Detailed Description <span className="text-red-400">*</span>
                </label>
                <textarea
                  id="proj-full"
                  rows={5}
                  required
                  maxLength={VALIDATION_LIMITS.PROJECT.FULL_DESC_MAX}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Full overview, architecture, and features shown in the project details modal..."
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Technologies Input */}
              <div>
                <label htmlFor="proj-tech" className="block text-sm font-medium text-slate-200">
                  Technologies Used
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="proj-tech"
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTech();
                      }
                    }}
                    placeholder="Add technology (e.g., React, Python, Firestore) and press Enter"
                    className="flex-1 rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTech}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>

                {technologies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1 text-xs font-medium text-slate-200"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() =>
                            setTechnologies((prev) => prev.filter((item) => item !== tech))
                          }
                          aria-label={`Remove ${tech}`}
                          className="text-slate-400 hover:text-red-400"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Links */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-live" className="block text-sm font-medium text-slate-200">
                    Live Website URL
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    maxLength={VALIDATION_LIMITS.PROJECT.URL_MAX}
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://my-project.vercel.app"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="proj-github" className="block text-sm font-medium text-slate-200">
                    GitHub Repository URL
                  </label>
                  <input
                    id="proj-github"
                    type="url"
                    maxLength={VALIDATION_LIMITS.PROJECT.URL_MAX}
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username/repo"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right Sidebar: Metadata */}
            <div className="space-y-5 lg:col-span-4">
              <div className="space-y-4 rounded-xl border border-slate-800 bg-[#111827] p-6">
                <div>
                  <label htmlFor="proj-cat" className="block text-sm font-medium text-slate-200">
                    Project Category
                  </label>
                  <input
                    id="proj-cat"
                    list="project-categories-list"
                    maxLength={VALIDATION_LIMITS.PROJECT.CATEGORY_MAX}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                  <datalist id="project-categories-list">
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="proj-status"
                      className="block text-sm font-medium text-slate-200"
                    >
                      Status
                    </label>
                    <select
                      id="proj-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                      className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="proj-date" className="block text-sm font-medium text-slate-200">
                      Project Date
                    </label>
                    <input
                      id="proj-date"
                      type="text"
                      maxLength={VALIDATION_LIMITS.PROJECT.DATE_MAX}
                      value={projectDate}
                      onChange={(e) => setProjectDate(e.target.value)}
                      placeholder="2026"
                      className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 cursor-pointer">
                  <span className="text-sm font-medium text-slate-200">Featured Project</span>
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
            <Link
              to="/admin/projects"
              className="rounded-lg border border-slate-700 bg-[#111827] px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditing ? 'Save Changes' : 'Publish Project'}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
