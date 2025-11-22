export const planPeriod = {
    id: 47,
    sequence: 1,
    code: '2027.00.01',
    start_date: '2027-01-01',
    to_date: '2027-01-31',
    description: 'Tháng 1',
    modify_deadline: '2027-01-20'
};

export const planPeriodInfo = {
    monthName: 'Tháng 9',
    year: 2027,
    fullDescription: 'Kỳ kế hoạch tháng 9'
};

export const treeData = [
    {
        id: 740,
        name: 'MT.30000006.2027.00.01. Mục tiêu A',
        code: 'MT.30000006.2027.00.01',
        month_items: [
            {
                id: 953,
                name: 'MT.30000006.2027.00.01.01. Mục tiêu A1',
                code: 'MT.30000006.2027.00.01.01',
                requests: [
                    {
                        id: 26278,
                        item_id: 534,
                        item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                        name: 'HS.22.003430',
                        date_assigned: '',
                        type: 'cms',
                        expect_work_result: '',
                        assign_department: { id: 0, name: '', code: '' },
                        user_id: { id: 0, name: '', email: '' },
                        display_type: 'cms',
                        deadline_date: '2022-09-20 02:58:00',
                        name_request: 'Xin hỗ trợ 26278',
                        parent: { id: 0, name: '', name_request: '' },
                        children: [
                            {
                                id: 28439,
                                item_id: 535,
                                item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                                name: 'HS.22.003430.04',
                                date_assigned: '2022-09-16 02:59:31',
                                type: 'task',
                                expect_work_result: '',
                                assign_department: { id: 42, name: 'Ban Kiểm soát SZ', code: '40000001' },
                                user_id: { id: 12579, name: 'Trần Thị Nữ 12579 e12596', email: 'partner12582@systemzlabs.tech' },
                                display_type: 'task',
                                deadline_date: '2022-09-20 02:58:00',
                                name_request: 'Xin hỗ trợ 28439',
                                parent: { id: 26278, name: 'HS.22.003430', name_request: 'Xin hỗ trợ 26278' },
                                children: []
                            }
                        ]
                    },
                    {
                        id: 22636,
                        item_id: 536,
                        item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                        name: 'HS.22.002858',
                        date_assigned: '',
                        type: 'cms',
                        expect_work_result: '',
                        assign_department: { id: 0, name: '', code: '' },
                        user_id: { id: 0, name: '', email: '' },
                        display_type: 'cms',
                        deadline_date: '2022-11-21 06:30:09',
                        name_request: 'Xin hỗ trợ 22636',
                        parent: { id: 0, name: '', name_request: '' },
                        children: [
                            {
                                id: 44811,
                                item_id: 537,
                                item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                                name: 'HS.22.002858.12',
                                date_assigned: '2022-10-19 10:16:40',
                                type: 'task',
                                expect_work_result: '',
                                assign_department: { id: 42, name: 'Ban Kiểm soát SZ', code: '40000001' },
                                user_id: { id: 12579, name: 'Trần Thị Nữ 12579 e12596', email: 'partner12582@systemzlabs.tech' },
                                display_type: 'task',
                                deadline_date: '2022-10-21 10:14:00',
                                name_request: 'Xin hỗ trợ 44811',
                                parent: { id: 22636, name: 'HS.22.002858', name_request: 'Xin hỗ trợ 22636' },
                                children: []
                            }
                        ]
                    }
                ]
            },
            {
                id: 955,
                name: 'MT.30000006.2027.00.01.04. Mục tiêu A11',
                code: 'MT.30000006.2027.00.01.04',
                requests: [
                    {
                        id: 95581,
                        item_id: 538,
                        item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                        name: 'HS.23.001999',
                        date_assigned: '',
                        type: 'cms',
                        expect_work_result: '',
                        assign_department: { id: 0, name: '', code: '' },
                        user_id: { id: 0, name: '', email: '' },
                        display_type: 'cms',
                        deadline_date: '2023-02-23 09:34:41',
                        name_request: 'Xin hỗ trợ 95581',
                        parent: { id: 0, name: '', name_request: '' },
                        children: [
                            {
                                id: 97459,
                                item_id: 539,
                                item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                                name: 'HS.23.001999.04',
                                date_assigned: '2023-02-22 09:34:43',
                                type: 'task',
                                expect_work_result: '',
                                assign_department: { id: 42, name: 'Ban Kiểm soát SZ', code: '40000001' },
                                user_id: { id: 13672, name: 'Trần Thị Nữ 13672 e13855', email: 'partner13675@systemzlabs.tech' },
                                display_type: 'task',
                                deadline_date: '2023-02-23 09:34:41',
                                name_request: 'Xin hỗ trợ 97459',
                                parent: { id: 95581, name: 'HS.23.001999', name_request: 'Xin hỗ trợ 95581' },
                                children: []
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: 741,
        name: 'MT.30000006.2027.00.02. Mục tiêu B',
        code: 'MT.30000006.2027.00.02',
        month_items: [
            {
                id: 958,
                name: 'MT.30000006.2027.00.02.01. Mục tiêu B1',
                code: 'MT.30000006.2027.00.02.01',
                requests: [
                    {
                        id: 131528,
                        item_id: 544,
                        item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                        name: 'HS.23.006519',
                        date_assigned: '',
                        type: 'cms',
                        expect_work_result: '',
                        assign_department: { id: 0, name: '', code: '' },
                        user_id: { id: 0, name: '', email: '' },
                        display_type: 'cms',
                        deadline_date: '2023-05-26 02:41:08',
                        name_request: 'Xin hỗ trợ 131528',
                        parent: { id: 0, name: '', name_request: '' },
                        children: [
                            {
                                id: 134724,
                                item_id: 545,
                                item_create_uid: { id: 12541, name: 'Hoàng Phương 12541 e12555' },
                                name: 'HS.23.006519.05',
                                date_assigned: '2023-05-10 02:43:42',
                                type: 'task',
                                expect_work_result: '',
                                assign_department: { id: 42, name: 'Ban Kiểm soát SZ', code: '40000001' },
                                user_id: { id: 2577, name: 'Phan Nam 2577 e3295', email: 'partner2579@systemzlabs.tech' },
                                display_type: 'task',
                                deadline_date: '2023-05-11 02:42:29',
                                name_request: 'Xin hỗ trợ 134724',
                                parent: { id: 131528, name: 'HS.23.006519', name_request: 'Xin hỗ trợ 131528' },
                                children: []
                            }
                        ]
                    }
                ]
            }
        ]
    }
];

export const staffOptions = [
  { value: '', label: 'Tất cả' },
  { value: 'nguyen-van-linh', label: 'Nguyễn Văn Linh' },
  { value: 'tran-thi-mai', label: 'Trần Thị Mai' },
  { value: 'le-van-nam', label: 'Lê Văn Nam' },
  { value: 'pham-thi-lan', label: 'Phạm Thị Lan' },
  { value: 'hoang-van-tuan', label: 'Hoàng Văn Tuấn' },
  { value: 'nguyen-thi-huong', label: 'Nguyễn Thị Hương' },
  { value: 'do-van-hung', label: 'Đỗ Văn Hùng' },
  { value: 'vu-thi-nga', label: 'Vũ Thị Nga' },
];

export const workloadData = {
    totalTasks: 4,
    professionalWorkRate: 100,
    plannedWorkload: 44 * 60, // 44h00p in minutes
    actualWorkload: 47 * 60 + 56, // 47h56p in minutes
};

export const totalSummaryData = {
    totalPlannedWorkload: 56 * 60 + 20, // 56h20p in minutes
    totalPercentage: 76.88,
};
