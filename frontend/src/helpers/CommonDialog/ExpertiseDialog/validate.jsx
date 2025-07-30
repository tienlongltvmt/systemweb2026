import * as Yup from 'yup';
const validate = Yup.object().shape({
    reason: Yup.string()
        .typeError('Vui lòng nhập nội dung ý kiến - phê duyệt')
        .required('Vui lòng nhập nội dung ý kiến - phê duyệt'),
}); 

export default validate;