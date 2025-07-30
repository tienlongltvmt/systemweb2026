import * as Yup from 'yup';
const validate = Yup.object().shape({
    code: Yup.string()
    .typeError('Nhập mã loại hồ sơ')
    .required('Nhập mã loại hồ sơ'),
    name: Yup.string()
    .typeError('Nhập tên loại hồ sơ')
    .required('Nhập tên loại hồ sơ'),
});
export default validate;
