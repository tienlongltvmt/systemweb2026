import * as Yup from 'yup';
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!"#$%&'()\-\^\\@\[;:\],./=~|`{\-*}<>?_])[A-Za-z\d!"#$%&'()\-\^\\@\[;:\],./=~|`{\-*}<>?_]{8,24}$/;

const validate = Yup.object().shape({
    service_id: Yup.object().typeError('chon_nhom_chuc_nang_nhiem_vu').required('chon_nhom_chuc_nang_nhiem_vu'),
    type_id: Yup.object().typeError('chon_chu_de').required('chon_chu_de'),
    category_id: Yup.object().typeError('chon_loai_cong_viec').required('chon_loai_cong_viec'),
    document_type_id: Yup.object().typeError('loai_ho_so_place').required('loai_ho_so_place'),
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


    // partner_department_id: Yup.object()
    //   .typeError('Chọn phòng ban chủ trì')
    //   .required('Chọn  phòng ban chủ trì'),
    is_fund: Yup.boolean(),
    // short_name: Yup.mixed().when('is_fund', {
    //     is: true,
    //     then: Yup.string().max(50, 'Nhập nội dung trình (50 ký tự, đồng bộ SAP)'),
    //     otherwise: Yup.string().nullable(true),
    // }),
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
    // fund_reason_id: Yup.mixed().when('is_fund', {
    //     is: true,
    //     then: Yup.object().nullable(true),
    // }),
    // Add isRequirePOCode field to schema
    isRequirePOCode: Yup.boolean(),
    // Make po_code validation conditional based on isRequirePOCode
    po_code: Yup.mixed().when('isRequirePOCode', {
        is: true,
        then: Yup.string()
            .nullable()
            .required('Vui lòng nhập mã po code')
            .matches(/^[0-9]+$/, 'Mã po code chỉ được chứa số')
            .max(15, 'Mã po code không được vượt quá 15 ký tự'),
        otherwise: Yup.string().nullable(),
    }),
    // default_urgency:  Yup.object()
    //     .typeError('Chọn mức độ ưu tiên')
    //     .required('Chọn mức độ ưu tiên'),
    // // security_level: Yup.object()
    // //     .typeError('Mức độ bảo mật')
    // //     .required('Mức độ bảo mật'),
    // default_impact: Yup.object()
    //     .typeError('Chọn mức độ quan trọng')
    //     .required('Chọn mức độ quan trọng'),
    // is_fund: Yup.boolean(),
    // isAssigned: Yup.boolean(),
    isAdvanceBudget: Yup.boolean(),

    frequency: Yup.mixed().when('isFrequency', {
        is: true,
        then: Yup.object().typeError('chon_tan_suat').required('chon_tan_suat'),
        // otherwise: Yup.object().nullable()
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
    isNotWorkflow: Yup.boolean(),
    // Field để track điều kiện ẩn deadline: checkTypeNotWF && !isTrueWL
    shouldHideDeadline: Yup.boolean(),
    department_id: Yup.mixed().when('isNotWorkflow', {
        is: true,
        then: Yup.object().typeError('chon_don_vi_tiep_nhan').required('chon_don_vi_tiep_nhan'),
        otherwise: Yup.object().nullable(true),
    }),
    user_id: Yup.mixed().when('isNotWorkflow', {
        is: true,
        then: Yup.object().typeError('nguoi_tiep_nhan_chua_co').required('nguoi_tiep_nhan_chua_co'),
        otherwise: Yup.object().nullable(true),
    }),
    deadline_date: Yup.mixed().when(['isNotWorkflow', 'shouldHideDeadline'], {
        is: (isNotWorkflow, shouldHideDeadline) => isNotWorkflow === true && shouldHideDeadline !== true,
        then: Yup.string()
            .typeError('Trường Deadline không được để trống')
            .required('Trường Deadline không được để trống')
            .test('not-past', 'Thời gian cần chọn lớn hơn thời điểm hiện tại', function(value) {
                if (!value) return true; // Nếu không có giá trị thì bỏ qua validation này
                
                // Chuyển đổi string thành Date object
                // Giả sử format là "DD/MM/YYYY HH:mm"
                const [datePart, timePart] = value.split(' ');
                const [day, month, year] = datePart.split('/');
                const [hour, minute] = timePart ? timePart.split(':') : ['00', '00'];
                
                const deadlineDate = new Date(year, month - 1, day, hour, minute);
                const now = new Date();
                
                // So sánh với thời gian hiện tại (tính cả phút)
                return deadlineDate > now;
            }),
        otherwise: Yup.string().nullable(),
    }),
    isAttribute: Yup.boolean(),
    attributes: Yup.mixed().when('isAttribute', {
        is: true,
        then: Yup.array().of(
            Yup.object().shape({
                isFund: Yup.boolean(),
                attribute: Yup.object()
                    .when(['isFund'], {
                        is: false,
                        then: Yup.object()
                            .typeError('chon_gia_tri_thuoc_tinh')
                            .required('chon_gia_tri_thuoc_tinh'),
                        otherwise: Yup.object().nullable(true),
                    })
                    .typeError('chon_gia_tri_thuoc_tinh'),
            })
        ),
        otherwise: Yup.array().nullable(),
    }),
    isShowReasonUrgency: Yup.boolean(),
    urgency_reason: Yup.mixed().when('isShowReasonUrgency', {
        is: true,
        then: Yup.string().typeError('nhap_li_do_khan').required('nhap_li_do_khan'),
    }),
    //new cms

    phong_ban_chu_tri: Yup.mixed().when('collapseTrinhHo', {
        is: true,
        then: Yup.object()
            .nullable()
            .test(
                'not-empty',
                'chon_phong_ban_chu_tri',
                (val) => val && Object.keys(val).length > 0
            ),
    }),
    nguoi_chu_tri: Yup.mixed().when('collapseTrinhHo', {
        is: true,
        then: Yup.object()
            .nullable()
            .test('not-empty', 'chon_nguoi_chu_tri', (val) => val && Object.keys(val).length > 0),
    }),
    ly_do_vuot_cap: Yup.mixed().when('collapseVuotcap', {
        is: true,
        then: Yup.string().required('ly_do_vuot_cap_place'),
    }),

    pre_tax_value: Yup.mixed().when('collapseGiaTri', {
        is: true,
        then: Yup.mixed()
            .required('gia_tri_truoc_thue_place')
            .test('not-empty-or-zero', 'Nhập giá trị trước thuế', (value) => {
                return value !== '' && value !== 0 && value !== '0';
            }),
    }),

    after_tax_value: Yup.mixed().when('collapseGiaTri', {
        is: true,
        then: Yup.mixed()
            .required('gia_tri_sau_thue_place')
            .test('not-empty-or-zero', 'Nhập giá trị sau thuế', (value) => {
                return value !== '' && value !== 0 && value !== '0';
            })
            .test(
                'less-than-fund',
                'Giá trị sau thuế không thể lớn hơn giá trị trước thuế',
                function (value) {
                    const { pre_tax_value } = this.parent;

                    const afterTax = parseFloat(value || '0');
                    const preTax = parseFloat(pre_tax_value || '0');

                    if (isNaN(afterTax) || isNaN(preTax)) return true;
                    return afterTax <= preTax;
                }
            ),
    }),

    fund_reason_id1: Yup.mixed().when('collapseNganSach', {
        is: true,
        then: Yup.object()
            .nullable()
            .test(
                'not-empty',
                'chon_ly_do_trinh_ngan_sach',
                (val) => val && Object.keys(val).length > 0
            ),
    }),

    short_name: Yup.mixed().when('collapseNganSach', {
        is: true,
        then: Yup.string().required('Trường Nội dung không được để trống').trim(),
        otherwise: Yup.string().nullable(),
    }),

    budget_lines: Yup.array().when('collapseNganSach', {
        is: true,
        then: (schema) =>
            schema
                .of(
                    Yup.object().shape({
                        fund_center_id: Yup.object()
                            .nullable()
                            .test(
                                'not-empty',
                                'chon_don_vi_nhan_ngan_sach',
                                (val) => val && Object.keys(val).length > 0
                            ),
                        commitment_group_id: Yup.object()
                            .nullable()
                            .test(
                                'not-empty',
                                'chon_nhom_phi',
                                (val) => val && Object.keys(val).length > 0
                            ),
                        cost_department_id: Yup.object()
                            .nullable()
                            .test(
                                'not-empty',
                                'chon_nguon',
                                (val) => val && Object.keys(val).length > 0
                            ),
                        department_pay_id: Yup.object()
                            .nullable()
                            .test(
                                'not-empty',
                                'chon_don_vi_chiu_phi',
                                (val) => val && Object.keys(val).length > 0
                            ),

                        amount_fund: Yup.string().test(
                            'not-empty-or-zero',
                            'Nhập giá trị ngân sách',
                            (value) => {
                                return value !== '' && value !== 0 && value !== '0';
                            }
                        ),
                        advance_amount: Yup.string()
                            .required('Nhập giá trị tạm ứng')
                            .test(
                                'not-empty-or-zero',
                                'Nhập giá trị tạm ứng',
                                (value) => value !== '' && value !== '0' && value !== 0
                            )
                            .test(
                                'less-than-fund',
                                'Giá trị tạm ứng không thể lớn hơn giá trị ngân sách',
                                function (value) {
                                    const { amount_fund } = this.parent;

                                    const advance = parseFloat(value || '0');
                                    const fund = parseFloat(amount_fund || '0');

                                    if (isNaN(advance) || isNaN(fund)) return true;
                                    return advance <= fund;
                                }
                            ),

                    })
                )
                .min(1, 'Cần ít nhất một dòng ngân sách'),
        otherwise: (schema) => schema.notRequired(), // nếu không thì bỏ qua validate
    }),
    number_of_artifacts: Yup.string()
        .required('Nhập số lượng')
        .test('min-value', 'Số lượng phải lớn hơn hoặc bằng 1', (value) => {
            if (!value) return false;
            // Loại bỏ dấu phẩy phân cách hàng nghìn trước khi chuyển sang số
            const cleanValue = value.toString().replace(/,/g, '');
            const numValue = Number(cleanValue);
            return !isNaN(numValue) && numValue >= 1;
        }),
});

export default validate;
