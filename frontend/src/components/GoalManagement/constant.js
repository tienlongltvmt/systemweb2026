export const COMPONENT_TYPE = {
    CREATE: 'CREATE',
    EDIT: 'EDIT',
    COPPY: 'COPPY',
    DETAIL: 'DETAIL',
    TARGET_SUBMENU: 'TARGET_SUBMENU',
};

export const DELETE_TYPE = {
    TARGET_NODE: 'kpi.objective.year.main',
    TARGET_YEAR: 'kpi.objective.year.item',
    TARGET_MONTH: 'kpi.objective.year.month.item',
};

export const STATE = {
    DRAFF: 'draff',
    ACTIVE: 'active',
    PENDING: 'wait',
    EXPIRED: 'inactive',
};
export const statusTarget = [
    { id: 1, value: 0, label: 'Đang soạn thảo', key: 'draft', code: 'draft' },
    { id: 2, value: 1, label: 'Chờ phê duyệt', key: 'pending', code: 'wait' },
    { id: 3, value: 2, label: 'Hiệu lực', key: 'active', code: 'active' },
    { id: 4, value: 3, label: 'Hết hiệu lực', key: 'expire', code: 'inactive' },
];
