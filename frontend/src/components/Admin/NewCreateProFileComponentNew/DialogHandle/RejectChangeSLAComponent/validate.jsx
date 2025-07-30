import * as Yup from 'yup';
const validate = Yup.object().shape({
            reason_validate: Yup.string()
                .typeError('Điền lý do từ chối')
                .required('Điền lý do từ chối')
                .max(5000,'Điền lý do từ chối không quá 5000 ký tự'),
});
export default validate;
