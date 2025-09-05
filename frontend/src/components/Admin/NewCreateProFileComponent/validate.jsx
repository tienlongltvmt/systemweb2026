import * as Yup from 'yup';
const validate = Yup.object().shape({
    service_id: Yup.object().typeError('chon_nhom_chuc_nang').required('chon_nhom_chuc_nang'),
    type_id: Yup.object().typeError('chon_chu_de').required('chon_chu_de'),
    category_id: Yup.object().typeError('chon_loai_cong_viec').required('chon_loai_cong_viec'),
    // partner_department_id: Yup.object()
    //   .typeError('Chọn phòng ban chủ trì')
    //   .required('Chọn  phòng ban chủ trì'),
    is_fund: Yup.boolean(),
    short_name: Yup.mixed().when('is_fund', {
        is: true,
        then: Yup.string().max(50, 'Nhập nội dung trình (50 ký tự, đồng bộ SAP)'),
        otherwise: Yup.string().nullable(true),
    }),
    name_request: Yup.string()
        .required('nhap_tieu_de')
        .typeError('nhap_tieu_de')
        .required('nhap_tieu_de')
        .max(150, 'nhap_tieu_de (150 ký tự)'),
    request_text_validate: Yup.string()
        .required('nhap_mo_ta_cong_viec')
        .max(35000, 'nhap_mo_ta_cong_viec_nho_hon_8000_ki_tu'),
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
    deadline_date: Yup.mixed().when('isNotWorkflow', {
        is: true,
        then: Yup.string().typeError('nhap_deadline').required('nhap_deadline'),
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
    collapseStates: Yup.object().shape({
        trinh_ho: Yup.boolean(),
        vuot_cap: Yup.boolean(),
        gia_tri: Yup.boolean(),
        ngan_sach: Yup.boolean(),
    }),

    partner_department_id: Yup.mixed().when('collapseStates.trinh_ho', {
        is: true,
        then: Yup.string().required('chon_phong_ban_chu_tri'),
        otherwise: Yup.string().notRequired(),
    }),
    s_user_id: Yup.mixed().when('collapseStates.trinh_ho', {
        is: true,
        then: Yup.string().required('chon_nguoi_chu_tri'),
        otherwise: Yup.string().notRequired(),
    }),
    ly_do_vuot_cap: Yup.mixed().when('collapseStates.vuot_cap', {
        is: true,
        then: Yup.string().required('ly_do_vuot_cap_place'),
        otherwise: Yup.string().notRequired(),
    }),

    pre_tax_value: Yup.mixed().when('collapseStates.gia_tri', {
        is: true,
        then: Yup.string().required('gia_tri_truoc_thue_place'),
        otherwise: Yup.string().notRequired(),
    }),
    after_tax_value: Yup.mixed().when('collapseStates.gia_tri', {
        is: true,
        then: Yup.string().required('gia_tri_sau_thue_place'),
        otherwise: Yup.string().notRequired(),
    }),

    fund_reason_id: Yup.mixed().when('collapseStates.ngan_sach', {
        is: true,
        then: Yup.string().required('chon_ly_do_trinh_ngan_sach'),
        otherwise: Yup.string().notRequired(),
    }),

    budget_lines: Yup.mixed()
        .when('collapseStates.ngan_sach', {
            is: true,
            then: Yup.array().of(
                Yup.object().shape({
                    fund_center_id: Yup.mixed().when('is_fund', {
                        is: true,
                        then: Yup.object().nullable(true),
                    }),
                    commitment_group_id: Yup.mixed().when('is_fund', {
                        is: true,
                        then: Yup.object().nullable(true),
                    }),
                    budget_amount: Yup.mixed().when('is_fund', {
                        is: true,
                        then: Yup.number()
                            .nullable(true)
                            .transform((_, val) => (val === Number(val) ? val : null)),
                    }),
                })
            ),
            otherwise: Yup.array().nullable(),
        })
        .when('isAdvanceBudget', {
            is: true,
            then: Yup.array().of(
                Yup.object().shape({
                    advance_amount: Yup.number()
                        .required('dien_gia_tri_tam_ung')
                        .typeError('dien_gia_tri_tam_ung')
                        .test(
                            'manual',
                            'dien_gia_tri_phai_nho_hon_gia_tri_ngan_sach',
                            (value, detail) => {
                                const { parent } = detail;
                                const total =
                                    parent?.budget_amount - parent?.advance_amount > 0
                                        ? true
                                        : false;
                                return total;
                            }
                        ),
                })
            ),
            otherwise: Yup.array().nullable(),
        }),
});

export default validate;
