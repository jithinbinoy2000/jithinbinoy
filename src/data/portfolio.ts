export const portfolio = {
  projects: [
    {
      slug: "workforce-platform",
      name: "Workforce Allocation",
      description:
        "Helps healthcare service teams coordinate staff around client needs and availability. A matching engine checks profile requirements, working conditions and scheduling constraints. Coordinators can review suitable assignments before confirming coverage.",
      homeDescription:
        "Healthcare staff matching built around client needs, availability and shift constraints.",
      tags: ["React", "Node.js", "PostgreSQL"],
      image: "/images/projects/workforce-allocation.webp",
      imageAlt:
        "Concept preview of a weekly staff timetable with shift blocks and a matched suggestion in the available-staff panel.",
      href: null,
      source: null,
      context: "Confidential client work",
    },
    {
      slug: "website-voice-assistant",
      name: "Website Voice Assistant",
      description:
        "Helps visitors find answers without searching through pages. An embeddable SaaS agent handles voice and chat. Connects business knowledge with bookings, cart actions and CRM workflows.",
      homeDescription:
        "An embeddable voice and chat agent for answers, bookings, cart actions and CRM workflows.",
      tags: ["React", "Node.js", "WebSockets"],
      image: "/images/projects/website-voice-assistant-conversation.webp",
      imageClassName: "bg-[#101013] object-contain",
      imageAlt:
        "Voice assistant concept showing a visitor booking a demo, a calendar confirmation, an audio waveform and voice controls beside a small robot.",
      href: null,
      source: null,
      context: "Confidential client work",
    },
    {
      slug: "metals-platform",
      name: "Live Metals Platform",
      description:
        "Supports gold and silver purchases at live market rates. IDWise handles identity checks, while WebSockets stream updates. Redis and containerized services support a scalable backend.",
      homeDescription:
        "Live gold and silver trading with IDWise KYC, WebSocket updates and Redis-backed services.",
      tags: ["WebSockets", "Redis", "Docker"],
      image: "/images/projects/live-metals-platform.webp",
      imageAlt:
        "3D render of a gold bar and silver rounds on dark stone beside a concept purchase card.",
      href: null,
      source: null,
      context: "Confidential client work",
    },
    {
      slug: "broadcast-suite",
      name: "Broadcast Control Suite",
      description:
        "Lets broadcast teams operate Unreal Engine through a focused control panel. Electron provides the desktop interface. WebSockets carry commands and live updates between the app and engine.",
      homeDescription:
        "An Electron control desk for Unreal Engine, with live scene commands over WebSockets.",
      tags: ["Electron", "React", "WebSockets"],
      image: "/images/projects/broadcast-control-suite.webp",
      imageAlt:
        "Concept preview of a broadcast desktop console with a rendered virtual-studio program preview, scenes and audio meters.",
      href: null,
      source: null,
      context: "Confidential client work",
    },
    {
      slug: "gaming-center",
      name: "Skilladiz",
      description:
        "Brings gaming center bookings and daily operations into one workspace. A drag-and-drop calendar makes sessions easier to manage. Each center can customize its public website.",
      homeDescription:
        "Gaming center bookings, drag-and-drop calendars and custom websites in one workspace.",
      tags: ["Next.js", "React", "Tailwind CSS"],
      image: "/images/projects/skilladiz.webp",
      imageAlt:
        "Screenshot of the public Skilladiz demo homepage with its gaming hero and VR headset.",
      href: "https://skilladiz-nextapp.vercel.app/",
      source: "https://github.com/jithinbinoy2000/skilladiz_nextapp",
      context: "Personal project",
    },
    {
      slug: "resource-workspace",
      name: "Planorax",
      description:
        "Keeps tasks and resource planning in sync. Teams can review ownership, progress and activity in one workspace. A React frontend connects to Node.js and Express services.",
      homeDescription:
        "Task ownership, resource planning and team progress in a React and Node.js workspace.",
      tags: ["React", "Node.js", "Express.js"],
      image: "/images/projects/planorax.webp",
      imageAlt:
        "Concept task board showing assigned work across To do, In progress and Done, with one card selected.",
      href: "https://github.com/jithinbinoy2000/planorax",
      source: "https://github.com/jithinbinoy2000/planorax",
      context: "Public repository",
    },
    {
      slug: "kerala-it-jobs",
      name: "Kerala IT Jobs",
      description:
        "Collects Kerala technology job listings in one place. Scheduled scraping finds new openings. Personalized email alerts bring relevant roles to job seekers.",
      homeDescription:
        "Scheduled job scraping and personalized email alerts that connect Kerala tech talent to roles.",
      tags: ["Node.js", "Express.js", "MongoDB"],
      image: "/images/projects/kerala-it-jobs.webp",
      imageAlt:
        "Concept preview of a Kerala tech job feed beside a job-alert email.",
      href: "https://github.com/jithinbinoy2000/Kerala_It_Jobs",
      source: "https://github.com/jithinbinoy2000/Kerala_It_Jobs",
      context: "Public repository",
    },
    {
      slug: "js-developers-group",
      name: "JS Developers Group",
      description:
        "Showcases construction services and completed residential, commercial and industrial projects. Visitors can request a quote or enquire about a 3D design. Contact and WhatsApp links give potential clients a direct way to discuss their requirements.",
      homeDescription:
        "Construction services, project showcases and enquiries for quotes or 3D designs.",
      tags: ["Next.js"],
      image: "/images/projects/js-developers-group.webp",
      imageAlt:
        "Screenshot of the JS Developers Group homepage, with its construction crane hero and 3D design enquiry button.",
      href: "https://jsdevelopersgroup.com/",
      source: null,
      context: "Public website",
    },
  ],
  articles: [
    {
      slug: "how-i-work-with-ai-agents",
      shareImage: "/images/social/how-i-work-with-ai-agents.jpg",
      title: "How I actually work with AI agents",
      date: "Wednesday, Dec 30, 2026",
      excerpt:
        "I start with project structure and clear questions. Then I separate implementation, testing and UX review.",
      homeExcerpt:
        "I start with project structure and clear questions. Then I separate implementation, testing and UX review.",
      image: "/images/articles/ai-agent-workflow.webp",
      imageAlt:
        "A workflow illustration connecting project context, questions and decisions, and implementation, testing and UX review.",
    },
    {
      slug: "realtime-voice-actions",
      shareImage: "/images/social/realtime-voice-actions.jpg",
      title: "A voice agent needs an action boundary",
      date: "Tuesday, Dec 29, 2026",
      excerpt:
        "Voice makes an interface feel natural. Actions still need clear permissions. Keep the conversation and the application in sync.",
      homeExcerpt:
        "Voice makes an interface feel natural. Actions still need clear permissions. Keep the conversation and the application in sync.",
      image: "/images/projects/voice-assistant-showcase.webp",
    },
    {
      slug: "wordpress-voice-widget",
      shareImage: "/images/social/wordpress-voice-widget.jpg",
      title: "One voice widget, many websites",
      date: "Tuesday, Dec 29, 2026",
      excerpt:
        "A widget should fit its host. WordPress needs a small, careful adapter. Keep the voice service separate from the page.",
      homeExcerpt:
        "A widget should fit its host. WordPress needs a small, careful adapter. Keep the voice service separate from the page.",
      image: "/images/projects/voice-assistant-showcase.webp",
    },
    {
      slug: "vector-knowledge-retrieval",
      shareImage: "/images/social/vector-knowledge-retrieval.jpg",
      title: "A vector match is not a verified answer",
      date: "Tuesday, Dec 29, 2026",
      excerpt:
        "Relevant text is only the start. Sources need ownership, versions and access rules. Retrieval should earn the assistant’s confidence.",
      homeExcerpt:
        "Relevant text is only the start. Sources need ownership, versions and access rules. Retrieval should earn the assistant’s confidence.",
      image: "/images/projects/voice-assistant-showcase.webp",
    },
    {
      slug: "booking-consistency",
      shareImage: "/images/social/booking-consistency.jpg",
      title: "A calendar is not a booking system",
      date: "Tuesday, Dec 29, 2026",
      excerpt:
        "A booking grid looks simple. The difficult part is preventing overlaps. Start with the data underneath.",
      homeExcerpt:
        "A booking grid looks simple. The difficult part is preventing overlaps. Start with the data underneath.",
      image: "/images/projects/gaming-center-showcase.webp",
    },
    {
      slug: "reconnecting-websockets",
      shareImage: "/images/social/reconnecting-websockets.jpg",
      title: "WebSockets that survive a reconnect",
      date: "Tuesday, Dec 29, 2026",
      excerpt:
        "A live connection will eventually drop. Reconnecting is only half the job. The interface also needs a way to catch up.",
      homeExcerpt:
        "A live connection will eventually drop. Reconnecting is only half the job. The interface also needs a way to catch up.",
      image: "/images/projects/broadcast-suite-showcase.webp",
    },
    {
      slug: "cache-invalidation",
      shareImage: "/images/social/cache-invalidation.jpg",
      title: "Caching without serving yesterday's state",
      date: "Tuesday, Dec 29, 2026",
      excerpt:
        "A fast response can still be wrong. Cache invalidation belongs in the write path. Redis works best with clear boundaries.",
      homeExcerpt:
        "A fast response can still be wrong. Cache invalidation belongs in the write path. Redis works best with clear boundaries.",
      image: "/images/projects/metals-platform-showcase.webp",
    },
  ],
  experience: [
    {
      company: "Rexav Technologies",
      role: "Software Engineer",
      period: "August 2025 – Present",
      description:
        "I build SaaS products, healthcare coordination tools and live trading workflows. My work includes staff matching, IDWise onboarding and WebSocket updates. I also work with Redis, Docker and Kubernetes to support scalable deployments.",
      tags: ["React", "Node.js", "PostgreSQL", "Redis", "Docker", "Kubernetes"],
      logo: "/brands/rexav-official-white.svg",
      logoClassName: "",
      href: "https://rexavtech.com/",
    },
    {
      company: "Stockeds Software Solutions",
      role: "React Developer",
      period: "July 2024 – June 2025",
      description:
        "I built an e-commerce experience for 3D assets. I also developed an Electron interface connecting operators to Unreal Engine. The work brought together UI design, WebSockets and caching for smoother broadcast workflows.",
      tags: ["React", "Next.js", "Electron", "WebSockets", "Redis", "MongoDB"],
      logo: "/brands/stockeds.webp",
      logoClassName: "",
      href: "https://stockeds.com/",
    },
    {
      company: "Luminar Technolab",
      role: "Full-stack Intern",
      period: "April 2024 – June 2024",
      description:
        "I developed Kerala IT Jobs during my internship. The application collected job listings and organized them for job seekers. I also worked on personalized alerts and email notifications.",
      tags: ["React", "Node.js", "Express.js", "MongoDB"],
      logo: "/brands/luminar.webp",
      logoClassName: "",
      href: "https://www.luminartechnolab.com/",
    },
  ],
  skills: [
    {
      name: "Frontend",
      description:
        "I build interfaces with React. Next.js supports the web layer. TypeScript helps keep changes easier to follow.",
      tags: ["React", "Next.js", "TypeScript", "Redux", "Tailwind CSS"],
    },
    {
      name: "Backend",
      description:
        "I build services with Node.js. Express keeps API boundaries straightforward. I also work with PHP and Laravel.",
      tags: ["Node.js", "Express.js", "PHP", "Laravel"],
    },
    {
      name: "Databases",
      description:
        "I work with relational and document data. The schema follows the problem. Redis supports caching where it makes sense.",
      tags: ["PostgreSQL", "MongoDB", "MySQL", "Redis"],
    },
    {
      name: "Mobile & Desktop",
      description:
        "Some workflows belong outside a browser. I use React Native for mobile work. Electron brings familiar web interfaces to desktop tools.",
      tags: ["React Native", "Electron"],
    },
    {
      name: "DevOps & Tools",
      description:
        "I package services with Docker. Kubernetes helps coordinate deployments. AWS, Nginx and Git support the delivery workflow.",
      tags: ["AWS", "Docker", "Kubernetes", "Nginx", "Git"],
    },
  ],
  timeline: [
    {
      year: "2025 – Present",
      items: [
        {
          title: "Software Engineer at Rexav Technologies",
          period: "August 2025 – Present",
          description:
            "I work on SaaS products and real-time systems. The projects span healthcare staff coordination, onboarding and live market experiences. Client work is presented here through general summaries.",
          links: [
            {
              label: "Rexav Technologies",
              href: "https://rexavtech.com/",
              logo: "/brands/rexav-official-white.svg",
              logoClassName: "",
            },
          ],
        },
      ],
    },
    {
      year: "2024 – 2025",
      items: [
        {
          title: "React Developer at Stockeds",
          period: "July 2024 – June 2025",
          description:
            "I worked at Stockeds from July 2024 to June 2025. I built a 3D-asset storefront and a desktop interface for broadcast operations. The work covered React, Next.js, Electron and real-time communication.",
          links: [
            {
              label: "Stockeds",
              href: "https://stockeds.com/",
              logo: "/brands/stockeds.webp",
              logoClassName: "",
            },
          ],
        },
        {
          title: "Full-stack internship",
          period: "April 2024 – June 2024",
          description:
            "I interned at Luminar Technolab from April to June 2024. Kerala IT Jobs grew out of that work. It combined job collection, organized listings and personalized notifications.",
          links: [
            {
              label: "Luminar Technolab",
              href: "https://www.luminartechnolab.com/",
              logo: "/brands/luminar.webp",
              logoClassName: "",
            },
          ],
        },
      ],
    },
    {
      year: "2023 - 2024",
      items: [
        {
          title: "MERN full-stack training",
          period: "September 2023 – March 2024",
          description:
            "I completed full-stack training at Luminar Technolab in Kochi. The course ran from September 2023 to March 2024. I built applications with React, Node.js, Express and MongoDB.",
          links: [
            {
              label: "Luminar Technolab",
              href: "https://www.luminartechnolab.com/",
              logo: "/brands/luminar.webp",
              logoClassName: "",
            },
          ],
        },
      ],
    },
    {
      year: "2019 - 2022",
      items: [
        {
          title: "B.Sc. Computer Science",
          period: "May 2019 – March 2022",
          description:
            "I studied at Yuvakshetra Institute of Management Studies under the University of Calicut. My degree ran from May 2019 to March 2022, with a result of 68.17%. My college project explored travel communities using JavaScript and PHP.",
          links: [
            {
              label: "Yuvakshetra Institute of Management Studies",
              href: "https://www.yuvakshetra.org/",
              logo: "/brands/yuvakshetra.png",
              logoClassName: "rounded-sm bg-white px-1",
            },
            {
              label: "University of Calicut",
              href: "https://uoc.ac.in/",
              logo: "/brands/calicut-logo.png",
              logoClassName: "invert dark:invert-0",
            },
          ],
        },
      ],
    },
  ],
} as const;

export const projects = portfolio.projects;
