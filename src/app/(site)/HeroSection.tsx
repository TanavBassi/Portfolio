import Link from "next/link";
import Typewriter from "@/components/ui/Typewriter";
import { Button } from "@/components/ui/button";
import { readSection } from "@/lib/content/read-write";
import ParticleField from "./ParticleField";

type HeroContent = {
  greeting: string;
  name: string;
  roles: string[];
  description: string;
  ctaButtons: { label: string; href: string; visible: boolean; style: "default" | "outline" }[];
  badgeText: string;
  badgeVisible: boolean;
  stats: { label: string; value: string }[];
  codeSnippet: string;
};

export default async function HeroSection() {
  const hero = (await readSection("hero")) as HeroContent | null;
  if (!hero) return null;

  return (
    <section id="hero" className="relative overflow-hidden min-h-dvh flex flex-col justify-center px-4 md:px-12 py-12">
      <div className="grid-bg absolute inset-0 -z-10" />
      <ParticleField />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
        <header className="flex flex-col gap-4 max-w-xl">
          {hero.badgeVisible && hero.badgeText && (
            <span className="w-fit text-xs text-white/60 border border-white/10 rounded-full px-3 py-1 font-mono">
              {hero.badgeText}
            </span>
          )}

          <h1 className="text-lg font-heading tracking-4 bg-linear-to-l from-accent-blue to-accent-teal bg-clip-text text-transparent">
            {hero.greeting}
          </h1>
          <h2 className="w-fit text-5xl sm:text-6xl md:text-7xl font-extrabold font-heading tracking-[-0.04em] leading-[0.95] bg-linear-to-r from-accent-blue to-accent-teal bg-clip-text text-transparent py-1.5">
            {hero.name}
          </h2>
          <Typewriter roles={hero.roles} />

          {hero.description && (
            <p className="max-w-md text-sm text-white/60 font-body">{hero.description}</p>
          )}

          {hero.stats?.length > 0 && (
            <div className="flex gap-6 mt-2">
              {hero.stats.map((stat) => (
                <div key={stat.label} className="flex flex-col">
                  <span className="font-heading text-2xl font-bold text-white">{stat.value}</span>
                  <span className="text-[10px] uppercase tracking-wide text-white/40 font-mono">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-4 mt-4">
            {hero.ctaButtons
              ?.filter((btn) => btn.visible)
              .map((btn) => (
                <Button
                  key={btn.label}
                  size="lg"
                  variant={btn.style === "outline" ? "outline" : "default"}
                  className={
                    btn.style === "outline"
                      ? "rounded-full bg-transparent border border-white/20 px-6 hover:border-white/50 hover:bg-transparent transition-colors"
                      : "rounded-full bg-white text-black px-6 hover:bg-white hover:scale-[1.03] hover:shadow-[0_8px_32px_rgba(255,255,255,0.18)] transition-[transform,box-shadow]"
                  }
                  nativeButton={false}
                  render={<Link href={btn.href}>{btn.label}</Link>}
                />
              ))}
          </div>
        </header>

        {hero.codeSnippet && (
          <div className="hidden md:block w-full max-w-md shrink-0 rounded-2xl border border-white/10 bg-black/40 overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/10 bg-white/5">
              <span className="size-2.5 rounded-full bg-red-500/70" />
              <span className="size-2.5 rounded-full bg-yellow-500/70" />
              <span className="size-2.5 rounded-full bg-green-500/70" />
            </div>
            <pre className="p-4 text-xs font-mono text-white/70 whitespace-pre-wrap leading-relaxed">
              {hero.codeSnippet}
            </pre>
          </div>
        )}
      </div>

      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] tracking-widest text-white/30 font-mono">
        SCROLL
      </span>
    </section>
  );
}
