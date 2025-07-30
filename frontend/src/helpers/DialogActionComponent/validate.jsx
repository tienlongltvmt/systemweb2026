import * as Yup from 'yup';
const validate = Yup.object().shape({
    user_id: Yup.mixed().when('is_reassignment', {
        is: true,
        then: Yup.object().typeError('chon_nguoi_nhan_viec').required('chon_nguoi_nhan_viec'),
        otherwise: Yup.object().nullable(true),
    }),
    assign_department: Yup.mixed().when('is_reassignment', {
        is: true,
        then: Yup.object()
            .typeError('chon_phong_ban_phan_cong_lai')
            .required('chon_phong_ban_phan_cong_lai'),
        otherwise: Yup.object().nullable(true),
    }),
    reason_validate: Yup.string()
        .typeError('dien_ly_do_de_xuat_thay_doi')
        .required('dien_ly_do_de_xuat_thay_doi')
        .max(5000, 'dien_ly_do_de_xuat_thay_doi_khong_qua_5000_ky_tu'),
});
export default validate;
