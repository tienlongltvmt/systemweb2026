import * as Yup from 'yup';
const validate = Yup.object().shape({
    name: Yup.string().typeError('nhap_ten_lop_danh_gia').required('nhap_ten_lop_danh_gia'),
    active_month: Yup.string()
        .typeError('nhap_so_thang_hoat_dong')
        .required('nhap_so_thang_hoat_dong'),
    category_type: Yup.object()
        .typeError('chon_loai_lop_danh_gia')
        .required('chon_loai_lop_danh_gia'),
    period_id: Yup.object().typeError('chon_ky_danh_gia').required('chon_ky_danh_gia'),
    org_department_ids: Yup.array().test('manual', 'chon_don_vi', (values) => values?.length > 0),
    org_level: Yup.string().typeError('chon_cap_don_vi').required('chon_cap_don_vi'),
});

export default validate;
