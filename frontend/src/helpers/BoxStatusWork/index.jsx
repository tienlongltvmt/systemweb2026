import React from 'react';
import { Box } from '@mui/material';

const STATUS_MAP = {
  "draft": { label: "Bản nháp", bg: "#F6F6F6", color: "#758598" },
  "started": { label: "Chờ tiếp nhận", bg: "#F6F6F6", color: "#758598" },
  "need_receive": { label: "Cần tiếp nhận", bg: "#EAEBEE", color: "#7C8694" },
  "waiting_done": { label: "Chờ xác nhận hoàn thành", bg: "#E0E0E0", color: "#3B4B5F" },
  "doing": { label: "Đang thực hiện", bg: "#E6F1FE", color: "#005FAF" },
  "refuse_done": { label: "Thực hiện lại", bg: "#E6F1FE", color: "#005FAF" },
  "save_request_request": { label: "Lưu trữ hồ sơ", bg: "#FFF5D8", color: "#A38801" },
  "flag_cancel": { label: "Huỷ", bg: "#FFEDED", color: "#EE0000" },
  "flag_reject": { label: "Từ chối", bg: "#FFC3C3", color: "#F31212" },
  "approved_request_request": { label: "Duyệt", bg: "#E0F5EB", color: "#00882D" },
  "refuse_request_request": { label: "Không duyệt", bg: "#FFF0E4", color: "#EE6300" },
  "refuse_after_approved_request_request": { label: "Huỷ sau duyệt", bg: "#FFF0E4", color: "#EE6300" },
  "closed": { label: "Hoàn thành", bg: "#C5FFE2", color: "#007E0F" },
};

const BoxStatusWork = ({ status, style, title, titleStyles }) => {

   const data = STATUS_MAP[status] || {
        label: "Không xác định",
        bg: "#EEE",
        color: "#666",
    };

  return (
    <Box
      sx={{
        display: 'inline-block',
        px: '12px',
        py: '6px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        backgroundColor: data.bg,
        color: data.color,
        ...style,
      }}
    >
      <span style={titleStyles}>{title || data.label}</span>
    </Box>
  );
};

export default BoxStatusWork;
