// ====== Status Options ======
export const statusOptions = [
    { id: 1, value: 1, label: 'qua_han', key: '1' },
    { id: 2, value: 2, label: 'chua_qua_han', key: '0' },
];

// ====== Nature Options ======
export const natureOptions = [
    { id: 1, value: 1, label: 'nhan_viec', key: 'received' },
    { id: 2, value: 2, label: 'giao_viec', key: 'created' },
    { id: 3, value: 3, label: 'Khác', key: 'other' },
];

// ====== State Options ======
export const stateOptions = [
    { id: 1, value: 1, label: 'cho_tiep_nhan', key: 'started' },
    { id: 2, value: 2, label: 'can_tiep_nhan', key: 'need_receive' },
    { id: 3, value: 3, label: 'cho_xac_nhan_hoan_thanh', key: 'waiting_done' },
    { id: 4, value: 4, label: 'dang_thuc_hien', key: 'doing' },
    { id: 5, value: 5, label: 'thuc_hien_lai', key: 'refuse_done' },
    { id: 6, value: 6, label: 'hoan_thanh', key: 'closed' },
    // { id: 7, value: 7, label: 'Lưu hồ sơ', key: 'save_request_request' },
    // { id: 8, value: 8, label: 'huy', key: 'flag_cancel' },
    { id: 9, value: 9, label: 'tu_choi', key: 'flag_reject' },
    { id: 10, value: 10, label: 'ban_nhap', key: 'draft' },
    { id: 12, value: 12, label: 'duyet', key: 'approved_request_request' },
    { id: 13, value: 13, label: 'khong_duyet', key: 'refuse_request_request' },
    // { id: 14, value: 14, label: 'huy_sau_duyet', key: 'refuse_after_approved_request_request' },
];

// ====== State Profile Options ======
export const stateProfileOptions = [
    { id: 1, value: 1, label: 'Lưu hồ sơ', key: 'save_request_request' },
    { id: 2, value: 2, label: 'duyet', key: 'approved_request_request' },
    { id: 3, value: 3, label: 'khong_duyet', key: 'refuse_request_request' },
    { id: 7, value: 7, label: 'huy_sau_duyet', key: 'refuse_after_approved_request_request' },
    { id: 4, value: 4, label: 'dang_thuc_hien', key: 'doing' },
    { id: 5, value: 5, label: 'huy', key: 'flag_cancel' },
    { id: 6, value: 6, label: 'ban_nhap', key: 'draft' },
];

// ====== State Work Options ======
export const stateWorkOptions = [
    { id: 1, value: 1, label: 'cho_tiep_nhan', key: 'started' },
    { id: 2, value: 2, label: 'can_tiep_nhan', key: 'need_receive' },
    { id: 3, value: 3, label: 'cho_xac_nhan_hoan_thanh', key: 'waiting_done' },
    { id: 4, value: 4, label: 'dang_thuc_hien', key: 'doing' },
    { id: 5, value: 5, label: 'thuc_hien_lai', key: 'refuse_done' },
    { id: 6, value: 6, label: 'hoan_thanh', key: 'closed' },
    { id: 8, value: 8, label: 'huy', key: 'flag_cancel' },
    { id: 9, value: 9, label: 'tu_choi', key: 'flag_reject' },
];

// ====== Priority Options ======
export const primitiOptions = [
    { id: 3, value: 3, label: 'thap', key: '3' },
    { id: 1, value: 1, label: 'thuong', key: '1' },
    { id: 4, value: 4, label: 'cao', key: '4' },
    { id: 2, value: 2, label: 'rat_cao', key: '2' },
];

// ====== Important Options ======
export const importantOptions = [
    { id: 1, value: 1, label: 'thuong', key: '1' },
    { id: 2, value: 2, label: 'quan_trong', key: '2' },
    { id: 3, value: 3, label: 'rat_quan_trong', key: '3' },
];

// ====== Job Options ======
export const jobOptions = [
    { id: 1, value: 1, label: 'Công việc', key: 'task' },
    { id: 2, value: 2, label: 'Dịch vụ nội bộ', key: 'service_desk' },
    { id: 3, value: 3, label: 'Tờ trình', key: 'cms' },
];

// ====== status target list ======
export const statusTarget = [
    { id: 1, value: 0, label: 'Đang soạn thảo', key: 'draft', code: 'draft' },
    { id: 2, value: 1, label: 'Chờ phê duyệt', key: 'pending', code: 'wait' },
    { id: 3, value: 2, label: 'Hiệu lực', key: 'active', code: 'active' },
    { id: 4, value: 3, label: 'Hết hiệu lực', key: 'expire', code: 'inactive' },
    { id: 5, value: 4, label: 'Từ chối', key: 'refuse', code: 'refuse' },
    { id: 6, value: 5, label: 'Hủy', key: 'cancel', code: 'cancel' },
];

export const statusTargetKPI = [
  { id: 1, value: 0, label: 'Đang soạn thảo', key: 'draft', code: 'draft' },
  { id: 2, value: 1, label: 'Chờ phê duyệt', key: 'pending', code: 'wait' },
  { id: 3, value: 2, label: 'Hiệu lực', key: 'active', code: 'active' },
  { id: 4, value: 3, label: 'Hết hiệu lực', key: 'expire', code: 'inactive' },
  { id: 5, value: 4, label: 'Từ chối', key: 'refuse', code: 'refuse' },
  { id: 6, value: 5, label: 'Hủy', key: 'cancel', code: 'cancel' },
];

export const statusMember = [
    { id: 1, value: 0, label: 'Cá nhân', key: 'employee', code: 'employee' },
    { id: 2, value: 1, label: 'Đơn vị', key: 'department', code: 'department' },
];

export const COMPONENT_TYPE = {
    CREATE: 'CREATE',
    VIEW_TARGET: 'VIEW_TARGET',
    VIEW_WORK: 'VIEW_WORK',
    VIEW_DETAIL: 'VIEW_DETAIL',
    CLONE: 'CLONE',
    SUB_MENU: 'SUB_MENU',
    EDIT: 'EDIT',
};
