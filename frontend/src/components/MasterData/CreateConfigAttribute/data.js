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

export const colunmsAttributeValues = [
    {
        title: 'Mã giá trị thuộc tính',
        minWidth: 200,
        require:true,
    },
    {
        title: 'Tên giá trị thuộc tính',
        minWidth: 200,
        require:true,
    },
    {
        title: 'Trạng thái',
        minWidth: 100,
        width:'10%'
    },
    {
        title: 'Thao tác',
        minWidth: 100,
        align: 'center',
        width:'10%'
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