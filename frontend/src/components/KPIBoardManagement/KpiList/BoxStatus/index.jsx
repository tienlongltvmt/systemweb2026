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

        case 'wait':
            return {
                label: 'Chờ phê duyệt',
                bgr: '#FFF0E4',
                color: '#EE6300',
                value: 'wait'
            };

        case 'active':
            return {
                label: 'Hiệu lực',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: 'active'
            };

        case 'inactive':
            return {
                label: 'Hết hiệu lực',
                bgr: '#FFEDED',
                color: '#EE0000',
                value: 'inactive'
            };
        case 'refuse':
            return {
                label: 'Từ chối',
                bgr: '#FFC3C3',
                color: '#F31212',
                value: 'refuse'
            };

        case 'cancel':
            return {
                label: 'Hủy',
                bgr: '#FFEDED',
                color: '#EE0000',
                value: 'cancel'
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
        width: '100%',
        ...style,
      }}
    >
      <span style={titleStyles}>{title || statusInfo.label}</span>
    </Box>
  );
};

export default BoxStatus;
