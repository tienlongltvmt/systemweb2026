export const nameColumns = {
  service: 'service_name',
  subject: 'type_name',
  deparment: 'department_id',
  category:'work_type',
  properties:'properties',
  codeAtrributes:'codeAtrributes',
  active:'active',
  action: 'action',
  id: 'id',
  copy:'copy',
};
export const colums = [
    {
      id: nameColumns.service,
      numeric: false,
      disablePadding: true,
      label: 'Nhóm chức năng',
      minWidth: 200,
      width: 200,
    },
    {
      id: nameColumns.subject,
      numeric: false,
      disablePadding: false,
      minWidth: 200,
      align: 'center',
      label: 'Chức năng nhiệm vụ',
    },
    {
      id:nameColumns.deparment,
      numeric: false,
      disablePadding: false,
      minWidth: 200,
      label: 'Đơn vị',
    },
    {
      id:nameColumns.category,
      numeric: false,
      disablePadding: false,
      minWidth: 160,
      label: 'Loại công việc',
    },
    {
      id:nameColumns.properties,
      numeric: false,
      disablePadding: false,
      minWidth: 200,
      label: 'Tên thuộc tính'
    },
    {
      id:nameColumns.codeAtrributes,
      numeric: false,
      disablePadding: false,
      minWidth: 250,
      label: 'Mã thuộc tính'
    },
    {
      id:nameColumns.active,
      numeric: false,
      disablePadding: false,
      minWidth: 115,
      label: 'Trạng thái',
    },
    {
      id:nameColumns.action,
      numeric: false,
      disablePadding: false,  
      minWidth: 125,
      label: 'Hành động',
    },
    {
      id:nameColumns.copy,
      numeric: false,
      disablePadding: false,  
      minWidth: 125,
      label: 'Sao chép',
    },
];