// created by vandao 20/04/2022

export const listFiled = [
    // {
    //   name: "rank_id",
    //   label: "Cấp nhân viên",
    //   required: false,
    //   placeholder: "Cấp nhân viên",
    //   type: "selection",
    // },
    {
      name: "department_id",
      label: "Đơn vị",
      required: false,
      placeholder: "Chọn đơn vị",
      type: "selection",
    },
    // {
    //   name: "job_title",
    //   label: "Chức danh",
    //   required: false,
    //   placeholder: "Nhập chức danh",
    //   type: "text",
    // },
    {
      name: "name",
      label: "Họ và tên",
      required: false,
      placeholder: "Nhập họ và tên",
      type:'text',
      maxLength:256,

    },
    {
      name: "email",
      label: "Email",
      required: false,
      placeholder: "Nhập email",
      type:'text',
      maxLength:64,
    },
    {
      name: "phone",
      label: "Số điện thoại",
      required: false,
      placeholder: "Nhập số điện thoại",
      type: "number",
      maxLength:12,
      isTel:true,
    },
  ];

  export const getKeyByFiledNameContact = (key) => {
    switch (key) {
      // phong ban
      case 'department_id':
        return 'hr.department';
      // cấp nhân viên
      case 'rank_id':
        return 'hr.employee.rank.group'
      default:
        return;
    }
  };