import {useWindowDimensions} from 'react-native';

/** Phone layout: below this width the desktop rows of the CRM screens do not fit (app-community#2048). */
export const COMPACT_MAX_WIDTH = 768;

export default function useCompact() {
  const {width} = useWindowDimensions();
  return width > 0 && width < COMPACT_MAX_WIDTH;
}
