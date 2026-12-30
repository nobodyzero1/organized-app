import { PageType } from '@views/components/page/index.types';
import {
  CARD_HORIZONTAL_BORDER,
  CELL_DIVIDER_WIDTH,
  PERSON_GAP,
  dateWidth,
  pageBox,
} from '../packDuties';
import {
  DutiesTableColumnType,
  DutiesTablePageType,
  DutiesTableRowType,
} from './index.types';

type Orientation = NonNullable<PageType['orientation']>;

const HEADER_VERTICAL_PADDING = 10;
const HEADER_LINE_RATIO = 1.2;
const ROW_VERTICAL_PADDING = 8;
const CELL_HORIZONTAL_PADDING = 10;
const LINE_RATIO = 1.15;
const AVERAGE_CHAR_RATIO = 0.56;

const minColumnWidth = (fontSize: number) => Math.max(58, fontSize * 6.8);

const estimateLines = (text: string, fontSize: number, width: number) => {
  if (!text) return 0;

  const usable = Math.max(20, width);
  const words = text.split(/\s+/).filter(Boolean);
  const charWidth = AVERAGE_CHAR_RATIO * fontSize;

  let lines = 1;
  let currentWidth = 0;

  for (const word of words) {
    const wordWidth = word.length * charWidth;

    if (wordWidth > usable) {
      if (currentWidth > 0) {
        lines += 1;
        currentWidth = 0;
      }

      const wrapped = Math.ceil(wordWidth / usable);
      lines += wrapped - 1;
      currentWidth = wordWidth - (wrapped - 1) * usable;
      continue;
    }

    const spaceWidth = currentWidth > 0 ? charWidth : 0;

    if (currentWidth + spaceWidth + wordWidth > usable) {
      lines += 1;
      currentWidth = wordWidth;
    } else {
      currentWidth += spaceWidth + wordWidth;
    }
  }

  return lines;
};

const splitColumnGroups = (
  columns: DutiesTableColumnType[],
  availableWidth: number,
  fontSize: number
): DutiesTableColumnType[][] => {
  if (columns.length === 0) return [];

  const maxPerPage = Math.max(
    1,
    Math.floor(availableWidth / minColumnWidth(fontSize))
  );

  if (columns.length <= maxPerPage) return [columns];

  const groupCount = Math.ceil(columns.length / maxPerPage);
  const baseSize = Math.floor(columns.length / groupCount);
  const remainder = columns.length % groupCount;

  const groups: DutiesTableColumnType[][] = [];
  let offset = 0;

  for (let index = 0; index < groupCount; index++) {
    const size = baseSize + (index < remainder ? 1 : 0);
    groups.push(columns.slice(offset, offset + size));
    offset += size;
  }

  return groups;
};

const estimateHeaderHeight = (
  columns: DutiesTableColumnType[],
  colWidth: number,
  fontSize: number
) => {
  const textWidth = colWidth - CELL_HORIZONTAL_PADDING - CELL_DIVIDER_WIDTH;

  const maxLines = Math.max(
    1,
    ...columns.map((column) => estimateLines(column.label, fontSize, textWidth))
  );

  return HEADER_VERTICAL_PADDING + maxLines * fontSize * HEADER_LINE_RATIO;
};

const estimateRowHeight = (
  row: DutiesTableRowType,
  columns: DutiesTableColumnType[],
  colWidth: number,
  availableWidth: number,
  fontSize: number
) => {
  const lineHeight = fontSize * LINE_RATIO;
  const noteFontSize = Math.max(6, fontSize - 2);
  const noteLineHeight = noteFontSize * 1.1;

  if (row.event) {
    const eventLines = Math.max(
      1,
      estimateLines(row.event, fontSize, availableWidth - 12)
    );

    return ROW_VERTICAL_PADDING + eventLines * lineHeight + CELL_DIVIDER_WIDTH;
  }

  const textWidth = colWidth - CELL_HORIZONTAL_PADDING - CELL_DIVIDER_WIDTH;

  let maxCellHeight = lineHeight;

  for (const column of columns) {
    const cell = row.cells[column.id];

    if (!cell) continue;

    let cellHeight = 0;

    if (cell.note) {
      cellHeight +=
        estimateLines(cell.note, noteFontSize, textWidth) * noteLineHeight +
        PERSON_GAP;
    }

    if (cell.name) {
      cellHeight += estimateLines(cell.name, fontSize, textWidth) * lineHeight;
    }

    if (cellHeight > maxCellHeight) {
      maxCellHeight = cellHeight;
    }
  }

  return ROW_VERTICAL_PADDING + maxCellHeight + CELL_DIVIDER_WIDTH;
};

const paginateTable = (
  columns: DutiesTableColumnType[],
  rows: DutiesTableRowType[],
  fontSize: number,
  orientation: Orientation
): DutiesTablePageType[] => {
  const { width: pageWidth, height: maxHeight } = pageBox(orientation);
  const availableWidth =
    pageWidth - dateWidth(fontSize) - CARD_HORIZONTAL_BORDER;

  const columnGroups = splitColumnGroups(columns, availableWidth, fontSize);
  const pages: DutiesTablePageType[] = [];

  columnGroups.forEach((groupColumns, groupIndex) => {
    const colWidth = availableWidth / groupColumns.length;
    const headerHeight = estimateHeaderHeight(groupColumns, colWidth, fontSize);
    const availableBodyHeight = Math.max(
      40,
      maxHeight - headerHeight - CARD_HORIZONTAL_BORDER
    );

    let currentRows: DutiesTableRowType[] = [];
    let currentHeight = 0;
    let chunkIndex = 0;

    for (const row of rows) {
      const height = estimateRowHeight(
        row,
        groupColumns,
        colWidth,
        availableWidth,
        fontSize
      );

      if (currentRows.length > 0 && currentHeight + height > availableBodyHeight) {
        pages.push({
          id: `table_${groupIndex}_${chunkIndex}`,
          columns: groupColumns,
          rows: currentRows,
        });

        currentRows = [];
        currentHeight = 0;
        chunkIndex += 1;
      }

      currentRows.push(row);
      currentHeight += height;
    }

    if (currentRows.length > 0) {
      pages.push({
        id: `table_${groupIndex}_${chunkIndex}`,
        columns: groupColumns,
        rows: currentRows,
      });
    }
  });

  return pages;
};

export default paginateTable;
