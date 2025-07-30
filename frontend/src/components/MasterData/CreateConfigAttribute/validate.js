import * as Yup from 'yup';
const validate = Yup.object().shape({
    code: Yup.string()
    .max(10,'Nhập mã thuộc tính không quá 10 kí tự')
    .typeError('Nhập mã thuộc tính')
    .required('Nhập mã thuộc tính'),
    name: Yup.string()
    .typeError('Nhập tên thuộc tính')
    .required('Nhập tên thuộc tính'),
});
export default validate;
