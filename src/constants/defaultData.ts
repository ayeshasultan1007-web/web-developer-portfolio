import type { Profile, ProjectInput, SkillInput, WebsiteSettings } from '../types/portfolio';

export const DEFAULT_PROFILE: Omit<Profile, 'updatedAt'> = {
  name: 'Ayesha Sultan',
  professionalTitle: 'Web Developer',
  heroIntroduction:
    "I'm a web developer passionate about building modern, responsive, and user-friendly websites. I enjoy turning ideas into functional digital experiences, solving problems, and continuously improving my development skills.",
  aboutDescription:
    'I am a web developer interested in creating modern, responsive, and user-friendly web experiences. I enjoy learning new technologies, solving problems, and building practical web applications. My goal is to develop functional, accessible, and visually appealing websites while continuously growing my technical skills.',
  profileImage: '',
  profileImagePath: '',
  contactEmail: 'ayeshasultan1007@gmail.com',
  githubUrl: 'https://github.com/',
  linkedinUrl: 'https://linkedin.com/',
  resumeUrl: '',
};

export const DEFAULT_SETTINGS: Omit<WebsiteSettings, 'updatedAt'> = {
  websiteName: 'Ayesha Sultan',
  heroTitle: 'Ayesha Sultan',
  heroDescription:
    "I'm a web developer passionate about building modern, responsive, and user-friendly websites. I enjoy turning ideas into functional digital experiences, solving problems, and continuously improving my development skills.",
  footerText: '© 2026 Ayesha Sultan. Built with React, TypeScript & Firebase.',
  isInitialized: true,
};

export const INITIAL_SKILLS: Array<{ id: string } & SkillInput> = [
  // Frontend Development
  { id: 'skill-html5', name: 'HTML5', category: 'Frontend Development', icon: 'code', displayOrder: 1 },
  { id: 'skill-css3', name: 'CSS3', category: 'Frontend Development', icon: 'file-code', displayOrder: 2 },
  { id: 'skill-javascript', name: 'JavaScript', category: 'Frontend Development', icon: 'braces', displayOrder: 3 },
  { id: 'skill-react', name: 'React', category: 'Frontend Development', icon: 'layers', displayOrder: 4 },

  // Backend Development
  { id: 'skill-python', name: 'Python', category: 'Backend Development', icon: 'terminal', displayOrder: 5 },
  { id: 'skill-flask', name: 'Flask', category: 'Backend Development', icon: 'cpu', displayOrder: 6 },
  { id: 'skill-apis', name: 'APIs', category: 'Backend Development', icon: 'network', displayOrder: 7 },
  {
    id: 'skill-backend-dev',
    name: 'Backend Development',
    category: 'Backend Development',
    icon: 'server',
    displayOrder: 8,
  },

  // Database
  { id: 'skill-sqlite', name: 'SQLite', category: 'Database', icon: 'database', displayOrder: 9 },
  { id: 'skill-firebase', name: 'Firebase', category: 'Database', icon: 'flame', displayOrder: 10 },
  { id: 'skill-firestore', name: 'Firestore', category: 'Database', icon: 'hard-drive', displayOrder: 11 },

  // Tools
  { id: 'skill-git', name: 'Git', category: 'Tools', icon: 'git-branch', displayOrder: 12 },
  { id: 'skill-github', name: 'GitHub', category: 'Tools', icon: 'package', displayOrder: 13 },
  { id: 'skill-vscode', name: 'VS Code', category: 'Tools', icon: 'laptop', displayOrder: 14 },
];

export const INITIAL_PROJECTS: Array<{ id: string } & ProjectInput> = [
  {
    id: 'personal-portfolio-website',
    title: 'Personal Portfolio Website',
    slug: 'personal-portfolio-website',
    shortDescription:
      'A personal portfolio website showcasing my profile, web development skills, projects, and contact information.',
    fullDescription:
      'A full-stack personal portfolio website built to showcase my web development profile, technical skills, featured projects, and direct contact capabilities. Powered by Firebase Authentication, Cloud Firestore, and Firebase Storage, the platform includes a dedicated admin dashboard for updating content, managing projects, and reviewing visitor inquiries without modifying source code.',
    category: 'Portfolio Website',
    thumbnailUrl: '',
    thumbnailPath: '',
    galleryImages: [],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Firestore'],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    status: 'Live',
    projectDate: '2026',
  },
  {
    id: 'freelancer-hub',
    title: 'Freelancer Hub',
    slug: 'freelancer-hub',
    shortDescription:
      'A freelancing web platform designed to connect clients and freelancers, providing a modern interface for freelance-related services and project opportunities.',
    fullDescription:
      'Freelancer Hub is a full-stack web application designed to bridge clients and independent web developers. It features structured service listings, project opportunity discovery, responsive dashboards, and streamlined communication workflows engineered with clean APIs and relational/cloud data persistence.',
    category: 'Web Application',
    thumbnailUrl: '',
    thumbnailPath: '',
    galleryImages: [],
    technologies: ['React', 'JavaScript', 'Python', 'Flask', 'SQLite'],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    status: 'Completed',
    projectDate: '2026',
  },
  {
    id: 'e-commerce-website',
    title: 'E-Commerce Website',
    slug: 'e-commerce-website',
    shortDescription:
      'A modern e-commerce website designed to provide a smooth online shopping experience with product browsing, product details, categories, and shopping cart functionality.',
    fullDescription:
      'A responsive e-commerce web application built to deliver a fast, intuitive online shopping workflow. Key capabilities include dynamic product catalog browsing, category filtering, detailed product views, interactive cart management, and clean backend API integration for order and inventory tracking.',
    category: 'E-Commerce Website',
    thumbnailUrl: '',
    thumbnailPath: '',
    galleryImages: [],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'APIs'],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    status: 'Completed',
    projectDate: '2026',
  },
];
