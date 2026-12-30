import { Text, View } from '@react-pdf/renderer';
import { Document, Page, PageContent, PageHeader } from '@views/components';
import { IconDuties } from '@views/components/icons';
import { useAppTranslation } from '@hooks/index';
import { CARD_GAP, dateWidth } from '../packDuties';
import { TemplateMeetingDutiesTableProps } from './index.types';
import paginateTable from './paginateTable';
import styles, {
  CARD_RADIUS,
  DIVIDER_BORDER,
  EVENT_COLOR,
  SHADED_ROW_COLOR,
  TEXT_COLOR,
} from './index.styles';

const TemplateMeetingDutiesTable = ({
  congregation,
  columns,
  rows,
  lang,
  orientation = 'portrait',
  fontSize = 10,
}: TemplateMeetingDutiesTableProps) => {
  const { t } = useAppTranslation();

  const pages = paginateTable(columns, rows, fontSize, orientation);
  const dateColWidth = dateWidth(fontSize);
  const noteFontSize = Math.max(6, fontSize - 2);

  return (
    <Document title={t('tr_meetingDutiesSchedules')} lang={lang}>
      {pages.map((page) => (
        <Page key={page.id} orientation={orientation}>
          <PageContent gap={CARD_GAP}>
            <PageHeader
              congregationName={congregation}
              variant="secondary"
              icon={<IconDuties size={18} />}
              title={t('tr_meetingDutiesSchedules')}
              fixed
            />

            <View style={styles.table} wrap={false}>
              <View style={styles.headerRow}>
                <View style={{ ...styles.headerDateCell, width: dateColWidth }}>
                  <Text style={{ ...styles.headerText, fontSize }}>
                    {t('tr_date')}
                  </Text>
                </View>

                {page.columns.map((column, colIndex) => (
                  <View
                    key={column.id}
                    style={
                      colIndex === 0
                        ? { ...styles.headerCell, ...styles.headerCellFirst }
                        : styles.headerCell
                    }
                  >
                    <Text style={{ ...styles.headerText, fontSize }}>
                      {column.label}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.body}>
                {page.rows.map((row, rowIndex) => {
                  const last = rowIndex === page.rows.length - 1;
                  const color = row.event ? EVENT_COLOR : TEXT_COLOR;

                  return (
                    <View
                      key={row.id}
                      style={{
                        ...styles.row,
                        backgroundColor:
                          rowIndex % 2 === 0 ? SHADED_ROW_COLOR : undefined,
                        borderBottom: last ? 'none' : DIVIDER_BORDER,
                        borderBottomLeftRadius: last ? CARD_RADIUS : 0,
                        borderBottomRightRadius: last ? CARD_RADIUS : 0,
                      }}
                    >
                      <View style={{ ...styles.dateCell, width: dateColWidth }}>
                        <Text
                          style={{
                            ...styles.dateText,
                            fontSize,
                            color,
                          }}
                        >
                          {row.date}
                        </Text>
                      </View>

                      {row.event ? (
                        <View style={styles.eventCell}>
                          <Text
                            style={{
                              ...styles.personText,
                              fontSize,
                              color: EVENT_COLOR,
                            }}
                          >
                            {row.event}
                          </Text>
                        </View>
                      ) : (
                        page.columns.map((column, colIndex) => {
                          const cell = row.cells[column.id];

                          return (
                            <View
                              key={`${row.id}_${column.id}`}
                              style={{
                                ...styles.dataCell,
                                borderLeft:
                                  colIndex > 0 ? DIVIDER_BORDER : 'none',
                              }}
                            >
                              {cell?.note && (
                                <Text
                                  style={{
                                    ...styles.noteText,
                                    fontSize: noteFontSize,
                                  }}
                                >
                                  {cell.note}
                                </Text>
                              )}
                              {cell?.name && (
                                <Text
                                  style={{
                                    ...styles.personText,
                                    fontSize,
                                    color: TEXT_COLOR,
                                  }}
                                >
                                  {cell.name}
                                </Text>
                              )}
                            </View>
                          );
                        })
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          </PageContent>
        </Page>
      ))}
    </Document>
  );
};

export default TemplateMeetingDutiesTable;
