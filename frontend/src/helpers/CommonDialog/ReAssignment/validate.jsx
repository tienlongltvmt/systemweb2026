import * as Yup from 'yup';
const validate = Yup.object().shape({
    user_id: Yup.object()
        .typeError('Người nhận việc')
        .required('Người nhận việc'),
    comment: Yup.string()
        .typeError('Nội dung phân công lại')
        .required('Nội dung phân công lại'),
    assign_department:  Yup.object()
        .typeError('Chọn phòng ban phân công lại')
        .required('Chọn phòng ban phân công lại'),
}); 

export default validate;