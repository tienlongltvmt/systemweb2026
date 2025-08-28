import React from "react";

const icons = {
  arrowRight: (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M8 5.33325L12 9.99992L8 14.6666" stroke="#005FAF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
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
