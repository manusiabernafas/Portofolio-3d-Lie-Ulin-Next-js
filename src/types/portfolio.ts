export type Language = 'en' | 'id';
export type ThemeMode = 'dark' | 'light';
export type Platform = 'Website' | 'Mobile' | 'Desktop';
export type RoutePath = '/' | '/about' | '/projects' | '/clients' | '/blog' | '/contact' | '/cms';

export interface ProfileData {
  name: string;
  roles: string;
  email: string;
  location: string;
  availability: string;
  linkedin: string;
  github: string;
  researchgate: string;
  cvCreative: string;
  cvAts: string;
  heroPurpleUrl: string;
  charLimeUrl: string;
  charNovaUrl: string;
  charPixelUrl: string;
  bioEn: string;
  bioId: string;
  [key: string]: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  platform: Platform;
  tech: string;
  sector: string;
  country: string;
  demo_url: string;
  image: string;
  created_at?: string;
  updated_at?: string;
}

export interface Client {
  id: string;
  name: string;
  country: string;
  category: string;
  description: string;
  logo: string;
  created_at?: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  start_month: string;
  start_year: string;
  end_month: string;
  end_year: string;
  is_present: boolean;
  description: string;
  tags: string;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: string;
  category: string;
  description: string;
  items: string;
  sort_order: number;
  updated_at?: string;
}

export interface Blog {
  id: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  url: string;
  created_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface PortfolioStats {
  projects: number;
  clients: number;
  experiences: number;
  blogs: number;
  skills: number;
  activeRoles: number;
  unreadMessages?: number;
}

export interface PortfolioPayload {
  profile: ProfileData;
  projects: Project[];
  clients: Client[];
  experiences: Experience[];
  skills: Skill[];
  blogs: Blog[];
  stats: PortfolioStats;
}
