import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  MessageCircle,
  PlayCircle,
  Presentation,
  Search,
  X,
} from 'lucide-react';
import { MaterialType, StudentCourse, StudentMaterial } from '../types';
import { MATERIAL_TYPES, STUDENT_COURSES } from '../utils/validation';
import { formatAcademicDate } from '../utils/editorial';
import { IconAlumnos } from './NavIcons';

interface StudentsSectionProps {
  materials: StudentMaterial[];
  whatsappDigits: string;
  isAdmin: boolean;
  onOpenAdminAlumnos: () => void;
}

const COURSE_DESCRIPTIONS: Record<StudentCourse, string> = {
  ISALUD: 'Maestría en Economía y Gestión de la Salud · Especialización en Administración Hospitalaria',
  UNAJ: 'Carrera de Enfermería · Gestión y Administración Sanitaria',
  'Colegio de Médicos IV': 'Posgrado en Administración Hospitalaria · Economía de la Salud',
  'Seminarios y Posgrado': 'UNLP, talleres aplicados, jornadas académicas y material complementario',
};

function getMaterialTone(type: MaterialType): {
  iconBox: string;
  label: string;
  cta: string;
} {
  switch (type) {
    case 'Apunte / PDF':
      return {
        iconBox: 'bg-[#EEF2FB] text-[#1E3A8A] border-[#1E3A8A]/20',
        label: 'text-[#1E3A8A]',
        cta: 'bg-[#13244A] text-white hover:bg-[#1E3A8A] border-[#13244A]',
      };
    case 'Presentación':
      return {
        iconBox: 'bg-[#FAF4E4] text-[#7C5E18] border-[#9A7B2C]/25',
        label: 'text-[#7C5E18]',
        cta: 'bg-[#7C5E18] text-white hover:bg-[#664D13] border-[#7C5E18]',
      };
    case 'Trabajo Práctico':
      return {
        iconBox: 'bg-[#F8EEEB] text-[#7A2F22] border-[#9A3412]/20',
        label: 'text-[#7A2F22]',
        cta: 'bg-[#7C2D12] text-white hover:bg-[#65240E] border-[#7C2D12]',
      };
    case 'Bibliografía':
      return {
        iconBox: 'bg-[#F2EEF8] text-[#4C3268] border-[#5B3E7A]/20',
        label: 'text-[#4C3268]',
        cta: 'bg-[#4C3268] text-white hover:bg-[#3C2654] border-[#4C3268]',
      };
    case 'Clase Grabada':
      return {
        iconBox: 'bg-[#E9F1FA] text-[#1D4E89] border-[#1D4E89]/20',
        label: 'text-[#1D4E89]',
        cta: 'bg-[#1D4E89] text-white hover:bg-[#163C6B] border-[#1D4E89]',
      };
    case 'Planilla / Datos':
      return {
        iconBox: 'bg-[#E9F4F2] text-[#0F524D] border-[#0F766E]/22',
        label: 'text-[#0F524D]',
        cta: 'bg-[#115E59] text-white hover:bg-[#0D4A46] border-[#115E59]',
      };
  }
}

function MaterialTypeIcon({
  type,
  className = 'w-4 h-4',
}: {
  type: MaterialType;
  className?: string;
}) {
  switch (type) {
    case 'Apunte / PDF':
      return <FileText className={className} />;
    case 'Presentación':
      return <Presentation className={className} />;
    case 'Trabajo Práctico':
      return <ClipboardList className={className} />;
    case 'Bibliografía':
      return <BookOpen className={className} />;
    case 'Clase Grabada':
      return <PlayCircle className={className} />;
    case 'Planilla / Datos':
      return <FileSpreadsheet className={className} />;
  }
}

function extractDomain(url?: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function renderFormattedNotes(raw: string) {
  const blocks = raw.split(/\n\n+/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, idx) => {
    if (block.startsWith('## ')) {
      return (
        <h4
          key={idx}
          className="font-serif text-lg sm:text-xl font-medium text-[#13244A] pt-3 pb-1 border-b border-stone-200/90"
        >
          {block.replace(/^##\s+/, '')}
        </h4>
      );
    }
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isNumberedList = lines.length > 0 && lines.every((l) => /^\d+\.\s+/.test(l));
    if (isNumberedList) {
      return (
        <ol key={idx} className="space-y-2 pl-5 list-decimal text-sm sm:text-[15px] text-[#2C2A26] leading-relaxed">
          {lines.map((item, i) => (
            <li key={i}>{item.replace(/^\d+\.\s+/, '')}</li>
          ))}
        </ol>
      );
    }
    const isBulletList = lines.length > 0 && lines.every((l) => /^[-*]\s+/.test(l));
    if (isBulletList) {
      return (
        <ul key={idx} className="space-y-2 pl-5 list-disc text-sm sm:text-[15px] text-[#2C2A26] leading-relaxed">
          {lines.map((item, i) => (
            <li key={i}>{item.replace(/^[-*]\s+/, '')}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="text-sm sm:text-[15px] text-[#2C2A26] leading-relaxed whitespace-pre-line">
        {block}
      </p>
    );
  });
}

export function StudentsSection({
  materials,
  whatsappDigits,
  isAdmin,
  onOpenAdminAlumnos,
}: StudentsSectionProps) {
  const [selectedCourse, setSelectedCourse] = useState<'Todas' | StudentCourse>('Todas');
  const [selectedType, setSelectedType] = useState<'Todos' | MaterialType>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [openMaterial, setOpenMaterial] = useState<StudentMaterial | null>(null);

  useEffect(() => {
    if (!openMaterial) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMaterial(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [openMaterial]);

  const courseCounts = useMemo(() => {
    const map = new Map<StudentCourse, number>();
    for (const m of materials) {
      map.set(m.course, (map.get(m.course) || 0) + 1);
    }
    return map;
  }, [materials]);

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return materials.filter((item) => {
      if (selectedCourse !== 'Todas' && item.course !== selectedCourse) return false;
      if (selectedType !== 'Todos' && item.materialType !== selectedType) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.subject || '').toLowerCase().includes(q) ||
        (item.unitLabel || '').toLowerCase().includes(q) ||
        item.course.toLowerCase().includes(q) ||
        item.materialType.toLowerCase().includes(q)
      );
    });
  }, [materials, selectedCourse, selectedType, searchQuery]);

  const hasFilters =
    selectedCourse !== 'Todas' || selectedType !== 'Todos' || searchQuery.trim() !== '';

  const buildWhatsappInquiryUrl = (mat: StudentMaterial) => {
    const cleanDigits = whatsappDigits.replace(/\D/g, '') || '5492210000000';
    const msg = `Hola Lic. Marotz, le escribo como alumno/a de ${mat.course} para hacer una consulta sobre el material "${mat.title}".`;
    return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <section
      id="alumnos"
      className="py-12 sm:py-24 bg-[#F2F4F8] border-t border-stone-300/75 scroll-mt-14 md:scroll-mt-4"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-6 sm:pb-8 border-b border-stone-300/80">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7C5E18] mb-2">
              <IconAlumnos className="w-4 h-4 text-[#13244A] shrink-0" />
              <span>Espacio para Alumnos</span>
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight text-[#13244A]">
              Material de cursada y aula virtual
            </h2>
            <p className="text-sm text-[#4A4741] mt-2.5 leading-relaxed max-w-xl">
              Accede a apuntes, presentaciones, trabajos prácticos, bibliografía y planillas de cada cátedra, ordenados por institución y unidad.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdminAlumnos}
                className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold bg-[#13244A] text-white border border-[#B6913E]/60 rounded-xl hover:bg-[#1E3A8A] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Cargar material</span>
                <ArrowUpRight className="w-4 h-4 text-[#F4D584]" />
              </button>
            )}
          </div>
        </div>

        {/* Course Selector Tabs */}
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCourse('Todas')}
            className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-all duration-150 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              selectedCourse === 'Todas'
                ? 'bg-[#13244A] text-white border-[#B6913E] shadow-xs'
                : 'bg-white text-[#4A4741] border-stone-300/80 hover:border-[#13244A] hover:text-[#13244A]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>Todas las cátedras</span>
            <span
              className={`tabular-nums text-xs ${
                selectedCourse === 'Todas' ? 'text-[#F4D584]' : 'text-[#5E5A52]'
              }`}
            >
              {materials.length}
            </span>
          </button>

          {STUDENT_COURSES.map((course) => {
            const count = courseCounts.get(course) || 0;
            const active = selectedCourse === course;
            return (
              <button
                key={course}
                type="button"
                onClick={() => setSelectedCourse(course)}
                className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-all duration-150 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#13244A] text-white border-[#B6913E] shadow-xs'
                    : 'bg-white text-[#4A4741] border-stone-300/80 hover:border-[#13244A] hover:text-[#13244A]'
                }`}
              >
                <GraduationCap
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active ? 'text-[#F4D584]' : 'text-[#7C5E18]'
                  }`}
                />
                <span>{course}</span>
                <span
                  className={`tabular-nums text-xs ${
                    active ? 'text-[#F4D584]' : 'text-[#5E5A52]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Course Context Strip + Search & Type Filter */}
        <div className="mt-4 sm:mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="text-xs text-[#5E5A52] min-h-[20px]">
            {selectedCourse !== 'Todas' ? (
              <span>
                <strong className="font-semibold text-[#13244A]">{selectedCourse}:</strong>{' '}
                {COURSE_DESCRIPTIONS[selectedCourse]}
              </span>
            ) : (
              <span>
                Mostrando{' '}
                <strong className="font-semibold text-[#13244A] tabular-nums">
                  {filteredMaterials.length}
                </strong>{' '}
                {filteredMaterials.length === 1 ? 'material disponible' : 'materiales disponibles'}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#5E5A52] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar material o unidad..."
                aria-label="Buscar material de cursada"
                className="w-full min-h-[40px] pl-9 pr-8 text-xs sm:text-sm bg-white border border-stone-300/80 rounded-xl text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#13244A]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#1A1917] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as 'Todos' | MaterialType)}
              aria-label="Filtrar por tipo de material"
              className="min-h-[40px] px-3 py-2 text-xs sm:text-sm bg-white border border-stone-300/80 rounded-xl text-[#1A1917] focus:outline-none focus:border-[#13244A] cursor-pointer"
            >
              <option value="Todos">Todos los formatos</option>
              {MATERIAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Materials Grid / Empty State */}
        <div className="mt-6 sm:mt-8">
          {filteredMaterials.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-12 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#F2F4F8] text-[#13244A] mx-auto flex items-center justify-center mb-3">
                <IconAlumnos className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-[#13244A] mb-1.5">
                {materials.length === 0
                  ? 'Aún no hay materiales publicados'
                  : 'No encontramos materiales con esos filtros'}
              </h3>
              <p className="text-sm text-[#5E5A52] max-w-md mx-auto mb-5">
                {materials.length === 0
                  ? 'Los apuntes, presentaciones y trabajos prácticos de la cursada aparecerán aquí cuando el docente los publique.'
                  : 'Prueba seleccionando otra cátedra, formato o limpiando la búsqueda.'}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCourse('Todas');
                    setSelectedType('Todos');
                    setSearchQuery('');
                  }}
                  className="min-h-[42px] px-5 py-2 text-xs sm:text-sm font-semibold bg-[#13244A] text-white rounded-xl hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                >
                  Ver todos los materiales
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {filteredMaterials.map((mat) => {
                const tone = getMaterialTone(mat.materialType);
                const hasUrl = Boolean(mat.resourceUrl && mat.resourceUrl.trim());
                const hasNotes = Boolean(mat.notes && mat.notes.trim());
                const domain = extractDomain(mat.resourceUrl);

                return (
                  <article
                    key={mat.id}
                    className="group bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#13244A]/35 hover:shadow-[0_10px_28px_rgba(19,36,74,0.08)] transition-all duration-200"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${tone.iconBox}`}
                      >
                        <MaterialTypeIcon type={mat.materialType} className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* Unboxed quiet metadata line */}
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] text-[#5E5A52] mb-1">
                          <span className={`font-semibold ${tone.label}`}>
                            {mat.materialType}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#13244A]">{mat.course}</span>
                          {mat.unitLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{mat.unitLabel}</span>
                            </>
                          )}
                          {mat.academicTerm && (
                            <>
                              <span aria-hidden="true" className="hidden sm:inline">·</span>
                              <span className="hidden sm:inline tabular-nums">{mat.academicTerm}</span>
                            </>
                          )}
                        </div>

                        <h3 className="font-serif text-lg sm:text-[19px] font-medium text-[#1A1917] leading-snug group-hover:text-[#13244A] transition-colors">
                          {mat.title}
                        </h3>

                        {mat.subject && (
                          <p className="text-xs font-medium text-[#6C675E] mt-1">
                            {mat.subject}
                          </p>
                        )}

                        <p className="text-xs sm:text-sm text-[#5E5A52] leading-relaxed mt-2 line-clamp-3">
                          {mat.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#5E5A52] tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#7C5E18] shrink-0" />
                        <span>{formatAcademicDate(mat.publishedAt)}</span>
                        {domain && (
                          <>
                            <span aria-hidden="true" className="hidden sm:inline">·</span>
                            <span className="hidden sm:inline truncate max-w-[140px]">{domain}</span>
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-2 shrink-0">
                        {(hasNotes || !hasUrl) && (
                          <button
                            type="button"
                            onClick={() => setOpenMaterial(mat)}
                            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                              hasUrl
                                ? 'bg-[#F6F4EF] text-[#13244A] border-stone-300/80 hover:bg-[#EAE5DA]'
                                : tone.cta
                            }`}
                          >
                            <BookOpen className="w-3.5 h-3.5 shrink-0" />
                            <span>{hasUrl ? 'Ver guía' : 'Ver consigna'}</span>
                          </button>
                        )}

                        {hasUrl && (
                          <a
                            href={mat.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${tone.cta}`}
                          >
                            <span>Abrir material</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Student Material Detail & Reading Modal */}
      <AnimatePresence>
        {openMaterial && (() => {
          const tone = getMaterialTone(openMaterial.materialType);
          const hasUrl = Boolean(openMaterial.resourceUrl && openMaterial.resourceUrl.trim());
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B1732]/65 backdrop-blur-xs"
              onClick={() => setOpenMaterial(null)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="student-material-modal-title"
            >
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl max-h-[88vh] bg-[#FAF9F6] border border-stone-300 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              >
                {/* Modal Header */}
                <div className="px-5 sm:px-7 py-4 bg-[#13244A] border-b-2 border-[#B6913E]/70 text-white flex items-center justify-between gap-4 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MaterialTypeIcon
                      type={openMaterial.materialType}
                      className="w-4 h-4 text-[#F4D584] shrink-0"
                    />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#E6C875] truncate">
                      {openMaterial.course}
                      {openMaterial.unitLabel ? ` · ${openMaterial.unitLabel}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenMaterial(null)}
                    aria-label="Cerrar material"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 sm:py-7 space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5E5A52] mb-2">
                      <span className={`font-semibold ${tone.label}`}>
                        {openMaterial.materialType}
                      </span>
                      {openMaterial.subject && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{openMaterial.subject}</span>
                        </>
                      )}
                      {openMaterial.academicTerm && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{openMaterial.academicTerm}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatAcademicDate(openMaterial.publishedAt)}
                      </span>
                    </div>

                    <h3
                      id="student-material-modal-title"
                      className="font-serif text-2xl sm:text-[28px] font-medium leading-tight text-[#13244A]"
                    >
                      {openMaterial.title}
                    </h3>
                    <p className="text-sm text-[#4A4741] leading-relaxed mt-3">
                      {openMaterial.description}
                    </p>
                  </div>

                  {openMaterial.notes && openMaterial.notes.trim() && (
                    <div className="pt-4 border-t border-stone-200 space-y-3">
                      {renderFormattedNotes(openMaterial.notes)}
                    </div>
                  )}
                </div>

                {/* Modal Footer Actions */}
                <div className="px-5 sm:px-8 py-4 bg-white border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <a
                    href={buildWhatsappInquiryUrl(openMaterial)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 py-2 text-xs font-semibold text-[#13244A] bg-[#F2F4F8] border border-stone-300/80 rounded-xl hover:bg-[#E5EAF2] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#15803D] shrink-0" />
                    <span>Consultar por WhatsApp</span>
                  </a>

                  {hasUrl && (
                    <a
                      href={openMaterial.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`min-h-[42px] px-5 py-2 text-xs font-semibold rounded-xl border transition-colors inline-flex items-center gap-2 whitespace-nowrap ${tone.cta}`}
                    >
                      <span>Abrir / Descargar material</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  )}
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </section>
  );
}
