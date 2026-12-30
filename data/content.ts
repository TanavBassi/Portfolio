import type { SiteContent } from "@/lib/content/types";

// The site's starting content. "npm run db:seed" copies it into the database,
// and from then on you edit it at /admin. With no database connected, the site
// shows exactly what is written here.
export const defaults: SiteContent = {
  navbar: {
    logoText: "Tanav Bassi",
    items: [
      {
        label: "Work",
        href: "#work",
        visible: true
      },
      {
        label: "Experience",
        href: "#experience",
        visible: true
      },
      {
        label: "Skills",
        href: "#skills",
        visible: true
      },
      {
        label: "Contact",
        href: "#contact",
        visible: true
      }
    ],
    hireMeButton: {
      visible: false,
      label: "Hire me",
      href: "#contact"
    }
  },
  hero: {
    name: "Tanav Bassi",
    roles: [
      "Full stack developer"
    ],
    description: "I build web and mobile apps end to end, from React Native screens to the NestJS APIs and databases behind them.",
    ctaButtons: [
      {
        label: "See my work",
        href: "#work",
        visible: true,
        style: "default"
      },
      {
        label: "Download CV",
        href: "/Tanav-Bassi-Resume.pdf",
        visible: true,
        style: "outline"
      }
    ]
  },
  about: {
    bio: "",
    image: "/images/tanav-mountains.webp",
    stats: [
      {
        label: "Now",
        value: "Duple IT Solutions, Mohali"
      },
      {
        label: "From",
        value: "Kangra, Himachal Pradesh"
      },
      {
        label: "Relocation",
        value: "Open to moving anywhere"
      }
    ]
  },
  contact: {
    heading: "Have a role or a project in mind? Write to me.",
    subtitle: "",
    email: "tanavbassi23@gmail.com",
    phone: "",
    location: "",
    socials: [
      {
        platform: "LinkedIn",
        url: "https://www.linkedin.com/in/tanav-bassi-746774253",
        visible: true
      },
      {
        platform: "GitHub",
        url: "https://github.com/TanavBassi",
        visible: true
      }
    ]
  },
  cookieBanner: {
    message: "Can I count your visit? It records the page, your type of device and your country, never your name or IP address.",
    acceptLabel: "Yes, that's fine",
    declineLabel: "No thanks",
    policyUrl: "/privacy"
  },
  resumeFile: {
    heading: "Experience",
    url: "/Tanav-Bassi-Resume.pdf"
  },
  journeyMeta: {
    heading: "Education",
    subtitle: ""
  },
  techstackMeta: {
    heading: "Skills",
    subtitle: ""
  },
  projectsMeta: {
    heading: "Projects",
    subtitle: "More you can try live"
  },
  ai: {
    heading: "AI-assisted product development and engineering",
    points: [
      {
        area: "Development",
        text: "I use AI tools to speed up full stack development, improve code quality, troubleshoot complex issues and streamline my workflow."
      },
      {
        area: "Design",
        text: "AI-assisted workflows help me explore UI/UX ideas, design screens, build prototypes and turn product requirements into working features."
      },
      {
        area: "Research and debugging",
        text: "I apply AI to technical research, debugging, API development, architecture planning and finding performance bottlenecks."
      },
      {
        area: "Product",
        text: "I explore AI-driven ways to improve the user experience, automate repetitive development tasks and make products more useful."
      },
      {
        area: "Staying in control",
        text: "I work closely with AI tools, and I keep control of the technical decisions, code quality, testing and implementation."
      }
    ]
  },
  projects: [
    {
      title: "Guardian Flow",
      kind: "School management and student safety app, web and mobile",
      description: "Keeps parents and schools in step on who is picking up a child, and when.",
      points: [
        "Built the backend and REST API integrations",
        "Worked on the pickup, drop-off and parent communication flows",
        "Made separate interfaces for parents and school administrators"
      ],
      imageUrl: "",
      tags: [],
      liveUrl: null,
      repoUrl: null,
      featured: true,
      tone: "pine",
      art: "guardian"
    },
    {
      title: "Everbond",
      kind: "Dating app, web and mobile",
      description: "A dating app designed around meaningful connections.",
      points: [
        "Built sign-in and profile management",
        "Implemented the matchmaking workflows",
        "Handled API integration and the database"
      ],
      imageUrl: "",
      tags: [],
      liveUrl: null,
      repoUrl: null,
      featured: true,
      tone: "rose",
      art: "everbond"
    },
    {
      title: "College ERP",
      kind: "College management system, full stack",
      description: "One place for students and faculty to handle records, academics, attendance and messages.",
      points: [
        "Built frontend and backend modules for students and faculty",
        "Managed the APIs and database operations between modules"
      ],
      imageUrl: "/images/projects/erp.webp",
      tags: [],
      liveUrl: "https://sortiq-managemnet-sysytem.vercel.app/",
      repoUrl: null,
      featured: true,
      tone: "sky",
      art: null
    },
    {
      title: "Employee Attendance",
      kind: "HR system, MERN stack",
      description: "Tracks attendance, leave and working hours, then works out salaries from them.",
      points: [
        "Built dashboards for each role, from employee to administrator",
        "Worked on attendance, leave and salary calculation",
        "Connected the frontend to its REST APIs"
      ],
      imageUrl: "",
      tags: [],
      liveUrl: null,
      repoUrl: null,
      featured: true,
      tone: "marigold",
      art: "attendance"
    },
    {
      title: "QTrip",
      kind: "",
      description: "Travel site with city search, multi-select filters and reservations.",
      imageUrl: "/images/projects/qtrip-cities.webp",
      tags: [],
      points: [],
      liveUrl: "https://tanav-qtrip-dynamic.netlify.app/",
      repoUrl: null,
      tone: "pine",
      art: null,
      featured: false
    },
    {
      title: "Law firm website",
      kind: "",
      description: "Marketing site with practice areas, team, testimonials and FAQ.",
      imageUrl: "/images/projects/law.webp",
      tags: [],
      points: [],
      liveUrl: "https://law-firm-two-jade.vercel.app/",
      repoUrl: null,
      tone: "pine",
      art: null,
      featured: false
    },
    {
      title: "Polling Booth",
      kind: "",
      description: "Polling app for making quick decisions. Needs a free sign-up.",
      imageUrl: "/images/projects/polling.webp",
      tags: [],
      points: [],
      liveUrl: "https://polling-booth-orcin.vercel.app/",
      repoUrl: null,
      tone: "pine",
      art: null,
      featured: false
    },
    {
      title: "MGNREGA dashboard",
      kind: "",
      description: "Shows how a district is performing in the MGNREGA scheme.",
      imageUrl: "/images/projects/mgnrega.webp",
      tags: [],
      points: [],
      liveUrl: "https://mgnrega-dashboard.vercel.app/",
      repoUrl: null,
      tone: "pine",
      art: null,
      featured: false
    },
    {
      title: "Countries",
      kind: "",
      description: "React page that lists countries and their flags from an API.",
      imageUrl: "/images/projects/countries.webp",
      tags: [],
      points: [],
      liveUrl: "https://countires-view.vercel.app/",
      repoUrl: null,
      tone: "pine",
      art: null,
      featured: false
    }
  ],
  resume: [
    {
      role: "Full stack developer, web and mobile",
      company: "Duple IT Solutions, Mohali",
      startDate: new Date("2026-05-01"),
      endDate: null,
      description: "Develop and maintain cross-platform apps with React Native, Expo and TypeScript.\nBuild backend services with NestJS, and design the REST APIs behind them.\nAdd sign-in with OTP verification, real-time features with Socket.IO and push notifications with Firebase.\nManage app state with Zustand and keep data available offline with AsyncStorage."
    },
    {
      role: "Full stack developer intern",
      company: "Sortiq Solutions, Mohali",
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-04-30"),
      description: "Worked on the frontend of a multi-tenant school management system.\nBuilt responsive, reusable React components and connected them to REST APIs.\nDeveloped role-based dashboards for an employee attendance system."
    }
  ],
  journey: [
    {
      title: "B.Tech, Computer Science Engineering",
      place: "Himachal Institute of Engineering & Technology, Shahpur",
      year: "2023 to 2026"
    },
    {
      title: "Diploma, Mechanical Engineering",
      place: "Government Polytechnic, Kangra",
      year: "2019 to 2022"
    },
    {
      title: "MERN Stack Front to Back",
      place: "Course certificate in React, Redux and Node.js",
      year: "2025"
    }
  ],
  skillGroups: [
    {
      name: "Mobile",
      skills: [
        { name: "React Native", imageUrl: null },
        { name: "Expo", imageUrl: null },
        { name: "AsyncStorage", imageUrl: null }
      ]
    },
    {
      name: "Frontend",
      skills: [
        { name: "React", imageUrl: null },
        { name: "Next.js", imageUrl: null },
        { name: "TypeScript", imageUrl: null },
        { name: "JavaScript", imageUrl: null },
        { name: "HTML", imageUrl: null },
        { name: "CSS", imageUrl: null },
        { name: "Bootstrap", imageUrl: null }
      ]
    },
    {
      name: "Backend",
      skills: [
        { name: "Node.js", imageUrl: null },
        { name: "NestJS", imageUrl: null },
        { name: "Express", imageUrl: null },
        { name: "REST APIs", imageUrl: null },
        { name: "Socket.IO", imageUrl: null },
        { name: "Firebase", imageUrl: null }
      ]
    },
    {
      name: "Databases",
      skills: [
        { name: "PostgreSQL", imageUrl: null },
        { name: "MongoDB", imageUrl: null },
        { name: "Redis", imageUrl: null }
      ]
    },
    {
      name: "Security",
      skills: [
        { name: "JWT", imageUrl: null },
        { name: "OTP verification", imageUrl: null },
        { name: "session management", imageUrl: null },
        { name: "bcrypt", imageUrl: null },
        { name: "Argon2", imageUrl: null }
      ]
    },
    {
      name: "Tools",
      skills: [
        { name: "Zustand", imageUrl: null },
        { name: "Redux", imageUrl: null },
        { name: "Docker", imageUrl: null },
        { name: "Git", imageUrl: null },
        { name: "Figma", imageUrl: null }
      ]
    }
  ]
};
