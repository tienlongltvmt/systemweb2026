// created by vandao 20/04/2022

export const listFiled = (department) => [
    {
        name: 'keyword',
        label: 'Tên hoặc email',
        required: false,
        placeholder: 'Nhập tên, email nhân viên',
        type:'text',
        maxLength:256,
    },
    {
        name: 'department_id',
        label: 'Đơn vị',
        required: false,
        placeholder: 'Chọn đơn vị',
        type: 'treeview',
        visible: () => !department,
    },
    {
        name: 'job_ids',
        label: 'Chức danh',
        required: false,
        placeholder: 'Tất cả',
        type: 'selection',
    },
  ];

  export const getKeyByFiledNameContact = (key) => {
    switch (key) {
      // phong ban
      case 'department_id':
        return 'hr.department';
      // chức danh
      case 'job_ids':
        return 'hr.job';
      default:
        return;
    }
  };