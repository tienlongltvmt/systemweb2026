import * as Yup from 'yup';
const validate = Yup.object().shape({
    employee_id: Yup.number()
        .typeError('Chọn người đánh giá')
        .integer()
        .required('Chọn người đánh giá'),
}); 

export default validate;