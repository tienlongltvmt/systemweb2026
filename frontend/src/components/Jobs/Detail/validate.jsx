import * as Yup from 'yup';
const validate = Yup.object().shape({
    department_id: Yup.object()
        .typeError('chon_don_vi_tiep_nhan')
        .required('chon_don_vi_tiep_nhan'),
    otherwise: Yup.object().nullable(true),
    user_id: Yup.object().typeError('chon_nguoi_tiep_nhan').required('chon_nguoi_tiep_nhan'),
    otherwise: Yup.object().nullable(true),
    deadline_date: Yup.string().typeError('chon_deadline').required('chon_deadline'),
    isShowReasonUrgency: Yup.boolean(),
    urgency_reason: Yup.mixed().when('isShowReasonUrgency', {
        is: true,
        then: Yup.string().typeError('nhap_li_do_khan').required('nhap_li_do_khan'),
    }),
});

export default validate;
