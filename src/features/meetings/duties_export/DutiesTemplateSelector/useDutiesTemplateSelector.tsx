import { useMemo } from 'react';
import { useAppTranslation } from '@hooks/index';
import { DutiesTemplateType } from '@definition/schedules';
import {
  DutiesTemplateImageType,
  DutiesTemplateSelectorType,
} from './index.types';
import dutiesCardsPortrait from '@assets/img/duties_cards.svg?url';
import dutiesCardsLandscape from '@assets/img/duties_cards_landscape.svg?url';
import dutiesTablePortrait from '@assets/img/duties_table.svg?url';
import dutiesTableLandscape from '@assets/img/duties_table_landscape.svg?url';

const useDutiesTemplateSelector = ({
  orientation,
  onChange,
}: DutiesTemplateSelectorType) => {
  const { t } = useAppTranslation();

  const images: DutiesTemplateImageType[] = useMemo(() => {
    const cardsPreview =
      orientation === 'landscape' ? dutiesCardsLandscape : dutiesCardsPortrait;
    const tablePreview =
      orientation === 'landscape' ? dutiesTableLandscape : dutiesTablePortrait;

    return [
      {
        src: cardsPreview,
        small: cardsPreview,
        id: 'cards',
        name: t('tr_templateDutiesCardsName'),
        desc: t('tr_templateDutiesCardsDesc'),
      },
      {
        src: tablePreview,
        small: tablePreview,
        id: 'table',
        name: t('tr_templateDutiesTableName'),
        desc: t('tr_templateDutiesTableDesc'),
      },
    ];
  }, [orientation, t]);

  const handleChange = (template: DutiesTemplateType) => {
    onChange(template);
  };

  return { images, handleChange };
};

export default useDutiesTemplateSelector;
