import moment from 'moment';
import * as Yup from 'yup';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!"#$%&'()\-\^\\@\[;:\],./=~|`{\-*}<>?_])[A-Za-z\d!"#$%&'()\-\^\\@\[;:\],./=~|`{\-*}<>?_]{8,24}$/;

const validate = Yup.object().shape({
    service_id: Yup.object().typeError('chon_nhom_chuc_nang_nhiem_vu').required('chon_nhom_chuc_nang_nhiem_vu'),
    type_id: Yup.object().typeError('chon_chu_de').required('chon_chu_de'),
    category_id: Yup.object().typeError('chon_loai_cong_viec').required('chon_loai_cong_viec'),
    user_id: Yup.object().typeError('chon_nguoi_thuc_hien').required('chon_nguoi_thuc_hien'),
    isShowPasswordDocument: Yup.boolean(),
    password_document: Yup.string().when('isShowPasswordDocument', {
        is: true,
        then: (schema) =>
            schema
                .required('nhap_mat_khau_mo_tai_lieu')
                .matches(
                    passwordRegex,
                    'Mật khẩu phải 8–24 ký tự, gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt hợp lệ.'
                ),
        otherwise: (schema) => schema.notRequired(),
    }),
    // Yup.mixed()
    //     .when('isProject', {
    //         is: false,
    //         then: Yup.object()
    //             .typeError('Chọn người thực hiện')
    //             .required('Chọn người thực hiện'),
    //         otherwise:  Yup.object().nullable(true),
    // }),
    
    frequency: Yup.mixed().when('isFrequency', {
        is: true,
        then: Yup.object().typeError('chon_tan_suat').required('chon_tan_suat'),
        // otherwise: Yup.object().nullable()
    }),

    date_assigned: Yup.string()
        .when('isFrequency', {
            is: (val) => val === false || val === null || val === undefined,
            then: Yup.string()
                .typeError('chon_deadline_yeu_cau')
                .required('chon_deadline_yeu_cau')
                .test(
                    'is-valid-date',
                    'Sai định dạng deadline, định dạng đúng là DD/MM/YYYY HH:mm',
                    (value) => moment(value, 'DD/MM/YYYY HH:mm', true).isValid()
                ),
            }),
    
    bas_from_date: Yup.string()
        .when('isPlanned', {
            is: true,
            then: Yup.string()
                .typeError('chon_ngay_bat_dau_cong_viec')
                .test(
                    'is-valid-date',
                    'Sai định dạng ngày bắt đầu, định dạng đúng là DD/MM/YYYY HH:mm',
                    (value) => {
                        if (!value) return true; // Bỏ qua nếu không có giá trị
                        return moment(value, 'DD/MM/YYYY HH:mm', true).isValid();
                    }
                )
                .test(
                    'not-past-or-required',
                    function(value) {
                        // Nếu không có giá trị hoặc chỉ có whitespace, báo lỗi required
                        if (!value || value.trim() === '' || value === null || value === undefined) {
                            return this.createError({ message: 'chon_ngay_bat_dau_cong_viec' });
                        }
                        
                        // Nếu có giá trị, kiểm tra thời gian quá khứ
                        const selectedDate = moment(value, 'DD/MM/YYYY HH:mm', true);
                        const now = moment();
                        
                        if (selectedDate.isAfter(now)) {
                            return true; // Thời gian tương lai - OK
                        } else {
                            return this.createError({ message: 'Thời gian cần chọn lớn hơn thời điểm hiện tại' });
                        }
                    }
                ),
            otherwise: Yup.string().nullable(),
        }),

    name_request: Yup.string()
        .required('nhap_tieu_de')
        .typeError('nhap_tieu_de')
        .required('nhap_tieu_de')
        .max(150, 'nhap_tieu_de (150 ký tự)'),
    expect_work_result: Yup.string()
        .required('Nhập kết quả cần đạt được')
        .max(100, 'Kết quả cần đạt được không được vượt quá 100 ký tự'),
    request_text_validate: Yup.string()
        .required('Nhập mô tả công việc')
        .max(35000, 'Nhập mô tả công việc nhỏ hơn 35000 kí tự'),
    isProject: Yup.boolean(),
    assign_department_id: Yup.object()
        .typeError('chon_don_vi_thuc_hien')
        .required('chon_don_vi_thuc_hien'),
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
    end_date: Yup.mixed().when('isFrequency', {
        is: true,
        then: Yup.string().typeError('chon_ngay_het_hieu_luc').required('chon_ngay_het_hieu_luc'),
        otherwise: Yup.string().nullable(),
    }),
    start_date: Yup.mixed().when('isFrequency', {
        is: true,
        then: Yup.string()
            .typeError('chon_ngay_bat_dau_co_hieu_luc')
            .required('chon_ngay_bat_dau_co_hieu_luc'),
        otherwise: Yup.string().nullable(),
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
        .when([], {
            is: () => true, // Always apply this validation when the field is present
            then: Yup.number()
                .transform((value, originalValue) => {
                    // Convert empty strings to undefined for nullable validation
                    return originalValue === '' ? undefined : value;
                })
                .nullable()
                .test(
                    'positive-number',
                    'Định mức hiệu suất phải là số dương lớn hơn 0',
                    (value) => {
                        if (value === null || value === undefined) return true; // Allow null when not required
                        return value > 0;
                    }
                )
        }),
    
    number_of_artifacts: Yup.string().test(
        'conditional-validation',
        'Nhập số lượng',
        function (value) {
            const { isFrequency, sla_normal, performance_standard } = this.parent;
            
            // Điều kiện để validate: isFrequency === true || (isFrequency === false && sla_normal && performance_standard > 0)
            const shouldValidate = isFrequency || (!isFrequency && sla_normal && performance_standard > 0);
            
            // Nếu không cần validate thì pass
            if (!shouldValidate) {
                return true;
            }
            
            // Nếu cần validate
            if (!value) {
                return this.createError({ message: 'Nhập số lượng' });
            }
            
            // Loại bỏ dấu phẩy phân cách hàng nghìn trước khi chuyển sang số
            const cleanValue = value.toString().replace(/,/g, '');
            const numValue = Number(cleanValue);
            
            if (isNaN(numValue) || numValue < 1) {
                return this.createError({ message: 'Số lượng phải lớn hơn hoặc bằng 1' });
            }
            
            return true;
        }
    ),
});

export default validate;
