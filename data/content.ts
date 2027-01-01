import type { SiteContent } from "@/lib/content/types";

// The site's starting content. "npm run db:seed" copies it into the database,
// and from then on you edit it at /admin. With no database connected, the site
// shows exactly what is written here.
export const defaults: SiteContent = {
  navbar: {
    logoText: "Tanav Bassi",
    items: [
      {
        label: "About",
        href: "#about",
        visible: true
      },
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
    description: "I build web and mobile apps end to end, from React and React Native screens to the Node.js and NestJS APIs, caching and databases behind them.",
    pathText: "AI powered full stack developer",
    image: null,
    ctaButtons: [
      {
        label: "Explore my work",
        href: "#work",
        visible: true,
        style: "default"
      },
      {
        label: "Let's talk",
        href: "#contact",
        visible: true,
        style: "outline"
      }
    ]
  },
  about: {
    statement: "I build the screen you tap, the API that answers it and the database that remembers.",
    focus: [
      { title: "Full stack", text: "React and Next.js in front, Node.js and NestJS behind, PostgreSQL and MongoDB underneath." },
      { title: "Mobile", text: "Android and iOS apps from one codebase with React Native and Expo, usable offline." },
      { title: "Product", text: "From requirements and screens to a working, tested feature that people can use." }
    ],
    bio: "I'm a full stack developer with an eye for UI/UX design. I enjoy turning ideas into real products that solve problems.",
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
    heading: "Have an idea? Let's build it.",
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
    message: "Can I count your visit? It's only for testing and learning. It records the page, your device and browser, your approximate city, how long you stay and what you click. Never your name, email, number or IP address.",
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
    subtitle: "More projects",
    note: "I'm still working on this one. This is how the UI looks right now."
  },
  certificatesMeta: {
    heading: "Certificates",
    subtitle: ""
  },
  ai: {
    heading: "AI-assisted product development and engineering",
    points: [
      { area: "Development", text: "I use AI tools to work faster on full stack features, improve code quality and automate repetitive tasks." },
      { area: "UI/UX exploration", text: "AI helps me explore ideas, design screens and build prototypes before I commit to one direction." },
      { area: "Technical research", text: "I use it for technical research: comparing approaches and understanding unfamiliar tools." },
      { area: "Debugging", text: "It helps me trace complex issues and find performance bottlenecks sooner." },
      { area: "Architecture planning", text: "I use it while planning how an app and its APIs should be structured." },
      { area: "Product development", text: "It helps me turn product requirements into working features and look for ways to improve the experience." },
      { area: "Staying in control", text: "AI assists, I decide. The technical choices, code quality, testing and final implementation stay with me." }
    ]
  },
  projects: [
    {
      title: "Guardian Flow",
      kind: "School management and student safety app, web and mobile",
      description: "Keeps parents and schools in step on who is picking up a child, and when.",
      points: [
        "Built pickup and drop-off verification, parent alerts and administrator workflows for web and mobile",
        "Added live status updates with Socket.IO and Redis",
        "Set up role-based access for parents and school staff"
      ],
      imageUrl: "",
      tags: [
        "React Native",
        "Expo",
        "Next.js",
        "Tailwind CSS",
        "Node.js",
        "PostgreSQL",
        "Socket.IO",
        "Redis"
      ],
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
        "Built sign-in, profiles and the matchmaking workflows",
        "Added real-time one-on-one chat with Socket.IO and MongoDB",
        "Designed paginated discovery feeds with caching and indexed queries"
      ],
      imageUrl: "",
      tags: [
        "MongoDB",
        "Express",
        "React",
        "Node.js",
        "React Native",
        "Tailwind CSS",
        "Socket.IO",
        "Redis"
      ],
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
        "Built the student and faculty portal for attendance, academic records and campus messages",
        "Designed the relational schemas, search filters and REST API integrations"
      ],
      imageUrl: "/images/projects/erp.webp",
      tags: [
        "React",
        "Tailwind CSS",
        "Node.js",
        "Express",
        "PostgreSQL"
      ],
      liveUrl: "https://sortiq-managemnet-sysytem.vercel.app/",
      repoUrl: null,
      featured: true,
      tone: "sky",
      art: null
    },
    {
      title: "Employee Attendance",
      kind: "HR and payroll system",
      description: "Tracks attendance, leave and working hours, then works out salaries from them.",
      points: [
        "Built screens for employees, managers, accountants and administrators",
        "Covered attendance logs, leave approvals, working hours and salary generation"
      ],
      imageUrl: "",
      tags: [
        "MongoDB",
        "Express",
        "React",
        "Node.js",
        "Tailwind CSS"
      ],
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
      tags: ["HTML", "CSS", "JavaScript", "Bootstrap", "REST APIs"],
      points: [
        "Responsive, multi-page travel booking site",
        "City search and filters you can combine",
        "Reservations through the Fetch API, with preferences kept in the browser"
      ],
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
      tags: ["Vue.js", "Tailwind CSS", "Vite"],
      points: [
        "Built from small, reusable Vue components",
        "Sections for practice areas, the team, testimonials, FAQ and a newsletter"
      ],
      liveUrl: "https://law-firm-two-jade.vercel.app/",
      repoUrl: null,
      tone: "pine",
      art: null,
      featured: false
    },
    {
      title: "Polling Booth",
      kind: "",
      description: "Polling app for making quick decisions.",
      imageUrl: "/images/projects/polling.webp",
      tags: ["React", "Node.js", "Express", "MongoDB", "JWT", "Ant Design", "Tailwind CSS"],
      points: [
        "Sign-up and login with JWT, and pages only members can open",
        "Polls with several options and a time limit",
        "Votes update live, then the app shows the winner or a draw"
      ],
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
      tags: ["React", "TypeScript", "Chart.js", "React Router", "Axios"],
      points: [
        "A landing page that leads to a separate dashboard",
        "District performance shown as charts"
      ],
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
      tags: ["React", "JavaScript", "CSS", "REST API"],
      points: [
        "Loads the countries and their flags from an API"
      ],
      liveUrl: "https://countires-view.vercel.app/",
      repoUrl: null,
      tone: "pine",
      art: null,
      featured: false
    },
    {
      title: "Mini Netflix",
      kind: "",
      description: "Movie streaming site with an admin panel and secure sign-in.",
      imageUrl: "",
      tags: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "Prisma"],
      points: [
        "Admin dashboard with an overview, media, a player, subscriptions and logs",
        "Sign-in page in front of the dashboard"
      ],
      liveUrl: null,
      repoUrl: "https://github.com/TanavBassi/netflix-website",
      tone: "rose",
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
      description: "Build and maintain web interfaces and cross-platform mobile apps with React, Next.js, Tailwind CSS, React Native, Expo and TypeScript.\nUse TanStack Query and Axios interceptors for API caching, silent JWT refresh and offline-first updates.\nDesign secure sign-in flows with OTP verification, session management and encrypted token storage.\nBuild real-time features with Socket.IO, Redis presence tracking and push notifications.\nSpeed up REST APIs with Redis caching, database indexing and pagination."
    },
    {
      role: "Full stack developer intern",
      company: "Sortiq Solutions, Mohali",
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-04-30"),
      description: "Worked on the frontend of a multi-tenant school management system with React and Tailwind CSS.\nBuilt modular, responsive dashboards and role-based interfaces.\nWorked with backend engineers to integrate REST APIs and improve data fetching, form validation and state handling."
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
    }
  ],
  skillGroups: [
    {
      name: "Frontend",
      skills: [
        { name: "React", imageUrl: null },
        { name: "Next.js", imageUrl: null },
        { name: "TypeScript", imageUrl: null },
        { name: "JavaScript", imageUrl: null },
        { name: "Tailwind CSS", imageUrl: null },
        { name: "Vue.js", imageUrl: null },
        { name: "HTML", imageUrl: null },
        { name: "CSS", imageUrl: null },
        { name: "Bootstrap", imageUrl: null },
        { name: "TanStack Query", imageUrl: null },
        { name: "Zustand", imageUrl: null },
        { name: "Redux Toolkit", imageUrl: null },
        { name: "Axios", imageUrl: null }
      ]
    },
    {
      name: "Mobile development",
      skills: [
        { name: "React Native", imageUrl: null },
        { name: "Expo", imageUrl: null },
        { name: "MMKV", imageUrl: null },
        { name: "AsyncStorage", imageUrl: null },
        { name: "SecureStore", imageUrl: null }
      ]
    },
    {
      name: "Backend",
      skills: [
        { name: "Node.js", imageUrl: null },
        { name: "NestJS", imageUrl: null },
        { name: "Express", imageUrl: null },
        { name: "REST APIs", imageUrl: null },
        { name: "JWT", imageUrl: null },
        { name: "Sign in with Apple", imageUrl: null },
        { name: "WhatsApp OTP", imageUrl: null },
        { name: "bcrypt", imageUrl: null },
        { name: "Argon2", imageUrl: null }
      ]
    },
    {
      name: "Databases",
      skills: [
        { name: "PostgreSQL", imageUrl: null },
        { name: "MongoDB", imageUrl: null },
        { name: "Redis", imageUrl: null },
        { name: "Cassandra", imageUrl: null },
        { name: "Memcached", imageUrl: null },
        { name: "Prisma", imageUrl: null },
        { name: "Database indexing", imageUrl: null },
        { name: "Connection pooling", imageUrl: null }
      ]
    },
    {
      name: "Real-time technologies",
      skills: [
        { name: "Socket.IO", imageUrl: null },
        { name: "WebSockets", imageUrl: null },
        { name: "Apache Kafka", imageUrl: null },
        { name: "RabbitMQ", imageUrl: null },
        { name: "BullMQ", imageUrl: null },
        { name: "APNs and FCM push notifications", imageUrl: null }
      ]
    },
    {
      name: "Tools and architecture",
      skills: [
        { name: "Multi-tenant SaaS", imageUrl: null },
        { name: "Docker", imageUrl: null },
        { name: "Git", imageUrl: null },
        { name: "Bitbucket", imageUrl: null },
        { name: "Figma", imageUrl: null }
      ]
    }
  ],
  certificates: [
    {
      title: "MERN Stack Front to Back",
      issuer: "",
      issueDate: "2025",
      credentialId: null,
      skills: ["React", "Redux", "Node.js"],
      verifyUrl: null
    }
  ],
  sections: [
    {
      title: "What I can build",
      intro: "From a first idea to an app people can open on their phone.",
      layout: "cards",
      place: "work",
      band: false,
      items: [
        {
          title: "Mobile apps",
          label: "React Native and Expo",
          text: "Android and iOS apps from one codebase, with push notifications and data that stays available offline.",
          image: "",
          link: ""
        },
        {
          title: "Web apps",
          label: "React and Next.js",
          text: "Fast, responsive sites and dashboards, with a separate view for each kind of user.",
          image: "",
          link: ""
        },
        {
          title: "APIs and backends",
          label: "Node.js and NestJS",
          text: "REST APIs with secure sign-in, OTP checks and caching.",
          image: "",
          link: ""
        },
        {
          title: "Real-time features",
          label: "Socket.IO and Redis",
          text: "Live chat, live status updates and who's-online tracking.",
          image: "",
          link: ""
        },
        {
          title: "Databases",
          label: "PostgreSQL and MongoDB",
          text: "Clear schemas, indexes and pagination, so lists stay quick as the data grows.",
          image: "",
          link: ""
        },
        {
          title: "Admin panels",
          label: "Like the one behind this site",
          text: "Everything you're reading here is edited from a dashboard I built.",
          image: "",
          link: ""
        }
      ]
    },
    {
      title: "My journey",
      intro: "I started in mechanical engineering and moved to software.",
      layout: "timeline",
      place: "experience",
      band: false,
      items: [
        {
          title: "Mechanical engineering diploma",
          label: "2019 to 2022",
          text: "Government Polytechnic, Kangra.",
          image: "",
          link: ""
        },
        {
          title: "Started computer science",
          label: "2023",
          text: "B.Tech at Himachal Institute of Engineering & Technology, Shahpur.",
          image: "",
          link: ""
        },
        {
          title: "MERN Stack training",
          label: "2025",
          text: "MongoDB, Express, React and Node.js, from first API to finished app.",
          image: "",
          link: ""
        },
        {
          title: "First internship",
          label: "January 2026",
          text: "Joined Sortiq Solutions in Mohali and worked on a school management system and an attendance system.",
          image: "",
          link: ""
        },
        {
          title: "Full stack developer",
          label: "May 2026",
          text: "Joined Duple IT Solutions, building web and mobile apps with React Native, Next.js and NestJS.",
          image: "",
          link: ""
        }
      ]
    },
    {
      title: "How I build things",
      intro: "",
      layout: "steps",
      place: "experience",
      band: true,
      items: [
        {
          title: "Understand",
          label: "",
          text: "I find out who will use it and what has to work first.",
          image: "",
          link: ""
        },
        {
          title: "Plan",
          label: "",
          text: "I sketch the screens in Figma, then design the database and the API.",
          image: "",
          link: ""
        },
        {
          title: "Build",
          label: "",
          text: "I build one working feature at a time, from the database to the screen.",
          image: "",
          link: ""
        },
        {
          title: "Test",
          label: "",
          text: "I check it on real screens, fix what breaks and speed up what's slow.",
          image: "",
          link: ""
        },
        {
          title: "Ship",
          label: "",
          text: "I put it live, watch how it's used and keep improving it.",
          image: "",
          link: ""
        }
      ]
    }
  ]
};
