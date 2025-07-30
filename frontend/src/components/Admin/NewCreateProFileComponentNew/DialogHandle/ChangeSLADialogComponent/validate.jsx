import * as Yup from 'yup';
const validate = Yup.object().shape({
            reason_validate: Yup.string()
                .typeError('Điền lý do đề xuất thay đổi ')
                .required('Điền lý do đề xuất thay đổi ')
                .max(500,'Điền lý do đề xuất thay đổi không quá 500 ký tự'),
            picker_SLA: Yup.string()
                .typeError('Chọn thời gian điều chỉnh mới ')
                .required('Chọn thời gian điều chỉnh mới ')
});
export default validate;
