// create by vandao

export const listFiled = [
  {
    name: "code",
    label: "Mã dự án",
    required: true,
    placeholder: "Điền mã dự án",
    type:'text',
    maxLength:10,
    isCountLength:true
  },
  {
    name: "name",
    label: "Tên dự án",
    required: true,
    placeholder: "Điền tên dự án",
    type:'text',
  },
  {
    name: "project_level",
    label: "Cấp dự án",
    required: true,
    placeholder: "Chọn cấp dự án",
    type: "selection",
  },
  {
    name: "project_type_id",
    label: "Loại dự án",
    required: true,
    placeholder: "Chọn loại dự án",
    type: "selection",
  },
  {
    name: "parent_id",
    label: "Dự án cấp trên",
    required: false,
    placeholder: "Chọn dự án cấp trên ",
    type: "selection",
  },
  {
    name: "department_id",
    label: "Phòng ban",
    required: true,
    placeholder: "Chọn phòng ban",
    type: "selection",
  },
  {
    name: "partner_id",
    label: "Nhà thầu",
    required: false,
    placeholder: "Chọn nhà thầu",
    type: "selection",

  },
  {
    name: "fund_amount_total",
    label: "Tổng giá trị ngân sách",
    required: false,
    placeholder: "Điền tổng giá trị ngân sách",
    type: "number",
  },
  {
    name: "actual_fund_amount_total",
    label: "Tổng giá trị thực tế",
    required: false,
    placeholder: "Điền tổng giá trị thực tế",
    type: "number",
  },
  {
    name: "service_id",
    label: "Nhóm chức năng",
    required: false,
    placeholder: "Chọn nhóm chức năng",
    type: "selection",
  },
  {
    name: "director_id",
    label: "Giám đốc dự án",
    required: true,
    placeholder: "Chọn giám đốc dự án ",
    type: "selection",
  },
  {
    name: "manager_id",
    label: "Quản lý",
    required: true,
    placeholder: "Chọn quản lý",
    type: "selection",
  },
  {
    name: "estimate_start_date",
    label: "Ngày bắt đầu dự kiến",
    required: false,
    placeholder: "Chọn ngày bắt đầu dự kiến",
    type: "date",
    minDate:new Date()
  },
  {
    name: "estimate_end_date",
    label: "Ngày kết thúc dự kiến",
    required: false,
    placeholder: "Chọn ngày kết thúc dự kiến",
    type: "date",
    minDate:new Date()
  },
];

export const listProjectLevel = [
  {
    code:'01',
    id:"01",
    name:"Dự án trọng điểm cấp tập đoàn"
  },
  {
    code:'02',
    id:"02",
    name:"Dự án cấp khối"
  },
  {
    code:'03',
    id:"03",
    name:"Dự án cấp vùng"
  },
  {
    code:'04',
    id:"04",
    name:"Dự án cấp đơn vị"
  }
]

export const getKeyByFiledName = (key) => {
  switch (key) {
    // thành viên dự án
    case 'user_id':
      return 'res.users';
    // loai du an
    case 'project_type_id':
      return 'project.type';
    // nha thau
    case 'partner_id':
      return 'res.partner';
    // nhom chuc nang
    case 'service_id':
      return 'generic.service';
    //  cung co the la giam doc
    case 'director_id':
      return 'res.users';
    //  cung co the la quan ly
    case 'manager_id':
      return 'res.users';
    // phong ban
    case 'department_id':
      return 'hr.department';
    // du an cap tren
    case 'parent_id':
      return 'bas.project.management';
    // vai trò trong dự án
    case 'employee_role':
      return 'bas.project.role';
    default:
      return;
  }
};

export const getTextMessageComment = (type) => {
  switch(type){
      case 'hold':
        return 'Tạm dừng'
      case 'hold_to_doing':
        return 'Tiếp tục từ tạm dừng'
      case 'continue_doing':
          return 'Tiếp tục từ hoàn thành'
      case 'cancel':
          return'Hủy'
      case 'closed':
          return 'Đóng'
      default:    
      return ''
    }
}
