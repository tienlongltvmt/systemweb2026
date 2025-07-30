import * as Yup from 'yup';
const validate = Yup.object().shape({
    reason: Yup.string()
        .required('Nhập ý kiến'),
}); 

export default validate;