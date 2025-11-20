import * as Yup from 'yup';
const validate = Yup.object().shape({
    service_id: Yup.object().typeError('chon_nhom_chuc_nang_nhiem_vu').required('chon_nhom_chuc_nang_nhiem_vu'),
    type_id: Yup.object().typeError('chon_chu_de').required('chon_chu_de'),
    category_id: Yup.object().typeError('chon_loai_cong_viec').required('chon_loai_cong_viec'),
    user_id: Yup.object().typeError('chon_nguoi_thuc_hien').required('chon_nguoi_thuc_hien'),
    // Yup.mixed()
    //     .when('isProject', {
    //         is: false,
    //         then: Yup.object()
    //             .typeError('Chọn người thực hiện')
    //             .required('Chọn người thực hiện'),
    //         otherwise:  Yup.object().nullable(true),
    // }),
    date_assigned: Yup.string()
        .typeError('chon_deadline_yeu_cau')
        .required('chon_deadline_yeu_cau'),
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
    performance_standard: Yup.mixed().nullable(),
    
    number_of_artifacts: Yup.string().test(
        'conditional-validation',
        'Nhập số lượng',
        function (value) {
            const { sla_normal, performance_standard } = this.parent;
            
            // Điều kiện để validate: sla_normal && performance_standard > 0
            const shouldValidate = sla_normal && performance_standard > 0;
            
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
