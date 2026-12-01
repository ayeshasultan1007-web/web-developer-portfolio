import { Loader2, Save } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ImageUploader, type ImageUploaderHandle } from '../../components/admin/ImageUploader';
import { useToast } from '../../components/common/Toast';
import { DEFAULT_PROFILE } from '../../constants/defaultData';
import { formatErrorMessage } from '../../firebase/errorHandler';
import { subscribeProfile, updateProfile } from '../../services/profileService';
import type { Profile } from '../../types/portfolio';
import { isSafeHttpUrl, VALIDATION_LIMITS } from '../../utils/validation';

export function AdminAboutPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const profileUploaderRef = useRef<ImageUploaderHandle | null>(null);

  const [form, setForm] = useState<Omit<Profile, 'updatedAt'>>(DEFAULT_PROFILE);

  useEffect(() => {
    const unsub = subscribeProfile((data) => {
      if (data) {
        const { updatedAt: _u, ...rest } = data;
        setForm(rest);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    if (form.name.trim().length < VALIDATION_LIMITS.PROFILE.NAME_MIN) {
      showToast('Name must be at least 2 characters.', 'error');
      return;
    }
    if (form.heroIntroduction.trim().length < VALIDATION_LIMITS.PROFILE.HERO_INTRO_MIN) {
      showToast('Hero introduction must be at least 10 characters.', 'error');
      return;
    }
    if (form.aboutDescription.trim().length < VALIDATION_LIMITS.PROFILE.ABOUT_MIN) {
      showToast('About Me description must be at least 10 characters.', 'error');
      return;
    }
    if (form.resumeUrl.trim() && !isSafeHttpUrl(form.resumeUrl)) {
      showToast('Resume link must start with http:// or https://', 'error');
      return;
    }

    setSaving(true);
    try {
      let finalForm = { ...form };
      if (profileUploaderRef.current) {
        const uploaded = await profileUploaderRef.current.ensureUploaded();
        finalForm = {
          ...finalForm,
          profileImage: uploaded.url,
          profileImagePath: uploaded.path,
        };
      }
      await updateProfile(finalForm);
      showToast('Profile and About Me updated.', 'success');
    } catch (err) {
      showToast(formatErrorMessage(err, 'Failed to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="About Me & Profile"
      subtitle="Update your developer bio, hero introduction, profile image, and resume link"
    >
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center text-sm text-slate-400">
          Loading profile...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium text-slate-200">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.PROFILE.NAME_MAX}
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-title" className="block text-sm font-medium text-slate-200">
                  Professional Title <span className="text-red-400">*</span>
                </label>
                <input
                  id="prof-title"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.PROFILE.TITLE_MAX}
                  value={form.professionalTitle}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, professionalTitle: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-hero-intro" className="block text-sm font-medium text-slate-200">
                Hero Introduction <span className="text-red-400">*</span>
              </label>
              <textarea
                id="prof-hero-intro"
                rows={3}
                required
                maxLength={VALIDATION_LIMITS.PROFILE.HERO_INTRO_MAX}
                value={form.heroIntroduction}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, heroIntroduction: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-about" className="block text-sm font-medium text-slate-200">
                About Me Description <span className="text-red-400">*</span>
              </label>
              <textarea
                id="prof-about"
                rows={6}
                required
                maxLength={VALIDATION_LIMITS.PROFILE.ABOUT_MAX}
                value={form.aboutDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, aboutDescription: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-resume" className="block text-sm font-medium text-slate-200">
                Resume / CV URL (Optional)
              </label>
              <input
                id="prof-resume"
                type="url"
                maxLength={VALIDATION_LIMITS.PROJECT.URL_MAX}
                value={form.resumeUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, resumeUrl: e.target.value }))}
                placeholder="https://example.com/ayesha-sultan-resume.pdf"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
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
                    Save Profile Changes
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-4 h-fit">
            <ImageUploader
              ref={profileUploaderRef}
              label="Profile Photo"
              imageUrl={form.profileImage}
              imagePath={form.profileImagePath}
              folder="profile"
              entityId="main"
              aspectClass="aspect-square"
              uploadButtonLabel="Upload Profile Photo"
              onChange={({ url, path }) =>
                setForm((prev) => ({
                  ...prev,
                  profileImage: url,
                  profileImagePath: path,
                }))
              }
            />
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              Click &ldquo;Save Profile Changes&rdquo; after uploading or removing your profile photo.
            </p>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
