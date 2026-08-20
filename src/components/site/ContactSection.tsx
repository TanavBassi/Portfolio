import { readSection } from "@/lib/content/read-write";
import ContactForm from "./ContactForm";

type ContactContent = {
  heading: string;
  subtitle: string;
  email: string;
  phone: string;
  location: string;
  socials: { platform: string; icon: string; url: string; visible: boolean }[];
};

export default async function ContactSection() {
  const contact = (await readSection("contact")) as ContactContent | null;
  if (!contact) return null;

  return (
    <section id="contact" className="px-4 md:px-12 py-14 md:py-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-3xl font-bold text-white">{contact.heading}</h2>
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
          </div>
          {contact.subtitle && (
            <p className="text-white/60 font-body text-sm">{contact.subtitle}</p>
          )}

          <div className="flex flex-col gap-2 mt-4 text-sm font-body text-white/70">
            <span>{contact.email}</span>
            <span>{contact.phone}</span>
            <span>{contact.location}</span>
          </div>

          <div className="flex gap-3 mt-4">
            {contact.socials
              ?.filter((s) => s.visible)
              .map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-mono text-white/60 border border-white/10 rounded-md px-3 py-1.5 hover:border-teal-400/40 hover:text-teal-400 transition-colors"
                >
                  {social.platform}
                </a>
              ))}
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
