import * as Yup from 'yup';
const validate = Yup.object().shape({
            user_id:Yup.object()
                .typeError('Chọn người nhận việc')
                .required('Chọn người nhận việc'),
            assign_department: Yup.object()
                .typeError('Chọn phòng ban phân công lại')
                .required('Chọn phòng ban phân công lại'),
            reason_validate: Yup.string()
                .typeError('Điền nội dung ý kiến ')
                .required('Điền nội dung ý kiến ')
                .max(5000,'Điền nội dung ý kiến không quá 5000 kí tự'),
});
export default validate;
