import { ChapterId } from '../../game/types';
import { colors } from '../../theme/colors';

export type ChapterMeta = {
  id: ChapterId;
  title: string;
  subtitle: string;
  accentColor: string;
};

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'desk',
    title: 'Desk',
    subtitle: 'Clear the workspace',
    accentColor: colors.primary,
  },
  {
    id: 'kitchen',
    title: 'Kitchen',
    subtitle: 'Organize counters & shelves',
    accentColor: colors.secondary,
  },
  {
    id: 'bedroom',
    title: 'Bedroom',
    subtitle: 'Tidy drawers & laundry',
    accentColor: colors.accent,
  },
  {
    id: 'travel',
    title: 'Travel',
    subtitle: 'Pack every compartment',
    accentColor: colors.primary,
  },
  {
    id: 'garden',
    title: 'Garden',
    subtitle: 'Arrange pots & tools',
    accentColor: colors.success,
  },
];
