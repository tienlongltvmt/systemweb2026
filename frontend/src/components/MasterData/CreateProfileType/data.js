export const listOptionAction = [
    {
      value: 'none',
      label: 'Tất cả',
    },
    {
      value: true,
      label: 'Hiệu lực',
    },
    {
      value: false,
      label: 'Hết hiệu lực',
    },
];

export const colunmsPersonCharge = [
    {
        title: 'Người phụ trách',
        minWidth: 200,
        require:true,
    },
    {
        title: 'Loại hồ sơ',
        minWidth: 200,
        require:true,
    },
   
    {
        title: 'Hiệu lực từ',
        minWidth: 150,
        align: 'center',
    },
   
    {
        title: 'Hiệu lực đến',
        minWidth: 150,
        align: 'center',
    },
    {
        title: 'Thao tác',
        minWidth: 100,
        align: 'center',
    },
];

export const colunmsApprover = [
    {
        title: 'Bước',
        minWidth: 200,
        require:true,
    },
    {
        title: 'Người phê duyệt',
        minWidth: 200,
        require:true,
    },
];

export const listOptionCondition = [
    {
        id: "=",
        label: 'Bằng',
        value: "=",
    },
    {
        id: "<",
        label: 'Nhỏ hơn',
        value: "<",
    },
    {
        id: "<=",
        label: 'Nhỏ hơn hoặc bằng',
        value: "<=",
    },
    {
        id: ">",
        label: 'Lớn hơn',
        value: ">",
    },
    {
        id: ">=",
        label: 'Lớn hơn hoặc bằng',
        value: ">=",
    },
];