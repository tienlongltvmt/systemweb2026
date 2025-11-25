export const mockData = {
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
                    estimatedTime: '6h30p', 
                    deadline: '25/11/2026', 
                    result: 'Dựng xong demo giao diện', 
                    progress: '100%', 
                    actualTime: '5h50p', 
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
                    id: 2, 
                    code: 'HS.25.10.20.005.01', 
                    name: 'Thiết kế demo', 
                    estimatedTime: '7h30p', 
                    deadline: '15/11/2026', 
                    result: 'Dựng xong demo giao diện', 
                    progress: '100%', 
                    actualTime: '7h30p', 
                    note: '' 
                },
                { 
                    id: 3, 
                    code: 'HS.25.10.20.005.02', 
                    name: 'Thiết kế demo', 
                    estimatedTime: '7h30p', 
                    deadline: '15/11/2026', 
                    result: 'Dựng xong demo giao diện', 
                    progress: '40%', 
                    actualTime: '3h00p', 
                    note: '' 
                }
            ]
        },
        {
            id: 'milestone-3',
            type: 'milestone',
            code: 'MT.2025.01.223',
            name: 'Golive giai đoạn 2 Supper APP',
            expanded: false,
            tasks: []
        },
        {
            id: 'milestone-4',
            type: 'milestone',
            code: 'MT.2025.01.224',
            name: 'Golive giai đoạn 3 Supper APP',
            expanded: false,
            tasks: []
        }
    ],
    futureTasks: [
        {
            id: 'milestone-5',
            type: 'milestone',
            code: 'MT.2025.01.225',
            name: 'Golive giai đoạn 4 Supper APP',
            expanded: true,
            tasks: [
                { 
                    id: 4, 
                    code: 'HS.25.10.20.005.03', 
                    name: 'Thiết kế demo', 
                    estimatedTime: '7h30p', 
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
