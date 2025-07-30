import * as Yup from 'yup';
const validate = Yup.object().shape({
    service_id: Yup.string()
    .typeError('Nhập nhóm chức năng')
    .required('Nhập nhóm chức năng'),
    code: Yup.string()
    .typeError('Vui lòng điền mã chủ đề')
    .required('Vui lòng điền mã chủ đề'),
    type_id: Yup.string().typeError('Vui lòng điền tên chủ đề').required('Vui lòng điền tên chủ đề'),
    // description:Yup.string().typeError('Vui lòng điền mô tả').required('Vui lòng điền mô tả').max(500,'Không điền quá 500 kí tự'),
});

export default validate;
