import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  FileText,
  GraduationCap,
  Languages,
  MessageCircle,
  ScrollText,
  X,
} from 'lucide-react';
import {
  ACADEMIC_DEGREES,
  CAREER_MILESTONES,
  COMPLEMENTARY_TRAINING,
  CURRICULUM_PUBLICATIONS,
  LANGUAGES_PROFICIENCY,
  SCHOLARSHIPS_AND_HONORS,
  TEACHING_POSITIONS,
} from '../data/curriculumData';

export type TrajectorySectionTab =
  | 'experiencia'
  | 'docencia'
  | 'formacion'
  | 'distinciones'
  | 'completo';

interface TrajectoryModalProps {
  open: boolean;
  initialTab?: TrajectorySectionTab;
  professorName: string;
  academicTitle: string;
  whatsappDigits: string;
  onClose: () => void;
}

const TABS: {
  id: TrajectorySectionTab;
  label: string;
}[] = [
  { id: 'experiencia', label: 'Experiencia' },
  { id: 'docencia', label: 'Docencia' },
  { id: 'formacion', label: 'Formación' },
  { id: 'distinciones', label: 'Becas y obras' },
  { id: 'completo', label: 'Vista completa' },
];

export function TrajectoryModal({
  open,
  initialTab = 'experiencia',
  professorName,
  academicTitle,
  whatsappDigits,
  onClose,
}: TrajectoryModalProps) {
  const [activeTab, setActiveTab] = useState<TrajectorySectionTab>(initialTab);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [activeTab, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Hola ${professorName}, le escribo luego de consultar su trayectoria académica y profesional.`
  )}`;

  const showAll = activeTab === 'completo';

  return (
    <AnimatePresence>
      <motion.div
        key="trajectory-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-50 bg-[#0B1730]/70 backdrop-blur-xs flex items-end md:items-center justify-center md:p-6"
        onClick={onClose}
      >
        <motion.section
          key="trajectory-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trajectory-modal-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl h-[93dvh] md:h-[88vh] bg-[#FAF8F3] text-[#1A1917] rounded-t-3xl md:rounded-2xl border border-[#B6913E]/45 flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Institutional Navy Header & Tab Switcher */}
          <header className="shrink-0 bg-[#0F1E3E] text-[#F8F6F1] border-b border-[#B6913E]/35">
            <div className="px-5 sm:px-8 pt-5 pb-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#E6C875] mb-1">
                  <ScrollText className="w-3.5 h-3.5 shrink-0" />
                  <span>Trayectoria Profesional y Académica</span>
                </p>
                <h2
                  id="trajectory-modal-title"
                  className="font-serif text-xl sm:text-2xl font-medium text-white tracking-tight"
                >
                  {professorName}
                </h2>
                <p className="text-xs sm:text-sm text-[#C9D7F8]/85 mt-0.5 leading-snug">
                  {academicTitle}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/12 transition-colors shrink-0 cursor-pointer"
                aria-label="Cerrar trayectoria"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Responsive Tab Bar (wraps cleanly without horizontal scroll) */}
            <nav
              aria-label="Secciones del currículum"
              className="px-5 sm:px-8 pb-3.5 flex flex-wrap items-center gap-1.5"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={isActive}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#D4AF5A] text-[#0F1E3E] shadow-xs'
                        : 'bg-white/8 text-[#DCE5FA] hover:bg-white/16 hover:text-white'
                    }`}
                  >
                    {tab.id === 'experiencia' && <Briefcase className="w-3.5 h-3.5 shrink-0" />}
                    {tab.id === 'docencia' && <GraduationCap className="w-3.5 h-3.5 shrink-0" />}
                    {tab.id === 'formacion' && <BookOpen className="w-3.5 h-3.5 shrink-0" />}
                    {tab.id === 'distinciones' && <Award className="w-3.5 h-3.5 shrink-0" />}
                    {tab.id === 'completo' && <ScrollText className="w-3.5 h-3.5 shrink-0" />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </header>

          {/* Scrollable Curatorial Content */}
          <div
            ref={bodyRef}
            className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 sm:py-8 space-y-10"
          >
            {/* 01. EXPERIENCIA PROFESIONAL */}
            {(showAll || activeTab === 'experiencia') && (
              <section aria-labelledby="cv-exp-heading">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-5 border-b border-stone-300/80">
                  <h3
                    id="cv-exp-heading"
                    className="font-serif text-xl sm:text-2xl font-medium text-[#13244A]"
                  >
                    01. Experiencia profesional y gestión
                  </h3>
                  <span className="text-xs font-medium text-[#5E5A52] tabular-nums">
                    {CAREER_MILESTONES.length} etapas · 2002 – Actualidad
                  </span>
                </div>

                <div className="space-y-3">
                  {CAREER_MILESTONES.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white border border-stone-200/90 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-[152px_1fr] gap-2.5 sm:gap-6"
                    >
                      <div className="flex sm:flex-col items-baseline sm:items-start justify-between sm:justify-start gap-2">
                        <span className="text-xs font-semibold tabular-nums text-[#7C5E18]">
                          {item.period}
                        </span>
                        {item.isCurrent && (
                          <span className="text-[11px] font-semibold text-[#15803D]">
                            En ejercicio
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-serif text-base sm:text-lg font-medium text-[#13244A] leading-snug">
                          {item.institution}
                        </h4>
                        <p className="text-xs sm:text-sm font-semibold text-[#1A1917] mt-0.5">
                          {item.role}
                        </p>
                        {item.highlights.length > 0 && (
                          <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-[#5E5A52] leading-relaxed">
                            {item.highlights.map((h, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="text-[#B6913E] font-semibold select-none mt-[1px]"
                                >
                                  —
                                </span>
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* 02. EXPERIENCIA DOCENTE */}
            {(showAll || activeTab === 'docencia') && (
              <section aria-labelledby="cv-doc-heading">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-5 border-b border-stone-300/80">
                  <h3
                    id="cv-doc-heading"
                    className="font-serif text-xl sm:text-2xl font-medium text-[#13244A]"
                  >
                    02. Experiencia docente
                  </h3>
                  <span className="text-xs font-medium text-[#5E5A52] tabular-nums">
                    {TEACHING_POSITIONS.length} instituciones · Grado y posgrado
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {TEACHING_POSITIONS.map((pos) => (
                    <article
                      key={pos.id}
                      className="bg-white border border-stone-200/90 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-[152px_1fr] gap-2.5 sm:gap-6"
                    >
                      <div className="flex sm:flex-col items-baseline sm:items-start justify-between sm:justify-start gap-2">
                        <span className="text-xs font-semibold tabular-nums text-[#7C5E18]">
                          {pos.period}
                        </span>
                        {pos.isCurrent && (
                          <span className="text-[11px] font-semibold text-[#15803D]">
                            Cátedra activa
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                          <h4 className="font-serif text-base sm:text-lg font-medium text-[#13244A]">
                            {pos.institution}
                          </h4>
                          <span className="text-xs font-semibold text-[#5E5A52]">
                            {pos.role}
                          </span>
                        </div>
                        <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-[#5E5A52] leading-relaxed">
                          {pos.courses.map((course, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="text-[#B6913E] font-semibold select-none mt-[1px]"
                              >
                                —
                              </span>
                              <span>{course}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* 03. FORMACIÓN ACADÉMICA, COMPLEMENTARIA E IDIOMAS */}
            {(showAll || activeTab === 'formacion') && (
              <section aria-labelledby="cv-edu-heading" className="space-y-8">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-5 border-b border-stone-300/80">
                    <h3
                      id="cv-edu-heading"
                      className="font-serif text-xl sm:text-2xl font-medium text-[#13244A]"
                    >
                      03. Formación académica
                    </h3>
                    <span className="text-xs font-medium text-[#5E5A52] tabular-nums">
                      {ACADEMIC_DEGREES.length} titulaciones y posgrados
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ACADEMIC_DEGREES.map((deg) => (
                      <article
                        key={deg.id}
                        className="bg-white border border-stone-200/90 rounded-xl p-4 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <span className="text-xs font-semibold tabular-nums text-[#7C5E18]">
                            {deg.year}
                          </span>
                          <h4 className="font-serif text-[15px] sm:text-base font-medium text-[#13244A] mt-1 leading-snug">
                            {deg.title}
                          </h4>
                        </div>
                        <p className="text-xs text-[#5E5A52] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          {deg.institution && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#1A1917]">
                              <Building2 className="w-3 h-3 text-[#7C5E18] shrink-0" />
                              <span>{deg.institution}</span>
                            </span>
                          )}
                          {deg.institution && deg.distinction && (
                            <span aria-hidden="true">·</span>
                          )}
                          {deg.distinction && (
                            <span className="font-semibold text-[#15803D]">
                              {deg.distinction}
                            </span>
                          )}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="pt-2 grid grid-cols-1 md:grid-cols-12 gap-5">
                  <div className="md:col-span-8">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#5E5A52] mb-3">
                      Formación complementaria
                    </h4>
                    <div className="bg-white border border-stone-200/90 rounded-xl divide-y divide-stone-200/70">
                      {COMPLEMENTARY_TRAINING.map((tr) => (
                        <div
                          key={tr.id}
                          className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-[#1A1917]">
                              {tr.title}
                            </p>
                            <p className="text-xs text-[#5E5A52]">{tr.institution}</p>
                          </div>
                          <span className="text-xs font-semibold tabular-nums text-[#7C5E18] shrink-0">
                            {tr.year}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5E5A52] mb-3">
                      <Languages className="w-3.5 h-3.5 text-[#7C5E18]" />
                      <span>Idiomas</span>
                    </h4>
                    <div className="bg-white border border-stone-200/90 rounded-xl divide-y divide-stone-200/70">
                      {LANGUAGES_PROFICIENCY.map((lang) => (
                        <div
                          key={lang.language}
                          className="px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
                        >
                          <span className="font-medium text-[#13244A]">
                            {lang.language}
                          </span>
                          <span className="text-[#5E5A52]">{lang.level}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 04. BECAS, DISTINCIONES Y PUBLICACIONES */}
            {(showAll || activeTab === 'distinciones') && (
              <section aria-labelledby="cv-dist-heading" className="space-y-8">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-5 border-b border-stone-300/80">
                    <h3
                      id="cv-dist-heading"
                      className="font-serif text-xl sm:text-2xl font-medium text-[#13244A]"
                    >
                      04. Becas, distinciones y publicaciones
                    </h3>
                    <span className="text-xs font-medium text-[#5E5A52] tabular-nums">
                      {SCHOLARSHIPS_AND_HONORS.length} becas · {CURRICULUM_PUBLICATIONS.length} obras destacadas
                    </span>
                  </div>

                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5E5A52] mb-3">
                    <FileText className="w-3.5 h-3.5 text-[#7C5E18]" />
                    <span>Publicaciones seleccionadas</span>
                  </h4>
                  <div className="space-y-3 mb-7">
                    {CURRICULUM_PUBLICATIONS.map((pub) => (
                      <article
                        key={pub.id}
                        className="bg-white border border-stone-200/90 rounded-xl p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5E5A52] mb-1.5">
                          <span className="font-semibold tabular-nums text-[#7C5E18]">
                            {pub.year}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#13244A]">{pub.role}</span>
                        </div>
                        <h5 className="font-serif text-base font-medium text-[#1A1917] leading-snug">
                          {pub.title}
                        </h5>
                        <p className="text-xs sm:text-sm text-[#5E5A52] mt-1">
                          {pub.source}
                        </p>
                      </article>
                    ))}
                  </div>

                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5E5A52] mb-3">
                    <Award className="w-3.5 h-3.5 text-[#7C5E18]" />
                    <span>Becas y distinciones</span>
                  </h4>
                  <div className="bg-white border border-stone-200/90 rounded-xl divide-y divide-stone-200/70">
                    {SCHOLARSHIPS_AND_HONORS.map((award) => (
                      <div
                        key={award.id}
                        className="px-4 py-3.5 grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-1 sm:gap-4"
                      >
                        <span className="text-xs font-semibold tabular-nums text-[#7C5E18]">
                          {award.year}
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-[#13244A]">
                            {award.title}
                          </p>
                          <p className="text-xs text-[#5E5A52] mt-0.5">
                            {award.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Modal Footer */}
          <footer className="shrink-0 px-5 sm:px-8 py-3.5 bg-white border-t border-stone-200/90 flex items-center justify-between gap-3">
            <span className="hidden sm:inline text-xs text-[#5E5A52]">
              {professorName} · Currículum académico y profesional
            </span>
            <div className="flex items-center justify-end gap-2.5 w-full sm:w-auto">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-2 text-xs font-medium bg-[#F3EFE6] text-[#13244A] border border-stone-300/70 rounded-lg hover:bg-[#EAE2D0] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Consultar por WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] px-4 py-2 text-xs font-semibold bg-[#13244A] text-white rounded-lg hover:bg-[#1E3A8A] transition-colors cursor-pointer whitespace-nowrap"
              >
                Cerrar
              </button>
            </div>
          </footer>
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
}
