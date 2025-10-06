import moment from 'moment';

export const getYearMonthFromPlanning = (planning) => {
    if(!planning) return {year: '', month: ''}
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

export function isMonthYearInPast(month, year) {
    if (
        typeof month !== 'number' ||
        typeof year !== 'number' ||
        isNaN(month) ||
        isNaN(year) ||
        month < 1 ||
        month > 12
    ) {
        return false;
    }
    const inputDate = new Date(year, month - 1, 1);
    const currentDate = new Date();
    const currentMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    return inputDate < currentMonthStart;
}

export function isInvalidDate(month, year) {
    if (typeof month !== 'number' || typeof year !== 'number' || isNaN(month) || isNaN(year)) {
        return true;
    }

    if (month < 1 || month > 12) {
        return true;
    }

    return false;
}
