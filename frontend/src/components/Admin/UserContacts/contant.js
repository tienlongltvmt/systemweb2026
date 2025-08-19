// created by vandao 20/04/2022

export const listFiled = (departmentId) => [
    {
        name: "name_email_code",
        label: "Tên hoặc mã nhân viên",
        required: false,
        placeholder: "Nhập tên, email hoặc mã....",
        type:'text',
        maxLength:256,
    },
    {
        name: "department_id",
        label: "Đơn vị",
        required: false,
        placeholder: "Chọn đơn vị",
        type: "selection",
        visible: () => departmentId === '',
    },
    {
        name: "job_title",
        label: "Chức danh",
        required: false,
        placeholder: "Tất cả",
        type: "selection",
    },
  ];

  export const getKeyByFiledNameContact = (key) => {
    switch (key) {
      // phong ban
      case 'department_id':
        return 'hr.department';
      // chức danh
      case 'job_title':
        return 'hr.job';
      default:
        return;
    }
  };