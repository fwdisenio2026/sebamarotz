import { useState } from 'react';
import { MessageCircle, ArrowUpRight, Check } from 'lucide-react';
import { SiteSettings } from '../types';

interface WhatsAppContactSectionProps {
  settings: SiteSettings;
}

export function WhatsAppContactSection({ settings }: WhatsAppContactSectionProps) {
  const topics = settings.consultationTopics.length > 0
    ? settings.consultationTopics
    : ['Consulta de notas y actas', 'Cursadas y cronograma', 'Charlas y seminarios'];

  const [selectedTopic, setSelectedTopic] = useState(topics[0]);
  const [senderName, setSenderName] = useState('');
  const [institutionOrCourse, setInstitutionOrCourse] = useState('');
  const [customNote, setCustomNote] = useState('');

  const activeTopic = topics.includes(selectedTopic) ? selectedTopic : topics[0];

  const cleanDigits = settings.whatsappDigits.replace(/\D/g, '');
  const isPlaceholderNumber = !cleanDigits || cleanDigits.endsWith('0000000');

  const composedMessage = [
    `Hola Lic. Sebastián Marotz, le escribo por el tema: *${activeTopic}*.`,
    senderName.trim() ? `Nombre: ${senderName.trim()}` : null,
    institutionOrCourse.trim() ? `Cátedra / Institución: ${institutionOrCourse.trim()}` : null,
    customNote.trim() ? `Detalle: ${customNote.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappHref = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(composedMessage)}`;

  return (
    <section
      id="contacto"
      className="py-16 sm:py-24 border-t border-stone-200 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-3">
              Contacto Directo
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1917] mb-4">
              Consultas académicas vía WhatsApp
            </h2>
            <p className="text-base text-[#5E5A52] leading-relaxed mb-6">
              Selecciona el motivo de tu mensaje para preparar una consulta ordenada. El enlace abrirá WhatsApp con el asunto y tus datos ya estructurados.
            </p>

            <div className="border-t border-stone-200 pt-5 space-y-3 text-sm text-[#5E5A52]">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium text-[#1A1917]">Estudiantes de grado y posgrado</span>
                <span className="font-mono text-xs tabular-nums">UNLP · ISALUD · UNAJ</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium text-[#1A1917]">Invitaciones y charlas</span>
                <span className="font-mono text-xs">Seminarios / Jornadas</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium text-[#1A1917]">Dirección de tesis e investigación</span>
                <span className="font-mono text-xs">Economía de la Salud</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Topic Selector & Builder */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8">
            <div className="mb-6">
              <label className="block text-xs font-mono uppercase tracking-widest text-[#5E5A52] mb-3">
                1. Selecciona el tema de consulta
              </label>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Temas de consulta">
                {topics.map((topic) => {
                  const selected = activeTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedTopic(topic)}
                      className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-lg border transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                          : 'bg-[#F8F6F1] text-[#1A1917] border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{topic}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label
                  htmlFor="wa-sender-name"
                  className="block text-xs font-medium text-[#1A1917] mb-1.5"
                >
                  Tu nombre y apellido
                </label>
                <input
                  id="wa-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ej. María Laura Gómez"
                  maxLength={80}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label
                  htmlFor="wa-course"
                  className="block text-xs font-medium text-[#1A1917] mb-1.5"
                >
                  Cátedra, institución o evento
                </label>
                <input
                  id="wa-course"
                  type="text"
                  value={institutionOrCourse}
                  onChange={(e) => setInstitutionOrCourse(e.target.value)}
                  placeholder="Ej. Maestría Salud Pública - UNLP"
                  maxLength={100}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div className="mb-5">
              <label
                htmlFor="wa-note"
                className="block text-xs font-medium text-[#1A1917] mb-1.5"
              >
                Mensaje breve (opcional)
              </label>
              <textarea
                id="wa-note"
                rows={3}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Escribe brevemente tu duda sobre notas, cursada, bibliografía o invitación..."
                maxLength={400}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-stone-200 rounded-lg text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A] resize-none"
              />
            </div>

            {/* Live Message Preview */}
            <div className="mb-6 p-4 bg-[#F8F6F1] border border-stone-200 rounded-xl">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#5E5A52] mb-1.5">
                Vista previa del mensaje
              </p>
              <p className="text-xs sm:text-sm text-[#292524] whitespace-pre-line leading-relaxed">
                {composedMessage}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-3 text-sm font-semibold bg-[#15803D] text-white rounded-xl hover:bg-[#166534] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Enviar consulta por WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </a>

              {isPlaceholderNumber && (
                <p className="text-xs text-[#854D0E]">
                  Número de WhatsApp editable desde Gestión docente.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
