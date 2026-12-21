import { ArticleCategory, MaterialType, ResourceCategory, StudentCourse } from '../types';

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'Investigación',
  'Docencia',
  'Economía de la Salud',
  'Políticas Públicas',
  'Notas de Cátedra',
];

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Organismos Públicos',
  'Revistas y Repositorios',
  'Cátedras y Universidades',
  'Datos y Estadísticas',
];

export const STUDENT_COURSES: StudentCourse[] = [
  'ISALUD',
  'UNAJ',
  'Colegio de Médicos IV',
  'Seminarios y Posgrado',
];

export const MATERIAL_TYPES: MaterialType[] = [
  'Apunte / PDF',
  'Presentación',
  'Trabajo Práctico',
  'Bibliografía',
  'Clase Grabada',
  'Planilla / Datos',
];

export const SLUG_PATTERN = /^[a-z0-9-]+$/;
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const HTTP_URL_PATTERN = /^https?:\/\/.+/;
export const WHATSAPP_DIGITS_PATTERN = /^[0-9]{8,15}$/;

export const LIMITS = {
  TITLE_MIN: 3,
  TITLE_MAX: 180,
  SUBTITLE_MAX: 320,
  SLUG_MIN: 3,
  SLUG_MAX: 140,
  EXCERPT_MIN: 10,
  EXCERPT_MAX: 500,
  CONTENT_MIN: 20,
  CONTENT_MAX: 50000,
  COVER_MAX: 500,
  INSTITUTION_MAX: 120,
  EXTERNAL_URL_MAX: 500,
  AUTHOR_NAME_MAX: 100,
  TAGS_MAX: 8,
  TAG_LEN_MAX: 40,
  RESOURCE_TITLE_MIN: 2,
  RESOURCE_TITLE_MAX: 140,
  RESOURCE_DESC_MIN: 5,
  RESOURCE_DESC_MAX: 400,
  RESOURCE_URL_MIN: 8,
  RESOURCE_URL_MAX: 500,
  MAT_TITLE_MIN: 3,
  MAT_TITLE_MAX: 180,
  MAT_SUBJECT_MAX: 120,
  MAT_UNIT_MAX: 60,
  MAT_DESC_MIN: 10,
  MAT_DESC_MAX: 600,
  MAT_NOTES_MAX: 20000,
  MAT_URL_MAX: 500,
  MAT_TERM_MAX: 40,
  BIO_MIN: 10,
  BIO_MAX: 1500,
  TOPICS_MAX: 10,
  TOPIC_LEN_MAX: 120,
} as const;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, LIMITS.SLUG_MAX);
}

export function sanitizeId(input: string): string {
  const cleaned = input
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
  return cleaned || `doc-${Date.now()}`;
}

export function validateArticleInput(input: {
  title: string;
  subtitle: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  readingMinutes: number;
  year: number;
  publishedAt: string;
  externalUrl: string;
}): string | null {
  const title = input.title.trim();
  const slug = input.slug.trim();
  const excerpt = input.excerpt.trim();
  const content = input.content.trim();
  const externalUrl = input.externalUrl.trim();

  if (title.length < LIMITS.TITLE_MIN || title.length > LIMITS.TITLE_MAX) {
    return `El título debe tener entre ${LIMITS.TITLE_MIN} y ${LIMITS.TITLE_MAX} caracteres.`;
  }
  if (input.subtitle.trim().length > LIMITS.SUBTITLE_MAX) {
    return `El subtítulo no puede superar los ${LIMITS.SUBTITLE_MAX} caracteres.`;
  }
  if (slug.length < LIMITS.SLUG_MIN || slug.length > LIMITS.SLUG_MAX || !SLUG_PATTERN.test(slug)) {
    return 'El identificador (slug) solo puede contener minúsculas, números y guiones.';
  }
  if (excerpt.length < LIMITS.EXCERPT_MIN || excerpt.length > LIMITS.EXCERPT_MAX) {
    return `El resumen debe tener entre ${LIMITS.EXCERPT_MIN} y ${LIMITS.EXCERPT_MAX} caracteres.`;
  }
  if (content.length < LIMITS.CONTENT_MIN || content.length > LIMITS.CONTENT_MAX) {
    return `El contenido debe tener entre ${LIMITS.CONTENT_MIN} y ${LIMITS.CONTENT_MAX} caracteres.`;
  }
  if (input.tags.length > LIMITS.TAGS_MAX) {
    return `Puedes asignar hasta ${LIMITS.TAGS_MAX} etiquetas por artículo.`;
  }
  if (input.readingMinutes < 1 || input.readingMinutes > 120) {
    return 'El tiempo de lectura debe estar entre 1 y 120 minutos.';
  }
  if (input.year < 1990 || input.year > 2100) {
    return 'El año debe estar entre 1990 y 2100.';
  }
  if (!DATE_PATTERN.test(input.publishedAt)) {
    return 'La fecha de publicación debe tener formato AAAA-MM-DD.';
  }
  if (externalUrl && (!HTTP_URL_PATTERN.test(externalUrl) || externalUrl.length > LIMITS.EXTERNAL_URL_MAX)) {
    return 'El enlace externo debe comenzar con http:// o https://.';
  }
  return null;
}

export function validateResourceInput(input: {
  title: string;
  description: string;
  url: string;
}): string | null {
  const title = input.title.trim();
  const desc = input.description.trim();
  const url = input.url.trim();

  if (title.length < LIMITS.RESOURCE_TITLE_MIN || title.length > LIMITS.RESOURCE_TITLE_MAX) {
    return `El nombre del sitio debe tener entre ${LIMITS.RESOURCE_TITLE_MIN} y ${LIMITS.RESOURCE_TITLE_MAX} caracteres.`;
  }
  if (desc.length < LIMITS.RESOURCE_DESC_MIN || desc.length > LIMITS.RESOURCE_DESC_MAX) {
    return `La descripción debe tener entre ${LIMITS.RESOURCE_DESC_MIN} y ${LIMITS.RESOURCE_DESC_MAX} caracteres.`;
  }
  if (url.length < LIMITS.RESOURCE_URL_MIN || url.length > LIMITS.RESOURCE_URL_MAX || !HTTP_URL_PATTERN.test(url)) {
    return 'La URL debe ser válida y comenzar con http:// o https://.';
  }
  return null;
}

export function validateStudentMaterialInput(input: {
  title: string;
  subject: string;
  unitLabel: string;
  description: string;
  notes: string;
  resourceUrl: string;
  academicTerm: string;
  publishedAt: string;
}): string | null {
  const title = input.title.trim();
  const desc = input.description.trim();
  const notes = input.notes.trim();
  const url = input.resourceUrl.trim();

  if (title.length < LIMITS.MAT_TITLE_MIN || title.length > LIMITS.MAT_TITLE_MAX) {
    return `El título debe tener entre ${LIMITS.MAT_TITLE_MIN} y ${LIMITS.MAT_TITLE_MAX} caracteres.`;
  }
  if (input.subject.trim().length > LIMITS.MAT_SUBJECT_MAX) {
    return `La materia o comisión no puede superar los ${LIMITS.MAT_SUBJECT_MAX} caracteres.`;
  }
  if (input.unitLabel.trim().length > LIMITS.MAT_UNIT_MAX) {
    return `La unidad o clase no puede superar los ${LIMITS.MAT_UNIT_MAX} caracteres.`;
  }
  if (desc.length < LIMITS.MAT_DESC_MIN || desc.length > LIMITS.MAT_DESC_MAX) {
    return `La descripción debe tener entre ${LIMITS.MAT_DESC_MIN} y ${LIMITS.MAT_DESC_MAX} caracteres.`;
  }
  if (notes.length > LIMITS.MAT_NOTES_MAX) {
    return `Las notas o consignas no pueden superar los ${LIMITS.MAT_NOTES_MAX} caracteres.`;
  }
  if (input.academicTerm.trim().length > LIMITS.MAT_TERM_MAX) {
    return `El cuatrimestre o período no puede superar los ${LIMITS.MAT_TERM_MAX} caracteres.`;
  }
  if (url && (!HTTP_URL_PATTERN.test(url) || url.length > LIMITS.MAT_URL_MAX)) {
    return 'El enlace del material debe ser una URL válida (http:// o https://).';
  }
  if (!url && !notes) {
    return 'Agrega un enlace al material (PDF, Drive, presentación o video) o escribe consignas/notas para los alumnos.';
  }
  if (!DATE_PATTERN.test(input.publishedAt)) {
    return 'La fecha de publicación debe tener formato AAAA-MM-DD.';
  }
  return null;
}
