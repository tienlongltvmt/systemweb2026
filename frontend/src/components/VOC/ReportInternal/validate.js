import * as Yup from 'yup';
const validate = Yup.object().shape({
    period_id: Yup.object().typeError('chon_ky_danh_gia').required('chon_ky_danh_gia'),
    compare_period_id: Yup.object()
        .typeError('chon_ky_danh_gia_truoc')
        .required('chon_ky_danh_gia_truoc'),
});

export default validate;
