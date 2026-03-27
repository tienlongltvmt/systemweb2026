/**
 * Style nhạt cho phần mô tả kỳ (Quý 1, Quý 2, …) sau dấu " - ".
 */
export const objectiveMonthPeriodSuffixStyle = {
    opacity: 0.58,
    color: '#677383',
};

/**
 * Tên mục tiêu kỳ: check_create dùng `name`; get_detail có thể dùng thêm field khác.
 */
function pickMonthItemBaseName(monthItem) {
    if (!monthItem) return '';
    const top = String(monthItem.name ?? '').trim();
    if (top) return top;
    const alt = String(
        monthItem.objective_month_item_name ??
            monthItem.display_name ??
            ''
    ).trim();
    if (alt) return alt;
    const nested = monthItem.objective_month_item_id;
    if (nested && typeof nested === 'object') {
        return String(nested.name ?? nested.code ?? '').trim();
    }
    return '';
}

/**
 * Mô tả kỳ (Quý 1, …): ưu tiên monthly_period_id như check_create; get_detail có thể trả monthly_period / report_period / nested.
 */
function pickMonthPeriodDescription(monthItem) {
    if (!monthItem) return '';
    const periodCandidates = [
        monthItem.monthly_period_id,
        monthItem.monthly_period,
        monthItem.report_period_id,
        monthItem.report_period,
        monthItem.planning_period_id,
        monthItem.planning_period,
    ];
    const nested = monthItem.objective_month_item_id;
    if (nested && typeof nested === 'object') {
        periodCandidates.push(nested.monthly_period_id, nested.monthly_period);
    }
    for (let i = 0; i < periodCandidates.length; i++) {
        const p = periodCandidates[i];
        if (p && typeof p === 'object') {
            const d = String(p.description ?? p.name ?? '').trim();
            if (d) return d;
        }
    }
    return '';
}

/**
 * Tách phần tên gốc và mô tả kỳ để hiển thị (kỳ đổi style riêng).
 */
export function getObjectiveMonthItemDisplayParts(monthItem) {
    if (!monthItem) return { primary: '', suffix: null };

    const base = pickMonthItemBaseName(monthItem);
    const desc = pickMonthPeriodDescription(monthItem);
    if (!desc) return { primary: base, suffix: null };
    if (!base) return { primary: desc, suffix: null };

    const combinedSuffix = ` - ${desc}`;
    if (base.endsWith(combinedSuffix)) {
        return {
            primary: base.slice(0, -combinedSuffix.length),
            suffix: desc,
        };
    }
    return { primary: base, suffix: desc };
}

/**
 * Nhãn đầy đủ (tooltip / copy): check_create và get_detail (items trong DATA.items).
 * Ví dụ: "MTY_02.02_001_Kỳ KH - Quý 1"
 */
export function getObjectiveMonthItemDisplayLabel(monthItem) {
    const { primary, suffix } = getObjectiveMonthItemDisplayParts(monthItem);
    if (suffix == null) return primary;
    return `${primary} - ${suffix}`;
}
