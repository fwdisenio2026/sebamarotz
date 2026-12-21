import { Article, InterestResource, SiteSettings, StudentMaterial } from '../types';
import heroStudyImg from '@/src/assets/images/general/hero_academic_study_1796128392908.jpg';
import authorPortraitImg from '@/src/assets/images/general/author_portrait_marotz_1796128392730.jpg';
import healthEconomicsImg from '@/src/assets/images/general/article_health_economics_1796128393588.jpg';
import publicBudgetImg from '@/src/assets/images/general/article_public_budget_1796128393521.jpg';
import hospitalManagementImg from '@/src/assets/images/general/article_hospital_management_1796130127316.jpg';
import pharmaceuticalPolicyImg from '@/src/assets/images/general/article_pharmaceutical_policy_1796130128229.jpg';

export const ASSET_IMAGES = {
  heroStudy: heroStudyImg,
  authorPortrait: authorPortraitImg,
  healthEconomics: healthEconomicsImg,
  publicBudget: publicBudgetImg,
  hospitalManagement: hospitalManagementImg,
  pharmaceuticalPolicy: pharmaceuticalPolicyImg,
} as const;

const LEGACY_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_academic_study_1796128392908.jpg': heroStudyImg,
  '/src/assets/images/author_portrait_marotz_1796128392730.jpg': authorPortraitImg,
  '/src/assets/images/article_health_economics_1796128393588.jpg': healthEconomicsImg,
  '/src/assets/images/article_public_budget_1796128393521.jpg': publicBudgetImg,
  '/src/assets/images/article_hospital_management_1796130127316.jpg': hospitalManagementImg,
  '/src/assets/images/article_pharmaceutical_policy_1796130128229.jpg': pharmaceuticalPolicyImg,
};

export function resolveCoverImage(cover?: string): string {
  if (!cover) return '';
  return LEGACY_ASSET_MAP[cover] || cover;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  professorName: 'Lic. Sebastián Marotz',
  academicTitle: 'Economista · Magíster en Política y Gestión en Salud (Univ. de Bolonia) · Docente e Investigador',
  bio: 'Economista especializado en economía de la salud, financiamiento de sistemas sanitarios y administración financiera pública. Docente de posgrado en la Universidad Nacional de La Plata (UNLP), Universidad ISALUD y Universidad Nacional Arturo Jauretche (UNAJ), e integrante de la Comisión Directiva de la Asociación de Economía de la Salud (AES Argentina).',
  whatsappDigits: '5492210000000',
  consultationTopics: [
    'Consulta de notas y actas',
    'Cursadas, programas y cronograma',
    'Charlas, seminarios y conferencias',
    'Investigación, tesis y tutorías',
    'Material bibliográfico y clases',
  ],
};

export const SAMPLE_ARTICLES: Omit<Article, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'financiamiento-sistemas-salud-subnacionales',
    title: 'Financiamiento sanitario y equidad territorial en presupuestos subnacionales',
    subtitle: 'Un análisis de las transferencias intergubernamentales y la ejecución presupuestaria por programas en salud pública.',
    slug: 'financiamiento-sistemas-salud-subnacionales',
    category: 'Investigación',
    tags: ['financiamiento', 'presupuesto público', 'salud pública', 'federalismo fiscal'],
    excerpt: 'Examen empírico de cómo la estructura presupuestaria por programas condiciona la capacidad de respuesta de los efectores públicos provinciales y municipales frente a brechas de cobertura.',
    content: `La sostenibilidad financiera de los sistemas públicos de salud en contextos federales exige observar no solo el volumen agregado del gasto sanitario, sino también la arquitectura de los mecanismos de asignación y ejecución presupuestaria.

## El presupuesto por programas como herramienta de gestión sanitaria

Cuando los presupuestos hospitalarios se formulan estrictamente por objeto del gasto, la discusión técnica queda atrapada en la inercia histórica de las partidas. En cambio, la vinculación explícita entre créditos presupuestarios, metas de producción de servicios e indicadores epidemiológicos permite transparentar el costo real de garantizar prestaciones esenciales.

> "Presupuestar en salud no es simplemente contabilizar insumos: es traducir prioridades sanitarias en compromisos verificables de equidad territorial."

## Desafíos de coordinación entre niveles de gobierno

En sistemas fragmentados donde coexisten el subsector público, la seguridad social y el sector privado, las transferencias condicionadas desde la jurisdicción nacional cumplen un rol compensatorio indispensable. Sin embargo, su impacto efectivo depende de tres factores críticos:

1. Previsibilidad en los flujos de caja hacia los efectores de primer y segundo nivel.
2. Capacidad técnica local para rendir metas físicas sin generar sobrecarga administrativa.
3. Sistemas de información interoperables que integren costos unitarios por prestación.

## Lineamientos para la agenda docente e investigativa

En los seminarios de economía de la salud y administración financiera pública, resulta fundamental trabajar con series reales de ejecución presupuestaria para que los equipos directivos de hospitales y ministerios incorporen criterios de eficiencia asignativa sin perder de vista el principio rector del derecho a la salud.`,
    coverImage: ASSET_IMAGES.healthEconomics,
    readingMinutes: 8,
    institution: 'UNLP · AES Argentina',
    year: 2026,
    status: 'published',
    featured: true,
    externalUrl: 'https://www.asap.org.ar/',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2026-10-14',
  },
  {
    id: 'guia-catedra-evaluacion-economica-tecnologias',
    title: 'Notas de cátedra: Introducción a la evaluación económica de tecnologías sanitarias',
    subtitle: 'Marco conceptual para comparar costo-efectividad, costo-utilidad e impacto presupuestario en la toma de decisiones.',
    slug: 'guia-catedra-evaluacion-economica-tecnologias',
    category: 'Notas de Cátedra',
    tags: ['docencia', 'evaluación económica', 'tecnologías sanitarias', 'costo-efectividad'],
    excerpt: 'Material introductorio para estudiantes de posgrado sobre análisis de costo-efectividad incremental (ICER), años de vida ajustados por calidad (AVAC) y umbrales de decisión.',
    content: `Toda decisión de cobertura en un sistema de salud enfrenta recursos finitos frente a demandas crecientes de innovación terapéutica. La evaluación económica no reemplaza el criterio clínico ni ético, pero aporta evidencia sistemática para priorizar intervenciones con mayor beneficio social.

## Diferencias clave entre evaluación económica e impacto presupuestario

Un error frecuente en la gestión sanitaria consiste en confundir el análisis de costo-efectividad con el análisis de impacto presupuestario. Mientras el primero responde a la pregunta de eficiencia relativa ("¿cuánto cuesta ganar una unidad adicional de resultado en salud?"), el segundo estima la viabilidad financiera en el corto y mediano plazo para el pagador concreto.

## Pasos fundamentales en un estudio aplicado

1. Definir con precisión la perspectiva del análisis (sistema público, seguridad social o sociedad en su conjunto).
2. Seleccionar el comparador pertinente según la práctica clínica habitual local.
3. Identificar, medir y valorizar los costos directos médicos y no médicos relevantes.
4. Modelar incertidumbre mediante análisis de sensibilidad determinístico y probabilístico.

Este apunte acompaña la unidad 3 de la cursada de posgrado y se complementa con ejercicios prácticos sobre planillas de cálculo en clase.`,
    coverImage: ASSET_IMAGES.publicBudget,
    readingMinutes: 6,
    institution: 'Universidad ISALUD',
    year: 2026,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2026-09-02',
  },
  {
    id: 'gestion-compras-medicamentos-esenciales',
    title: 'Políticas de acceso y compras consolidadas de medicamentos de alto precio',
    subtitle: 'Estrategias de negociación pública, transparencia de precios y sostenibilidad de la cobertura.',
    slug: 'gestion-compras-medicamentos-esenciales',
    category: 'Políticas Públicas',
    tags: ['medicamentos', 'políticas públicas', 'compras públicas', 'alto precio'],
    excerpt: 'Análisis de los esquemas de adquisición centralizada y acuerdos de riesgo compartido frente al crecimiento exponencial del gasto farmacéutico hospitalario.',
    content: `El peso relativo del gasto en medicamentos de alto precio dentro de los presupuestos sanitarios constituye uno de los principales focos de tensión financiera en América Latina.

## El problema de la asimetría de información

La opacidad en los descuentos confidenciales entre jurisdicciones debilita la capacidad negociadora del Estado. Avanzar hacia observatorios públicos de precios de referencia y mecanismos de compra conjunta permite reducir la dispersión tarifaria observada entre distintos financiadores.

## Herramientas contractuales innovadoras

Los acuerdos basados en desempeño clínico y los esquemas de techo de gasto ofrecen alternativas viables cuando la evidencia inicial de eficacia presenta incertidumbre, siempre que el sistema de salud cuente con registros nominalizados para auditar resultados.`,
    coverImage: ASSET_IMAGES.pharmaceuticalPolicy,
    readingMinutes: 7,
    institution: 'UNAJ · Posgrado en Gestión',
    year: 2025,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2025-11-18',
  },
  {
    id: 'economia-politica-atencion-primaria',
    title: 'Economía política de la atención primaria: inversión preventiva vs. gasto asistencial',
    subtitle: 'Por qué fortalecer el primer nivel de atención reduce internaciones evitables y mejora la equidad.',
    slug: 'economia-politica-atencion-primaria',
    category: 'Economía de la Salud',
    tags: ['atención primaria', 'economía de la salud', 'prevención', 'gestión hospitalaria'],
    excerpt: 'Revisión de evidencia empírica y lecciones de gestión sobre la reorientación del gasto desde el episodio agudo hacia redes integradas de cuidado longitudinal.',
    content: `Invertir en el primer nivel de atención requiere horizontes temporales que a menudo exceden el ciclo presupuestario anual. Sin embargo, los sistemas que sostienen redes integradas con población a cargo logran contener significativamente las hospitalizaciones por condiciones sensibles al cuidado ambulatorio.

## Indicadores de seguimiento recomendados

Proponemos monitorear tres métricas básicas en los tableros de gestión municipal y provincial: tasa de cobertura efectiva en enfermedades crónicas no transmisibles, proporción del gasto total ejecutado en el primer nivel y tiempos de referencia y contrarreferencia con hospitales de agudos.`,
    coverImage: ASSET_IMAGES.hospitalManagement,
    readingMinutes: 5,
    institution: 'AES Argentina',
    year: 2025,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2025-07-24',
  },
  {
    id: 'bibliografia-economia-sector-publico',
    title: 'Hoja de ruta bibliográfica para seminarios de administración financiera pública',
    subtitle: 'Selección comentada de lecturas obligatorias y complementarias para el ciclo lectivo.',
    slug: 'bibliografia-economia-sector-publico',
    category: 'Docencia',
    tags: ['docencia', 'bibliografía', 'presupuesto público', 'cursadas'],
    excerpt: 'Compendio organizado de textos clásicos y documentos técnicos recientes sobre presupuesto, cuenta inversión y control de gestión en organismos públicos.',
    content: `Para facilitar la preparación de trabajos finales y coloquios, esta guía reúne los textos nodales organizados en tres bloques: fundamentos teóricos de las finanzas públicas, ciclo presupuestario argentino y evaluación de programas sociales y sanitarios.

## Recomendaciones de lectura activa

Se sugiere abordar cada documento técnico contrastando su marco normativo con los informes de ejecución física y financiera publicados trimestralmente por la Oficina Nacional de Presupuesto y las contadurías jurisdiccionales.`,
    coverImage: ASSET_IMAGES.heroStudy,
    readingMinutes: 4,
    institution: 'UNLP · Facultad de Ciencias Económicas',
    year: 2025,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2025-04-10',
  },
  {
    id: 'recupero-costos-hospitales-publicos',
    title: 'Mecanismos de recupero de costos en hospitales públicos descentralizados',
    subtitle: 'Evaluación operativa de la facturación a obras sociales y seguros privados en establecimientos provinciales.',
    slug: 'recupero-costos-hospitales-publicos',
    category: 'Economía de la Salud',
    tags: ['gestión hospitalaria', 'financiamiento', 'obras sociales', 'recupero de costos'],
    excerpt: 'Análisis de los circuitos administrativos, nomencladores y plazos de cobro en hospitales públicos que facturan prestaciones a terceros pagadores.',
    content: `El recupero de costos constituye una fuente complementaria relevante para el fortalecimiento operativo de los hospitales públicos, siempre que no desplace la prioridad asistencial ni genere barreras de acceso para la población sin cobertura formal.

## Nudos críticos del circuito de facturación

El relevamiento de procesos en establecimientos de mediana y alta complejidad muestra que las mayores pérdidas de ingresos se producen por subregistro de prestaciones en guardia y demoras en la validación de padrones.

## Propuestas de mejora institucional

1. Integrar la historia clínica digital con los módulos de facturación hospitalaria.
2. Simplificar convenios marco entre ministerios provinciales y agentes del seguro de salud.
3. Reinvertir un porcentaje transparente de lo recaudado en equipamiento e incentivos por desempeño.`,
    coverImage: ASSET_IMAGES.hospitalManagement,
    readingMinutes: 7,
    institution: 'UNLP · Hospitales Públicos',
    year: 2024,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2024-10-08',
  },
  {
    id: 'desafios-capacidad-diagnostica-red-laboratorios',
    title: 'Organización en red y economías de escala en laboratorios de salud pública',
    subtitle: 'Lecciones de gestión sobre centralización de alta complejidad y logística territorial de muestras.',
    slug: 'desafios-capacidad-diagnostica-red-laboratorios',
    category: 'Políticas Públicas',
    tags: ['salud pública', 'laboratorios', 'gestión sanitaria', 'redes integradas'],
    excerpt: 'Estudio sobre la articulación entre laboratorios de referencia central y efectores locales para optimizar reactivos, tiempos de respuesta y vigilancia epidemiológica.',
    content: `La capacidad diagnóstica oportuna es un pilar silencioso de la política sanitaria. Cuando cada establecimiento intenta sostener determinaciones de baja frecuencia de manera aislada, se multiplican los costos fijos y el vencimiento de insumos críticos.

## Ventajas de la organización nodal

Estructurar redes escalonadas permite concentrar equipamiento de alta complejidad en laboratorios de referencia, garantizando control de calidad externo, trazabilidad de muestras y reducción sustancial del costo por determinación.`,
    coverImage: ASSET_IMAGES.healthEconomics,
    readingMinutes: 6,
    institution: 'Política y Gestión en Salud',
    year: 2024,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2024-05-19',
  },
  {
    id: 'indicadores-eficiencia-asignativa-presupuesto',
    title: 'Notas de cátedra: Indicadores básicos de eficiencia técnica y asignativa en salud',
    subtitle: 'Guía práctica para leer tableros de producción hospitalaria, giro cama y costos por egreso.',
    slug: 'indicadores-eficiencia-asignativa-presupuesto',
    category: 'Notas de Cátedra',
    tags: ['docencia', 'gestión hospitalaria', 'evaluación económica', 'cursadas'],
    excerpt: 'Síntesis pedagógica de los principales indicadores de rendimiento hospitalario y sus precauciones metodológicas al comparar establecimientos de distinta complejidad.',
    content: `Comparar hospitales únicamente por su gasto total o por su porcentaje de ocupación puede inducir errores graves de diagnóstico si no se ajusta por casuística (case-mix) y perfil epidemiológico.

## Cuatro indicadores esenciales para la cursada

1. Porcentaje de ocupación de camas y promedio de días de estada ajustado por servicio.
2. Giro cama como medida de rotación y capacidad resolutiva.
3. Relación entre consultas ambulatorias e internaciones evitables.
4. Costo unitario por egreso ponderado según complejidad clínica.`,
    coverImage: ASSET_IMAGES.publicBudget,
    readingMinutes: 5,
    institution: 'Universidad ISALUD',
    year: 2023,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2023-09-12',
  },
  {
    id: 'gasto-bolsillo-familias-acceso-medicamentos',
    title: 'Gasto de bolsillo e inequidad regresiva en el acceso ambulatorio a medicamentos',
    subtitle: 'Implicancias distributivas del financiamiento directo de los hogares sobre la canasta sanitaria.',
    slug: 'gasto-bolsillo-familias-acceso-medicamentos',
    category: 'Investigación',
    tags: ['financiamiento', 'medicamentos', 'equidad', 'economía de la salud'],
    excerpt: 'Revisión de encuestas de gasto de los hogares y análisis del peso desproporcionado de los fármacos ambulatorios en los deciles de menores ingresos.',
    content: `A diferencia de los impuestos progresivos o las cotizaciones proporcionales al salario, el gasto directo de bolsillo castiga en mayor proporción a los hogares de menores ingresos y a las personas con enfermedades crónicas.

## La cobertura efectiva como amortiguador social

Garantizar vademécums ambulatorios gratuitos o con copagos acotados en el primer nivel de atención reduce la interrupción de tratamientos por motivos económicos y evita complicaciones tardías de alto costo.`,
    coverImage: ASSET_IMAGES.pharmaceuticalPolicy,
    readingMinutes: 8,
    institution: 'AES Argentina',
    year: 2023,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2023-03-27',
  },
  {
    id: 'planificacion-presupuestaria-post-emergencia',
    title: 'Transición presupuestaria tras emergencias sanitarias: rigideces y prioridades',
    subtitle: 'Reflexiones sobre la consolidación del gasto en recursos humanos e infraestructura hospitalaria.',
    slug: 'planificacion-presupuestaria-post-emergencia',
    category: 'Políticas Públicas',
    tags: ['presupuesto público', 'políticas públicas', 'federalismo fiscal', 'salud pública'],
    excerpt: 'Documento de trabajo sobre cómo reordenar las partidas excepcionales de emergencia hacia programas regulares sostenibles en el mediano plazo.',
    content: `Las emergencias sanitarias suelen exigir ampliaciones rápidas del gasto corriente y de capital bajo regímenes excepcionales. El desafío posterior radica en incorporar las capacidades críticas instaladas dentro de la programación presupuestaria plurianual.

## Criterios para la transición fiscal

Se propone revisar la sostenibilidad de las plantas de personal incorporadas, programar el mantenimiento preventivo de la nueva aparatología médica y preservar los fondos destinados a prevención primaria.`,
    coverImage: ASSET_IMAGES.heroStudy,
    readingMinutes: 6,
    institution: 'UNAJ · ASAP',
    year: 2022,
    status: 'published',
    featured: false,
    externalUrl: '',
    authorId: 'sample-seed',
    authorName: 'Lic. Sebastián Marotz',
    publishedAt: '2022-11-15',
  },
];

export const SAMPLE_RESOURCES: Omit<InterestResource, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'aes-argentina',
    title: 'Asociación de Economía de la Salud (AES Argentina)',
    description: 'Jornadas anuales, documentos de trabajo y red nacional de investigadores en economía y gestión sanitaria.',
    url: 'https://www.aes.org.ar/',
    category: 'Revistas y Repositorios',
    order: 1,
    authorId: 'sample-seed',
  },
  {
    id: 'asap-argentina',
    title: 'ASAP — Asociación Argentina de Presupuesto',
    description: 'Publicaciones técnicas, informes de ejecución presupuestaria y seminarios sobre administración financiera pública.',
    url: 'https://www.asap.org.ar/',
    category: 'Organismos Públicos',
    order: 2,
    authorId: 'sample-seed',
  },
  {
    id: 'revista-isalud',
    title: 'Revista ISALUD & Repositorio Académico',
    description: 'Artículos arbitrados sobre políticas sanitarias, epidemiología, economía de la salud y gestión hospitalaria.',
    url: 'https://www.isalud.edu.ar/',
    category: 'Cátedras y Universidades',
    order: 3,
    authorId: 'sample-seed',
  },
  {
    id: 'ops-oms-estadisticas',
    title: 'OPS / OMS — Indicadores Básicos de Salud',
    description: 'Series estadísticas regionales sobre financiamiento sanitario, gasto de bolsillo y cobertura en las Américas.',
    url: 'https://www.paho.org/es',
    category: 'Datos y Estadísticas',
    order: 4,
    authorId: 'sample-seed',
  },
  {
    id: 'sedici-unlp',
    title: 'SEDICI — Repositorio Institucional UNLP',
    description: 'Acceso abierto a tesis de posgrado, artículos científicos y producciones académicas de la Universidad Nacional de La Plata.',
    url: 'https://sedici.unlp.edu.ar/',
    category: 'Cátedras y Universidades',
    order: 5,
    authorId: 'sample-seed',
  },
  {
    id: 'onp-presupuesto',
    title: 'Oficina Nacional de Presupuesto (Argentina)',
    description: 'Datos abiertos de presupuesto ciudadano, clasificadores presupuestarios y seguimiento físico-financiero.',
    url: 'https://www.economia.gob.ar/onp/',
    category: 'Datos y Estadísticas',
    order: 6,
    authorId: 'sample-seed',
  },
];

export const SAMPLE_STUDENT_MATERIALS: Omit<StudentMaterial, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'isalud-programa-economia-salud-2026',
    title: 'Programa analítico y cronograma de cursada 2026',
    course: 'ISALUD',
    subject: 'Maestría en Economía y Gestión de la Salud',
    unitLabel: 'Programa',
    materialType: 'Apunte / PDF',
    description: 'Objetivos pedagógicos, contenidos mínimos por unidad, bibliografía obligatoria, modalidades de evaluación y fechas de entrega.',
    notes: `## Organización de la cursada

La materia se estructura en cuatro módulos articulados que combinan fundamentos micro y macroeconómicos con casos reales de gestión sanitaria en Argentina y América Latina.

## Criterios de aprobación

1. Participación en los foros y análisis de lecturas obligatorias de cada unidad.
2. Resolución del trabajo práctico aplicado sobre indicadores de producción y costos hospitalarios.
3. Trabajo integrador final con presentación oral o informe técnico individual.`,
    resourceUrl: 'https://www.isalud.edu.ar/',
    academicTerm: '2026 · 1.º Cuatrimestre',
    order: 1,
    status: 'published',
    authorId: 'sample-seed',
    publishedAt: '2026-03-09',
  },
  {
    id: 'isalud-unidad-1-especificidad-salud',
    title: 'Unidad 1: Especificidad económica de los bienes y mercados de salud',
    course: 'ISALUD',
    subject: 'Especialización en Administración Hospitalaria',
    unitLabel: 'Unidad 1',
    materialType: 'Presentación',
    description: 'Diapositivas de la clase inaugural: fallas de mercado, asimetría de información, selección adversa, riesgo moral y rol rector del Estado.',
    notes: `## Guía de lectura para acompañar la clase

Antes del encuentro sincrónico, revisar los conceptos de bien meritorio, externalidades positivas en salud pública y las diferencias entre demanda efectiva y necesidad sanitaria.`,
    resourceUrl: 'https://www.aes.org.ar/',
    academicTerm: '2026 · 1.º Cuatrimestre',
    order: 2,
    status: 'published',
    authorId: 'sample-seed',
    publishedAt: '2026-03-16',
  },
  {
    id: 'unaj-tp1-gestion-hospitalaria',
    title: 'TP N.º 1: Lectura de indicadores básicos de gestión y producción sanitaria',
    course: 'UNAJ',
    subject: 'Gestión y Administración Sanitaria · Enfermería',
    unitLabel: 'TP N.º 1',
    materialType: 'Trabajo Práctico',
    description: 'Consignas para analizar giro cama, porcentaje de ocupación y promedio de días de estada a partir de un caso hospitalario de referencia.',
    notes: `## Consignas del trabajo práctico

En grupos de hasta 4 integrantes, analicen el cuadro de producción trimestral provisto en clase y respondan:

1. Calcule el porcentaje de ocupación de camas, el giro cama y el promedio de días de estada de cada servicio.
2. Identifique dos posibles cuellos de botella en la coordinación entre guardia, internación y consultorios externos.
3. Proponga una mejora operativa concreta con un indicador de seguimiento mensual.

La entrega se realiza en formato PDF de hasta 3 carillas antes del próximo encuentro.`,
    resourceUrl: '',
    academicTerm: '2026 · 1.º Cuatrimestre',
    order: 3,
    status: 'published',
    authorId: 'sample-seed',
    publishedAt: '2026-04-02',
  },
  {
    id: 'colegio-medicos-costos-hospitalarios',
    title: 'Guía de bibliografía: Costos unitarios y financiamiento de prestadores',
    course: 'Colegio de Médicos IV',
    subject: 'Posgrado en Administración Hospitalaria',
    unitLabel: 'Unidad 2',
    materialType: 'Bibliografía',
    description: 'Selección curada de lecturas sobre centros de costos hospitalarios, mecanismos de pago a prestadores y recupero de costos.',
    notes: `## Lecturas obligatorias recomendadas

1. Clasificación de costos fijos, variables, directos e indirectos en establecimientos de salud.
2. Comparación entre presupuesto histórico, pago por prestación, cápita y grupos relacionados por diagnóstico (GRD).
3. Marco operativo de facturación a terceros pagadores en hospitales públicos.`,
    resourceUrl: 'https://www.paho.org/es',
    academicTerm: '2026 · Cohorte vigente',
    order: 4,
    status: 'published',
    authorId: 'sample-seed',
    publishedAt: '2026-04-14',
  },
  {
    id: 'seminario-presupuesto-programas-planilla',
    title: 'Serie de datos abiertos: Ejecución presupuestaria en salud pública',
    course: 'Seminarios y Posgrado',
    subject: 'Seminario de Financiamiento y Presupuesto',
    unitLabel: 'Taller práctico',
    materialType: 'Planilla / Datos',
    description: 'Acceso al portal de clasificadores presupuestarios y seguimiento físico-financiero utilizado durante el taller de análisis aplicado.',
    notes: `## Ejercicio de exploración en aula

1. Ingrese al portal de la Oficina Nacional de Presupuesto.
2. Ubique la finalidad Servicios Sociales y la función Salud.
3. Compare crédito vigente y devengado para el último ejercicio cerrado.`,
    resourceUrl: 'https://www.economia.gob.ar/onp/',
    academicTerm: '2026',
    order: 5,
    status: 'published',
    authorId: 'sample-seed',
    publishedAt: '2026-05-05',
  },
];

