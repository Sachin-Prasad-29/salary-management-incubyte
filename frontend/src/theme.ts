import { createTheme, type MantineColorsTuple, type MantineThemeOverride } from '@mantine/core';

/** UXMagic ACME Salary theme — frames Insights / Employees / Employee Detail. */
const navy: MantineColorsTuple = [
  '#EEF2F6',
  '#E9EFF5',
  '#D4DEE9',
  '#A8BDD3',
  '#7C9CBD',
  '#507BA7',
  '#1F3A5F',
  '#1A314F',
  '#15283F',
  '#101F2F',
];

const teal: MantineColorsTuple = [
  '#E5F2F0',
  '#CCE5E1',
  '#99CBC3',
  '#66B1A5',
  '#339787',
  '#0F766E',
  '#0C5E58',
  '#094742',
  '#062F2C',
  '#031816',
];

const danger: MantineColorsTuple = [
  '#FCECEC',
  '#F8D5D3',
  '#F0ABA7',
  '#E8817B',
  '#E0574F',
  '#C2413B',
  '#A33631',
  '#842C28',
  '#65211E',
  '#461715',
];

export const theme: MantineThemeOverride = createTheme({
  primaryColor: 'navy',
  colors: {
    navy,
    teal,
    danger,
  },
  fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
  fontFamilyMonospace: '"JetBrains Mono", ui-monospace, monospace',
  headings: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    fontWeight: '700',
  },
  defaultRadius: 'md',
  black: '#17212B',
  white: '#FFFFFF',
  other: {
    pageBackground: '#F6F8FA',
    cardBorder: '#D9E0E7',
    muted: '#EEF2F6',
    mutedForeground: '#5E6B78',
    inputBorder: '#C8D2DC',
    tertiary: '#0F766E',
  },
  components: {
    Button: {
      defaultProps: {
        radius: 'md',
      },
    },
    Card: {
      defaultProps: {
        radius: 'lg',
        withBorder: true,
        padding: 'lg',
      },
      styles: {
        root: {
          borderColor: '#D9E0E7',
        },
      },
    },
    Table: {
      defaultProps: {
        highlightOnHover: true,
      },
    },
    NavLink: {
      defaultProps: {
        borderRadius: 'md',
      },
    },
  },
});
