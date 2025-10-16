import React from 'react';
import { Box } from '@mui/material';

const showPlanStatus = (key) => {
    switch (key) {
        case 'draft':
            return {
                label: 'Đang soạn thảo',
                bgr: '#F6F6F6',
                color: '#758598',
                value: 'draft'
            };
        case 'confirmed':
            return {
                label: 'Xác nhận',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: 'confirmed'
            };

        default:
            break;
    }
};

const BoxStatus = ({ status, style, title, titleStyles }) => {
  const statusInfo = showPlanStatus(status);

  if (!statusInfo) return null;

  return (
    <Box
      sx={{
        display: 'inline-block',
        px: '12px',
        py: '6px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        backgroundColor: statusInfo.bgr,
        color: statusInfo.color,
        ...style,
      }}
    >
      <span style={titleStyles}>{title || statusInfo.label}</span>
    </Box>
  );
};

export default BoxStatus;
