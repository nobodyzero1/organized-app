import { StyleSheet } from '@react-pdf/renderer';
import { getCSSPropertyValue } from '@utils/common';
import {
  CARD_RADIUS,
  DIVIDER_BORDER,
  EVENT_COLOR,
  SHADED_ROW_COLOR,
  TEXT_COLOR,
  TITLE_COLOR,
} from '../index.styles';

const BORDER_COLOR = '#A5B3DD';

export { CARD_RADIUS, DIVIDER_BORDER, EVENT_COLOR, SHADED_ROW_COLOR, TEXT_COLOR, TITLE_COLOR };

export const HEADER_DIVIDER_BORDER = '0.5px solid #8F9BD2';

const styles = StyleSheet.create({
  table: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
  headerRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: getCSSPropertyValue('--pdf-blue-main'),
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_RADIUS,
  },
  headerDateCell: {
    padding: '5px 4px 5px 8px',
    justifyContent: 'center',
    borderRight: HEADER_DIVIDER_BORDER,
  },
  headerCell: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    padding: '5px 5px',
    justifyContent: 'center',
    borderLeft: HEADER_DIVIDER_BORDER,
  },
  headerCellFirst: {
    borderLeft: 'none',
  },
  headerText: {
    fontWeight: 500,
    lineHeight: 1.2,
    color: TITLE_COLOR,
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    borderWidth: '0.5px',
    borderTop: '0px',
    borderColor: BORDER_COLOR,
    borderStyle: 'solid',
    borderBottomLeftRadius: CARD_RADIUS,
    borderBottomRightRadius: CARD_RADIUS,
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  dateCell: {
    padding: '4px 4px 4px 8px',
    borderRight: DIVIDER_BORDER,
    justifyContent: 'center',
  },
  dataCell: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    padding: '4px 5px',
    gap: '2px',
    justifyContent: 'center',
  },
  eventCell: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    padding: '4px 6px',
    justifyContent: 'center',
  },
  dateText: {
    fontWeight: 500,
    lineHeight: 1.15,
  },
  personText: {
    fontWeight: 400,
    lineHeight: 1.15,
  },
  noteText: {
    fontWeight: 400,
    lineHeight: 1.1,
    color: '#606060',
  },
});

export default styles;
