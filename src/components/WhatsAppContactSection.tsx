import { useState } from 'react';
import { ArrowUpRight, ChevronDown, MessageCircle } from 'lucide-react';
import { SiteSettings } from '../types';
import { IconContacto } from './NavIcons';

interface WhatsAppContactSectionProps {
  settings: SiteSettings;
}

export function WhatsAppContactSection({ settings }: WhatsAppContactSectionProps) {
  const topics =
    settings.consultationTopics.length > 0
      ? settings.consultationTopics
      : ['Consulta de notas y actas', 'Cursadas y cronograma', 'Charlas y seminarios'];

  const [selectedTopic, setSelectedTopic] = useState(topics[0]);
  const [senderName, setSenderName] = useState('');
  const [customNote, setCustomNote] = useState('');

  const activeTopic = topics.includes(selectedTopic) ? selectedTopic : topics[0];

  const cleanDigits = settings.whatsappDigits.replace(/\D/g, '');

  const composedMessage = [
    `Hola Lic. Sebastián Marotz, le escribo por: ${activeTopic}.`,
    senderName.trim() ? `Nombre: ${senderName.trim()}` : null,
    customNote.trim() ? `Consulta: ${customNote.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappHref = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(composedMessage)}`;

  return (
    <section
      id="contacto"
      className="py-8 sm:py-14 bg-[#F8F6F1] border-t border-stone-200 scroll-mt-14 md:scroll-mt-4"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
          {/* Compact Intro Column */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7C5E18] mb-1.5 sm:mb-2">
              <IconContacto className="w-4 h-4 text-[#13244A] shrink-0" />
              <span>Contacto Directo</span>
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#13244A] mb-2">
              Consultas por WhatsApp
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5A52] leading-relaxed">
              Elige el motivo, escribe un breve mensaje si lo necesitas y abre la conversación directa con el docente.
            </p>
          </div>

          {/* Streamlined Compact Form Card */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label
                  htmlFor="wa-topic"
                  className="block text-xs font-semibold text-[#13244A] mb-1"
                >
                  Motivo de consulta
                </label>
                <div className="relative">
                  <select
                    id="wa-topic"
                    value={activeTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="w-full min-h-[42px] pl-3 pr-9 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-xl text-[#1A1917] appearance-none focus:outline-none focus:border-[#13244A] cursor-pointer"
                  >
                    {topics.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#5E5A52] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="wa-sender-name"
                  className="block text-xs font-semibold text-[#13244A] mb-1"
                >
                  Tu nombre
                </label>
                <input
                  id="wa-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ej. Laura Gómez"
                  maxLength={80}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-xl text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#13244A]"
                />
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="wa-note"
                className="block text-xs font-semibold text-[#13244A] mb-1"
              >
                Mensaje o cátedra (opcional)
              </label>
              <textarea
                id="wa-note"
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Breve consulta, materia o institución..."
                maxLength={320}
                className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-stone-200 rounded-xl text-[#1A1917] placeholder:text-stone-400 focus:outline-none focus:border-[#13244A] resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 text-sm font-semibold bg-[#15803D] text-white rounded-xl hover:bg-[#166534] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Enviar por WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
