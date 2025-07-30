import * as Yup from 'yup';
const validate = Yup.object().shape({
    reason: Yup.string()
        .required('Lý do từ chối'),
}); 

export default validate;