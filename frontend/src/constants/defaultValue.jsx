import { icons } from '@assets/index';
import { colors } from '@constants/colors';

export const dialog = {
    RATING: 'RATING',
    INVITED: 'INVITED',
};
export const defaultTabWork = [
    {
        key: 'received',
        label: 'Nhận việc',
    },
    {
        key: 'created',
        label: 'Giao việc',
    },
];
export const initialPagination = {
    limit: 5,
    page: 1,
};
// export const typeImage = ['image/png','image/jpeg','image/jpg', 'image/apng'];
export const typeImage = [];
export const acceptFileUpload =
    'image/jpeg,image/png,image/gif,image/bmp,text/plain,application/rtf,application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/pdf,audio/mpeg,audio/wav,audio/mp4,audio/x-ms-wma,video/mp4,video/quicktime,video/x-ms-wmv,video/x-flv,video/x-msvideo,application/json,application/vnd.ms-outlook,application/zip,application/x-rar-compressed,application/x-7z-compressed,application/gzip,text/csv,application/epub+zip,application/vnd.oasis.opendocument.spreadsheet,image/vnd.microsoft.icon,application/vnd.oasis.opendocument.presentation';
export const listColorIndex = {
    0: colors?.lightPink,
    1: colors?.highBlue,
    2: colors?.white,
    3: colors?.highYellow,
};

export const iconTypeFile = {
    pdf: icons?.icPdf,
    doc: icons?.icWord,
    docx: icons?.icWord,
    xls: icons?.icExcel,
    xlsx: icons?.icExcel,
    zip: icons?.iconZipActive,
    rar: icons?.iconRarActive,
    exe: icons?.iconExeActive,
    msi: icons?.iconExeActive,
    pptx: icons?.iconPptxActive,
    ppt: icons?.iconPptxActive,
    cmd: icons?.iconCmdActive,
    file: icons?.iconFileActive,
    svg: icons?.iconImageActive,
    jpeg: icons?.iconImageActive,
    png: icons?.iconImageActive,
    jpg: icons?.iconImageActive,
    bmp: icons?.iconImageActive,
    gif: icons?.iconImageActive,
    ico: icons?.iconImageActive,
};

export const addWorkOptions = [
    {
        text: 'Tạo mới hồ sơ',
        icon: icons.folderAdd,
        link: 'createProfile',
    },
    {
        text: 'Tạo mới công việc',
        icon: icons.billIcon,
        link: 'createBusiness',
    },
    {
        text: 'Tạo mới dịch vụ nội bộ',
        icon: icons.settingAdd,
        link: 'createServices',
    },
];

export const optionsStatus = [
    {
        id: 1,
        value: 'all',
        label: 'All',
    },
    {
        id: 2,
        value: 'true',
        label: 'Quá hạn',
    },
    {
        id: 2,
        value: 'false',
        label: 'Chưa quá hạn',
    },
];

export const optionStatusCommon = [
    {
        label: 'All',
        value: 'all',
    },
    {
        label: 'Hoàn thành',
        value: true,
    },
    {
        label: 'Chưa hoàn thành',
        value: false,
    },
];
export const optionsStatusWork = [
    {
        label: 'Chờ tiếp nhận',
        value: 'started',
        code: false,
    },
    {
        label: 'Cần tiếp nhận',
        value: 'need_receive',
        code: false,
    },
    {
        label: 'Chờ xác nhận',
        value: 'waiting_done',
        code: false,
    },
    {
        label: 'Đang thực hiện',
        value: 'doing',
        code: true,
    },
    {
        label: 'Thực hiện lại',
        value: 'refuse_done',
        code: true,
    },
    {
        label: 'Đã hoàn thành',
        value: 'closed',
        code: true,
    },
    {
        label: 'Đã lưu trữ',
        value: 'flag_active',
        code: true,
    },
    {
        label: 'Đã huỷ',
        value: 'flag_cancel',
        code: true,
    },
    {
        label: 'Đã từ chối',
        value: 'flag_reject',
        code: true,
    },
    {
        label: 'Bản nháp',
        value: 'draft',
        code: true,
    },
];

export const optionsStatusWorkDashboard = [
    {
        label: 'Chờ tiếp nhận',
        value: 'started',
    },
    {
        label: 'Chờ xác nhận',
        value: 'waiting_done',
    },
];

export const optionsNaturWork = [
    {
        label: 'Nhận việc',
        value: 'received',
    },
    {
        label: 'Giao việc',
        value: 'created',
    },
];

export const optionProject = [
    {
        label: 'Danh mục dự án',
        value: 'category',
    },
    {
        label: 'Dashboard',
        value: 'dashboard',
    },
];
export const optionsFilterWork = [
    {
        label: 'Quá hạn',
        value: 'over_due',
    },
    {
        label: 'Khẩn cấp',
        value: 'emergency',
    },
    {
        label: 'Rất quan trọng',
        value: 'extremely_important',
    },
    {
        label: 'Quan trọng',
        value: 'important',
    },
    {
        label: 'Bình thường',
        value: 'usually',
    },
    {
        label: 'Còn lại',
        value: 'normal',
    },
];

export const optionRateFilter = [
    {
        label: '1 sao',
        value: '1',
    },
    {
        label: '2 sao',
        value: '2',
    },
    {
        label: '3 sao',
        value: '3',
    },
    {
        label: '4 sao',
        value: '4',
    },
    {
        label: '5 sao',
        value: '5',
    },
];

export const tabExtendChat = [
    {
        text: 'Xem file đã chia sẻ',
        icon: icons.fileSharedIcon,
        key: 'file-shared',
    },
    {
        text: 'Thành viên trong nhóm',
        icon: icons.memberIcon,
        key: 'member',
    },
    {
        text: 'Thêm thành viên',
        icon: icons.addMemberIcon,
        key: 'add-member',
    },
    {
        text: 'Đóng cửa sổ chat',
        icon: icons.closeIcon,
        key: 'close-chat',
    },
];

export const dataProFife = [
    {
        text: 'Hồ sơ của tôi',
        link: 'information',
    },
    {
        text: 'Chọn vị trí',
        link: 'selectPosition',
    },
    {
        text: 'Đăng xuất',
        link: 'logout',
    },
];

export const typeWork = [
    {
        label: 'Giao việc',
        value: 'task',
    },
    {
        label: 'Dịch vụ nội bộ',
        value: 'service_desk',
    },
    {
        label: 'Hồ sơ',
        value: 'cms',
    },
];

export const listDefaultImpact = [
    {
        id: 1,
        value: '1',
        label: 'Mức độ quan trọng - Thường',
    },
    {
        id: 2,
        value: '2',
        label: 'Mức độ quan trọng - Quan trọng',
    },
    {
        id: 3,
        value: '3',
        label: 'Mức độ quan trọng - Rất quan trọng',
    },
];

export const listLevelProject = [
    {
        id: 1,
        value: '01',
        label: 'Dự án trọng điểm cấp tập đoàn',
    },
    {
        id: 2,
        value: '02',
        label: 'Dư án cấp khối',
    },
    {
        id: 3,
        value: '03',
        label: 'Dự án cấp vùng',
    },
    {
        id: 4,
        value: '04',
        label: 'Dự án cấp đơn vị',
    },
];

export const listProjectStatus = [
    {
        id: 1,
        value: 'draft',
        label: 'Bản nháp',
    },
    {
        id: 2,
        value: 'doing',
        label: 'Đang thực hiện',
    },
    {
        id: 3,
        value: 'completed',
        label: 'Đã hoàn thành',
    },
    {
        id: 4,
        value: 'closed',
        label: 'Hoàn thành',
    },
    {
        id: 5,
        value: 'hold',
        label: 'Tạm dừng',
    },
    {
        id: 6,
        value: 'waiting_approve',
        label: 'Chờ phê duyệt',
    },
    {
        id: 7,
        value: 'approved',
        label: 'Đã duyệt',
    },
    {
        id: 8,
        value: 'cancel',
        label: 'Hủy',
    },
];

// export const listDefaultUrgency = [
//     {
//         id: 1,
//         value: '1',
//         label: 'Mức độ ưu tiên - Thấp',
//     },
//     {
//         id: 2,
//         value: '2',
//         label: 'Mức độ ưu tiên - Thường',
//     },
//     {
//         id: 3,
//         value: '3',
//         label: 'Mức độ ưu tiên - Cao',
//     },
//     {
//         id: 4,
//         value: '4',
//         label: 'Mức độ ưu tiên - Rất cao',
//     },
// ];
export const listDefaultUrgency = [
    {
        id: 1,
        value: '1',
        label: 'Mức độ ưu tiên - Thường',
    },
    {
        id: 2,
        value: '2',
        label: 'Mức độ ưu tiên - Khẩn cấp',
    },
];

export const listDefaultSecurity = [
    {
        id: 1,
        value: 'not_security',
        label: 'Không bảo mật',
    },
    {
        id: 2,
        value: 'security',
        label: 'Bảo mật',
    },
];

export const listDefaultWaitingRate = [
    {
        id: 1,
        value: 'false',
        label: 'Chưa đánh giá',
    },
    {
        id: 2,
        value: 'true',
        label: 'Đã đánh giá',
    },
];

export const definedKeyValue = {
    name: 'Mã công việc',
    name_request: 'Tiêu đề công việc',
    request_text: 'Nội dung công việc',
    author_department: 'Phòng ban tạo yêu cầu',
    created_by_user: 'Người tạo yêu cầu',
    partner_department: 'Phòng ban chủ trì',
    s_user_id: 'Người chủ trì',
    assign_department: 'Phòng ban thực hiện',
    user: 'Người thực hiện',
    date_created: 'Ngày tạo',
    approved_date: 'Ngày phê duyệt',
    approved_user: 'Người phê duyệt',
    deadline_date: 'Deadline theo yêu cầu',
    actual_completion_date: 'Deadline theo thực tế',
    stage: 'Trạng thái',
    sla_schedule: 'SLA theo kế hoạch',
    sla_actual: 'SLA theo thực tế',
    service: 'Nhóm chức năng',
    type: 'Chức năng nhiệm vụ',
    sla_state: 'Trạng thái SLA',
    quality_of_work: 'Chất lượng công việc',
    personal_attitude: 'Thái độ nhân sự',
    document_type: 'Loại hồ sơ',
    partner: 'Đối tác',
    contract_unit: 'Đơn vị ký hợp đồng',
    total_budget_amount: 'Giá trị đơn vị trình phê duyệt',
    total_approved_amount: 'Giá trị ngân sách được phê duyệt',
    attribute: 'Thuộc tính',
    attribute_value: 'Giá trị thuộc tính',
    category: 'Loại công việc',
    state: 'Trạng thái hồ sơ',
};

export const definedKeyValueExportWork = {
    type: 'Loại công việc',
    name: 'Mã công việc',
    name_request: 'Tiêu đề công việc',
    feature: 'Tính chất',
    author_department_name: 'Phòng ban tạo yêu cầu',
    create_by_name: 'Người tạo yêu cầu',
    assign_department_name: 'Phòng ban thực hiện',
    user_name: 'Người thực hiện',
    deadline_date: 'Deadline theo yêu cầu',
    state: 'Trạng thái',
    bas_limit_time: 'SLA',
    // created_date:'Ngày tạo'
};

export const definedKeyValueExportSchedule = {
    code: 'Mã công việc',
    name_request: 'Tiêu đề',
    type: 'Loại công việc',
    department_process: 'Phòng ban xử lý',
    number_work: 'Số lượng công việc',
    create_dated: 'Thời gian tạo',
    create_user: 'Người tạo',
    received_user: 'Người nhận',
};

export const modelSearch = {
    work: 'request.request', // type_menu = []
    service: 'generic.service',
    typeWork: 'request.category',
    topic: 'request.type',
    user: 'res.users',
    department: 'hr.department',
    project: 'bas.project.management',
    chat: 'mail.channel',
    fund: 'fund.center',
    commitment: 'commitment.group',
};

export const defaultFilterWorkDashboard = {
    modelName: 'work',
    key_word: '',
    filter_domain_request: false,
    type_menu: false,
    filter_domain_created_by_id: false,
    filter_domain_user_id: false,
    filter_domain_urgency_id: [],
    filter_domain_important_id: [],
    filter_domain_status: false,
    deadline_from_date: false,
    deadline_to_date: false,
    sort_by: 'deadline_date',
    flag_sort: 'asc', //desc
    flag_statistic: true,
    limit: 10,
    page: 1,
};

export const defaultFilterWork = {
    modelName: 'work',
    key_word: '',
    filter_domain_request: false,
    type_menu: false,
    filter_domain_created_by_id: false,
    filter_domain_user_id: false,
    filter_domain_urgency_id: [],
    filter_domain_important_id: [],
    filter_domain_status: false,
    deadline_from_date: false,
    deadline_to_date: false,
    sort_by: false,
    flag_sort: false,
    flag_search_rq: true,
    limit: 10,
    page: 1,
};

export const defaultFilterWorkRequest = {
    limit: 20,
    page: 1,
    filter_conditions: {
        status: ['waiting_done', 'started'], //list code của trạng thái
        public: true, //
    },
};

export const defaultFilterWorkWaitingRate = {
    modelName: 'work',
    key_word: '',
    type_menu: false,
    filter_domain_created_by_id: false,
    filter_domain_user_id: false,
    filter_domain_urgency_id: [],
    filter_domain_important_id: [],
    deadline_from_date: false,
    deadline_to_date: false,
    sort_by: false,
    flag_sort: false,
    limit: 10,
    page: 1,
};

export const defaultFilterReportProfile = {
    date_created_from: false,
    date_created_to: false,
    actual_completion_date_from: false,
    actual_completion_date_to: false,
    approved_date_from: false,
    approved_date_to: false,
    state_ids: [],
    stage_ids: [],
    author_department_ids: [],
    created_by_ids: [],
    partner_department_ids: [],
    s_user_ids: [],
    assign_department_ids: [],
    user_ids: [],
    document_type_ids: [],
    service_ids: [],
    type_ids: [],
    category_ids: [],
    default_urgency_ids: [],
    default_impact_ids: [],
    personal_attitude_ids: [],
    quality_of_work_ids: [],
};
export const optionSelectCommonPage = [
    {
        id: 1,
        data: 'listStaff',
        label: 'Người giao',
        key: 'filter_domain_created_by_id',
        isSearch: true,
        widthElement: 180,
    },
    {
        id: 2,
        data: 'listStaff',
        label: 'Người thực hiện',
        key: 'filter_domain_user_id',
        isSearch: true,
        widthElement: 180,
    },
    {
        id: 3,
        data: optionsStatusWork,
        label: 'Trạng thái',
        key: 'filter_domain_status',
        isSearch: false,
        widthElement: 180,
    },
];
export const optionsSelectField = [
    {
        id: 1,
        data: typeWork,
        label: 'Loại công việc',
        key: 'type_menu',
        isSearch: false,
        widthElement: 180,
    },
    {
        id: 2,
        data: listDefaultImpact,
        label: 'Mức độ quan trọng',
        key: 'filter_domain_important_id',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 3,
        data: 'listStaff',
        label: 'Người giao',
        key: 'filter_domain_created_by_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 4,
        data: 'listStaff',
        label: 'Người thực hiện',
        key: 'filter_domain_user_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 5,
        data: listDefaultUrgency,
        label: 'Mức độ ưu tiên',
        key: 'filter_domain_urgency_id',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 6,
        data: optionsStatusWork,
        label: 'Trạng thái',
        key: 'filter_domain_status',
        isSearch: false,
        widthElement: 205,
    },
    {
        id: 7,
        data: [],
        label: 'Thời gian',
        isSearch: false,
        key: 'rangeDate',
    },
    {
        id: 8,
        data: optionsNaturWork,
        label: 'Tính chất',
        key: 'filter_domain_request',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 9,
        data: 'department',
        label: 'Bộ phận',
        key: 'filter_domain_department',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 10,
        data: optionsStatus,
        label: 'Tình trạng',
        key: 'filter_status',
        isSearch: false,
        widthElement: 165,
    },
];

export const optionsSelectFieldWorkCategory = [
    {
        id: 1,
        data: typeWork,
        label: 'Loại công việc',
        key: 'type_menu',
        isSearch: true,
        widthElement: 180,
    },
    {
        id: 2,
        data: listDefaultImpact,
        label: 'Mức độ quan trọng',
        key: 'filter_domain_important_id',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 3,
        data: 'listStaff',
        label: 'Người giao',
        key: 'filter_domain_created_by_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 4,
        data: 'listStaff',
        label: 'Người thực hiện',
        key: 'filter_domain_user_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 5,
        data: listDefaultUrgency,
        label: 'Mức độ ưu tiên',
        key: 'filter_domain_urgency_id',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 6,
        data: optionsStatusWork,
        label: 'Trạng thái',
        key: 'filter_domain_status',
        isSearch: false,
        widthElement: 205,
    },
    {
        id: 7,
        data: [],
        label: 'Thời gian',
        isSearch: false,
        key: 'rangeDate',
    },
    {
        id: 8,
        data: optionsNaturWork,
        label: 'Tính chất',
        key: 'filter_domain_request',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 9,
        data: 'department',
        label: 'Bộ phận',
        key: 'filter_domain_department',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 10,
        data: optionsStatus,
        label: 'Tình trạng',
        key: 'filter_status',
        isSearch: false,
        widthElement: 165,
    },
];

export const optionsSelectFieldWorkCompleted = [
    {
        id: 1,
        data: typeWork,
        label: 'Loại công việc',
        key: 'type_menu',
        isSearch: true,
        widthElement: 180,
    },
    {
        id: 2,
        data: listDefaultImpact,
        label: 'Mức độ quan trọng',
        key: 'filter_domain_important_id',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 3,
        data: 'listStaff',
        label: 'Người giao',
        key: 'filter_domain_created_by_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 4,
        data: 'listStaff',
        label: 'Người thực hiện',
        key: 'filter_domain_user_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 5,
        data: listDefaultUrgency,
        label: 'Mức độ ưu tiên',
        key: 'filter_domain_urgency_id',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 6,
        data: optionsStatusWork,
        label: 'Trạng thái',
        key: 'filter_domain_status',
        isSearch: false,
        widthElement: 205,
    },
    {
        id: 7,
        data: [],
        label: 'Ngày tạo',
        isSearch: false,
        key: 'rangeDate',
    },
    {
        id: 8,
        data: optionsNaturWork,
        label: 'Tính chất',
        key: 'filter_domain_request',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 9,
        data: 'department',
        label: 'Bộ phận',
        key: 'filter_domain_department',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 10,
        data: optionsStatus,
        label: 'Tình trạng',
        key: 'filter_status',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 11,
        data: [],
        label: 'Deadline',
        isSearch: false,
        key: 'deadline_date',
    },
];

export const optionsSelectFieldCommon = [
    {
        id: 3,
        data: 'listStaff',
        label: 'Người giao',
        key: 'filter_domain_created_by_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 4,
        data: 'listStaff',
        label: 'Người nhận việc',
        key: 'filter_domain_user_id',
        isSearch: true,
        widthElement: 200,
    },

    {
        id: 6,
        data: optionsStatusWork,
        label: 'Trạng thái',
        key: 'filter_domain_status',
        isSearch: false,
        widthElement: 205,
    },
];

export const optionsSelectFieldWaitingRate = [
    {
        id: 1,
        data: typeWork,
        label: 'Loại công việc',
        key: 'type_menu',
        isSearch: false,
        widthElement: 180,
    },
    {
        id: 2,
        data: listDefaultImpact,
        label: 'Mức độ quan trọng',
        key: 'filter_domain_important_id',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 3,
        data: listDefaultWaitingRate,
        label: 'Trạng thái đánh giá',
        key: 'filter_domain_status_rate',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 4,
        data: 'listStaff',
        label: 'Người thực hiện',
        key: 'filter_domain_user_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 5,
        data: listDefaultUrgency,
        label: 'Mức độ ưu tiên',
        key: 'filter_domain_urgency_id',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 6,
        data: [],
        label: 'Deadline',
        isSearch: false,
        key: 'rangeDate',
    },
];

export const optionsSelectFieldDashboard = [
    {
        id: 1,
        data: typeWork,
        label: 'Loại công việc',
        key: 'type_menu',
        isSearch: false,
        widthElement: 180,
    },
    {
        id: 2,
        data: listDefaultImpact,
        label: 'Mức độ',
        key: 'filter_domain_important_id',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 3,
        data: 'listStaff',
        label: 'Người giao',
        key: 'filter_domain_created_by_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 4,
        data: 'listStaff',
        label: 'Người thực hiện',
        key: 'filter_domain_user_id',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 5,
        data: listDefaultUrgency,
        label: 'Tình trạng',
        key: 'filter_domain_urgency_id',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 6,
        data: optionsStatusWorkDashboard,
        label: 'Trạng thái',
        key: 'filter_domain_status',
        isSearch: false,
        widthElement: 205,
    },
    {
        id: 7,
        data: [],
        label: 'Thời gian',
        isSearch: false,
        key: 'rangeDate',
    },
];

export const optionsSelectFieldReportProfile = [
    {
        id: 1,
        data: [],
        label: 'Ngày tạo',
        key: 'date_created',
        isSearch: false,
        widthElement: 180,
    },
    {
        id: 2,
        data: [],
        label: 'Ngày hoàn thành thực tế',
        key: 'actual_completion_date',
        isSearch: false,
        widthElement: 220,
    },
    {
        id: 3,
        data: optionsStatusWork,
        label: 'Trạng thái',
        key: 'state_ids',
        isSearch: false,
        widthElement: 180,
    },
    {
        id: 4,
        data: 'listDepartment',
        label: 'Phòng ban tạo yêu cầu',
        key: 'author_department_ids',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 5,
        data: 'listStaff',
        label: 'Người tạo yêu cầu',
        key: 'created_by_ids',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 6,
        data: [],
        label: 'Loại hồ sơ',
        key: 'document_type_ids',
        isSearch: true,
        widthElement: 165,
    },
    {
        id: 7,
        data: 'listDepartment',
        label: 'Phòng ban chủ trì',
        key: 'partner_department_ids',
        isSearch: true,
        widthElement: 165,
    },
    {
        id: 8,
        data: 'listStaff',
        label: 'Người chủ trì',
        key: 's_user_ids',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 9,
        data: 'listDepartment',
        label: 'Phòng ban thực hiện',
        key: 'assign_department_ids',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 10,
        data: 'listStaff',
        label: 'Người thực hiện',
        key: 'user_ids',
        isSearch: true,
        widthElement: 165,
    },
    {
        id: 11,
        data: 'listService',
        label: 'Nhóm chức năng',
        key: 'service_ids',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 12,
        data: 'listType',
        label: 'Chức năng nhiệm vụ',
        key: 'type_ids',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 13,
        data: 'listCategory',
        label: 'Loại công việc',
        key: 'category_ids',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 14,
        data: listDefaultUrgency,
        label: 'Mức độ ưu tiên',
        key: 'default_urgency_ids',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 15,
        data: listDefaultImpact,
        label: 'Mức độ ảnh hưởng',
        key: 'default_impact_ids',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 16,
        data: optionRateFilter,
        label: 'Chất lượng công việc',
        key: 'quality_of_work_ids',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 17,
        data: optionRateFilter,
        label: 'Thái độ nhân sự',
        key: 'personal_attitude_ids',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 18,
        data: [],
        label: 'Ngày phê duyệt',
        key: 'approved_date',
        isSearch: false,
        widthElement: 220,
    },
    {
        id: 19,
        data: [],
        label: '',
        key: 'create-workflow',
        isSearch: false,
        widthElement: 220,
    },
    {
        id: 20,
        data: [],
        label: '',
        key: 'new-create-profile',
        isSearch: false,
        widthElement: 220,
    },
];

export const optionSelectFieldScheduleRequest = [
    {
        id: 1,
        data: 'listCategory',
        label: 'Loại công việc',
        key: 'type_menu',
        isSearch: true,
        widthElement: 180,
    },
    {
        id: 2,
        data: listDefaultImpact,
        label: 'Mức độ quan trọng',
        key: 'filter_domain_important_id',
        isSearch: false,
        widthElement: 200,
    },
    {
        id: 3,
        data: listDefaultUrgency,
        label: 'Mức độ ưu tiên',
        key: 'filter_domain_urgency_id',
        isSearch: false,
        widthElement: 165,
    },
    {
        id: 4,
        data: [],
        label: 'Thời gian',
        isSearch: false,
        key: 'rangeDate',
    },
    {
        id: 5,
        data: 'listDepartment',
        label: 'Phòng ban xử lý',
        key: 'filter_processing_department_id',
        isSearch: true,
        widthElement: 180,
    },
];

export const optionsSelectFieldListProject = [
    {
        id: 1,
        data: listLevelProject,
        label: 'Cấp dự án',
        key: 'filter_level_project',
        isSearch: false,
        widthElement: 180,
    },
    {
        id: 2,
        data: 'listProjectDepartment',
        label: 'Phòng ban',
        key: 'filter_department',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 3,
        data: 'listProjectType',
        label: 'Loại dự án',
        key: 'filter_type_project',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 4,
        data: 'listProjectUser',
        label: 'Giám đốc',
        key: 'filter_managing',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 5,
        data: 'listProjectUser',
        label: 'Quản lý',
        key: 'filter_manage',
        isSearch: true,
        widthElement: 200,
    },
    {
        id: 6,
        data: 'listProjectStatus',
        label: 'Trạng thái',
        key: 'filter_status',
        isSearch: true,
        widthElement: 165,
    },
    {
        id: 7,
        data: [],
        label: 'Ngày dự kiến bắt đầu',
        isSearch: false,
        key: 'date_expected_start',
    },
    {
        id: 8,
        data: [],
        label: 'Ngày dự kiến kết thúc',
        isSearch: false,
        key: 'date_expected_end',
    },
    {
        id: 9,
        data: [],
        label: 'Ngày bắt đầu thực tế',
        isSearch: false,
        key: 'date_reality_start',
    },
    {
        id: 10,
        data: [],
        label: 'Ngày kết thúc thực tế',
        isSearch: false,
        key: 'date_reality_end',
    },
    {
        id: 11,
        data: [],
        label: 'Ngày tạo',
        isSearch: false,
        key: 'create_date',
    },
];

export const listCheckPermission = [
    '/dashboard',
    '/business-completed',
    '/list-business-department',
    'create-profile',
    'create-services',
    'create-business',
    'business-await-review',
    'report-profile',
    'report-business',
    'chat-work',
    'detail-business',
    'detail-business-approved',
    'configuration-topic',
    'create-new-topic',
    'mapping',
    'work-flow-declaration',
    '/create-workflow',
    'list-work-assign',
    '/new-create-profile',
    '/list-common-job',
    '/budget-authorized',
    '/budget',
    '/schedule-request',
    '/create-project',
    '/list-project',
    '/project-dashboard',
    '/business-completed-new',
    '/user-contacts',
    '/search-news',
    '/news/block',
    '/news',
];

export const listOptionAction = [
  {
      value: 'day',
      label: 'hang_ngay',
  },
  {
      value: 'week',
      label: 'hang_tuan',
  },
  {
      value: 'month',
      label: 'hang_thang',
  },
];
