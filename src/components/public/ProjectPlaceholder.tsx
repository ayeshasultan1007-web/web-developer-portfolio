import { Image as ImageIcon } from 'lucide-react';

interface ProjectPlaceholderProps {
  title: string;
  category: string;
  compact?: boolean;
}

export function ProjectPlaceholder({ title, category, compact = false }: ProjectPlaceholderProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#0B1120] to-[#131B2E] p-5">
      {/* Minimal browser top chrome */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-slate-700" />
          <span className="h-2 w-2 rounded-full bg-slate-700" />
          <span className="h-2 w-2 rounded-full bg-slate-700" />
        </div>
        <span className="text-[11px] font-medium text-slate-400 truncate max-w-[160px]">
          {category}
        </span>
      </div>

      {/* Center wireframe preview */}
      <div className="my-auto flex flex-col items-center justify-center py-4 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/30 bg-[#111827] text-blue-400">
          <ImageIcon className="h-5 w-5" />
        </div>
        {!compact && (
          <>
            <p className="mt-3 font-display text-sm font-semibold text-slate-100 line-clamp-1">
              {title}
            </p>
            <p className="mt-1 text-xs text-slate-400">Screenshot awaiting upload</p>
          </>
        )}
      </div>

      {/* Subtle wireframe footer bars */}
      <div className="space-y-1.5 opacity-50" aria-hidden="true">
        <div className="h-1.5 w-2/3 rounded-sm bg-slate-700" />
        <div className="h-1.5 w-1/2 rounded-sm bg-slate-700" />
      </div>
    </div>
  );
}
