import { BookOpen, Globe, MessageCircle, SlidersHorizontal } from 'lucide-react';

export type AppView = 'blog' | 'admin';

interface NavbarProps {
  activeView: AppView;
  activeSection: string;
  isSignedIn: boolean;
  onSelectSection: (sectionId: string) => void;
  onToggleAdmin: () => void;
}

export function Navbar({
  activeView,
  activeSection,
  isSignedIn,
  onSelectSection,
  onToggleAdmin,
}: NavbarProps) {
  const navItems = [
    { id: 'publicaciones', label: 'Publicaciones' },
    { id: 'trayectoria', label: 'Trayectoria' },
    { id: 'sitios', label: 'Sitios de interés' },
    { id: 'contacto', label: 'Contacto' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F8F6F1]/92 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => onSelectSection('inicio')}
            className="font-serif text-lg md:text-xl font-semibold tracking-tight text-[#1A1917] whitespace-nowrap shrink-0 hover:text-[#1E3A8A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
          >
            Lic. Sebastián Marotz
          </button>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E5A52]"
          >
            {navItems.map((item) => {
              const isActive = activeView === 'blog' && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] ${
                    isActive
                      ? 'text-[#1E3A8A]'
                      : 'hover:text-[#1A1917]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#1E3A8A]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onToggleAdmin}
              className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
                activeView === 'admin'
                  ? 'bg-[#1A1917] text-white hover:bg-stone-800'
                  : 'bg-[#1E3A8A] text-white hover:bg-[#172E6E]'
              }`}
            >
              {activeView === 'admin'
                ? 'Volver al blog'
                : isSignedIn
                  ? 'Panel docente'
                  : 'Gestión'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb-Zone Navigation (<= 56px height) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#F8F6F1]/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-4 items-center px-1"
      >
        <button
          type="button"
          onClick={() => onSelectSection('publicaciones')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'blog' && (activeSection === 'publicaciones' || activeSection === 'inicio')
              ? 'text-[#1E3A8A]'
              : 'text-[#5E5A52]'
          }`}
        >
          <BookOpen className="w-4 h-4" strokeWidth={1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">Artículos</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('sitios')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'blog' && activeSection === 'sitios'
              ? 'text-[#1E3A8A]'
              : 'text-[#5E5A52]'
          }`}
        >
          <Globe className="w-4 h-4" strokeWidth={1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">Sitios</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('contacto')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'blog' && activeSection === 'contacto'
              ? 'text-[#1E3A8A]'
              : 'text-[#5E5A52]'
          }`}
        >
          <MessageCircle className="w-4 h-4" strokeWidth={1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">Contacto</span>
        </button>

        <button
          type="button"
          onClick={onToggleAdmin}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'admin' ? 'text-[#1E3A8A]' : 'text-[#5E5A52]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" strokeWidth={1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">Gestión</span>
        </button>
      </nav>
    </>
  );
}
