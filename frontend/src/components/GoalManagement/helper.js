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

