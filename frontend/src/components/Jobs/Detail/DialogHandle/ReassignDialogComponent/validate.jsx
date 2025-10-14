import * as Yup from 'yup';
const validate = Yup.object().shape({
    user_id: Yup.object().typeError('chon_nguoi_nhan_viec').required('chon_nguoi_nhan_viec'),
    assign_department: Yup.object()
        .typeError('chon_phong_ban_phan_cong_lai')
        .required('chon_phong_ban_phan_cong_lai'),
    reason_validate: Yup.string()
        .typeError('Điền nội dung ý kiến')
        .required('Điền nội dung ý kiến')
        .max(5000, 'Điền nội dung ý kiến không quá 5000 kí tự'),
});
export default validate;
