import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WebsiteSettings } from '../../types/portfolio';

interface FooterProps {
  settings: WebsiteSettings;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="border-t border-slate-800/90 bg-[#0B1120] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <p className="text-sm text-slate-400 text-center sm:text-left">
          {settings.footerText || '© 2026 Ayesha Sultan. All rights reserved.'}
        </p>

        <div className="flex items-center gap-6 text-sm text-slate-400">
          <a href="#home" className="hover:text-blue-400 transition-colors">
            Home
          </a>
          <a href="#projects" className="hover:text-blue-400 transition-colors">
            Projects
          </a>
          <a href="#contact" className="hover:text-blue-400 transition-colors">
            Contact
          </a>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-blue-400 transition-colors"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
