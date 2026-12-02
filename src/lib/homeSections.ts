/**
 * Разделы главной в порядке на странице — единый источник для шапки, полноэкранного меню
 * и счётчиков «03 / 07» у заголовков. Названия — в homeCopy.sectionNames.
 */
export const HOME_SECTIONS = [
  'slots',
  'location',
  'philosophy',
  'portfolio',
  'quiz',
  'promos',
  'prices',
  'masters',
  'sterilization',
  'reviews',
  'gift',
  'club',
  'faq',
] as const;

export type HomeSectionId = (typeof HOME_SECTIONS)[number];

/** Разделы, вынесенные плашками в шапку */
export const HEADER_SECTIONS: HomeSectionId[] = ['portfolio', 'prices', 'masters'];

/** Номер раздела для счётчика: «03 / 07» */
export function sectionCounter(id: HomeSectionId): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(HOME_SECTIONS.indexOf(id) + 1)} / ${pad(HOME_SECTIONS.length)}`;
}
