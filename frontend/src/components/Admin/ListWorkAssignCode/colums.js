export const nameColumns = {
    code: 'code',
    department: 'department_id',
    employee: 'employee_id',
    id: 'id',
    note:'note',
    effect:'effect',
    active:'active',
    action: 'action',
    employee_mail: 'employee_mail',
};
export const columns = [
    {
        id: nameColumns.code,
        numeric: false,
        disablePadding: false,
        minWidth: 200,
        label: 'Mã giao việc',
    },
    {
        id: nameColumns.department,
        numeric: true,
        disablePadding: false,
        minWidth: 200,
        label: 'Bộ phận tiếp nhận',
    },
    {
        id: nameColumns.employee,
        numeric: true,
        disablePadding: false,
        minWidth: 200,
        label: 'Tên nhân viên',
    },
    {
        id: nameColumns.employee_mail,
        numeric: true,
        disablePadding: false,
        minWidth: 240,
        label: 'Email',
    },
 
    {
        id: nameColumns.note,
        numeric: true,
        disablePadding: false,
        minWidth: 150,
        label: 'Ghi chú',
    },
    {
        id: nameColumns.effect,
        numeric: true,
        disablePadding: false,
        minWidth: 200,
        label: 'Ngày hiệu lực',
    },
    {
        id: nameColumns.active,
        numeric: true,
        disablePadding: false,
        minWidth: 150,
        label: 'Trạng thái',
    },

    {
        id: nameColumns.action,
        numeric: true,
        disablePadding: false,
        label: 'Hành động',
        minWidth: 150,
    },
];