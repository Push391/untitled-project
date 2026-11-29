import { useMemo } from 'react';
import { useApp } from './store';
import type { ThemeMode } from './types';

export interface ThemeColors {
  mode: ThemeMode;
  isDark: boolean;
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceAlt: string;
  surfaceRaised: string;
  text: string;
  textSecondary: string;
  muted: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  onPrimary: string;
  green: string;
  greenDark: string;
  greenSoft: string;
  amber: string;
  amberSoft: string;
  red: string;
  redSoft: string;
  purple: string;
  purpleSoft: string;
  shadow: string;
  overlay: string;
  inputBg: string;
}

const light: ThemeColors = {
  mode: 'light',
  isDark: false,
  background: '#F2F6FC',
  backgroundAlt: '#EAF1FB',
  surface: '#FFFFFF',
  surfaceAlt: '#F7FAFE',
  surfaceRaised: '#FFFFFF',
  text: '#0B1B33',
  textSecondary: '#3D4F6B',
  muted: '#6B7C93',
  border: '#E2EAF4',
  borderStrong: '#CBD8E8',
  primary: '#1D6FF2',
  primaryDark: '#1558C9',
  primarySoft: '#E3EEFF',
  onPrimary: '#FFFFFF',
  green: '#0EA06A',
  greenDark: '#0A7D53',
  greenSoft: '#DCF7EA',
  amber: '#D97706',
  amberSoft: '#FEF1D8',
  red: '#DC3D4B',
  redSoft: '#FDE5E7',
  purple: '#7C5CF0',
  purpleSoft: '#EDE8FF',
  shadow: '#123A6B',
  overlay: 'rgba(8, 24, 48, 0.55)',
  inputBg: '#F5F9FE',
};

const dark: ThemeColors = {
  mode: 'dark',
  isDark: true,
  background: '#081020',
  backgroundAlt: '#0D1829',
  surface: '#111D31',
  surfaceAlt: '#152238',
  surfaceRaised: '#1A2942',
  text: '#F2F7FF',
  textSecondary: '#C2D0E4',
  muted: '#8FA1B9',
  border: '#22324B',
  borderStrong: '#2F4462',
  primary: '#4D8DFF',
  primaryDark: '#2F6FE0',
  primarySoft: '#16294A',
  onPrimary: '#FFFFFF',
  green: '#2BC98C',
  greenDark: '#1BA473',
  greenSoft: '#0F2C24',
  amber: '#F2B04A',
  amberSoft: '#33260F',
  red: '#F2727F',
  redSoft: '#341A22',
  purple: '#9C86FF',
  purpleSoft: '#241E42',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.65)',
  inputBg: '#0E1A2D',
};

export const palettes: Record<ThemeMode, ThemeColors> = { light, dark };

export function useTheme() {
  const { data } = useApp();
  const mode = data.settings.theme;
  return useMemo(() => {
    const colors = palettes[mode];
    return {
      colors,
      mode,
      isDark: mode === 'dark',
      shadow: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: mode === 'dark' ? 0.35 : 0.08,
        shadowRadius: 18,
        elevation: 4,
      } as const,
      shadowSoft: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: mode === 'dark' ? 0.3 : 0.05,
        shadowRadius: 8,
        elevation: 2,
      } as const,
    };
  }, [mode]);
}

export const gradients = {
  hero: ['#1D6FF2', '#0EA06A'] as const,
  blue: ['#2C7DF7', '#1558C9'] as const,
  green: ['#12B377', '#0A7D53'] as const,
  sunrise: ['#F59E0B', '#EA580C'] as const,
  purple: ['#8B6CF6', '#5F41D8'] as const,
  mint: ['#22C98F', '#0EA06A'] as const,
};
