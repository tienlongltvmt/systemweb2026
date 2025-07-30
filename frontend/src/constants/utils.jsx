export const dataTime = [
    {
        label: 'Tuần này',value: 'current_week',
    },
    {
        label: 'Tuần trước',value: 'last_week'
    },
    {
        label: 'Tháng này',value: 'current_month'
    },
    {
        label: 'Tháng trước',value: 'last_month'
    },
    {
        label: 'Quý này',value: 'current_quarter'
    },
    {
        label: 'Quý trước',value: 'last_quarter'
    },
    {
        label: '6 Tháng đầu năm',value: 'first_six_month'
    },
    {
        label: '6 Tháng cuối năm',value: 'last_six_month'
    },
    {
        label: 'Cả năm',value: 'year'
    }       
];

export const typeTask = [
    {
        value: 'cms',
        label: 'Hồ sơ'
    },
    {
        value: 'service_desk',
        label: 'Dịch vụ hỗ trợ'
    },
    {
        value: 'task',
        label: 'Task'
    },
    {
        value: 'project',
        label: 'Project'
    }
];

// type = cms => màn hồ sơ
// type = service_desk => Dịch vụ hỗ trợ
// type = task,project thì ở màn hình Giao việc

export const stateTask = ['Hoàn thành', 'Đang thực hiện', 'Thực hiện'];

export const statusTask = [
    {
        value: 'BD',
        label: 'Cần tiếp nhận'
    },
    {
        value: 'XN',
        label: 'Chờ xác nhận'
    },
    {
        value: 'TH',
        label: 'Thực hiện lại'
    },
    {
        value: 'HT',
        label: 'Hoàn thành'
    },
    {
        value: 'LT',
        label: 'Lưu trữ'
    },
    {
        value: 'Cancel',
        label: 'Hủy'
    },
    {
        value: 'TC',
        label: 'Từ chối'
    }
];
