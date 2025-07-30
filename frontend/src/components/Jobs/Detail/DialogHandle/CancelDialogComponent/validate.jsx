import * as Yup from 'yup';
const validate = Yup.object().shape({
                reason_validate: Yup.string()
                .typeError('nhap_ly_do_huy ')
                .required('nhap_ly_do_huy')
                .max(5000,'dien_ly_do_huy_khong_qua_5000_ky_tu'),
});
export default validate;