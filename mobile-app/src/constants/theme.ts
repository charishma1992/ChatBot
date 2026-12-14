/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#273449',
    background: '#F1F3F6',
    backgroundElement: '#F1F3F6',
    backgroundSelected: '#E4EAF3',
    textSecondary: '#687386',

    primary: '#3569C8',
    primaryLight: '#E4EAF5',
    surface: '#F8F9FB',
    border: '#E1E5EB',
    userBubble: '#DFE9F8',
    aiBubble: '#FFFFFF',
    inputBackground: '#F1F3F6',
    textPrimary: '#273449',
    muted: '#929AAA',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    primary: '#60A5FA',
    primaryLight: '#1E3A5F',
    surface: '#1F2937',
    border: '#374151',
    userBubble: '#1E3A5F',
    aiBubble: '#1F2937',
    inputBackground: '#111827',
    textPrimary: '#F9FAFB',
    textSecondary: '#D1D5DB',
    muted: '#9CA3AF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
