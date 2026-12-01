import React from 'react';
import { useHolidayTheme } from '../../context/HolidayThemeContext';

interface HolidayCornerRibbonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const HolidayCornerRibbon: React.FC<HolidayCornerRibbonProps> = ({ 
  className = '', 
  size = 'md' 
}) => {
  const { holidayTheme, themeRibbonText } = useHolidayTheme();

  if (!holidayTheme || !themeRibbonText) {
    return null;
  }

  const primary = holidayTheme.primary_color || '#A855F7';
  const secondary = holidayTheme.secondary_color || '#EC4899';

  const config = {
    sm: {
      wrapper: 'w-20 h-20',
      ribbon: 'w-[110px] right-[-28px] top-[16px] py-0.5 text-[8px]',
    },
    md: {
      wrapper: 'w-24 h-24',
      ribbon: 'w-[130px] right-[-32px] top-[20px] py-1 text-[9px]',
    },
    lg: {
      wrapper: 'w-28 h-28',
      ribbon: 'w-[150px] right-[-36px] top-[24px] py-1 text-[10px]',
    },
  }[size];

  return (
    <div 
      className={`absolute top-0 right-0 overflow-hidden pointer-events-none z-20 ${config.wrapper} ${className}`}
      aria-label={themeRibbonText}
    >
      <div
        className={`absolute transform rotate-45 text-center font-['Unbounded'] font-bold tracking-wider uppercase text-white shadow-lg ${config.ribbon}`}
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
          boxShadow: `0 4px 15px ${primary}80`,
          textShadow: '0 1px 2px rgba(0,0,0,0.5)',
        }}
      >
        {themeRibbonText}
      </div>
    </div>
  );
};
