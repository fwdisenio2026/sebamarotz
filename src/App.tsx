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
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Globe,
  GraduationCap,
  HeartPulse,
  Landmark,
  Layers,
  Lock,
  Microscope,
  ScrollText,
  Search,
  Share2,
  SlidersHorizontal,
  Tag,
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
import {
  formatAcademicDate,
  formatCompactExcerpt,
  formatTagLabel,
  getCategoryTone,
} from './utils/editorial';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, Navbar } from './components/Navbar';
import {
  IconPublicaciones,
  IconSitios,
  IconTrayectoria,
} from './components/NavIcons';
import { ArticleModal } from './components/ArticleModal';
import { TrajectoryModal, TrajectorySectionTab } from './components/TrajectoryModal';
import { WhatsAppContactSection } from './components/WhatsAppContactSection';
import { AdminDashboard } from './components/AdminDashboard';
import heroWideLecture from '@/src/assets/images/hero_seba_lecture_1797605090937.jpg';
import trayectoriaBackdrop from '@/src/assets/images/trayectoria_university_backdrop_1797593198256.jpg';

const BOOTSTRAPPED_ADMIN_EMAIL = 'fwdisenio@gmail.com';
const TOP_TAGS_LIMIT = 6;

function CategoryIcon({
  category,
  className = 'w-3.5 h-3.5',
}: {
  category: ArticleCategory;
  className?: string;
}) {
  switch (category) {
    case 'Investigación':
      return <Microscope className={className} />;
    case 'Docencia':
      return <GraduationCap className={className} />;
    case 'Economía de la Salud':
      return <HeartPulse className={className} />;
    case 'Políticas Públicas':
      return <Landmark className={className} />;
    case 'Notas de Cátedra':
      return <ScrollText className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

function ResourceIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: ResourceCategory;
  className?: string;
}) {
  switch (category) {
    case 'Organismos Públicos':
      return <Landmark className={className} />;
    case 'Revistas y Repositorios':
      return <BookMarked className={className} />;
    case 'Cátedras y Universidades':
      return <GraduationCap className={className} />;
    case 'Datos y Estadísticas':
      return <BarChart3 className={className} />;
    default:
      return <Globe className={className} />;
  }
}

function TrayectoriaParallaxBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none [clip-path:inset(0)]"
    >
      <div className="fixed motion-reduce:absolute inset-0 pointer-events-none">
        <img
          src={trayectoriaBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-65 saturate-[0.88]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1732]/72 via-[#13244A]/48 to-[#0B1732]/74" />
      </div>
    </div>
  );
}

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

  // Reader Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ArticleCategory>('Todas');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<'Todos' | number>('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllTags, setShowAllTags] = useState(false);
  const [selectedResourceCat, setSelectedResourceCat] = useState<'Todos' | ResourceCategory>('Todos');

  // Reading modal, trajectory CV modal & share feedback
  const [openArticle, setOpenArticle] = useState<Article | null>(null);
  const [trajectoryOpen, setTrajectoryOpen] = useState(false);
  const [trajectoryTab, setTrajectoryTab] = useState<TrajectorySectionTab>('experiencia');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const handleOpenTrajectory = (tab: TrajectorySectionTab = 'experiencia') => {
    setTrajectoryTab(tab);
    setTrajectoryOpen(true);
  };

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

  // Unique tags extracted dynamically from published articles (sorted by frequency)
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

  const visibleTags = useMemo(() => {
    if (showAllTags || availableTags.length <= TOP_TAGS_LIMIT) {
      return availableTags;
    }
    const top = availableTags.slice(0, TOP_TAGS_LIMIT);
    if (
      selectedTag &&
      !top.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
    ) {
      const activeMatch = availableTags.find(
        (t) => t.toLowerCase() === selectedTag.toLowerCase()
      );
      if (activeMatch) return [...top, activeMatch];
    }
    return top;
  }, [availableTags, showAllTags, selectedTag]);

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

  // Reset pagination when any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedTag, selectedYear]);

  const orderedArticles = useMemo(() => {
    const featured = filteredPublished.find((a) => a.featured);
    if (!featured) return filteredPublished;
    return [featured, ...filteredPublished.filter((a) => a.id !== featured.id)];
  }, [filteredPublished]);

  const pageSize = EDITORIAL_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(orderedArticles.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedArticles = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return orderedArticles.slice(start, start + pageSize);
  }, [orderedArticles, safePage, pageSize]);

  // Tier 1: Lead Monograph (Page 1)
  const leadArticle = useMemo(() => {
    if (safePage !== 1) return null;
    return paginatedArticles[0] || null;
  }, [safePage, paginatedArticles]);

  // Tier 2: Featured Editorial Pair (2 cards)
  const featuredPair = useMemo(() => {
    if (safePage === 1 && leadArticle) {
      return paginatedArticles.slice(1, 3);
    }
    return paginatedArticles.slice(0, 2);
  }, [safePage, leadArticle, paginatedArticles]);

  // Tier 3: Compact Index Rows (remaining items on page)
  const compactArticles = useMemo(() => {
    if (safePage === 1 && leadArticle) {
      return paginatedArticles.slice(3);
    }
    return paginatedArticles.slice(2);
  }, [safePage, leadArticle, paginatedArticles]);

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

  // Scroll-spy for floating circular dock & mobile bottom bar
  useEffect(() => {
    if (activeView !== 'blog') return;
    const sectionIds = ['inicio', 'publicaciones', 'trayectoria', 'sitios', 'contacto'];
    const handleScrollSpy = () => {
      const scrollMarker = window.scrollY + 180;
      let current = 'inicio';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    handleScrollSpy();
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [activeView]);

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
      <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#1A1917] pb-[70px] md:pb-0">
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
            {/* HERO SECTION — Escena de cátedra a pantalla completa en móvil y escritorio */}
            <section
              id="inicio"
              className="relative bg-ochre-editorial min-h-[calc(100dvh-116px)] md:min-h-[calc(100dvh-77px)] lg:max-h-[880px] flex flex-col"
            >
              {/* Full-Bleed Dark-Navy Lecture Stage */}
              <div className="relative flex-1 min-h-[460px] md:min-h-[500px] bg-[#0B1732] overflow-hidden flex items-end md:items-center">
                {!brokenImages.portrait ? (
                  <img
                    src={heroWideLecture}
                    alt={`${settings.professorName} en cátedra universitaria`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, portrait: true }))
                    }
                    className="absolute inset-0 w-full h-full object-cover object-[76%_16%] md:object-[72%_30%]"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#0B1732] via-[#13244A] to-[#1D366B]" />
                )}

                {/* Mobile Bottom-Up Scrim (keeps portrait visible above, crisp dark navy under text) */}
                <div
                  aria-hidden="true"
                  className="md:hidden absolute inset-0 bg-gradient-to-t from-[#08132B] via-[#0B1732]/90 via-55% to-[#0B1732]/20"
                />

                {/* Desktop Directional Navy Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#08132B]/96 via-[#0D1C3D]/84 via-48% to-[#0D1C3D]/15"
                />
                <div
                  aria-hidden="true"
                  className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#08132B]/70 via-transparent to-[#08132B]/30"
                />

                {/* Left-Aligned Hero Typography & Actions */}
                <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-44 pb-7 sm:pt-48 sm:pb-9 md:pt-12 md:pb-24 lg:pt-14 lg:pb-28">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-xl lg:max-w-[560px]"
                  >
                    <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#E6C875] mb-3 sm:mb-4">
                      <GraduationCap className="w-4 h-4 text-[#E6C875] shrink-0" />
                      <span>
                        {settings.professorName} · Cátedra de Economía de la Salud
                      </span>
                    </p>

                    <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-medium leading-[1.08] tracking-tight text-white mb-4">
                      Investigación aplicada y docencia en sistemas de salud.
                    </h1>

                    <p className="text-sm sm:text-base lg:text-[17px] text-[#DCE5F7] leading-relaxed mb-6 sm:mb-7 max-w-lg">
                      {formatCompactExcerpt(settings.bio, 118)}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                      <button
                        type="button"
                        onClick={() => handleOpenTrajectory('experiencia')}
                        className="min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-semibold bg-[#C89D3C] text-[#0B1732] rounded-lg hover:bg-[#D8AF4E] hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                      >
                        <span>Explorar trayectoria</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectSection('publicaciones')}
                        className="group min-h-[44px] py-1.5 text-xs sm:text-sm font-semibold text-white hover:text-[#F4D584] transition-colors inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
                      >
                        <span className="w-8 h-8 rounded-full border border-white/45 bg-white/10 group-hover:border-[#F4D584] group-hover:bg-[#F4D584]/15 flex items-center justify-center transition-colors shrink-0">
                          <BookOpen className="w-3.5 h-3.5 text-[#F4D584]" />
                        </span>
                        <span>Artículos y notas</span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Overlapping Crisp White 4-Pillar Institutional Bar (Desktop / Tablet only) */}
              <div className="hidden md:block w-full relative z-20 max-w-6xl mx-auto px-6 -mt-14 lg:-mt-16 pb-5 lg:pb-7 shrink-0">
                <div className="bg-white rounded-2xl border border-[#8C6D46]/20 shadow-[0_16px_38px_rgba(11,23,48,0.12)] grid grid-cols-4 divide-x divide-stone-200/80 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => handleOpenTrajectory('experiencia')}
                    className="group p-4 lg:p-5 text-center flex flex-col items-center hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    <Microscope className="w-5 h-5 text-[#9A7B2C] group-hover:text-[#13244A] transition-colors mb-2" />
                    <h2 className="font-serif text-[15px] lg:text-base font-semibold text-[#13244A] mb-1 leading-tight">
                      Investigación Aplicada
                    </h2>
                    <p className="text-[11.5px] lg:text-xs text-[#5E5A52] leading-snug line-clamp-2">
                      Economía sanitaria y proyectos en Hospital El Cruce (S.A.M.I.C.).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTrajectory('docencia')}
                    className="group p-4 lg:p-5 text-center flex flex-col items-center hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    <GraduationCap className="w-5 h-5 text-[#9A7B2C] group-hover:text-[#13244A] transition-colors mb-2" />
                    <h2 className="font-serif text-[15px] lg:text-base font-semibold text-[#13244A] mb-1 leading-tight">
                      Docencia Universitaria
                    </h2>
                    <p className="text-[11.5px] lg:text-xs text-[#5E5A52] leading-snug line-clamp-2">
                      Cátedras de grado y posgrado en ISALUD, UNAJ y Colegio de Médicos.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTrajectory('experiencia')}
                    className="group p-4 lg:p-5 text-center flex flex-col items-center hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    <Landmark className="w-5 h-5 text-[#9A7B2C] group-hover:text-[#13244A] transition-colors mb-2" />
                    <h2 className="font-serif text-[15px] lg:text-base font-semibold text-[#13244A] mb-1 leading-tight">
                      Gestión y Financiamiento
                    </h2>
                    <p className="text-[11.5px] lg:text-xs text-[#5E5A52] leading-snug line-clamp-2">
                      Consultoría en sistemas públicos y costos (BID, Banco Mundial, CFI).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTrajectory('formacion')}
                    className="group p-4 lg:p-5 text-center flex flex-col items-center hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    <Globe className="w-5 h-5 text-[#9A7B2C] group-hover:text-[#13244A] transition-colors mb-2" />
                    <h2 className="font-serif text-[15px] lg:text-base font-semibold text-[#13244A] mb-1 leading-tight">
                      Formación Internacional
                    </h2>
                    <p className="text-[11.5px] lg:text-xs text-[#5E5A52] leading-snug line-clamp-2">
                      Maestrías en Universidad de Bolonia y UNLP en gestión en salud.
                    </p>
                  </button>
                </div>
              </div>
            </section>

            {/* PUBLICATIONS — Ocre y Lino Cálido con Textura de Líneas Finitas */}
            <section
              id="publicaciones"
              className="py-10 sm:py-16 bg-ochre-editorial scroll-mt-14 md:scroll-mt-4"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                {/* Compact Header Toolbar */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 pb-4 sm:pb-6 border-b border-[#8C6D46]/25 mb-5 sm:mb-8">
                  <div>
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7C5E18] mb-1.5 sm:mb-2">
                      <IconPublicaciones className="w-4 h-4 text-[#13244A] shrink-0" />
                      <span>Revista y Archivo de Cátedra</span>
                    </p>
                    <h2 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight text-[#13244A]">
                      Artículos y notas de cátedra
                    </h2>
                  </div>

                  <div className="w-full sm:w-72 lg:w-80">
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#5E5A52] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar publicación..."
                        aria-label="Buscar publicaciones"
                        className="w-full min-h-[42px] pl-10 pr-9 text-sm bg-white border border-stone-300/80 rounded-xl text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#13244A]"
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
                  </div>
                </div>

                {/* Mobile App Category Grid (Zero horizontal scroll — all categories visible at once) */}
                <div className="lg:hidden mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5E5A52]">
                      <Layers className="w-3.5 h-3.5 text-[#7C5E18]" />
                      <span>Áreas temáticas</span>
                    </span>
                    {selectedCategory !== 'Todas' && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('Todas')}
                        className="text-[11px] font-semibold text-[#13244A] underline underline-offset-2 cursor-pointer"
                      >
                        Ver todas
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('Todas')}
                      className={`min-h-[46px] px-2.5 py-2 rounded-xl border text-left transition-all active:scale-[0.98] flex items-center justify-between gap-2 cursor-pointer ${
                        selectedCategory === 'Todas'
                          ? 'bg-[#44403C] text-white border-[#292524] shadow-xs'
                          : 'bg-[#F5F2EB] text-[#44403C] border-stone-300/80 hover:bg-[#ECE8DE]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            selectedCategory === 'Todas'
                              ? 'bg-white/15 text-stone-100'
                              : 'bg-white text-[#57534E] border border-stone-200/80'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-semibold leading-tight">
                          Todas las áreas
                        </span>
                      </span>
                      <span
                        className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md shrink-0 ${
                          selectedCategory === 'Todas'
                            ? 'bg-white/15 text-white'
                            : 'bg-white text-[#57534E]'
                        }`}
                      >
                        {publishedArticles.length}
                      </span>
                    </button>

                    {ARTICLE_CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat;
                      const count = categoryCounts.get(cat) || 0;
                      const tone = getCategoryTone(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`min-h-[46px] px-2.5 py-2 rounded-xl border text-left transition-all active:scale-[0.98] flex items-center justify-between gap-1.5 cursor-pointer ${
                            active
                              ? `${tone.activeBg} shadow-xs`
                              : `${tone.cardBg} ${tone.rowBorder} ${tone.labelColor}`
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-white/15 text-white'
                                  : `${tone.badgeBg} ${tone.iconColor}`
                              }`}
                            >
                              <CategoryIcon category={cat} className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-[11.5px] font-semibold leading-tight line-clamp-2">
                              {cat}
                            </span>
                          </span>
                          <span
                            className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md shrink-0 ${
                              active ? 'bg-white/15 text-white' : tone.countBg
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Filter Summary Strip (only when filters are active) */}
                {activeFilterCount > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-stone-300/80 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#5E5A52]">
                      <span className="font-semibold text-[#13244A]">
                        Filtros activos:
                      </span>
                      {selectedCategory !== 'Todas' && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategory('Todas')}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#13244A] hover:underline cursor-pointer"
                        >
                          <CategoryIcon category={selectedCategory} className="w-3.5 h-3.5" />
                          <span>{selectedCategory}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {selectedYear !== 'Todos' && (
                        <button
                          type="button"
                          onClick={() => setSelectedYear('Todos')}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#13244A] hover:underline cursor-pointer tabular-nums"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Año {selectedYear}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {selectedTag && (
                        <button
                          type="button"
                          onClick={() => setSelectedTag(null)}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#7C5E18] hover:underline cursor-pointer"
                        >
                          <Tag className="w-3 h-3" />
                          <span>{formatTagLabel(selectedTag)}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {searchQuery.trim() && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#13244A] hover:underline cursor-pointer"
                        >
                          <Search className="w-3 h-3" />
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
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
                  {/* LEFT EDITORIAL FILTER PANEL */}
                  <aside
                    aria-label="Filtros y exploración de publicaciones"
                    className="hidden lg:block lg:col-span-4 lg:sticky lg:top-6"
                  >
                    <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-5 sm:space-y-6">
                      {/* Panel Functional Header */}
                      <div className="pb-4 border-b border-stone-200">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#13244A] whitespace-nowrap">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-[#7C5E18] shrink-0" />
                            <span>Explorar archivo</span>
                          </span>
                          <span className="text-xs font-semibold text-[#13244A] tabular-nums bg-[#F3EFE6] border border-[#9A7B2C]/25 px-2.5 py-0.5 rounded-md whitespace-nowrap shrink-0">
                            {filteredPublished.length}{' '}
                            {filteredPublished.length === 1 ? 'texto' : 'textos'}
                          </span>
                        </div>
                        <p className="text-xs text-[#5E5A52] mt-2 leading-relaxed">
                          Combina área, año o eje temático para acotar las lecturas de cátedra.
                        </p>
                      </div>

                      {/* Primary Filter: Color-Differentiated Thematic Areas */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                            <Layers className="w-3.5 h-3.5 text-[#7C5E18]" />
                            <span>Áreas temáticas</span>
                          </h3>
                          {selectedCategory !== 'Todas' && (
                            <button
                              type="button"
                              onClick={() => setSelectedCategory('Todas')}
                              className="text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                            >
                              Ver todas
                            </button>
                          )}
                        </div>

                        <ul className="space-y-2">
                          <li>
                            <button
                              type="button"
                              onClick={() => setSelectedCategory('Todas')}
                              className={`w-full min-h-[42px] py-2 px-3 flex items-center justify-between gap-2 text-left text-[13.5px] xl:text-sm rounded-xl border transition-all duration-150 cursor-pointer ${
                                selectedCategory === 'Todas'
                                  ? 'bg-[#44403C] text-white border-[#292524] font-semibold shadow-xs'
                                  : 'bg-[#F5F2EB] text-[#44403C] border-stone-300/80 hover:border-stone-500 hover:bg-[#ECE8DE]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    selectedCategory === 'Todas'
                                      ? 'bg-white/15 text-stone-100'
                                      : 'bg-white text-[#57534E] border border-stone-200'
                                  }`}
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                </span>
                                <span className="whitespace-nowrap">Todas las áreas</span>
                              </span>
                              <span
                                className={`text-xs tabular-nums px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                                  selectedCategory === 'Todas'
                                    ? 'bg-white/15 text-white'
                                    : 'bg-white text-[#57534E]'
                                }`}
                              >
                                {publishedArticles.length}
                              </span>
                            </button>
                          </li>
                          {ARTICLE_CATEGORIES.map((cat) => {
                            const active = selectedCategory === cat;
                            const count = categoryCounts.get(cat) || 0;
                            const tone = getCategoryTone(cat);
                            return (
                              <li key={cat}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedCategory(cat)}
                                  className={`w-full min-h-[42px] py-2 px-3 flex items-center justify-between gap-2 text-left text-[13.5px] xl:text-sm rounded-xl border transition-all duration-150 cursor-pointer ${
                                    active
                                      ? `${tone.activeBg} font-semibold shadow-xs`
                                      : `${tone.rowTint} ${tone.rowBorder} ${tone.labelColor} font-medium`
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-2.5 min-w-0">
                                    <span
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                        active
                                          ? 'bg-white/15 text-white'
                                          : `${tone.badgeBg} ${tone.iconColor}`
                                      }`}
                                    >
                                      <CategoryIcon category={cat} className="w-3.5 h-3.5" />
                                    </span>
                                    <span className="whitespace-nowrap">{cat}</span>
                                  </span>
                                  <span
                                    className={`text-xs tabular-nums px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                                      active ? 'bg-white/15 text-white' : tone.countBg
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

                      {/* Secondary Filter: Chronology by Year */}
                      {availableYears.length > 0 && (
                        <div className="pt-5 border-t border-stone-200">
                          <div className="flex items-center justify-between mb-2.5">
                            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                              <Calendar className="w-3.5 h-3.5 text-[#7C5E18]" />
                              <span>Año de edición</span>
                            </h3>
                            {selectedYear !== 'Todos' && (
                              <button
                                type="button"
                                onClick={() => setSelectedYear('Todos')}
                                className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                              >
                                Todos
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedYear('Todos')}
                              className={`min-h-[36px] px-2.5 py-1.5 text-xs font-medium flex items-center justify-between rounded-lg border transition-colors cursor-pointer ${
                                selectedYear === 'Todos'
                                  ? 'bg-[#13244A] text-white border-[#13244A]'
                                  : 'bg-[#F8F6F1] text-[#5E5A52] border-stone-200 hover:border-stone-300 hover:text-[#1A1917]'
                              }`}
                            >
                              <span>Todos</span>
                              <span className="tabular-nums opacity-80">{publishedArticles.length}</span>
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
                                  className={`min-h-[36px] px-2.5 py-1.5 text-xs font-medium flex items-center justify-between rounded-lg border transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#13244A] text-white border-[#13244A]'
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

                      {/* Tertiary Filter: Compact Top Tags with Dynamic Expand */}
                      {availableTags.length > 0 && (
                        <div className="pt-5 border-t border-stone-200">
                          <div className="flex items-center justify-between mb-2.5">
                            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                              <Tag className="w-3.5 h-3.5 text-[#7C5E18]" />
                              <span>Etiquetas clave</span>
                            </h3>
                            {selectedTag && (
                              <button
                                type="button"
                                onClick={() => setSelectedTag(null)}
                                className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                              >
                                Limpiar
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {visibleTags.map((tag) => {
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
                                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                                    isActive
                                      ? 'bg-[#13244A] text-white border-[#B6913E] font-medium'
                                      : 'bg-[#F8F6F1] text-[#5E5A52] border-stone-200 hover:border-[#9A7B2C]/50 hover:text-[#1A1917]'
                                  }`}
                                >
                                  {formatTagLabel(tag)}
                                </button>
                              );
                            })}
                          </div>

                          {availableTags.length > TOP_TAGS_LIMIT && (
                            <button
                              type="button"
                              onClick={() => setShowAllTags((prev) => !prev)}
                              className="mt-3 w-full min-h-[34px] px-3 py-1.5 text-xs font-semibold text-[#7C5E18] bg-[#9A7B2C]/[0.10] hover:bg-[#9A7B2C]/[0.18] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              {showAllTags ? (
                                <>
                                  <span>Mostrar menos etiquetas</span>
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  <span>
                                    Ver todas las etiquetas (+{availableTags.length - TOP_TAGS_LIMIT})
                                  </span>
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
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

                  {/* RIGHT MAIN PUBLICATION STREAM (3-Tier Editorial Hierarchy + Compact Mobile App Rows) */}
                  <div className="lg:col-span-8 min-w-0">
                    {filteredPublished.length === 0 ? (
                      <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-10 text-center">
                        <p className="font-serif text-xl text-[#1A1917] mb-2">
                          No se encontraron artículos con esos filtros
                        </p>
                        <p className="text-sm text-[#5E5A52] mb-5">
                          Prueba limpiando la búsqueda o seleccionando otra categoría, año o etiqueta del índice.
                        </p>
                        <button
                          type="button"
                          onClick={clearAllFilters}
                          className="min-h-[44px] px-5 py-2 text-sm font-medium bg-[#13244A] text-white rounded-lg cursor-pointer"
                        >
                          Restablecer filtros
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-6 sm:space-y-10">
                        {/* TIER 1: LATEST / FLAGSHIP MONOGRAPH */}
                        {leadArticle &&
                          (() => {
                            const leadTone = getCategoryTone(leadArticle.category);
                            return (
                              <motion.article
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25 }}
                                className={`${leadTone.cardBg} border ${leadTone.cardBorder} rounded-2xl overflow-hidden shadow-xs transition-colors`}
                              >
                                {/* Strong Per-Category Masthead Bar */}
                                <div
                                  className={`px-4 sm:px-7 py-3 sm:py-3.5 ${leadTone.mastheadBg} text-[#F8F6F1] flex flex-wrap items-center justify-between gap-2 transition-colors duration-200`}
                                >
                                  <div className="inline-flex items-center gap-2">
                                    <Award
                                      className={`w-4 h-4 ${leadTone.mastheadAccentText} shrink-0`}
                                    />
                                    <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-white">
                                      {leadArticle.featured
                                        ? 'Publicación destacada · Última edición'
                                        : 'Última publicación'}
                                    </span>
                                  </div>
                                  <div
                                    className={`flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-[11px] sm:text-xs ${leadTone.mastheadMetaText}`}
                                  >
                                    {leadArticle.institution && (
                                      <span className="hidden sm:inline-flex items-center gap-1.5">
                                        <Building2
                                          className={`w-3.5 h-3.5 ${leadTone.mastheadAccentText}`}
                                        />
                                        <span>{leadArticle.institution}</span>
                                      </span>
                                    )}
                                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                                      <Calendar
                                        className={`w-3.5 h-3.5 ${leadTone.mastheadAccentText}`}
                                      />
                                      <span>{formatAcademicDate(leadArticle.publishedAt)}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                                      <Clock
                                        className={`w-3.5 h-3.5 ${leadTone.mastheadAccentText}`}
                                      />
                                      <span>{leadArticle.readingMinutes} min</span>
                                    </span>
                                  </div>
                                </div>

                                <div className="p-4 sm:p-7 flow-root">
                                  {leadArticle.coverImage && !brokenImages[leadArticle.id] && (
                                    <div
                                      onClick={() => setOpenArticle(leadArticle)}
                                      className="w-full md:w-[45%] md:float-right md:ml-7 mb-3.5 md:mb-3 aspect-[16/9] md:aspect-[4/3] rounded-xl bg-stone-200 overflow-hidden border border-stone-300/60 cursor-pointer"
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
                                    <p
                                      className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2 ${leadTone.labelColor}`}
                                    >
                                      <CategoryIcon
                                        category={leadArticle.category}
                                        className={`w-3.5 h-3.5 ${leadTone.iconColor}`}
                                      />
                                      <span>{leadArticle.category}</span>
                                    </p>

                                    <h3
                                      onClick={() => setOpenArticle(leadArticle)}
                                      className="font-serif text-xl sm:text-[28px] font-medium leading-[1.18] text-[#1A1917] mb-2 sm:mb-3 cursor-pointer hover:text-[#13244A] transition-colors"
                                    >
                                      {leadArticle.title}
                                    </h3>

                                    <p className="text-xs sm:text-sm text-[#5E5A52] leading-relaxed">
                                      {formatCompactExcerpt(
                                        leadArticle.excerpt || leadArticle.subtitle || '',
                                        105
                                      )}
                                    </p>
                                  </div>

                                  <div className="clear-both pt-3.5 sm:pt-5 mt-3.5 sm:mt-5 border-t border-stone-300/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                                    {leadArticle.tags.length > 0 ? (
                                      <div className="hidden sm:flex text-xs text-[#5E5A52] flex-wrap items-center gap-x-3 gap-y-1.5">
                                        <Tag className="w-3.5 h-3.5 text-[#7C5E18] shrink-0" />
                                        {leadArticle.tags.map((t) => (
                                          <button
                                            key={t}
                                            type="button"
                                            onClick={() => setSelectedTag(t.toLowerCase())}
                                            className="hover:text-[#13244A] hover:underline underline-offset-4 cursor-pointer"
                                          >
                                            {formatTagLabel(t)}
                                          </button>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="hidden sm:inline" />
                                    )}

                                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => setOpenArticle(leadArticle)}
                                        className="flex-1 sm:flex-initial min-h-[44px] px-4 sm:px-5 py-2 text-xs font-semibold bg-[#13244A] text-white border border-[#B6913E]/55 rounded-xl hover:bg-[#1E3A8A] hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                                      >
                                        <span>Leer publicación completa</span>
                                        <ArrowRight className="w-3.5 h-3.5 text-[#E6C875]" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleShareCard(leadArticle)}
                                        className="min-h-[44px] px-3.5 sm:px-4 py-2 text-xs font-medium bg-white/85 border border-stone-300/70 text-[#1A1917] rounded-xl hover:bg-white hover:border-[#9A7B2C] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                        aria-label={`Compartir ${leadArticle.title}`}
                                      >
                                        {copiedSlug === leadArticle.slug ? (
                                          <>
                                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                                            <span className="hidden sm:inline">Copiado</span>
                                          </>
                                        ) : (
                                          <>
                                            <Share2 className="w-3.5 h-3.5" />
                                            <span className="hidden sm:inline">Compartir</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </motion.article>
                            );
                          })()}

                        {/* TIER 2: FEATURED PAIR (Secondary 2-col cards — noticeably smaller than Lead, above Compact List) */}
                        {featuredPair.length > 0 && (
                          <div className="space-y-2.5 sm:space-y-3">
                            {leadArticle && (
                              <div className="flex items-center justify-between border-b border-stone-300/75 pb-1.5">
                                <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#5E5A52]">
                                  <BookOpen className="w-3.5 h-3.5 text-[#7C5E18]" />
                                  <span>Publicaciones recientes</span>
                                </p>
                              </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                              {featuredPair.map((art) => {
                                const tone = getCategoryTone(art.category);
                                return (
                                  <motion.article
                                    key={art.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.22 }}
                                    onClick={() => setOpenArticle(art)}
                                    className={`${tone.cardBg} border ${tone.cardBorder} rounded-xl overflow-hidden flex flex-col justify-between transition-colors cursor-pointer`}
                                  >
                                    {art.coverImage && !brokenImages[art.id] && (
                                      <div className="w-full aspect-[16/7] sm:aspect-[16/8] bg-stone-200 overflow-hidden shrink-0">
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
                                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                                        />
                                      </div>
                                    )}

                                    <div className="min-w-0 flex-1 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
                                      <div>
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5E5A52] mb-1">
                                          <span
                                            className={`inline-flex items-center gap-1 font-semibold ${tone.labelColor}`}
                                          >
                                            <CategoryIcon
                                              category={art.category}
                                              className={`w-3 h-3 ${tone.iconColor}`}
                                            />
                                            <span>{art.category}</span>
                                          </span>
                                          <span className="hidden sm:inline-flex items-center gap-1 tabular-nums">
                                            <Calendar className="w-2.5 h-2.5" />
                                            <span>{formatAcademicDate(art.publishedAt)}</span>
                                          </span>
                                          <span className="inline-flex items-center gap-1 tabular-nums">
                                            <Clock className="w-2.5 h-2.5" />
                                            <span>{art.readingMinutes} min</span>
                                          </span>
                                        </div>

                                        <h3 className="font-serif text-[15px] sm:text-[17px] font-medium leading-snug text-[#1A1917] mb-1 line-clamp-2 hover:text-[#13244A] transition-colors">
                                          {art.title}
                                        </h3>

                                        <p className="text-xs text-[#5E5A52] leading-relaxed line-clamp-2">
                                          {formatCompactExcerpt(art.excerpt, 72)}
                                        </p>
                                      </div>

                                      <div className="flex pt-2.5 border-t border-stone-300/45 items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1 text-[11px] text-[#5E5A52] truncate">
                                          <Building2 className="w-3 h-3 text-[#7C5E18] shrink-0" />
                                          <span className="truncate">{art.institution || art.authorName}</span>
                                        </span>
                                        <div
                                          className="flex items-center gap-1.5 shrink-0"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <button
                                            type="button"
                                            onClick={() => handleShareCard(art)}
                                            className="min-h-[32px] px-2 py-1 text-[11px] bg-white/85 border border-stone-300/60 text-[#1A1917] rounded-md hover:bg-white transition-colors cursor-pointer"
                                            aria-label={`Compartir ${art.title}`}
                                          >
                                            {copiedSlug === art.slug ? (
                                              <Check className="w-3 h-3 text-emerald-700" />
                                            ) : (
                                              <Share2 className="w-3 h-3" />
                                            )}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setOpenArticle(art)}
                                            className="min-h-[32px] px-3 py-1 text-[11px] font-semibold text-[#13244A] bg-white/85 border border-stone-300/60 rounded-md hover:bg-[#13244A] hover:text-white hover:border-[#13244A] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                          >
                                            <span>Leer</span>
                                            <ArrowRight className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </motion.article>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* TIER 3: COMPACT INDEX LIST (Secondary low-profile cards: ~1/3 photo left, ~2/3 text right) */}
                        {compactArticles.length > 0 && (
                          <div className="pt-1 sm:pt-2">
                            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5E5A52] mb-2 sm:mb-2.5">
                              <ScrollText className="w-3.5 h-3.5 text-[#7C5E18]" />
                              <span>Más lecturas en esta selección</span>
                            </p>
                            <div className="space-y-2 sm:space-y-2.5">
                              {compactArticles.map((art) => {
                                const tone = getCategoryTone(art.category);
                                return (
                                  <article
                                    key={art.id}
                                    onClick={() => setOpenArticle(art)}
                                    className={`group ${tone.cardBg} border ${tone.cardBorder} rounded-xl overflow-hidden grid grid-cols-12 items-stretch transition-colors cursor-pointer`}
                                  >
                                    {/* Left ~1/3: Low-height Cover Photo */}
                                    <div className="relative col-span-4 bg-stone-200 overflow-hidden min-h-[86px] sm:min-h-[108px]">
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
                                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                      ) : (
                                        <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-white/60">
                                          <BookOpen className="w-5 h-5 text-[#13244A]" />
                                        </div>
                                      )}
                                    </div>

                                    {/* Right ~2/3: Expanded Space for Title, Excerpt & Actions */}
                                    <div className="col-span-8 px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col justify-between gap-1.5 min-w-0">
                                      <div>
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] sm:text-[11px] text-[#5E5A52] mb-0.5">
                                          <span
                                            className={`inline-flex items-center gap-1 font-semibold ${tone.labelColor}`}
                                          >
                                            <CategoryIcon
                                              category={art.category}
                                              className={`w-3 h-3 ${tone.iconColor}`}
                                            />
                                            <span>{art.category}</span>
                                          </span>
                                          <span className="hidden md:inline-flex items-center gap-1 tabular-nums">
                                            <Calendar className="w-2.5 h-2.5" />
                                            <span>{formatAcademicDate(art.publishedAt)}</span>
                                          </span>
                                          <span className="inline-flex items-center gap-1 tabular-nums">
                                            <Clock className="w-2.5 h-2.5" />
                                            <span>{art.readingMinutes} min</span>
                                          </span>
                                        </div>

                                        <h4 className="font-serif text-[13.5px] sm:text-base font-medium leading-snug text-[#1A1917] group-hover:text-[#13244A] transition-colors line-clamp-1">
                                          {art.title}
                                        </h4>

                                        <p className="hidden sm:block text-xs text-[#5E5A52] leading-snug line-clamp-1 mt-0.5">
                                          {formatCompactExcerpt(art.excerpt, 84)}
                                        </p>
                                      </div>

                                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-300/45">
                                        <span className="inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] text-[#5E5A52] truncate">
                                          <Building2 className="hidden sm:inline w-3 h-3 text-[#7C5E18] shrink-0" />
                                          <span className="truncate">
                                            {art.institution || art.authorName}
                                          </span>
                                        </span>

                                        <ChevronRight className="sm:hidden w-3.5 h-3.5 text-[#7C5E18] shrink-0" />

                                        <div
                                          className="hidden sm:flex items-center gap-1.5 shrink-0"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <button
                                            type="button"
                                            onClick={() => handleShareCard(art)}
                                            className="min-h-[30px] px-2 py-1 text-[11px] bg-white/85 border border-stone-300/60 text-[#1A1917] rounded-md hover:bg-white hover:border-[#9A7B2C] transition-colors cursor-pointer"
                                            aria-label={`Compartir ${art.title}`}
                                          >
                                            {copiedSlug === art.slug ? (
                                              <Check className="w-3 h-3 text-emerald-700" />
                                            ) : (
                                              <Share2 className="w-3 h-3" />
                                            )}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setOpenArticle(art)}
                                            className="min-h-[30px] px-2.5 py-1 text-[11px] font-semibold text-[#13244A] bg-white/85 border border-stone-300/60 rounded-md hover:bg-[#13244A] hover:text-white hover:border-[#13244A] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                          >
                                            <span>Leer</span>
                                            <ArrowRight className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </article>
                                );
                              })}
                            </div>
                          </div>
                        )}

                    {/* PAGINATION BAR */}
                    {orderedArticles.length > 0 && (
                      <div className="pt-5 sm:pt-6 border-t border-stone-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <p className="text-xs font-medium text-[#5E5A52] tabular-nums">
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
                              className="min-h-[42px] px-3 py-2 text-xs font-medium bg-white border border-stone-300/80 text-[#1A1917] rounded-lg hover:border-[#13244A] disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1 cursor-pointer"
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
                                      className={`min-h-[42px] min-w-[42px] px-3 py-2 text-xs tabular-nums font-semibold rounded-lg border transition-colors cursor-pointer ${
                                        isCurrent
                                          ? 'bg-[#13244A] text-white border-[#B6913E]'
                                          : 'bg-white border-stone-300/80 text-[#5E5A52] hover:text-[#1A1917] hover:border-stone-400'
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
                              className="min-h-[42px] px-3 py-2 text-xs font-medium bg-white border border-stone-300/80 text-[#1A1917] rounded-lg hover:border-[#13244A] disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1 cursor-pointer"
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

            {/* ACADEMIC PROFILE & RESEARCH LINES — Banda Institucional con Fondo Arquitectónico Parallax */}
            <section
              id="trayectoria"
              className="relative overflow-hidden py-10 sm:py-24 bg-[#0F1E3E] text-[#F8F6F1] border-t border-[#B6913E]/35 scroll-mt-14 md:scroll-mt-4"
            >
              <TrayectoriaParallaxBackdrop />

              <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-stretch">
                  <div className="lg:col-span-5 flex flex-col">
                    <div className="aspect-[16/9] lg:aspect-auto lg:flex-1 lg:min-h-[260px] rounded-2xl overflow-hidden border border-[#B6913E]/45 bg-[#1B3162] shadow-lg">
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
                        <div className="w-full h-full flex items-center justify-center p-8 bg-[#1B3162]">
                          <BookOpen className="w-8 h-8 text-[#E6C875]" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E6C875] mb-2 sm:mb-3">
                        <IconTrayectoria className="w-4 h-4 text-[#F8F6F1] shrink-0" active />
                        <span>Trayectoria y Docencia</span>
                      </p>
                      <h2 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight text-white mb-4 sm:mb-6">
                        Líneas de trabajo y espacios de cátedra
                      </h2>

                      <div className="space-y-3 sm:space-y-3.5">
                        <div className="group p-4 sm:p-5 rounded-xl bg-[#1E3564]/78 backdrop-blur-sm border border-[#D4AF5A]/40 shadow-[0_8px_22px_rgba(6,13,31,0.28)] hover:bg-[#25427A]/88 hover:border-[#E6C875]/80 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,13,31,0.42)] transition-all duration-200 flex items-start gap-3.5 sm:gap-4">
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#122245]/90 border border-[#D4AF5A]/45 flex items-center justify-center shrink-0 group-hover:bg-[#D4AF5A] group-hover:border-[#F4D584] group-hover:scale-105 transition-all duration-200">
                            <HeartPulse className="w-4 h-4 sm:w-5 sm:h-5 text-[#E6C875] group-hover:text-[#0F1E3E] transition-colors duration-200" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-[#F4D584] transition-colors duration-200">
                              Economía de la Salud y Financiamiento Público
                            </h3>
                            <p className="text-xs sm:text-sm text-[#E5ECFA] group-hover:text-white transition-colors duration-200 mt-1 leading-relaxed line-clamp-2 sm:line-clamp-none">
                              Análisis del gasto sanitario, presupuestos por programas, sostenibilidad de sistemas públicos y coordinación subnacional.
                            </p>
                          </div>
                        </div>

                        <div className="group p-4 sm:p-5 rounded-xl bg-[#1E3564]/78 backdrop-blur-sm border border-[#D4AF5A]/40 shadow-[0_8px_22px_rgba(6,13,31,0.28)] hover:bg-[#25427A]/88 hover:border-[#E6C875]/80 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,13,31,0.42)] transition-all duration-200 flex items-start gap-3.5 sm:gap-4">
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#122245]/90 border border-[#D4AF5A]/45 flex items-center justify-center shrink-0 group-hover:bg-[#D4AF5A] group-hover:border-[#F4D584] group-hover:scale-105 transition-all duration-200">
                            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-[#E6C875] group-hover:text-[#0F1E3E] transition-colors duration-200" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-[#F4D584] transition-colors duration-200">
                              Docencia Universitaria de Grado y Posgrado
                            </h3>
                            <p className="text-xs sm:text-sm text-[#E5ECFA] group-hover:text-white transition-colors duration-200 mt-1 leading-relaxed line-clamp-2 sm:line-clamp-none">
                              Actividad docente en Maestrías y Especializaciones en Salud Pública, Economía y Gestión en Salud (UNLP, Universidad ISALUD y UNAJ).
                            </p>
                          </div>
                        </div>

                        <div className="group p-4 sm:p-5 rounded-xl bg-[#1E3564]/78 backdrop-blur-sm border border-[#D4AF5A]/40 shadow-[0_8px_22px_rgba(6,13,31,0.28)] hover:bg-[#25427A]/88 hover:border-[#E6C875]/80 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,13,31,0.42)] transition-all duration-200 flex items-start gap-3.5 sm:gap-4">
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#122245]/90 border border-[#D4AF5A]/45 flex items-center justify-center shrink-0 group-hover:bg-[#D4AF5A] group-hover:border-[#F4D584] group-hover:scale-105 transition-all duration-200">
                            <Landmark className="w-4 h-4 sm:w-5 sm:h-5 text-[#E6C875] group-hover:text-[#0F1E3E] transition-colors duration-200" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-[#F4D584] transition-colors duration-200">
                              Redes Académicas y Gestión Institucional
                            </h3>
                            <p className="text-xs sm:text-sm text-[#E5ECFA] group-hover:text-white transition-colors duration-200 mt-1 leading-relaxed line-clamp-2 sm:line-clamp-none">
                              Integrante de la Comisión Directiva de la Asociación de Economía de la Salud (AES Argentina) y participante en jornadas técnicas de ASAP.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Concise Trajectory / Full CV Access Bar (keeps Home clean while exposing full dossier) */}
                      <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                        <button
                          type="button"
                          onClick={() => handleOpenTrajectory('experiencia')}
                          className="min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-semibold bg-[#D4AF5A] text-[#0F1E3E] rounded-xl hover:bg-[#E6C875] hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                        >
                          <ScrollText className="w-4 h-4 shrink-0" />
                          <span>Ver trayectoria completa y CV</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>

                        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-2.5 gap-y-1 text-xs text-[#C9D7F8]/90">
                          <button
                            type="button"
                            onClick={() => handleOpenTrajectory('experiencia')}
                            className="hover:text-[#F4D584] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Gestión
                          </button>
                          <span aria-hidden="true" className="text-[#D4AF5A]/60">·</span>
                          <button
                            type="button"
                            onClick={() => handleOpenTrajectory('docencia')}
                            className="hover:text-[#F4D584] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Docencia
                          </button>
                          <span aria-hidden="true" className="text-[#D4AF5A]/60">·</span>
                          <button
                            type="button"
                            onClick={() => handleOpenTrajectory('formacion')}
                            className="hover:text-[#F4D584] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Formación
                          </button>
                          <span aria-hidden="true" className="text-[#D4AF5A]/60">·</span>
                          <button
                            type="button"
                            onClick={() => handleOpenTrajectory('distinciones')}
                            className="hover:text-[#F4D584] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Becas
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SITES OF INTEREST DIRECTORY — Piedra Cálida */}
            <section
              id="sitios"
              className="py-10 sm:py-24 bg-[#EAE5DA] border-b border-stone-300/80 scroll-mt-14 md:scroll-mt-4"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-8">
                  <div>
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7C5E18] mb-1.5 sm:mb-2">
                      <IconSitios className="w-4 h-4 text-[#13244A] shrink-0" />
                      <span>Biblioteca Externa</span>
                    </p>
                    <h2 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight text-[#13244A]">
                      Sitios de interés y repositorios
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5E5A52] max-w-md leading-relaxed">
                    Selección curada de organismos públicos, revistas académicas y portales estadísticos de consulta permanente para la cátedra.
                  </p>
                </div>

                {/* Resource Category Filter (No horizontal scroll on mobile) */}
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap mb-5 sm:mb-8">
                  {(['Todos', ...RESOURCE_CATEGORIES] as const).map((cat) => {
                    const active = selectedResourceCat === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedResourceCat(cat)}
                        className={`min-h-[42px] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-all duration-150 sm:hover:scale-[1.03] active:scale-[0.98] flex items-center gap-2 cursor-pointer ${
                          cat === 'Todos'
                            ? 'col-span-2 sm:col-span-1 justify-center sm:justify-start'
                            : 'justify-start text-left'
                        } ${
                          active
                            ? 'bg-[#13244A] text-white border-[#B6913E]'
                            : 'bg-white text-[#5E5A52] border-stone-300/80 hover:border-[#13244A] hover:text-[#13244A]'
                        }`}
                      >
                        {cat === 'Todos' ? (
                          <Layers className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ResourceIcon category={cat} className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="leading-tight sm:whitespace-nowrap">{cat}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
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
                        className="group bg-white border border-stone-300/70 rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5 hover:bg-[#13244A] hover:border-[#D4AF5A] hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(19,36,74,0.22)] focus-visible:bg-[#13244A] focus-visible:border-[#D4AF5A] focus-visible:outline-none transition-all duration-200 shadow-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3 mb-2.5 sm:mb-4">
                            <div className="inline-flex items-center gap-2">
                              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EAE5DA] text-[#13244A] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF5A] group-hover:text-[#0F1E3E] group-focus-visible:bg-[#D4AF5A] group-focus-visible:text-[#0F1E3E] transition-colors duration-200">
                                <ResourceIcon category={res.category} className="w-4 h-4" />
                              </div>
                              <span className="text-[11px] sm:text-xs font-semibold text-[#7C5E18] group-hover:text-[#F4D584] group-focus-visible:text-[#F4D584] transition-colors duration-200">
                                {res.category}
                              </span>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#5E5A52] group-hover:text-[#F4D584] group-focus-visible:text-[#F4D584] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0" />
                          </div>

                          <h3 className="font-serif text-base sm:text-xl font-medium text-[#1A1917] group-hover:text-white group-focus-visible:text-white transition-colors duration-200 mb-1 sm:mb-2 leading-snug">
                            {res.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#5E5A52] group-hover:text-[#D9E3F8] group-focus-visible:text-[#D9E3F8] transition-colors duration-200 leading-relaxed line-clamp-1 sm:line-clamp-3">
                            {res.description}
                          </p>
                        </div>

                        <div className="pt-2.5 sm:pt-3.5 border-t border-transparent group-hover:border-white/20 group-focus-visible:border-white/20 flex items-center justify-between gap-2 text-xs font-medium opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 group-active:opacity-100 transition-all duration-200">
                          <span className="inline-flex items-center gap-1.5 truncate text-[#F4D584]">
                            <Globe className="w-3.5 h-3.5 text-[#F4D584] shrink-0" />
                            <span className="truncate">{domain}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white shrink-0 whitespace-nowrap">
                            <span>Visitar sitio</span>
                            <ArrowRight className="w-3 h-3 text-[#F4D584]" />
                          </span>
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

        {/* Dark Institutional Footer */}
        <footer className="border-t-2 border-[#B6913E]/45 bg-[#0B1730] py-8 sm:py-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#C9D7F8]/80">
            <div className="group/footer-admin inline-flex flex-wrap items-center gap-y-1">
              <span className="font-serif font-medium text-sm text-[#F8F6F1]">
                {settings.professorName}
              </span>
              <span className="mx-2 text-[#D4AF5A]" aria-hidden="true">·</span>
              <span>Investigación y Docencia en Economía de la Salud</span>
              <button
                type="button"
                onClick={() => setActiveView('admin')}
                title="Acceso docente"
                aria-label="Acceso docente"
                className="ml-2 inline-flex items-center justify-center w-7 h-7 rounded-md text-[#D4AF5A] opacity-0 group-hover/footer-admin:opacity-75 hover:!opacity-100 hover:bg-white/10 focus-visible:opacity-100 focus-visible:outline-1 focus-visible:outline-[#D4AF5A] transition-all duration-200 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleSelectSection('publicaciones')}
                className="hover:text-[#F4D584] transition-colors cursor-pointer"
              >
                Publicaciones
              </button>
              <button
                type="button"
                onClick={() => handleSelectSection('sitios')}
                className="hover:text-[#F4D584] transition-colors cursor-pointer"
              >
                Sitios de interés
              </button>
              <button
                type="button"
                onClick={() => handleSelectSection('contacto')}
                className="hover:text-[#F4D584] transition-colors cursor-pointer"
              >
                WhatsApp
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

        <TrajectoryModal
          open={trajectoryOpen}
          initialTab={trajectoryTab}
          professorName={settings.professorName}
          academicTitle={settings.academicTitle}
          whatsappDigits={settings.whatsappDigits}
          onClose={() => setTrajectoryOpen(false)}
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
