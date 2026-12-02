/**
 * Мягкие праздничные палитры под «воздушный минимализм»: вместо ярких цветов из админки
 * сайт берёт приглушённую версию по типу декора. Неизвестный декор — цвета из админки как есть.
 */
export interface HolidayPalette {
  btn: string;
  btnHover: string;
  accent: string;
  /** Фон праздничной карточки (тёмная «сцена») */
  stage: string;
  stageText: string;
  /** Акцент на тёмной сцене */
  stageAccent: string;
  /** Разделитель в бегущей строке */
  glyph: string;
}

type Mode = 'light' | 'dark';

const P = (light: Omit<HolidayPalette, 'glyph'>, dark: Partial<Omit<HolidayPalette, 'glyph'>>, glyph: string) => ({
  light: { ...light, glyph },
  dark: { ...light, ...dark, glyph },
});

export const HOLIDAY_PALETTES: Record<string, { light: HolidayPalette; dark: HolidayPalette }> = {
  // Новый год — «Зимний фарфор»: винная ягода, шампанское золото, ночное небо
  snow: P(
    { btn: '#8C2F3A', btnHover: '#74242E', accent: '#A9824A', stage: '#1C2430', stageText: '#F3EFEA', stageAccent: '#D9B97E' },
    { btn: '#B24A57', btnHover: '#C25B66', accent: '#D2B07A', stage: '#141A23' },
    '❄'
  ),
  tulips: P(
    { btn: '#B5546C', btnHover: '#9C4259', accent: '#B9923E', stage: '#3A1F2A', stageText: '#FBEFF2', stageAccent: '#F0C2CF' },
    { btn: '#CF6E86', btnHover: '#DB8299' },
    '✿'
  ),
  sakura: P(
    { btn: '#5F8A64', btnHover: '#4C7352', accent: '#C27A90', stage: '#1F2E24', stageText: '#F1F6EF', stageAccent: '#F2B8C6' },
    { btn: '#7AA57F', btnHover: '#8DB792' },
    '❀'
  ),
  flag: P(
    { btn: '#2F5E7A', btnHover: '#244C64', accent: '#3F8A5A', stage: '#16303F', stageText: '#EEF5F8', stageAccent: '#9FD3B0' },
    { btn: '#4C7E9C', btnHover: '#5C8FAD' },
    '✦'
  ),
  flowers: P(
    { btn: '#7E62A0', btnHover: '#694F89', accent: '#C27A9A', stage: '#2A2236', stageText: '#F5F0FA', stageAccent: '#E3C4F0' },
    { btn: '#9A7DBD', btnHover: '#AB90CB' },
    '✿'
  ),
  pumpkin: P(
    { btn: '#A85A34', btnHover: '#8E4A29', accent: '#6E4A86', stage: '#21181F', stageText: '#F7EDE6', stageAccent: '#F0A46E' },
    { btn: '#C8723F', btnHover: '#D6834F' },
    '✦'
  ),
  confetti: P(
    { btn: '#A9604A', btnHover: '#8F4F3C', accent: '#C27A90', stage: '#2C1F22', stageText: '#FBF1EC', stageAccent: '#F2C29A' },
    { btn: '#C47860', btnHover: '#D18A72' },
    '✦'
  ),
  balloons: P(
    { btn: '#8A5A9C', btnHover: '#744885', accent: '#C27A90', stage: '#271F30', stageText: '#F6F0FA', stageAccent: '#E9BFE0' },
    { btn: '#A577B6', btnHover: '#B488C3' },
    '✦'
  ),
  crescent: P(
    { btn: '#6E3550', btnHover: '#5A2A41', accent: '#B08D57', stage: '#1F1A2A', stageText: '#F6F1EA', stageAccent: '#E2C489' },
    { btn: '#94506E', btnHover: '#A4607E' },
    '☾'
  ),
};

export function holidayPalette(decor: string | null | undefined, mode: Mode): HolidayPalette | null {
  const p = decor ? HOLIDAY_PALETTES[decor] : undefined;
  return p ? p[mode] : null;
}
