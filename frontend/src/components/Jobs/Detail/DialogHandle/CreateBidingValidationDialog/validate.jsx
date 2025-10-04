import * as Yup from 'yup';
const validate = Yup.object().shape({
    service_id: Yup.object()
        .typeError('Chọn nhóm chức năng')
        .required('Chọn nhóm chức năng'),
    request_type_id: Yup.object()
        .typeError('Chọn chức năng nhiệm vụ')
        .required('Chọn chức năng nhiệm vụ'),
    request_category_id: Yup.object()
        .typeError('Chọn loại công việc')
        .required('Chọn loại công việc'),
    department_id:Yup.object()
        .typeError('Chọn đơn vị thực hiện')
        .required('Chọn đơn vị thực hiện'),
});
export default validate;
