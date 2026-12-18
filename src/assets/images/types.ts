import { Timestamp } from 'firebase/firestore';

export type ArticleCategory =
  | 'Investigación'
  | 'Docencia'
  | 'Economía de la Salud'
  | 'Políticas Públicas'
  | 'Notas de Cátedra';

export type ArticleStatus = 'draft' | 'published' | 'archived';

export interface Article {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  category: ArticleCategory;
  tags: string[];
  excerpt: string;
  content: string;
  coverImage?: string;
  readingMinutes: number;
  institution?: string;
  year: number;
  status: ArticleStatus;
  featured: boolean;
  externalUrl?: string;
  authorId: string;
  authorName: string;
  publishedAt: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type ResourceCategory =
  | 'Organismos Públicos'
  | 'Revistas y Repositorios'
  | 'Cátedras y Universidades'
  | 'Datos y Estadísticas';

export interface InterestResource {
  id: string;
  title: string;
  description: string;
  url: string;
  category: ResourceCategory;
  order: number;
  authorId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SiteSettings {
  professorName: string;
  academicTitle: string;
  bio: string;
  whatsappDigits: string;
  consultationTopics: string[];
  updatedBy?: string;
  updatedAt?: Timestamp | null;
}
