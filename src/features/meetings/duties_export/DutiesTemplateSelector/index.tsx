import { useState } from 'react';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';

import { Box, FormControlLabel } from '@mui/material';
import { useBreakpoints } from '@hooks/index';
import FullscreenButton from '@features/meetings/midweek_export/fullscreen_button';
import Radio from '@components/radio';
import Typography from '@components/typography';
import {
  DutiesTemplateItemType,
  DutiesTemplateSelectorType,
} from './index.types';
import useDutiesTemplateSelector from './useDutiesTemplateSelector';

const DutiesTemplateItem = ({
  item,
  orientation,
  onChange,
  selected,
}: DutiesTemplateItemType) => {
  const [hovered, setHovered] = useState(false);
  const isLandscape = orientation === 'landscape';

  return (
    <Box
      sx={{
        display: 'flex',
        gap: '16px',
        flexDirection: 'column',
        alignItems: 'center',
        width: isLandscape ? '220px' : '180px',
      }}
    >
      <PhotoView src={item.src}>
        <Box
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          sx={{ position: 'relative', marginBottom: '-5px' }}
        >
          <img
            src={item.small}
            alt={item.name}
            style={{
              width: 'auto',
              height: isLandscape ? '155px' : '240px',
              borderRadius: '2.97px',
              cursor: 'pointer',
              border:
                selected === item.id
                  ? '2px solid var(--accent-main)'
                  : '2px solid var(--accent-200)',
              boxShadow: '0px 1.48px 5.94px 0px #1C1C1C1F',
            }}
          />
          <FullscreenButton show={hovered} />
        </Box>
      </PhotoView>

      <Box
        sx={{
          display: 'flex',
          gap: '8px',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <FormControlLabel
          sx={{ marginRight: 0 }}
          onClick={() => onChange(item.id)}
          control={<Radio checked={selected === item.id} />}
          label={
            <Typography align="center" className="h4">
              {item.name}
            </Typography>
          }
        />
        <Typography
          align="center"
          className="body-small-regular"
          sx={{
            color: 'var(--grey-400)',
          }}
        >
          {item.desc}
        </Typography>
      </Box>
    </Box>
  );
};

const DutiesTemplateSelector = (props: DutiesTemplateSelectorType) => {
  const { tabletDown } = useBreakpoints();

  const { images, handleChange } = useDutiesTemplateSelector(props);

  return (
    <PhotoProvider maskClosable={false} maskOpacity={0.5}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: tabletDown ? 'center' : 'flex-start',
        }}
      >
        {images.map((item) => (
          <DutiesTemplateItem
            key={item.id}
            item={item}
            orientation={props.orientation}
            onChange={handleChange}
            selected={props.selected}
          />
        ))}
      </Box>
    </PhotoProvider>
  );
};

export default DutiesTemplateSelector;
