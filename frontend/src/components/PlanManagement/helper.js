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

export function convertMonthYearToDate(month, year) {
    if (
        typeof month !== 'number' ||
        typeof year !== 'number' ||
        isNaN(month) ||
        isNaN(year) ||
        month < 1 ||
        month > 12
    ) {
        return null;
    }

    return new Date(year, month - 1, 1);
}

export const truncateText = (input, maxLength = 60, suffix = '…') => {
    const text = input == null ? '' : String(input);
    if (typeof maxLength !== 'number' || maxLength <= 0) return '';
    if (text.length <= maxLength) return text;
    const trimmed = text.slice(0, maxLength).replace(/\s+$/u, '');
    return trimmed + suffix;
};
