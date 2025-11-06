// mock data
export const groups = [
    {
        id: 'grp-1',
        name: 'Quản lý Hoạt động CNTT TD',
        children: [
            {
                id: 'grp-1-1',
                name: 'Golive hệ sinh thái SUPPER APP EWH',
                tasks: [
                    {
                        id: 'task-001',
                        code: 'HS.25.10.20.005',
                        title: 'Triển khai giai đoạn 1 của dự án',
                        assignee: 'Nguyễn Văn A',
                        startDate: '2025-09-01',
                        endDate: '2025-09-23',
                    },
                    {
                        id: 'task-002',
                        code: 'HS.25.10.20.003',
                        title: 'Hồ sơ mời thầu Supper APP',
                        assignee: 'Nguyễn Văn A',
                        startDate: '2025-09-01',
                        endDate: '2025-09-16',
                    },
                    {
                        id: 'task-003',
                        code: 'HS.25.10.20.004',
                        title: 'Phỏng vấn các vị trí còn thiếu',
                        assignee: 'Nguyễn Văn A',
                        startDate: '2025-09-08',
                        endDate: '2025-09-18',
                    },
                ],
            },
        ],
    },
    {
        id: 'grp-2',
        name: 'Đảm bảo vận hành hệ thống CNTT',
        children: [
            {
                id: 'grp-2-1',
                name: 'Hồ sơ mở thầu SUPPER APP',
                tasks: [
                    {
                        id: 'task-004',
                        code: 'HS.25.10.20.010',
                        title: 'Hồ sơ mở thầu',
                        assignee: 'Nguyễn Văn B',
                        startDate: '2025-09-18',
                        endDate: '2025-09-21',
                    },
                ],
            },
        ],
    },
    { id: 'grp-3', name: 'Quản lý Triển khai CNTT', children: [] },
    { id: 'grp-4', name: 'Quản lý Vận hành CNTT', children: [] },
    { id: 'grp-5', name: 'Quản lý Ngoại lệ CNTT', children: [] },
];
