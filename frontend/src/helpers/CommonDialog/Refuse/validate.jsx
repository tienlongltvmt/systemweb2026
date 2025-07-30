import * as Yup from 'yup';
const validate = Yup.object().shape({
    comment: Yup.string()
        .typeError('Lý do từ chối')
        .trim()
        .required('Lý do từ chối'),
}); 

export default validate;