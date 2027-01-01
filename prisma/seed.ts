import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // ── Admin login ──────────────────────────────────────────────
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });
  console.log(`✓ Admin user ready: ${email}`);

  // ── One-off page content (jsonb sections) ───────────────────
  // Starter values match what's already live in the current
  // hardcoded components, so nothing regresses once they switch
  // to fetching from here.
  const sections: Record<string, unknown> = {
    navbar: {
      logoText: "Portfolio",
      items: [
        { label: "About me", href: "#about", visible: true },
        { label: "Skills", href: "#skills", visible: true },
        { label: "Projects", href: "#projects", visible: true },
        { label: "Certificates", href: "#certificates", visible: true },
        { label: "Resume", href: "#resume", visible: true },
        { label: "Contact", href: "#contact", visible: true },
      ],
      hireMeButton: { visible: true, label: "Hire Me", href: "#contact" },
    },
    hero: {
      greeting: "Hello, Hi I'm",
      name: "Tanav Bassi",
      roles: [
        "Ai Powered Full Stack Developer",
        "Mobile App Developer",
        "Backend Developer",
        "UI/UX Designer",
      ],
      description:
        "I build scalable web and mobile applications with modern technologies and create beautiful user experiences.",
      image: null,
      ctaButtons: [
        { label: "Hire Me", href: "#contact", visible: true, style: "default" },
        { label: "Talk to Me", href: "#contact", visible: true, style: "outline" },
      ],
      stats: { yearsExperience: 3 },
    },
    about: {
      heading: "About Me",
      bio:
        "I'm a passionate Full Stack Developer and UI/UX Designer who loves building innovative, scalable and user-friendly digital solutions. I enjoy turning ideas into real products that solve problems and create impact.",
      image: null,
      signatureImage: null,
      badges: [
        { label: "Available for Freelance", icon: "Circle" },
        { label: "Based in New Delhi, India", icon: "MapPin" },
        { label: "2+ Years Experience", icon: "Star" },
      ],
      stats: [
        { label: "Projects Completed", value: "20+" },
        { label: "Happy Clients", value: "15+" },
        { label: "Years Experience", value: "3+" },
        { label: "Technologies Worked With", value: "10+" },
      ],
    },
    contact: {
      heading: "Let's Work Together",
      subtitle: "I'm available for freelance projects or full-time opportunities.",
      email: "tanavbassi23@gmail.com",
      phone: "+91 98765 43210",
      location: "New Delhi, India",
      socials: [
        { platform: "LinkedIn", icon: "Linkedin", url: "https://linkedin.com", visible: true, description: "" },
        { platform: "Website", icon: "Globe", url: "https://example.com", visible: true, description: "" },
        { platform: "Indeed", icon: "Briefcase", url: "https://indeed.com", visible: true, description: "" },
      ],
    },
    cookieBanner: {
      message:
        "This site uses cookies to understand how visitors use it — device type and rough location only, never anything that identifies you personally.",
      acceptLabel: "Accept",
      declineLabel: "Decline",
      policyUrl: "/privacy",
    },
    resumeFile: {
      heading: "Resume",
      url: null,
    },
    journeyMeta: {
      heading: "My Journey",
      subtitle: "My learning path and the projects I built along the way",
    },
    techstackMeta: {
      heading: "Tech Stack",
      subtitle: "",
    },
    projectsMeta: {
      heading: "Professional Projects",
      subtitle: "",
    },
    certificatesMeta: {
      heading: "Certificates",
      subtitle: "",
    },
  };

  for (const [section, data] of Object.entries(sections)) {
    await prisma.sectionContent.upsert({
      where: { section },
      update: {},
      create: { section, data: data as never },
    });
  }
  console.log(`✓ Seeded ${Object.keys(sections).length} content sections`);

  // ── A few starter rows for the collection sections ──────────
  const categoryCount = await prisma.skillCategory.count();
  if (categoryCount === 0) {
    await prisma.skillCategory.createMany({
      data: [
        { name: "frontend", order: 0 },
        { name: "mobile", order: 1 },
        { name: "backend", order: 2 },
        { name: "database", order: 3 },
        { name: "tools", order: 4 },
      ],
    });
    console.log("✓ Seeded starter tech stack categories");
  }

  const skillCount = await prisma.skill.count();
  if (skillCount === 0) {
    const categories = await prisma.skillCategory.findMany();
    const categoryId = (name: string) => categories.find((c) => c.name === name)!.id;

    await prisma.skill.createMany({
      data: [
        { name: "React", icon: "Atom", categoryId: categoryId("frontend"), order: 0, proficiency: 90 },
        { name: "Next.js", icon: "Code2", categoryId: categoryId("frontend"), order: 1, proficiency: 88 },
        { name: "TypeScript", icon: "FileCode", categoryId: categoryId("frontend"), order: 2, proficiency: 85 },
        { name: "React Native", icon: "Smartphone", categoryId: categoryId("mobile"), order: 0, proficiency: 82 },
        { name: "Node.js", icon: "Server", categoryId: categoryId("backend"), order: 0, proficiency: 85 },
        { name: "PostgreSQL", icon: "Database", categoryId: categoryId("database"), order: 0, proficiency: 78 },
        { name: "Git & GitHub", icon: "GitBranch", categoryId: categoryId("tools"), order: 0, proficiency: 88 },
      ],
    });
    console.log("✓ Seeded starter tech stack rows");
  }

  const experienceCount = await prisma.experience.count();
  if (experienceCount === 0) {
    await prisma.experience.createMany({
      data: [
        {
          title: "Java Training",
          year: "2024",
          icon: "Coffee",
          skillsGained: ["Java", "OOP", "Data Structures"],
          isLatest: false,
          order: 0,
          era: "TRAINING",
          description: "Completed a 45-day training program in Java programming and object-oriented fundamentals.",
        },
        {
          title: "MERN Stack Training",
          year: "2025",
          icon: "Layers",
          skillsGained: ["MongoDB", "Express", "React", "Node.js"],
          isLatest: false,
          order: 1,
          era: "TRAINING",
          description: "Completed a 60-day training program covering the full MERN stack.",
        },
        {
          title: "School Management System",
          year: "2025",
          icon: "GraduationCap",
          skillsGained: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
          isLatest: false,
          order: 2,
          era: "PERSONAL PROJECT",
          description: "Built a full-stack school management system with Next.js, Prisma, and PostgreSQL.",
        },
        {
          title: "Mini Netflix",
          year: "2025",
          icon: "Play",
          skillsGained: ["Next.js", "Tailwind CSS", "PostgreSQL", "Prisma", "Stripe"],
          isLatest: false,
          order: 3,
          era: "PERSONAL PROJECT",
          description: "Built a movie streaming platform admin panel with Stripe billing and secure auth.",
        },
        {
          title: "MERN Stack Internship",
          year: "2026",
          icon: "Briefcase",
          skillsGained: ["MongoDB", "Express", "React", "Node.js", "REST APIs"],
          isLatest: true,
          order: 4,
          era: "INTERNSHIP",
          description: "6-month internship building production features with the MERN stack.",
        },
      ],
    });
    console.log("✓ Seeded starter journey rows");
  }

  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    await prisma.project.createMany({
      data: [
        {
          title: "Employee Management System",
          subtitle: "",
          description: "Employee management platform with JWT authentication and role-based access control.",
          imageUrl: "",
          tags: ["React", "Node.js", "MongoDB", "Express", "JWT"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 0,
          year: "2025",
          status: "Completed",
          category: "professional",
          keyTakeaways: [],
          icon: "🧑‍💼",
          accentColor: "amber",
        },
        {
          title: "Mini Netflix",
          subtitle: "",
          description: "Admin panel for a movie streaming platform with secure authentication.",
          imageUrl: "",
          tags: ["Next.js", "TypeScript", "PostgreSQL"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 1,
          year: "2025",
          status: "Completed",
          category: "professional",
          keyTakeaways: [],
          icon: "🎬",
          accentColor: "purple",
        },
        {
          title: "Guardian Flow",
          subtitle: "",
          description: "Real-time school pickup management app for teachers and parents.",
          imageUrl: "",
          tags: ["React Native", "NestJS", "Socket.IO"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 0,
          year: "2025",
          status: "Completed",
          category: "personal",
          keyTakeaways: [],
          icon: "🛡️",
          accentColor: "blue",
        },
        {
          title: "TaskFlow",
          subtitle: "",
          description: "Productivity app for teams to manage tasks and projects.",
          imageUrl: "",
          tags: ["Next.js", "Tailwind CSS", "Node.js"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 1,
          year: "2025",
          status: "Completed",
          category: "personal",
          keyTakeaways: [],
          icon: "✅",
          accentColor: "teal",
        },
        {
          title: "ChatSphere",
          subtitle: "",
          description: "Real-time chat application with rooms and private messaging.",
          imageUrl: "",
          tags: ["React", "Socket.IO", "MongoDB"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 2,
          year: "2025",
          status: "Completed",
          category: "personal",
          keyTakeaways: [],
          icon: "💬",
          accentColor: "orange",
        },
      ],
    });
    console.log("✓ Seeded starter project rows");
  }

  const resumeCount = await prisma.resumeEntry.count();
  if (resumeCount === 0) {
    await prisma.resumeEntry.createMany({
      data: [
        {
          role: "Full Stack Developer",
          company: "Freelance",
          startDate: new Date("2023-01-01"),
          endDate: null,
          description: null,
          order: 0,
        },
        {
          role: "React Native Developer",
          company: "Apexion DMC",
          startDate: new Date("2022-01-01"),
          endDate: new Date("2023-01-01"),
          description: null,
          order: 1,
        },
        {
          role: "Web Developer",
          company: "Freelance",
          startDate: new Date("2021-01-01"),
          endDate: new Date("2022-01-01"),
          description: null,
          order: 2,
        },
      ],
    });
    console.log("✓ Seeded starter resume rows");
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
