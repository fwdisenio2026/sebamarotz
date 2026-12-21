import { useEffect, useMemo, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Archive,
  Check,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  LogOut,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  ASSET_IMAGES,
  DEFAULT_SETTINGS,
  resolveCoverImage,
  SAMPLE_ARTICLES,
  SAMPLE_RESOURCES,
  SAMPLE_STUDENT_MATERIALS,
} from '../data/seedData';
import {
  Article,
  ArticleCategory,
  ArticleStatus,
  InterestResource,
  MaterialStatus,
  MaterialType,
  ResourceCategory,
  SiteSettings,
  StudentCourse,
  StudentMaterial,
} from '../types';
import {
  ARTICLE_CATEGORIES,
  LIMITS,
  MATERIAL_TYPES,
  RESOURCE_CATEGORIES,
  sanitizeId,
  slugify,
  STUDENT_COURSES,
  validateArticleInput,
  validateResourceInput,
  validateStudentMaterialInput,
  WHATSAPP_DIGITS_PATTERN,
} from '../utils/validation';

export type AdminTab = 'articles' | 'editor' | 'students' | 'resources' | 'settings';

interface AdminDashboardProps {
  user: User | null;
  articles: Article[];
  resources: InterestResource[];
  materials: StudentMaterial[];
  settings: SiteSettings;
  isUsingSampleFallback: boolean;
  isUsingMaterialSampleFallback: boolean;
  availableTags: string[];
  initialTab?: AdminTab;
  onPreviewArticle: (article: Article) => void;
  onExitAdmin: () => void;
}

const STATUS_LABELS: Record<ArticleStatus, string> = {
  published: 'Publicado',
  draft: 'Borrador',
  archived: 'Archivado',
};

export function AdminDashboard({
  user,
  articles,
  resources,
  materials,
  settings,
  isUsingSampleFallback,
  isUsingMaterialSampleFallback,
  availableTags,
  initialTab = 'articles',
  onPreviewArticle,
  onExitAdmin,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [authError, setAuthError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Articles filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<ArticleCategory>('Investigación');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [readingMinutes, setReadingMinutes] = useState(5);
  const [institution, setInstitution] = useState('UNLP · ISALUD');
  const [year, setYear] = useState(new Date().getFullYear());
  const [status, setStatus] = useState<ArticleStatus>('published');
  const [featured, setFeatured] = useState(false);
  const [externalUrl, setExternalUrl] = useState('');
  const [publishedAt, setPublishedAt] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [showMarkdownPreview, setShowMarkdownPreview] = useState(false);

  // Resource form state
  const [resEditId, setResEditId] = useState<string | null>(null);
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resCat, setResCat] = useState<ResourceCategory>('Organismos Públicos');
  const [resOrder, setResOrder] = useState(resources.length + 1);
  const [confirmDeleteResId, setConfirmDeleteResId] = useState<string | null>(null);

  // Student materials form state
  const [matEditId, setMatEditId] = useState<string | null>(null);
  const [matTitle, setMatTitle] = useState('');
  const [matCourse, setMatCourse] = useState<StudentCourse>('ISALUD');
  const [matSubject, setMatSubject] = useState('');
  const [matUnitLabel, setMatUnitLabel] = useState('');
  const [matType, setMatType] = useState<MaterialType>('Apunte / PDF');
  const [matDesc, setMatDesc] = useState('');
  const [matNotes, setMatNotes] = useState('');
  const [matUrl, setMatUrl] = useState('');
  const [matTerm, setMatTerm] = useState('2026 · 1.º Cuatrimestre');
  const [matOrder, setMatOrder] = useState(materials.length + 1);
  const [matStatus, setMatStatus] = useState<MaterialStatus>('published');
  const [matPublishedAt, setMatPublishedAt] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [matCourseFilter, setMatCourseFilter] = useState<'Todas' | StudentCourse>('Todas');
  const [confirmDeleteMatId, setConfirmDeleteMatId] = useState<string | null>(null);

  // Settings form state
  const [profName, setProfName] = useState(settings.professorName);
  const [acadTitle, setAcadTitle] = useState(settings.academicTitle);
  const [bio, setBio] = useState(settings.bio);
  const [whatsappDigits, setWhatsappDigits] = useState(settings.whatsappDigits);
  const [topics, setTopics] = useState<string[]>(settings.consultationTopics);
  const [topicInput, setTopicInput] = useState('');

  useEffect(() => {
    setProfName(settings.professorName);
    setAcadTitle(settings.academicTitle);
    setBio(settings.bio);
    setWhatsappDigits(settings.whatsappDigits);
    setTopics(settings.consultationTopics);
  }, [settings]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    if (type === 'ok') {
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión con Google.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const resetEditor = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setSlug('');
    setSlugTouched(false);
    setCategory('Investigación');
    setTags([]);
    setTagInput('');
    setExcerpt('');
    setContent('');
    setCoverImage('');
    setReadingMinutes(5);
    setInstitution('UNLP · ISALUD');
    setYear(new Date().getFullYear());
    setStatus('published');
    setFeatured(false);
    setExternalUrl('');
    setPublishedAt(new Date().toISOString().slice(0, 10));
    setShowMarkdownPreview(false);
  };

  const openEditorForArticle = (art: Article) => {
    setEditingId(art.id);
    setTitle(art.title);
    setSubtitle(art.subtitle || '');
    setSlug(art.slug);
    setSlugTouched(true);
    setCategory(art.category);
    setTags(art.tags || []);
    setTagInput('');
    setExcerpt(art.excerpt);
    setContent(art.content);
    setCoverImage(resolveCoverImage(art.coverImage || ''));
    setReadingMinutes(art.readingMinutes);
    setInstitution(art.institution || '');
    setYear(art.year);
    setStatus(art.status);
    setFeatured(art.featured);
    setExternalUrl(art.externalUrl || '');
    setPublishedAt(art.publishedAt);
    setShowMarkdownPreview(false);
    setActiveTab('editor');
  };

  const handleAddTag = (raw: string) => {
    const clean = raw.trim().toLowerCase().slice(0, LIMITS.TAG_LEN_MAX);
    if (!clean) return;
    if (tags.includes(clean)) {
      setTagInput('');
      return;
    }
    if (tags.length >= LIMITS.TAGS_MAX) {
      notify('err', `Máximo ${LIMITS.TAGS_MAX} etiquetas por artículo.`);
      return;
    }
    setTags((prev) => [...prev, clean]);
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const computedSlug = slug.trim() || slugify(title);
    const err = validateArticleInput({
      title,
      subtitle,
      slug: computedSlug,
      excerpt,
      content,
      tags,
      readingMinutes: Number(readingMinutes),
      year: Number(year),
      publishedAt,
      externalUrl,
    });
    if (err) {
      notify('err', err);
      return;
    }

    setBusy(true);
    const docId = editingId || sanitizeId(computedSlug);
    const path = `articles/${docId}`;

    try {
      const basePayload = {
        title: title.trim(),
        subtitle: subtitle.trim(),
        slug: computedSlug,
        category,
        tags,
        excerpt: excerpt.trim(),
        content: content.trim(),
        coverImage: coverImage.trim(),
        readingMinutes: Math.max(1, Math.min(120, Math.round(Number(readingMinutes)))),
        institution: institution.trim(),
        year: Math.max(1990, Math.min(2100, Math.round(Number(year)))),
        status,
        featured,
        externalUrl: externalUrl.trim(),
        authorName: settings.professorName || 'Lic. Sebastián Marotz',
        publishedAt,
        updatedAt: serverTimestamp(),
      };

      if (editingId && !isUsingSampleFallback) {
        await updateDoc(doc(db, 'articles', editingId), basePayload);
        notify('ok', 'Publicación actualizada en la base de datos.');
      } else {
        await setDoc(doc(db, 'articles', docId), {
          ...basePayload,
          authorId: user.uid,
          createdAt: serverTimestamp(),
        });
        notify('ok', 'Artículo guardado y publicado en la base de datos.');
      }
      resetEditor();
      setActiveTab('articles');
    } catch (error) {
      handleFirestoreError(
        error,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    } finally {
      setBusy(false);
    }
  };

  const handleQuickStatus = async (art: Article, nextStatus: ArticleStatus) => {
    if (!user || isUsingSampleFallback) return;
    const path = `articles/${art.id}`;
    try {
      await updateDoc(doc(db, 'articles', art.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      notify('ok', `Estado actualizado a ${STATUS_LABELS[nextStatus]}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleToggleFeatured = async (art: Article) => {
    if (!user || isUsingSampleFallback) return;
    const path = `articles/${art.id}`;
    try {
      await updateDoc(doc(db, 'articles', art.id), {
        featured: !art.featured,
        updatedAt: serverTimestamp(),
      });
      notify(
        'ok',
        !art.featured
          ? 'Artículo marcado como destacado.'
          : 'Artículo quitado de destacados.'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!user || isUsingSampleFallback) return;
    const path = `articles/${id}`;
    try {
      await deleteDoc(doc(db, 'articles', id));
      setConfirmDeleteId(null);
      notify('ok', 'Publicación eliminada permanentemente.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSeedDatabase = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      for (const { id, ...artData } of SAMPLE_ARTICLES) {
        const ref = doc(db, 'articles', id);
        batch.set(ref, {
          ...artData,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const { id, ...resData } of SAMPLE_RESOURCES) {
        const ref = doc(db, 'resources', id);
        batch.set(ref, {
          ...resData,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const { id, ...matData } of SAMPLE_STUDENT_MATERIALS) {
        const ref = doc(db, 'student_materials', id);
        batch.set(ref, {
          ...matData,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'public_profile'), {
        ...DEFAULT_SETTINGS,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      notify('ok', 'Archivo inicial importado a Firestore correctamente.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'articles/seed-batch');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedMaterials = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      for (const { id, ...matData } of SAMPLE_STUDENT_MATERIALS) {
        const ref = doc(db, 'student_materials', id);
        batch.set(ref, {
          ...matData,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      notify('ok', 'Materiales iniciales de Alumnos importados a Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'student_materials/seed-batch');
    } finally {
      setBusy(false);
    }
  };

  const resetMaterialForm = () => {
    setMatEditId(null);
    setMatTitle('');
    setMatCourse('ISALUD');
    setMatSubject('');
    setMatUnitLabel('');
    setMatType('Apunte / PDF');
    setMatDesc('');
    setMatNotes('');
    setMatUrl('');
    setMatTerm('2026 · 1.º Cuatrimestre');
    setMatOrder(materials.length + 1);
    setMatStatus('published');
    setMatPublishedAt(new Date().toISOString().slice(0, 10));
  };

  const handleSaveMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const err = validateStudentMaterialInput({
      title: matTitle,
      subject: matSubject,
      unitLabel: matUnitLabel,
      description: matDesc,
      notes: matNotes,
      resourceUrl: matUrl,
      academicTerm: matTerm,
      publishedAt: matPublishedAt,
    });
    if (err) {
      notify('err', err);
      return;
    }

    setBusy(true);
    const id = matEditId || sanitizeId(`${slugify(matCourse)}-${slugify(matTitle)}`);
    const path = `student_materials/${id}`;
    try {
      const payload = {
        title: matTitle.trim(),
        course: matCourse,
        subject: matSubject.trim(),
        unitLabel: matUnitLabel.trim(),
        materialType: matType,
        description: matDesc.trim(),
        notes: matNotes.trim(),
        resourceUrl: matUrl.trim(),
        academicTerm: matTerm.trim(),
        order: Math.max(0, Math.min(1000, Math.round(Number(matOrder)))),
        status: matStatus,
        publishedAt: matPublishedAt,
        updatedAt: serverTimestamp(),
      };
      if (matEditId && !isUsingMaterialSampleFallback) {
        await updateDoc(doc(db, 'student_materials', matEditId), payload);
        notify('ok', 'Material de cursada actualizado.');
      } else {
        await setDoc(doc(db, 'student_materials', id), {
          ...payload,
          authorId: user.uid,
          createdAt: serverTimestamp(),
        });
        notify('ok', 'Material publicado para los alumnos.');
      }
      resetMaterialForm();
    } catch (error) {
      handleFirestoreError(
        error,
        matEditId ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMaterialStatus = async (mat: StudentMaterial) => {
    if (!user || isUsingMaterialSampleFallback) return;
    const nextStatus: MaterialStatus = mat.status === 'published' ? 'draft' : 'published';
    try {
      await updateDoc(doc(db, 'student_materials', mat.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      notify(
        'ok',
        nextStatus === 'published'
          ? 'Material visible para los alumnos.'
          : 'Material ocultado (borrador).'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `student_materials/${mat.id}`);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!user || isUsingMaterialSampleFallback) return;
    try {
      await deleteDoc(doc(db, 'student_materials', id));
      setConfirmDeleteMatId(null);
      notify('ok', 'Material eliminado permanentemente.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `student_materials/${id}`);
    }
  };

  const handleSaveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const err = validateResourceInput({
      title: resTitle,
      description: resDesc,
      url: resUrl,
    });
    if (err) {
      notify('err', err);
      return;
    }

    setBusy(true);
    const id = resEditId || sanitizeId(slugify(resTitle));
    const path = `resources/${id}`;
    try {
      const payload = {
        title: resTitle.trim(),
        description: resDesc.trim(),
        url: resUrl.trim(),
        category: resCat,
        order: Math.max(0, Math.min(1000, Math.round(Number(resOrder)))),
        updatedAt: serverTimestamp(),
      };
      if (resEditId && !isUsingSampleFallback) {
        await updateDoc(doc(db, 'resources', resEditId), payload);
        notify('ok', 'Sitio de interés actualizado.');
      } else {
        await setDoc(doc(db, 'resources', id), {
          ...payload,
          authorId: user.uid,
          createdAt: serverTimestamp(),
        });
        notify('ok', 'Sitio de interés agregado al directorio.');
      }
      setResEditId(null);
      setResTitle('');
      setResDesc('');
      setResUrl('');
      setResOrder(resources.length + 2);
    } catch (error) {
      handleFirestoreError(
        error,
        resEditId ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!user || isUsingSampleFallback) return;
    try {
      await deleteDoc(doc(db, 'resources', id));
      setConfirmDeleteResId(null);
      notify('ok', 'Sitio eliminado del directorio.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `resources/${id}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleanWa = whatsappDigits.replace(/\D/g, '');
    if (!WHATSAPP_DIGITS_PATTERN.test(cleanWa)) {
      notify('err', 'Ingresa entre 8 y 15 dígitos sin + ni espacios (ej. 5492215551234).');
      return;
    }
    if (topics.length === 0) {
      notify('err', 'Debe haber al menos un tema de consulta.');
      return;
    }
    if (bio.trim().length < LIMITS.BIO_MIN || bio.trim().length > LIMITS.BIO_MAX) {
      notify('err', `La biografía debe tener entre ${LIMITS.BIO_MIN} y ${LIMITS.BIO_MAX} caracteres.`);
      return;
    }

    setBusy(true);
    const path = 'settings/public_profile';
    try {
      await setDoc(doc(db, 'settings', 'public_profile'), {
        professorName: profName.trim(),
        academicTitle: acadTitle.trim(),
        bio: bio.trim(),
        whatsappDigits: cleanWa,
        consultationTopics: topics,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      notify('ok', 'Perfil académico y contacto WhatsApp guardados.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setBusy(false);
    }
  };

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, statusFilter, searchQuery]);

  // Sign-In Gate if unauthenticated
  if (!user) {
    return (
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-10">
          <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-2">
            Gestión Académica
          </p>
          <h1 className="font-serif text-3xl font-medium text-[#1A1917] mb-3">
            Acceso del docente
          </h1>
          <p className="text-sm text-[#5E5A52] leading-relaxed mb-6">
            Inicia sesión con tu cuenta de Google autorizada para cargar nuevos artículos, generar etiquetas temáticas, administrar sitios de interés y actualizar el canal de WhatsApp.
          </p>

          {authError && (
            <p className="mb-4 p-3 text-xs bg-red-50 border border-red-200 text-red-800 rounded-lg">
              {authError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="min-h-[44px] px-5 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172E6E] transition-colors cursor-pointer"
            >
              Ingresar con Google
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[44px] px-5 py-2.5 text-sm font-medium bg-stone-100 text-[#1A1917] rounded-lg hover:bg-stone-200 transition-colors cursor-pointer"
            >
              Volver al blog
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A]">
            Base de Datos Académica
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1917] mt-1">
            Gestión de Publicaciones y Cátedra
          </h1>
          <p className="text-xs text-[#5E5A52] mt-1">
            Sesión iniciada como <span className="font-medium text-[#1A1917]">{user.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              resetEditor();
              setActiveTab('editor');
            }}
            className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172E6E] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo artículo</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-medium bg-white border border-stone-200 text-[#5E5A52] rounded-lg hover:text-[#1A1917] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Seed Banner if Firestore is still empty */}
      {isUsingSampleFallback && (
        <div className="mt-6 p-5 bg-white border border-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#1E3A8A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#1A1917]">
                Base de datos lista para inicializar
              </p>
              <p className="text-xs text-[#5E5A52] mt-0.5 leading-relaxed">
                Actualmente estás viendo el archivo de muestra local. Impórtalo a Firestore con un clic para poder editar, archivar o eliminar registros en tiempo real.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSeedDatabase}
            className="min-h-[42px] px-4 py-2 text-xs font-semibold bg-[#1A1917] text-white rounded-lg hover:bg-stone-800 disabled:opacity-50 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
          >
            {busy ? 'Importando...' : 'Importar archivo inicial a Firestore'}
          </button>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mt-5 px-4 py-3 text-sm rounded-lg border flex items-center justify-between gap-3 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Segmented Navigation Tabs */}
      <div className="mt-6 flex items-center gap-1 p-1 bg-stone-200/70 rounded-xl overflow-x-auto">
        {(
          [
            { id: 'articles', label: `Publicaciones (${articles.length})` },
            { id: 'editor', label: editingId ? 'Editar artículo' : 'Cargar artículo' },
            { id: 'students', label: `Alumnos (${materials.length})` },
            { id: 'resources', label: `Sitios de interés (${resources.length})` },
            { id: 'settings', label: 'Perfil y WhatsApp' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#1A1917] shadow-xs'
                : 'text-[#5E5A52] hover:text-[#1A1917]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ARTICLES TABLE / DATABASE MANAGER */}
      {activeTab === 'articles' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#5E5A52] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por título, categoría o etiqueta..."
                className="w-full min-h-[44px] pl-10 pr-4 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#1A1917] text-white border-[#1A1917]'
                      : 'bg-white text-[#5E5A52] border-stone-200 hover:text-[#1A1917]'
                  }`}
                >
                  {st === 'all' ? 'Todos' : STATUS_LABELS[st]}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            {filteredArticles.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5E5A52]">
                No hay publicaciones que coincidan con el filtro actual.
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {filteredArticles.map((art) => (
                  <div
                    key={art.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#5E5A52] mb-1">
                        <span
                          className={
                            art.status === 'published'
                              ? 'text-emerald-800 font-medium'
                              : art.status === 'draft'
                                ? 'text-[#854D0E] font-medium'
                                : 'text-stone-500'
                          }
                        >
                          {STATUS_LABELS[art.status]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{art.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{art.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{art.readingMinutes} min</span>
                        {art.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1E3A8A] font-medium">Destacado</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-serif text-lg font-medium text-[#1A1917] truncate">
                        {art.title}
                      </h3>

                      {art.tags.length > 0 && (
                        <p className="text-xs text-[#5E5A52] mt-1 truncate">
                          {art.tags.map((t) => `#${t}`).join('  ')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPreviewArticle(art)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-stone-100 text-[#1A1917] rounded-lg hover:bg-stone-200 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Leer</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditorForArticle(art)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-[#1A1917] rounded-lg hover:border-[#1E3A8A] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>

                      {!isUsingSampleFallback && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(art)}
                            className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors inline-flex items-center gap-1 cursor-pointer ${
                              art.featured
                                ? 'bg-[#1E3A8A]/10 border-[#1E3A8A]/30 text-[#1E3A8A]'
                                : 'bg-white border-stone-200 text-[#5E5A52] hover:text-[#1A1917]'
                            }`}
                            title="Alternar destacado"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleQuickStatus(
                                art,
                                art.status === 'published' ? 'archived' : 'published'
                              )
                            }
                            className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-[#5E5A52] rounded-lg hover:text-[#1A1917] transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>
                              {art.status === 'published' ? 'Archivar' : 'Publicar'}
                            </span>
                          </button>

                          {confirmDeleteId === art.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteArticle(art.id)}
                                className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-red-700 text-white rounded-lg cursor-pointer"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[38px] px-2.5 py-1.5 text-xs bg-stone-100 rounded-lg cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(art.id)}
                              className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white border border-stone-200 rounded-lg hover:border-red-300 transition-colors cursor-pointer"
                              aria-label="Eliminar artículo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ARTICLE EDITOR + TAG GENERATOR */}
      {activeTab === 'editor' && (
        <form
          onSubmit={handleSaveArticle}
          className="mt-6 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1917]">
              {editingId ? 'Editar publicación académica' : 'Cargar nueva publicación'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetEditor}
                className="text-xs font-medium text-[#5E5A52] hover:text-[#1A1917] cursor-pointer"
              >
                Limpiar formulario
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Título del artículo *
              </label>
              <input
                type="text"
                required
                value={title}
                maxLength={LIMITS.TITLE_MAX}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!slugTouched) setSlug(slugify(val));
                }}
                placeholder="Ej. Financiamiento sanitario y equidad territorial"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Subtítulo o bajada editorial
              </label>
              <input
                type="text"
                value={subtitle}
                maxLength={LIMITS.SUBTITLE_MAX}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Breve síntesis complementaria al título"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Slug / URL legible *
              </label>
              <input
                type="text"
                required
                value={slug}
                maxLength={LIMITS.SLUG_MAX}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="financiamiento-sanitario"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Categoría *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              >
                {ARTICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Institución / Cátedra
              </label>
              <input
                type="text"
                value={institution}
                maxLength={LIMITS.INSTITUTION_MAX}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Ej. UNLP · ISALUD · AES Argentina"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Año
                </label>
                <input
                  type="number"
                  min={1990}
                  max={2100}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 text-sm tabular-nums bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Lectura (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={readingMinutes}
                  onChange={(e) => setReadingMinutes(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 text-sm tabular-nums bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Fecha
                </label>
                <input
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 py-2 text-xs tabular-nums bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>
          </div>

          {/* Interactive Tag Generator */}
          <div className="p-4 sm:p-5 bg-[#F8F6F1] border border-stone-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-mono uppercase tracking-wider text-[#1A1917]">
                Generador de etiquetas por artículo ({tags.length}/{LIMITS.TAGS_MAX})
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                maxLength={LIMITS.TAG_LEN_MAX}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag(tagInput);
                  }
                }}
                placeholder="Escribe una etiqueta y presiona Enter (ej. presupuesto público)"
                className="flex-1 min-h-[42px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
              <button
                type="button"
                onClick={() => handleAddTag(tagInput)}
                className="min-h-[42px] px-4 py-2 text-xs font-medium bg-[#1A1917] text-white rounded-lg hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                + Agregar
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 text-[#1A1917] rounded-lg"
                  >
                    <span>#{t}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="text-[#5E5A52] hover:text-red-700 cursor-pointer"
                      aria-label={`Quitar etiqueta ${t}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {availableTags.length > 0 && (
              <div className="pt-2 border-t border-stone-200/80">
                <p className="text-[11px] text-[#5E5A52] mb-2">
                  Sugerencias existentes (clic para añadir):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableTags
                    .filter((t) => !tags.includes(t))
                    .slice(0, 10)
                    .map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => handleAddTag(sug)}
                        className="px-2.5 py-1 text-xs bg-white/80 border border-stone-200 text-[#5E5A52] rounded-md hover:border-[#1E3A8A] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                      >
                        + {sug}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
              Resumen breve (para tarjetas y vista previa) *
            </label>
            <textarea
              required
              rows={2}
              value={excerpt}
              maxLength={LIMITS.EXCERPT_MAX}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Síntesis de 2 o 3 líneas sobre los objetivos y hallazgos principales."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-medium text-[#1A1917]">
                Cuerpo del artículo * (soporta subtítulos con ##, citas con &gt; y listas numeradas)
              </label>
              <button
                type="button"
                onClick={() => setShowMarkdownPreview((v) => !v)}
                className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
              >
                {showMarkdownPreview ? 'Volver al editor' : 'Vista previa'}
              </button>
            </div>

            {showMarkdownPreview ? (
              <div className="p-6 bg-[#F8F6F1] border border-stone-200 rounded-lg min-h-[260px] space-y-4 text-sm leading-relaxed text-[#292524]">
                {content
                  .split(/\n\n+/)
                  .filter(Boolean)
                  .map((blk, idx) => (
                    <p key={idx}>{blk}</p>
                  ))}
              </div>
            ) : (
              <textarea
                required
                rows={11}
                value={content}
                maxLength={LIMITS.CONTENT_MAX}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Redacta aquí el desarrollo completo del artículo académico o nota de cátedra..."
                className="w-full px-3.5 py-3 text-sm leading-relaxed bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Imagen de portada (opcional)
              </label>
              <select
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              >
                <option value="">Diseño tipográfico minimalista (sin foto)</option>
                <option value={ASSET_IMAGES.healthEconomics}>
                  Institución y Salud Pública
                </option>
                <option value={ASSET_IMAGES.publicBudget}>
                  Archivo y Presupuesto Público
                </option>
                <option value={ASSET_IMAGES.hospitalManagement}>
                  Gestión Hospitalaria y Redes
                </option>
                <option value={ASSET_IMAGES.pharmaceuticalPolicy}>
                  Economía y Políticas Farmacéuticas
                </option>
                <option value={ASSET_IMAGES.heroStudy}>
                  Mesa de Investigación Universitaria
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Enlace externo a PDF, repositorio o clase (opcional)
              </label>
              <input
                type="url"
                value={externalUrl}
                maxLength={LIMITS.EXTERNAL_URL_MAX}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-stone-200">
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-[#1A1917]">Estado:</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-[#F8F6F1] border border-stone-200 rounded-lg"
                >
                  <option value="published">Publicado</option>
                  <option value="draft">Borrador</option>
                  <option value="archived">Archivado</option>
                </select>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1917] cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#1E3A8A]"
                />
                <span>Destacar en portada</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('articles')}
                className="min-h-[44px] px-4 py-2 text-sm font-medium bg-stone-100 text-[#1A1917] rounded-lg hover:bg-stone-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-6 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172E6E] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {busy
                  ? 'Guardando...'
                  : editingId
                    ? 'Guardar cambios'
                    : 'Publicar en base de datos'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2B: ALUMNOS / MATERIAL DE CURSADA MANAGER */}
      {activeTab === 'students' && (
        <div className="mt-6 space-y-5">
          {isUsingMaterialSampleFallback && (
            <div className="p-5 bg-white border border-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-[#1E3A8A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#1A1917]">
                    Materiales de muestra activos en Alumnos
                  </p>
                  <p className="text-xs text-[#5E5A52] mt-0.5 leading-relaxed">
                    Guarda un primer material o importa los ejemplos iniciales a Firestore para editarlos, ocultarlos o eliminarlos en tiempo real.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedMaterials}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#13244A] text-white rounded-lg hover:bg-[#1E3A8A] disabled:opacity-50 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
              >
                {busy ? 'Importando...' : 'Importar ejemplos de Alumnos'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveMaterial}
              className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-medium text-[#1A1917]">
                  {matEditId ? 'Editar material de cursada' : 'Subir material para alumnos'}
                </h2>
                {matEditId && (
                  <button
                    type="button"
                    onClick={resetMaterialForm}
                    className="text-xs font-medium text-[#5E5A52] hover:text-[#1A1917] cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Título del material o clase *
                </label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  maxLength={LIMITS.MAT_TITLE_MAX}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Ej. Unidad 2: Financiamiento hospitalario"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    Cátedra / Institución *
                  </label>
                  <select
                    value={matCourse}
                    onChange={(e) => setMatCourse(e.target.value as StudentCourse)}
                    className="w-full min-h-[44px] px-3 py-2 text-xs bg-[#F8F6F1] border border-stone-200 rounded-lg"
                  >
                    {STUDENT_COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    Formato *
                  </label>
                  <select
                    value={matType}
                    onChange={(e) => setMatType(e.target.value as MaterialType)}
                    className="w-full min-h-[44px] px-3 py-2 text-xs bg-[#F8F6F1] border border-stone-200 rounded-lg"
                  >
                    {MATERIAL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Materia, maestría o comisión
                </label>
                <input
                  type="text"
                  value={matSubject}
                  maxLength={LIMITS.MAT_SUBJECT_MAX}
                  onChange={(e) => setMatSubject(e.target.value)}
                  placeholder="Ej. Maestría en Economía y Gestión de la Salud"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    Unidad / Clase / TP
                  </label>
                  <input
                    type="text"
                    value={matUnitLabel}
                    maxLength={LIMITS.MAT_UNIT_MAX}
                    onChange={(e) => setMatUnitLabel(e.target.value)}
                    placeholder="Ej. Unidad 2"
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    Cuatrimestre / Cohorte
                  </label>
                  <input
                    type="text"
                    value={matTerm}
                    maxLength={LIMITS.MAT_TERM_MAX}
                    onChange={(e) => setMatTerm(e.target.value)}
                    placeholder="Ej. 2026 · 1.º Cuat."
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Enlace al archivo o recurso (PDF, Google Drive, Slides, YouTube)
                </label>
                <input
                  type="url"
                  value={matUrl}
                  maxLength={LIMITS.MAT_URL_MAX}
                  onChange={(e) => setMatUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Descripción breve *
                </label>
                <textarea
                  required
                  rows={2}
                  value={matDesc}
                  maxLength={LIMITS.MAT_DESC_MAX}
                  onChange={(e) => setMatDesc(e.target.value)}
                  placeholder="Qué incluye este material y para qué clase se utiliza."
                  className="w-full px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Consignas o guía de lectura (opcional, soporta ## y listas numeradas)
                </label>
                <textarea
                  rows={4}
                  value={matNotes}
                  maxLength={LIMITS.MAT_NOTES_MAX}
                  onChange={(e) => setMatNotes(e.target.value)}
                  placeholder="Escribe aquí indicaciones, consignas del TP o preguntas guía..."
                  className="w-full px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    Orden
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={matOrder}
                    onChange={(e) => setMatOrder(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-1.5 text-sm tabular-nums bg-[#F8F6F1] border border-stone-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={matPublishedAt}
                    onChange={(e) => setMatPublishedAt(e.target.value)}
                    className="w-full min-h-[42px] px-2 py-1.5 text-xs tabular-nums bg-[#F8F6F1] border border-stone-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                    Estado
                  </label>
                  <select
                    value={matStatus}
                    onChange={(e) => setMatStatus(e.target.value as MaterialStatus)}
                    className="w-full min-h-[42px] px-2.5 py-1.5 text-xs bg-[#F8F6F1] border border-stone-200 rounded-lg"
                  >
                    <option value="published">Visible</option>
                    <option value="draft">Borrador</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[44px] px-5 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172E6E] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {busy
                    ? 'Guardando...'
                    : matEditId
                      ? 'Guardar cambios'
                      : 'Publicar material'}
                </button>
                {matEditId && (
                  <button
                    type="button"
                    onClick={resetMaterialForm}
                    className="min-h-[44px] px-4 py-2 text-sm bg-stone-100 rounded-lg cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['Todas', ...STUDENT_COURSES] as const).map((course) => (
                  <button
                    key={course}
                    type="button"
                    onClick={() => setMatCourseFilter(course)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap cursor-pointer ${
                      matCourseFilter === course
                        ? 'bg-[#13244A] text-white border-[#13244A]'
                        : 'bg-white text-[#5E5A52] border-stone-200 hover:text-[#1A1917]'
                    }`}
                  >
                    {course}
                  </button>
                ))}
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl divide-y divide-stone-200">
                {materials
                  .filter((m) => matCourseFilter === 'Todas' || m.course === matCourseFilter)
                  .map((mat) => (
                    <div
                      key={mat.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono text-[#5E5A52]">
                          <span
                            className={
                              mat.status === 'published'
                                ? 'text-emerald-800 font-medium'
                                : 'text-[#854D0E] font-medium'
                            }
                          >
                            {mat.status === 'published' ? 'Visible' : 'Borrador'}
                          </span>
                          {' · '}
                          {mat.course}
                          {mat.unitLabel ? ` · ${mat.unitLabel}` : ''}
                          {' · '}
                          {mat.materialType}
                          {' · Orden '}
                          <span className="tabular-nums">{mat.order}</span>
                        </p>
                        <p className="font-serif text-base font-medium text-[#1A1917] mt-0.5 truncate">
                          {mat.title}
                        </p>
                        {mat.resourceUrl && (
                          <a
                            href={mat.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#1E3A8A] hover:underline mt-0.5 max-w-full truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{mat.resourceUrl}</span>
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setMatEditId(mat.id);
                            setMatTitle(mat.title);
                            setMatCourse(mat.course);
                            setMatSubject(mat.subject || '');
                            setMatUnitLabel(mat.unitLabel || '');
                            setMatType(mat.materialType);
                            setMatDesc(mat.description);
                            setMatNotes(mat.notes || '');
                            setMatUrl(mat.resourceUrl || '');
                            setMatTerm(mat.academicTerm || '');
                            setMatOrder(mat.order);
                            setMatStatus(mat.status);
                            setMatPublishedAt(mat.publishedAt);
                          }}
                          className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 rounded-lg hover:border-[#1E3A8A] cursor-pointer"
                        >
                          Editar
                        </button>
                        {!isUsingMaterialSampleFallback && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleMaterialStatus(mat)}
                              className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 text-[#5E5A52] rounded-lg hover:text-[#1A1917] cursor-pointer"
                            >
                              {mat.status === 'published' ? 'Ocultar' : 'Publicar'}
                            </button>
                            {confirmDeleteMatId === mat.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteMaterial(mat.id)}
                                className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-red-700 text-white rounded-lg cursor-pointer"
                              >
                                Confirmar
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMatId(mat.id)}
                                className="min-h-[38px] px-2.5 py-1.5 text-xs text-red-700 bg-white border border-stone-200 rounded-lg hover:border-red-300 cursor-pointer"
                                aria-label="Eliminar material"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                {materials.filter((m) => matCourseFilter === 'Todas' || m.course === matCourseFilter).length === 0 && (
                  <div className="p-8 text-center text-sm text-[#5E5A52]">
                    No hay materiales cargados para esta cátedra.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SITES OF INTEREST MANAGER */}
      {activeTab === 'resources' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveResource}
            className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-medium text-[#1A1917]">
              {resEditId ? 'Editar sitio de interés' : 'Agregar sitio de interés'}
            </h2>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Nombre del sitio o institución *
              </label>
              <input
                type="text"
                required
                value={resTitle}
                maxLength={LIMITS.RESOURCE_TITLE_MAX}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Ej. Observatorio de Economía de la Salud"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                URL completa *
              </label>
              <input
                type="url"
                required
                value={resUrl}
                maxLength={LIMITS.RESOURCE_URL_MAX}
                onChange={(e) => setResUrl(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Categoría
                </label>
                <select
                  value={resCat}
                  onChange={(e) => setResCat(e.target.value as ResourceCategory)}
                  className="w-full min-h-[44px] px-3 py-2 text-xs bg-[#F8F6F1] border border-stone-200 rounded-lg"
                >
                  {RESOURCE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                  Orden
                </label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={resOrder}
                  onChange={(e) => setResOrder(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 text-sm tabular-nums bg-[#F8F6F1] border border-stone-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
                Descripción breve *
              </label>
              <textarea
                required
                rows={3}
                value={resDesc}
                maxLength={LIMITS.RESOURCE_DESC_MAX}
                onChange={(e) => setResDesc(e.target.value)}
                placeholder="Por qué este recurso es útil para estudiantes e investigadores."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172E6E] transition-colors cursor-pointer"
              >
                {resEditId ? 'Guardar cambios' : 'Agregar sitio'}
              </button>
              {resEditId && (
                <button
                  type="button"
                  onClick={() => {
                    setResEditId(null);
                    setResTitle('');
                    setResDesc('');
                    setResUrl('');
                  }}
                  className="min-h-[44px] px-4 py-2 text-sm bg-stone-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl divide-y divide-stone-200">
            {resources.map((res) => (
              <div
                key={res.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-[#5E5A52]">
                    {res.category} · Orden <span className="tabular-nums">{res.order}</span>
                  </p>
                  <p className="font-serif text-base font-medium text-[#1A1917] mt-0.5">
                    {res.title}
                  </p>
                  <p className="text-xs text-[#5E5A52] truncate mt-0.5">{res.url}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setResEditId(res.id);
                      setResTitle(res.title);
                      setResDesc(res.description);
                      setResUrl(res.url);
                      setResCat(res.category);
                      setResOrder(res.order);
                    }}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-stone-200 rounded-lg hover:border-[#1E3A8A] cursor-pointer"
                  >
                    Editar
                  </button>
                  {!isUsingSampleFallback &&
                    (confirmDeleteResId === res.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteResource(res.id)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-red-700 text-white rounded-lg cursor-pointer"
                      >
                        Confirmar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteResId(res.id)}
                        className="min-h-[38px] px-2.5 py-1.5 text-xs text-red-700 bg-white border border-stone-200 rounded-lg hover:border-red-300 cursor-pointer"
                        aria-label="Eliminar sitio"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PROFILE & WHATSAPP SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 max-w-3xl bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1917]">
            Perfil académico y configuración de WhatsApp
          </h2>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
              Nombre del docente
            </label>
            <input
              type="text"
              required
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
              Título y filiación académica
            </label>
            <input
              type="text"
              required
              value={acadTitle}
              onChange={(e) => setAcadTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
              Biografía y líneas de investigación
            </label>
            <textarea
              required
              rows={4}
              value={bio}
              maxLength={LIMITS.BIO_MAX}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1A1917] mb-1.5">
              Número de WhatsApp institucional (solo dígitos con código de país, ej. 5492215551234)
            </label>
            <input
              type="text"
              required
              value={whatsappDigits}
              onChange={(e) => setWhatsappDigits(e.target.value.replace(/\D/g, ''))}
              placeholder="5492215551234"
              maxLength={15}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums bg-[#F8F6F1] border border-stone-200 rounded-lg"
            />
          </div>

          <div className="p-4 bg-[#F8F6F1] border border-stone-200 rounded-xl space-y-3">
            <label className="block text-xs font-mono uppercase tracking-wider text-[#1A1917]">
              Temas del selector de WhatsApp ({topics.length}/{LIMITS.TOPICS_MAX})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={topicInput}
                maxLength={LIMITS.TOPIC_LEN_MAX}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const clean = topicInput.trim();
                    if (clean && !topics.includes(clean) && topics.length < LIMITS.TOPICS_MAX) {
                      setTopics((prev) => [...prev, clean]);
                      setTopicInput('');
                    }
                  }
                }}
                placeholder="Nuevo tema (ej. Consulta de finales)"
                className="flex-1 min-h-[42px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = topicInput.trim();
                  if (clean && !topics.includes(clean) && topics.length < LIMITS.TOPICS_MAX) {
                    setTopics((prev) => [...prev, clean]);
                    setTopicInput('');
                  }
                }}
                className="min-h-[42px] px-4 py-2 text-xs font-medium bg-[#1A1917] text-white rounded-lg cursor-pointer"
              >
                Agregar
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {topics.map((tp) => (
                <span
                  key={tp}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 rounded-lg"
                >
                  <Check className="w-3 h-3 text-[#15803D]" />
                  <span>{tp}</span>
                  {topics.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setTopics((prev) => prev.filter((x) => x !== tp))}
                      className="text-[#5E5A52] hover:text-red-700 cursor-pointer"
                      aria-label={`Quitar tema ${tp}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] px-6 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172E6E] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {busy ? 'Guardando...' : 'Guardar configuración'}
          </button>
        </form>
      )}
    </section>
  );
}
