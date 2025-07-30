import * as Yup from 'yup';
const validate = Yup.object().shape({
    user_id: Yup.object().typeError('chon_nguoi_nhan_viec').required('chon_nguoi_nhan_viec'),
    assign_department: Yup.object()
        .typeError('chon_phong_ban_phan_cong_lai')
        .required('chon_phong_ban_phan_cong_lai'),
    reason_validate: Yup.string()
        .typeError('dien_noi_dung_y_kien')
        .required('dien_noi_dung_y_kien')
        .max(5000, 'dien_noi_dung_y_kien_khong_qua_5000_ky_tu'),
});
export default validate;
