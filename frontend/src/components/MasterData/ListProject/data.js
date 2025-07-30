export const filterValue = {
    type: 1,
    // investor_branch: 2,
    region: 3,
    sync_sap: 5,
    create_date: 6,
    check_cms:7
}

export const filterOptions = [
    { id: filterValue.type, label: 'Loại dự án' },
    // { id: filterValue.investor_branch, label: 'Chi nhánh chủ đầu tư' },
    { id: filterValue.region, label: 'Khu vực' },
    { id: filterValue.sync_sap, label: 'Trạng thái đồng bộ' },
    { id: filterValue.create_date, label: 'Ngày tạo' },
    { id: filterValue.check_cms, label: 'Trình hồ sơ' },
];

export const listOptionAction = [
    {
        id: 1,
        value: 'none',
        label: 'Tất cả',
    },
    {
        id: 2,
        value: true,
        label: 'Hiệu lực',
    },
    {
        id: 3,
        value: false,
        label: 'Hết hiệu lực',
    },
];

export const listTypeProjectOption = [
    {
        id:'Bất động sản',
        value:'Bất động sản',
        label:'Bất động sản'
    },
    {
        id:'Xây dựng cơ bản',
        value:'Xây dựng cơ bản',
        label:'Xây dựng cơ bản'
    },

]


export const listSyncOption = [
    {
        id:'1',
        value:true,
        label:'Đã đồng bộ'
    },
    {
        id:'2',
        value:false,
        label:'Chưa đồng bộ'
    },

]

export const listCheckCmsOption = [
    {id:'1',value:'all',label:'Tất cả'},
    {id:'2',value:true,label:'Dùng cho hồ sơ'},
    {id:'3',value:false,label:'Không dùng cho hồ sơ'}
]