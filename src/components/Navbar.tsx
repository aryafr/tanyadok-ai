"use client";

import Link from "next/link";

interface NavbarProps {
  variant?: "landing" | "chat";
  documentName?: string;
  onBack?: () => void;
  onNewChat?: () => void;
}

export default function Navbar({
  variant = "landing",
  documentName,
  onBack,
  onNewChat,
}: NavbarProps) {
  if (variant === "chat") {
    return (
      <nav className="fixed top-0 z-50 w-full glass-nav bg-surface/80 flex justify-between items-center px-6 py-4 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-high transition-all"
          >
            <span className="material-symbols-outlined text-on-surface">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col">
            <span className="flex items-center gap-2 font-headline font-bold tracking-tight text-blue-700">
              <span
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                description
              </span>
              <span className="truncate max-w-[200px] md:max-w-none">
                {documentName || "Dokumen"}
              </span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-outline font-semibold">
              TanyaDok • PDF AI
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onNewChat}
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-semibold text-sm hover:bg-primary-container hover:text-on-primary-container transition-all duration-200"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Chat Baru
          </button>
          <button className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-high transition-all">
            <span className="material-symbols-outlined text-on-surface">
              more_vert
            </span>
          </button>
        </div>
      </nav>
    );
  }

  // Landing variant
  return (
    <nav className="fixed top-0 z-50 w-full px-6 py-4 flex justify-between items-center glass-nav bg-surface/80 shadow-sm transition-all duration-200">
      <div className="flex items-center gap-2">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-blue-700 font-headline"
        >
          TanyaDok
        </Link>
      </div>
      <div className="hidden md:flex items-center space-x-8">
        <a
          className="text-blue-700 font-headline font-semibold border-b-2 border-blue-600 transition-colors"
          href="#about"
        >
          About
        </a>
      </div>
      <div className="flex items-center gap-4">
        <button className="p-2 rounded-full hover:bg-surface-container-high transition-all duration-200 text-slate-600">
          <span className="material-symbols-outlined">hub</span>
        </button>
      </div>
    </nav>
  );
}
