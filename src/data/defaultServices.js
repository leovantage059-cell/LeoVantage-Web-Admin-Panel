export const DEFAULT_SERVICES = [
  {
    id: 'web-dev',
    order: 1,
    number: '01',
    title: 'Custom Web Development',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708849/web-dev.jpg',
    desc: 'We build fast, secure websites and web applications tailored to your business operations and customer needs.',
    deliverables: [
      'Custom frontend built with modern React',
      'Fast loading speeds and smooth page transitions',
      'Content management system (CMS) integration',
      'Secure API connections and clean database setups'
    ],
    timeline: '3–6 Weeks',
    featured: true,
    visibility: true,
    status: 'Published'
  },
  {
    id: 'ui-ux',
    order: 2,
    number: '02',
    title: 'UI/UX & Interface Design',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708849/ui-ux.jpg',
    desc: 'We design clear wireframes, interactive prototypes, and design systems in Figma so your product is easy for customers to navigate.',
    deliverables: [
      'Complete Figma design files and component libraries',
      'Clickable prototypes to test user flows before building',
      'Clear site architecture and mobile layouts',
      'Accessible, easy-to-read typography and contrast'
    ],
    timeline: '2–4 Weeks',
    featured: true,
    visibility: true,
    status: 'Published'
  },
  {
    id: 'mobile-app',
    order: 3,
    number: '03',
    title: 'Mobile App Development',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708849/mobile-app.jpg',
    desc: 'We build cross-platform mobile apps for iOS and Android using React Native, giving you one codebase that is easy to maintain.',
    deliverables: [
      'Single codebase for both iOS and Android',
      'Offline data access and secure local storage',
      'Biometric login and device feature integration',
      'Assistance with App Store and Google Play publication'
    ],
    timeline: '4–8 Weeks',
    featured: true,
    visibility: true,
    status: 'Published'
  },
  {
    id: 'education',
    order: 4,
    number: '04',
    title: 'School & Education Platforms',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708850/education.jpg',
    desc: 'Comprehensive school management systems, student-parent communication tools, and online fee collection portals.',
    deliverables: [
      'Role-based dashboards for admins, teachers, and parents',
      'Announcements via notifications, SMS, and messaging',
      'Online fee payments with digital receipts',
      'Attendance tracking and academic report generation'
    ],
    timeline: '6–10 Weeks',
    featured: true,
    visibility: true,
    status: 'Published'
  },
  {
    id: 'ecommerce',
    order: 5,
    number: '05',
    title: 'E-Commerce & Online Stores',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708850/ecommerce.jpg',
    desc: 'Clean, easy-to-use online stores with simple checkout flows, secure payment gateways, and automated order tracking.',
    deliverables: [
      'Simple checkout with UPI, cards, and payment gateways',
      'Fast product pages optimized for mobile shoppers',
      'Inventory synchronization and order notifications',
      'Customer analytics and sales reporting'
    ],
    timeline: '3–6 Weeks',
    featured: true,
    visibility: true,
    status: 'Published'
  },
  {
    id: 'seo-perf',
    order: 6,
    number: '06',
    title: 'Speed & Search Optimization',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708849/seo-perf.jpg',
    desc: "We improve your website's technical structure, page speed, and search metadata so your business is easy to find on Google.",
    deliverables: [
      'Technical speed audits and performance tuning',
      'Structured data (Schema.org) and search previews',
      'Mobile responsiveness and layout stability fixes',
      'Caching and image compression setup'
    ],
    timeline: '2–3 Weeks',
    featured: true,
    visibility: true,
    status: 'Published'
  },
  {
    id: 'branding',
    order: 7,
    number: '07',
    title: 'Branding & Visual Identity',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708849/branding.jpg',
    desc: 'Distinctive logos, color palettes, and typography guidelines that give your business a consistent, professional look.',
    deliverables: [
      'Vector logo files for print, web, and social media',
      'Typography and color guidelines for your team',
      'Social media profile templates and assets',
      'Brand usage guide for future marketing materials'
    ],
    timeline: '2–3 Weeks',
    featured: false,
    visibility: true,
    status: 'Published'
  },
  {
    id: 'maintenance',
    order: 8,
    number: '08',
    title: 'Website Care & Support',
    image: 'https://res.cloudinary.com/hmot4fv1/image/upload/v1797708849/maintenance.jpg',
    desc: 'Ongoing maintenance, server monitoring, security updates, and dependable technical support after launch.',
    deliverables: [
      'Continuous uptime monitoring and issue alerts',
      'Scheduled database backups and software updates',
      'Direct technical support whenever you need help',
      'Regular performance checkups and security reviews'
    ],
    timeline: 'Monthly Care',
    featured: false,
    visibility: true,
    status: 'Published'
  }
];

export const DEFAULT_PRICING_PACKAGES = [
  {
    id: 'starter',
    order: 1,
    name: 'Starter',
    subtitle: 'Best for new businesses, local services, and portfolios.',
    price: '₹6,000',
    unit: '/ project',
    featured: false,
    badge: null,
    features: [
      'Custom responsive website (up to 5 pages)',
      'Clean, mobile-first UI design & layout',
      'Contact form and WhatsApp chat integration',
      'Fast loading speeds and mobile optimization',
      'Basic search engine setup and Google Analytics',
      '15 days of post-launch technical support'
    ],
    btnText: 'CHOOSE STARTER',
    btnClass: 'btn-pill-dark',
    status: 'Published'
  },
  {
    id: 'growth',
    order: 2,
    name: 'Growth / App',
    subtitle: 'For growing businesses needing dynamic web apps or online stores.',
    price: '₹18,000',
    unit: '/ project',
    featured: true,
    badge: 'MOST POPULAR',
    features: [
      'Dynamic web application, CMS, or online store',
      'Complete custom interface design and prototype',
      'Database setup and user account authentication',
      'Payment gateway integration and admin dashboard',
      'Technical search engine optimization (SEO)',
      '30 days of post-launch priority support'
    ],
    btnText: 'CHOOSE GROWTH',
    btnClass: 'btn-pill-mint',
    status: 'Published'
  },
  {
    id: 'enterprise',
    order: 3,
    name: 'Enterprise ERP',
    subtitle: 'For institutions, coaching networks, and multi-user platforms.',
    price: '₹45,000+',
    unit: '/ project',
    featured: false,
    badge: null,
    features: [
      'Custom school ERP or multi-user platform',
      'Web portal with companion mobile application',
      'Role-based permissions (admin, staff, user)',
      'Automated WhatsApp, email, or push notifications',
      'Dedicated cloud infrastructure and database setup',
      '3 months of dedicated technical support and care'
    ],
    btnText: 'DISCUSS ENTERPRISE',
    btnClass: 'btn-pill-dark',
    status: 'Published'
  }
];
