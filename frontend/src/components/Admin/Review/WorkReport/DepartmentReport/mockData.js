export const mockDataDepartment = {
    backlogTasks: [
        {
            id: 'milestone-1',
            type: 'milestone',
            code: 'MT.2025.01.221',
            name: 'Golive giai đoạn 1 Supper APP',
            expanded: true,
            tasks: [
                {
                    id: 1,
                    code: 'HS.25.10.20.005.01',
                    name: 'Phân tích nghiệp vụ',
                    assignee: 'Thảo CLP',
                    estimatedTime: '5h30p',
                    deadline: '15/11/2026',
                    result: 'Được duyệt hết các SRS',
                    progress: '100%',
                    actualTime: '5h30p',
                    note: ''
                },
                {
                    id: 2,
                    code: 'HS.25.10.20.005.01',
                    name: 'Thiết kế demo',
                    assignee: 'DiuNT',
                    estimatedTime: '5h30p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '80%',
                    actualTime: '6h00p',
                    note: ''
                }
            ]
        }
    ],
    currentTasks: [
        {
            id: 'milestone-2',
            type: 'milestone',
            code: 'MT.2025.01.222',
            name: 'Golive hệ sinh thái SUPER APP EWH',
            expanded: true,
            tasks: [
                {
                    id: 3,
                    code: 'HS.25.10.20.005.01',
                    name: 'Thiết kế demo',
                    assignee: 'ChungLD',
                    estimatedTime: '7h30p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '100%',
                    actualTime: '7h30p',
                    note: ''
                }
            ]
        },
        {
            id: 'milestone-3',
            type: 'milestone',
            code: 'MT.2025.01.223',
            name: 'Golive giai đoạn 2 Supper APP',
            expanded: true,
            tasks: [
                {
                    id: 4,
                    code: 'HS.25.10.20.005.01',
                    name: 'Thiết kế demo',
                    assignee: 'ChungLD',
                    estimatedTime: '7h30p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '80%',
                    actualTime: '6h00p',
                    note: ''
                },
                {
                    id: 5,
                    code: 'HS.25.10.20.005.02',
                    name: 'Viết tài liệu SRS',
                    assignee: 'PhươngNTT',
                    estimatedTime: '5h30p',
                    deadline: '15/11/2026',
                    result: 'Viết tài liệu cụm màn hình',
                    progress: '60%',
                    actualTime: '3h54p',
                    note: ''
                },
                {
                    id: 6,
                    code: 'HS.25.10.20.005.02', // Mã code dự đoán dựa trên ảnh
                    name: 'Lập trình',
                    assignee: 'KhanhNT',
                    estimatedTime: '24h00p',
                    deadline: '15/11/2026',
                    result: 'Code',
                    progress: '20%',
                    actualTime: '4h48p',
                    note: ''
                }
            ]
        },
        {
            id: 'milestone-4',
            type: 'milestone',
            code: 'MT.2025.01.221', // Giữ nguyên code hiển thị trong ảnh (dù có thể là typo UI)
            name: 'Golive giai đoạn 3 Supper APP',
            expanded: true,
            tasks: [
                {
                    id: 7,
                    code: 'HS.25.10.20.005.01',
                    name: 'Thiết kế demo',
                    assignee: 'ChungLD',
                    estimatedTime: '7h30p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '0%',
                    actualTime: '0',
                    note: ''
                }
            ]
        }
    ],
    futureTasks: [
        {
            id: 'milestone-5',
            type: 'milestone',
            code: 'MT.2025.01.221',
            name: 'Golive giai đoạn 4 Supper APP',
            expanded: true,
            tasks: [
                {
                    id: 8,
                    code: 'HS.25.10.20.005.01',
                    name: 'Thiết kế demo',
                    assignee: 'TrườngDX',
                    estimatedTime: '7h30p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '0%',
                    actualTime: '0',
                    note: ''
                },
                {
                    id: 9,
                    code: 'HS.25.10.20.005.02',
                    name: 'Viết tài liệu',
                    assignee: 'TrườngDX',
                    estimatedTime: '5h30p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '0%',
                    actualTime: '0',
                    note: ''
                },
                {
                    id: 10,
                    code: 'HS.25.10.20.005.03',
                    name: 'Phát triển',
                    assignee: 'DũngNT',
                    estimatedTime: '16h00p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '0%',
                    actualTime: '0',
                    note: ''
                }
            ]
        },
        {
            id: 'milestone-6',
            type: 'milestone',
            code: 'MT.2025.01.221',
            name: 'Golive giai đoạn 3 Supper APP',
            expanded: true,
            tasks: [
                {
                    id: 11,
                    code: 'HS.25.10.20.005.01',
                    name: 'Tester',
                    assignee: 'HằngLT',
                    estimatedTime: '8h00p',
                    deadline: '15/11/2026',
                    result: 'Dựng xong demo giao diện',
                    progress: '0%',
                    actualTime: '0',
                    note: ''
                }
            ]
        }
    ]
};