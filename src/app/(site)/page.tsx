import HeroSection from "./HeroSection";
import AboutSection from "@/components/site/AboutSection";
import TechStackSection from "@/components/site/TechStackSection";
import ProjectsSection from "@/components/site/ProjectsSection";
import JourneySection from "@/components/site/JourneySection";
import CertificatesSection from "@/components/site/CertificatesSection";
import ResumeSection from "@/components/site/ResumeSection";
import ContactSection from "@/components/site/ContactSection";
import { readSection } from "@/lib/content/read-write";

export default async function Page() {
  const [certificates, certificatesMeta] = await Promise.all([
    readSection("certificates") as Promise<
      {
        id: string;
        title: string;
        issuer: string;
        issueDate: string;
        credentialId: string | null;
        icon: string | null;
        skills: string[];
        verifyUrl: string | null;
      }[]
    >,
    readSection("certificatesMeta") as Promise<{ heading: string; subtitle: string } | null>,
  ]);

  return (
    <>
      <HeroSection />
      <AboutSection />
      <TechStackSection />
      <ProjectsSection />
      <JourneySection />
      <CertificatesSection certificates={certificates} meta={certificatesMeta} />
      <ResumeSection />
      <ContactSection />
    </>
  );
}
