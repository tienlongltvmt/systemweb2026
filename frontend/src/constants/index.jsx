import { PATH_ROUTE } from '@constants/pathRoute';
import DashBoard from '@containers/Admin/DashBoard';
import LoginContainer from '@containers/Default/Login';
import SelectPosition from '@components/Default/SelectPosition';
import SearchNewsComponent from '@components/News/SearchNewsComponent';
import NewsBlockComponent from '@components/News/NewsBlockComponent';
import ResetPasswordContainer from '@containers/Default/ResetPassword';
import ListBusiness from '@containers/Admin/ListBusiness';
import BusinessAwaitReview from '@containers/Admin/WorkWaitingRateContainer';
import WorkCompletedContainer from '@containers/Admin/WorkCompletedContainer';
import WorkCompletedContainerNew from '@containers/Admin/WorkCompletedContainerNew';
import JoinProject from '@containers/Admin/JoinProject';
import ReportProfile from '@containers/Admin/ReportProfile';
import ReportService from '@containers/Admin/ReportService';
import ReportBusiness from '@containers/Admin/ReportBusiness';
import CreateBusiness from '@containers/Admin/CreateBusiness';
import CreateProfile from '@containers/Admin/CreateProfile';
import CreateService from '@containers/Admin/CreateService';
import Forgot from '@containers/Default/Forgot';
import DetailBusiness from '@containers/Admin/DetailBusiness';
import ChangePassword from '@containers/Default/ChangePassword';
import ProfileComponent from '@components/Admin/Profile';
import DetailProcess from '@containers/Admin/DetailProcess';
import ListProjectTask from '@containers/Admin/ListProjectTask';
import DetailBusinessApproved from '@containers/Admin/DetailBusinessApproved';
import ListWorkViewCEONew from '@containers/Admin/ListWorkViewCEONew';
import CreateSubRequest from '@containers/Admin/CreateSubRequest';
import RocketChat from '@containers/Admin/RocketChatScreen';
import AssignmentCodeComponent from '@components/MasterData/AssignmentCodeComponent';
import ListChannelChatComponent from '@components/Admin/ListChannelChat';
import ListWorkFlow from '@components/MasterData/WorkFlow';
import WorkFlowContainer from '@containers/Admin/CreateWorkFlow';
import ConfigurationTopicContainer from '@containers/Admin/ConfigurationTopicContainer';
import CreateNewTopicContainer from '@containers/Admin/CreateNewTopic';
import MappingContainer from '@containers/Admin/MappingContainer';
// import ListWorkAssignCodeContainer from '@containers/Admin/ListWorkAssignCode';
import EditMappingContainer from '@containers/Admin/EditMappingContainer.jsx';
import CommonJobsNew from '@containers/Admin/CommonJobsNew';
import EditTopic from '@containers/Admin/EditTopic';
import EditAssginCodeContainer from '@containers/Admin/EditAssginCodeContainer';
import NewCreateProFileContainer from '@containers/Admin/NewCreateProFile';
import BudgetContainer from '@containers/Admin/BudgetContainer';
import DetailBusinessValidationContainer from '@containers/Admin/DetailBusinessValidationContainer';
import ScheduleRequestContainer from '@containers/Admin/ScheduleRequestContainer';
import DetailFrequencyWork from '@containers/Admin/DetailScheduleWork';
import HelpOnlineContainer from '@containers/Admin/HelpOnlineContainer';
import EditSchedulePage from '@containers/Admin/EditSchedule';
import NewCreateProjectContainer from '@containers/Admin/NewCreateProjectContainer';
import ListProjectContainer from '@containers/Admin/ListProjectContainer';
import ProjectDashboardContainer from '@containers/Admin/ProjectDashboard';
import NewCreateProFileContainerNew from '@components/Admin/NewCreateProFileComponentNew/Container';
import UserContacts from '@components/Admin/UserContacts';
import DetailUserContact from '@components/Admin/DetailUserContact';
import ConfigurationTopic from '@components/MasterData/ConfigurationTopic';
import MappingComponent from '@components/MasterData/MappingComponent';
// import MappingComponent from '@components/MasterData/MappingComponent/ConfigAssignmentRule';
import CreateConfigAssignmentRule from '@components/MasterData/MappingComponent/CreateConfigAssignmentRule';
import NewsPageComponent from '@components/News/NewsPageComponent';
import ListNewsComponent from '@components/News/ListNewsComponent';
import NewsDetailComponent from '@components/News/NewsDetailComponent';
import CreateNewsComponent from '@components/News/CreateNews';
import ReviewNewsComponet from '@components/Admin/PreviewNews';
import PageProgessComponent from '@commons/PageProgessComponent';
import JobLookup from '@components/Jobs/JobLookup';
import JobCommon from '@components/Jobs/JobCommon';
import JobRecurrent from '@components/Jobs/JobRecurrent';
import JobWaitingForRate from '@components/Jobs/JobWaitingForRate';
import Detail from '@components/Jobs/Detail';
import Summary from '@components/Jobs/Summary';
import BiddingValuation from '@components/MasterData/BiddingValuation';
import GeneralDepartment from '@components/ReportRating/GeneralDepartment';
import GeneralCopration from '@components/ReportRating/GeneralCopration';
import SumaryByDepartment from '@components/ReportRating/SumaryByDepartment';
import DetailByDepartment from '@components/ReportRating/DetailByDepartment';
import DetailByPersonal from '@components/ReportRating/DetailByPersonal';
import ConfigAttribute from '@components/MasterData/ConfigAttribute';
import CreateConfigAttribute from '@components/MasterData/CreateConfigAttribute';
import VocRatingList from '@components/VOC/Rating/List';
import EditVocRating from '@components/VOC/Rating/Detail';
import GroupAssessmentList from '@components/VOC/GroupAssessment/List';
import ListVocPeriods from '@components/VOC/PeriodAssessment/List';
import DetailPeriod from '@components/VOC/PeriodAssessment/Detail';
import CreateGroupAssessment from '@components/VOC/GroupAssessment/CreateGroupAssessment';
import ListCategoryAssement from '@components/VOC/CategoryAssement/List';
import SetUpNotification from '@components/SetUpNotification/SetUpNotification';
import DetailCategoryAssessment from '@components/VOC/CategoryAssement/DetailCategoryAssessment';
import SummaryRatingAssessment from '@components/VOC/SummaryRatingAssessment/ListSummary';
import GroupRankingAssessment from '@components/VOC/GroupRankingAssement/ListGroupRanking';
import DetailRatingAssessment from '@components/VOC/SummaryRatingAssessment/DetailSummary';
import ListVoter from '@components/VOC/Voter/List';
import PreviewHelperRating from '@components/VOC/PreviewHelperRating';
import InvestorComponent from '@components/MasterData/InvestorComponent';
import ChargePerson from '@components/MasterData/ChargePerson';
import InvestorBranch from '@components/MasterData/InvestorBranch';
import ListProject from '@components/MasterData/ListProject';
import CreateProject from '@components/MasterData/CreateProject';
import NotificationComponent from '@components/Admin/Notification';
import CreateRequestCheck from '@components/Jobs/CreateRequestCheck';
import ListRequestCheck from '@components/Jobs/ListRequestCheck';
import ListCheckProfile from '@components/Jobs/ListCheckProfile';
import ListProfileType from '@components/MasterData/ListProfileType';
import CreateProfileType from '@components/MasterData/CreateProfileType';
import ListChargePerson from '@components/MasterData/ListChargePerson';
import FormLogin from '@components/Default/Login';
import PermissionLogin from '@commons/share/PermissionLogin';
import ReportInternal from '@components/VOC/ReportInternal/ReportInternal';
import ListBo from '@components/Jobs/BusinessOwner';
import ModifyBusinessOwner from '@components/Jobs/BusinessOwner/ModifyBusinessOwner';
import HomePage from '@components/Admin/HomePage';
import VideosList from '@components/News/Videos/VideosList';
import ConfigurationKPI from '@components/MasterData/ConfigurationKPI';
// import SettingGeneral from '@components/MasterData/SettingGeneral';
import TargetList from '@components/GoalManagement/TargetList';
import CreateTarget from '@components/GoalManagement/CreateTarget';
import ObjectiveDetailView from '@components/GoalManagement/views';
import PlanConfig from '@components/PlanManagement/PlanList';
import createPlanConfig from '@components/PlanManagement/DeclarePlan';
import ConfigCriteriaKPI from '@components/MasterData/ConfigCriteriaKPI';
import KpiList from '@components/KPIBoardManagement/KpiList';
import JobEvaluation from '@components/Admin/JobEvaluationManagement/JobEvaluation';
import CreateJobEvaluation from '@components/Admin/JobEvaluationManagement/AddNewReview';
import KPIEvaluation from '@components/Admin/KPIEvaluationManagement/KPIEvaluation';
import CreateKPIEvaluation from '@components/Admin/KPIEvaluationManagement/AddNewReview';
import CreatePersonalKPI from '@components/KPIBoardManagement/CreatePersonalKPI';
import CreateTeamLeadKPI from '@components/KPIBoardManagement/CreateTeamLeadKPI';
import CreateDepHeadKPI from '@components/KPIBoardManagement/CreateDepHeadKPI';
import CreateKPI from '@components/KPIBoardManagement/CreateKPI'
import GanttChart from '@components/PlanManagement/DeclarePlan/GanttTimeline/GanttChart';
import TargetAllocation from '@components/Admin/TargetAllocation'
import DetailReview from '@components/Admin/Review/DetailReview'
import PersonalReport from '@components/Admin/Review/WorkReport/PersonalReport'
import DepartmentReport from '@components/Admin/Review/WorkReport/DepartmentReport'
import PlanReport from '@components/Admin/Review/WorkReport/PlanReport'
import PersonalPerformanceReport from '@components/Admin/Review/WorkReport/PersonalPerformanceReport'
import DepartmentPerformanceReport from '@components/Admin/Review/WorkReport/DepartmentPerformanceReport'
import WorkReportList from '@components/Admin/Review/WorkReport/WorkReportList'
import PersonalReview from '@components/Admin/Review/PerformanceReview/PersonalReview'
import KPIReview from '@components/Admin/Review/PerformanceReview/KPIReview'
import PerformanceList from '@components/Admin/Review/PerformanceReview/PerformanceList'
import EmployeeAssignConfigList from '@components/EmployeeAssignConfig'
import RequestAssignList from '@components/Admin/Review/RequestAssignList';
export const ADMIN_ROUTES = [
    {
        id: 1029,
        pathRoute: PATH_ROUTE.workReportList,
        name: 'Danh sách báo cáo công việc',
        exact: true,
        module: 'admin',
        component: WorkReportList,
    },
    {
        id: 1030,
        pathRoute: PATH_ROUTE.performanceList,
        name: 'Danh sách bảng đánh giá chỉ tiêu',
        exact: true,
        module: 'admin',
        component: PerformanceList,
    },
    {
        id: 1026,
        pathRoute: PATH_ROUTE.employeeAssignConfig,
        name: 'Bảng phân bổ chỉ tiêu cá nhân',
        exact: true,
        module: 'admin',
        component: EmployeeAssignConfigList,
    },
    {
        id: 1027,
        pathRoute: PATH_ROUTE.kpiReview,
        name: 'Đánh giá chỉ tiêu KPI',
        exact: true,
        module: 'admin',
        component: KPIReview,
    },
    {
        id: 1031,
        pathRoute: `${PATH_ROUTE.kpiReview}/:id`,
        name: 'Chi tiết đánh giá chỉ tiêu KPI',
        exact: true,
        module: 'admin',
        component: KPIReview,
    },
    {
        id: 1028,
        pathRoute: PATH_ROUTE.personalReview,
        name: 'Kết quả đánh giá cá nhân',
        exact: true,
        module: 'admin',
        component: PersonalReview,
    },
    {
        id: 1025,
        pathRoute: PATH_ROUTE.departmentPerformanceReport,
        name: 'Báo cáo công việc đơn vị chi tiết',
        exact: true,
        module: 'admin',
        component: DepartmentPerformanceReport,
    },
    {
        id: 1024,
        pathRoute: PATH_ROUTE.personalPerformanceReport,
        name: 'Báo cáo công việc cá nhân chi tiết',
        exact: true,
        module: 'admin',
        component: PersonalPerformanceReport,
    },
    {
        id: 1023,
        pathRoute: PATH_ROUTE.departmentReport,
        name: 'Báo cáo công việc đơn vị',
        exact: true,
        module: 'admin',
        component: DepartmentReport,
    },
    {
        id: 1032,
        pathRoute: PATH_ROUTE.planReport,
        name: 'Xem báo cáo kế hoạch',
        exact: true,
        module: 'admin',
        component: PlanReport,
    },
    {
        id: 1022,
        pathRoute: PATH_ROUTE.personalReport,
        name: 'Báo cáo công việc cá nhân',
        exact: true,
        module: 'admin',
        component: PersonalReport,
    },
    {
        id: 1019,
        pathRoute: `${PATH_ROUTE.createEmployeeAssignConfig}/:id?`,
        name: 'Chi tiết phân bổ chỉ tiêu',
        exact: true,
        module: 'admin',
        component: TargetAllocation,
    },
    {
        id: 1017,
        pathRoute: PATH_ROUTE.gantChart,
        name: 'TestGantChart',
        exact: true,
        module: 'admin',
        component: GanttChart,
    },

    {
        id: 1017,
        pathRoute: `${PATH_ROUTE.createKPI}`,
        name: 'Thêm mới giao chỉ tiêu',
        exact: true,
        module: 'admin',
        component: CreateKPI,
    },

    {
        id: 1018,
        pathRoute: `${PATH_ROUTE.createKPI}/:id`,
        name: 'Chi tiết bảng giao chỉ tiêu',
        exact: true,
        module: 'admin',
        component: CreateKPI,
    },

    {
        id: 1009,
        pathRoute: PATH_ROUTE.kpiBoardTeamLead,
        name: 'Bảng giao KPI Team Lead',
        exact: true,
        module: 'admin',
        component: KpiList,
    },

    {
        id: 1010,
        pathRoute: PATH_ROUTE.kpiBoardDepartmentHead,
        name: 'Bảng giao KPI Trưởng bộ phận',
        exact: true,
        module: 'admin',
        component: KpiList,
    },

    {
        id: 1015,
        pathRoute: PATH_ROUTE.createPersonalKPI,
        name: 'Thêm mới bảng giao KPI cá nhân',
        exact: true,
        module: 'admin',
        component: CreatePersonalKPI,
    },

    {
        id: 1016,
        pathRoute: PATH_ROUTE.createTeamLeadKPI,
        name: 'Thêm mới bảng giao Trưởng bộ phận',
        exact: true,
        module: 'admin',
        component: CreateTeamLeadKPI,
    },
    {
        id: 1015,
        pathRoute: PATH_ROUTE.createDepartmentHeadKPI,
        name: 'Thêm mới bảng giao khối',
        exact: true,
        module: 'admin',
        component: CreateDepHeadKPI,
    },

    {
        id: 1002,
        pathRoute: PATH_ROUTE.planConfig,
        name: 'Kế hoạch công việc',
        exact: true,
        module: 'admin',
        component: PlanConfig,
    },

    {
        id: 1013,
        pathRoute: PATH_ROUTE.kpiEvaluation,
        name: 'Đánh giá KPI CBNC',
        exact: true,
        module: 'admin',
        component: KPIEvaluation,
    },

    {
        id: 1014,
        pathRoute: PATH_ROUTE.createKpiEvaluation,
        name: 'Thêm mới đánh giá',
        exact: true,
        module: 'admin',
        component: CreateKPIEvaluation,
    },


    {
        id: 1011,
        pathRoute: PATH_ROUTE.jobEvaluation,
        name: 'Đánh giá công việc',
        exact: true,
        module: 'admin',
        component: JobEvaluation,
    },

    {
        id: 1012,
        pathRoute: PATH_ROUTE.createJobEvaluation,
        name: 'Tạo mới đánh giá công việc',
        exact: true,
        module: 'admin',
        component: CreateJobEvaluation,
    },

    {
        id: 1009,
        pathRoute: PATH_ROUTE.kpiBoardManagement,
        name: 'Giao chỉ tiêu (KPI)',
        exact: true,
        module: 'admin',
        component: KpiList,
    },

    {
        id: 1003,
        pathRoute: `${PATH_ROUTE.createPlanConfig}/:id?`,
        name: 'Khai báo kế hoạch',
        exact: true,
        module: 'admin',
        component: createPlanConfig,
    },
    {
        id: 1000,
        pathRoute: PATH_ROUTE.targetList,
        name: 'Danh sách mục tiêu',
        exact: true,
        module: 'admin',
        component: TargetList,
    },
    {
        id: 1202,
        pathRoute: `${PATH_ROUTE.previewTarget}/:id?`,
        name: 'Xem chi tiết mục tiêu',
        exact: true,
        module: 'admin',
        component: ObjectiveDetailView,
    },
    {
        id: 1001,
        pathRoute: `${PATH_ROUTE.createTarget}/:id`,
        name: 'Khai báo mục tiêu',
        exact: true,
        module: 'admin',
        component: CreateTarget,
    },
    {
        id: 998,
        pathRoute: `${PATH_ROUTE.newsBlock}/:id`,
        name: 'Trang khối tin',
        exact: true,
        module: 'admin',
        component: NewsBlockComponent,
    },
    {
        id: 999,
        pathRoute: PATH_ROUTE.searchNews,
        name: 'Trang tìm kiếm',
        exact: true,
        module: 'admin',
        component: SearchNewsComponent,
    },
    {
        id: 997,
        pathRoute: PATH_ROUTE.news,
        name: '',
        exact: true,
        module: 'admin',
        component: NewsPageComponent,
    },
    {
        id: 996,
        pathRoute: `${PATH_ROUTE.newsDetail}/:id`,
        name: 'Chi tiết tin tức',
        exact: true,
        module: 'admin',
        component: NewsDetailComponent,
    },
    {
        id: 995,
        pathRoute: PATH_ROUTE.newsPost,
        name: 'Danh sách bài đăng',
        exact: true,
        module: 'admin',
        component: ListNewsComponent,
    },
    {
        id: 994,
        pathRoute: PATH_ROUTE.biddingValuation,
        name: 'Đấu thầu thẩm định',
        exact: true,
        component: BiddingValuation,
        module: 'admin',
    },
    {
        id: 1,
        pathRoute: PATH_ROUTE.dashboard,
        name: 'Thống kê chung',
        exact: true,
        component: Summary,
        module: 'admin',
    },
    {
        id: 2,
        pathRoute: PATH_ROUTE.listBusiness,
        name: 'Thống kê công việc',
        exact: true,
        component: ListBusiness,
        module: 'admin',
    },
    {
        id: 3,
        pathRoute: PATH_ROUTE.businessAwaitReview,
        name: 'Chờ đánh giá',
        exact: true,
        component: JobWaitingForRate,
        module: 'admin',
    },
    {
        id: 4,
        pathRoute: PATH_ROUTE.businessCompleted,
        name: 'Công việc hoàn thành',
        exact: true,
        component: JobLookup,
        module: 'admin',
    },
    {
        id: 5,
        pathRoute: `${PATH_ROUTE.joinProject}/:id`,
        name: 'Dự án tham gia',
        exact: true,
        component: JoinProject,
        module: 'admin',
    },
    {
        id: 6,
        pathRoute: PATH_ROUTE.reportProfile,
        name: 'Báo cáo',
        exact: true,
        component: ReportProfile,
        module: 'admin',
    },
    {
        id: 7,
        pathRoute: PATH_ROUTE.createBusiness,
        name: 'Tạo mới công việc',
        exact: true,
        component: CreateBusiness,
        module: 'admin',
    },
    {
        id: 8,
        pathRoute: PATH_ROUTE.createProfile,
        name: 'Tạo mới hồ sơ',
        exact: true,
        component: CreateProfile,
        module: 'admin',
    },
    {
        id: 9,
        pathRoute: PATH_ROUTE.createServices,
        name: 'Tạo mới dịch vụ nội bộ',
        exact: true,
        component: CreateService,
        module: 'admin',
    },
    //
    {
        id: 10,
        pathRoute: `${PATH_ROUTE.detailBusiness}/:id`,
        name: 'Chi tiết công việc',
        exact: true,
        component: DetailBusiness,
        module: 'admin',
    },
    {
        id: 11,
        pathRoute: PATH_ROUTE.notification,
        name: 'Thông báo',
        exact: true,
        component: NotificationComponent,
        module: 'admin',
    },
    {
        id: 12,
        pathRoute: PATH_ROUTE.changePassword,
        name: 'Đổi mật khẩu',
        exact: true,
        component: ChangePassword,
        module: 'admin',
    },
    {
        id: 13,
        pathRoute: PATH_ROUTE.informationAccount,
        name: 'Thông tin cá nhân',
        exact: true,
        component: ProfileComponent,
        module: 'admin',
    },
    {
        id: 14,
        pathRoute: `${PATH_ROUTE.detailProcess}/:id`,
        name: 'chi tiết dự án',
        exact: true,
        component: DetailProcess,
        module: 'admin',
    },
    {
        id: 15,
        pathRoute: `${PATH_ROUTE.listProjectTask}/:id`,
        name: 'tác vụ dự án',
        exact: true,
        component: ListProjectTask,
        module: 'admin',
    },
    {
        id: 16,
        pathRoute: `${PATH_ROUTE.detailBusinessApproved}/:id`,
        name: 'Chi tiết công việc cần phê duyệt',
        exact: true,
        component: DetailBusinessApproved,
        module: 'admin',
    },
    {
        id: 16,
        pathRoute: PATH_ROUTE.listWorkViewCEO,
        name: 'Danh sách danh mục công việc',
        exact: true,
        component: ListWorkViewCEONew,
        module: 'admin',
    },
    {
        id: 17,
        pathRoute: `${PATH_ROUTE.createSubrequest}/:id`,
        name: 'Tạo mới tác vụ',
        exact: true,
        component: CreateSubRequest,
        module: 'admin',
    },
    {
        id: 18,
        pathRoute: PATH_ROUTE.reportService,
        name: 'Báo cáo',
        exact: true,
        component: ReportService,
        module: 'admin',
    },
    {
        id: 19,
        pathRoute: PATH_ROUTE.reportBusiness,
        name: 'Báo cáo',
        exact: true,
        component: ReportBusiness,
        module: 'admin',
    },
    // {
    //     id: 20,
    //     pathRoute: PATH_ROUTE.rocketChat,
    //     name: 'Danh sách nhóm trao đổi',
    //     exact: true,
    //     component: RocketChat,
    //     module: 'admin',
    // },
    {
        id: 20,
        pathRoute: PATH_ROUTE.rocketChat,
        name: 'Danh sách nhóm trao đổi 2',
        exact: true,
        component: ListChannelChatComponent,
        module: 'admin',
    },
    {
        id: 21,
        pathRoute: PATH_ROUTE.workFlowDeclaration,
        name: 'Khai báo Workflow',
        exact: true,
        component: ListWorkFlow,
        module: 'admin',
    },
    {
        id: 22,
        pathRoute: PATH_ROUTE.createWorkFlow,
        name: 'Tạo Mới Workflow',
        exact: true,
        component: WorkFlowContainer,
        module: 'admin',
    },
    {
        id: 200,
        pathRoute: `${PATH_ROUTE.createWorkFlow}/:id`,
        name: 'Chi tiết Workflow',
        exact: true,
        component: WorkFlowContainer,
        module: 'admin',
    },
    {
        id: 23,
        pathRoute: PATH_ROUTE.configurationTopic,
        name: 'Chức năng nhiệm vụ',
        exact: true,
        component: ConfigurationTopic,
        module: 'admin',
    },
    {
        id: 24,
        pathRoute: PATH_ROUTE.createNewTopic,
        name: 'Tạo mới chức năng nhiệm vụ',
        exact: true,
        component: CreateNewTopicContainer,
        module: 'admin',
    },
    {
        id: 25,
        pathRoute: PATH_ROUTE.mapping,
        name: 'Định mức - Quy tắc giao việc',
        exact: true,
        component: MappingComponent,
        module: 'admin',
    },
    {
        id: 1014,
        pathRoute: `${PATH_ROUTE.createMapping}/:id?`,
        name: 'Khai báo Định mức - Quy tắc giao việc',
        exact: true,
        component: CreateConfigAssignmentRule,
        module: 'admin',
    },
    {
        id: 26,
        pathRoute: PATH_ROUTE.listWorkAssignCode,
        name: 'Danh mục Mã giao việc',
        exact: true,
        component: AssignmentCodeComponent,
        module: 'admin',
    },
    {
        id: 27,
        pathRoute: `${PATH_ROUTE.rocketChat}/:groupName/:video`,
        name: 'Danh sách nhóm trao đổi 2',
        exact: true,
        component: ListChannelChatComponent,
        module: 'admin',
    },
    {
        id: 28,
        pathRoute: `${PATH_ROUTE.rocketChat}/:groupName`,
        name: 'Danh sách nhóm trao đổi 2',
        exact: true,
        component: ListChannelChatComponent,
        module: 'admin',
    },
    {
        id: 29,
        pathRoute: `${PATH_ROUTE.mapping}/:id`,
        name: 'Chi tiết công việc',
        exact: true,
        component: EditMappingContainer,
        module: 'admin',
    },
    {
        id: 30,
        pathRoute: `${PATH_ROUTE.commonJobs}`,
        name: 'Công việc chung',
        exact: true,
        component: JobCommon,
        module: 'admin',
    },
    {
        id: 31,
        pathRoute: `${PATH_ROUTE.configurationTopic}/:id`,
        name: 'Sửa chức năng nhiệm vụ',
        exact: true,
        component: EditTopic,
        module: 'admin',
    },
    {
        id: 32,
        pathRoute: `${PATH_ROUTE.listWorkAssignCode}/:id`,
        name: 'Sửa mã giao việc',
        exact: true,
        component: EditAssginCodeContainer,
        module: 'admin',
    },
    {
        id: 33,
        pathRoute: PATH_ROUTE.newCreateProfile,
        name: 'Danh mục Mã giao việc',
        exact: true,
        component: NewCreateProFileContainer,
    },
    {
        id: 34,
        pathRoute: `${PATH_ROUTE.detailRequest}/:id`,
        name: 'Chỉnh sửa mã giao việc',
        exact: true,
        component: NewCreateProFileContainer,
    },
    {
        id: 35,
        pathRoute: `${PATH_ROUTE.budget}`,
        name: 'Danh sách ngân sách',
        exact: true,
        component: BudgetContainer,
    },
    {
        id: 36,
        pathRoute: `${PATH_ROUTE.budgetAuthorized}/:id`,
        name: 'Đề xuất cơ cấu tổ chức, chức năng nhiệm vụ',
        exact: true,
        component: DetailBusinessValidationContainer,
        module: 'admin',
    },
    {
        id: 37,
        pathRoute: PATH_ROUTE.listScheduleRequest,
        name: 'Công việc định kỳ',
        exact: true,
        component: JobRecurrent,
        module: 'admin',
    },
    {
        id: 38,
        pathRoute: `${PATH_ROUTE.listScheduleRequest}/:id`,
        name: 'Chi tiết công việc định kỳ',
        exact: true,
        component: DetailFrequencyWork,
        module: 'admin',
    },
    {
        id: 39,
        pathRoute: PATH_ROUTE.helpOnline,
        name: 'Help Online',
        exact: true,
        component: HelpOnlineContainer,
    },
    {
        id: 40,
        pathRoute: `${PATH_ROUTE.editSchedule}/:id`,
        name: 'Chỉnh sửa công việc định kỳ',
        exact: true,
        component: EditSchedulePage,
        module: 'admin',
    },
    {
        id: 40,
        pathRoute: `${PATH_ROUTE.newProject}`,
        name: 'Tạo mới dự án',
        exact: true,
        component: CreateProject,
        module: 'admin',
    },
    {
        id: 41,
        pathRoute: `${PATH_ROUTE.listProject}`,
        name: 'danh sách dự án',
        exact: true,
        component: ListProject,
        module: 'admin',
    },
    {
        id: 41,
        pathRoute: `${PATH_ROUTE.viewProject}/:id`,
        name: 'chi tiet du an',
        exact: true,
        component: CreateProject,
        module: 'admin',
    },
    {
        id: 42,
        pathRoute: PATH_ROUTE.projectDashboard,
        name: 'DashBoard',
        exact: true,
        component: ProjectDashboardContainer,
        module: 'admin',
    },
    {
        id: 45,
        pathRoute: `${PATH_ROUTE.detailRequestNew}/:id`,
        name: 'Chỉnh sửa mã giao việc',
        exact: true,
        component: Detail,
        module: 'admin',
    },
    {
        id: 44,
        pathRoute: `${PATH_ROUTE.homePage}`,
        name: 'Trang chủ',
        exact: true,
        component: HomePage,
    },
    {
        id: 42,
        pathRoute: `${PATH_ROUTE.userContacts}`,
        name: 'Danh bạ',
        exact: true,
        component: UserContacts,
    },
    {
        id: 42,
        pathRoute: `${PATH_ROUTE.userContacts}/:id`,
        name: 'Chi tiết danh bạ',
        exact: true,
        component: DetailUserContact,
    },
    {
        id: 46,
        pathRoute: `${PATH_ROUTE.createNews}`,
        name: 'Tạo mới bài đăng',
        exact: true,
        module: 'admin',
        component: CreateNewsComponent,
    },
    {
        id: 47,
        pathRoute: `${PATH_ROUTE.previewNews}`,
        name: 'Xem trước bài đăng',
        exact: true,
        module: 'admin',
        component: ReviewNewsComponet,
    },
    {
        id: 48,
        pathRoute: `${PATH_ROUTE.viewNews}/:id`,
        name: 'Xem chi tiết bài đăng',
        exact: true,
        module: 'admin',
        component: CreateNewsComponent,
    },
    {
        id: 49,
        pathRoute: `${PATH_ROUTE.reportCorporation}`,
        name: 'Tổng hợp toàn Tập đoàn',
        exact: true,
        module: 'admin',
        component: GeneralCopration,
    },
    {
        id: 50,
        pathRoute: `${PATH_ROUTE.reportDepartment}`,
        name: 'Tổng hợp toàn Tập đoàn',
        exact: true,
        module: 'admin',
        component: GeneralDepartment,
    },
    {
        id: 51,
        pathRoute: `${PATH_ROUTE.reportSumaryDepartment}`,
        name: 'Tổng hợp toàn Tập đoàn',
        exact: true,
        module: 'admin',
        component: SumaryByDepartment,
    },
    {
        id: 52,
        pathRoute: `${PATH_ROUTE.reportDetailDepartment}`,
        name: 'Chi tiết theo đơn vị',
        exact: true,
        module: 'admin',
        component: DetailByDepartment,
    },
    {
        id: 53,
        pathRoute: `${PATH_ROUTE.reportPersonalDetail}`,
        name: 'Chi tiết theo cá nhân',
        exact: true,
        module: 'admin',
        component: DetailByPersonal,
    },
    {
        id: 54,
        pathRoute: PATH_ROUTE.configurationKPI,
        name: 'Danh mục KPI',
        exact: true,
        component: ConfigurationKPI,
        module: 'admin',
    },
    {
        id: 56,
        pathRoute: PATH_ROUTE.configCriteriaKPI,
        name: 'Tiêu chí KPI',
        exact: true,
        component: ConfigCriteriaKPI,
        module: 'admin',
    },
    {
        id: 990,
        pathRoute: `${PATH_ROUTE.configurationAttribute}`,
        name: 'Thuộc tính',
        exact: true,
        module: 'admin',
        component: ConfigAttribute,
    },
    {
        id: 989,
        pathRoute: `${PATH_ROUTE.createConfigAttribute}`,
        name: 'Thuộc tính',
        exact: true,
        module: 'admin',
        component: CreateConfigAttribute,
    },
    {
        id: 988,
        pathRoute: `${PATH_ROUTE.updateConfigAttribute}/:id`,
        name: 'Chi tiết thuộc tính',
        exact: true,
        module: 'admin',
        component: CreateConfigAttribute,
    },
    {
        id: 987,
        pathRoute: PATH_ROUTE.listVocRating,
        name: 'Phiếu đánh giá',
        exact: true,
        component: VocRatingList,
        module: 'admin',
    },
    {
        id: 986,
        pathRoute: `${PATH_ROUTE.listVocRating}/:id`,
        name: 'Phiếu đánh giá',
        exact: true,
        component: EditVocRating,
        module: 'admin',
    },
    {
        id: 985,
        pathRoute: PATH_ROUTE.groupVocRating,
        name: 'Nhóm đánh giá',
        exact: true,
        component: GroupAssessmentList,
        module: 'admin',
    },
    {
        id: 983,
        pathRoute: PATH_ROUTE.createGroupVocRating,
        name: 'Tạo mới nhóm đánh giá',
        exact: true,
        component: CreateGroupAssessment,
        module: 'admin',
    },
    {
        id: 982,
        pathRoute: `${PATH_ROUTE.groupVocRating}/:id`,
        name: 'Chi tiết nhóm đánh giá',
        exact: true,
        component: CreateGroupAssessment,
        module: 'admin',
    },
    {
        id: 981,
        pathRoute: `${PATH_ROUTE.summaryVOCRatingDepartment}`,
        name: 'Tổng hợp kết quả đánh giá đơn vị',
        exact: true,
        component: SummaryRatingAssessment,
        module: 'admin',
    },
    {
        id: 980,
        pathRoute: `${PATH_ROUTE.summaryVOCRatingDepartment}/:id`,
        name: 'Chi tiết tổng hợp kết quả đánh giá đơn vị',
        exact: true,
        component: DetailRatingAssessment,
        module: 'admin',
    },
    {
        id: 970,
        pathRoute: PATH_ROUTE.setUpNotification,
        name: 'Cài đặt thông báo',
        exact: true,
        component: SetUpNotification,
        module: 'admin',
    },
    {
        id: 979,
        pathRoute: `${PATH_ROUTE.groupRankingVoc}`,
        name: 'Danh sách xếp hạng',
        exact: true,
        component: GroupRankingAssessment,
        module: 'admin',
    },
    {
        id: 984,
        pathRoute: `${PATH_ROUTE.periodVocRating}/:id`,
        name: 'Chi tiết kỳ đánh giá',
        exact: true,
        component: DetailPeriod,
        module: 'admin',
    },
    {
        id: 984,
        pathRoute: PATH_ROUTE.periodVocRating,
        name: 'Kỳ đánh giá',
        exact: true,
        component: ListVocPeriods,
        module: 'admin',
    },
    {
        id: 1100,
        pathRoute: PATH_ROUTE.voterVoc,
        name: 'Danh sach đại biểu',
        exact: true,
        component: ListVoter,
        module: 'admin',
    },
    {
        id: 985,
        pathRoute: PATH_ROUTE.listCategoryAssement,
        name: 'Lớp đánh giá',
        exact: true,
        component: ListCategoryAssement,
        module: 'admin',
    },
    {
        id: 986,
        pathRoute: `${PATH_ROUTE.detailCategoryAssement}/:id`,
        name: 'Chi tiết lớp đánh giá',
        exact: true,
        component: DetailCategoryAssessment,
        module: 'admin',
    },
    {
        id: 987,
        pathRoute: PATH_ROUTE.helperRating,
        name: 'Hướng dẫn đánh giá',
        exact: true,
        component: PreviewHelperRating,
        module: 'admin',
    },
    {
        id: 900,
        pathRoute: PATH_ROUTE.createRequestCheck,
        name: 'Tạo mới người thanh,kiểm tra',
        exact: true,
        component: CreateRequestCheck,
        module: 'admin',
    },
    {
        id: 901,
        pathRoute: `${PATH_ROUTE.viewRequestCheck}/:id`,
        name: 'chi tiết người thanh,kiểm tra',
        exact: true,
        component: CreateRequestCheck,
        module: 'admin',
    },
    {
        id: 902,
        pathRoute: PATH_ROUTE.listRequestCheck,
        name: 'Danh sách Yêu cầu kiểm tra hồ sơ',
        exact: true,
        component: ListRequestCheck,
        module: 'admin',
    },
    {
        id: 903,
        pathRoute: PATH_ROUTE.listCheckProfile,
        name: 'Danh sách kiểm tra hồ sơ',
        exact: true,
        component: ListCheckProfile,
        module: 'admin',
    },
    {
        id: 800,
        pathRoute: `${PATH_ROUTE.viewCheckProfile}/:id`,
        name: 'Chi tiết kiểm tra hồ sơ',
        exact: true,
        component: Detail,
        module: 'admin',
    },
    {
        id: 969,
        pathRoute: PATH_ROUTE.investorMasterData,
        name: 'Danh mục chủ đầu tư',
        exact: true,
        component: InvestorComponent,
        module: 'admin',
    },
    {
        id: 968,
        pathRoute: PATH_ROUTE.investorBranchMasterData,
        name: 'Danh mục chi nhánh chủ đầu tư',
        exact: true,
        component: InvestorBranch,
        module: 'admin',
    },
    {
        id: 967,
        pathRoute: PATH_ROUTE.chargePersonMasterData,
        name: 'Danh mục người phụ trách',
        exact: true,
        component: ChargePerson,
        module: 'admin',
    },
    {
        id: 801,
        pathRoute: PATH_ROUTE.listProfileType,
        name: 'Danh sách loại hồ sơ',
        exact: true,
        component: ListProfileType,
        module: 'admin',
    },
    {
        id: 801,
        pathRoute: PATH_ROUTE.createProfileType,
        name: 'Tạo mới loại hồ sơ',
        exact: true,
        component: CreateProfileType,
        module: 'admin',
    },
    {
        id: 802,
        pathRoute: `${PATH_ROUTE.viewProfileType}/:id`,
        name: 'Chỉnh sửa loại hồ sơ',
        exact: true,
        component: CreateProfileType,
        module: 'admin',
    },
    {
        id: 804,
        pathRoute: `${PATH_ROUTE.profileCheckChargePerson}`,
        name: 'Người phụ trách',
        exact: true,
        component: ListChargePerson,
        module: 'admin',
    },
    {
        id: 799,
        pathRoute: `${PATH_ROUTE.reportInternal}`,
        name: 'Báo cáo nội bộ',
        exact: true,
        component: ReportInternal,
        module: 'admin',
    },
    {
        id: 798,
        pathRoute: `${PATH_ROUTE.listBo}`,
        name: 'Danh sách BO',
        exact: true,
        component: ListBo,
        module: 'admin',
    },
    {
        id: 802,
        pathRoute: `${PATH_ROUTE.listBo}/:id`,
        name: 'Thay đổi bussiness owner',
        exact: true,
        component: ModifyBusinessOwner,
        module: 'admin',
    },
    {
        id: 802,
        pathRoute: `${PATH_ROUTE.listBo}/create`,
        name: 'Thay đổi bussiness owner',
        exact: true,
        component: ModifyBusinessOwner,
        module: 'admin',
    },
    {
        id: 801,
        pathRoute: PATH_ROUTE.videos,
        name: '',
        exact: true,
        module: 'admin',
        component: VideosList,
    },
    {
        id: 802,
        pathRoute: PATH_ROUTE.kpiRequests,
        name: '',
        exact: true,
        module: 'admin',
        component: JobLookup,
    },
    {
        id: 804,
        pathRoute: PATH_ROUTE.requestAssignConfig,
        name: 'Bảng giao việc chi tiết',
        exact: true,
        module: 'admin',
        component: RequestAssignList,
    },
    {
        id: 805,
        pathRoute: `${PATH_ROUTE.createRequestAssign}/:id?`,
        name: 'Giao việc chi tiết',
        exact: true,
        module: 'admin',
        component: DetailReview,
    },
];

export const DEFAULT_ROUTES = [
    {
        id: 1,
        pathRoute: PATH_ROUTE.default,
        name: 'Trang đăng nhập',
        exact: true,
        component: FormLogin,
    },
    {
        id: 2,
        pathRoute: PATH_ROUTE.selectPosition,
        name: 'Chọn vị trí công việc',
        exact: true,
        component: SelectPosition,
    },
    {
        id: 3,
        pathRoute: PATH_ROUTE.resetPassword,
        name: 'Đổi mật khẩu',
        exact: true,
        component: ResetPasswordContainer,
    },
    {
        id: 5,
        pathRoute: PATH_ROUTE.forgot,
        name: 'Trang quên mật khẩu',
        exact: true,
        component: Forgot,
    },
    {
        id: 10,
        pathRoute: PATH_ROUTE.permissionLogin,
        name: 'Phân quyền đăng nhập',
        exact: true,
        component: PermissionLogin,
    },
];
