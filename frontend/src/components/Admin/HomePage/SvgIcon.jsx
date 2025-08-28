import React from "react";

const icons = {
  arrowRight: (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16">
      <path d="M6 4l6 5-6 5" stroke="#005FAF" strokeWidth="2" fill="none" />
    </svg>
  ),
  // Thêm các icon khác nếu cần
};

const SvgIcon = ({ icon, width, height, style }) => {
  const svg = icons[icon];
  if (!svg) return null;
  return React.cloneElement(svg, { width, height, style });
};

export default SvgIcon;
