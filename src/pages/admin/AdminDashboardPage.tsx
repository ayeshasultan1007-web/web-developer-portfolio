import {
  ArrowRight,
  FolderKanban,
  Mail,
  MailOpen,
  Plus,
  Settings,
  Star,
  UserCircle,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { subscribeMessages } from '../../services/messagesService';
import { subscribeAdminProjects } from '../../services/projectsService';
import { subscribeSkills } from '../../services/skillsService';
import type { ContactMessage, Project, Skill } from '../../types/portfolio';

export function AdminDashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let pLoaded = false;
    let sLoaded = false;
    let mLoaded = false;
    const checkDone = () => {
      if (pLoaded && sLoaded && mLoaded) setLoading(false);
    };

    const unsubP = subscribeAdminProjects((data) => {
      setProjects(data);
      pLoaded = true;
      checkDone();
    });
    const unsubS = subscribeSkills((data) => {
      setSkills(data);
      sLoaded = true;
      checkDone();
    });
    const unsubM = subscribeMessages((data) => {
      setMessages(data);
      mLoaded = true;
      checkDone();
    });

    return () => {
      unsubP();
      unsubS();
      unsubM();
    };
  }, []);

  const totalProjects = projects.length;
  const featuredProjects = projects.filter((p) => p.featured).length;
  const totalSkills = skills.length;
  const totalMessages = messages.length;
  const unreadMessages = messages.filter((m) => !m.isRead).length;

  const stats = [
    { label: 'Total Projects', value: totalProjects, icon: FolderKanban, accent: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { label: 'Featured Projects', value: featuredProjects, icon: Star, accent: 'text-violet-400 bg-violet-500/10 border-violet-500/20' },
    { label: 'Total Skills', value: totalSkills, icon: Wrench, accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
    { label: 'Total Messages', value: totalMessages, icon: MailOpen, accent: 'text-slate-300 bg-slate-800 border-slate-700' },
    { label: 'Unread Messages', value: unreadMessages, icon: Mail, accent: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  ];

  const recentProjects = projects.slice(0, 5);
  const recentMessages = messages.slice(0, 5);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Live overview of your portfolio content and visitor inquiries"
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
      {/* Statistics Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800 bg-[#111827] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">{stat.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${stat.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-white tabular-nums">
                {loading ? '—' : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 rounded-xl border border-slate-800 bg-[#111827] p-5">
        <h2 className="font-display text-sm font-semibold text-white">Quick Actions</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/admin/projects/new"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1120] px-4 py-3 text-sm font-medium text-slate-200 hover:border-blue-500/40 hover:bg-[#162033] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Plus className="h-4 w-4 text-blue-400" />
              New Project
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
          </Link>
          <Link
            to="/admin/skills"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1120] px-4 py-3 text-sm font-medium text-slate-200 hover:border-blue-500/40 hover:bg-[#162033] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Wrench className="h-4 w-4 text-blue-400" />
              Manage Skills
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
          </Link>
          <Link
            to="/admin/about"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1120] px-4 py-3 text-sm font-medium text-slate-200 hover:border-blue-500/40 hover:bg-[#162033] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <UserCircle className="h-4 w-4 text-blue-400" />
              Edit About Me
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
          </Link>
          <Link
            to="/admin/settings"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1120] px-4 py-3 text-sm font-medium text-slate-200 hover:border-blue-500/40 hover:bg-[#162033] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Settings className="h-4 w-4 text-blue-400" />
              Website Settings
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
          </Link>
        </div>
      </div>

      {/* Recent Projects & Recent Messages */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Projects */}
        <section className="rounded-xl border border-slate-800 bg-[#111827]">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-white">Recent Projects</h2>
            <Link
              to="/admin/projects"
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              View all
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No projects found. Add your first project to get started.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {recentProjects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/admin/projects/edit/${proj.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#162033] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{proj.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400 truncate">
                      {proj.category} · {proj.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {proj.featured && (
                      <span className="text-xs font-medium text-violet-400">Featured</span>
                    )}
                    <span className="text-xs text-slate-400 tabular-nums">
                      {proj.projectDate || '—'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Messages */}
        <section className="rounded-xl border border-slate-800 bg-[#111827]">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-white">
              Recent Contact Messages
            </h2>
            <Link
              to="/admin/messages"
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Open inbox
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">No contact messages yet.</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {recentMessages.map((msg) => (
                <Link
                  key={msg.id}
                  to="/admin/messages"
                  className="flex items-start justify-between gap-4 px-5 py-3.5 hover:bg-[#162033] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white truncate">{msg.name}</p>
                      {!msg.isRead && (
                        <span className="text-[11px] font-semibold text-blue-400">Unread</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-300 truncate">{msg.subject}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                    {msg.createdAt ? msg.createdAt.toLocaleDateString() : 'Just now'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
