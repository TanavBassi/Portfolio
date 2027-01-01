import { readSection } from "@/lib/content/read-write";
import { resolveIcon } from "@/lib/icons";
import ContactForm from "./ContactForm";

type Social = { platform: string; icon: string; url: string; visible: boolean; description: string };

type ContactContent = {
  heading: string;
  subtitle: string;
  email: string;
  phone: string;
  location: string;
  socials: Social[];
};

export default async function ContactSection() {
  const contact = (await readSection("contact")) as ContactContent | null;
  if (!contact) return null;

  const visibleSocials = contact.socials?.filter((s) => s.visible) ?? [];

  return (
    <section id="contact" className="px-4 md:px-12 py-14 md:py-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="flex items-center justify-center gap-2 mb-2">
          <h2 className="font-heading text-[clamp(2.4rem,5vw,4rem)] leading-none font-extrabold tracking-[-0.04em] text-white">{contact.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {contact.subtitle && <p className="text-white/60 font-body text-sm">{contact.subtitle}</p>}
        <div className="flex flex-wrap justify-center gap-4 mt-4 text-sm font-body text-white/70">
          {contact.email && <span>{contact.email}</span>}
          {contact.phone && <span>{contact.phone}</span>}
          {contact.location && <span>{contact.location}</span>}
        </div>
      </div>

      {visibleSocials.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {visibleSocials.map((social) => {
            const Icon = resolveIcon(social.icon);
            return (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-white/8 bg-secondary p-5 flex flex-col gap-3 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:border-accent-teal/40"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-white">{social.platform}</h3>
                  <Icon size={18} className="text-white/50 group-hover:text-accent-teal transition-colors" />
                </div>
                {social.description && (
                  <p className="text-xs text-white/50 font-body">{social.description}</p>
                )}
                <span className="text-xs text-accent-teal mt-auto pt-1">
                  Connect on {social.platform} ↗
                </span>
              </a>
            );
          })}
        </div>
      )}

      <div className="max-w-xl mx-auto">
        <ContactForm />
      </div>
    </section>
  );
}
