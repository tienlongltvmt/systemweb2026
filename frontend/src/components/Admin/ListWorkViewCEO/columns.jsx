

export const nameColumns = {
    type: 'type', //loại
    name: 'name', //mã cv
    name_request: 'name_request', //ten cv
    assign_department_name: 'assign_department_name',
    format: 'format', //tinh chat
    state: 'state', //trang thai
    deadline_date: 'deadline_date',
    bas_limit_time: 'bas_limit_time', //sla
    process: 'process', //tien do
    create_by_name: 'create_by_name',
    user_name: 'user_name',
    levels: 'levels'
};
export const columns= [
    {
        id: nameColumns.type,
        numeric: false,
        disablePadding: false,
        minWidth: 40,
        label: 'Loại',
    },
    {
        id: nameColumns.name,
        numeric: true,
        disablePadding: false,
        minWidth: 150,
        label: 'Mã công việc',
    },
    {
        id: nameColumns.name_request,
        numeric: true,
        disablePadding: false,
        minWidth: 150,
        label: 'Tên công việc',
    },
    {
        id: nameColumns.assign_department_name,
        numeric: true,
        disablePadding: false,
        minWidth: 180,
        label: 'Bộ phận',
    },
    {
        id: nameColumns.format,
        numeric: true,
        disablePadding: false,
        minWidth: 150,
        label: 'Tính chất',
    },
    {
        id: nameColumns.state,
        numeric: true,
        disablePadding: false,
        minWidth: 120,
        label: 'Trạng thái',
    },
    {
        id: nameColumns.deadline_date,
        numeric: true,
        disablePadding: false,
        minWidth: 150,
        label: 'Deadline',
    },
    {
        id: nameColumns.bas_limit_time,
        numeric: true,
        disablePadding: false,
        minWidth: 20,
        label: 'SLA',
    },
    {
        id: nameColumns.process,
        numeric: true,
        disablePadding: false,
        minWidth: 120,
        label: 'Tiến độ',
    },
    {
        id: nameColumns.create_by_name,
        numeric: true,
        disablePadding: false,
        minWidth: 100,
        label: 'Người gửi',
    },
    {
        id: nameColumns.user_name,
        numeric: true,
        disablePadding: false,
        minWidth: 100,
        label: 'Người nhận',
    },
    {
        id: nameColumns.levels,
        numeric: true,
        disablePadding: false,
        minWidth: 40,
        label: 'Mức độ',
    },
];