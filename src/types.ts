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

export type StudentCourse =
  | 'ISALUD'
  | 'UNAJ'
  | 'Colegio de Médicos IV'
  | 'Seminarios y Posgrado';

export type MaterialType =
  | 'Apunte / PDF'
  | 'Presentación'
  | 'Trabajo Práctico'
  | 'Bibliografía'
  | 'Clase Grabada'
  | 'Planilla / Datos';

export type MaterialStatus = 'draft' | 'published';

export interface StudentMaterial {
  id: string;
  title: string;
  course: StudentCourse;
  subject?: string;
  unitLabel?: string;
  materialType: MaterialType;
  description: string;
  notes?: string;
  resourceUrl?: string;
  academicTerm?: string;
  order: number;
  status: MaterialStatus;
  authorId: string;
  publishedAt: string;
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
