export const createBudgetChild = {
    childSelect: [
        {
            id: 0,
            title: 'Đơn vị nhận ngân sách',
            placeHolder: 'Chọn đơn vị nhận ngân sách',
            data: [],
            require: true,
            childName: '',
        },
        {
            id: 1,
            title: 'Nhóm phí',
            placeHolder: 'Chọn nhóm phí',
            data: [],
            require: true,
            childName: '',
        },
        {
            id: 2,
            title: 'Nguồn',
            placeHolder: 'Chọn nguồn',
            data: [],
            require: false,
            childName: '',
        },
    ],
    childInput: [
        {
            id: 3,
            title: 'Giá trị ngân sách',
            placeHolder: 'Nhập giá trị ngân sách đề xuất',
            data: '',
            require: true,
            childName: '',
        },
        {
            id: 4,
            title: 'Tạm ứng',
            placeHolder: '0',
            data: 0,
            require: false,
            isShowCheckbox: true,
            onChangeCashAdvance: () => {},
            childName: '',
        },
    ],
    childNum: [
        {
            id: 5,
            title: 'Giá trị ngân sách đã duyệt',
            placeHolder: '0',
            data: 0,
            require: false,
            childName: '',
        },
        {
            id: 6,
            title: 'Giá trị tạm ứng đã duyệt',
            placeHolder: '0',
            data: 0,
            require: true,
            childName: '',
        },
    ],
};

export const budgetDataDummy = [
    {
        id: 0,
        title: 'Chi tiết ngân sách',
        child: createBudgetChild,
    },
];

export const otherData = [
    {
        id: 0,
        type: 'Trình hộ',
        checked: false,
        child: [
            {
                id: 0,
                title: 'Phòng ban chủ trì',
                placeHolder: 'Chọn phòng ban chủ trì',
                type: 'select',
                data: [],
                childName: '',
            },
            {
                id: 1,
                title: 'Người chủ trì',
                placeHolder: 'Chọn người chủ trì',
                type: 'select',
                data: [],
                childName: '',
            },
        ],
    },
    {
        id: 1,
        checked: false,
        type: 'Vượt cấp',
        child: [
            {
                id: 0,
                title: 'Lý do vượt cấp',
                placeHolder: 'Nhập lý do vượt cấp',
                type: 'input',
                childName: '',
            },
        ],
    },
    {
        id: 2,
        type: 'Giá trị trước/sau thuế',
        checked: false,
        child: [
            {
                id: 0,
                title: 'Giá trị trước thuế',
                placeHolder: 'Nhập giá trị trước thuế',
                type: 'select',
                data: [],
                childName: '',
            },
            {
                id: 1,
                title: 'Giá trị sau thuế',
                placeHolder: 'Nhập giá trị sau thuế',
                type: 'select',
                data: [],
                childName: '',
            },
        ],
    },
    {
        id: 3,
        type: 'Bổ sung ngân sách',
        checked: false,
        child: [
            {
                id: 0,
                title: 'Lý do trình ngân sách',
                placeHolder: 'Chọn lý do trình ngân sách',
                type: 'select',
                data: [],
                childName: '',
            },
            {
                id: 1,
                title: 'Nội dung',
                placeHolder: 'Nhập nội dung',
                type: 'input',
                childName: '',
            },
        ],
    },
];
