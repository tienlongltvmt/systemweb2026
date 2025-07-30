import * as Yup from 'yup';
const validate = Yup.object().shape({
    reason: Yup.string()
        .typeError('Lý do')
        .required('Lý do'),
    deadline_date: Yup.string()
        .typeError('Deadline yêu cầu')
        .required('Deadline yêu cầu'),
}); 

export default validate;