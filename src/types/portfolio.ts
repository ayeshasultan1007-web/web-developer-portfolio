export type ProjectStatus = 'Completed' | 'In Progress' | 'Live' | 'Draft';

export interface GalleryImage {
  url: string;
  path: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  thumbnailUrl: string;
  thumbnailPath: string;
  galleryImages: GalleryImage[];
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  status: ProjectStatus;
  projectDate: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export type ProjectInput = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;

export interface Skill {
  id: string;
  name: string;
  category: string;
  icon: string;
  displayOrder: number;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export type SkillInput = Omit<Skill, 'id' | 'createdAt' | 'updatedAt'>;

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt?: Date | null;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface Profile {
  name: string;
  professionalTitle: string;
  heroIntroduction: string;
  aboutDescription: string;
  profileImage: string;
  profileImagePath: string;
  contactEmail: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  updatedAt?: Date | null;
}

export interface WebsiteSettings {
  websiteName: string;
  heroTitle: string;
  heroDescription: string;
  footerText: string;
  isInitialized: boolean;
  updatedAt?: Date | null;
}
