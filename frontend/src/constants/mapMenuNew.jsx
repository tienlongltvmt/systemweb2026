import { PATH_ROUTE } from '@constants/pathRoute';
import { icons } from '@assets/index';
import iconMenu from '@assets/iconMenu';
import iconMenuChecked from '@assets/IconMenuChecked';

// export const MAP_MENU_KEY = {
//     CONTACT_LIST : "user-contacts", // Danh bạ
//     REQUEST_DASHBOARD : "dashboard", // Thống ke
//     REQUEST_LOOKUP : "business-completed", //Tra cứu công việc
//     REQUEST : "jobs", //Danh mục công việc
//     REQUEST_LIST : "list-business-department", //Danh mục công việc
//     REQUEST_PUBLIC : "list-common-job", //Công việc chung
//     REQUEST_NEW : "create", //Tạo mới
//     REQUEST_NEW_CMS : "new-create-profile", //Tạo mới hồ sơ
//     REQUEST_NEW_TASK : "create-business", //Tạo mới công việc
//     REQUEST_NEW_SERVICE : "create-services", //Tạo mới dịch vụ nội bộ
//     REQUEST_RECURRENT : "schedule-request", //Công việc định kỳ
//     REQUEST_WAITING_FOR_RATING : "business-await-review", //Công việc chờ đánh giá
//     CHAT : "chat-work", // Nhóm trao đổi
//     CONFIGURATION_REQUEST_TYPE : "configuration-topic", //chức năng nhiệm vụ
//     CONFIGURATION_ASSIGNMENT_RULE : "mapping", //Quy tắc giao việc và SLA
//     CONFIGURATION_WORKFLOW : "work-flow-declaration", //Khai báo workflow
//     CONFIGURATION_ASSIGNMENT_CODE : "list-work-assign", //Mã giao việc
//     BUDGET : "budget", //Phê duyệt ngân sách
//     HELP : "helpOnline",
//     PROJECT : "group_project", //Dự án
//     PROJECT_LIST : "list-project", //Danh mục dự án
//     PROJECT_DASHBOARD : "project-dashboard",  //Dashboard du an
// }

export const MAP_MENU_KEY = {
    CONFIGURATION_BIDDING: 'CONFIGURATION_BIDDING',
    REQUEST_KPI_REPORT: 'REQUEST_KPI_REPORT',
    CONTACT_LIST: 'CONTACT_LIST', // Danh bạ
    REQUEST_DASHBOARD: 'REQUEST_DASHBOARD', // Thống ke
    REQUEST_LOOKUP: 'REQUEST_LOOKUP', //Tra cứu công việc
    REQUEST: 'REQUEST', //Danh mục công việc
    REQUEST_LIST: 'REQUEST_LIST', //Danh mục công việc
    REQUEST_PUBLIC: 'REQUEST_PUBLIC', //Công việc chung
    REQUEST_NEW: 'REQUEST_NEW', //Tạo mới
    REQUEST_NEW_CMS: 'REQUEST_NEW_CMS', //Tạo mới hồ sơ
    REQUEST_NEW_TASK: 'REQUEST_NEW_TASK', //Tạo mới công việc
    REQUEST_NEW_SERVICE: 'REQUEST_NEW_SERVICE', //Tạo mới dịch vụ nội bộ
    REQUEST_RECURRENT: 'REQUEST_RECURRENT', //Công việc định kỳ
    REQUEST_WAITING_FOR_RATING: 'REQUEST_WAITING_FOR_RATING', //Công việc chờ đánh giá
    CHECK_REQUEST_GROUP: 'CHECK_REQUEST_GROUP', //Kiểm tra hồ sơ
    REQUEST_CHECK_CMS: 'REQUEST_CHECK_CMS',
    CHAT: 'CHAT', // Nhóm trao đổi
    CONFIGURATION_REQUEST_TYPE: 'CONFIGURATION_REQUEST_TYPE', //chức năng nhiệm vụ
    CONFIGURATION_ASSIGNMENT_RULE: 'CONFIGURATION_ASSIGNMENT_RULE', //Quy tắc giao việc và SLA
    CONFIGURATION_WORKFLOW: 'CONFIGURATION_WORKFLOW', //Khai báo workflow
    CONFIGURATION_ASSIGNMENT_CODE: 'CONFIGURATION_ASSIGNMENT_CODE', //Mã giao việc
    BUDGET: 'budget', //Phê duyệt ngân sách
    HELP: 'HELP',
    CONFIGURATION_PROJECT: 'CONFIGURATION_PROJECT', //Dự án
    PROJECT_LIST: 'PROJECT_LIST', //Danh mục dự án
    PROJECT_DASHBOARD: 'PROJECT_DASHBOARD', //Dashboard du an
    NEWS: 'NEWS',
    ALBUM: 'ALBUM',
    ALBUM_VERSION2: 'ALBUM_VERSION2',
    MAGAZINE_CULTURAL_THROUGHT: 'MAGAZINE_CULTURAL_THROUGHT',
    NEWS_POST: 'NEWS_POST',
    NEWS_BLOCK: 'NEWS_BLOCK',
    REPORT_RATING: 'REPORT_RATING',
    GENERAL_CORPORATION: 'GENERAL_CORPORATION',
    GENERAL_DEPARTMENT: 'GENERAL_DEPARTMENT',
    SUMMARY_BY_DEPARTMENT: 'SUMMARY_BY_DEPARTMENT',
    DETAIL_BY_DEPARTMENT: 'DETAIL_BY_DEPARTMENT',
    PERSONAL_DETAILS: 'PERSONAL_DETAILS',
    CONFIGURATION_REQUEST_ATTRIBUTE: 'CONFIGURATION_REQUEST_ATTRIBUTE',
    CONFIGURATION_INSPECTOR: 'CONFIGURATION_INSPECTOR',
    CONFIGURATION_REQUEST_GROUP: 'CONFIGURATION_REQUEST_GROUP',
    VOC_PERIOD: 'VOC_PERIOD',
    VOC_SUMMARY_ASSESSMENT: 'VOC_SUMMARY_ASSESSMENT',
    VOC_RANKING_ASSESSMENT: 'VOC_RANKING_ASSESSMENT',
    VOC_VOTER_ASSESSMENT: 'VOC_VOTER_ASSESSMENT',
    VOC_GROUP_ASSESSMENT: 'VOC_GROUP_ASSESSMENT',
    VOC_ASSESSMENT: 'VOC_ASSESSMENT',
    VOC_CATEGORY_ASSESSMENT: 'VOC_CATEGORY_ASSESSMENT',
    MAGAZINE_CONSTRUCT: 'MAGAZINE_CONSTRUCT',
    CONFIGURATION_INVESTOR: 'CONFIGURATION_INVESTOR',
    CONFIGURATION_INVESTOR_BRANCH: 'CONFIGURATION_INVESTOR_BRANCH',
    CONFIGURATION_CHARGE_PERSON: 'CONFIGURATION_CHARGE_PERSON',
    CONFIGURATION_PROFILE_CHECK_CHARGE_PERSON: 'CONFIGURATION_PROFILE_CHECK_CHARGE_PERSON',
    VOC_SUMARY_REPORT_VOC: 'VOC_SUMARY_REPORT_VOC',
    REQUEST_BUSINESS_OWNER: 'REQUEST_BUSINESS_OWNER',
    MAGAZINE_HUB: 'MAGAZINE_HUB',
    HOME_PAGE: 'HOME_PAGE',
    CONFIGURATION_KPI: 'CONFIGURATION_KPI', // danh mục KPI
    CONFIGURATION_CRITERIA_KPI: 'CONFIGURATION_CRITERIA_KPI', // tiêu chí KPI
    CONFIGURATION_EXCOGITATION: 'PLAN', // Kế hoạch
    OBJECTIVE_CONFIG: 'OBJECTIVE_CONFIG', // Mục tiêu
    PLAN_CONFIG: 'PLAN_CONFIG', // Kế hoạch
    ASSIGN_CONFIG: 'ASSIGN_CONFIG',
    REQUEST_ASSIGN_CONFIG: 'REQUEST_ASSIGN_CONFIG',
    ASSIGN_DEPARTMENT_CONFIG: 'ASSIGN_DEPARTMENT_CONFIG',
    ASSIGN_DIVISION_CONFIG: 'ASSIGN_DIVISION_CONFIG',
    EMPLOYEE_ASSIGN_CONFIG: 'EMPLOYEE_ASSIGN_CONFIG', // Bảng phân bổ chỉ tiêu cá nhân
    KPI_REQUESTS: 'KPI_REQUESTS', // Duyệt
    REQUEST_MASTER_DATA: 'REQUEST_MASTER_DATA', // Master data
    REQUEST_TRANSACTION_DATA: 'REQUEST_TRANSACTION_DATA', // Dữ liệu giao dịch
    PERSONNEL_PROFILE: 'PERSONNEL_PROFILE', // Hồ sơ nhân sự
    WORK_REPORT_LIST: 'WORK_REPORT_LIST', // Báo cáo công việc
    REQUEST_KPI_ASSESSMENT: 'REQUEST_KPI_ASSESSMENT',
};

export const MAP_MENU_OBJECT = {
    [MAP_MENU_KEY.REQUEST_TRANSACTION_DATA]: {
        pathRoute: '#',
        label: 'Kế hoạch',
        iconLight: iconMenuChecked.ICON_CHECKED_DLGD,
        iconDark: iconMenu.ICON_DARK_DLGD,
        key: MAP_MENU_KEY.REQUEST_TRANSACTION_DATA,
    },
    [MAP_MENU_KEY.PERSONNEL_PROFILE]: {
        pathRoute: '#',
        label: 'Kế hoạch',
        iconLight: iconMenuChecked.ICON_CHECKED_USER,
        iconDark: iconMenu.ICON_DARK_USER,
        key: MAP_MENU_KEY.PERSONNEL_PROFILE,
    },
    [MAP_MENU_KEY.REQUEST_MASTER_DATA]: {
        pathRoute: '#',
        label: 'Kế hoạch',
        iconLight: iconMenuChecked.ICON_CHECKED_DATABASE,
        iconDark: iconMenu.ICON_DARK_DATABASE,
        key: MAP_MENU_KEY.REQUEST_MASTER_DATA,
    },
    [MAP_MENU_KEY.CONFIGURATION_BIDDING]: {
        pathRoute: PATH_ROUTE.biddingValuation,
        label: 'Hồ sơ thầu',
        iconLight: iconMenuChecked.ICON_BIDDING,
        iconDark: iconMenu.ICON_BIDDING,
        key: MAP_MENU_KEY.CONFIGURATION_BIDDING,
    },
    [MAP_MENU_KEY.CONTACT_LIST]: {
        pathRoute: PATH_ROUTE.userContacts,
        label: 'Danh bạ',
        iconLight: iconMenuChecked.ICON_CHECKED_DANHBA,
        iconDark: iconMenu.ICON_DARK_DANHBA,
        key: MAP_MENU_KEY.CONTACT_LIST,
    },
    [MAP_MENU_KEY.REQUEST_DASHBOARD]: {
        pathRoute: PATH_ROUTE.dashboard,
        label: 'Thống kê chung',
        iconLight: iconMenuChecked.ICON_CHECKED_DB,
        iconDark: iconMenu.ICON_DARK_DB,
        key: MAP_MENU_KEY.REQUEST_DASHBOARD,
    },
    [MAP_MENU_KEY.REQUEST_LOOKUP]: {
        pathRoute: PATH_ROUTE.businessCompleted,
        label: 'Tra cứu công việc',
        iconLight: iconMenuChecked.ICON_TRA_CUU_CV_ACTIVE,
        iconDark: iconMenu.ICON_TRA_CUU_CV,
        key: MAP_MENU_KEY.REQUEST_LOOKUP,
    },
    [MAP_MENU_KEY.REQUEST]: {
        pathRoute: '#',
        label: 'Danh mục công việc',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
        key: MAP_MENU_KEY.REQUEST,
    },
    [MAP_MENU_KEY.REQUEST_LIST]: {
        pathRoute: PATH_ROUTE.listWorkViewCEO,
        label: 'Danh mục công việc',
        iconLight: icons.WorkLight,
        iconDark: icons.WorkDark,
        key: MAP_MENU_KEY.REQUEST_LIST,
    },
    [MAP_MENU_KEY.REQUEST_PUBLIC]: {
        pathRoute: PATH_ROUTE.commonJobs,
        label: 'Công việc chung',
        iconLight: iconMenuChecked.ICON_JOB_COMMON,
        iconDark: iconMenu.ICON_JOB_COMMON,
        key: MAP_MENU_KEY.REQUEST_PUBLIC,
    },
    [MAP_MENU_KEY.REQUEST_NEW]: {
        pathRoute: '#',
        label: 'Tạo mới',
        iconLight: iconMenuChecked.ICON_CHECKED_CORKS,
        iconDark: iconMenu.ICON_DARK_CORKS,
        key: MAP_MENU_KEY.REQUEST_NEW,
    },
    [MAP_MENU_KEY.REQUEST_NEW_CMS]: {
        pathRoute: PATH_ROUTE.newCreateProfile,
        label: 'Tạo mới hồ sơ',
        key: MAP_MENU_KEY.REQUEST_NEW_CMS,
    },
    [MAP_MENU_KEY.REQUEST_NEW_TASK]: {
        pathRoute: PATH_ROUTE.createBusiness,
        label: 'Tạo mới công việc',
        key: MAP_MENU_KEY.REQUEST_NEW_TASK,
    },
    [MAP_MENU_KEY.REQUEST_NEW_SERVICE]: {
        pathRoute: PATH_ROUTE.createServices,
        label: 'Tạo mới dịch vụ nội bộ',
        key: MAP_MENU_KEY.REQUEST_NEW_SERVICE,
    },
    [MAP_MENU_KEY.CHECK_REQUEST_GROUP]: {
        pathRoute: PATH_ROUTE.listCheckProfile,
        label: 'Kiểm tra hồ sơ',
        iconLight: iconMenuChecked.ICON_JOB_FEQUENCY,
        iconDark: iconMenu.ICON_JOB_FEQUENCY,
        key: MAP_MENU_KEY.CHECK_REQUEST_GROUP,
    },
    [MAP_MENU_KEY.REQUEST_RECURRENT]: {
        pathRoute: PATH_ROUTE.listScheduleRequest,
        label: 'Công việc định kỳ',
        iconLight: iconMenuChecked.ICON_JOB_FEQUENCY,
        iconDark: iconMenu.ICON_JOB_FEQUENCY,
        key: MAP_MENU_KEY.REQUEST_RECURRENT,
    },
    [MAP_MENU_KEY.REQUEST_CHECK_CMS]: {
        pathRoute: PATH_ROUTE.listRequestCheck,
        label: 'Yêu cầu kiểm tra hồ sơ',
        iconLight: iconMenuChecked.ICON_JOB_FEQUENCY,
        iconDark: iconMenu.ICON_JOB_FEQUENCY,
        key: MAP_MENU_KEY.REQUEST_RECURRENT,
    },
    [MAP_MENU_KEY.REQUEST_WAITING_FOR_RATING]: {
        pathRoute: PATH_ROUTE.businessAwaitReview,
        label: 'Công việc chờ đánh giá',
        iconLight: iconMenuChecked.ICON_WAIT_RATING,
        iconDark: iconMenu.ICON_WAIT_RATING,
        key: MAP_MENU_KEY.REQUEST_WAITING_FOR_RATING,
    },
    [MAP_MENU_KEY.CHAT]: {
        pathRoute: PATH_ROUTE.rocketChat,
        label: 'Nhóm trao đổi',
        iconLight: iconMenuChecked.ICON_CHAT,
        iconDark: iconMenu.ICON_CHAT,
        key: MAP_MENU_KEY.CHAT,
    },
    [MAP_MENU_KEY.CONFIGRATION]: {
        pathRoute: '#',
        label: 'Cấu hình',
        iconLight: iconMenuChecked.ICON_CONFIG_TOPIC,
        iconDark: iconMenu.ICON_CONFIG_TOPIC,
        key: MAP_MENU_KEY.CONFIGRATION,
    },
    [MAP_MENU_KEY.CONFIGURATION_REQUEST_TYPE]: {
        pathRoute: PATH_ROUTE.configurationTopic,
        label: 'Chức năng nhiệm vụ',
        key: MAP_MENU_KEY.CONFIGURATION_REQUEST_TYPE,
        iconLight: iconMenuChecked.ICON_CONFIG_TOPIC,
        iconDark: iconMenu.ICON_CONFIG_TOPIC,
    },
    [MAP_MENU_KEY.CONFIGURATION_KPI]: {
        pathRoute: PATH_ROUTE.configurationKPI,
        label: 'Danh mục KPI',
        key: MAP_MENU_KEY.CONFIGURATION_KPI,
    },
    [MAP_MENU_KEY.CONFIGURATION_CRITERIA_KPI]: {
        pathRoute: PATH_ROUTE.configCriteriaKPI,
        label: 'Tiêu chí KPI',
        key: MAP_MENU_KEY.CONFIGURATION_CRITERIA_KPI,
    },
    [MAP_MENU_KEY.CONFIGURATION_ASSIGNMENT_RULE]: {
        pathRoute: PATH_ROUTE.mapping,
        label: 'Quy tắc giao việc và SLA',
        key: MAP_MENU_KEY.CONFIGURATION_ASSIGNMENT_RULE,
        iconLight: iconMenuChecked.ICON_WORK_SLA,
        iconDark: iconMenu.ICON_WORK_SLA,
    },
    [MAP_MENU_KEY.CONFIGURATION_WORKFLOW]: {
        pathRoute: PATH_ROUTE.workFlowDeclaration,
        label: 'Khai báo Luồng quy trình',
        key: MAP_MENU_KEY.CONFIGURATION_WORKFLOW,
        iconLight: iconMenuChecked.ICON_WORKFLOW,
        iconDark: iconMenu.ICON_WORKFLOW,
    },
    [MAP_MENU_KEY.CONFIGURATION_ASSIGNMENT_CODE]: {
        pathRoute: PATH_ROUTE.listWorkAssignCode,
        label: 'Mã giao việc',
        key: MAP_MENU_KEY.CONFIGURATION_ASSIGNMENT_CODE,
        iconLight: iconMenuChecked.ICON_ASSIGN_CODE,
        iconDark: iconMenu.ICON_ASSIGN_CODE,
    },
    [MAP_MENU_KEY.CONFIGURATION_REQUEST_GROUP]: {
        pathRoute: PATH_ROUTE.listProfileType,
        label: 'Loại hồ sơ',
        key: MAP_MENU_KEY.CONFIGURATION_REQUEST_GROUP,
        iconLight: iconMenuChecked.ICON_ASSIGN_CODE,
        iconDark: iconMenu.ICON_ASSIGN_CODE,
    },
    [MAP_MENU_KEY.CONFIGURATION_PROFILE_CHECK_CHARGE_PERSON]: {
        pathRoute: PATH_ROUTE.profileCheckChargePerson,
        label: 'Người phụ trách',
        key: MAP_MENU_KEY.CONFIGURATION_PROFILE_CHECK_CHARGE_PERSON,
    },
    [MAP_MENU_KEY.CONFIGURATION_INSPECTOR]: {
        pathRoute: PATH_ROUTE.listInspector,
        label: 'Người thanh, kiểm tra',
        key: MAP_MENU_KEY.CONFIGURATION_INSPECTOR,
        iconLight: iconMenuChecked.ICON_CONTACT,
        iconDark: iconMenu.ICON_CONTACT,
    },
    [MAP_MENU_KEY.CONFIGURATION_REQUEST_ATTRIBUTE]: {
        pathRoute: PATH_ROUTE.configurationAttribute,
        label: 'Thuộc tính',
        key: MAP_MENU_KEY.CONFIGURATION_REQUEST_ATTRIBUTE,
        iconLight: iconMenuChecked.ICON_ASSIGN_CODE,
        iconDark: iconMenu.ICON_ASSIGN_CODE,
    },
    [MAP_MENU_KEY.CONFIGURATION_INVESTOR]: {
        pathRoute: PATH_ROUTE.investorMasterData,
        label: 'Chủ đầu tư',
        iconLight: iconMenuChecked.ICON_GROUP_PERIOD_VOC,
        iconDark: iconMenu.ICON_GROUP_PERIOD_VOC,
        key: MAP_MENU_KEY.CONFIGURATION_INVESTOR,
    },
    [MAP_MENU_KEY.CONFIGURATION_INVESTOR_BRANCH]: {
        pathRoute: PATH_ROUTE.investorBranchMasterData,
        label: 'Chi nhánh chủ đầu tư',
        iconLight: iconMenuChecked.ICON_NEWS,
        iconDark: iconMenu.ICON_NEWS,
        key: MAP_MENU_KEY.CONFIGURATION_INVESTOR_BRANCH,
    },
    [MAP_MENU_KEY.CONFIGURATION_CHARGE_PERSON]: {
        pathRoute: PATH_ROUTE.chargePersonMasterData,
        label: 'Người phụ trách',
        iconLight: iconMenuChecked.ICON_CONTACT,
        iconDark: iconMenu.ICON_CONTACT,
        key: MAP_MENU_KEY.CONFIGURATION_CHARGE_PERSON,
    },
    [MAP_MENU_KEY.BUDGET]: {
        pathRoute: PATH_ROUTE.budget,
        label: 'Phê duyệt ngân sách',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
        key: MAP_MENU_KEY.BUDGET,
    },
    [MAP_MENU_KEY.HELP]: {
        pathRoute: PATH_ROUTE.helpOnline,
        label: 'Hướng dẫn sử dụng',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
        key: MAP_MENU_KEY.HELP,
    },
    [MAP_MENU_KEY.CONFIGURATION_PROJECT]: {
        pathRoute: PATH_ROUTE.listProject,
        label: 'Dự án',
        iconLight: iconMenuChecked.ICON_ASSIGN_CODE,
        iconDark: iconMenu.ICON_ASSIGN_CODE,
        key: MAP_MENU_KEY.CONFIGURATION_PROJECT,
    },
    [MAP_MENU_KEY.PROJECT_LIST]: {
        pathRoute: PATH_ROUTE.listProject,
        label: 'Danh mục dự án',
        key: MAP_MENU_KEY.PROJECT_LIST,
    },
    [MAP_MENU_KEY.PROJECT_DASHBOARD]: {
        pathRoute: PATH_ROUTE.projectDashboard,
        label: 'Dashboard',
        key: MAP_MENU_KEY.PROJECT_DASHBOARD,
    },
    [MAP_MENU_KEY.NEWS]: {
        pathRoute: PATH_ROUTE.news,
        label: 'Danh bạ',
        iconLight: iconMenuChecked.ICON_CHECKED_NEW,
        iconDark: iconMenu.ICON_DARK_NEW,
        key: MAP_MENU_KEY.NEWS,
    },
    [MAP_MENU_KEY.HOME_PAGE]: {
        pathRoute: PATH_ROUTE.homePage,
        label: 'Trang chủ',
        iconLight: iconMenuChecked.ICON_HOME_PAGE,
        iconDark: iconMenu.ICON_HOME_PAGE,
        key: MAP_MENU_KEY.HOME_PAGE,
    },
    [MAP_MENU_KEY.NEWS_POST]: {
        pathRoute: PATH_ROUTE.newsPost,
        label: 'Danh sách bài đăng',
        iconLight: iconMenuChecked.ICON_LIST_NEWS,
        iconDark: iconMenu.ICON_LIST_NEWS,
        key: MAP_MENU_KEY.NEWS_POST,
    },
    [MAP_MENU_KEY.NEWS_BLOCK]: {
        pathRoute: `${PATH_ROUTE.listWorkAssignCode}/:id`,
        label: 'Mã giao việc',
        key: MAP_MENU_KEY.NEWS_BLOCK,
    },
    [MAP_MENU_KEY.REPORT_RATING]: {
        pathRoute: '#',
        label: 'Báo cáo đánh giá',
        iconLight: iconMenuChecked.ICON_CHECKED_REPORT,
        iconDark: iconMenu.ICON_DARK_REPORT,
        key: MAP_MENU_KEY.REPORT_RATING,
    },
    [MAP_MENU_KEY.GENERAL_CORPORATION]: {
        pathRoute: PATH_ROUTE.reportCorporation,
        label: 'Tổng hợp toàn tập đoàn',
        key: MAP_MENU_KEY.GENERAL_CORPORATION,
    },
    [MAP_MENU_KEY.GENERAL_DEPARTMENT]: {
        pathRoute: PATH_ROUTE.reportDepartment,
        label: 'Tổng hợp Ban',
        key: MAP_MENU_KEY.GENERAL_DEPARTMENT,
    },
    [MAP_MENU_KEY.SUMMARY_BY_DEPARTMENT]: {
        pathRoute: PATH_ROUTE.reportSumaryDepartment,
        label: 'Tổng hợp theo đơn vị',
        key: MAP_MENU_KEY.SUMMARY_BY_DEPARTMENT,
    },
    [MAP_MENU_KEY.DETAIL_BY_DEPARTMENT]: {
        pathRoute: PATH_ROUTE.reportDetailDepartment,
        label: 'Chi tiết theo đơn vị',
        key: MAP_MENU_KEY.DETAIL_BY_DEPARTMENT,
    },
    [MAP_MENU_KEY.PERSONAL_DETAILS]: {
        pathRoute: PATH_ROUTE.reportPersonalDetail,
        label: 'Chi tiết theo cá nhân',
        key: MAP_MENU_KEY.PERSONAL_DETAILS,
    },
    [MAP_MENU_KEY.VOC_PERIOD]: {
        pathRoute: PATH_ROUTE.periodVocRating,
        label: 'kỳ đánh giá',
        iconLight: iconMenuChecked.ICON_GROUP_PERIOD_VOC,
        iconDark: iconMenu.ICON_GROUP_PERIOD_VOC,
        key: MAP_MENU_KEY.VOC_PERIOD,
    },
    [MAP_MENU_KEY.VOC_SUMARY_REPORT_VOC]: {
        pathRoute: PATH_ROUTE.reportInternal,
        label: 'Tổng hợp báo cáo đánh giá',
        iconLight: iconMenuChecked.ICON_GROUP_PERIOD_VOC,
        iconDark: iconMenu.ICON_GROUP_PERIOD_VOC,
        key: MAP_MENU_KEY.VOC_SUMARY_REPORT_VOC,
    },
    [MAP_MENU_KEY.VOC_GROUP_ASSESSMENT]: {
        pathRoute: PATH_ROUTE.groupVocRating,
        label: 'Nhóm đánh giá',
        iconLight: iconMenuChecked.ICON_GROUP_PERIOD_VOC,
        iconDark: iconMenu.ICON_GROUP_PERIOD_VOC,
        key: MAP_MENU_KEY.VOC_GROUP_ASSESSMENT,
    },
    [MAP_MENU_KEY.VOC_SUMMARY_ASSESSMENT]: {
        pathRoute: PATH_ROUTE.summaryVOCRatingDepartment,
        label: 'Tổng hợp kết quả đánh giá',
        iconLight: iconMenuChecked.ICON_SUMMARY_VOC,
        iconDark: iconMenu.ICON_SUMMARY_VOC,
        key: MAP_MENU_KEY.VOC_SUMMARY_ASSESSMENT,
    },
    [MAP_MENU_KEY.VOC_RANKING_ASSESSMENT]: {
        pathRoute: PATH_ROUTE.groupRankingVoc,
        label: 'Bảng xếp hạng',
        iconLight: iconMenuChecked.ICON_RANKING_VOC,
        iconDark: iconMenu.ICON_RANKING_VOC,
        key: MAP_MENU_KEY.VOC_RANKING_ASSESSMENT,
    },
    [MAP_MENU_KEY.VOC_VOTER_ASSESSMENT]: {
        pathRoute: PATH_ROUTE.voterVoc,
        label: 'Đại biểu',
        iconLight: iconMenuChecked.ICON_VOTER_VOC,
        iconDark: iconMenu.ICON_VOTER_VOC,
        key: MAP_MENU_KEY.VOC_VOTER_ASSESSMENT,
    },
    [MAP_MENU_KEY.VOC_ASSESSMENT]: {
        pathRoute: PATH_ROUTE.listVocRating,
        label: 'Phiếu đánh giá',
        iconLight: iconMenuChecked.ICON_VOC_RATING,
        iconDark: iconMenu.ICON_VOC_RATING,
        key: MAP_MENU_KEY.VOC_ASSESSMENT,
    },
    [MAP_MENU_KEY.VOC_CATEGORY_ASSESSMENT]: {
        pathRoute: PATH_ROUTE.listCategoryAssement,
        label: 'Phiếu đánh giá',
        iconLight: iconMenuChecked.ICON_CATEGORY_ASSESSMENT,
        iconDark: iconMenu.ICON_CATEGORY_ASSESSMENT,
        key: MAP_MENU_KEY.VOC_CATEGORY_ASSESSMENT,
    },
    [MAP_MENU_KEY.MAGAZINE_CONSTRUCT]: {
        pathRoute: PATH_ROUTE.magazineContruct,
        label: 'Ky yếu giai đoạn 2',
        iconLight: iconMenuChecked.ICON_CONFIG_TOPIC,
        iconDark: iconMenu.ICON_CONFIG_TOPIC,
        key: MAP_MENU_KEY.MAGAZINE_CONSTRUCT,
    },
    [MAP_MENU_KEY.REQUEST_BUSINESS_OWNER]: {
        pathRoute: PATH_ROUTE.listBo,
        label: 'Danh sách hệ thống CNTT',
        iconLight: iconMenuChecked.ICON_JOB_LOOKUP,
        iconDark: iconMenu.ICON_JOB_LOOKUP,
        key: MAP_MENU_KEY.REQUEST_BUSINESS_OWNER,
    },
    //
    [MAP_MENU_KEY.CONFIGURATION_EXCOGITATION]: {
        pathRoute: '#',
        label: 'Kế hoạch',
        iconLight: iconMenuChecked.ICON_PLAYLIST_MINI_ACTIVE,
        iconDark: iconMenu.ICON_PLAYLIST_MINI_DF,
        key: MAP_MENU_KEY.CONFIGURATION_EXCOGITATION,
    },
    [MAP_MENU_KEY.OBJECTIVE_CONFIG]: {
        pathRoute: PATH_ROUTE.targetList,
        label: 'Mục tiêu công việc',
        key: MAP_MENU_KEY.OBJECTIVE_CONFIG,
    },
    [MAP_MENU_KEY.PLAN_CONFIG]: {
        pathRoute: PATH_ROUTE.planConfig,
        label: 'Kế hoạch công việc',
        key: MAP_MENU_KEY.PLAN_CONFIG,
    },
    [MAP_MENU_KEY.ASSIGN_CONFIG]: {
        pathRoute: PATH_ROUTE.kpiBoardManagement,
        label: 'Bảng giao chỉ tiêu (KPI)',
        key: MAP_MENU_KEY.ASSIGN_CONFIG,
    },
    [MAP_MENU_KEY.REQUEST_ASSIGN_CONFIG]: {
        pathRoute: PATH_ROUTE.requestAssignConfig,
        label: 'Bảng giao việc chi tiết',
        key: MAP_MENU_KEY.REQUEST_ASSIGN_CONFIG,
    },
    [MAP_MENU_KEY.ASSIGN_DEPARTMENT_CONFIG]: {
        pathRoute: PATH_ROUTE.kpiBoardTeamLead,
        label: 'Bảng giao KPI Team Lead',
        key: MAP_MENU_KEY.ASSIGN_DEPARTMENT_CONFIG,
    },
    [MAP_MENU_KEY.ASSIGN_DIVISION_CONFIG]: {
        pathRoute: PATH_ROUTE.kpiBoardDepartmentHead,
        label: 'Bảng giao KPI Khối',
        key: MAP_MENU_KEY.ASSIGN_DIVISION_CONFIG,
    },
    [MAP_MENU_KEY.EMPLOYEE_ASSIGN_CONFIG]: {
        pathRoute: PATH_ROUTE.employeeAssignConfig,
        label: 'Bảng phân bổ chỉ tiêu cá nhân',
        key: MAP_MENU_KEY.EMPLOYEE_ASSIGN_CONFIG,
    },
    [MAP_MENU_KEY.KPI_REQUESTS]: {
        pathRoute: PATH_ROUTE.kpiRequests,
        label: 'Duyệt',
        key: MAP_MENU_KEY.KPI_REQUESTS,
    },
    [MAP_MENU_KEY.REQUEST_KPI_REPORT]: {
        pathRoute: PATH_ROUTE.workReportList,
        label: 'Báo cáo công việc',
        iconLight: iconMenuChecked.ICON_CHECKED_REPORT,
        iconDark: iconMenu.ICON_DARK_REPORT,
        key: MAP_MENU_KEY.REQUEST_KPI_REPORT,
    },
    [MAP_MENU_KEY.REQUEST_KPI_ASSESSMENT]: {
        pathRoute: PATH_ROUTE.performanceList,
        label: 'Đánh giá chỉ tiêu',
        iconLight: iconMenuChecked.ICON_CHECKED_REPORT,
        iconDark: iconMenu.ICON_DARK_REPORT,
        key: MAP_MENU_KEY.REQUEST_KPI_ASSESSMENT,
    },
};
