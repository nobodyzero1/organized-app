import { DutiesTemplateType } from '@definition/schedules';
import { PageType } from '@views/components/page/index.types';

export type DutiesTemplateSelectorType = {
  selected: DutiesTemplateType;
  orientation: NonNullable<PageType['orientation']>;
  onChange: (value: DutiesTemplateType) => void;
};

export type DutiesTemplateItemType = {
  selected: DutiesTemplateType;
  orientation: NonNullable<PageType['orientation']>;
  item: DutiesTemplateImageType;
  onChange: (value: DutiesTemplateType) => void;
};

export type DutiesTemplateImageType = {
  src: string;
  small: string;
  id: DutiesTemplateType;
  name: string;
  desc: string;
};
