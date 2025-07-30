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
        width:350,
        require:true,
    },
   
    {
        title: 'Hiệu lực từ',
        minWidth: 200,
        align: 'center',
        require:true,
    },
   
    {
        title: 'Hiệu lực đến',
        minWidth: 200,
        align: 'center',
    },
    {
        title: 'Thao tác',
        minWidth: 100,
        align: 'center',
    },
];

export const colunmsPersonDetailCharge = [
    {
        title: 'Người phụ trách',
        minWidth: 200,
        require:true,
    },
    {
        title: 'Loại hồ sơ',
        minWidth: 200,
        width:350,
        require:true,
    },
    {
        title: 'Trạng thái hiệu lực',
        minWidth: 100,
    },
    {
        title: 'Hiệu lực từ',
        minWidth: 200,
        require:true,
    },
   
    {
        title: 'Hiệu lực đến',
        minWidth: 200,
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
        minWidth: 70,
        require:true,
    },
    {
        title: 'Người phê duyệt',
        minWidth: 200,
        require:true,
    },
    {
        title: 'Thao tác',
        minWidth: 100,
        align: 'center',
    },
];
export const colunmsDetailApprover = [
    {
        title: 'Bước',
        minWidth: 70,
        require:true,
    },
    {
        title: 'Người phê duyệt',
        minWidth: 200,
        require:true,
    },
    {
        title: 'Trạng thái',
        minWidth: 150,
    },
    {
        title: 'Ngày phê duyệt',
        minWidth: 120,
    },
    {
        title:'Lý do từ chối',
        minWidth:200
    },
    {
        title: 'Thao tác',
        minWidth: 200,
        align: 'center',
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