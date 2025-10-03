import * as Yup from 'yup';
const validate = Yup.object().shape({
  service_id: Yup.object()
    .typeError('Chọn nhóm chức năng')
    .required('Chọn nhóm chức năng'),
  type_id: Yup.object().typeError('Chọn chức năng nhiệm vụ').required('Chọn chức năng nhiệm vụ'),
  category_id: Yup.object()
    .typeError('Chọn loại công việc')
    .required('Chọn loại công việc'),
});

export default validate;
