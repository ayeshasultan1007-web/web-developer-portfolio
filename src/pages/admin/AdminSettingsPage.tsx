import { Loader2, Save } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ImageUploader, type ImageUploaderHandle } from '../../components/admin/ImageUploader';
import { useToast } from '../../components/common/Toast';
import { DEFAULT_PROFILE, DEFAULT_SETTINGS } from '../../constants/defaultData';
import { subscribeProfile, updateProfile } from '../../services/profileService';
import { subscribeSettings, updateSettings } from '../../services/settingsService';
import type { Profile, WebsiteSettings } from '../../types/portfolio';
import { isSafeHttpUrl, isValidEmail, VALIDATION_LIMITS } from '../../utils/validation';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const profileUploaderRef = useRef<ImageUploaderHandle | null>(null);

  const [settings, setSettings] = useState<Omit<WebsiteSettings, 'updatedAt'>>(DEFAULT_SETTINGS);
  const [profile, setProfile] = useState<Omit<Profile, 'updatedAt'>>(DEFAULT_PROFILE);

  useEffect(() => {
    let sDone = false;
    let pDone = false;
    const check = () => {
      if (sDone && pDone) setLoading(false);
    };

    const unsubS = subscribeSettings((data) => {
      if (data) {
        const { updatedAt: _u, ...rest } = data;
        setSettings(rest);
      }
      sDone = true;
      check();
    });

    const unsubP = subscribeProfile((data) => {
      if (data) {
        const { updatedAt: _u, ...rest } = data;
        setProfile(rest);
      }
      pDone = true;
      check();
    });

    return () => {
      unsubS();
      unsubP();
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    if (settings.websiteName.trim().length < VALIDATION_LIMITS.SETTINGS.SITE_NAME_MIN) {
      showToast('Website name must be at least 2 characters.', 'error');
      return;
    }
    if (settings.heroTitle.trim().length < VALIDATION_LIMITS.SETTINGS.HERO_TITLE_MIN) {
      showToast('Hero title must be at least 2 characters.', 'error');
      return;
    }
    if (settings.heroDescription.trim().length < VALIDATION_LIMITS.SETTINGS.HERO_DESC_MIN) {
      showToast('Hero description must be at least 10 characters.', 'error');
      return;
    }
    if (profile.contactEmail.trim() && !isValidEmail(profile.contactEmail)) {
      showToast('Please enter a valid contact email.', 'error');
      return;
    }
    if (
      !isSafeHttpUrl(profile.githubUrl) ||
      !isSafeHttpUrl(profile.linkedinUrl) ||
      !isSafeHttpUrl(profile.resumeUrl)
    ) {
      showToast('Social and resume links must start with http:// or https://', 'error');
      return;
    }

    setSaving(true);
    try {
      let finalProfile = { ...profile };
      if (profileUploaderRef.current) {
        const uploaded = await profileUploaderRef.current.ensureUploaded();
        finalProfile = {
          ...finalProfile,
          profileImage: uploaded.url,
          profileImagePath: uploaded.path,
        };
      }

      await Promise.all([
        updateSettings(settings),
        updateProfile({
          ...finalProfile,
          heroIntroduction: settings.heroDescription,
        }),
      ]);
      showToast('Website settings saved and synced to public portfolio.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Website Settings"
      subtitle="Manage branding, hero copy, social links, profile image, and footer text"
    >
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center text-sm text-slate-400">
          Loading website settings...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-site-name" className="block text-sm font-medium text-slate-200">
                  Website Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="set-site-name"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.SETTINGS.SITE_NAME_MAX}
                  value={settings.websiteName}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, websiteName: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="set-hero-title" className="block text-sm font-medium text-slate-200">
                  Hero Title <span className="text-red-400">*</span>
                </label>
                <input
                  id="set-hero-title"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.SETTINGS.HERO_TITLE_MAX}
                  value={settings.heroTitle}
                  onChange={(e) => setSettings((prev) => ({ ...prev, heroTitle: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-hero-desc" className="block text-sm font-medium text-slate-200">
                Hero Description <span className="text-red-400">*</span>
              </label>
              <textarea
                id="set-hero-desc"
                rows={3}
                required
                maxLength={VALIDATION_LIMITS.SETTINGS.HERO_DESC_MAX}
                value={settings.heroDescription}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, heroDescription: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-email" className="block text-sm font-medium text-slate-200">
                  Contact Email
                </label>
                <input
                  id="set-email"
                  type="email"
                  maxLength={VALIDATION_LIMITS.MESSAGE.EMAIL_MAX}
                  value={profile.contactEmail}
                  onChange={(e) =>
                    setProfile((prev) => ({ ...prev, contactEmail: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="set-resume" className="block text-sm font-medium text-slate-200">
                  Resume Link
                </label>
                <input
                  id="set-resume"
                  type="url"
                  maxLength={VALIDATION_LIMITS.PROJECT.URL_MAX}
                  value={profile.resumeUrl}
                  onChange={(e) => setProfile((prev) => ({ ...prev, resumeUrl: e.target.value }))}
                  placeholder="https://example.com/resume.pdf"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-github" className="block text-sm font-medium text-slate-200">
                  GitHub Link
                </label>
                <input
                  id="set-github"
                  type="url"
                  maxLength={VALIDATION_LIMITS.PROJECT.URL_MAX}
                  value={profile.githubUrl}
                  onChange={(e) => setProfile((prev) => ({ ...prev, githubUrl: e.target.value }))}
                  placeholder="https://github.com/username"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="set-linkedin" className="block text-sm font-medium text-slate-200">
                  LinkedIn Link
                </label>
                <input
                  id="set-linkedin"
                  type="url"
                  maxLength={VALIDATION_LIMITS.PROJECT.URL_MAX}
                  value={profile.linkedinUrl}
                  onChange={(e) => setProfile((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
                  placeholder="https://linkedin.com/in/username"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-footer" className="block text-sm font-medium text-slate-200">
                Footer Text <span className="text-red-400">*</span>
              </label>
              <input
                id="set-footer"
                type="text"
                required
                maxLength={VALIDATION_LIMITS.SETTINGS.FOOTER_MAX}
                value={settings.footerText}
                onChange={(e) => setSettings((prev) => ({ ...prev, footerText: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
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
                    Saving Settings...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Settings
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-4 h-fit">
            <ImageUploader
              ref={profileUploaderRef}
              label="Profile Image"
              imageUrl={profile.profileImage}
              imagePath={profile.profileImagePath}
              folder="profile"
              entityId="main"
              aspectClass="aspect-square"
              uploadButtonLabel="Upload Profile Photo"
              onChange={({ url, path }) =>
                setProfile((prev) => ({
                  ...prev,
                  profileImage: url,
                  profileImagePath: path,
                }))
              }
            />
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
