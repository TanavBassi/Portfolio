import HeroSection from "./HeroSection";
import AboutSection from "@/components/site/AboutSection";
import JourneySection from "@/components/site/JourneySection";
import TechStackSection from "@/components/site/TechStackSection";
import ProjectsSection from "@/components/site/ProjectsSection";
import ResumeSection from "@/components/site/ResumeSection";
import ContactSection from "@/components/site/ContactSection";

export default function Page() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <JourneySection />
      <TechStackSection />
      <ProjectsSection />
      <ResumeSection />
      <ContactSection />
    </>
  );
}
