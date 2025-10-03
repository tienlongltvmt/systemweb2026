import * as Yup from 'yup';

const validate = Yup.object().shape({
  type_id: Yup.string().typeError('Chọn chức năng nhiệm vụ').required('Chọn chức năng nhiệm vụ'),
  assign_department_id: Yup.object()
    .typeError('Chọn đơn vị')
    .required('Chọn đơn vị'),
  assignment_code: Yup.object()
    .typeError('Chọn mã giao việc')
    .required('Chọn mã giao việc'),
  sla_normal: Yup.number()
    .typeError('Nhập SLA thường')
    .required('Nhập SLA thường')
    .min(Yup.ref('sla_emergency'), "SLA thường phải lớn hơn SLA khẩn"),
  sla_emergency: Yup.number()
    .typeError('Nhập SLA khẩn')
    .required('Nhập SLA khẩn')
    .max(Yup.ref('sla_normal'), "SLA thường phải lớn hơn SLA khẩn"),
  active: Yup.object()
    .typeError('Chọn trạng thái')
    .required('Chọn trạng thái'),
});

export default validate;
