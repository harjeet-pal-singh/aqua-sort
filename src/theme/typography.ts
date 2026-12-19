import { TextStyle } from 'react-native';
import { colors } from './colors';

export const typography: Record<string, TextStyle> = {
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.4,
  },
  heading: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.2,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    color: colors.text,
    lineHeight: 21,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
  },
  button: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.surface,
  },
};
