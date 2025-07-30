import * as Yup from 'yup';
const validate = Yup.object().shape({
            reason_validate: Yup.string()
                .typeError('Điền lý do ')
                .required('Điền lý do ')
                .max(5000,'Điền lý do  không quá 5000 ký tự'),
});
export default validate;
