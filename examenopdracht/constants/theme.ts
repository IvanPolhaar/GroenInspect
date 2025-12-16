/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#10b981'; // Emerald green
const tintColorDark = '#34d399'; // Lighter emerald

export const Colors = {
  light: {
    text: '#1f2937',
    background: '#f9fafb',
    backgroundSecondary: '#ffffff',
    tint: tintColorLight,
    tintSecondary: '#059669',
    icon: '#6b7280',
    tabIconDefault: '#9ca3af',
    tabIconSelected: tintColorLight,
    border: '#e5e7eb',
    error: '#ef4444',
    warning: '#f59e0b',
    success: '#10b981',
    card: '#ffffff',
    shadow: '#000000',
    gradient1: '#10b981',
    gradient2: '#059669',
  },
  dark: {
    text: '#f9fafb',
    background: '#111827',
    backgroundSecondary: '#1f2937',
    tint: tintColorDark,
    tintSecondary: '#10b981',
    icon: '#9ca3af',
    tabIconDefault: '#6b7280',
    tabIconSelected: tintColorDark,
    border: '#374151',
    error: '#f87171',
    warning: '#fbbf24',
    success: '#34d399',
    card: '#1f2937',
    shadow: '#000000',
    gradient1: '#34d399',
    gradient2: '#10b981',
  },
};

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
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
