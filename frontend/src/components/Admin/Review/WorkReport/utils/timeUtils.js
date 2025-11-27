// Hàm chuyển đổi format thời gian từ "5h30p" thành "5 giờ 30 phút"
export const formatTimeDisplay = (timeString) => {
  if (!timeString || timeString === '0') {
    return '0';
  }

  // Xử lý format "5h30p" hoặc "24h00p"
  const timeMatch = timeString.match(/^(\d+)h(\d+)p$/);
  
  if (timeMatch) {
    const hours = parseInt(timeMatch[1]);
    const minutes = parseInt(timeMatch[2]);
    
    if (hours === 0 && minutes === 0) {
      return '0';
    }
    
    if (hours === 0) {
      return `${minutes} phút`;
    }
    
    if (minutes === 0) {
      return `${hours} giờ`;
    }
    
    return `${hours} giờ ${minutes} phút`;
  }
  
  // Nếu không match format, trả về nguyên bản
  return timeString;
};

// Hàm parse thời gian thành số phút để tính toán
export const parseTimeToMinutes = (timeString) => {
  if (!timeString || timeString === '0') {
    return 0;
  }
  
  const timeMatch = timeString.match(/^(\d+)h(\d+)p$/);
  
  if (timeMatch) {
    const hours = parseInt(timeMatch[1]);
    const minutes = parseInt(timeMatch[2]);
    return hours * 60 + minutes;
  }
  
  return 0;
};

// Hàm chuyển đổi từ số phút thành format "5h30p"
export const formatMinutesToTimeString = (totalMinutes) => {
  if (totalMinutes === 0) {
    return '0';
  }
  
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  return `${hours}h${minutes.toString().padStart(2, '0')}p`;
};