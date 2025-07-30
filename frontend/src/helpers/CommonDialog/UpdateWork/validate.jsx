import * as Yup from 'yup';
const validate = Yup.object().shape({
    result: Yup.string()
        .typeError('Nội dung kết quả')
        .required('Nội dung kết quả'),
}); 

export default validate;