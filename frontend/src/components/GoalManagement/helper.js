export function downloadBase64Excel(base64String, fileName = 'export.xlsx') {
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);
}

export function getFutureMonths(year) {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // getMonth() trả về từ 0 -> 11

  if (year < currentYear) return [];
  
  const startMonth = year === currentYear ? currentMonth : 1;

  const months = [];
  for (let i = startMonth; i <= 12; i++) {
    months.push(i);
  }

  return months;
}

/**
 * Parse text có format "[Mã] - Tên" hoặc "Mã - Tên"
 * @param {string} text - Text gốc từ API (ví dụ: "[MT.001] - Tên mục tiêu")
 * @returns {object} - { code: "MT.001", name: "Tên mục tiêu", displayName: "Tên mục tiêu", tooltip: "Tên mục tiêu - MT.001" }
 */
export const parseCodeAndName = (text) => {
    if (!text) return { code: '', name: '', displayName: '', tooltip: '' };
    
    // Regex: [Mã] - Tên hoặc Mã - Tên
    const match = text.match(/^\[?([^\]]+)\]?\s*-\s*(.+)$/);
    
    if (match) {
        const code = match[1].trim();
        const name = match[2].trim();
        return {
            code: code,
            name: name,
            displayName: name, // Chỉ hiển thị tên
            tooltip: `${name} - ${code}`, // Tooltip đảo ngược, không có []
        };
    }
    
    // Không match → Hiển thị nguyên văn
    return {
        code: '',
        name: text,
        displayName: text,
        tooltip: text,
    };
};

