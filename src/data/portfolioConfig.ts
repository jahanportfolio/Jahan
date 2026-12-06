export interface PortfolioProject {
  id: string;
  name: string;
  category: 'E-Commerce' | 'AI Systems' | 'Web Platforms';
  typeLine: string;
  description: string;
  purpose: string;
  role: string;
  technologies: string[];
  tags: string[];
  coverImage: string | null;
  logoUrl?: string | null;
  logoBg?: string;
  liveUrl: string | null;
  caseStudyUrl: string | null;
  featured: boolean;
  displayOrder: number;
  architectureHighlights: string[];
  isEditableTemplate?: boolean;
}

export interface AutomationWorkflow {
  id: string;
  title: string;
  category: string;
  summary: string;
  problem: string;
  solution: string;
  contribution: string;
  stack: string[];
  nodes: {
    id: string;
    label: string;
    detail: string;
    stage: 'Trigger' | 'Intelligence' | 'Integration' | 'Outcome';
  }[];
}

export interface ExpertiseDomain {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  capabilities: string[];
}

export interface VentureItem {
  id: string;
  name: string;
  role: string;
  status: string;
  shortDescription: string;
  extendedDetail: string;
  website: string | null;
  logoUrl: string | null;
  focusAreas: string[];
  isExpandableSlot?: boolean;
}

export interface JourneyMilestone {
  phase: string;
  title: string;
  summary: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: 'Portraits' | 'Workspace' | 'Outdoors & Heritage';
  objectPosition?: string;
  featuredSpan?: boolean;
}

export const portfolioConfig = {
  seo: {
    title: 'Muhammad Jahangir Alam | Software Engineer, AI Developer & Entrepreneur',
    description:
      'Muhammad Jahangir Alam — Software Engineer, Web Developer, AI Automation Developer, and Founder building intelligent systems, digital products, and future-ready ventures.',
  },
  identity: {
    wordmark: 'MJA',
    logoUrl: '/assets/mja-logo.png',
    fullName: 'Muhammad Jahangir Alam',
    shortName: 'Jahangir Alam',
    rolesLine:
      'Software Engineer · IT Expert · Web Developer · AI & Automation · SEO Engineer · UI/UX Designer · Video Editor · Freelancer · Entrepreneur',
    allRoles: [
      'Software Engineer',
      'Entrepreneurship',
      'IT Expert',
      'Web Developer',
      'AI & Automation',
      'Freelancer',
      'SEO Engineer',
      'UI / UX Designer',
      'Video Editor',
    ],
    founderCompany: {
      name: 'The Solu Softic',
      legalName: 'The Solu Softic (SMC-Private) Limited',
      role: 'Founder, Owner & CEO',
      url: 'http://thesolusoftic.com/',
      logoUrl: '/assets/solusoftic-logo.png',
    },
    brandMessage: 'Build ideas. Automate intelligence. Create the future.',
    availability: {
      enabled: true,
      text: 'Founder, Owner & CEO at The Solu Softic · Open for global engineering & creative work',
    },
    portraits: {
      heroPortraitUrl: '/assets/aistudio/IMG_5631_fd6140aa.PNG' as string | null,
      aboutPortraitUrl: '/assets/aistudio/IMG_5636_903173b6.PNG' as string | null,
      founderPortraitUrl: '/assets/aistudio/Jahan__8__09fc3dfb.jpeg' as string | null,
    },
  },
  hero: {
    headline: {
      line1Prefix: 'I build',
      line1Accent: 'technology',
      line2Prefix: 'that moves',
      line2Accent: 'ideas',
      line2Suffix: 'forward.',
    },
    description:
      'I turn complex ideas into digital products, intelligent systems, automated workflows, compelling interfaces, and businesses built for the future.',
    primaryCta: 'Explore My Work',
    secondaryCta: "Let's Connect",
    capabilitiesStrip: [
      {
        id: 'software-engineer',
        title: 'Software Engineer',
        subtitle: 'Scalable systems & clean architecture',
      },
      {
        id: 'entrepreneurship',
        title: 'Entrepreneurship',
        subtitle: 'Founder & CEO at The Solu Softic',
      },
      {
        id: 'it-expert',
        title: 'IT Expert',
        subtitle: 'Infrastructure, cloud & technical ops',
      },
      {
        id: 'web-developer',
        title: 'Web Developer',
        subtitle: 'Full-stack modern web platforms',
      },
      {
        id: 'ai-automation',
        title: 'AI & Automation',
        subtitle: 'Agentic workflows & smart integrations',
      },
      {
        id: 'freelancer',
        title: 'Freelancer',
        subtitle: 'End-to-end global client delivery',
      },
      {
        id: 'seo-engineer',
        title: 'SEO Engineer',
        subtitle: 'Technical search, speed & Schema.org',
      },
      {
        id: 'ui-ux-designer',
        title: 'UI / UX Designer',
        subtitle: 'Conversion-focused product interfaces',
      },
      {
        id: 'video-editor',
        title: 'Video Editor',
        subtitle: 'Visual storytelling & brand reels',
      },
    ],
  },
  about: {
    headline: 'Beyond Code. Building Possibilities.',
    headlineLine1: 'Beyond Code.',
    headlineLine2Prefix: 'Building',
    headlineLine2Accent: 'Possibilities.',
    introBody:
      'a Software Engineer, IT Expert, Web Developer, AI Builder, and Technology Entrepreneur passionate about turning ideas into impactful digital solutions.',
    quoteLine:
      'I combine technology, creativity, and innovation to build smart solutions that make a difference.',
    ctaPhrase: 'Think. Create. Innovate. Build.',
    paragraphs: [
      'I’m a software engineer, IT expert, web developer, AI builder, designer, and entrepreneur driven by the intersection of technology, creativity, and business.',
      'I believe the best technology doesn’t simply solve problems—it creates new possibilities.',
    ],
    expandedBio:
      'My multidisciplinary background spans software engineering, IT infrastructure, full-stack web development, AI automation, technical SEO, UI/UX product design, and video editing. Whether delivering high-impact client projects or leading The Solu Softic, I connect engineering precision with visual storytelling and commercial execution.',
    highlights: [
      { id: 'sw', label: 'Software', sublabel: 'Engineer' },
      { id: 'web', label: 'Web', sublabel: 'Developer' },
      { id: 'ai', label: 'AI &', sublabel: 'Automation' },
      { id: 'ds', label: 'Digital', sublabel: 'Solutions' },
    ],
  },
  projects: [
    {
      id: 'hair-transplant-institute',
      name: 'Hair Transplant Institute (HTI)',
      category: 'Web Platforms',
      typeLine: 'Medical Clinic Platform · Islamabad · Peshawar · UAE',
      description:
        'A multi-branch medical and clinical web platform for Hair Transplant Institute, highlighting FUE/DHI procedures, PRP/PRF treatments, specialist doctor profiles, before-and-after transformations, and patient consultations.',
      purpose:
        'Deliver a credible, fast, mobile-first digital clinic presence connecting prospective patients across Islamabad, Peshawar, and the UAE with specialists and consultation booking.',
      role: 'Full-Stack Web Developer, UI/UX Designer & SEO Engineer',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Technical SEO', 'Responsive UX'],
      tags: ['Medical Web Platform', 'UI/UX', 'Technical SEO'],
      coverImage: null,
      logoUrl: '/assets/hti-logo.jpeg',
      logoBg: '#FFFFFF',
      liveUrl: 'https://hti.com.pk/',
      caseStudyUrl: null,
      featured: true,
      displayOrder: 1,
      architectureHighlights: [
        'Dedicated service architecture for Hair, Eyebrow, Beard, Moustache & PRP/PRF clinics',
        'Before-and-after results showcase paired with specialist doctor directory',
        'Multi-city clinic accessibility optimized for organic search and fast mobile booking',
      ],
    },
    {
      id: 'the-solu-softic-platform',
      name: 'The Solu Softic',
      category: 'AI Systems',
      typeLine: 'Software Solutions · AI Knowledge Systems · Digital Agency',
      description:
        'Official digital presence and solutions showcase for The Solu Softic (SMC-Private) Limited—presenting custom software engineering, scalable web architectures, AI knowledge assistants, and enterprise product delivery.',
      purpose:
        'Establish a high-trust engineering company platform communicating technical capabilities across FinTech, healthcare, e-commerce, and AI automation for global clients.',
      role: 'Founder, Owner, CEO & Lead Architect',
      technologies: ['React', 'TypeScript', 'Node.js', 'AI Automation', 'Cloud Architecture'],
      tags: ['Company Flagship', 'AI & Software', 'Enterprise'],
      coverImage: null,
      logoUrl: '/assets/solusoftic-logo.png',
      logoBg: '#FFFFFF',
      liveUrl: 'http://thesolusoftic.com/',
      caseStudyUrl: null,
      featured: true,
      displayOrder: 2,
      architectureHighlights: [
        'Full-stack software solutions portfolio spanning web, mobile, and AI integrations',
        'Structured client engagement funnel for custom engineering & MVP delivery',
        'Performance-first frontend built for clean brand clarity and conversion',
      ],
    },
    {
      id: 'dr-armeela-skin-practice',
      name: "Dr. Armeela's Skin Practice",
      category: 'Web Platforms',
      typeLine: 'Dermatology & Aesthetics · UI/UX Design, Web & SEO',
      description:
        "Digital clinic platform for Dr. Armeela Javaid's skin and hair wellness practice at La Chirurgie—presenting advanced dermatology treatments, new procedures, clinical gallery, and consultation access.",
      purpose:
        'Build an authoritative, serene patient experience paired with structured SEO to showcase dermatological treatments and connect patients directly with Dr. Armeela Javaid.',
      role: 'UI/UX Designer, Web Developer & SEO Engineer',
      technologies: ['WordPress', 'Elementor / Custom CSS', 'Yoast Technical SEO', 'Schema.org', 'Responsive UX'],
      tags: ['Medical Aesthetics', 'Web Development', 'Technical SEO'],
      coverImage: null,
      logoUrl: '/assets/drarmeela-logo.png',
      logoBg: '#FAF7F2',
      liveUrl: 'https://www.drarmeela.com/',
      caseStudyUrl: null,
      featured: true,
      displayOrder: 3,
      architectureHighlights: [
        'Curated treatment & procedures showcase for skin and hair aesthetics',
        'Clean clinical gallery and doctor profile hierarchy built for patient trust',
        'Yoast SEO & Schema.org structured metadata engineered for organic search discovery',
      ],
    },
    {
      id: 'the-family-basket',
      name: 'The Family Basket',
      category: 'E-Commerce',
      typeLine: 'E-Commerce · UI/UX Design, Development & SEO',
      description:
        'Designed, developed, and SEO-optimized an online shopping platform built to bring everyday household products and customers together with fast performance and clean search visibility.',
      purpose:
        'Deliver an intuitive storefront design, reliable full-stack e-commerce development, and technical SEO architecture to drive organic traffic and smooth customer checkout.',
      role: 'UI/UX Designer, Web Developer & SEO Engineer',
      technologies: ['TypeScript', 'React', 'Next.js Architecture', 'Tailwind CSS', 'Technical SEO'],
      tags: ['UI/UX Design', 'Web Development', 'SEO Engineering'],
      coverImage: null,
      logoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_2.04.26_PM_e0644285.jpeg',
      logoBg: '#F6F4EF',
      liveUrl: null,
      caseStudyUrl: null,
      featured: true,
      displayOrder: 4,
      architectureHighlights: [
        'Custom UI/UX storefront design crafted for intuitive catalog browsing and mobile checkout',
        'Full-stack web development connecting product discovery, cart state, and order flows',
        'Technical SEO implementation with clean semantic markup, fast Core Web Vitals, and structured metadata',
      ],
    },
  ] satisfies PortfolioProject[],
  aiAutomation: [
    {
      id: 'agentic-workflows',
      title: 'AI Agents & Agentic Workflows',
      category: 'Autonomous & Supervised Systems',
      summary:
        'Task-oriented AI agents equipped with strict tool schemas, verification checkpoints, and clear escalation paths.',
      problem:
        'Unstructured operational tasks—like lead qualification, support triage, and multi-source synthesis—bottleneck lean teams.',
      solution:
        'Designed bounded agent pipelines that parse context, invoke validated API tools, and produce structured outputs ready for action.',
      contribution:
        'Architected prompt contracts, tool-calling interfaces, error recovery, and human-review states.',
      stack: ['Structured Tool Calling', 'TypeScript', 'Node.js', 'Validation Schemas'],
      nodes: [
        { id: 'n1', label: 'Inbound Context', detail: 'Form, webhook, or document event', stage: 'Trigger' },
        { id: 'n2', label: 'Reasoning Agent', detail: 'Intent classification & plan', stage: 'Intelligence' },
        { id: 'n3', label: 'Verified Tools', detail: 'CRM, database, or API action', stage: 'Integration' },
        { id: 'n4', label: 'Structured Result', detail: 'Confirmed state & audit record', stage: 'Outcome' },
      ],
    },
    {
      id: 'process-automation',
      title: 'Business Process & API Automation',
      category: 'Smart Integrations & Data Pipelines',
      summary:
        'End-to-end automation bridging storefronts, internal tools, messaging channels, and reporting systems.',
      problem:
        'Disconnected software tools force manual copy-pasting, delayed responses, and inconsistent operational records.',
      solution:
        'Built event-driven webhook orchestrators and automated data processors with idempotent retries and clear failure alerts.',
      contribution:
        'End-to-end API integration, payload normalization, rate-limit protection, and deployment.',
      stack: ['REST & Webhooks', 'Express / Serverless', 'Automated Data Processing', 'Queue Logic'],
      nodes: [
        { id: 'n1', label: 'System Event', detail: 'Order, inquiry, or schedule trigger', stage: 'Trigger' },
        { id: 'n2', label: 'Data Normalizer', detail: 'Sanitize & enrich schema', stage: 'Intelligence' },
        { id: 'n3', label: 'API Orchestrator', detail: 'Sync downstream services', stage: 'Integration' },
        { id: 'n4', label: 'Team Notification', detail: 'Verified confirmation dispatch', stage: 'Outcome' },
      ],
    },
    {
      id: 'ai-assisted-engineering',
      title: 'AI-Assisted Software Engineering',
      category: 'Accelerated Product Delivery',
      summary:
        'Combining disciplined systems engineering with modern AI coding workflows to take products from concept to production faster.',
      problem:
        'Early-stage ventures and ambitious product teams need high engineering quality without multi-month MVP timelines.',
      solution:
        'Structured AI-assisted development paired with strict TypeScript contracts, automated linting, and architectural code review.',
      contribution:
        'System design, architectural guardrails, full-stack implementation, and quality verification.',
      stack: ['AI-Assisted Workflows', 'TypeScript', 'React / Next.js', 'CI Verification'],
      nodes: [
        { id: 'n1', label: 'Product Spec', detail: 'Business & user requirements', stage: 'Trigger' },
        { id: 'n2', label: 'System Blueprint', detail: 'Typed data & UI contracts', stage: 'Intelligence' },
        { id: 'n3', label: 'AI-Assisted Build', detail: 'Rapid component & API generation', stage: 'Integration' },
        { id: 'n4', label: 'Verified Release', detail: 'Type-checked, accessible build', stage: 'Outcome' },
      ],
    },
    {
      id: 'ai-customer-experiences',
      title: 'AI-Powered Customer Experiences',
      category: 'Intelligent Digital Interfaces',
      summary:
        'Custom AI tools and conversational product experiences embedded naturally into modern web applications.',
      problem:
        'Static forms and rigid search bars often fail visitors looking for tailored answers or guided product discovery.',
      solution:
        'Integrated responsive AI interfaces grounded in verified product data with transparent fallback states.',
      contribution:
        'Frontend interaction design, backend API proxy security, and response streaming architecture.',
      stack: ['Gemini / LLM APIs', 'Streaming UI', 'Grounded Context', 'Edge/Server Proxy'],
      nodes: [
        { id: 'n1', label: 'User Query', detail: 'Natural language intent', stage: 'Trigger' },
        { id: 'n2', label: 'Context Grounding', detail: 'Verified catalog or docs', stage: 'Intelligence' },
        { id: 'n3', label: 'Secure API Proxy', detail: 'Server-side model execution', stage: 'Integration' },
        { id: 'n4', label: 'Guided Response', detail: 'Actionable UI outcome', stage: 'Outcome' },
      ],
    },
  ] satisfies AutomationWorkflow[],
  expertise: [
    {
      id: 'software-engineering',
      title: 'Software Engineering',
      subtitle: 'Architecture & Core Systems',
      description: 'Designing structured, maintainable software foundations built for reliability, performance, and clarity.',
      capabilities: ['System Architecture', 'TypeScript', 'JavaScript', 'Problem Solving', 'Clean Code'],
    },
    {
      id: 'entrepreneurship',
      title: 'Entrepreneurship',
      subtitle: 'Ventures & Business Leadership',
      description: 'Building companies and digital initiatives with long-term vision, operational rigor, and execution focus.',
      capabilities: ['Venture Building', 'Business Strategy', 'Product Ownership', 'Digital Commerce'],
    },
    {
      id: 'it-expert',
      title: 'IT Expert',
      subtitle: 'Systems, Infrastructure & Support',
      description: 'Solving technical bottlenecks across environments, cloud deployments, security hygiene, and operations.',
      capabilities: ['IT Systems', 'Troubleshooting', 'Deployment & Hosting', 'Technical Operations'],
    },
    {
      id: 'web-development',
      title: 'Web Development',
      subtitle: 'Frontend, Backend & APIs',
      description: 'Crafting responsive full-stack web applications from sleek interfaces down to server endpoints.',
      capabilities: ['React & Next.js', 'Node.js & Express', 'Tailwind CSS', 'REST APIs'],
    },
    {
      id: 'ai-automation',
      title: 'AI & Automation',
      subtitle: 'Intelligent Workflows & Agents',
      description: 'Building practical AI-powered tools, automated pipelines, and smart API integrations that save time.',
      capabilities: ['Agentic Workflows', 'AI-Assisted Dev', 'Process Automation', 'API Orchestration'],
    },
    {
      id: 'freelancer',
      title: 'Freelancer',
      subtitle: 'End-to-End Client Delivery',
      description: 'Partnering directly with global founders and businesses to ship reliable digital products on schedule.',
      capabilities: ['Client Consulting', 'MVP Execution', 'Rapid Iteration', 'Technical Communication'],
    },
    {
      id: 'seo-engineer',
      title: 'SEO Engineer',
      subtitle: 'Technical Search & Performance',
      description: 'Engineering clean semantic markup, Core Web Vitals speed, structured data, and organic search visibility.',
      capabilities: ['Technical SEO', 'Schema.org JSON-LD', 'Core Web Vitals', 'Search Architecture'],
    },
    {
      id: 'ui-ux-design',
      title: 'UI / UX Designer',
      subtitle: 'Interfaces, Flows & Visual Systems',
      description: 'Designing high-contrast, accessible, conversion-focused user experiences for web and mobile apps.',
      capabilities: ['Interface Design', 'Design Systems', 'Responsive UX', 'Prototyping'],
    },
    {
      id: 'video-editor',
      title: 'Video Editor',
      subtitle: 'Visual Storytelling & Post-Production',
      description: 'Crafting engaging video edits, clean pacing, color balance, and motion-led brand storytelling.',
      capabilities: ['Narrative Editing', 'Color & Pacing', 'Brand Reels', 'Social Media Cuts'],
    },
  ] satisfies ExpertiseDomain[],
  ventures: [
    {
      id: 'the-solu-softic',
      name: 'The Solu Softic',
      role: 'Founder, Owner & CEO',
      status: 'The Solu Softic (SMC-Private) Limited · Software Solutions',
      shortDescription:
        'A software solutions and technology company delivering custom software engineering, scalable web platforms, AI knowledge systems, and digital products.',
      extendedDetail:
        'Founded and led by Muhammad Jahangir Alam, The Solu Softic partners with organizations across FinTech, healthcare, e-commerce, and enterprise operations—combining pragmatic engineering with transparent, client-centric execution.',
      website: 'http://thesolusoftic.com/',
      logoUrl: '/assets/solusoftic-logo.png',
      focusAreas: ['Software Solutions', 'AI Systems', 'Full-Stack Web', 'Enterprise Products'],
    },
    {
      id: 'freelance-client-delivery',
      name: 'Client Design, Engineering & SEO Practice',
      role: 'UI/UX Designer, Web Developer & SEO Engineer',
      status: 'Independent Practice · Client Platforms',
      shortDescription:
        'Partnering directly with businesses and clinics—including Hair Transplant Institute (HTI), Dr. Armeela’s Skin Practice, and The Family Basket—to design, build, and optimize web platforms for search growth.',
      extendedDetail:
        'Delivering end-to-end digital execution across interface design, full-stack web engineering, technical SEO, and conversion optimization so client brands launch faster and rank stronger.',
      website: '#projects',
      logoUrl: null,
      focusAreas: ['UI/UX Design', 'Web Development', 'Technical SEO'],
    },
  ] satisfies VentureItem[],
  philosophy: {
    manifestoLines: [
      { text: 'THINK BIG.', accent: true },
      { text: 'BUILD SMART.', accent: false },
      { text: 'AUTOMATE WHAT MATTERS.', accent: false },
      { text: "CREATE WHAT DOESN'T EXIST.", accent: true },
    ],
    closingStatements: [
      'Technology is the tool.',
      'Vision is the direction.',
      'Execution is everything.',
    ],
    journey: [
      {
        phase: '01 · Foundation',
        title: 'Software Engineering & Web Craft',
        summary:
          'Developed a deep grounding in computer science fundamentals, full-stack web engineering, and clean interface architecture.',
      },
      {
        phase: '02 · Integration',
        title: 'AI Systems & Intelligent Automation',
        summary:
          'Expanded from traditional software into AI-assisted development, autonomous workflows, and API-driven intelligent systems.',
      },
      {
        phase: '03 · Venture Building',
        title: 'Entrepreneurship & Digital Products',
        summary:
          'Moved beyond writing code to owning products end-to-end—founding digital commerce initiatives and building businesses with purpose.',
      },
    ] satisfies JourneyMilestone[],
  },
  gallery: [
    {
      id: 'photo-5',
      src: '/assets/aistudio/Jahan__5__4a39af2a.jpeg',
      title: 'Forward Focus',
      caption: 'Portrait · Confident gaze',
      category: 'Portraits',
      objectPosition: '50% 18%',
      featuredSpan: true,
    },
    {
      id: 'photo-11',
      src: '/assets/aistudio/Jahan__11__b17a5966.jpeg',
      title: 'Golden Hour Horizon',
      caption: 'Outdoors · Overlooking green hills',
      category: 'Outdoors & Heritage',
      objectPosition: '50% 20%',
      featuredSpan: true,
    },
    {
      id: 'photo-8',
      src: '/assets/aistudio/Jahan__8__09fc3dfb.jpeg',
      title: 'Deep in Engineering',
      caption: 'Workspace · Building systems at the desk',
      category: 'Workspace',
      objectPosition: '50% 16%',
    },
    {
      id: 'photo-13',
      src: '/assets/aistudio/Jahan__13__6b728781.jpeg',
      title: 'Editorial Portrait',
      caption: 'Portraits · Layered jacket & scarf',
      category: 'Portraits',
      objectPosition: '50% 20%',
    },
    {
      id: 'photo-2',
      src: '/assets/aistudio/Jahan__2__1b3ca84b.jpeg',
      title: 'Heritage & Roots',
      caption: 'Outdoors · Traditional attire & green dastar',
      category: 'Outdoors & Heritage',
      objectPosition: '50% 16%',
    },
    {
      id: 'photo-6',
      src: '/assets/aistudio/Jahan__6__282c3d74.jpeg',
      title: 'Executive Desk',
      caption: 'Workspace · Strategy & operations',
      category: 'Workspace',
      objectPosition: '50% 15%',
    },
    {
      id: 'photo-10',
      src: '/assets/aistudio/Jahan__10__e3091091.jpeg',
      title: 'Hands on Keyboard',
      caption: 'Workspace · Product execution',
      category: 'Workspace',
      objectPosition: '50% 16%',
    },
    {
      id: 'photo-7',
      src: '/assets/aistudio/Jahan__7__45986f3c.jpeg',
      title: 'Active Discussion',
      caption: 'Workspace · Problem-solving session',
      category: 'Workspace',
      objectPosition: '50% 14%',
    },
    {
      id: 'photo-12',
      src: '/assets/aistudio/Jahan__12__6dcd8727.jpeg',
      title: 'Evening Perspective',
      caption: 'Outdoors · Dusk skyline & hills',
      category: 'Outdoors & Heritage',
      objectPosition: '50% 18%',
    },
    {
      id: 'photo-9',
      src: '/assets/aistudio/Jahan__9__a17224a1.jpeg',
      title: 'System Thought',
      caption: 'Workspace · Architecture review',
      category: 'Workspace',
      objectPosition: '50% 16%',
    },
    {
      id: 'photo-1',
      src: '/assets/aistudio/Jahan__1__a7e42a44.jpeg',
      title: 'Winter Studio',
      caption: 'Portraits · Composed presence',
      category: 'Portraits',
      objectPosition: '50% 20%',
    },
    {
      id: 'photo-3',
      src: '/assets/aistudio/Jahan__3__9885aff7.jpeg',
      title: 'Off-Duty Portrait',
      caption: 'Portraits · Candid evening frame',
      category: 'Portraits',
      objectPosition: '50% 18%',
    },
    {
      id: 'photo-4',
      src: '/assets/aistudio/Jahan__4__8d617587.jpeg',
      title: 'Quiet Frame',
      caption: 'Portraits · Natural studio portrait',
      category: 'Portraits',
      objectPosition: '50% 18%',
    },
  ] satisfies GalleryPhoto[],
  contact: {
    headline: "Have an idea? Let's make it real.",
    supportingCopy:
      "I'm interested in meaningful ideas, ambitious projects, technology, and opportunities to build something impactful.",
    email: 'jahanportfolio@gmail.com',
    whatsappUrl: 'https://wa.me/923015654336',
    whatsappDisplay: '+92 301 5654336',
    whatsappIconUrl: '/assets/whatsapp-3d.png',
    linkedinUrl: 'https://www.linkedin.com/in/m-jahangir-alam-603056359/',
    githubUrl: 'https://github.com/',
    locationLabel: 'Software Engineer · AI Developer · Pakistan & Global',
    inquiryCategories: [
      'Web Platform & E-Commerce',
      'AI & Automation Systems',
      'UI/UX & Brand Design',
      'SEO & Digital Growth',
      'Software Consulting / Venture',
      'Video Editing & Media',
      'General Inquiry',
    ] as const,
    inquiryTimelines: [
      'To Be Discussed',
      'Urgent (1–2 Weeks)',
      'Standard (2–6 Weeks)',
      'Multi-Month Build',
      'Long-Term Partnership',
    ] as const,
  },
  footer: {
    phrase: 'Designed with intention. Built with curiosity. Driven by possibility.',
  },
};
