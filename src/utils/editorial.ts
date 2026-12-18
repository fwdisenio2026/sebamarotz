import { ArticleCategory } from '../types';

const MONTHS_SHORT_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

export function formatAcademicDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((isoDate || '').trim());
  if (!match) return isoDate;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = MONTHS_SHORT_ES[monthIdx];
  if (!month || Number.isNaN(day)) return isoDate;
  return `${day} ${month} ${year}`;
}

export function formatTagLabel(tag: string): string {
  const trimmed = tag.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function formatCompactExcerpt(text: string, maxChars = 105): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxChars * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[.,;:]+$/, '')} […]`;
}

export interface CategoryTone {
  iconColor: string;
  labelColor: string;
  badgeBg: string;
  rowTint: string;
  rowBorder: string;
  cardBg: string;
  cardBorder: string;
  activeBg: string;
  countBg: string;
  mastheadBg: string;
  mastheadAccentText: string;
  mastheadMetaText: string;
  ctaSolid: string;
  ctaOutline: string;
  progressBar: string;
}

export function getCategoryTone(category: ArticleCategory): CategoryTone {
  switch (category) {
    case 'Investigación':
      return {
        iconColor: 'text-[#1E3A8A]',
        labelColor: 'text-[#1E3A8A]',
        badgeBg: 'bg-[#1E3A8A]/[0.10]',
        rowTint: 'bg-[#EEF2FB]/80 hover:bg-[#E4EBF9]',
        rowBorder: 'border-[#1E3A8A]/18 hover:border-[#1E3A8A]/40',
        cardBg: 'bg-[#F2F5FC]',
        cardBorder: 'border-[#1E3A8A]/20 hover:border-[#1E3A8A]/45',
        activeBg: 'bg-[#13244A] text-white border-[#13244A]',
        countBg: 'bg-white/85 text-[#1E3A8A]',
        mastheadBg: 'bg-[#13244A] border-b-2 border-[#B6913E]/75',
        mastheadAccentText: 'text-[#E6C875]',
        mastheadMetaText: 'text-[#D6DFEF]',
        ctaSolid: 'bg-[#13244A] text-white border-[#B6913E]/55 hover:bg-[#1E3A8A]',
        ctaOutline: 'text-[#13244A] bg-white/90 border-[#1E3A8A]/25 hover:bg-[#13244A] hover:text-white hover:border-[#13244A]',
        progressBar: 'from-[#13244A] to-[#1E3A8A]',
      };
    case 'Docencia':
      return {
        iconColor: 'text-[#8A6B1C]',
        labelColor: 'text-[#7C5E18]',
        badgeBg: 'bg-[#9A7B2C]/[0.14]',
        rowTint: 'bg-[#FAF4E4]/90 hover:bg-[#F5EBD0]',
        rowBorder: 'border-[#9A7B2C]/25 hover:border-[#9A7B2C]/50',
        cardBg: 'bg-[#FCF6E8]',
        cardBorder: 'border-[#9A7B2C]/25 hover:border-[#9A7B2C]/55',
        activeBg: 'bg-[#7C5E18] text-white border-[#7C5E18]',
        countBg: 'bg-white/85 text-[#7C5E18]',
        mastheadBg: 'bg-[#7C5E18] border-b-2 border-[#F4D584]/75',
        mastheadAccentText: 'text-[#FDE68A]',
        mastheadMetaText: 'text-[#FAF3DD]',
        ctaSolid: 'bg-[#7C5E18] text-white border-[#F4D584]/55 hover:bg-[#664D13]',
        ctaOutline: 'text-[#7C5E18] bg-white/90 border-[#9A7B2C]/35 hover:bg-[#7C5E18] hover:text-white hover:border-[#7C5E18]',
        progressBar: 'from-[#7C5E18] to-[#B6913E]',
      };
    case 'Economía de la Salud':
      return {
        iconColor: 'text-[#115E59]',
        labelColor: 'text-[#0F524D]',
        badgeBg: 'bg-[#0F766E]/[0.11]',
        rowTint: 'bg-[#E9F4F2]/85 hover:bg-[#DCECE9]',
        rowBorder: 'border-[#0F766E]/20 hover:border-[#0F766E]/45',
        cardBg: 'bg-[#EDF6F4]',
        cardBorder: 'border-[#0F766E]/22 hover:border-[#0F766E]/45',
        activeBg: 'bg-[#115E59] text-white border-[#115E59]',
        countBg: 'bg-white/85 text-[#0F524D]',
        mastheadBg: 'bg-[#115E59] border-b-2 border-[#5EEAD4]/50',
        mastheadAccentText: 'text-[#99F6E4]',
        mastheadMetaText: 'text-[#CCFBF1]',
        ctaSolid: 'bg-[#115E59] text-white border-[#5EEAD4]/45 hover:bg-[#0D4A46]',
        ctaOutline: 'text-[#0F524D] bg-white/90 border-[#0F766E]/30 hover:bg-[#115E59] hover:text-white hover:border-[#115E59]',
        progressBar: 'from-[#115E59] to-[#0D9488]',
      };
    case 'Políticas Públicas':
      return {
        iconColor: 'text-[#8B3A2B]',
        labelColor: 'text-[#7A2F22]',
        badgeBg: 'bg-[#9A3412]/[0.10]',
        rowTint: 'bg-[#F8EEEB]/85 hover:bg-[#F3E2DD]',
        rowBorder: 'border-[#9A3412]/18 hover:border-[#9A3412]/40',
        cardBg: 'bg-[#FAF0ED]',
        cardBorder: 'border-[#9A3412]/20 hover:border-[#9A3412]/45',
        activeBg: 'bg-[#7C2D12] text-white border-[#7C2D12]',
        countBg: 'bg-white/85 text-[#7A2F22]',
        mastheadBg: 'bg-[#7C2D12] border-b-2 border-[#FDBA74]/50',
        mastheadAccentText: 'text-[#FED7AA]',
        mastheadMetaText: 'text-[#FFEDD5]',
        ctaSolid: 'bg-[#7C2D12] text-white border-[#FDBA74]/45 hover:bg-[#65240E]',
        ctaOutline: 'text-[#7A2F22] bg-white/90 border-[#9A3412]/28 hover:bg-[#7C2D12] hover:text-white hover:border-[#7C2D12]',
        progressBar: 'from-[#7C2D12] to-[#C2410C]',
      };
    case 'Notas de Cátedra':
      return {
        iconColor: 'text-[#5B3E7A]',
        labelColor: 'text-[#4C3268]',
        badgeBg: 'bg-[#5B3E7A]/[0.10]',
        rowTint: 'bg-[#F2EEF8]/85 hover:bg-[#EAE3F4]',
        rowBorder: 'border-[#5B3E7A]/18 hover:border-[#5B3E7A]/40',
        cardBg: 'bg-[#F5F1FA]',
        cardBorder: 'border-[#5B3E7A]/20 hover:border-[#5B3E7A]/45',
        activeBg: 'bg-[#4C3268] text-white border-[#4C3268]',
        countBg: 'bg-white/85 text-[#4C3268]',
        mastheadBg: 'bg-[#4C3268] border-b-2 border-[#D8B4FE]/50',
        mastheadAccentText: 'text-[#E9D5FF]',
        mastheadMetaText: 'text-[#F3E8FF]',
        ctaSolid: 'bg-[#4C3268] text-white border-[#D8B4FE]/45 hover:bg-[#3C2654]',
        ctaOutline: 'text-[#4C3268] bg-white/90 border-[#5B3E7A]/28 hover:bg-[#4C3268] hover:text-white hover:border-[#4C3268]',
        progressBar: 'from-[#4C3268] to-[#7E22CE]',
      };
  }
}
