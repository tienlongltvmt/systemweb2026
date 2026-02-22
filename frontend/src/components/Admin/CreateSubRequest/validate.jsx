import * as Yup from 'yup';
import moment from 'moment';

const validate = Yup.object().shape({
    service_id: Yup.object().typeError('chon_nhom_chuc_nang_nhiem_vu').required('chon_nhom_chuc_nang_nhiem_vu'),
    type_id: Yup.object().typeError('chon_chu_de').required('chon_chu_de'),
    category_id: Yup.object().typeError('chon_loai_cong_viec').required('chon_loai_cong_viec'),
    user_id: Yup.object().typeError('chon_nguoi_thuc_hien').required('chon_nguoi_thuc_hien'),
    date_assigned: Yup.string().when('isFrequency', {
        is: (val) => val === true,
        then: Yup.string().nullable(),
        otherwise: Yup.string()
            .typeError('chon_deadline_yeu_cau')
            .required('chon_deadline_yeu_cau')
            .test(
                'is-valid-date',
                'Sai định dạng deadline, định dạng đúng là DD/MM/YYYY HH:mm',
                (value) => !value || moment(value, 'DD/MM/YYYY HH:mm', true).isValid()
            ),
    }),
    name_request: Yup.string()
        .required('nhap_tieu_de')
        .typeError('nhap_tieu_de')
        .required('nhap_tieu_de')
        .max(150, 'nhap_tieu_de (150 ký tự)'),
    request_text: Yup.string()
        .required('Nhập mô tả công việc')
        .max(35000, 'Nhập mô tả công việc nhỏ hơn 35000 kí tự'),
    isProject: Yup.boolean(),
    assign_department_id: Yup.mixed().when('isProject', {
        is: false,
        then: Yup.object().typeError('chon_don_vi_thuc_hien').required('chon_don_vi_thuc_hien'),
        otherwise: Yup.object().nullable(true),
    }),
    project_id: Yup.mixed().when('isProject', {
        is: true,
        then: Yup.object().typeError('chon_du_an').required('chon_du_an'),
        otherwise: Yup.object().nullable(true),
    }),
    isAssigned: Yup.boolean(),
    partner_department_id: Yup.mixed().when('isAssigned', {
        is: true,
        then: Yup.object().typeError('chon_phong_ban_chu_tri').required('chon_phong_ban_chu_tri'),
        otherwise: Yup.object().nullable(),
    }),
    s_user_id: Yup.mixed().when('isAssigned', {
        is: true,
        then: Yup.object().typeError('chon_nguoi_chu_tri').required('chon_nguoi_chu_tri'),
        otherwise: Yup.object().nullable(),
    }),
    isUnitCode: Yup.boolean(),
    unit_code_id: Yup.mixed().when('isUnitCode', {
        is: true,
        then: Yup.object().typeError('chon_ma_co_so').required('chon_ma_co_so'),
        otherwise: Yup.object().nullable(),
    }),
    attributes: Yup.array().of(
        Yup.object().shape({
            isFund: Yup.boolean(),
            attribute_value_id: Yup.object()
                .when(['isFund'], {
                    is: false,
                    then: Yup.object()
                        .typeError('chon_gia_tri_thuoc_tinh')
                        .required('chon_gia_tri_thuoc_tinh'),
                })
                .typeError('chon_gia_tri_thuoc_tinh'),
        })
    ),
    isShowReasonUrgency: Yup.boolean(),
    urgency_reason: Yup.mixed().when('isShowReasonUrgency', {
        is: true,
        then: Yup.string().typeError('nhap_li_do_khan').required('nhap_li_do_khan'),
    }),

    sla_normal: Yup.mixed().nullable(),
    performance_standard: Yup.number()
        .nullable()
        .transform((value, originalValue) => {
            if (originalValue === '' || originalValue === null || originalValue === undefined) {
                return null;
            }
            return Number(originalValue);
        })
        .test(
            'is-greater-than-zero',
            'Định mức hiệu suất phải là số dương lớn hơn 0',
            function (value) {
                if (value === null || value === undefined) {
                    return this.createError({ message: 'Nhập định mức hiệu suất tiêu chuẩn' });
                }
                if (value <= 0) {
                    return this.createError({ message: 'Định mức hiệu suất phải là số dương lớn hơn 0' });
                }
                return true;
            }
        ),
    
    number_of_artifacts: Yup.string().test(
        'conditional-validation',
        'Nhập số lượng',
        function (value) {
            const { isFrequency, sla_normal, performance_standard } = this.parent;

            const shouldValidate =
                isFrequency || (!isFrequency && sla_normal && performance_standard > 0);

            if (!shouldValidate) {
                return true;
            }

            if (!value) {
                return this.createError({ message: 'Nhập số lượng' });
            }

            const cleanValue = String(value).replace(/,/g, '');
            const numValue = Number(cleanValue);

            if (isNaN(numValue) || numValue < 1) {
                return this.createError({ message: 'Số lượng phải lớn hơn hoặc bằng 1' });
            }

            return true;
        }
    ),
});

export default validate;
