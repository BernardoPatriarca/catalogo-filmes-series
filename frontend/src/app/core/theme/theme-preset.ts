import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import type { Preset } from '@primeuix/themes/types';

// As paletas próprias (brand, ink) são válidas em tempo de execução, mas não existem no tipo
// Primitive do Aura, por isso a conversão explícita para Preset.
const catalogoTokens = {
  primitive: {
    brand: {
      50: '#FFF0F1',
      100: '#FFDCDE',
      200: '#FFB8BC',
      300: '#FF858C',
      400: '#FA424B',
      500: '#E50914',
      600: '#C8070F',
      700: '#B20710',
      800: '#831010',
      900: '#5E0B0B',
      950: '#3A0505',
    },
    ink: {
      0: '#FFFFFF',
      50: '#E5E5E5',
      100: '#CCCCCC',
      200: '#B3B3B3',
      300: '#999999',
      400: '#808080',
      500: '#5C5C5C',
      600: '#454545',
      700: '#2F2F2F',
      800: '#1C1C1C',
      900: '#141414',
      950: '#0B0B0B',
    },
  },
  semantic: {
    primary: {
      50: '{brand.50}',
      100: '{brand.100}',
      200: '{brand.200}',
      300: '{brand.300}',
      400: '{brand.400}',
      500: '{brand.500}',
      600: '{brand.600}',
      700: '{brand.700}',
      800: '{brand.800}',
      900: '{brand.900}',
      950: '{brand.950}',
    },
    focusRing: {
      width: '2px',
      style: 'solid',
      color: '#FFFFFF',
      offset: '2px',
    },
    colorScheme: {
      dark: {
        surface: {
          0: '#FFFFFF',
          50: '{ink.50}',
          100: '{ink.100}',
          200: '{ink.200}',
          300: '{ink.300}',
          400: '{ink.400}',
          500: '{ink.500}',
          600: '{ink.600}',
          700: '{ink.700}',
          800: '{ink.800}',
          900: '{ink.900}',
          950: '{ink.950}',
        },
        primary: {
          color: '{brand.500}',
          contrastColor: '#FFFFFF',
          hoverColor: '#F6121D',
          activeColor: '{brand.700}',
        },
        highlight: {
          background: 'rgba(229, 9, 20, 0.16)',
          focusBackground: 'rgba(229, 9, 20, 0.24)',
          color: '#FFFFFF',
          focusColor: '#FFFFFF',
        },
        content: {
          background: '#1C1C1C',
          hoverBackground: '#252525',
          borderColor: '#2E2E2E',
          color: '#E5E5E5',
          hoverColor: '#FFFFFF',
        },
        text: {
          color: '#E5E5E5',
          hoverColor: '#FFFFFF',
          mutedColor: '#B3B3B3',
          hoverMutedColor: '#E5E5E5',
        },
        formField: {
          background: '#252525',
          disabledBackground: '#1C1C1C',
          filledBackground: '#252525',
          filledFocusBackground: '#2F2F2F',
          borderColor: '#454545',
          hoverBorderColor: '#808080',
          focusBorderColor: '#FFFFFF',
          invalidBorderColor: '#E5484D',
          color: '#FFFFFF',
          placeholderColor: '#808080',
        },
        overlay: {
          modal: { background: '#1C1C1C', borderColor: '#2E2E2E', color: '#E5E5E5' },
          popover: { background: '#252525', borderColor: '#2E2E2E', color: '#E5E5E5' },
          select: { background: '#252525', borderColor: '#2E2E2E', color: '#E5E5E5' },
        },
      },
    },
  },
};

export const CatalogoPreset = definePreset(Aura, catalogoTokens as Preset);
