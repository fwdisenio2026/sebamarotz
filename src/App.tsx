import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import {
  ASSET_IMAGES,
  DEFAULT_SETTINGS,
  resolveCoverImage,
  SAMPLE_ARTICLES,
  SAMPLE_RESOURCES,
} from './data/seedData';
import {
  Article,
  ArticleCategory,
  InterestResource,
  ResourceCategory,
  SiteSettings,
} from './types';
import { ARTICLE_CATEGORIES, RESOURCE_CATEGORIES } from './utils/validation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, Navbar } from './components/Navbar';
import { ArticleModal } from './components/ArticleModal';
import { WhatsAppContactSection } from './components/WhatsAppContactSection';
import { AdminDashboard } from './components/AdminDashboard';
import sebaWebPortrait from '@/src/assets/images/general/seba_web.jpg';

const BOOTSTRAPPED_ADMIN_EMAIL = 'fwdisenio@gmail.com';

function BlogAppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);

  const [dbArticles, setDbArticles] = useState<Article[] | null>(null);
  const [dbResources, setDbResources] = useState<InterestResource[] | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  const [activeView, setActiveView] = useState<AppView>('blog');
  const [activeSection, setActiveSection] = useState<string>('inicio');

const EDITORIAL_PAGE_SIZE = 5;
const ARCHIVE_PAGE_SIZE = 8;

  // Reader Filters, Archive & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ArticleCategory>('Todas');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<'Todos' | number>('Todos');
  const [publicationsView, setPublicationsView] = useState<'editorial' | 'archive'>('editorial');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedResourceCat, setSelectedResourceCat] = useState<'Todos' | ResourceCategory>('Todos');

  // Reading modal & share feedback
  const [openArticle, setOpenArticle] = useState<Article | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Image fallback tracking
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // 1. Auth State Observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdminUser(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdminUser(true);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdminUser(adminSnap.exists());
        } catch {
          setIsAdminUser(false);
        }
      } else {
        setIsAdminUser(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // 2. Firestore Realtime Listeners (after authReady)
  useEffect(() => {
    if (!authReady) return;

    const articlesRef = collection(db, 'articles');
    const articlesQuery = isAdminUser
      ? query(articlesRef)
      : query(articlesRef, where('status', '==', 'published'));

    const unsubArticles = onSnapshot(
      articlesQuery,
      (snapshot) => {
        const list: Article[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            subtitle: data.subtitle ? String(data.subtitle) : '',
            slug: String(data.slug || d.id),
            category: data.category as ArticleCategory,
            tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
            excerpt: String(data.excerpt || ''),
            content: String(data.content || ''),
            coverImage: data.coverImage ? resolveCoverImage(String(data.coverImage)) : '',
            readingMinutes: Number(data.readingMinutes || 5),
            institution: data.institution ? String(data.institution) : '',
            year: Number(data.year || 2026),
            status: (data.status as Article['status']) || 'published',
            featured: Boolean(data.featured),
            externalUrl: data.externalUrl ? String(data.externalUrl) : '',
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || 'Lic. Sebastián Marotz'),
            publishedAt: String(data.publishedAt || '2026-01-01'),
            createdAt: data.createdAt || null,
            updatedAt: data.updatedAt || null,
          };
        });
        list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
        setDbArticles(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'articles');
      }
    );

    const unsubResources = onSnapshot(
      query(collection(db, 'resources'), where('order', '>=', 0)),
      (snapshot) => {
        const list: InterestResource[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            description: String(data.description || ''),
            url: String(data.url || ''),
            category: data.category as ResourceCategory,
            order: Number(data.order ?? 100),
            authorId: String(data.authorId || ''),
            createdAt: data.createdAt || null,
            updatedAt: data.updatedAt || null,
          };
        });
        list.sort((a, b) => a.order - b.order);
        setDbResources(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'resources');
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'public_profile'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setSettings({
            professorName: String(d.professorName || DEFAULT_SETTINGS.professorName),
            academicTitle: String(d.academicTitle || DEFAULT_SETTINGS.academicTitle),
            bio: String(d.bio || DEFAULT_SETTINGS.bio),
            whatsappDigits: String(d.whatsappDigits || DEFAULT_SETTINGS.whatsappDigits),
            consultationTopics: Array.isArray(d.consultationTopics)
              ? d.consultationTopics.map(String)
              : DEFAULT_SETTINGS.consultationTopics,
            updatedBy: d.updatedBy ? String(d.updatedBy) : undefined,
            updatedAt: d.updatedAt || null,
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/public_profile');
      }
    );

    return () => {
      unsubArticles();
      unsubResources();
      unsubSettings();
    };
  }, [authReady, isAdminUser]);

  const isUsingSampleFallback =
    dbArticles !== null && dbArticles.length === 0;

  const allArticles: Article[] = useMemo(() => {
    if (dbArticles === null) return SAMPLE_ARTICLES;
    if (dbArticles.length === 0) return SAMPLE_ARTICLES;
    return dbArticles;
  }, [dbArticles]);

  const publishedArticles = useMemo(() => {
    return allArticles.filter((a) => a.status === 'published');
  }, [allArticles]);

  const allResources: InterestResource[] = useMemo(() => {
    if (dbResources === null || dbResources.length === 0) {
      return SAMPLE_RESOURCES;
    }
    return dbResources;
  }, [dbResources]);

  // Open shared article from hash (#articulo-slug)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#articulo-')) {
      const slugTarget = hash.replace('#articulo-', '');
      const match = publishedArticles.find((a) => a.slug === slugTarget);
      if (match) {
        setOpenArticle(match);
      }
    }
  }, [publishedArticles]);

  // Unique tags extracted dynamically from published articles
  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const art of publishedArticles) {
      for (const tag of art.tags) {
        const clean = tag.trim().toLowerCase();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag);
  }, [publishedArticles]);

  // Unique years extracted dynamically for historical archive navigation
  const availableYears = useMemo(() => {
    const counts = new Map<number, number>();
    for (const art of publishedArticles) {
      counts.set(art.year, (counts.get(art.year) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, count]) => ({ year, count }));
  }, [publishedArticles]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<ArticleCategory, number>();
    for (const art of publishedArticles) {
      counts.set(art.category, (counts.get(art.category) || 0) + 1);
    }
    return counts;
  }, [publishedArticles]);

  const activeFilterCount =
    (selectedCategory !== 'Todas' ? 1 : 0) +
    (selectedYear !== 'Todos' ? 1 : 0) +
    (selectedTag !== null ? 1 : 0) +
    (searchQuery.trim() !== '' ? 1 : 0);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Todas');
    setSelectedYear('Todos');
    setSelectedTag(null);
  };

  const filteredPublished = useMemo(() => {
    return publishedArticles.filter((art) => {
      if (selectedCategory !== 'Todas' && art.category !== selectedCategory) {
        return false;
      }
      if (selectedYear !== 'Todos' && art.year !== selectedYear) {
        return false;
      }
      if (
        selectedTag &&
        !art.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      ) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        art.title.toLowerCase().includes(q) ||
        (art.subtitle && art.subtitle.toLowerCase().includes(q)) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [publishedArticles, selectedCategory, selectedYear, selectedTag, searchQuery]);

  // Reset pagination when any filter or view mode changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedTag, selectedYear, publicationsView]);

  const orderedArticles = useMemo(() => {
    if (publicationsView === 'archive') {
      return [...filteredPublished].sort((a, b) =>
        b.publishedAt.localeCompare(a.publishedAt)
      );
    }
    const featured = filteredPublished.find((a) => a.featured);
    if (!featured) return filteredPublished;
    return [featured, ...filteredPublished.filter((a) => a.id !== featured.id)];
  }, [filteredPublished, publicationsView]);

  const pageSize =
    publicationsView === 'editorial' ? EDITORIAL_PAGE_SIZE : ARCHIVE_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(orderedArticles.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedArticles = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return orderedArticles.slice(start, start + pageSize);
  }, [orderedArticles, safePage, pageSize]);

  // Tier 1: Lead Monograph (Page 1 of editorial mode)
  const leadArticle = useMemo(() => {
    if (publicationsView !== 'editorial' || safePage !== 1) return null;
    return paginatedArticles[0] || null;
  }, [publicationsView, safePage, paginatedArticles]);

  // Tier 2: Featured Editorial Pair (2 cards)
  const featuredPair = useMemo(() => {
    if (publicationsView !== 'editorial') return [];
    if (safePage === 1 && leadArticle) {
      return paginatedArticles.slice(1, 3);
    }
    return paginatedArticles.slice(0, 2);
  }, [publicationsView, safePage, leadArticle, paginatedArticles]);

  // Tier 3: Compact Index Rows (remaining items on page)
  const compactArticles = useMemo(() => {
    if (publicationsView !== 'editorial') return [];
    if (safePage === 1 && leadArticle) {
      return paginatedArticles.slice(3);
    }
    return paginatedArticles.slice(2);
  }, [publicationsView, safePage, leadArticle, paginatedArticles]);

  const archiveGroups = useMemo(() => {
    const groups = new Map<number, Article[]>();
    for (const art of paginatedArticles) {
      const list = groups.get(art.year) || [];
      list.push(art);
      groups.set(art.year, list);
    }
    return Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
  }, [paginatedArticles]);

  const handlePageChange = (nextPage: number) => {
    const bounded = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(bounded);
    const sectionEl = document.getElementById('publicaciones');
    if (sectionEl) {
      sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredResources = useMemo(() => {
    if (selectedResourceCat === 'Todos') return allResources;
    return allResources.filter((r) => r.category === selectedResourceCat);
  }, [allResources, selectedResourceCat]);

  const handleSelectSection = (sectionId: string) => {
    setActiveView('blog');
    setActiveSection(sectionId);
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const handleShareCard = async (art: Article) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#articulo-${art.slug}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: art.title,
          text: art.excerpt,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(art.slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleFilterByTagFromModal = (tag: string) => {
    setSelectedTag(tag.toLowerCase());
    handleSelectSection('publicaciones');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#1A1917] pb-14 md:pb-0">
        <Navbar
          activeView={activeView}
          activeSection={activeSection}
          isSignedIn={Boolean(user)}
          onSelectSection={handleSelectSection}
          onToggleAdmin={() =>
            setActiveView((prev) => (prev === 'blog' ? 'admin' : 'blog'))
          }
        />

        {activeView === 'admin' ? (
          <main className="flex-1">
            <AdminDashboard
              user={user}
              articles={allArticles}
              resources={allResources}
              settings={settings}
              isUsingSampleFallback={isUsingSampleFallback}
              availableTags={availableTags}
              onPreviewArticle={(art) => setOpenArticle(art)}
              onExitAdmin={() => setActiveView('blog')}
            />
          </main>
        ) : (
          <main className="flex-1">
            {/* HERO SECTION */}
            <section
              id="inicio"
              className="py-10 sm:py-16 lg:py-20 border-b border-stone-200"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                  {/* Left Editorial Intro */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-7 flex flex-col justify-between py-1"
                  >
                    <div>
                      <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-4">
                        Economía de la Salud · Docencia · Políticas Públicas
                      </p>

                      <h1 className="font-serif text-3xl sm:text-5xl font-medium leading-[1.1] tracking-tight text-[#1A1917] mb-5 max-w-2xl">
                        Investigación aplicada y docencia en sistemas de salud
                      </h1>

                      <p className="text-base sm:text-lg text-[#5E5A52] leading-relaxed max-w-2xl mb-8">
                        {settings.bio}
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSelectSection('publicaciones')}
                          className="min-h-[48px] px-6 py-3 text-sm font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172E6E] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                          <span>Explorar publicaciones</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectSection('contacto')}
                          className="min-h-[48px] px-5 py-3 text-sm font-medium bg-white border border-stone-200 text-[#1A1917] rounded-xl hover:border-stone-400 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Consultas por WhatsApp
                        </button>
                      </div>

                      <div className="pt-5 border-t border-stone-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-[#5E5A52]">
                        <span>
                          <strong className="text-[#1A1917] tabular-nums">
                            {publishedArticles.length}
                          </strong>{' '}
                          publicaciones
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          <strong className="text-[#1A1917] tabular-nums">
                            {availableTags.length}
                          </strong>{' '}
                          etiquetas temáticas
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>UNLP · ISALUD · UNAJ · AES</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Right Editorial Portrait */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-5 flex flex-col"
                  >
                    <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden bg-stone-200 border border-stone-200">
                      {!brokenImages.portrait ? (
                        <img
                          src={sebaWebPortrait}
                          alt="Lic. Sebastián Marotz"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, portrait: true }))
                          }
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-stone-200 to-stone-300">
                          <BookOpen className="w-10 h-10 text-[#1E3A8A] mb-3" />
                          <p className="font-serif text-xl text-[#1A1917]">
                            {settings.professorName}
                          </p>
                        </div>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs font-serif italic text-[#5E5A52]">
                      {settings.professorName} — {settings.academicTitle}
                    </p>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* PUBLICATIONS: ASYMMETRIC EDITORIAL INDEX + 3-TIER HIERARCHY */}
            <section
              id="publicaciones"
              className="py-14 sm:py-20 scroll-mt-16"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                {/* Compact Header Toolbar */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-200 mb-8">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-2">
                      Archivo Académico
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1917]">
                      Artículos y notas de cátedra
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    {/* Search Input */}
                    <div className="relative flex-1 min-w-[200px] sm:w-64">
                      <Search className="w-4 h-4 text-[#5E5A52] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar publicación..."
                        aria-label="Buscar publicaciones"
                        className="w-full min-h-[42px] pl-10 pr-9 text-sm bg-white border border-stone-200 rounded-xl text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A]"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5E5A52] hover:text-[#1A1917] cursor-pointer"
                          aria-label="Limpiar búsqueda"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Mobile/Tablet Filter Drawer Toggle */}
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen((v) => !v)}
                      aria-expanded={mobileFiltersOpen}
                      className={`lg:hidden min-h-[42px] px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        mobileFiltersOpen || activeFilterCount > 0
                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                          : 'bg-white text-[#1A1917] border-stone-200'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>
                        Índice{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                      </span>
                    </button>

                    {/* View Switcher: Editorial 3-Tier vs Chronological Historical Archive */}
                    <div
                      role="tablist"
                      aria-label="Modo de visualización de publicaciones"
                      className="inline-flex items-center p-1 bg-stone-200/75 rounded-xl shrink-0"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={publicationsView === 'editorial'}
                        onClick={() => setPublicationsView('editorial')}
                        className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          publicationsView === 'editorial'
                            ? 'bg-white text-[#1A1917] shadow-xs'
                            : 'text-[#5E5A52] hover:text-[#1A1917]'
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        <span>Portada</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={publicationsView === 'archive'}
                        onClick={() => setPublicationsView('archive')}
                        className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          publicationsView === 'archive'
                            ? 'bg-white text-[#1A1917] shadow-xs'
                            : 'text-[#5E5A52] hover:text-[#1A1917]'
                        }`}
                      >
                        <List className="w-3.5 h-3.5" />
                        <span>Archivo</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Active Filter Summary Strip (only when filters are active) */}
                {activeFilterCount > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-stone-200 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#5E5A52]">
                      <span className="font-mono uppercase tracking-wider text-[11px]">
                        Filtros activos:
                      </span>
                      {selectedCategory !== 'Todas' && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategory('Todas')}
                          className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          <span>{selectedCategory}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {selectedYear !== 'Todos' && (
                        <button
                          type="button"
                          onClick={() => setSelectedYear('Todos')}
                          className="inline-flex items-center gap-1 font-mono font-medium text-[#1E3A8A] hover:underline cursor-pointer tabular-nums"
                        >
                          <span>Año {selectedYear}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {selectedTag && (
                        <button
                          type="button"
                          onClick={() => setSelectedTag(null)}
                          className="inline-flex items-center gap-1 font-mono font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          <span>#{selectedTag}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {searchQuery.trim() && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          <span>“{searchQuery.trim()}”</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="text-xs font-medium text-[#5E5A52] hover:text-[#1A1917] underline cursor-pointer"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                )}

                {/* Asymmetric 12-Col Catalog Layout: Detached Filter Panel + 3-Tier Publications Stream */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                  {/* LEFT EDITORIAL FILTER PANEL (Detached surface with clear 3-level hierarchy) */}
                  <aside
                    aria-label="Filtros y exploración de publicaciones"
                    className={`${
                      mobileFiltersOpen ? 'block' : 'hidden'
                    } lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24`}
                  >
                    <div className="bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
                      {/* Panel Functional Header */}
                      <div className="pb-4 border-b border-stone-200">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono uppercase tracking-widest text-[#1E3A8A] font-semibold">
                            Filtros del archivo
                          </span>
                          <span className="text-[11px] font-mono text-[#5E5A52] tabular-nums bg-[#F8F6F1] px-2 py-0.5 rounded-md border border-stone-200/80">
                            {filteredPublished.length}{' '}
                            {filteredPublished.length === 1 ? 'resultado' : 'resultados'}
                          </span>
                        </div>
                        <p className="text-xs text-[#5E5A52] mt-2 leading-relaxed">
                          Acota los artículos y notas de cátedra combinando área, año de publicación o etiquetas temáticas.
                        </p>
                      </div>

                      {/* 01. Primary Filter: Categories */}
                      <div>
                        <div className="flex items-baseline justify-between mb-2.5">
                          <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#1A1917] font-semibold">
                            01 · Área temática
                          </h3>
                          {selectedCategory !== 'Todas' && (
                            <button
                              type="button"
                              onClick={() => setSelectedCategory('Todas')}
                              className="text-[11px] font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                            >
                              Ver todas
                            </button>
                          )}
                        </div>

                        <ul className="space-y-1">
                          <li>
                            <button
                              type="button"
                              onClick={() => setSelectedCategory('Todas')}
                              className={`w-full min-h-[38px] py-2 px-3 flex items-center justify-between gap-2 text-left text-sm rounded-lg transition-colors cursor-pointer ${
                                selectedCategory === 'Todas'
                                  ? 'bg-[#1E3A8A]/8 text-[#1E3A8A] font-semibold border-l-2 border-[#1E3A8A]'
                                  : 'text-[#5E5A52] hover:bg-[#F8F6F1] hover:text-[#1A1917]'
                              }`}
                            >
                              <span>Todas las áreas</span>
                              <span
                                className={`font-mono text-xs tabular-nums px-1.5 py-0.5 rounded ${
                                  selectedCategory === 'Todas'
                                    ? 'bg-white text-[#1E3A8A]'
                                    : 'text-[#5E5A52]'
                                }`}
                              >
                                {publishedArticles.length}
                              </span>
                            </button>
                          </li>
                          {ARTICLE_CATEGORIES.map((cat) => {
                            const active = selectedCategory === cat;
                            const count = categoryCounts.get(cat) || 0;
                            return (
                              <li key={cat}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedCategory(cat)}
                                  className={`w-full min-h-[38px] py-2 px-3 flex items-center justify-between gap-2 text-left text-sm rounded-lg transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#1E3A8A]/8 text-[#1E3A8A] font-semibold border-l-2 border-[#1E3A8A]'
                                      : 'text-[#5E5A52] hover:bg-[#F8F6F1] hover:text-[#1A1917]'
                                  }`}
                                >
                                  <span className="truncate">{cat}</span>
                                  <span
                                    className={`font-mono text-xs tabular-nums shrink-0 px-1.5 py-0.5 rounded ${
                                      active
                                        ? 'bg-white text-[#1E3A8A]'
                                        : 'text-[#5E5A52]'
                                    }`}
                                  >
                                    {count}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      {/* 02. Secondary Filter: Chronology by Year */}
                      {availableYears.length > 0 && (
                        <div className="pt-5 border-t border-stone-200">
                          <div className="flex items-baseline justify-between mb-2.5">
                            <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#1A1917] font-semibold inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#1E3A8A]" />
                              <span>02 · Año</span>
                            </h3>
                            {selectedYear !== 'Todos' && (
                              <button
                                type="button"
                                onClick={() => setSelectedYear('Todos')}
                                className="text-[11px] font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                              >
                                Todos
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedYear('Todos')}
                              className={`min-h-[36px] px-2.5 py-1.5 text-xs font-mono flex items-center justify-between rounded-lg border transition-colors cursor-pointer ${
                                selectedYear === 'Todos'
                                  ? 'bg-[#1A1917] text-white border-[#1A1917]'
                                  : 'bg-[#F8F6F1] text-[#5E5A52] border-stone-200 hover:border-stone-300 hover:text-[#1A1917]'
                              }`}
                            >
                              <span>Todos</span>
                              <span className="tabular-nums opacity-85">{publishedArticles.length}</span>
                            </button>
                            {availableYears.map(({ year, count }) => {
                              const active = selectedYear === year;
                              return (
                                <button
                                  key={year}
                                  type="button"
                                  onClick={() =>
                                    setSelectedYear((prev) =>
                                      prev === year ? 'Todos' : year
                                    )
                                  }
                                  className={`min-h-[36px] px-2.5 py-1.5 text-xs font-mono flex items-center justify-between rounded-lg border transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                                      : 'bg-[#F8F6F1] text-[#5E5A52] border-stone-200 hover:border-stone-300 hover:text-[#1A1917]'
                                  }`}
                                >
                                  <span className="tabular-nums">{year}</span>
                                  <span className="tabular-nums opacity-80">{count}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 03. Tertiary Filter: Thematic Tags */}
                      {availableTags.length > 0 && (
                        <div className="pt-5 border-t border-stone-200">
                          <div className="flex items-baseline justify-between mb-2.5">
                            <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#1A1917] font-semibold">
                              03 · Etiquetas temáticas
                            </h3>
                            {selectedTag && (
                              <button
                                type="button"
                                onClick={() => setSelectedTag(null)}
                                className="text-[11px] font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                              >
                                Limpiar
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {availableTags.map((tag) => {
                              const isActive =
                                selectedTag?.toLowerCase() === tag.toLowerCase();
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() =>
                                    setSelectedTag((prev) =>
                                      prev?.toLowerCase() === tag.toLowerCase()
                                        ? null
                                        : tag
                                    )
                                  }
                                  className={`text-[11px] font-mono px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                                    isActive
                                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] font-medium'
                                      : 'bg-[#F8F6F1] text-[#5E5A52] border-stone-200 hover:border-[#1E3A8A]/40 hover:text-[#1A1917]'
                                  }`}
                                >
                                  #{tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {activeFilterCount > 0 && (
                        <div className="pt-4 border-t border-stone-200">
                          <button
                            type="button"
                            onClick={clearAllFilters}
                            className="w-full min-h-[38px] px-3 py-2 text-xs font-medium text-[#1A1917] bg-[#F8F6F1] border border-stone-200 rounded-lg hover:border-stone-400 transition-colors cursor-pointer"
                          >
                            Restablecer todos los filtros
                          </button>
                        </div>
                      )}
                    </div>
                  </aside>

                  {/* RIGHT MAIN PUBLICATION STREAM (3-Tier Editorial Hierarchy) */}
                  <div className="lg:col-span-8 xl:col-span-9 min-w-0">
                    {filteredPublished.length === 0 ? (
                      <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
                        <p className="font-serif text-xl text-[#1A1917] mb-2">
                          No se encontraron artículos con esos filtros
                        </p>
                        <p className="text-sm text-[#5E5A52] mb-5">
                          Prueba limpiando la búsqueda o seleccionando otra categoría, año o etiqueta del índice.
                        </p>
                        <button
                          type="button"
                          onClick={clearAllFilters}
                          className="min-h-[44px] px-5 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg cursor-pointer"
                        >
                          Restablecer filtros
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-10">
                        {/* TIER 1: LATEST / FLAGSHIP MONOGRAPH (Distinct Elevated Hierarchy) */}
                        {leadArticle && (
                          <motion.article
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                            className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs"
                          >
                            {/* Editorial Masthead Bar separating latest publication */}
                            <div className="px-5 sm:px-7 py-3 bg-[#1E3A8A]/[0.04] border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                              <div className="inline-flex items-center gap-2">
                                <span
                                  className="w-2 h-2 rounded-full bg-[#1E3A8A]"
                                  aria-hidden="true"
                                />
                                <span className="text-[11px] font-mono uppercase tracking-widest text-[#1E3A8A] font-semibold">
                                  {leadArticle.featured
                                    ? 'Publicación destacada · Última edición'
                                    : 'Última publicación'}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-[#5E5A52] tabular-nums">
                                {leadArticle.institution && (
                                  <>
                                    <span>{leadArticle.institution}</span>
                                    <span aria-hidden="true">·</span>
                                  </>
                                )}
                                <span>{leadArticle.publishedAt}</span>
                                <span aria-hidden="true">·</span>
                                <span>{leadArticle.readingMinutes} min de lectura</span>
                              </div>
                            </div>

                            <div className="p-5 sm:p-7 flow-root">
                              {leadArticle.coverImage && !brokenImages[leadArticle.id] && (
                                <div
                                  onClick={() => setOpenArticle(leadArticle)}
                                  className="w-full md:w-[45%] md:float-right md:ml-7 mb-5 md:mb-3 aspect-[4/3] rounded-xl bg-stone-200 overflow-hidden border border-stone-200 cursor-pointer"
                                >
                                  <img
                                    src={leadArticle.coverImage}
                                    alt={leadArticle.title}
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      setBrokenImages((prev) => ({
                                        ...prev,
                                        [leadArticle.id]: true,
                                      }))
                                    }
                                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                                  />
                                </div>
                              )}

                              <div>
                                <p className="text-xs font-mono uppercase tracking-wider text-[#1E3A8A] font-medium mb-2.5">
                                  {leadArticle.category}
                                </p>

                                <h3
                                  onClick={() => setOpenArticle(leadArticle)}
                                  className="font-serif text-2xl sm:text-[28px] font-medium leading-[1.16] text-[#1A1917] mb-3 cursor-pointer hover:text-[#1E3A8A] transition-colors"
                                >
                                  {leadArticle.title}
                                </h3>

                                {leadArticle.subtitle && (
                                  <p className="text-sm sm:text-base text-[#1A1917]/80 leading-relaxed mb-3">
                                    {leadArticle.subtitle}
                                  </p>
                                )}

                                <p className="text-sm text-[#5E5A52] leading-relaxed">
                                  {leadArticle.excerpt}
                                </p>
                              </div>

                              <div className="clear-both pt-5 mt-5 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                {leadArticle.tags.length > 0 ? (
                                  <div className="text-xs font-mono text-[#5E5A52] flex flex-wrap gap-x-3 gap-y-1">
                                    {leadArticle.tags.map((t) => (
                                      <button
                                        key={t}
                                        type="button"
                                        onClick={() => setSelectedTag(t.toLowerCase())}
                                        className="hover:text-[#1E3A8A] cursor-pointer"
                                      >
                                        #{t}
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <span />
                                )}

                                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setOpenArticle(leadArticle)}
                                    className="min-h-[44px] px-5 py-2 text-xs font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172E6E] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                                  >
                                    <span>Leer publicación completa</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleShareCard(leadArticle)}
                                    className="min-h-[44px] px-4 py-2 text-xs font-medium bg-[#F8F6F1] border border-stone-200 text-[#1A1917] rounded-xl hover:border-stone-400 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                  >
                                    {copiedSlug === leadArticle.slug ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                                        <span>Copiado</span>
                                      </>
                                    ) : (
                                      <>
                                        <Share2 className="w-3.5 h-3.5" />
                                        <span>Compartir</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.article>
                        )}

                        {/* TIER 2: FEATURED PAIR (2-Column Editorial Grid) */}
                        {featuredPair.length > 0 && (
                          <div className="space-y-4">
                            {leadArticle && (
                              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                <p className="text-xs font-mono uppercase tracking-widest text-[#5E5A52]">
                                  Publicaciones anteriores
                                </p>
                              </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {featuredPair.map((art) => (
                              <motion.article
                                key={art.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.22 }}
                                className="bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                              >
                                {art.coverImage && !brokenImages[art.id] && (
                                  <div
                                    onClick={() => setOpenArticle(art)}
                                    className="aspect-[16/10] w-full bg-stone-200 overflow-hidden cursor-pointer"
                                  >
                                    <img
                                      src={art.coverImage}
                                      alt={art.title}
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        setBrokenImages((prev) => ({
                                          ...prev,
                                          [art.id]: true,
                                        }))
                                      }
                                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                                    />
                                  </div>
                                )}

                                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#5E5A52] mb-2">
                                      <span className="text-[#1E3A8A] font-medium">
                                        {art.category}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular-nums">{art.publishedAt}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular-nums">
                                        {art.readingMinutes} min
                                      </span>
                                    </div>

                                    <h3
                                      onClick={() => setOpenArticle(art)}
                                      className="font-serif text-xl font-medium leading-snug text-[#1A1917] mb-2 cursor-pointer hover:text-[#1E3A8A] transition-colors"
                                    >
                                      {art.title}
                                    </h3>

                                    <p className="text-sm text-[#5E5A52] leading-relaxed line-clamp-2">
                                      {art.excerpt}
                                    </p>
                                  </div>

                                  <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-2">
                                    <span className="text-xs text-[#5E5A52] truncate">
                                      {art.institution || art.authorName}
                                    </span>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleShareCard(art)}
                                        className="min-h-[38px] px-2.5 py-1.5 text-xs bg-stone-100 text-[#1A1917] rounded-lg hover:bg-stone-200 transition-colors cursor-pointer"
                                        aria-label={`Compartir ${art.title}`}
                                      >
                                        {copiedSlug === art.slug ? (
                                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                                        ) : (
                                          <Share2 className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setOpenArticle(art)}
                                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-[#1E3A8A]/8 rounded-lg hover:bg-[#1E3A8A] hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                      >
                                        <span>Leer</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </motion.article>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* TIER 3: COMPACT INDEX LIST (High-Scannability Editorial Digest) */}
                        {compactArticles.length > 0 && (
                          <div className="pt-2">
                            <p className="text-xs font-mono uppercase tracking-widest text-[#5E5A52] mb-3">
                              Más lecturas en esta selección
                            </p>
                            <div className="border-y border-stone-200 divide-y divide-stone-200">
                              {compactArticles.map((art) => (
                                <article
                                  key={art.id}
                                  className="group py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                  <div className="flex items-start gap-4 min-w-0 flex-1">
                                    <button
                                      type="button"
                                      onClick={() => setOpenArticle(art)}
                                      aria-label={`Abrir ${art.title}`}
                                      className="w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 cursor-pointer"
                                    >
                                      {art.coverImage && !brokenImages[`compact-${art.id}`] ? (
                                        <img
                                          src={art.coverImage}
                                          alt={art.title}
                                          referrerPolicy="no-referrer"
                                          onError={() =>
                                            setBrokenImages((prev) => ({
                                              ...prev,
                                              [`compact-${art.id}`]: true,
                                            }))
                                          }
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-[#EDE9E0]">
                                          <BookOpen className="w-4 h-4 text-[#1E3A8A]" />
                                        </div>
                                      )}
                                    </button>

                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#5E5A52] mb-1">
                                        <span className="text-[#1E3A8A] font-medium">
                                          {art.category}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span className="tabular-nums">{art.publishedAt}</span>
                                        <span aria-hidden="true">·</span>
                                        <span className="tabular-nums">
                                          {art.readingMinutes} min
                                        </span>
                                      </div>

                                      <h4
                                        onClick={() => setOpenArticle(art)}
                                        className="font-serif text-lg font-medium text-[#1A1917] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                                      >
                                        {art.title}
                                      </h4>

                                      <p className="text-xs sm:text-sm text-[#5E5A52] line-clamp-1 mt-0.5">
                                        {art.excerpt}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0 pl-20 sm:pl-0">
                                    <button
                                      type="button"
                                      onClick={() => handleShareCard(art)}
                                      className="min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-stone-200 text-[#1A1917] rounded-lg hover:border-stone-400 transition-colors cursor-pointer"
                                      aria-label={`Compartir ${art.title}`}
                                    >
                                      {copiedSlug === art.slug ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                                      ) : (
                                        <Share2 className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setOpenArticle(art)}
                                      className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-[#1A1917] bg-white border border-stone-200 rounded-lg hover:border-[#1E3A8A] hover:text-[#1E3A8A] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                    >
                                      <span>Leer</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </article>
                              ))}
                            </div>
                          </div>
                        )}
                    {publicationsView === 'archive' ? (
                      /* CHRONOLOGICAL HISTORICAL ARCHIVE VIEW */
                      <div className="space-y-10">
                        {archiveGroups.map(([year, items]) => (
                          <div key={year} className="space-y-3">
                            <div className="flex items-baseline justify-between gap-4 border-b border-stone-300 pb-2">
                              <h3 className="font-serif text-2xl font-medium text-[#1A1917] tabular-nums">
                                Archivo {year}
                              </h3>
                              <span className="text-xs font-mono text-[#5E5A52] tabular-nums">
                                {items.length}{' '}
                                {items.length === 1 ? 'publicación' : 'publicaciones'}
                              </span>
                            </div>

                            <div className="bg-white border border-stone-200 rounded-2xl divide-y divide-stone-200">
                              {items.map((art) => (
                                <article
                                  key={art.id}
                                  className="group p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                                >
                                  <div className="min-w-0 flex-1 flex items-start gap-4">
                                    {/* Miniatura editorial con fallback */}
                                    <button
                                      type="button"
                                      onClick={() => setOpenArticle(art)}
                                      aria-label={`Abrir ${art.title}`}
                                      className="w-20 h-20 sm:w-28 sm:h-24 shrink-0 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                                    >
                                      {art.coverImage && !brokenImages[`thumb-${art.id}`] ? (
                                        <img
                                          src={art.coverImage}
                                          alt={art.title}
                                          referrerPolicy="no-referrer"
                                          onError={() =>
                                            setBrokenImages((prev) => ({
                                              ...prev,
                                              [`thumb-${art.id}`]: true,
                                            }))
                                          }
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-2 bg-gradient-to-br from-[#EDE9E0] to-stone-200 text-center">
                                          <BookOpen className="w-4 h-4 text-[#1E3A8A] mb-1" />
                                          <span className="text-[10px] font-mono tabular-nums text-[#5E5A52]">
                                            {art.year}
                                          </span>
                                        </div>
                                      )}
                                    </button>

                                    <div className="min-w-0 flex-1 space-y-1.5">
                                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#5E5A52]">
                                        <span className="tabular-nums text-[#1A1917] font-medium">
                                          {art.publishedAt}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span className="text-[#1E3A8A] font-medium">
                                          {art.category}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span className="tabular-nums">
                                          {art.readingMinutes} min
                                        </span>
                                        {art.institution && (
                                          <>
                                            <span aria-hidden="true">·</span>
                                            <span>{art.institution}</span>
                                          </>
                                        )}
                                      </div>

                                      <h4
                                        onClick={() => setOpenArticle(art)}
                                        className="font-serif text-base sm:text-xl font-medium text-[#1A1917] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                                      >
                                        {art.title}
                                      </h4>

                                      <p className="text-xs sm:text-sm text-[#5E5A52] line-clamp-2">
                                        {art.excerpt}
                                      </p>

                                      {art.tags.length > 0 && (
                                        <div className="pt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono text-[#5E5A52]">
                                          {art.tags.map((t) => (
                                            <button
                                              key={t}
                                              type="button"
                                              onClick={() => setSelectedTag(t.toLowerCase())}
                                              className="hover:text-[#1E3A8A] cursor-pointer"
                                            >
                                              #{t}
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0 pl-24 sm:pl-32 md:pl-0">
                                    <button
                                      type="button"
                                      onClick={() => handleShareCard(art)}
                                      className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-stone-100 text-[#1A1917] rounded-lg hover:bg-stone-200 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                      aria-label={`Compartir ${art.title}`}
                                    >
                                      {copiedSlug === art.slug ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                                      ) : (
                                        <Share2 className="w-3.5 h-3.5" />
                                      )}
                                      <span className="sm:hidden">Compartir</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => setOpenArticle(art)}
                                      className="min-h-[40px] px-4 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-[#1E3A8A]/8 rounded-lg hover:bg-[#1E3A8A] hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                    >
                                      <span>Leer</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </article>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {/* PAGINATION BAR */}
                    {orderedArticles.length > 0 && (
                      <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <p className="text-xs font-mono text-[#5E5A52] tabular-nums">
                          Mostrando {(safePage - 1) * pageSize + 1}–
                          {Math.min(safePage * pageSize, orderedArticles.length)} de{' '}
                          {orderedArticles.length}{' '}
                          {orderedArticles.length === 1 ? 'artículo' : 'artículos'}
                        </p>

                        {totalPages > 1 && (
                          <nav
                            aria-label="Paginación de publicaciones"
                            className="flex items-center gap-1.5"
                          >
                            <button
                              type="button"
                              disabled={safePage === 1}
                              onClick={() => handlePageChange(safePage - 1)}
                              className="min-h-[42px] px-3 py-2 text-xs font-medium bg-white border border-stone-200 text-[#1A1917] rounded-lg hover:border-[#1E3A8A] disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                              <span>Anterior</span>
                            </button>

                            <div className="flex items-center gap-1">
                              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                                (pageNum) => {
                                  const isCurrent = pageNum === safePage;
                                  return (
                                    <button
                                      key={pageNum}
                                      type="button"
                                      aria-current={isCurrent ? 'page' : undefined}
                                      onClick={() => handlePageChange(pageNum)}
                                      className={`min-h-[42px] min-w-[42px] px-3 py-2 text-xs font-mono tabular-nums font-medium rounded-lg border transition-colors cursor-pointer ${
                                        isCurrent
                                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                                          : 'bg-white border-stone-200 text-[#5E5A52] hover:text-[#1A1917] hover:border-stone-300'
                                      }`}
                                    >
                                      {pageNum}
                                    </button>
                                  );
                                }
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={safePage === totalPages}
                              onClick={() => handlePageChange(safePage + 1)}
                              className="min-h-[42px] px-3 py-2 text-xs font-medium bg-white border border-stone-200 text-[#1A1917] rounded-lg hover:border-[#1E3A8A] disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Siguiente</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </nav>
                        )}
                      </div>
                    )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* ACADEMIC PROFILE & RESEARCH LINES */}
            <section
              id="trayectoria"
              className="py-16 sm:py-24 bg-[#EDE9E0]/55 border-y border-stone-200 scroll-mt-16"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                  <div className="lg:col-span-5 flex flex-col">
                    <div className="flex-1 min-h-[260px] rounded-2xl overflow-hidden border border-stone-200 bg-stone-200">
                      {!brokenImages.study ? (
                        <img
                          src={ASSET_IMAGES.heroStudy}
                          alt="Mesa de estudio e investigación académica"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, study: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-8 bg-stone-200">
                          <BookOpen className="w-8 h-8 text-[#1E3A8A]" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-3">
                        Trayectoria y Docencia
                      </p>
                      <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1917] mb-5">
                        Líneas de trabajo y espacios de cátedra
                      </h2>

                      <div className="divide-y divide-stone-300/80 border-y border-stone-300/80">
                        <div className="py-4">
                          <h3 className="text-base font-semibold text-[#1A1917]">
                            01. Economía de la Salud y Financiamiento Público
                          </h3>
                          <p className="text-sm text-[#5E5A52] mt-1 leading-relaxed">
                            Análisis del gasto sanitario, presupuestos por programas, sostenibilidad de sistemas públicos y coordinación financiera subnacional.
                          </p>
                        </div>

                        <div className="py-4">
                          <h3 className="text-base font-semibold text-[#1A1917]">
                            02. Docencia Universitaria de Grado y Posgrado
                          </h3>
                          <p className="text-sm text-[#5E5A52] mt-1 leading-relaxed">
                            Actividad docente en Maestrías y Especializaciones en Salud Pública, Economía y Gestión en Salud (UNLP, Universidad ISALUD, UNAJ).
                          </p>
                        </div>

                        <div className="py-4">
                          <h3 className="text-base font-semibold text-[#1A1917]">
                            03. Redes Académicas y Gestión Institucional
                          </h3>
                          <p className="text-sm text-[#5E5A52] mt-1 leading-relaxed">
                            Integrante de la Comisión Directiva de la Asociación de Economía de la Salud (AES Argentina) y participante en jornadas técnicas de ASAP.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SITES OF INTEREST DIRECTORY */}
            <section
              id="sitios"
              className="py-16 sm:py-24 scroll-mt-16"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-2">
                      Biblioteca Externa
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1917]">
                      Sitios de interés y repositorios
                    </h2>
                  </div>
                  <p className="text-sm text-[#5E5A52] max-w-md">
                    Selección curada de organismos, revistas académicas y portales de datos estadísticos para consulta permanente.
                  </p>
                </div>

                {/* Resource Category Filter */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
                  {(['Todos', ...RESOURCE_CATEGORIES] as const).map((cat) => {
                    const active = selectedResourceCat === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedResourceCat(cat)}
                        className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#1A1917] text-white border-[#1A1917]'
                            : 'bg-white text-[#5E5A52] border-stone-200 hover:text-[#1A1917]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredResources.map((res) => {
                    let domain = res.url;
                    try {
                      domain = new URL(res.url).hostname.replace(/^www\./, '');
                    } catch {
                      // keep raw
                    }
                    return (
                      <a
                        key={res.id}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-[#1E3A8A] transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#5E5A52] mb-3">
                            <span>{res.category}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#5E5A52] group-hover:text-[#1E3A8A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                          </div>
                          <h3 className="font-serif text-xl font-medium text-[#1A1917] group-hover:text-[#1E3A8A] transition-colors mb-2">
                            {res.title}
                          </h3>
                          <p className="text-sm text-[#5E5A52] leading-relaxed">
                            {res.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-stone-100 text-xs font-mono text-[#1E3A8A] truncate">
                          {domain}
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* WHATSAPP CONTACT WITH TOPIC SELECTOR */}
            <WhatsAppContactSection settings={settings} />
          </main>
        )}

        {/* Quiet Institutional Footer */}
        <footer className="border-t border-stone-200 bg-[#F8F6F1] py-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#5E5A52]">
            <div>
              <span className="font-serif font-medium text-sm text-[#1A1917]">
                {settings.professorName}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Investigación y Docencia en Economía de la Salud</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleSelectSection('publicaciones')}
                className="hover:text-[#1A1917] cursor-pointer"
              >
                Publicaciones
              </button>
              <button
                type="button"
                onClick={() => handleSelectSection('sitios')}
                className="hover:text-[#1A1917] cursor-pointer"
              >
                Sitios de interés
              </button>
              <button
                type="button"
                onClick={() => handleSelectSection('contacto')}
                className="hover:text-[#1A1917] cursor-pointer"
              >
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setActiveView('admin')}
                className="hover:text-[#1A1917] cursor-pointer"
              >
                Gestión docente
              </button>
            </div>
          </div>
        </footer>

        <ArticleModal
          article={openArticle}
          whatsappDigits={settings.whatsappDigits}
          onClose={() => {
            setOpenArticle(null);
            if (window.location.hash.startsWith('#articulo-')) {
              history.replaceState(null, '', window.location.pathname);
            }
          }}
          onSelectTag={handleFilterByTagFromModal}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BlogAppContent />
    </ErrorBoundary>
  );
}
