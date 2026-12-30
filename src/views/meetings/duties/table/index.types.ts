import { PageType } from '@views/components/page/index.types';

export type DutiesTableColumnType = {
  id: string;
  label: string;
};

export type DutiesTableCellType = {
  name: string;
  note?: string;
};

export type DutiesTableRowType = {
  id: string;
  date: string;
  event?: string;
  cells: Record<string, DutiesTableCellType | undefined>;
};

export type DutiesTablePageType = {
  id: string;
  columns: DutiesTableColumnType[];
  rows: DutiesTableRowType[];
};

export type TemplateMeetingDutiesTableProps = {
  congregation: string;
  lang: string;
  columns: DutiesTableColumnType[];
  rows: DutiesTableRowType[];
  orientation?: PageType['orientation'];
  fontSize?: number;
};
