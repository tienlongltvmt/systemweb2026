import * as Yup from 'yup';
const validate = Yup.object().shape({
    reason_validate: Yup.string()
        .typeError('dien_noi_dung_y_kien')
        .required('dien_noi_dung_y_kien')
        .max(5000, 'dien_noi_dung_y_kien_khong_qua_5000_ky_tu'),
});
export default validate;
