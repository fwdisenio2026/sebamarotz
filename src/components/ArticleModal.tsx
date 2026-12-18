import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Check,
  Clock,
  Copy,
  GraduationCap,
  HeartPulse,
  Landmark,
  MessageCircle,
  Microscope,
  ScrollText,
  Share2,
  Tag,
  X,
} from 'lucide-react';
import { Article, ArticleCategory } from '../types';
import { formatAcademicDate, formatTagLabel, getCategoryTone } from '../utils/editorial';

function ModalCategoryIcon({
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
  }
}

interface ArticleModalProps {
  article: Article | null;
  whatsappDigits: string;
  onClose: () => void;
  onSelectTag: (tag: string) => void;
}

export function ArticleModal({
  article,
  whatsappDigits,
  onClose,
  onSelectTag,
}: ArticleModalProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReadProgress(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [article?.id]);

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [article, onClose]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / max) * 100)));
  };

  if (!article) return null;

  const tone = getCategoryTone(article.category);

  const shareUrl = `${window.location.origin}${window.location.pathname}#articulo-${article.slug}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `${article.title} — ${article.authorName}\n${shareUrl}`
  )}`;
  const whatsappConsultHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Hola Lic. Sebastián Marotz, le consulto en referencia a su publicación "${article.title}".`
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: shareUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      await handleCopyLink();
    }
  };

  const blocks = article.content
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <AnimatePresence>
      <motion.div
        key="article-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-50 bg-[#0F1E3E]/60 backdrop-blur-xs flex items-end md:items-center justify-center md:p-6"
        onClick={onClose}
      >
        <motion.article
          key={article.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-4xl h-[94dvh] md:h-auto md:max-h-[90vh] ${tone.cardBg} text-[#1A1917] rounded-t-3xl md:rounded-2xl border ${tone.cardBorder} flex flex-col overflow-hidden shadow-2xl`}
          aria-labelledby="article-modal-title"
        >
          {/* Category-Matched Sticky Header + Progress */}
          <div className={`shrink-0 ${tone.mastheadBg} text-[#F8F6F1]`}>
            <div className="px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs truncate">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white uppercase tracking-wider">
                  <ModalCategoryIcon
                    category={article.category}
                    className={`w-3.5 h-3.5 shrink-0 ${tone.mastheadAccentText}`}
                  />
                  <span>{article.category}</span>
                </span>
                <span className="text-white/30" aria-hidden="true">|</span>
                <span className={`inline-flex items-center gap-1.5 font-medium ${tone.mastheadMetaText}`}>
                  <Calendar className={`w-3.5 h-3.5 shrink-0 ${tone.mastheadAccentText}`} />
                  <span>{formatAcademicDate(article.publishedAt)}</span>
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-white bg-white/12 border border-white/20 rounded-lg hover:bg-white/22 transition-colors flex items-center gap-1.5 cursor-pointer"
                  aria-label="Copiar enlace del artículo"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Copiar enlace</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="min-h-[38px] min-w-[38px] px-3 py-1.5 text-xs font-medium text-white bg-white/12 border border-white/20 rounded-lg hover:bg-white/22 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  aria-label="Compartir artículo"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Compartir</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                  aria-label="Cerrar lectura"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="h-[3px] w-full bg-black/20">
              <div
                className="h-full bg-[#F4D584] transition-[width] duration-150"
                style={{ width: `${readProgress}%` }}
              />
            </div>
          </div>

          {/* Scrollable Long-Form Body on Category Pastel Surface */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-5 sm:px-10 py-8 sm:py-10"
          >
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#5E5A52] mb-4">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${tone.labelColor}`}>
                  <Building2 className={`w-3.5 h-3.5 ${tone.iconColor}`} />
                  <span>{article.institution || 'Investigación y Docencia'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#5E5A52]" />
                  <span>{article.readingMinutes} min de lectura</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#5E5A52]" />
                  <span>{formatAcademicDate(article.publishedAt)}</span>
                </span>
              </div>

              <h2
                id="article-modal-title"
                className="font-serif text-2xl sm:text-4xl font-medium leading-[1.18] tracking-tight text-[#1A1917] mb-4"
              >
                {article.title}
              </h2>

              {article.subtitle && (
                <p
                  className={`text-base sm:text-lg leading-relaxed font-medium mb-6 px-4 py-3.5 rounded-xl border ${tone.rowTint} ${tone.rowBorder} ${tone.labelColor}`}
                >
                  {article.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-stone-300/60 mb-8 text-xs text-[#5E5A52]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-[#1A1917]">{article.authorName}</span>
                  <span className="text-stone-400" aria-hidden="true">|</span>
                  <span>Economía de la Salud y Políticas Públicas</span>
                </div>
                {article.externalUrl && (
                  <a
                    href={article.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 font-semibold hover:underline whitespace-nowrap ${tone.labelColor}`}
                  >
                    <span>Documento externo</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {article.coverImage && (
                <figure className="mb-8">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-stone-200 border border-stone-300/60">
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-2.5 text-xs font-serif italic text-[#5E5A52]">
                    Archivo documental — {article.institution || article.category} ({article.year}).
                  </figcaption>
                </figure>
              )}

              {/* Editorial Prose */}
              <div className="space-y-5 text-[16px] sm:text-[17px] leading-[1.78] text-[#292524]">
                {blocks.map((block, idx) => {
                  if (block.startsWith('## ')) {
                    return (
                      <h3
                        key={idx}
                        className="font-serif text-xl sm:text-2xl font-medium text-[#1A1917] pt-4 pb-1"
                      >
                        {block.replace(/^##\s+/, '')}
                      </h3>
                    );
                  }

                  if (block.startsWith('> ')) {
                    return (
                      <blockquote
                        key={idx}
                        className="py-5 my-6 border-y border-stone-300/60 font-serif italic text-xl sm:text-2xl leading-relaxed text-[#1A1917]"
                      >
                        {block.replace(/^>\s+/, '')}
                      </blockquote>
                    );
                  }

                  if (/^\d+\.\s/.test(block)) {
                    const items = block.split('\n').filter(Boolean);
                    return (
                      <ol key={idx} className="space-y-2.5 pl-5 list-decimal text-[#292524]">
                        {items.map((item, i) => (
                          <li key={i} className="pl-1">
                            {item.replace(/^\d+\.\s+/, '')}
                          </li>
                        ))}
                      </ol>
                    );
                  }

                  return (
                    <p
                      key={idx}
                      className={idx === 0 ? 'editorial-dropcap' : undefined}
                    >
                      {block}
                    </p>
                  );
                })}
              </div>

              {/* Interactive Tag Filter Bar inside Article Footer */}
              {article.tags.length > 0 && (
                <div className="mt-10 pt-6 border-t border-stone-300/60">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5E5A52] mb-3">
                    <Tag className={`w-3.5 h-3.5 ${tone.iconColor}`} />
                    <span>Etiquetas temáticas (clic para filtrar)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          onSelectTag(tag);
                          onClose();
                        }}
                        className="min-h-[36px] px-3 py-1.5 text-xs font-medium bg-white/85 border border-stone-300/60 text-[#1A1917] rounded-lg hover:border-[#13244A] hover:text-[#13244A] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Tag className="w-3 h-3 text-[#5E5A52]" />
                        <span>{formatTagLabel(tag)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Share & Academic Inquiry Bar */}
              <div className={`mt-8 p-5 sm:p-6 bg-white/85 border ${tone.cardBorder} rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                <div>
                  <p className="text-sm font-semibold text-[#1A1917]">
                    ¿Consultas sobre esta publicación?
                  </p>
                  <p className="text-xs text-[#5E5A52] mt-0.5">
                    Comparte el artículo o escribe directamente por WhatsApp académico.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 py-2 text-xs font-medium bg-[#F3EFE6] text-[#1A1917] rounded-lg hover:bg-stone-200 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Enviar por WhatsApp</span>
                  </a>
                  <a
                    href={whatsappConsultHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 py-2 text-xs font-medium bg-[#15803D] text-white rounded-lg hover:bg-[#166534] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Consultar al docente</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.article>
      </motion.div>
    </AnimatePresence>
  );
}
