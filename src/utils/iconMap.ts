import {
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode,
  Flame,
  GitBranch,
  Globe,
  HardDrive,
  Laptop,
  Layers,
  Layout,
  Lock,
  Network,
  Package,
  Server,
  Settings,
  Terminal,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export interface SkillIconOption {
  key: string;
  label: string;
  icon: LucideIcon;
}

export const SKILL_ICON_OPTIONS: SkillIconOption[] = [
  { key: 'code', label: 'Code / Markup', icon: Code2 },
  { key: 'file-code', label: 'Stylesheet / Script', icon: FileCode },
  { key: 'braces', label: 'JavaScript / JSON', icon: Braces },
  { key: 'layers', label: 'React / Framework', icon: Layers },
  { key: 'layout', label: 'UI / Responsive', icon: Layout },
  { key: 'globe', label: 'Web / HTTP', icon: Globe },
  { key: 'server', label: 'Backend / Server', icon: Server },
  { key: 'terminal', label: 'Python / CLI', icon: Terminal },
  { key: 'network', label: 'APIs / REST', icon: Network },
  { key: 'cpu', label: 'Flask / Runtime', icon: Cpu },
  { key: 'database', label: 'SQL / Database', icon: Database },
  { key: 'flame', label: 'Firebase', icon: Flame },
  { key: 'hard-drive', label: 'Firestore / Storage', icon: HardDrive },
  { key: 'git-branch', label: 'Git / Version Control', icon: GitBranch },
  { key: 'package', label: 'GitHub / Packages', icon: Package },
  { key: 'laptop', label: 'VS Code / IDE', icon: Laptop },
  { key: 'wrench', label: 'Dev Tools', icon: Wrench },
  { key: 'settings', label: 'Configuration', icon: Settings },
  { key: 'lock', label: 'Security / Auth', icon: Lock },
];

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  SKILL_ICON_OPTIONS.map((opt) => [opt.key, opt.icon]),
);

export function getSkillIcon(key: string): LucideIcon {
  return ICON_MAP[key] || Code2;
}
