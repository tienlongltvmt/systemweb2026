import moment from 'moment';

export const getYearMonthFromPlanning = (planning) => {
    if (planning instanceof Date && !isNaN(planning)) {
        return { year: planning.getFullYear(), month: planning.getMonth() + 1 };
    }
    const str = String(planning || '').trim();
    if (str.includes('/')) {
        const [m, y] = str.split('/').map((x) => Number(x));
        if (Number.isFinite(m) && Number.isFinite(y)) return { year: y, month: m };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
};

export function convertMonthYearToDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const parts = dateStr.split('/');
    if (parts.length !== 2) return null;

    const month = parseInt(parts[0], 10);
    const year = parseInt(parts[1], 10);
    if (isNaN(month) || isNaN(year) || month < 1 || month > 12) return null;
    return new Date(year, month - 1, 1);
}
