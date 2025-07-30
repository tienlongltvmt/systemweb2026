export const nameColumns = {
    name: 'name',
    code: 'code',
};
export const columsConfigurationTopic = [
    {
        id: '',
        numeric: true,
        disablePadding: false,
        label: '',
        widthElement: 100,
    },
    {
        id: nameColumns.code,
        numeric: false,
        disablePadding: false,
        widthElement: 100,
        label: 'Mã thuộc tính',
    },
    {
        id: nameColumns.name,
        numeric: true,
        disablePadding: false,
        widthElement: 400,
        label: 'Tên thuộc tính',
    },
    {
        id: '',
        numeric: true,
        disablePadding: false,
        label: '',
    },
    {
        id: '',
        numeric: true,
        disablePadding: false,
        label: '',
    },
];


export const nameCategory = {
    codeCategory: 'codeCategory',
    category: 'category',
    cms:'cms',
    task:'task',
    service:'service',
    description: 'description',
}

export const columsCategory = [
    {
        id: '',
        numeric: true,
        disablePadding: false,
        label: '',
    },
    {
        id: nameCategory.codeCategory,
        disablePadding: false,
        numeric: false,
        widthElement: 100,
        label: 'Mã',
    },
    {
        id: nameCategory.category,
        disablePadding: false,
        label: 'Loại công việc',
        numeric: false,
        minWidth:300
    },
    {
        id: nameCategory.cms,
        disablePadding: false,
        label: 'Hồ sơ',
        numeric: false,
        minWidth:100
    },
    {
        id: nameCategory.task,
        disablePadding: false,
        label: 'Giao việc',
        numeric: false,
        minWidth:100
    },
    {
        id: nameCategory.service,
        disablePadding: false,
        label: 'Dịch vụ hỗ trợ',
        numeric: false,
        minWidth:150
    },
    {
        id: nameCategory.description,
        disablePadding: false,
        numeric: false,
        minWidth: 150,
        label: 'Mô tả',
    },
];