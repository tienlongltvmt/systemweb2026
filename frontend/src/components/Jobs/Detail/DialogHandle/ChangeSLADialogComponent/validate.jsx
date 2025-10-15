import * as Yup from 'yup';
const validate = Yup.object().shape({
            reason_validate: Yup.string()
                .typeError('Điền lý do đề xuất thay đổi ')
                .required('Điền lý do đề xuất thay đổi ')
                .max(5000,'Điền lý do đề xuất thay đổi không quá 700 ký tự'),
            picker_SLA: Yup.string()
                .typeError('Chọn thời gian điều chỉnh mới ')
                .required('Chọn thời gian điều chỉnh mới ')
});
export default validate;
