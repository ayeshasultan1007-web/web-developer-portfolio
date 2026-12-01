import { ArrowDown, ArrowUp, Edit3, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../components/common/Toast';
import {
  createSkill,
  deleteSkill,
  reorderSkills,
  subscribeSkills,
  updateSkill,
} from '../../services/skillsService';
import type { Skill } from '../../types/portfolio';
import { getSkillIcon, SKILL_ICON_OPTIONS } from '../../utils/iconMap';
import { VALIDATION_LIMITS } from '../../utils/validation';

const DEFAULT_CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Database',
  'Tools',
];

export function AdminSkillsPage() {
  const { showToast } = useToast();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Frontend Development');
  const [icon, setIcon] = useState('code');
  const [skillToDelete, setSkillToDelete] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsub = subscribeSkills((data) => {
      setSkills(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const allCategories = useMemo(() => {
    const set = new Set([...DEFAULT_CATEGORIES, ...skills.map((s) => s.category)]);
    return Array.from(set);
  }, [skills]);

  const resetForm = () => {
    setEditingSkill(null);
    setName('');
    setCategory('Frontend Development');
    setIcon('code');
  };

  const handleEditClick = (skill: Skill) => {
    setEditingSkill(skill);
    setName(skill.name);
    setCategory(skill.category);
    setIcon(skill.icon || 'code');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const cleanName = name.trim();
    const cleanCat = category.trim();
    if (!cleanName || cleanCat.length < VALIDATION_LIMITS.SKILL.CATEGORY_MIN) {
      showToast('Please enter a valid skill name and category.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingSkill) {
        await updateSkill(editingSkill.id, {
          name: cleanName,
          category: cleanCat,
          icon,
          displayOrder: editingSkill.displayOrder,
        });
        showToast(`Updated skill "${cleanName}".`, 'success');
      } else {
        const nextOrder =
          skills.length > 0 ? Math.max(...skills.map((s) => s.displayOrder)) + 1 : 1;
        await createSkill({
          name: cleanName,
          category: cleanCat,
          icon,
          displayOrder: nextOrder,
        });
        showToast(`Added skill "${cleanName}".`, 'success');
      }
      resetForm();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save skill.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= skills.length) return;
    const reordered = [...skills];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    setSkills(reordered);

    try {
      await reorderSkills(reordered);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to reorder skills.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!skillToDelete) return;
    setDeleting(true);
    try {
      await deleteSkill(skillToDelete.id);
      showToast(`Deleted "${skillToDelete.name}".`, 'success');
      if (editingSkill?.id === skillToDelete.id) {
        resetForm();
      }
      setSkillToDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete skill.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Skills Management"
      subtitle="Add, categorize, pick icons, and reorder skills shown on your public portfolio"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Add / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              {editingSkill ? 'Edit Skill' : 'Add New Skill'}
            </h2>
            {editingSkill && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            )}
          </div>

          <div>
            <label htmlFor="skill-name" className="block text-sm font-medium text-slate-200">
              Skill Name <span className="text-red-400">*</span>
            </label>
            <input
              id="skill-name"
              type="text"
              required
              maxLength={VALIDATION_LIMITS.SKILL.NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., TypeScript"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="skill-category" className="block text-sm font-medium text-slate-200">
              Category <span className="text-red-400">*</span>
            </label>
            <input
              id="skill-category"
              list="skill-categories-list"
              required
              maxLength={VALIDATION_LIMITS.SKILL.CATEGORY_MAX}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Select or type new category"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <datalist id="skill-categories-list">
              {allCategories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
            <p className="mt-1 text-xs text-slate-400">
              Pick an existing category or type a new category name to create one.
            </p>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-200">Select Icon</span>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {SKILL_ICON_OPTIONS.map((opt) => {
                const IconComp = opt.icon;
                const active = icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    title={opt.label}
                    aria-label={opt.label}
                    onClick={() => setIcon(opt.key)}
                    className={`flex h-10 items-center justify-center rounded-lg border transition-colors ${
                      active
                        ? 'border-blue-500 bg-blue-500/15 text-blue-400'
                        : 'border-slate-700 bg-[#0B1120] text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <IconComp className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingSkill ? (
              <Save className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {editingSkill ? 'Update Skill' : 'Add Skill'}
          </button>
        </form>

        {/* Skills List & Ordering */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827] lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-white">
              Configured Skills ({skills.length})
            </h2>
            <span className="text-xs text-slate-400">Use arrows to reorder display sequence</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">Loading skills...</div>
          ) : skills.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No skills added yet. Use the form on the left to add your first skill.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {skills.map((skill, idx) => {
                const IconComp = getSkillIcon(skill.icon);
                return (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#162033]/70 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-6 text-xs font-medium text-slate-500 tabular-nums">
                        {idx + 1}.
                      </span>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#0B1120] text-blue-400">
                        <IconComp className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{skill.name}</p>
                        <p className="text-xs text-slate-400 truncate">{skill.category}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void handleMove(idx, -1)}
                        aria-label={`Move ${skill.name} up`}
                        className="rounded-lg border border-slate-700 bg-[#0B1120] p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === skills.length - 1}
                        onClick={() => void handleMove(idx, 1)}
                        aria-label={`Move ${skill.name} down`}
                        className="rounded-lg border border-slate-700 bg-[#0B1120] p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditClick(skill)}
                        aria-label={`Edit ${skill.name}`}
                        className="rounded-lg border border-slate-700 bg-[#0B1120] p-1.5 text-slate-300 hover:border-blue-500/60 hover:text-blue-400"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSkillToDelete(skill)}
                        aria-label={`Delete ${skill.name}`}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(skillToDelete)}
        title="Delete Skill"
        description={`Remove "${skillToDelete?.name}" from your portfolio skills?`}
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setSkillToDelete(null)}
      />
    </AdminLayout>
  );
}
