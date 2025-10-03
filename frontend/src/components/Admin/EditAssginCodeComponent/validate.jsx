import * as Yup from 'yup';
const validate = Yup.object().shape({
  department_id: Yup.object()
    .typeError('Chọn bộ phận tiếp nhận')
    .required('Chọn bộ phận tiếp nhận'),
  employee_id: Yup.object()
    .typeError('Chọn nhân viên')
    .required('Chọn nhân viên'),
  // type_id: Yup.string()
  //   .typeError('Vui lòng điền tên chức năng nhiệm vụ')
  //   .required('Vui lòng điền tên chức năng nhiệm vụ'),
  active: Yup.object().typeError('Vui lòng chọn trạng thái').required('Vui lòng chọn trạng thái'),
});

export default validate;
