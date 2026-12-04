export type Language = 'uz' | 'en';

export type SkillLevelKey = 'good' | 'practiced' | 'learning';

export interface SkillItem {
  name: string;
  description: string;
}

export interface SkillTierGroup {
  level: SkillLevelKey;
  title: string;
  subtitle: string;
  skills: SkillItem[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  categoryKey: 'ai' | 'fullstack' | 'bot';
  tagline: string;
  description: string;
  myContribution: string;
  stackNote?: string;
  technologies: string[];
  repoUrl?: string;
  repoIsProfileFallback: boolean;
  readmeStatus: string;
  demoUrl?: string;
  isDemoAvailable: boolean;
  previewHighlights: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  year: string;
  location: string;
  focus: string;
  highlights: string[];
}

export interface CertificateItem {
  issuer: string;
  title: string;
  description: string;
  statusNote: string;
}
