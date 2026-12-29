/**
 * LeoVantage Web Studio — Verified Real Portfolio & Case Study Catalog (11 Projects)
 *
 * Includes:
 *  - 4 Client Web & Ecosystem Flagships (PID, NEXTSTEP, Architect Sohan Mali, Vastutej Infratech)
 *  - 3 Standalone Client Mobile App Case Studies (PID Student App, PID Parent App, NEXTSTEP App)
 *  - 3 In-House Google Play Android Products (WakeUp Bell, Consistency, Why Use)
 *  - 1 In-House Cross-Platform R&D Showcase (Smart Notes)
 */

export const PROJECTS_DATA_VERSION = 2;

export const PROJECT_IMAGES = {
  'pid-education': '/images/projects/pid-education/cover.webp',
  nextstep: '/images/projects/nextstep/cover.webp',
  'sohan-mali-architect': '/images/projects/sohan-mali-architect/cover.webp',
  'vastu-purush': '/images/projects/vastu-purush/cover.webp',
  'pid-student-app': '/images/projects/pid-student-app/cover.webp',
  'pid-parent-app': '/images/projects/pid-parent-app/cover.webp',
  'nextstep-app': '/images/projects/nextstep-app/cover.webp',
  'wakeup-bell': '/images/projects/wakeup-bell/cover.webp',
  consistency: '/images/projects/consistency/cover.webp',
  'why-use': '/images/projects/why-use/cover.webp',
  'smart-notes': '/images/projects/smart-notes/cover.webp'
};

export const PROJECT_FILTERS = [
  { label: 'All Work', val: 'all' },
  { label: 'Client Work', val: 'client' },
  { label: 'Web & CMS', val: 'web' },
  { label: 'Mobile Apps', val: 'mobile' },
  { label: 'Google Play', val: 'product' },
  { label: 'R&D Lab', val: 'rd' }
];

export const PROJECTS = [
  /* ========================================================================
     01. PID EDUCATION PLATFORM (FULL ECOSYSTEM)
     ======================================================================== */
  {
    id: 'pid-education',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 1,
    title: 'Patel Institute Dongargaon (PID)',
    projectType: 'client',
    badgeText: 'CLIENT ECOSYSTEM • LIVE',
    image: PROJECT_IMAGES['pid-education'],
    coverImage: PROJECT_IMAGES['pid-education'],
    category: 'client education web mobile erp',
    categoryLabel: 'EDUCATION ERP • WEB, APPS & IOT',
    tagline:
      'Complete digital ecosystem uniting the official institute website, admin portal, Student & Parent Android apps, and ESP32 RFID smart attendance hardware.',
    year: '2026',
    tech: ['Next.js 16', 'React 19', 'Firebase', 'Gemini AI', 'Capacitor 8', 'Expo / React Native', 'ESP32 RFID'],
    featured: true,
    status: 'Published',
    verificationStatus: 'Live in Production',
    client: 'Patel Institute Dongargaon',
    clientFounder: 'Mr. Temlal Patel (Founder & Director)',
    clientPhone: '+91 8319002877',
    clientAddress: 'Matiya Road, Near Saket Dham, Dongargaon, Chhattisgarh - 491445',
    location: 'Dongargaon, Chhattisgarh',
    industry: 'Education & Coaching Institute',
    timeline: '10–12 Weeks',
    role: 'Full-Stack Architecture, UI/UX, Dual Android Apps & RFID IoT',
    platforms: ['Public Website', 'Admin Portal', 'PID Student App', 'PID Parent App', 'ESP32 RFID Hardware'],
    relatedProjects: ['pid-student-app', 'pid-parent-app'],
    liveUrl: 'https://www.patelinstitutedgn.in',
    playStoreUrls: [
      {
        label: 'PID Student App',
        url: 'https://play.google.com/store/apps/details?id=in.patelinstitutedgn.studentapp',
        packageId: 'in.patelinstitutedgn.studentapp'
      },
      {
        label: 'PID Parent App',
        url: 'https://play.google.com/store/apps/details?id=in.patelinstitutedgn.parentapp',
        packageId: 'in.patelinstitutedgn.parentapp'
      }
    ],
    gallery: [
      {
        url: '/images/projects/pid-education/cover.webp',
        caption: 'PID Digital Ecosystem — Website, Admin Portal, Dual Apps & RFID',
        type: 'desktop'
      },
      {
        url: '/images/projects/pid-education/banner.webp',
        caption: 'Official Institute Branding & Digital Welcome Experience',
        type: 'desktop'
      },
      {
        url: '/images/projects/pid-student-app/cover.webp',
        caption: 'Companion PID Student Learning App (Live on Google Play)',
        type: 'desktop'
      },
      {
        url: '/images/projects/pid-parent-app/cover.webp',
        caption: 'Companion PID Parent Live App (Live on Google Play)',
        type: 'desktop'
      },
      {
        url: '/images/projects/pid-education/campus-01.webp',
        caption: 'Institute Showcase & Classroom Activities Gallery',
        type: 'desktop'
      },
      {
        url: '/images/projects/pid-education/campus-02.webp',
        caption: 'Campus Visuals Optimized for Fast Mobile Loading',
        type: 'desktop'
      }
    ],
    videoUrl: '',
    problem:
      'Managing batches from Class 2nd to 12th, B.Sc., Navodaya, Prayas, JEE, and NEET across paper attendance registers, disconnected phone messages, and manual parent follow-ups created daily operational bottlenecks for faculty and left parents without live attendance or fee visibility.',
    solution:
      'We engineered a 5-part connected platform: a fast Next.js 16 public website (patelinstitutedgn.in), a centralized Admin Portal, dedicated Student & Parent Android apps published on Google Play, Gemini AI-assisted study and attendance APIs, and custom ESP32 RFID firmware (PID_RFID_v7_3_LightningSync) syncing student card taps straight to Firebase.',
    challenges: [
      {
        title: 'Real-Time Physical-to-Cloud Attendance',
        challenge: 'Manual attendance registers were slow and prone to missed parent notifications during busy batch shifts.',
        solution: 'Engineered custom ESP32 RFID firmware with device heartbeat, OTA endpoints, and cached sync (/api/attendance/sync-rfid) connected straight to Firebase.',
        impact: 'Instant tap-to-cloud attendance records with automated parent push alerts.'
      },
      {
        title: 'Two Distinct Mobile User Journeys',
        challenge: 'Students need study PDFs, AI doubt solving, and MCQ tests; parents need clean RFID attendance, fee status, notices, and exam rankings.',
        solution: 'Built dedicated Student and Parent Android apps (in.patelinstitutedgn.studentapp & parentapp) sharing one real-time Firebase backend with custom notification channels.',
        impact: 'Focused, clutter-free daily experience for both students and guardians.'
      },
      {
        title: 'AI-Assisted Workflows & Absentee Automation',
        challenge: 'Manually tracking daily absentees and sending class updates consumed significant staff time every evening.',
        solution: 'Integrated server-side Gemini AI routes and scheduled daily absent-alert APIs managed directly from the institute admin portal.',
        impact: 'Faster academic operations with transparent parent communication.'
      }
    ],
    deliverables: [
      'Official Next.js 16 Institute Website & PWA (www.patelinstitutedgn.in)',
      'Centralized Admin Portal (Students, Fees, Attendance, Courses, Toppers, Notices)',
      'Dedicated Android Student App — Live on Google Play',
      'Dedicated Android Parent App — Live on Google Play',
      'ESP32 RFID Attendance Firmware & Device Management APIs (Heartbeat & OTA)',
      'Google Play Store Legal, Privacy & Compliance Pages'
    ],
    stats: [
      { label: 'Connected Platforms', value: '5' },
      { label: 'Play Store Apps', value: '2 Live' },
      { label: 'Total Project Value', value: '₹1,20,000' }
    ],
    pricingGuide: {
      tierLabel: 'Complete Education Ecosystem (Delivered)',
      startingRange: '₹1,20,000',
      timelineEstimate: '10–12 Weeks',
      note: 'Actual delivered project value covering the official institute website, admin portal, Student & Parent Google Play apps, and ESP32 RFID hardware integration.',
      isPrototype: false
    },
    mockTitle: 'PID CONNECTED ECOSYSTEM',
    reviewRefId: '',
    quote:
      '"We wanted our institute website, admin portal, and separate Student and Parent apps to work smoothly without making daily tasks complicated for our staff or parents. Gulesh and the LeoVantage team set up the complete system along with the RFID attendance flow, and parents now receive timely updates on their phones. Whenever we ask for a small change, support has been dependable."',
    author: 'Mr. Temlal Patel',
    authorRole: 'Founder & Director, Patel Institute Dongargaon',
    verifiedClient: true,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw the Patel Institute Dongargaon (Website + Dual Apps + RFID — ₹1,20,000) case study and want to discuss a similar education platform.'
  },

  /* ========================================================================
     02. NEXTSTEP AI SOLUTIONS (WEBSITE + ADMIN + DESKTOP + APP)
     ======================================================================== */
  {
    id: 'nextstep',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 2,
    title: 'NEXTSTEP AI Solutions',
    projectType: 'client',
    badgeText: 'CLIENT ECOSYSTEM • LIVE',
    image: PROJECT_IMAGES.nextstep,
    coverImage: PROJECT_IMAGES.nextstep,
    category: 'client education web mobile erp',
    categoryLabel: 'EDTECH • WEBSITE, APP, ADMIN & DESKTOP',
    tagline:
      'Multi-platform AI & tech academy ecosystem combining the official website, Google Play Android student app, React 19 Admin Panel, Windows Desktop (.exe), and Jitsi live classes.',
    year: '2026',
    tech: ['Vite 8', 'Capacitor 8', 'React 19', 'Electron', 'Firebase Functions', 'FCM Push', 'Jitsi Meet', 'PDF.js'],
    featured: true,
    status: 'Published',
    verificationStatus: 'Live in Production',
    client: 'NEXTSTEP AI Solutions',
    clientFounder: 'Shubham Jadhav (Founder)',
    clientPhone: '+91 9168482314',
    clientAddress: '',
    location: 'Maharashtra, India',
    industry: 'AI & Technical Education',
    timeline: '6–8 Weeks',
    role: 'Website, Android Learning App, Admin Panel & Windows Desktop Packaging',
    platforms: ['Official Website', 'Android Student App', 'Web Admin Panel', 'Windows Desktop .EXE', 'Jitsi Live Classrooms'],
    relatedProjects: ['nextstep-app'],
    liveUrl: 'https://www.nextstepaisolution.online',
    playStoreUrls: [
      {
        label: 'NEXTSTEP AI Solutions App',
        url: 'https://play.google.com/store/apps/details?id=com.nextstep.academy',
        packageId: 'com.nextstep.academy'
      }
    ],
    gallery: [
      {
        url: '/images/projects/nextstep/cover.webp',
        caption: 'NEXTSTEP AI Solutions — Website, Android App & Desktop Admin Suite',
        type: 'desktop'
      },
      {
        url: '/images/projects/nextstep/app-home.webp',
        caption: 'Student App Home Dashboard with Quick Actions & Enrolled Courses',
        type: 'mobile'
      },
      {
        url: '/images/projects/nextstep/app-courses.webp',
        caption: 'My Batches & Course Explorer with Study Material Access',
        type: 'mobile'
      }
    ],
    videoUrl: '',
    problem:
      'Courses, study PDFs, recorded lectures, live classes, admissions, and student alerts were spread across separate chat groups and tools — making student onboarding messy and slowing down academy management.',
    solution:
      'We built a unified EdTech suite: the official website (nextstepaisolution.online), a Capacitor Android student app on Google Play (com.nextstep.academy) with bundled PDF.js notes viewing and FCM alerts, a React 19 Admin Panel deployed both on web and as an installable Windows Desktop .exe, plus integrated Jitsi live classrooms.',
    challenges: [
      {
        title: 'Reliable In-App PDF & Lecture Delivery',
        challenge: 'Opening study notes in external phone apps broke learner focus and failed on older Android devices.',
        solution: 'Bundled a dedicated PDF.js notes viewer alongside in-app video playback and managed downloads inside the Capacitor Android shell.',
        impact: 'Seamless in-app study flow without switching between third-party apps.'
      },
      {
        title: 'Fast Web + Desktop Admin Operations',
        challenge: 'Managing admissions, courses, chapters, teachers, reviews, projects, and live classes required a snappy management workspace.',
        solution: 'Packaged the React 19 Admin Panel both on Vercel and as an Electron Windows installer (.exe) backed by Firebase Auth and Cloud Functions.',
        impact: 'Single unified back-office for content, admissions, and instant student push alerts.'
      },
      {
        title: 'Live Class Scheduling & Push Notifications',
        challenge: 'Students frequently missed live class links shared inside crowded chat channels.',
        solution: 'Connected Jitsi live sessions with Firebase Cloud Messaging push alerts and a dedicated Alert Center inside the student app.',
        impact: 'One-tap access to live sessions, study materials, and student projects.'
      }
    ],
    deliverables: [
      'Official Website & Legal Compliance Portal (www.nextstepaisolution.online)',
      'Google Play Student Android App (com.nextstep.academy)',
      'Web Admin Panel (Courses, Lectures, Notes, Admissions, Reviews, Projects)',
      'Installable Windows Desktop Admin Console (Electron .exe)',
      'Jitsi Live Classrooms & Firebase Push Notification System'
    ],
    stats: [
      { label: 'Client Surfaces', value: '5' },
      { label: 'Admin Packaging', value: 'Web + .EXE' },
      { label: 'Project Value', value: '₹10,000' }
    ],
    pricingGuide: {
      tierLabel: 'EdTech Website, App & Admin Suite (Delivered)',
      startingRange: '₹10,000',
      timelineEstimate: '6–8 Weeks',
      note: 'Actual delivered project value for NEXTSTEP AI Solutions covering the website, student Android app, admin panel, and live class setup.',
      isPrototype: false
    },
    mockTitle: 'NEXTSTEP AI SOLUTIONS',
    reviewRefId: '',
    quote:
      '"LeoVantage built our website, Google Play student app, and the admin panel along with the Windows desktop setup we needed for daily operations. Managing batches, PDF study notes, and live class links from one place saves us a lot of manual coordination every week. Everything was delivered within our budget and timeline with clear communication throughout."',
    author: 'Shubham Jadhav',
    authorRole: 'Founder, NEXTSTEP AI Solutions',
    verifiedClient: true,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw the NEXTSTEP AI Solutions (Website + Play Store App + Admin) case study and want to discuss a similar EdTech platform.'
  },

  /* ========================================================================
     03. ARCHITECT SOHAN MALI (PORTFOLIO WEBSITE + CUSTOM DESKTOP CMS)
     ======================================================================== */
  {
    id: 'sohan-mali-architect',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 3,
    title: 'Architect Sohan Mali',
    projectType: 'client',
    badgeText: 'CLIENT WEB + CMS • LIVE',
    image: PROJECT_IMAGES['sohan-mali-architect'],
    coverImage: PROJECT_IMAGES['sohan-mali-architect'],
    category: 'client web cms architecture',
    categoryLabel: 'ARCHITECTURE • PORTFOLIO & DESKTOP CMS',
    tagline:
      'Luxury editorial architecture website (architectsohanmali.com) powered by real-time Firebase sync and a custom Electron + Express + Cloudinary CMS panel supporting bilingual categories.',
    year: '2026',
    tech: ['React 18', 'TypeScript', 'Vite', 'Firebase Realtime DB', 'Electron', 'Express.js', 'Cloudinary'],
    featured: true,
    status: 'Published',
    verificationStatus: 'Live in Production',
    client: 'Architect Sohan Mali',
    clientFounder: 'Ar. Sohan Mali (Founder)',
    clientPhone: '+91 8237535549',
    clientAddress: 'F102, Commercial Complex-2, Viraj City, Kagal, Kolhapur',
    location: 'Kagal, Kolhapur, Maharashtra',
    industry: 'Architecture & Interior Design',
    timeline: '4–5 Weeks',
    role: 'Frontend Re-Architecture, Real-Time CMS Integration & Desktop Admin Tooling',
    platforms: ['Editorial Public Website', 'Custom Desktop CMS (.EXE)', 'Serverless API (Vercel)', 'Cloudinary Media Pipeline'],
    liveUrl: 'https://www.architectsohanmali.com',
    playStoreUrls: [],
    gallery: [
      {
        url: '/images/projects/sohan-mali-architect/cover.webp',
        caption: 'Architect Sohan Mali — Real-Time Portfolio & CMS Showcase',
        type: 'desktop'
      },
      {
        url: '/images/projects/sohan-mali-architect/arch-01.webp',
        caption: 'Architectural Elevation Showcase from Live Studio Catalogue',
        type: 'desktop'
      },
      {
        url: '/images/projects/sohan-mali-architect/arch-02.webp',
        caption: 'Interior Craftsmanship & Responsive Detail Modal Gallery',
        type: 'desktop'
      },
      {
        url: '/images/projects/sohan-mali-architect/arch-03.webp',
        caption: 'Dynamic Category Filtering Supporting Hindi & English',
        type: 'desktop'
      },
      {
        url: '/images/projects/sohan-mali-architect/arch-04.webp',
        caption: 'Optimized High-Resolution Media Delivery via Cloudinary',
        type: 'desktop'
      }
    ],
    videoUrl: '',
    problem:
      'The previous static ~99 KB single-file HTML site broke whenever new projects, categories, or testimonials were added — and its admin panel wrote to three separate stores (local JSON, Firebase, and an HTML publisher), causing constant live-site drift.',
    solution:
      'We re-architected the public website (architectsohanmali.com) into a strictly typed React 18 + TypeScript app subscribing live to Firebase Realtime Database (onValue), so every project edit, upload, or category added in the custom Electron/Express CMS reflects immediately with zero manual HTML rebuilds.',
    challenges: [
      {
        title: 'Eliminating CMS & Live Site Drift',
        challenge: 'Adding new featured cards or categories failed silently because legacy DOM scripts mutated fixed HTML elements by index.',
        solution: 'Replaced static DOM mutation with a typed data contract and live Firebase onValue subscription rendering dynamic project arrays.',
        impact: 'Admin edits go live instantaneously with zero manual publish steps.'
      },
      {
        title: 'Bilingual & Dynamic Category Engine',
        challenge: 'The studio needed custom categories including Hindi (रेखाटने — Sketches & Drawings) without hard-coded filters.',
        solution: 'Engineered data-driven category filter pills and lightbox galleries generated directly from live database records.',
        impact: 'Unlimited project categories manageable directly by the architect.'
      },
      {
        title: 'Hybrid Legacy + Cloud Media Resolution',
        challenge: 'Over 80 legacy architectural images used relative file paths while new admin uploads went to Cloudinary.',
        solution: 'Created a unified assetUrl() resolver seamlessly handling both legacy /media/* paths and HTTPS Cloudinary URLs.',
        impact: 'Zero broken images across historical and newly published projects.'
      }
    ],
    deliverables: [
      'Luxury Editorial React 18 + TypeScript Website (www.architectsohanmali.com)',
      'Real-Time Firebase Realtime Database Integration (onValue)',
      'Dynamic Filterable Portfolio & Lightbox Modal Galleries',
      'Custom Electron Desktop & Express Admin CMS Panel',
      'Vercel Serverless API & Cloudinary Media Pipeline'
    ],
    stats: [
      { label: 'Media Assets Managed', value: '87+' },
      { label: 'Publish Sync', value: 'Real-Time' },
      { label: 'Project Value', value: '₹8,000' }
    ],
    pricingGuide: {
      tierLabel: 'Custom Architecture Portfolio & CMS (Delivered)',
      startingRange: '₹8,000',
      timelineEstimate: '4–5 Weeks',
      note: 'Actual delivered investment for Architect Sohan Mali covering the custom React portfolio website, real-time Firebase sync, and custom admin CMS.',
      isPrototype: false
    },
    mockTitle: 'ARCHITECT SOHAN MALI CMS',
    reviewRefId: '',
    quote:
      '"For an architecture studio, presenting project photographs and layout details neatly matters far more than flashy animations. Initial image sizing took a couple of rounds of revisions, but the final portfolio website and admin panel turned out clean and easy for us to update whenever we complete a new project."',
    author: 'Ar. Sohan Mali',
    authorRole: 'Founder, Architect Sohan Mali Studio',
    rating: 4,
    verifiedClient: true,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw the Architect Sohan Mali website & custom CMS case study and want a similar portfolio website.'
  },

  /* ========================================================================
     04. VASTU PURUSH / VASTUTEJ INFRATECH (BRAND WEBSITE + SITE ERP)
     ======================================================================== */
  {
    id: 'vastu-purush',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 4,
    title: 'Vastutej Infratech (Vastu Purush)',
    projectType: 'client',
    badgeText: 'CLIENT WEB + ERP • LIVE',
    image: PROJECT_IMAGES['vastu-purush'],
    coverImage: PROJECT_IMAGES['vastu-purush'],
    category: 'client web erp construction',
    categoryLabel: 'CONSTRUCTION • BRAND SITE & SITE ERP',
    tagline:
      'Official construction brand website (vastutejinfratech.com) paired with a custom React 19 site management ERP for multi-site material, labour, billing, and PDF reporting.',
    year: '2026',
    tech: ['React 19', 'Vite 8', 'Firebase', 'Recharts', 'jsPDF + AutoTable', 'HTML/CSS/JS'],
    featured: true,
    status: 'Published',
    verificationStatus: 'Live in Production',
    client: 'Vastutej Infratech (Vastu Purush)',
    clientFounder: 'Vastutej Infratech Management',
    clientPhone: '+91 9209912729',
    clientAddress: 'C S No 1829, Shop No 3, Sangaon Road Naka, Near Dr Kazi Hospital, Kagal - 416216',
    location: 'Kagal, Maharashtra',
    industry: 'Construction & Infrastructure',
    timeline: '5–7 Weeks',
    role: 'Construction Showcase Website & Custom Site Expense ERP Engineering',
    platforms: ['Official Brand Website', 'Construction ERP Dashboard', 'PDF Billing Engine', 'Expense Analytics'],
    liveUrl: 'https://www.vastutejinfratech.com',
    playStoreUrls: [],
    gallery: [
      {
        url: '/images/projects/vastu-purush/cover.webp',
        caption: 'Vastutej Infratech — Brand Website & Site Management ERP Modules',
        type: 'desktop'
      }
    ],
    videoUrl: '',
    problem:
      'Construction contractors and project owners struggled to reconcile vendor material deliveries, daily labour advances, partial bill payments, and true per-site profitability when juggling paper registers and spreadsheets.',
    solution:
      'We launched the official Vastutej Infratech brand showcase website (vastutejinfratech.com) alongside a dedicated React 19 Construction Management ERP synced with Firebase — tracking ongoing & completed sites, material ledgers, labour entries, payment modes (Cash, UPI, NEFT, Cheque), Recharts analytics, and instant jsPDF bill exports.',
    challenges: [
      {
        title: 'Multi-Site Material & Labour Accounting',
        challenge: 'Each active site blends cement/steel vendors, contractor labour payouts, partial advances, and overheads.',
        solution: 'Structured dedicated real-time Firebase collections for sites, material entries, labour entries, and direct bills with automatic advance/remaining balance totals.',
        impact: 'Instant financial clarity per construction site without fragile Excel sheets.'
      },
      {
        title: 'One-Click Printable Billing & Visual Breakdown',
        challenge: 'Management needed clean downloadable client/contractor bills and quick Material vs Labour cost visuals.',
        solution: 'Integrated jsPDF + jspdf-autotable for formatted tabular invoices and Recharts for live cost and revenue distribution.',
        impact: 'Audit-ready site statements generated in a single click.'
      }
    ],
    deliverables: [
      'Official Construction Brand Website (www.vastutejinfratech.com)',
      'Custom React 19 Construction Site Management ERP Dashboard',
      'Ongoing & Completed Sites Tracker with Contractors & Milestones',
      'Material & Labour Expense Ledgers (Paid / Partial / Advance / Unpaid)',
      'Interactive Financial Analytics Charts (Recharts)',
      'One-Click PDF Bill & Report Export Engine (jsPDF AutoTable)'
    ],
    stats: [
      { label: 'Core ERP Modules', value: '5+' },
      { label: 'Export Engine', value: 'PDF Bills' },
      { label: 'Project Value', value: '₹15,000' }
    ],
    pricingGuide: {
      tierLabel: 'Construction Website + Site ERP (Delivered)',
      startingRange: '₹15,000',
      timelineEstimate: '5–7 Weeks',
      note: 'Actual delivered investment for Vastutej Infratech covering the official construction website and custom site management & PDF billing dashboard.',
      isPrototype: false
    },
    mockTitle: 'VASTUTEJ INFRATECH ERP',
    reviewRefId: '',
    quote:
      '"Alongside our company website, we needed a practical dashboard to track site materials, labour entries, and project billing instead of maintaining scattered sheets. The team understood our construction workflow quickly and delivered a simple, reliable setup that our office staff started using comfortably right away."',
    author: 'Vastutej Infratech Team',
    authorRole: 'Management, Vastutej Infratech — Kagal',
    verifiedClient: true,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw the Vastutej Infratech (Website + Construction ERP — ₹15,000) case study and want to discuss a similar project.'
  },

  /* ========================================================================
     05. PID STUDENT APP (STANDALONE CLIENT MOBILE APP)
     ======================================================================== */
  {
    id: 'pid-student-app',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 5,
    title: 'PID Student App',
    projectType: 'client',
    badgeText: 'CLIENT MOBILE APP • PLAY STORE',
    image: PROJECT_IMAGES['pid-student-app'],
    coverImage: PROJECT_IMAGES['pid-student-app'],
    category: 'client mobile education',
    categoryLabel: 'ANDROID APP • STUDENT LEARNING PORTAL',
    tagline:
      'Dedicated Google Play Android app for Patel Institute Dongargaon students — combining chapter-wise PDF study notes, Gemini AI doubt solving, online MCQ tests, and live RFID attendance tracking.',
    year: '2026',
    tech: ['Capacitor 8', 'Expo / React Native', 'Firebase Auth & Firestore', 'FCM Push', 'Gemini AI', 'PDF Reader'],
    featured: false,
    status: 'Published',
    verificationStatus: 'Live on Google Play',
    client: 'Patel Institute Dongargaon',
    clientFounder: 'Mr. Temlal Patel (Founder & Director)',
    clientPhone: '+91 8319002877',
    clientAddress: 'Matiya Road, Near Saket Dham, Dongargaon, Chhattisgarh - 491445',
    location: 'Dongargaon, Chhattisgarh',
    industry: 'Education & Student Learning',
    timeline: 'Part of 10–12 Week PID Build',
    role: 'Android App Architecture, UI/UX, Offline PDF & AI Integration, Play Store Launch',
    platforms: ['Android Student App (Google Play)', 'Shared PID Cloud Backend'],
    parentProjectId: 'pid-education',
    relatedProjects: ['pid-education', 'pid-parent-app'],
    liveUrl: 'https://www.patelinstitutedgn.in',
    playStoreUrls: [
      {
        label: 'Google Play — PID Student App',
        url: 'https://play.google.com/store/apps/details?id=in.patelinstitutedgn.studentapp',
        packageId: 'in.patelinstitutedgn.studentapp'
      }
    ],
    gallery: [
      {
        url: '/images/projects/pid-student-app/cover.webp',
        caption: 'PID Student App — Monthly Attendance Ring & Learning Hub',
        type: 'desktop'
      },
      {
        url: '/images/projects/pid-student-app/icon.webp',
        caption: 'Official PID Student App Google Play Launcher Icon',
        type: 'desktop'
      }
    ],
    videoUrl: '',
    problem:
      'Students across Class 2nd to 12th, JEE, NEET, and Navodaya batches needed one reliable mobile companion for notes, MCQ practice, doubt clearing, and attendance tracking — instead of hunting through scattered WhatsApp attachments.',
    solution:
      'We designed and published the official PID Student App (in.patelinstitutedgn.studentapp) on Google Play with a live monthly attendance ring synced to ESP32 RFID logs, structured chapter-wise study materials with offline downloads, an in-app Gemini AI doubt solver, timed MCQ tests, and custom-sound class alerts.',
    challenges: [
      {
        title: 'Real-Time Attendance Calculation with Holidays & Leaves',
        challenge: 'Showing accurate monthly attendance percentages required accounting for batch start/end dates, class-specific holidays, and approved leave applications.',
        solution: 'Built a deterministic client-side attendance engine syncing live with Firestore attendance, holiday, and leave collections.',
        impact: 'Students always see transparent Study Days, Present, Absent, and Monthly % metrics.'
      },
      {
        title: 'Reliable Alerts & Low-Bandwidth Study Access',
        challenge: 'Students in semi-urban areas often face spotty mobile connectivity while studying notes or waiting for exam notifications.',
        solution: 'Added managed offline PDF/material downloads, persistent local caching, and custom FCM notification channels with battery-optimization guidance.',
        impact: 'Uninterrupted revision even offline plus reliable instant institute alerts.'
      }
    ],
    deliverables: [
      'Live Google Play Android App (in.patelinstitutedgn.studentapp)',
      'Student Dashboard with Circular Monthly Attendance Ring & Board Chips',
      'Chapter-Wise Study Materials, Video Lectures & Offline PDF Reader',
      'Integrated Gemini AI Doubt Solver & Online MCQ Test Engine',
      'Custom-Sound Firebase Cloud Messaging Push Notifications'
    ],
    stats: [
      { label: 'Store Status', value: 'Google Play' },
      { label: 'Core Modules', value: '6+' },
      { label: 'Ecosystem Value', value: '₹1,20,000 Total' }
    ],
    pricingGuide: {
      tierLabel: 'Part of ₹1,20,000 PID Ecosystem',
      startingRange: 'Included in ₹1,20,000',
      timelineEstimate: '4–6 Weeks (Standalone App)',
      note: 'Built and delivered as part of the complete ₹1,20,000 Patel Institute Dongargaon ecosystem (Website + Admin + Student App + Parent App + ESP32 RFID). Contact us for standalone education app pricing.',
      isPrototype: false
    },
    mockTitle: 'PID STUDENT APP',
    reviewRefId: '',
    quote:
      '"We wanted our institute website, admin portal, and separate Student and Parent apps to work smoothly without making daily tasks complicated for our staff or parents. Gulesh and the LeoVantage team set up the complete system along with the RFID attendance flow, and parents now receive timely updates on their phones. Whenever we ask for a small change, support has been dependable."',
    author: 'Mr. Temlal Patel',
    authorRole: 'Founder & Director, Patel Institute Dongargaon',
    verifiedClient: true,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw the PID Student App on Google Play and want to build a similar student learning app for my institute.'
  },

  /* ========================================================================
     06. PID PARENT APP (STANDALONE CLIENT MOBILE APP)
     ======================================================================== */
  {
    id: 'pid-parent-app',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 6,
    title: 'PID Parent App',
    projectType: 'client',
    badgeText: 'CLIENT MOBILE APP • PLAY STORE',
    image: PROJECT_IMAGES['pid-parent-app'],
    coverImage: PROJECT_IMAGES['pid-parent-app'],
    category: 'client mobile education',
    categoryLabel: 'ANDROID APP • GUARDIAN TRACKING COMPANION',
    tagline:
      'Real-time Google Play Android app for Patel Institute Dongargaon parents — delivering live RFID check-in/out status, fee installment tracking, test rankings, and instant absent alerts.',
    year: '2026',
    tech: ['Capacitor 8', 'Expo / React Native', 'Firebase Firestore', 'FCM Push', 'ESP32 RFID Cloud Sync'],
    featured: false,
    status: 'Published',
    verificationStatus: 'Live on Google Play',
    client: 'Patel Institute Dongargaon',
    clientFounder: 'Mr. Temlal Patel (Founder & Director)',
    clientPhone: '+91 8319002877',
    clientAddress: 'Matiya Road, Near Saket Dham, Dongargaon, Chhattisgarh - 491445',
    location: 'Dongargaon, Chhattisgarh',
    industry: 'Education & Parent Communication',
    timeline: 'Part of 10–12 Week PID Build',
    role: 'Parent UX Design, Real-Time Attendance & Fee Sync, Play Store Launch',
    platforms: ['Android Parent App (Google Play)', 'Real-Time RFID Notification Bridge'],
    parentProjectId: 'pid-education',
    relatedProjects: ['pid-education', 'pid-student-app'],
    liveUrl: 'https://www.patelinstitutedgn.in',
    playStoreUrls: [
      {
        label: 'Google Play — PID Parent App',
        url: 'https://play.google.com/store/apps/details?id=in.patelinstitutedgn.parentapp',
        packageId: 'in.patelinstitutedgn.parentapp'
      }
    ],
    gallery: [
      {
        url: '/images/projects/pid-parent-app/cover.webp',
        caption: 'PID Parent App — Live RFID Status, Fee Tracker & Monthly Attendance',
        type: 'desktop'
      },
      {
        url: '/images/projects/pid-parent-app/icon.webp',
        caption: 'Official PID Parent App Google Play Launcher Icon',
        type: 'desktop'
      }
    ],
    videoUrl: '',
    problem:
      'Parents had no instant way to verify whether their child reached coaching on time, check pending fee installments, or review monthly exam progress without calling the office desk.',
    solution:
      'We built and launched the dedicated PID Parent App (in.patelinstitutedgn.parentapp) on Google Play — streaming live RFID check-in/check-out timestamps, real-time fee installment balances, color-coded monthly attendance rings, academic performance rankings, batch validity dates, and class-targeted notices straight to parents’ phones.',
    challenges: [
      {
        title: 'Instant Guardian Peace of Mind via RFID',
        challenge: 'Parents needed immediate confirmation of arrival and absence without refreshing manually.',
        solution: 'Connected the institute’s ESP32 RFID readers directly to Firebase listeners and scheduled absent-alert notifications targeting each parent’s registered device.',
        impact: 'Live Present/Absent status with exact check-in time visible right on the home screen.'
      },
      {
        title: 'Zero-Confusion UI for Non-Technical Parents',
        challenge: 'Many parents prefer simple, visual status cards over dense tables or menus.',
        solution: 'Designed high-contrast Today Attendance, Fee Status, Monthly Ring, and Notice cards with clear color indicators (Green Paid / Present vs Amber Due / Red Absent).',
        impact: 'Effortless daily adoption by parents across every age group.'
      }
    ],
    deliverables: [
      'Live Google Play Android App (in.patelinstitutedgn.parentapp)',
      'Live Guardian Dashboard with RFID Verified Status & Check-In Timestamps',
      'Installment-Wise Fee Status & Pending Dues Card',
      'Monthly Attendance Ring, Academic Performance & Class Ranking View',
      'Automated Targeted Notices, Exam Alerts & Batch Validity Tracker'
    ],
    stats: [
      { label: 'Store Status', value: 'Google Play' },
      { label: 'Sync Source', value: 'Live RFID' },
      { label: 'Ecosystem Value', value: '₹1,20,000 Total' }
    ],
    pricingGuide: {
      tierLabel: 'Part of ₹1,20,000 PID Ecosystem',
      startingRange: 'Included in ₹1,20,000',
      timelineEstimate: '4–6 Weeks (Standalone App)',
      note: 'Built and delivered as part of the complete ₹1,20,000 Patel Institute Dongargaon ecosystem. Contact us to add a dedicated Parent Companion App to your school or coaching institute.',
      isPrototype: false
    },
    mockTitle: 'PID PARENT APP',
    reviewRefId: '',
    quote:
      '"We wanted our institute website, admin portal, and separate Student and Parent apps to work smoothly without making daily tasks complicated for our staff or parents. Gulesh and the LeoVantage team set up the complete system along with the RFID attendance flow, and parents now receive timely updates on their phones. Whenever we ask for a small change, support has been dependable."',
    author: 'Mr. Temlal Patel',
    authorRole: 'Founder & Director, Patel Institute Dongargaon',
    verifiedClient: true,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw the PID Parent App on Google Play and want a similar parent tracking app for our institute.'
  },

  /* ========================================================================
     07. NEXTSTEP AI SOLUTIONS APP (STANDALONE CLIENT MOBILE APP)
     ======================================================================== */
  {
    id: 'nextstep-app',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 7,
    title: 'NEXTSTEP AI Solutions App',
    projectType: 'client',
    badgeText: 'CLIENT MOBILE APP • PLAY STORE',
    image: PROJECT_IMAGES['nextstep-app'],
    coverImage: PROJECT_IMAGES['nextstep-app'],
    category: 'client mobile education',
    categoryLabel: 'ANDROID APP • LEARNING & LIVE CLASSES',
    tagline:
      'Official Google Play Android learning app for NEXTSTEP AI Solutions — featuring enrolled batch management, in-app PDF.js study notes, Jitsi live classes, student projects, and push alerts.',
    year: '2026',
    tech: ['Vite 8', 'Capacitor 8', 'Firebase Auth & Firestore', 'FCM Push', 'PDF.js', 'Jitsi Meet'],
    featured: false,
    status: 'Published',
    verificationStatus: 'Live on Google Play',
    client: 'NEXTSTEP AI Solutions',
    clientFounder: 'Shubham Jadhav (Founder)',
    clientPhone: '+91 9168482314',
    clientAddress: '',
    location: 'Maharashtra, India',
    industry: 'AI & Technical Education',
    timeline: 'Part of NEXTSTEP Academy Build',
    role: 'Hybrid Android App Engineering, In-App PDF/Video Engine & Play Store Release',
    platforms: ['Android Student App (Google Play)', 'Firebase Cloud Backend'],
    parentProjectId: 'nextstep',
    relatedProjects: ['nextstep'],
    liveUrl: 'https://www.nextstepaisolution.online',
    playStoreUrls: [
      {
        label: 'Google Play — NEXTSTEP App',
        url: 'https://play.google.com/store/apps/details?id=com.nextstep.academy',
        packageId: 'com.nextstep.academy'
      }
    ],
    gallery: [
      {
        url: '/images/projects/nextstep-app/cover.webp',
        caption: 'NEXTSTEP AI Solutions App — Student Learning Interface',
        type: 'desktop'
      },
      {
        url: '/images/projects/nextstep-app/app-home.webp',
        caption: 'Home Dashboard — Quick Actions for Courses, Live, Notes & Projects',
        type: 'mobile'
      },
      {
        url: '/images/projects/nextstep-app/app-courses.webp',
        caption: 'Enrolled Batches & Course Explorer with Instant Study Material Access',
        type: 'mobile'
      }
    ],
    videoUrl: '',
    problem:
      'Learners enrolling in technical and AI batches needed a fast, branded Android app to browse courses, join live classes, read study PDFs, explore projects, and get instant batch updates in one place.',
    solution:
      'We engineered and published NEXTSTEP AI Solutions App (com.nextstep.academy) on Google Play using Capacitor 8 + Vite, pairing a clean 6-tab navigation bar (Home, Courses, Live, Alert, Projects, Profile) with an embedded PDF.js notes viewer, Jitsi live rooms, and real-time Firebase sync to the admin panel.',
    challenges: [
      {
        title: 'Smooth Document & Video Learning Inside One Shell',
        challenge: 'External browser redirects made accessing lectures and PDF notes feel disjointed on Android.',
        solution: 'Embedded PDF.js rendering, local download caching, screen orientation handling, and in-app video playback directly inside the Capacitor runtime.',
        impact: 'Cohesive, native-feeling student study experience.'
      },
      {
        title: 'Live Sync with Web & Windows Desktop Admin',
        challenge: 'Courses, batches, projects, and announcements updated by teachers needed to reach students instantly.',
        solution: 'Connected the app directly to Firebase Firestore and Cloud Messaging push alerts triggered from the NEXTSTEP Admin Panel.',
        impact: 'Zero lag between admin publishing and student phone updates.'
      }
    ],
    deliverables: [
      'Live Google Play Android App (com.nextstep.academy)',
      'My Batch & Explore Course Catalog with Enrollment Badges',
      'Bundled Offline-Friendly PDF.js Study Notes Viewer & Downloads',
      'One-Tap Jitsi Live Classrooms & Real-Time Alert Center',
      'Student Projects Gallery & Profile Management'
    ],
    stats: [
      { label: 'Store Status', value: 'Google Play' },
      { label: 'Navigation Tabs', value: '6 Core Views' },
      { label: 'Package Value', value: '₹10,000 Total' }
    ],
    pricingGuide: {
      tierLabel: 'Included in ₹10,000 NEXTSTEP Package',
      startingRange: 'Included in ₹10,000',
      timelineEstimate: '3–5 Weeks (Standalone App)',
      note: 'Delivered alongside the NEXTSTEP AI Solutions website and admin panel as a complete ₹10,000 package. Reach out for a custom coaching or LMS app quote.',
      isPrototype: false
    },
    mockTitle: 'NEXTSTEP STUDENT APP',
    reviewRefId: '',
    quote:
      '"LeoVantage built our website, Google Play student app, and the admin panel along with the Windows desktop setup we needed for daily operations. Managing batches, PDF study notes, and live class links from one place saves us a lot of manual coordination every week. Everything was delivered within our budget and timeline with clear communication throughout."',
    author: 'Shubham Jadhav',
    authorRole: 'Founder, NEXTSTEP AI Solutions',
    verifiedClient: true,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw the NEXTSTEP AI Solutions Android App on Google Play and want a similar app for my courses.'
  },

  /* ========================================================================
     08. WAKEUP BELL (IN-HOUSE GOOGLE PLAY PRODUCT)
     ======================================================================== */
  {
    id: 'wakeup-bell',
    dataVersion: 3,
    order: 8,
    title: 'WakeUp Bell',
    projectType: 'product',
    badgeText: 'GOOGLE PLAY PRODUCT • ANDROID',
    cardKindLabel: 'Google Play · Android',
    image: PROJECT_IMAGES['wakeup-bell'],
    coverImage: PROJECT_IMAGES['wakeup-bell'],
    category: 'product mobile productivity',
    categoryLabel: 'NATIVE ANDROID • SMART ALARM UTILITY',
    tagline:
      'Anti-cheat native Android smart alarm clock featuring QR/Barcode wake missions, snooze penalty, volume lock, and a post-alarm morning app launcher.',
    year: '2026',
    tech: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Hilt', 'Room DB', 'CameraX', 'ML Kit Barcode', 'Media3 ExoPlayer'],
    featured: false,
    status: 'Published',
    verificationStatus: 'Live on Google Play',
    testingNotice: '',
    client: 'LeoVantage Web Studio (In-House Product)',
    clientFounder: 'Built In-House by LeoVantage Studio',
    clientPhone: '',
    clientAddress: '',
    location: 'Google Play Store',
    industry: 'Mobile Productivity & Utility',
    timeline: '4–6 Weeks',
    role: 'Product Design, Native Kotlin Engineering & Play Store Release',
    platforms: ['Native Android App (API 26–36)', 'Official Product Website', 'Google Play Store'],
    liveUrl: 'https://wakeupbell.leovantagewebstudio.com',
    playStoreUrls: [
      {
        label: 'Google Play — WakeUp Bell',
        url: 'https://play.google.com/store/apps/details?id=com.wakelock.ai',
        packageId: 'com.wakelock.ai'
      }
    ],
    gallery: [
      {
        url: '/images/projects/wakeup-bell/cover.webp',
        caption: 'WakeUp Bell — OLED Nocturnal Precision Smart Alarm',
        type: 'desktop'
      },
      {
        url: '/images/projects/wakeup-bell/icon.webp',
        caption: 'Custom App Icon & Brand Identity',
        type: 'desktop'
      }
    ],
    videoUrl: '',
    problem:
      'Heavy sleepers routinely dismiss or snooze standard phone alarms while half-asleep — or force-close the app and lower volume — causing missed mornings and broken routines.',
    solution:
      'We engineered a native Kotlin & Jetpack Compose alarm (com.wakelock.ai, v1.3.2) enforcing real physical wake-up via registered QR/Barcode scans powered by CameraX + ML Kit, snooze penalties, Accessibility/Overlay/Device Admin anti-cheat guards, and automatic post-alarm morning app handoff.',
    challenges: [
      {
        title: 'Preventing Half-Asleep Force-Close Cheating',
        challenge: 'Standard alarms allow users to mute volume, power off, or swipe away the alarm screen effortlessly.',
        solution: 'Combined optional No Power-Off, Anti-Force Close overlay guard, Volume Lock, Exact Alarms, and Full-Screen Intent permissions with a guided Android 13–16 setup flow.',
        impact: 'Robust wake reliability across modern Android versions (API 26–36).'
      },
      {
        title: 'Strict QR/Barcode Mission Verification',
        challenge: 'Generic scanner alarms accept any random barcode without verifying the user actually walked to their target.',
        solution: 'Built a registered code pool supporting both live CameraX scanning and Photo Picker uploads, plus a +1 extra scan penalty per snooze.',
        impact: 'Reliable, tamper-resistant wake routine without cloud dependencies.'
      }
    ],
    deliverables: [
      '6-Screen Native Jetpack Compose OLED UI',
      'CameraX + ML Kit QR / Barcode Wake Mission Engine',
      'Gradual Volume Ramp (10s–120s), Custom Ringtone SAF & Vibration Patterns',
      'Anti-Cheat Guards (Accessibility, Overlay, Device Admin & Volume Lock)',
      'Post-Alarm App Launcher with Media Volume Handoff & Deep Links',
      'Google Play Production Build (v1.3.2)'
    ],
    stats: [
      { label: 'Android Support', value: 'API 26–36' },
      { label: 'Release Version', value: 'v1.3.2' },
      { label: 'Stack', value: 'Kotlin + ML Kit' }
    ],
    pricingGuide: {
      tierLabel: 'Custom Native Android App Build',
      startingRange: '₹25,000+',
      timelineEstimate: '4–8 Weeks',
      note: 'Indicative starting range for a custom native Kotlin & Jetpack Compose Android utility with device APIs, Room DB, and Google Play release support.',
      isPrototype: false
    },
    mockTitle: 'WAKEUP BELL — ANDROID',
    reviewRefId: '',
    quote: '',
    author: '',
    authorRole: '',
    verifiedClient: false,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw WakeUp Bell on your portfolio and want to discuss building a custom Android app.'
  },

  /* ========================================================================
     09. CONSISTENCY (IN-HOUSE GOOGLE PLAY PRODUCT)
     ======================================================================== */
  {
    id: 'consistency',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 9,
    title: 'Consistency — Focus & Notes',
    projectType: 'product',
    badgeText: 'GOOGLE PLAY PRODUCT • ANDROID',
    image: PROJECT_IMAGES.consistency,
    coverImage: PROJECT_IMAGES.consistency,
    category: 'product mobile productivity',
    categoryLabel: 'NATIVE ANDROID • HABIT, FOCUS & PDF NOTES',
    tagline:
      '100% offline-first Android app balancing daily priority floors, a progressive 5-10-10 focus timer, Glance home widgets, rich notes, and offline PDF annotation.',
    year: '2026',
    tech: ['Kotlin', 'Jetpack Compose', 'Room DB', 'DataStore', 'WorkManager', 'Glance Widgets', 'Foreground Service'],
    featured: false,
    status: 'Published',
    verificationStatus: 'Live on Google Play',
    client: 'LeoVantage Web Studio (In-House Product)',
    clientFounder: 'Built In-House by LeoVantage Studio',
    clientPhone: '',
    clientAddress: '',
    location: 'Google Play Store',
    industry: 'Productivity & Study Tech',
    timeline: '6–8 Weeks',
    role: 'Product Design, Native Kotlin Architecture, Promo Media & Play Store Launch',
    platforms: ['Native Android App (API 26–36)', 'Home Screen Glance Widgets', 'Google Play Store'],
    liveUrl: '',
    playStoreUrls: [
      {
        label: 'Google Play — Consistency',
        url: 'https://play.google.com/store/apps/details?id=com.gulesh.consistency',
        packageId: 'com.gulesh.consistency'
      }
    ],
    gallery: [
      {
        url: '/images/projects/consistency/feature.webp',
        caption: 'Consistency — Google Play Store Feature Graphic',
        type: 'desktop'
      },
      {
        url: '/images/projects/consistency/01-today.webp',
        caption: 'Today Dashboard — Daily Balance Score & Neglect Radar',
        type: 'mobile'
      },
      {
        url: '/images/projects/consistency/02-focus.webp',
        caption: 'Progressive 5-10-10 Focus Timer & Distraction Parking Lot',
        type: 'mobile'
      },
      {
        url: '/images/projects/consistency/03-priorities.webp',
        caption: 'Priorities Manager with Minimum Floors & Ideal Targets',
        type: 'mobile'
      },
      {
        url: '/images/projects/consistency/04-notes.webp',
        caption: 'Integrated Unlimited-Depth Offline Smart Notes',
        type: 'mobile'
      },
      {
        url: '/images/projects/consistency/05-pdf.webp',
        caption: 'Offline Image & Multi-Page PDF Annotator',
        type: 'mobile'
      },
      {
        url: '/images/projects/consistency/06-insights.webp',
        caption: '35-Day Heatmap, Balance Charts & Weekly Reflection',
        type: 'mobile'
      },
      {
        url: '/images/projects/consistency/07-dark.webp',
        caption: 'AMOLED Dark Mode Crafted for Late-Night Study',
        type: 'mobile'
      }
    ],
    videoUrl: '',
    problem:
      'Most habit trackers reward raw hours on a single task — letting students or professionals overwork one exciting goal while silently neglecting reading, practicals, health, or revision.',
    solution:
      'We designed Consistency (com.gulesh.consistency, v1.0.1) around a Daily Balance Score with minimum time floors, a Neglect Radar, a low-friction 5-10-10 Foreground Service timer with synthesized offline chimes, integrated smart notes & PDF annotations, Android Glance home widgets, and portable ZIP ownership — zero ads, zero trackers, zero account required.',
    challenges: [
      {
        title: 'Fair Cross-Category Habit Scoring',
        challenge: 'Simple streak counters hide imbalance when one category dominates all focus time.',
        solution: 'Built a dedicated BalanceEngine.kt enforcing minimum daily floors, Minimum Day Mode, and exam/recovery routine profiles.',
        impact: 'Honest daily visibility across every priority area.'
      },
      {
        title: 'Background-Safe Concurrent Timers',
        challenge: 'Focus timers and wellness/break timers must stay accurate when users switch to study PDFs or lock their screen.',
        solution: 'Implemented an Android Foreground Service with live notification controls plus wall-clock break timers and offline audio synthesis (TimerToneSynthesizer.kt).',
        impact: 'Reliable session tracking with zero cloud dependency.'
      }
    ],
    deliverables: [
      'Balance Score, Neglect Radar & Smart "Pick For Me" (10m/15m/30m)',
      '5-10-10, Task Minimum, Flowtime & Pomodoro Focus Timer Service',
      'Concurrent Break, Walk, Hydration & Eye-Rest Wellness Timers',
      'Integrated Offline Smart Notes, Checklists & PDF/Image Annotator',
      '4×2 & 2×2 Android Glance Home Screen Widgets',
      'Full Portable ZIP Export/Restore & Play Store Launch Kit'
    ],
    stats: [
      { label: 'Privacy Model', value: '100% Offline' },
      { label: 'Ads & Trackers', value: 'Zero' },
      { label: 'Release Version', value: 'v1.0.1' }
    ],
    pricingGuide: {
      tierLabel: 'Multi-Module Native Android App',
      startingRange: '₹35,000+',
      timelineEstimate: '6–10 Weeks',
      note: 'Indicative starting range for a rich offline-first native Android app featuring widgets, background services, analytics charts, and Play Store release.',
      isPrototype: false
    },
    mockTitle: 'CONSISTENCY — PLAY STORE',
    reviewRefId: '',
    quote: '',
    author: '',
    authorRole: '',
    verifiedClient: false,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw Consistency on your portfolio and want to discuss a custom productivity or study Android app.'
  },

  /* ========================================================================
     10. WHY USE (IN-HOUSE GOOGLE PLAY PRODUCT — REDESIGNED EDITORIAL POSTER)
     ======================================================================== */
  {
    id: 'why-use',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 10,
    title: 'Why Use — Digital Wellbeing',
    projectType: 'product',
    badgeText: 'GOOGLE PLAY PRODUCT • ZERO NETWORK',
    image: PROJECT_IMAGES['why-use'],
    coverImage: PROJECT_IMAGES['why-use'],
    category: 'product mobile productivity',
    categoryLabel: 'NATIVE ANDROID • DIGITAL WELLBEING',
    tagline:
      'Privacy-first Android focus shield with ZERO internet permission — pausing mindless app opens, detecting Reels/Shorts doomscrolling, and enforcing cooldown lockouts.',
    year: '2026',
    tech: ['Kotlin', 'Jetpack Compose', 'Room DB', 'DataStore', 'Accessibility Service', 'Device Admin', 'Foreground Service'],
    featured: false,
    status: 'Published',
    verificationStatus: 'Live on Google Play',
    client: 'LeoVantage Web Studio (In-House Product)',
    clientFounder: 'Built In-House by LeoVantage Studio',
    clientPhone: '',
    clientAddress: '',
    location: 'Google Play Store',
    industry: 'Digital Wellbeing & Focus',
    timeline: '5–6 Weeks',
    role: 'System Architecture, Anti-Cheat Wellbeing Detectors & Play Store Release',
    platforms: ['Native Android App (API 26–36)', 'Google Play Store', 'Privacy Policy Microsite'],
    liveUrl: '',
    playStoreUrls: [
      {
        label: 'Google Play — Why Use',
        url: 'https://play.google.com/store/apps/details?id=com.why.wellbeing',
        packageId: 'com.why.wellbeing'
      }
    ],
    gallery: [
      {
        url: '/images/projects/why-use/cover.webp',
        caption: 'Why Use — Mindful Breath Pause & Intention Gatekeeper Overview',
        type: 'desktop'
      },
      {
        url: '/images/projects/why-use/breath-pause.webp',
        caption: 'Mindful Breath Pause — Breaking the Reflex Before Opening Social Apps',
        type: 'desktop'
      },
      {
        url: '/images/projects/why-use/intention-gatekeeper.webp',
        caption: 'Intention Gatekeeper — Name Your Purpose & Set a Reel/Time Cap',
        type: 'desktop'
      },
      {
        url: '/images/projects/why-use/surgical-block.webp',
        caption: 'Surgical Block Mode — Keep DMs & Long-Form Open, Block Reels/Shorts Only',
        type: 'desktop'
      },
      {
        url: '/images/projects/why-use/cooldown-lockout.webp',
        caption: 'Zombie Scroll Guard & Full-Screen Cooldown Lockout Timer',
        type: 'desktop'
      },
      {
        url: '/images/projects/why-use/deep-focus.webp',
        caption: 'Deep Focus Lockout, Recurring Daily Routines & Per-App Rules',
        type: 'desktop'
      },
      {
        url: '/images/projects/why-use/local-insights.webp',
        caption: '100% Local Insights, One-Tap CSV Export & Security Center',
        type: 'desktop'
      }
    ],
    videoUrl: '',
    problem:
      'Most screen-time blockers rely on cloud accounts, tracking SDKs, or crude hard locks that users immediately uninstall — while short-form feeds (Instagram Reels, YouTube Shorts) silently eat hours.',
    solution:
      'We engineered Why Use (com.why.wellbeing, v1.0.3) with strictly zero internet permission so usage logs never leave the phone. Dedicated on-device detectors catch Reels, Shorts, and zombie scrolling in real time, presenting a calm breath pause, Intention Gatekeeper, surgical feed blocking, and cooldown lockouts.',
    challenges: [
      {
        title: 'Detecting Short-Video Loops On-Device',
        challenge: 'Users often open YouTube or Instagram for DMs or learning, then slip unknowingly into Reels/Shorts.',
        solution: 'Engineered modular on-device detectors (InstagramReelsDetector.kt, YouTubeShortsDetector.kt, ZombieScrollDetector.kt) via Accessibility Service with zero network calls.',
        impact: 'Targeted interception without blocking legitimate messaging or utility usage.'
      },
      {
        title: '100% Verifiable Local Privacy',
        challenge: 'Accessibility utilities require deep user trust to install.',
        solution: 'Excluded network permission entirely, stored all rollups locally in Room DB with one-tap CSV export, and built an in-app Security Center.',
        impact: 'Maximum user trust and transparent Google Play compliance.'
      }
    ],
    deliverables: [
      'Mindful Breath Pause, Intention Gatekeeper & Cooldown Lockout Overlays',
      'Surgical Reels, Shorts & Zombie Scroll On-Device Detectors',
      'Deep Focus Lockout, Daily Routines & Per-App Budget Schedules',
      'Anti-Cheat Strict Mode (Wait, Mental Math, Quote) & Device Admin Shield',
      'Local Usage Charts, Daily Rollup Worker & One-Tap CSV Exporter',
      'Standalone Privacy Policy Site & Motion-Graphic Launch Video'
    ],
    stats: [
      { label: 'Network Permission', value: 'NONE (0%)' },
      { label: 'Release Version', value: 'v1.0.3' },
      { label: 'Storage', value: 'Local Room DB' }
    ],
    pricingGuide: {
      tierLabel: 'System-Level Android Utility',
      startingRange: '₹30,000+',
      timelineEstimate: '5–8 Weeks',
      note: 'Indicative starting range for privacy-first native Android utilities using Accessibility/Overlay APIs, local Room analytics, and Google Play policy support.',
      isPrototype: false
    },
    mockTitle: 'WHY USE — ZERO TRACKING',
    reviewRefId: '',
    quote: '',
    author: '',
    authorRole: '',
    verifiedClient: false,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw Why Use on your portfolio and want to talk about building a privacy-first Android app.'
  },

  /* ========================================================================
     11. SMART NOTES (PERSONAL R&D SHOWCASE — NOT LIVE YET)
     ======================================================================== */
  {
    id: 'smart-notes',
    dataVersion: PROJECTS_DATA_VERSION,
    order: 11,
    title: 'Smart Notes',
    projectType: 'rd',
    badgeText: 'IN-HOUSE R&D • PERSONAL SHOWCASE',
    image: PROJECT_IMAGES['smart-notes'],
    coverImage: PROJECT_IMAGES['smart-notes'],
    category: 'rd web mobile productivity',
    categoryLabel: 'PERSONAL R&D • WEB, ELECTRON & ANDROID',
    tagline:
      'Production-grade offline-first TypeScript monorepo supporting Web, Windows Desktop (.exe), and Android — with unlimited nested notes, PDF pen annotations, and 3-way conflict-free sync.',
    year: '2026',
    tech: ['TypeScript', 'React 19', 'Vite', 'Electron 32', 'Capacitor 8', 'Node / Express', 'SQLite', 'IndexedDB', 'PDF.js'],
    featured: false,
    status: 'Published',
    verificationStatus: 'Internal R&D Showcase',
    client: 'Personal Engineering Project (Not Public Yet)',
    clientFounder: 'LeoVantage Engineering Lab',
    clientPhone: '',
    clientAddress: '',
    location: 'Internal Lab — LeoVantage Studio',
    industry: 'Knowledge Management & Sync Systems',
    timeline: 'Ongoing R&D',
    role: 'Monorepo Architecture, Sync Engine, Cross-Platform Packaging & UI Design',
    platforms: ['Desktop Web App', 'Windows Desktop .EXE', 'Android App (Capacitor)', 'Node + SQLite Sync Server'],
    liveUrl: '',
    playStoreUrls: [],
    gallery: [
      {
        url: '/images/projects/smart-notes/cover.webp',
        caption: 'Smart Notes — Unified Desktop & Android Offline-First Workspace',
        type: 'desktop'
      },
      {
        url: '/images/projects/smart-notes/desktop-light.webp',
        caption: 'Desktop Rich Text Editor (Light Theme) with Tree Navigation',
        type: 'desktop'
      },
      {
        url: '/images/projects/smart-notes/desktop-dark.webp',
        caption: 'Desktop Workspace (Dark Theme) & Versioned Conflict Tracking',
        type: 'desktop'
      },
      {
        url: '/images/projects/smart-notes/android-library.webp',
        caption: 'Android Library (Light Theme) with Folder Color Themes',
        type: 'mobile'
      },
      {
        url: '/images/projects/smart-notes/android-dark.webp',
        caption: 'Android Library (Dark Theme) Optimized for One-Hand Use',
        type: 'mobile'
      },
      {
        url: '/images/projects/smart-notes/android-pdf.webp',
        caption: 'Offline Multi-Page PDF Annotation Engine (PDF.js)',
        type: 'mobile'
      },
      {
        url: '/images/projects/smart-notes/android-image.webp',
        caption: 'Image Pen Stroke & Draggable Callout Annotations',
        type: 'mobile'
      }
    ],
    videoUrl: '',
    problem:
      'Built as a personal engineering challenge to solve what breaks in most note apps: offline editing stalls, nested folders break on moves, PDF annotations misalign across screen sizes, and cloud sync silently overwrites conflicting edits.',
    solution:
      'Architected a clean npm-workspaces TypeScript monorepo (packages/shared, packages/server, packages/client) combining immediate IndexedDB persistence, outbox delta tracking, deterministic 3-way conflict resolution against an Express + SQLite backend, normalized-coordinate PDF/image annotations, and traversal-safe ZIP backup/restore.',
    challenges: [
      {
        title: 'Zero Silent Data Loss During Offline Sync',
        challenge: 'Editing the same note on desktop and mobile while offline triggers version collisions when reconnected.',
        solution: 'Designed an IndexedDB mutation outbox and deterministic 3-way conflict resolution (Keep Local, Keep Cloud, Merge Both) validated by shared domain types.',
        impact: 'Safe multi-device synchronization without silent overwrites.'
      },
      {
        title: 'Unlimited Nesting Without Tree Cycles',
        challenge: 'Allowing folders inside folders and notes inside notes creates risk of circular parent loops on move.',
        solution: 'Built cycle-prevention graph validation inside packages/shared plus clear tree connector lines and 11 custom folder themes.',
        impact: 'Arbitrary knowledge hierarchy with predictable ZIP backup structure.'
      },
      {
        title: 'Screen-Independent PDF & Image Annotations',
        challenge: 'Annotations drawn on a phone misalign when viewed later on a wide desktop monitor.',
        solution: 'Stored pen strokes and draggable text callouts in normalized media coordinate space layered over PDF.js canvases.',
        impact: 'Consistent markup rendering across Android and Desktop screens.'
      }
    ],
    deliverables: [
      'TypeScript Monorepo (shared, server, client) with Automated Tests',
      'React 19 Rich-Text Editor (H1–H3, Checklists, Code Blocks, Undo/Redo)',
      'Offline Image & Multi-Page PDF Annotation Engine (PDF.js)',
      'Electron Windows .EXE + Capacitor Android Native Packaging',
      'Node/Express + SQLite Sync Server with JWT Auth & Outbox Engine',
      'Traversal-Safe ZIP Archive Backup & Restore'
    ],
    stats: [
      { label: 'Target Platforms', value: '3' },
      { label: 'Sync Strategy', value: '3-Way Merge' },
      { label: 'Project Status', value: 'R&D / Private' }
    ],
    pricingGuide: {
      tierLabel: 'Custom Cross-Platform SaaS / Tool',
      startingRange: 'Custom Quote',
      timelineEstimate: '8–12 Weeks',
      note: 'Shown as an internal R&D capability demo — contact us if you need a custom offline-first SaaS, Windows desktop .exe, or cross-platform workspace app.',
      isPrototype: false
    },
    mockTitle: 'SMART NOTES — R&D LABS',
    reviewRefId: '',
    quote: '',
    author: '',
    authorRole: '',
    verifiedClient: false,
    isPrototype: false,
    whatsappPrompt:
      'Hi LeoVantage Web Studio! I saw your Smart Notes R&D monorepo showcase and want to discuss a custom cross-platform desktop/mobile app.'
  }
];
