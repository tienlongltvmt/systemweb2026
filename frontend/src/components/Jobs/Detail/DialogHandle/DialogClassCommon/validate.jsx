import * as Yup from 'yup';
const validate = Yup.object().shape({
    reason_validate: Yup.mixed().when('isRequire', {
        is: true,
        then: Yup.string()
            .typeError('Điền nội dung ý kiến ')
            .required('Điền nội dung ý kiến ')
            .max(5000, 'Điền nội dung ý kiến không quá 5000 kí tự'),
        otherwise: Yup.string().max(5000, 'Điền nội dung ý kiến không quá 5000 kí tự')
    }),
    reason_validate_private_wf: Yup.mixed().when('isRequirePrivateWF', {
        is: true,
        then: Yup.string()
            .typeError('Điền nội dung ý kiến cuối cùng')
            .required('Điền nội dung ý kiến cuối cùng')
            .max(5000,'Điền nội dung ý kiến cuối cùng không quá 5000 ký tự'),
        otherwise: Yup.string().max(5000, 'Điền nội dung ý kiến không quá 5000 kí tự')
    })
});
export default validate;
