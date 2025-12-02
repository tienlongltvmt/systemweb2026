// Hàm chuyển đổi format thời gian từ "5h30p" thành "5 giờ 30 phút"
export const formatTimeDisplay = (timeString) => {
  if (!timeString || timeString === '0' || timeString === 0) {
    return '0';
  }

  // Đảm bảo timeString là string trước khi sử dụng match
  const timeStr = String(timeString);

  // Xử lý format "5h30p" hoặc "24h00p"
  const timeMatch = timeStr.match(/^(\d+)h(\d+)p$/);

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
  
  // Nếu là số thuần (ví dụ: 10 = 10 phút), format thành giờ phút
  const numericValue = parseFloat(timeStr);
  if (!isNaN(numericValue)) {
    const totalMinutes = numericValue;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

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
  return timeStr;
};

// Hàm parse thời gian thành số phút để tính toán
export const parseTimeToMinutes = (timeString) => {
  // Kiểm tra nếu không có giá trị hoặc bằng '0' hoặc 0
  if (!timeString || timeString === '0' || timeString === 0) {
    return 0;
  }
  
  // Đảm bảo timeString là string trước khi sử dụng match
  const timeStr = String(timeString);

  const timeMatch = timeStr.match(/^(\d+)h(\d+)p$/);

  if (timeMatch) {
    const hours = parseInt(timeMatch[1]);
    const minutes = parseInt(timeMatch[2]);
    return hours * 60 + minutes;
  }
  
  // Nếu là số thuần (ví dụ: 150 = 150 phút), trả về số đó
  const numericValue = parseFloat(timeStr);
  if (!isNaN(numericValue)) {
    return numericValue;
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