/**
 * AETHRA Design Tokens - Tailwind CSS Preset
 * Extends tokens from tokens.json for use in all AETHRA applications
 */

const tokens = require('./tokens.json');

/** Convert token object to Tailwind-compatible format */
function extractValues(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}-${key}` : key;
    if (value && typeof value === 'object' && 'value' in value) {
      result[newKey] = value.value;
    } else if (value && typeof value === 'object') {
      Object.assign(result, extractValues(value, newKey));
    }
  }
  return result;
}

/** Get semantic colors for a theme */
function getThemeColors(theme) {
  const colors = tokens.color.semantic[theme];
  const result = {};
  for (const [key, value] of Object.entries(colors)) {
    result[key] = value.value;
  }
  return result;
}

/** Create theme configuration */
function createThemeConfig(themeName, colorPrefix) {
  const colors = getThemeColors(themeName);
  const themeConfig = {
    colors: {
      [colorPrefix]: colors,
    },
  };
  return themeConfig;
}

module.exports = {
  presets: [],
  theme: {
    extend: {
      // ========================================================================
      // Colors - All themes available, use via theme classes
      // ========================================================================
      colors: {
        // Primitive colors (direct access)
        charcoal: tokens.color.primitive.charcoal.value,
        'aethra-green': tokens.color.primitive.aethraGreen.value,
        'solar-gold': tokens.color.primitive.solarGold.value,
        'warm-white': tokens.color.primitive.warmWhite.value,
        'vendor-bg': tokens.color.primitive.vendorBg.value,
        'vendor-card': tokens.color.primitive.vendorCard.value,
        'admin-white': tokens.color.primitive.adminWhite.value,
        'admin-subtle': tokens.color.primitive.adminSubtle.value,
        'critical-red': tokens.color.primitive.criticalRed.value,
        'success-green': tokens.color.primitive.successGreen.value,

        // Gray scale
        gray: {
          50: tokens.color.primitive.gray50.value,
          100: tokens.color.primitive.gray100.value,
          200: tokens.color.primitive.gray200.value,
          300: tokens.color.primitive.gray300.value,
          400: tokens.color.primitive.gray400.value,
          500: tokens.color.primitive.gray500.value,
          600: tokens.color.primitive.gray600.value,
          700: tokens.color.primitive.gray700.value,
          800: tokens.color.primitive.gray800.value,
          900: tokens.color.primitive.gray900.value,
          950: tokens.color.primitive.gray950.value,
        },

        // Semantic colors - Main Website (default theme)
        main: getThemeColors('main'),

        // Semantic colors - Vendor Portal
        vendor: getThemeColors('vendor'),

        // Semantic colors - Admin Portal
        admin: getThemeColors('admin'),

        // Default semantic aliases (Main theme as default)
        background: tokens.color.semantic.main.background.value,
        foreground: tokens.color.semantic.main.foreground.value,
        primary: tokens.color.semantic.main.primary.value,
        'primary-hover': tokens.color.semantic.main.primaryHover.value,
        accent: tokens.color.semantic.main.accent.value,
        'accent-hover': tokens.color.semantic.main.accentHover.value,
        border: tokens.color.semantic.main.border.value,
        card: tokens.color.semantic.main.card.value,
        muted: tokens.color.semantic.main.muted.value,
      },

      // ========================================================================
      // Spacing
      // ========================================================================
      spacing: extractValues(tokens.spacing.semantic),

      // Also expose primitive spacing
      spacingPrimitive: extractValues(tokens.spacing.primitive),

      // ========================================================================
      // Typography
      // ========================================================================
      fontFamily: {
        display: {
          main: tokens.typography.fontFamily.display.main.value.split(',')[0].replace(/'/g, ''),
          vendor: tokens.typography.fontFamily.display.vendor.value.split(',')[0].replace(/'/g, ''),
          admin: tokens.typography.fontFamily.display.admin.value.split(',')[0].replace(/'/g, ''),
          DEFAULT: tokens.typography.fontFamily.display.main.value,
        },
        ui: {
          main: tokens.typography.fontFamily.ui.main.value.split(',')[0].replace(/'/g, ''),
          vendor: tokens.typography.fontFamily.ui.vendor.value.split(',')[0].replace(/'/g, ''),
          admin: tokens.typography.fontFamily.ui.admin.value.split(',')[0].replace(/'/g, ''),
          DEFAULT: tokens.typography.fontFamily.ui.main.value,
        },
        mono: {
          main: tokens.typography.fontFamily.mono.main.value.split(',')[0].replace(/'/g, ''),
          vendor: tokens.typography.fontFamily.mono.vendor.value.split(',')[0].replace(/'/g, ''),
          admin: tokens.typography.fontFamily.mono.admin.value.split(',')[0].replace(/'/g, ''),
          DEFAULT: tokens.typography.fontFamily.mono.main.value,
        },
        // Default aliases
        display: tokens.typography.fontFamily.display.main.value,
        ui: tokens.typography.fontFamily.ui.main.value,
        mono: tokens.typography.fontFamily.mono.main.value,
        sans: tokens.typography.fontFamily.ui.main.value,
      },

      fontSize: extractValues(
        Object.fromEntries(
          Object.entries(tokens.typography.fontSize.semantic).map(([key, value]) => [
            key,
            [value.value, { lineHeight: value.lineHeight }],
          ])
        )
      ),

      fontWeight: extractValues(tokens.typography.fontWeight),

      letterSpacing: extractValues(tokens.typography.letterSpacing),

      // ========================================================================
      // Motion / Animation
      // ========================================================================
      transitionDuration: extractValues(tokens.motion.duration),

      transitionTimingFunction: extractValues(tokens.motion.easing),

      // ========================================================================
      // Shadows
      // ========================================================================
      boxShadow: extractValues(tokens.shadow.semantic),

      boxShadowPrimitive: extractValues(tokens.shadow.primitive),

      // ========================================================================
      // Z-Index
      // ========================================================================
      zIndex: extractValues(tokens.zIndex.semantic),

      zIndexPrimitive: extractValues(tokens.zIndex.primitive),

      // ========================================================================
      // Border Radius
      // ========================================================================
      borderRadius: extractValues(tokens.borderRadius.semantic),

      borderRadiusPrimitive: extractValues(tokens.borderRadius.primitive),

      // ========================================================================
      // Breakpoints
      // ========================================================================
      screens: extractValues(tokens.breakpoints),

      // ========================================================================
      // Theme Variants - for use with @apply or custom utilities
      // ========================================================================
      // These are exposed as CSS variables in css-vars.css and can be used
      // with the theme-* classes defined there
    },
  },

  // ========================================================================
  // Plugins
  // ========================================================================
  plugins: [
    // Plugin to add theme utilities
    function ({ addUtilities, theme }) {
      const newUtilities = {};

      // Theme color utilities (for direct use without CSS variables)
      const themes = ['main', 'vendor', 'admin'];
      themes.forEach((themeName) => {
        const colors = theme(`colors.${themeName}`);
        if (colors) {
          Object.entries(colors).forEach(([key, value]) => {
            newUtilities[`.theme-${themeName} .text-${key}`] = { color: value };
            newUtilities[`.theme-${themeName} .bg-${key}`] = { backgroundColor: value };
            newUtilities[`.theme-${themeName} .border-${key}`] = { borderColor: value };
          });
        }
      });

      addUtilities(newUtilities);
    },
  ],

  // ========================================================================
  // Content (for purging) - apps will configure their own
  // ========================================================================
  content: [],
};

/**
 * Helper function to create app-specific tailwind config
 * Usage in apps:
 * const aethraPreset = require('@aethra/design-tokens/tailwind.config.js');
 * module.exports = { presets: [aethraPreset], content: ['./src/**/*.{ts,tsx}'] };
 */
module.exports.createConfig = function (appContentPaths) {
  return {
    presets: [module.exports],
    content: appContentPaths,
  };
};