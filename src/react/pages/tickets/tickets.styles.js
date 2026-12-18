import {useMemo} from 'react';
import {StyleSheet, useWindowDimensions} from 'react-native';
import useChatPalette from '../../components/conversation/useChatPalette';
import useCompact from '../../hooks/useCompact';

/*
 * @agents Ticket funnel/modal styles. Colors come only from the theme (useChatPalette → theme store +
 * company theme); no color literals here (agents-brain-community code-quality: theme tokens only).
 */
const baseStyles = p => ({
  root: {flex: 1, backgroundColor: p.background},
  header: {flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderBottomWidth: 1, borderBottomColor: p.border},
  headerText: {flex: 1, minWidth: 0},
  title: {color: p.text, fontSize: 18, fontWeight: '700'},
  subtitle: {color: p.muted, fontSize: 12, marginTop: 2},
  search: {minWidth: 180, maxWidth: 280, flex: 1, borderWidth: 1, borderColor: p.inputBorder, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, color: p.inputText, backgroundColor: p.input},
  board: {flex: 1},
  boardContent: {padding: 12, gap: 12},
  column: {width: 290, backgroundColor: p.panel, borderRadius: 12, borderTopWidth: 3, borderTopColor: p.primary, maxHeight: '100%'},
  columnHeader: {flexDirection: 'row', justifyContent: 'space-between', padding: 10},
  columnTitle: {color: p.text, fontWeight: '700', fontSize: 13, textTransform: 'capitalize'},
  columnCount: {color: p.muted, fontSize: 12},
  columnBody: {paddingHorizontal: 8, paddingBottom: 8},
  card: {backgroundColor: p.otherBubble, borderWidth: 1, borderColor: p.border, borderRadius: 10, padding: 10, marginBottom: 8},
  cardTitle: {color: p.text, fontSize: 13, fontWeight: '600'},
  cardMeta: {color: p.muted, fontSize: 11, marginTop: 4},
  badges: {flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6},
  badge: {borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: p.chip},
  badgeAi: {backgroundColor: p.chipActive},
  badgeText: {color: p.chipText, fontSize: 10, fontWeight: '600'},
  badgeAiText: {color: p.chipActiveText},
  cardActions: {flexDirection: 'row', gap: 6, marginTop: 8},
  iconBtn: {borderWidth: 1, borderColor: p.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4},
  iconBtnText: {color: p.text, fontSize: 12},
  emptyText: {color: p.muted, fontSize: 12, padding: 8},
  // view switch (kanban / list) and list view, app-community#1774
  viewToggle: {flexDirection: 'row', gap: 4},
  viewBtn: {borderWidth: 1, borderColor: p.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: p.panel},
  // Active = outlined + bold: readable in any company theme (chipActiveText can lack contrast).
  viewBtnActive: {borderColor: p.chipActive, borderWidth: 2},
  viewBtnText: {color: p.text, fontSize: 12, fontWeight: '600'},
  viewBtnTextActive: {color: p.text, fontWeight: '800'},
  listWrap: {flex: 1},
  stageBar: {flexGrow: 0, borderBottomWidth: 1, borderBottomColor: p.border},
  stageBarContent: {padding: 8, gap: 6},
  list: {flex: 1},
  listContent: {padding: 12, gap: 8},
  row: {flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: p.otherBubble, borderWidth: 1, borderColor: p.border, borderRadius: 10, padding: 10},
  rowMain: {flex: 1, minWidth: 0},
  rowActions: {flexDirection: 'row', gap: 6},
  section: {borderTopWidth: 1, borderTopColor: p.border, padding: 12, gap: 8},
  sectionTitle: {color: p.text, fontSize: 14, fontWeight: '700'},
  stagePill: {borderWidth: 1, borderColor: p.chipActive, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3, maxWidth: 160},
  stagePillText: {color: p.text, fontSize: 11, fontWeight: '600', textTransform: 'capitalize'},
  spinner: {marginTop: 24},
  input: {flex: 1, minHeight: 40, maxHeight: 140, borderWidth: 1, borderColor: p.inputBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, color: p.inputText, backgroundColor: p.input},
  primaryBtn: {backgroundColor: p.chipActive, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', justifyContent: 'center'},
  primaryBtnText: {color: p.chipActiveText, fontWeight: '700'},
  ghostBtn: {borderWidth: 1, borderColor: p.chipActive, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8},
  ghostBtnText: {color: p.chipActive, fontWeight: '600', fontSize: 12},
  // modal
  modalBackdrop: {flex: 1, backgroundColor: p.overlay, justifyContent: 'center', alignItems: 'center', padding: 16},
  modalCard: {width: '100%', maxWidth: 480, backgroundColor: p.modalBackground || p.panel, borderRadius: 14, padding: 16, gap: 10},
  modalTitle: {color: p.modalHeaderText || p.text, fontSize: 16, fontWeight: '700'},
  modalText: {color: p.modalText || p.muted, fontSize: 13, lineHeight: 18},
  modalInput: {minHeight: 90, flex: 0},
  modalActions: {flexDirection: 'row', justifyContent: 'flex-end', gap: 8},
});

/** Smallest touch target on phones, in px. */
const TOUCH = 44;

/*
 * Phone overrides (app-community#2048), merged over the base styles: the header becomes two rows, the list
 * rows stack title / stage + actions, and every control is at least TOUCH px high. Inputs use 16 px because
 * Safari on iPhone zooms the page when a smaller field gets focus.
 */
const compactStyles = width => ({
  header: {flexDirection: 'column', alignItems: 'stretch', gap: 10},
  headerRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  viewToggle: {flexShrink: 0},
  viewBtn: {minHeight: TOUCH, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center'},
  viewBtnText: {fontSize: 13},
  search: {minWidth: 0, maxWidth: '100%', minHeight: TOUCH, fontSize: 16},
  primaryBtn: {minHeight: TOUCH, flexShrink: 0},
  ghostBtn: {minHeight: TOUCH, alignItems: 'center', justifyContent: 'center'},
  ghostBtnText: {fontSize: 14},
  iconBtn: {minWidth: TOUCH, minHeight: TOUCH, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center'},
  iconBtnText: {fontSize: 13},
  stageBar: {flexShrink: 0},
  stageBarContent: {paddingHorizontal: 12},
  row: {flexWrap: 'wrap', padding: 12},
  rowMain: {flexGrow: 1, flexShrink: 1, flexBasis: '100%'},
  rowActions: {marginLeft: 'auto'},
  stagePill: {maxWidth: '100%', paddingVertical: 5},
  stagePillText: {fontSize: 12},
  cardTitle: {fontSize: 15},
  cardMeta: {fontSize: 13},
  badgeText: {fontSize: 11},
  cardActions: {flexWrap: 'wrap'},
  emptyText: {fontSize: 14},
  // The next column stays partly visible, so the sideways swipe is discoverable.
  column: {width: Math.min(340, width - 56)},
  columnTitle: {fontSize: 15},
  columnCount: {fontSize: 13},
  input: {fontSize: 16},
  modalText: {fontSize: 14, lineHeight: 20},
});

export const makeTicketStyles = (p, compactWidth = 0) => {
  const styles = baseStyles(p);
  if (compactWidth) {
    Object.entries(compactStyles(compactWidth)).forEach(([key, value]) => {
      styles[key] = {...styles[key], ...value};
    });
  }
  return StyleSheet.create(styles);
};

/** `responsive: true` applies the phone overrides below COMPACT_MAX_WIDTH; wider screens never change. */
export default function useTicketStyles({responsive = false} = {}) {
  const palette = useChatPalette();
  const {width} = useWindowDimensions();
  const compact = useCompact() && responsive;
  const compactWidth = compact ? width : 0;
  const styles = useMemo(() => makeTicketStyles(palette, compactWidth), [palette, compactWidth]);
  return {styles, palette, compact};
}
