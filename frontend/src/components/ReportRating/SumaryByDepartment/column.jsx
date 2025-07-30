const columns = [
    {
        id: 1,
        title: 'Phòng ban',
        key: 'department_name',
        minWidth: 350,
    },
    {
        id: 2,
        title: 'Tổng số công việc',
        key: 'request_count',
        minWidth: 100,
        align: 'right',
    },
    {
        id: 3,
        title: 'Tiến độ',
        key: 'avg_progress_point',
        minWidth: 100,
        align: 'right',
    },
    {
        id: 3,
        title: 'Thái độ',
        key: 'avg_attitude_point',
        minWidth: 100,
        align: 'right',
    },
    {
        id: 4,
        title: 'Chất lượng',
        key: 'avg_quality_point',
        minWidth: 100,
        align: 'right',
    },
];

export default columns;