"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useStackReveal } from "@/lib/scroll-reveal";

type Project = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  tags: string[];
  keyTakeaways: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  year: string;
  status: string;
  category: string;
  icon: string | null;
  accentColor: string;
};

const ACCENT_CLASSES: Record<string, { border: string; text: string; bg: string }> = {
  blue: { border: "border-accent-blue/30", text: "text-accent-blue", bg: "bg-accent-blue/10" },
  purple: { border: "border-accent-purple/30", text: "text-accent-purple", bg: "bg-accent-purple/10" },
  pink: { border: "border-accent-pink/30", text: "text-accent-pink", bg: "bg-accent-pink/10" },
  orange: { border: "border-accent-orange/30", text: "text-accent-orange", bg: "bg-accent-orange/10" },
  teal: { border: "border-accent-teal/30", text: "text-accent-teal", bg: "bg-accent-teal/10" },
  amber: { border: "border-accent-amber/30", text: "text-accent-amber", bg: "bg-accent-amber/10" },
};

function ProjectCard({ project, stackIndex }: { project: Project; stackIndex: number }) {
  const accent = ACCENT_CLASSES[project.accentColor] ?? ACCENT_CLASSES.blue;
  // Rises into place from below, staggered 0.05s per card, as it scrolls into the stack.
  const revealRef = useStackReveal<HTMLDivElement>(stackIndex);
  const tiltRef = useRef<HTMLDivElement | null>(null);

  // Subtle mouse-tracking 3D tilt, reset smoothly on leave.
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
  };
  const handleMouseLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <div
      ref={revealRef}
      className="sticky mb-6"
      style={{ top: `${96 + stackIndex * 16}px`, zIndex: stackIndex + 1 }}
    >
      <div
        ref={tiltRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ transition: "transform 0.3s cubic-bezier(.22,1,.36,1)", willChange: "transform" }}
        className={`rounded-2xl border ${accent.border} bg-secondary shadow-2xl shadow-black/40 overflow-hidden`}
      >
        <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-4 border-b ${accent.border} ${accent.bg}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            <span className="text-xl shrink-0">{project.icon || "💼"}</span>
            <h3 className="font-heading text-lg sm:text-xl font-bold text-white truncate">{project.title}</h3>
            <span className="text-xs text-white/40 font-mono shrink-0">{project.year}</span>
            <span className={`text-[10px] uppercase tracking-wide rounded-full border ${accent.border} ${accent.text} px-2 py-0.5 shrink-0`}>
              {project.status}
            </span>
          </div>
          {(project.liveUrl || project.repoUrl) && (
            <Link
              href={project.liveUrl ?? project.repoUrl ?? "#"}
              target="_blank"
              className={`shrink-0 text-xs font-medium rounded-full px-3 py-1.5 ${accent.bg} ${accent.text}`}
            >
              View Project ↗
            </Link>
          )}
        </div>

        <div className="p-6 flex flex-col gap-4">
          {project.subtitle && (
            <p className={`text-xs font-mono uppercase tracking-wide ${accent.text}`}>{project.subtitle}</p>
          )}
          <p className="text-sm text-white/70 font-body leading-relaxed">{project.description}</p>

          {project.keyTakeaways.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[10px] uppercase tracking-wide text-white/40 font-mono">
                Key takeaways & skills mastered
              </span>
              <div className="flex flex-wrap gap-2">
                {project.keyTakeaways.map((item) => (
                  <span key={item} className="text-xs text-white/70 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1">
                    💡 {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
            {project.tags.map((tag) => (
              <span key={tag} className={`text-[10px] font-mono ${accent.text} ${accent.bg} border ${accent.border} rounded px-1.5 py-0.5`}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsList({ projects }: { projects: Project[] }) {
  const [tab, setTab] = useState<"professional" | "personal">("professional");
  const professional = projects.filter((p) => p.category === "professional");
  const personal = projects.filter((p) => p.category === "personal");
  const shown = tab === "professional" ? professional : personal;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setTab("professional")}
          className={`text-sm font-medium rounded-full px-4 py-2 transition-colors ${
            tab === "professional" ? "bg-white text-black" : "bg-white/5 text-white/60 hover:text-white"
          }`}
        >
          💼 Professional Projects ({professional.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("personal")}
          className={`text-sm font-medium rounded-full px-4 py-2 transition-colors ${
            tab === "personal" ? "bg-white text-black" : "bg-white/5 text-white/60 hover:text-white"
          }`}
        >
          🚀 Personal Projects ({personal.length})
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-white/40">Nothing in this category yet.</p>
      ) : (
        <div className="relative">
          {shown.map((project, i) => (
            <ProjectCard key={project.id} project={project} stackIndex={i} />
          ))}
        </div>
      )}
    </div>
  );
}
