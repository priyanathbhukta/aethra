/**
 * AETHRA Design Tokens - TypeScript Exports
 * Single source of truth for all design decisions
 * Consumed as CSS variables + TypeScript constants
 */

import tokens from '../tokens.json' with { type: 'json' };

// ============================================================================
// Branded Types for Type Safety
// ============================================================================

/** Branded type for color values */
export type ColorValue = string & { readonly __brand: unique symbol };

/** Branded type for spacing values */
export type SpacingValue = string & { readonly __brand: unique symbol };

/** Branded type for font size values */
export type FontSizeValue = string & { readonly __brand: unique symbol };

/** Branded type for font weight values */
export type FontWeightValue = string & { readonly __brand: unique symbol };

/** Branded type for line height values */
export type LineHeightValue = string & { readonly __brand: unique symbol };

/** Branded type for duration values */
export type DurationValue = string & { readonly __brand: unique symbol };

/** Branded type for easing values */
export type EasingValue = string & { readonly __brand: unique symbol };

/** Branded type for shadow values */
export type ShadowValue = string & { readonly __brand: unique symbol };

/** Branded type for z-index values */
export type ZIndexValue = number & { readonly __brand: unique symbol };

/** Branded type for border radius values */
export type BorderRadiusValue = string & { readonly __brand: unique symbol };

// ============================================================================
// Theme Types (matching tokens.json)
// ============================================================================

export type AppThemeName = 'main' | 'vendor' | 'admin';

export interface ThemeColors {
  background: ColorValue;
  surface: ColorValue;
  surfaceElevated: ColorValue;
  primary: ColorValue;
  primaryHover: ColorValue;
  primaryActive: ColorValue;
  secondary: ColorValue;
  secondaryHover: ColorValue;
  secondaryActive: ColorValue;
  textPrimary: ColorValue;
  textSecondary: ColorValue;
  textMuted: ColorValue;
  border: ColorValue;
  borderFocus: ColorValue;
  error: ColorValue;
  warning: ColorValue;
  success: ColorValue;
  info: ColorValue;
}

// ============================================================================
// Token Interfaces matching tokens.json structure
// ============================================================================

export interface ColorTokens {
  main: ThemeColors;
  vendor: ThemeColors;
  admin: ThemeColors;
  semantic: {
    focusRing: ColorValue;
    selection: ColorValue;
    overlay: ColorValue;
    tooltip: ColorValue;
  };
}

export interface SpacingTokens {
  '0': SpacingValue;
  '1': SpacingValue;
  '2': SpacingValue;
  '3': SpacingValue;
  '4': SpacingValue;
  '5': SpacingValue;
  '6': SpacingValue;
  '8': SpacingValue;
  '10': SpacingValue;
  '12': SpacingValue;
  '16': SpacingValue;
  '20': SpacingValue;
  '24': SpacingValue;
  '32': SpacingValue;
}

export interface TypographyTokens {
  fontFamilies: {
    display: string[];
    ui: string[];
    mono: string[];
    adminDisplay: string[];
    adminMono: string[];
  };
  fontSizes: {
    xs: FontSizeValue;
    sm: FontSizeValue;
    base: FontSizeValue;
    lg: FontSizeValue;
    xl: FontSizeValue;
    '2xl': FontSizeValue;
    '3xl': FontSizeValue;
    '4xl': FontSizeValue;
    '5xl': FontSizeValue;
    '6xl': FontSizeValue;
  };
  fontWeights: {
    normal: FontWeightValue;
    medium: FontWeightValue;
    semibold: FontWeightValue;
    bold: FontWeightValue;
    extrabold: FontWeightValue;
  };
  lineHeights: {
    tight: LineHeightValue;
    snug: LineHeightValue;
    normal: LineHeightValue;
    relaxed: LineHeightValue;
  };
  letterSpacings: {
    tight: string;
    normal: string;
    wide: string;
    wider: string;
    widest: string;
  };
}

export interface MotionTokens {
  durations: {
    instant: DurationValue;
    fast: DurationValue;
    normal: DurationValue;
    slow: DurationValue;
    slower: DurationValue;
  };
  easings: {
    linear: EasingValue;
    easeIn: EasingValue;
    easeOut: EasingValue;
    easeInOut: EasingValue;
    spring: EasingValue;
    bounce: EasingValue;
  };
  reducedMotion: {
    durations: {
      instant: DurationValue;
      fast: DurationValue;
      normal: DurationValue;
      slow: DurationValue;
      slower: DurationValue;
    };
  };
}

export interface ShadowTokens {
  none: ShadowValue;
  xs: ShadowValue;
  sm: ShadowValue;
  md: ShadowValue;
  lg: ShadowValue;
  xl: ShadowValue;
  '2xl': ShadowValue;
  inner: ShadowValue;
  glow: ShadowValue;
  glowStrong: ShadowValue;
}

export interface ZIndexTokens {
  hide: ZIndexValue;
  base: ZIndexValue;
  dropdown: ZIndexValue;
  sticky: ZIndexValue;
  fixed: ZIndexValue;
  modalBackdrop: ZIndexValue;
  modal: ZIndexValue;
  popover: ZIndexValue;
  tooltip: ZIndexValue;
  toast: ZIndexValue;
}

export interface BorderRadiusTokens {
  none: BorderRadiusValue;
  sm: BorderRadiusValue;
  md: BorderRadiusValue;
  lg: BorderRadiusValue;
  xl: BorderRadiusValue;
  '2xl': BorderRadiusValue;
  full: BorderRadiusValue;
}

export interface BreakpointTokens {
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
}

export interface TransitionTokens {
  fast: string;
  normal: string;
  slow: string;
}

export interface DesignTokens {
  colors: ColorTokens;
  spacing: SpacingTokens;
  typography: TypographyTokens;
  motion: MotionTokens;
  shadows: ShadowTokens;
  zIndex: ZIndexTokens;
  borderRadius: BorderRadiusTokens;
  breakpoints: BreakpointTokens;
  transitions: TransitionTokens;
}

// ============================================================================
// Type-safe key types for token accessors
// ============================================================================

type SpacingKey = keyof SpacingTokens;
type FontSizeKey = keyof TypographyTokens['fontSizes'];
type FontWeightKey = keyof TypographyTokens['fontWeights'];
type LineHeightKey = keyof TypographyTokens['lineHeights'];
type LetterSpacingKey = keyof TypographyTokens['letterSpacings'];
type DurationKey = keyof MotionTokens['durations'];
type EasingKey = keyof MotionTokens['easings'];
type ShadowKey = keyof ShadowTokens;
type ZIndexKey = keyof ZIndexTokens;
type BorderRadiusKey = keyof BorderRadiusTokens;
type BreakpointKey = keyof BreakpointTokens;
type TransitionKey = keyof TransitionTokens;
type ThemeColorKey = keyof ThemeColors;
type SemanticColorKey = keyof ColorTokens['semantic'];
type FontFamilyKey = keyof TypographyTokens['fontFamilies'];

// ============================================================================
// Token Accessors (with branded types)
// ============================================================================

/** Get theme colors by theme name */
export function getThemeColors(theme: AppThemeName): ThemeColors {
  return tokens.colors[theme] as ThemeColors;
}

/** Get color by theme and scale */
export function getColor(theme: AppThemeName, scale: ThemeColorKey): ColorValue {
  return tokens.colors[theme]?.[scale] as ColorValue;
}

/** Get semantic color */
export function getSemanticColor(key: SemanticColorKey): ColorValue {
  return tokens.colors.semantic[key] as ColorValue;
}

/** Get spacing value by key */
export function getSpacing(key: SpacingKey): SpacingValue {
  return tokens.spacing[key] as SpacingValue;
}

/** Get font family array by category */
export function getFontFamily(category: FontFamilyKey): string[] {
  return tokens.typography.fontFamilies[category];
}

/** Get font family as CSS string */
export function getFontFamilyString(category: FontFamilyKey): string {
  return tokens.typography.fontFamilies[category].join(', ');
}

/** Get font size value by key */
export function getFontSize(key: FontSizeKey): FontSizeValue {
  return tokens.typography.fontSizes[key] as FontSizeValue;
}

/** Get font weight value by key */
export function getFontWeight(key: FontWeightKey): FontWeightValue {
  return tokens.typography.fontWeights[key] as FontWeightValue;
}

/** Get line height value by key */
export function getLineHeight(key: LineHeightKey): LineHeightValue {
  return tokens.typography.lineHeights[key] as LineHeightValue;
}

/** Get letter spacing value by key */
export function getLetterSpacing(key: LetterSpacingKey): string {
  return tokens.typography.letterSpacings[key];
}

/** Get motion duration by key */
export function getDuration(key: DurationKey, reducedMotion = false): DurationValue {
  if (reducedMotion) {
    return tokens.motion.reducedMotion.durations[key] as DurationValue;
  }
  return tokens.motion.durations[key] as DurationValue;
}

/** Get motion easing by key */
export function getEasing(key: EasingKey): EasingValue {
  return tokens.motion.easings[key] as EasingValue;
}

/** Get shadow value by key */
export function getShadow(key: ShadowKey): ShadowValue {
  return tokens.shadows[key] as ShadowValue;
}

/** Get z-index value by key */
export function getZIndex(key: ZIndexKey): ZIndexValue {
  return parseInt(tokens.zIndex[key], 10) as ZIndexValue;
}

/** Get border radius value by key */
export function getBorderRadius(key: BorderRadiusKey): BorderRadiusValue {
  return tokens.borderRadius[key] as BorderRadiusValue;
}

/** Get breakpoint value by key */
export function getBreakpoint(key: BreakpointKey): string {
  return tokens.breakpoints[key];
}

/** Get transition value by key */
export function getTransition(key: TransitionKey): string {
  return tokens.transitions[key];
}

// ============================================================================
// CSS Variable Generators
// ============================================================================

/** Generate CSS variable name from token path */
export function cssVar(path: string): string {
  return `--aethra-${path.replace(/\./g, '-')}`;
}

/** Generate all CSS variables for a theme */
export function generateThemeCssVars(theme: AppThemeName): Record<string, string> {
  const colors = tokens.colors[theme];
  const vars: Record<string, string> = {};

  Object.entries(colors).forEach(([key, value]) => {
    vars[cssVar(`color-${theme}-${key}`)] = value;
  });

  return vars;
}

/** Get all tokens as plain object (for serialization) */
export function getAllTokens(): DesignTokens {
  return tokens as unknown as DesignTokens;
}

// ============================================================================
// Theme configurations for each application
// ============================================================================

export const themes = {
  main: {
    name: 'main' as const,
    colors: tokens.colors.main,
    fonts: {
      display: tokens.typography.fontFamilies.display,
      ui: tokens.typography.fontFamilies.ui,
      mono: tokens.typography.fontFamilies.mono,
    },
  },
  vendor: {
    name: 'vendor' as const,
    colors: tokens.colors.vendor,
    fonts: {
      display: tokens.typography.fontFamilies.display,
      ui: tokens.typography.fontFamilies.ui,
      mono: tokens.typography.fontFamilies.mono,
    },
  },
  admin: {
    name: 'admin' as const,
    colors: tokens.colors.admin,
    fonts: {
      display: tokens.typography.fontFamilies.adminDisplay,
      ui: tokens.typography.fontFamilies.ui,
      mono: tokens.typography.fontFamilies.adminMono,
    },
  },
} as const;

export type ThemeName = keyof typeof themes;
export type ThemeConfig = typeof themes[ThemeName];

// ============================================================================
// CSS Variables Object (for manual use)
// ============================================================================

export const cssVars = {
  colors: {
    main: Object.fromEntries(
      Object.entries(tokens.colors.main).map(([key, value]) => [
        `--aethra-color-main-${key}`,
        value,
      ])
    ),
    vendor: Object.fromEntries(
      Object.entries(tokens.colors.vendor).map(([key, value]) => [
        `--aethra-color-vendor-${key}`,
        value,
      ])
    ),
    admin: Object.fromEntries(
      Object.entries(tokens.colors.admin).map(([key, value]) => [
        `--aethra-color-admin-${key}`,
        value,
      ])
    ),
    semantic: Object.fromEntries(
      Object.entries(tokens.colors.semantic).map(([key, value]) => [
        `--aethra-color-semantic-${key}`,
        value,
      ])
    ),
  },
  spacing: Object.fromEntries(
    Object.entries(tokens.spacing).map(([key, value]) => [
      `--aethra-spacing-${key}`,
      value,
    ])
  ),
  typography: {
    fontFamilies: Object.fromEntries(
      Object.entries(tokens.typography.fontFamilies).map(([key, value]) => [
        `--aethra-font-family-${key}`,
        value.join(', '),
      ])
    ),
    fontSizes: Object.fromEntries(
      Object.entries(tokens.typography.fontSizes).map(([key, value]) => [
        `--aethra-font-size-${key}`,
        value,
      ])
    ),
    fontWeights: Object.fromEntries(
      Object.entries(tokens.typography.fontWeights).map(([key, value]) => [
        `--aethra-font-weight-${key}`,
        value,
      ])
    ),
    lineHeights: Object.fromEntries(
      Object.entries(tokens.typography.lineHeights).map(([key, value]) => [
        `--aethra-line-height-${key}`,
        value,
      ])
    ),
    letterSpacings: Object.fromEntries(
      Object.entries(tokens.typography.letterSpacings).map(([key, value]) => [
        `--aethra-letter-spacing-${key}`,
        value,
      ])
    ),
  },
  motion: {
    durations: Object.fromEntries(
      Object.entries(tokens.motion.durations).map(([key, value]) => [
        `--aethra-motion-duration-${key}`,
        value,
      ])
    ),
    easings: Object.fromEntries(
      Object.entries(tokens.motion.easings).map(([key, value]) => [
        `--aethra-motion-easing-${key}`,
        value,
      ])
    ),
  },
  shadows: Object.fromEntries(
    Object.entries(tokens.shadows).map(([key, value]) => [
      `--aethra-shadow-${key}`,
      value,
    ])
  ),
  borderRadius: Object.fromEntries(
    Object.entries(tokens.borderRadius).map(([key, value]) => [
      `--aethra-radius-${key}`,
      value,
    ])
  ),
  zIndex: Object.fromEntries(
    Object.entries(tokens.zIndex).map(([key, value]) => [
      `--aethra-z-${key}`,
      String(value),
    ])
  ),
  breakpoints: Object.fromEntries(
    Object.entries(tokens.breakpoints).map(([key, value]) => [
      `--aethra-breakpoint-${key}`,
      value,
    ])
  ),
} as const;

// ============================================================================
// Utility type for theme-aware components
// ============================================================================

export type ThemeAwareProps<T extends ThemeName = ThemeName> = {
  theme?: T;
};

// ============================================================================
// Default Export
// ============================================================================

export default tokens;

// ============================================================================
// Re-export tokens.json for direct access
// ============================================================================

export { tokens as rawTokens };