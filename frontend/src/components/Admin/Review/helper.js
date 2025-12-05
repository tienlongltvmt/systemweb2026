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

// Lấy year và month từ term và plan (kỳ năm và kỳ kế hoạch)
export const getYearMonthFromTermAndPlan = (term, plan) => {
    // Nếu có plan, lấy từ plan.data
    if (plan?.data) {
        const month = plan.data.month || plan.data.month_number || null;
        const year = plan.data.year || null;
        
        // Nếu plan không có year, lấy từ term.data
        if (!year && term?.data) {
            const termYear = term.data.year || term.data.year_number || null;
            if (termYear) {
                return { year: termYear, month: month };
            }
        }
        
        if (year && month) {
            return { year, month };
        }
    }
    
    // Nếu có term nhưng không có plan, chỉ lấy year từ term
    if (term?.data) {
        const year = term.data.year || term.data.year_number || term.data.code || null;
        if (year) {
            // Parse year từ code nếu cần (ví dụ: "2024" từ code)
            const parsedYear = typeof year === 'string' ? parseInt(year, 10) : year;
            if (!isNaN(parsedYear) && parsedYear > 0) {
                return { year: parsedYear, month: '' };
            }
        }
    }
    
    return { year: '', month: '' };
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
