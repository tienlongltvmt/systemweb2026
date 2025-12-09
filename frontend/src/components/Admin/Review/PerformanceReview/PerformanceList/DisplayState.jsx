import React from 'react';
import { Box } from '@mui/material';
import { showKpiAsssessmentStatus } from '@commons/utils';

const DisplayState = ({ status, style, title, titleStyles }) => {
  const statusInfo = showKpiAsssessmentStatus(status);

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

export default DisplayState;