import { Github } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-20 flex flex-col items-center text-center gap-8">

        {/* Project Name */}
        <h3 className="text-3xl font-semibold text-slate-900 tracking-tight">
          Quietly
        </h3>

        {/* Subtitle */}
        <p className="text-slate-500 text-base max-w-md">
          Built for <span className="text-slate-700 font-medium">GDG Hackathon</span>
        </p>

        {/* Divider */}
        <div className="w-16 h-px bg-slate-300" />

        {/* GitHub */}
        <a
          href="https://github.com/your-repo-link"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
        >
          <Github className="w-5 h-5" />
          <span className="text-sm font-medium">View on GitHub</span>
        </a>

      </div>
    </footer>
  );
}
