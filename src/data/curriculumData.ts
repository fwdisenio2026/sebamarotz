export interface CareerMilestone {
  id: string;
  period: string;
  isCurrent?: boolean;
  institution: string;
  role: string;
  highlights: string[];
}

export interface TeachingPosition {
  id: string;
  period: string;
  isCurrent?: boolean;
  institution: string;
  role: string;
  courses: string[];
}

export interface AcademicDegree {
  id: string;
  year: string;
  title: string;
  institution?: string;
  distinction?: string;
}

export interface AcademicPublicationRef {
  id: string;
  year: string;
  title: string;
  source: string;
  role: string;
}

export interface ScholarshipAward {
  id: string;
  year: string;
  title: string;
  detail: string;
}

export interface ComplementaryTraining {
  id: string;
  year: string;
  title: string;
  institution: string;
}

export const CAREER_MILESTONES: CareerMilestone[] = [
  {
    id: 'el-cruce-actual',
    period: '2017 – Actualidad',
    isCurrent: true,
    institution: 'Hospital El Cruce — S.A.M.I.C.',
    role: 'Área de Investigaciones Económicas y Gestión Traslacional',
    highlights: [
      'Profesional del Área de Investigaciones Económicas (2021 – actualidad)',
      'Director del proyecto multicéntrico sobre accesibilidad a tratamientos para ERCT en Argentina — Becas Salud Investiga (2023 – 2024)',
      'Integrante de la Comisión de Pre-adjudicación (2020 – 2021)',
      'Responsable Administrativo del CEMET — Centro de Medicina Traslacional (2017 – 2020)',
    ],
  },
  {
    id: 'haiti-2024',
    period: '2024',
    institution: 'Consultoría Internacional — NPH, Hospital Saint Damien, Haití',
    role: 'Consultor en Economía y Gestión Hospitalaria',
    highlights: ['Análisis de costos y mejora en la gestión hospitalaria'],
  },
  {
    id: 'unlz-bid-2022',
    period: '2022',
    institution: 'UNLZ — Proyecto BID 5032/OC-AR',
    role: 'Director de Proyecto',
    highlights: [
      'Planes de Acción para el Fortalecimiento del Recupero de Costos Jurisdiccionales en establecimientos públicos (PAIRec)',
    ],
  },
  {
    id: 'cfi-2019',
    period: '2019',
    institution: 'CFI — Consejo Federal de Inversiones',
    role: 'Coordinador Técnico',
    highlights: [
      'Alternativas para el financiamiento del sistema de salud en municipios de la Provincia de Buenos Aires',
    ],
  },
  {
    id: 'cuenca-alta-2017',
    period: '2017',
    institution: 'Hospital en Red «Cuenca Alta» Cañuelas — S.A.M.I.C.',
    role: 'Director de Administración y Operaciones — puesta en funcionamiento',
    highlights: [
      'Planificación del organigrama, presupuesto y reglamentos institucionales',
      'Incorporación del hospital al IPS',
    ],
  },
  {
    id: 'el-cruce-auditoria',
    period: '2010 – 2017',
    institution: 'Hospital El Cruce — S.A.M.I.C.',
    role: 'Jefe de Auditoría Institucional',
    highlights: [
      'Conducción del área de auditoría en un hospital de alta complejidad',
    ],
  },
  {
    id: 'msal-nacion-2010',
    period: '2010 – 2012',
    institution: 'Ministerio de Salud de la Nación',
    role: 'Dirección de Economía de la Salud',
    highlights: [
      'Análisis económico y técnico en políticas públicas sanitarias de alcance nacional',
    ],
  },
  {
    id: 'banco-mundial-2010',
    period: '2010',
    institution: 'Banco Mundial',
    role: 'Consultor',
    highlights: [
      'Análisis de modelos de asignación de financiamiento a provincias y propuesta de Fondo Compensatorio Federal',
    ],
  },
  {
    id: 'instituto-biologico-2007',
    period: '2007 – 2009',
    institution: 'Instituto Biológico «Dr. Tomás Perón»',
    role: 'Director',
    highlights: [
      'Informatización del registro de productos de consumo en Buenos Aires',
      'Primera venta de vacunas al Estado Nacional',
      'Duplicación de análisis de alimentos por control',
    ],
  },
  {
    id: 'subsecretaria-control-2005',
    period: '2005 – 2007',
    institution: 'Subsecretaría de Control Sanitario',
    role: 'Asesor',
    highlights: [
      'A cargo del Programa de Provisión de Medicamentos vía Excepción y Amparos',
      'Desarrollo del primer sistema de trazabilidad de medicamentos en Buenos Aires',
    ],
  },
  {
    id: 'pnud-2002',
    period: '2002 – 2005',
    institution: 'PNUD — Programa ARG/97/022',
    role: 'Consultor',
    highlights: [
      'Sistemas de coparticipación, indicadores de salud y adquisición de medicamentos',
    ],
  },
];

export const TEACHING_POSITIONS: TeachingPosition[] = [
  {
    id: 'unaj',
    period: '2014 – Actualidad',
    isCurrent: true,
    institution: 'Universidad Nacional Arturo Jauretche (UNAJ)',
    role: 'Docente Titular',
    courses: ['Carrera de Enfermería — Gestión y Administración Sanitaria'],
  },
  {
    id: 'isalud',
    period: '2011 – Actualidad',
    isCurrent: true,
    institution: 'Universidad ISALUD',
    role: 'Docente Titular',
    courses: [
      'Maestría en Economía y Gestión de la Salud (virtual y presencial) — Economía de la Salud',
      'Especialización en Administración Hospitalaria (virtual) — Economía de la Salud',
      'Maestría en Gestión de la Seguridad Alimentaria — Economía de la Seguridad Alimentaria',
    ],
  },
  {
    id: 'colegio-medicos-iv',
    period: '2010 – Actualidad',
    isCurrent: true,
    institution: 'Colegio de Médicos Distrito IV',
    role: 'Docente de Posgrado',
    courses: ['Posgrado en Administración Hospitalaria — Economía de la Salud'],
  },
  {
    id: 'ucalp',
    period: '2000 – 2008',
    institution: 'Universidad Católica de La Plata (U.C.A.L.P.)',
    role: 'Ayudante, JTP y Docente Adjunto',
    courses: [
      'Macroeconomía I — Ayudante, JTP y Docente Adjunto',
      'Finanzas Públicas I — Jefe de Trabajos Prácticos',
    ],
  },
];

export const ACADEMIC_DEGREES: AcademicDegree[] = [
  {
    id: 'roche-udesa-2025',
    year: '2025',
    title: 'Cátedra Roche: Decisiones en Salud',
    institution: 'Universidad de San Andrés',
  },
  {
    id: 'austral-2022',
    year: '2022 – 2023',
    title: 'Especialización en Gestión de Instituciones de Salud',
    institution: 'Universidad Austral',
  },
  {
    id: 'diplomatura-redes-2015',
    year: '2015',
    title: 'Diplomatura en Redes de Salud',
    institution: 'SUMAR – UNAJ – HNK',
  },
  {
    id: 'bolonia-2009',
    year: '2009 – 2010',
    title: 'Maestría en Políticas y Gestión en Salud',
    institution: 'Universidad de Bolonia',
  },
  {
    id: 'maestria-eg-salud-2007',
    year: '2007 – 2008',
    title: 'Maestría en Economía y Gestión de la Salud',
    distinction: 'Becado Min. de Salud',
  },
  {
    id: 'colegio-medicos-i-2006',
    year: '2006',
    title: 'Posgrado en Administración Hospitalaria',
    institution: 'Colegio de Médicos Dto. I',
  },
  {
    id: 'uca-2004',
    year: '2004',
    title: 'Posgrado en Negocios Internacionales',
    institution: 'U.C.A.',
    distinction: 'Becado',
  },
  {
    id: 'unlp-finanzas-2001',
    year: '2001 – 2002',
    title: 'Maestría en Finanzas Públicas',
    institution: 'UNLP',
    distinction: 'Becado',
  },
  {
    id: 'licenciatura-1994',
    year: '1994 – 2000',
    title: 'Licenciatura en Economía',
    institution: 'U.C.A.L.P.',
  },
];

export const CURRICULUM_PUBLICATIONS: AcademicPublicationRef[] = [
  {
    id: 'pub-verano-2011',
    year: '2011',
    title: '«Campaña de Verano 2011: Salud se mueve, movete con salud»',
    source: 'Abordaje territorial para la promoción de la salud.',
    role: 'Coautor',
  },
  {
    id: 'pub-anmat-2010',
    year: '2010',
    title:
      '«Laboratorios de producción pública de medicamentos en Argentina: Registro de plantas en ANMAT»',
    source: 'Revista Argentina de Salud Pública, Vol. 1 Nº 5, diciembre 2010.',
    role: 'Coautor',
  },
];

export const SCHOLARSHIPS_AND_HONORS: ScholarshipAward[] = [
  {
    id: 'beca-salud-investiga-2023',
    year: '2023 – 2024',
    title: 'Becas Salud Investiga por Invitación',
    detail: 'Director de proyecto multicéntrico',
  },
  {
    id: 'beca-msal-bsas-2007',
    year: '2007',
    title: 'Becado por el Ministerio de Salud de Buenos Aires',
    detail: 'Maestría en Economía y Gestión de la Salud',
  },
  {
    id: 'beca-carolina-2004',
    year: '2004',
    title: 'Beca completa Fundación Carolina',
    detail: 'Máster Ejecutivo en Gestión Tecnológica Industrial',
  },
  {
    id: 'media-beca-carolina-2003',
    year: '2003',
    title: 'Media beca Fundación Carolina',
    detail: 'Maestría en Desarrollo Local Rural',
  },
  {
    id: 'beca-mecon-2001',
    year: '2001 – 2002',
    title: 'Becado por el Ministerio de Economía de Buenos Aires',
    detail: 'Maestría en Finanzas Públicas, UNLP',
  },
];

export const COMPLEMENTARY_TRAINING: ComplementaryTraining[] = [
  {
    id: 'bid-subnacionales-2019',
    year: '2019',
    title: 'Gestión de Gobiernos Subnacionales para Resultados',
    institution: 'BID',
  },
  {
    id: 'rap-municipios-2003',
    year: '2003',
    title: 'Legalidad, Presupuesto y Control en Municipios',
    institution: 'RAP',
  },
  {
    id: 'ucalp-cuadro-2002',
    year: '2002',
    title: 'Cuadro de Mando Estratégico',
    institution: 'U.C.A.L.P.',
  },
  {
    id: 'pride-1997',
    year: '1997',
    title: 'Seminario PRIDE — Programa de Introducción a la Dirección de Empresas',
    institution: 'Formación directiva',
  },
];

export const LANGUAGES_PROFICIENCY = [
  { language: 'Inglés', level: 'Avanzado' },
  { language: 'Italiano', level: 'Inicial' },
];
