import Link from "next/link";
import Typewriter from "@/components/ui/Typewriter";
import { Button } from "@/components/ui/button";
import { readSection } from "@/lib/content/read-write";

type HeroContent = {
  greeting: string;
  name: string;
  roles: string[];
  description: string;
  ctaButtons: { label: string; href: string; visible: boolean; style: "default" | "outline" }[];
};

export default async function HeroSection() {
  const hero = (await readSection("hero")) as HeroContent | null;
  if (!hero) return null;

  return (
    <section
      id="hero"
      className="flex min-h-dvh flex-col md:flex-row items-center justify-center md:justify-between gap-12 px-4 md:px-12 py-12"
    >
      <header className="flex flex-col gap-4">
        <h1 className="text-lg font-heading tracking-4 bg-linear-to-l from-blue-500 to-teal-500 bg-clip-text text-transparent">
          {hero.greeting}
        </h1>
        <h2 className="w-fit text-4xl sm:text-5xl md:text-6xl font-bold font-heading bg-linear-to-r from-blue-500 to-teal-500 bg-clip-text text-transparent py-1.5">
          {hero.name}
        </h2>
        <Typewriter roles={hero.roles} />

        {hero.description && (
          <p className="max-w-md text-sm text-white/60 font-body">{hero.description}</p>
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
                    ? "bg-transparent border border-white/10 hover:bg-white/10"
                    : undefined
                }
                nativeButton={false}
                render={<Link href={btn.href}>{btn.label}</Link>}
              />
            ))}
        </div>
      </header>

      <div
        id="hero-animation"
        className="hidden md:block aspect-square w-full max-w-md shrink-0 rounded-2xl border border-white/10 bg-white/5"
      />
    </section>
  );
}
