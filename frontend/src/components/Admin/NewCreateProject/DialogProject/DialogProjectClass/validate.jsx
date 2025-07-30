import * as Yup from 'yup';
const validate = Yup.object().shape({
    continue:Yup.boolean(),
    reason_validate: Yup.mixed()
    .when('continue', {
        is: true,
        then: Yup.string()
            .typeError('Điền nội dung ý kiến ')
            .required('Điền nội dung ý kiến ')
            .max(5000,'Điền nội dung ý kiến không quá 5000 kí tự'), 
    }),
        
});
export default validate;
