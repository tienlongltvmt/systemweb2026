export const COMPONENT_TYPE = {
    CREATE: 'CREATE',
    VIEW_TARGET: 'VIEW_TARGET',
    VIEW_WORK: 'VIEW_WORK',
    VIEW_DETAIL: 'VIEW_DETAIL',
    CLONE: 'CLONE',
    SUB_MENU: 'SUB_MENU',
    EDIT: 'EDIT',
};

export const statusTarget = [
    { id: 1, value: 0, label: 'Đang soạn thảo', key: 'draft', code: 'draft' },
    { id: 2, value: 1, label: 'Chờ phê duyệt', key: 'pending', code: 'wait' },
    { id: 3, value: 2, label: 'Hiệu lực', key: 'active', code: 'active' },
    { id: 4, value: 3, label: 'Hết hiệu lực', key: 'expire', code: 'inactive' },
];

export const SIDEBAR_TYPE = {
    ADD: 'ADD',
    THIRD_FLOOR: 'THIRD_FLOOR',
    SECOND_FLOOR: 'SECOND_FLOOR',
    HIDE: 'HIDE',
};

export const STATE = {
    DRAFF: 'draft',
    ACTIVE: 'active',
    PENDING: 'wait',
    EXPIRED: 'inactive',
};

export const convertKpiList = (listData, kpi_noneCode = false) => {
    if (listData?.length <= 0) return [];
    const newData = listData.map((item) => ({
        id: item.id,
        value: item.id,
        label: kpi_noneCode ? `${item?.kpi_name}` : `[${item.kpi_code}] - ${item?.kpi_name}`,
        detail: item,
    }));
    return newData;
};

export const convertKpiListFollow = (listData, kpi_criteria_name_noneCode = false) => {
    if (listData?.length <= 0) return [];
    const newData = listData.map((item) => ({
        id: item.id,
        value: item.id,
        label: kpi_criteria_name_noneCode
            ? `${item?.kpi_criteria_name}`
            : `[${item.kpi_criteria_code}] - ${item?.kpi_criteria_name}`,
        detail: item,
    }));
    return newData;
};

export const PAGE_ROOT = {
    PLAN: 'create-plan-config',
    NEW_CMS: 'new-cms',
    NEW_TASK: 'new-task',
    NEW_SERVICE: 'new-service',
};
