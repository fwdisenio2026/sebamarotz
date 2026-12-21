import React from 'react';

interface IconProps {
  className?: string;
  active?: boolean;
}

/**
 * Publicaciones: Monografía académica y página de revista con detalle de marcador dorado.
 */
export function IconPublicaciones({ className = 'w-5 h-5', active = false }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 4.75C5 3.78 5.78 3 6.75 3H15.5L19 6.5V19.25C19 20.22 18.22 21 17.25 21H6.75C5.78 21 5 20.22 5 19.25V4.75Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M15 3V7H19"
        stroke={active ? '#D4AF5A' : '#9A7B2C'}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 11.25H15.5M8.5 14.5H15.5M8.5 17.5H12.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M8.5 7.5H11.5"
        stroke={active ? '#D4AF5A' : '#9A7B2C'}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Trayectoria: Birrete y columna académica institucional con insignia dorada.
 */
export function IconTrayectoria({ className = 'w-5 h-5', active = false }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 4L3 8.5L12 13L21 8.5L12 4Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.5V15.5C6.5 17.2 8.96 18.75 12 18.75C15.04 18.75 17.5 17.2 17.5 15.5V10.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 9.2V15"
        stroke={active ? '#D4AF5A' : '#9A7B2C'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle
        cx="20"
        cy="16.5"
        r="1.3"
        fill={active ? '#D4AF5A' : '#9A7B2C'}
      />
    </svg>
  );
}

/**
 * Sitios de interés: Globo cartográfico y meridiano de biblioteca externa.
 */
export function IconSitios({ className = 'w-5 h-5', active = false }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="8.75"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="4"
        ry="8.75"
        stroke={active ? '#D4AF5A' : '#9A7B2C'}
        strokeWidth="1.65"
      />
      <path
        d="M3.75 9.5H20.25M3.75 14.5H20.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Contacto: Correspondencia directa / diálogo académico con acento dorado.
 */
export function IconContacto({ className = 'w-5 h-5', active = false }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4.5 6.75C4.5 5.23 5.73 4 7.25 4H16.75C18.27 4 19.5 5.23 19.5 6.75V14.25C19.5 15.77 18.27 17 16.75 17H9.5L5.25 20.25V17H7.25C5.73 17 4.5 15.77 4.5 14.25V6.75Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 9.25H15.5M8.5 12.25H13"
        stroke={active ? '#D4AF5A' : '#9A7B2C'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Alumnos: Cuaderno de cursada / aula virtual con marcador dorado.
 */
export function IconAlumnos({ className = 'w-5 h-5', active = false }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4.5 5.5C4.5 4.4 5.4 3.5 6.5 3.5H12V20.5H6.5C5.4 20.5 4.5 19.6 4.5 18.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 5.5C19.5 4.4 18.6 3.5 17.5 3.5H12V20.5H17.5C18.6 20.5 19.5 19.6 19.5 18.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 8H9.8M7.5 11.2H9.8M14.2 8H16.5M14.2 11.2H16.5"
        stroke={active ? '#D4AF5A' : '#9A7B2C'}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14.2 14.5H16.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
