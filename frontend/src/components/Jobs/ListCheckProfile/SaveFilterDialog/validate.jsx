import * as Yup from 'yup';
const validate = Yup.object().shape({
    name: Yup.string()
    .typeError('Nhập tên bộ lọc')
    .required('Nhập tên bộ lọc'),
});

export default validate;
