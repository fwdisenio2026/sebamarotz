import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import {
  IconAlumnos,
  IconContacto,
  IconPublicaciones,
  IconSitios,
  IconTrayectoria,
} from './NavIcons';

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
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 110);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    {
      id: 'publicaciones',
      label: 'Publicaciones',
      mobileLabel: 'Artículos',
      Icon: IconPublicaciones,
    },
    {
      id: 'alumnos',
      label: 'Alumnos',
      mobileLabel: 'Alumnos',
      Icon: IconAlumnos,
    },
    {
      id: 'trayectoria',
      label: 'Trayectoria',
      mobileLabel: 'Trayectoria',
      Icon: IconTrayectoria,
    },
    {
      id: 'sitios',
      label: 'Sitios de interés',
      mobileLabel: 'Sitios',
      Icon: IconSitios,
    },
    {
      id: 'contacto',
      label: 'Contacto',
      mobileLabel: 'Contacto',
      Icon: IconContacto,
    },
  ] as const;

  const hideDesktopHeader = activeView === 'blog' && isScrolled;

  return (
    <>
      {/* TOP HEADER — Deep Academic Navy with Subtle White & Dark Gold Alternation */}
      <header
        className={`sticky top-0 z-40 bg-[#0F1E3E]/96 backdrop-blur-md border-b border-[#B6913E]/45 shadow-[0_4px_20px_rgba(9,18,38,0.22)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hideDesktopHeader
            ? 'md:-translate-y-5 md:opacity-0 md:pointer-events-none'
            : 'md:translate-y-0 md:opacity-100'
        }`}
      >
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 h-13 md:h-[76px] flex items-center justify-center md:justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Wordmark (Centered on mobile, left-aligned on desktop) */}
          <button
            type="button"
            onClick={() => onSelectSection('inicio')}
            className="font-serif text-lg md:text-[23px] font-semibold tracking-tight text-[#F8F6F1] whitespace-nowrap shrink-0 hover:scale-[1.03] active:scale-[0.99] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C875]"
          >
            <span className="text-[#D4AF5A] font-medium">Lic.</span>{' '}
            <span>Sebastián Marotz</span>
          </button>

          {/* Zone 2: 5 Single-line Nav Links with Scale Hover & Subtle Dark Gold Accent */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-semibold text-[#D6DFEF]"
          >
            {navItems.map((item) => {
              const isActive = activeView === 'blog' && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 origin-center transition-all duration-150 hover:scale-[1.07] hover:text-[#F4D584] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C875] ${
                    isActive ? 'text-[#F4D584]' : ''
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#D4AF5A]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Contextual Exit / Signed-in Shortcut only when active */}
          {(activeView === 'admin' || isSignedIn) && (
            <div className="flex items-center shrink-0 absolute right-4 md:static">
              {activeView === 'admin' ? (
                <button
                  type="button"
                  onClick={onToggleAdmin}
                  className="min-h-[38px] md:min-h-[40px] px-3.5 md:px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#D4AF5A]/60 bg-[#1B3162] text-[#F8F6F1] hover:bg-[#243E78] hover:scale-[1.04] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Volver al blog
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onToggleAdmin}
                  className="min-h-[34px] md:min-h-[36px] px-3 md:px-3.5 py-1.5 text-xs font-semibold rounded-xl border border-[#B6913E]/55 text-[#E6C875] hover:bg-[#1B3162] hover:scale-[1.04] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Panel docente
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* FLOATING RIGHT-EDGE CIRCULAR ICON RAIL — Lowered & subtly translucent until approached */}
      <aside
        aria-label="Navegación rápida flotante"
        aria-hidden={!hideDesktopHeader}
        className={`hidden md:flex fixed right-4 lg:right-6 top-[64%] -translate-y-1/2 z-40 p-3 -m-3 flex-col items-center gap-3 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hideDesktopHeader
            ? 'opacity-80 hover:opacity-100 focus-within:opacity-100 translate-x-0'
            : 'opacity-0 translate-x-3 pointer-events-none'
        }`}
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const IconComponent = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              tabIndex={hideDesktopHeader ? 0 : -1}
              aria-label={item.label}
              className={`group relative w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-150 hover:scale-110 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13244A] ${
                isActive
                  ? 'bg-[#13244A] text-[#F8F6F1] border-[#B6913E] ring-2 ring-[#9A7B2C]/35 shadow-md scale-105'
                  : 'bg-[#F8F6F1]/95 backdrop-blur-md text-[#13244A] border-stone-300/90 hover:bg-[#13244A] hover:text-[#F8F6F1] hover:border-[#B6913E] shadow-md'
              }`}
            >
              <IconComponent className="w-5 h-5" active={isActive} />
              <span className="pointer-events-none absolute right-14 px-3 py-1.5 rounded-lg bg-[#0F1E3E] text-[#F8F6F1] border border-[#B6913E]/55 text-xs font-semibold whitespace-nowrap opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150 shadow-md">
                {item.label}
              </span>
            </button>
          );
        })}

        <div className="w-6 h-px bg-[#9A7B2C]/45 my-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onSelectSection('inicio')}
          tabIndex={hideDesktopHeader ? 0 : -1}
          aria-label="Volver al inicio"
          className="group relative w-10 h-10 rounded-full bg-white/95 backdrop-blur-md text-[#5E5A52] border border-stone-300/80 hover:bg-[#13244A] hover:text-[#F4D584] hover:border-[#B6913E] hover:scale-110 active:scale-95 transition-all duration-150 flex items-center justify-center shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13244A]"
        >
          <ArrowUp className="w-4 h-4" />
          <span className="pointer-events-none absolute right-12 px-2.5 py-1 rounded-lg bg-[#0F1E3E] text-[#F8F6F1] border border-[#B6913E]/55 text-xs font-medium whitespace-nowrap opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-md">
            Arriba
          </span>
        </button>
      </aside>

      {/* MOBILE APP BOTTOM THUMB-ZONE NAVIGATION */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[62px] bg-[#0F1E3E]/[0.98] backdrop-blur-md border-t border-[#B6913E]/45 shadow-[0_-4px_20px_rgba(9,18,38,0.24)] grid grid-cols-5 items-stretch px-0.5"
      >
        {navItems.map((item) => {
          const isActive =
            activeView === 'blog' &&
            (activeSection === item.id ||
              (item.id === 'publicaciones' && activeSection === 'inicio'));
          const IconComponent = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-all duration-150 active:scale-95 cursor-pointer ${
                isActive ? 'text-[#F4D584]' : 'text-[#C9D7F8]/80 hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-9 h-[3px] rounded-b-full bg-[#D4AF5A]"
                />
              )}
              <IconComponent
                className={`w-[22px] h-[22px] transition-transform duration-150 ${
                  isActive ? 'scale-110 -translate-y-0.5' : ''
                }`}
                active={isActive}
              />
              <span
                className={`text-[10.5px] sm:text-[11px] whitespace-nowrap tracking-tight ${
                  isActive ? 'font-bold text-[#F4D584]' : 'font-medium'
                }`}
              >
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

