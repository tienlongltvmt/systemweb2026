export const dataDefaultCreateProfile = {
    category_id: null, // loai cong viec
    default_impact: '1', // muc do quan trong
    default_urgency: '1', // muc do uu tien
    security_level: false, // muc do bao mat
    service_id: null, // nhom chuc nang
    type_id: null, // chu de
    document_type_id: null, //loai ho so
    total_budget: 0,
    total_budget_out: 0,
    related_fund_id: null,
    chon_ly_do_trinh_ngan_sach: {},
    budget_lines: [
        // bo sung ngan sach
        {
            fund_center_id: null, //Đơn vị fund center
            commitment_group_id: null, // phm phi
            amount_fund: '', //Giá trị ngân sách
            budget_amount: '',
            advance_amount: '', // giá trị tạm ứng
            residual_amount: '', // gia tri con lai
            cost_department_id: null, // don vi chịu chi phi
            isChecked: false, //tinh phi trong ngan sach
            related_amount_fund: '',
            related_amount_advance: '',
            fund_id: {},
        },
    ],
    list_attribute_id: [],
    list_attribute_value_id: [],
    attributes: [
        // {
        //     attribute: '',
        //     attribute_value: ''
        // }
    ],
    is_allow_pass: false,
    name_request: '', //tieu de
    request_text: '', // mo ta cong viec
    date_created: '',
    short_name: '',
    reason_id: null,
    type: 'cms',
    user_id: false,
    note: '',
    allow_level_pass: false, // vượt cấp
    assign_department_id: false,
    date_assigned: false,
    author_department_id: false,
    chanel_ids: [],
    deliverables_line: [],
    fund_type: false,
    partner_department_id: false,
    personal_responsible_id: false,
    project_id: false,
    s_user_id: false,
    valid_date: false,
    files: [],
    isAdvance: false,
    fund_reason_id: false,
    isNotWorkflow: false,
    password_document: '',
    isShowPasswordDocument: false,
};
