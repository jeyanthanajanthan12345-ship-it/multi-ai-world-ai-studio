export const PRODUCT_INFO = {
  name: 'MultiAI World',
  tagline: 'One World. Every AI Specialist.',
  version: 'V1.0',
  specialistCount: 17,
  languageCount: 3,
  roadmapDepartmentTarget: 24,
  planName: 'Free Plan',
  copyright: '© 2026 MultiAI World. All rights reserved.',
  globeHeroImage: '/src/assets/images/multiai_globe_hero_1797696009531.jpg',
  brandMarkImage: '/src/assets/images/multiai_brand_mark_1797696009958.jpg',
} as const;

export const FOUNDER_INFO = {
  publicName: 'Ajanthan',
  fullName: 'Jeyanthan Ajanthan',
  position: 'Founder & Owner of MultiAI World',
  professionalTitle: 'Aspiring Artificial Intelligence and Data Engineer',
  country: 'Sri Lanka',
  educationStatus: 'Currently pursuing',
  degree: 'Bachelor of Engineering (Honours) in Artificial Intelligence and Data Engineering',
  institution: 'IIT Colombo, Sri Lanka',
  awardingUniversity: 'Robert Gordon University (RGU), United Kingdom',
  biography: [
    'Jeyanthan Ajanthan, publicly known as Ajanthan, is the Founder and Owner of MultiAI World.',
    'He is currently pursuing a Bachelor of Engineering (Honours) in Artificial Intelligence and Data Engineering at IIT Colombo, Sri Lanka, with Robert Gordon University (RGU), UK, as the awarding university.',
    'As an aspiring Artificial Intelligence and Data Engineer, he is passionate about artificial intelligence, data engineering, software development, and building innovative technology products.',
    'MultiAI World represents his vision of making AI more accessible by connecting people with the right AI specialists through one unified platform.',
  ],
  vision: 'Build a global AI platform connecting people with the right AI specialists.',
  goals: [
    'Develop MultiAI World into a global AI platform.',
    'Advance artificial intelligence and data engineering.',
    'Build innovative AI-powered products.',
    'Make AI capabilities accessible to people worldwide.',
    'Grow as a technology entrepreneur and future business leader.',
  ],
} as const;

export const ALLOWED_UPLOAD_EXTENSIONS = [
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.html',
  '.xml',
  '.sql',
  '.py',
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.pdf',
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
