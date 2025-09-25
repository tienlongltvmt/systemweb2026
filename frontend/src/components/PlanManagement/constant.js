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
