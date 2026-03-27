export const API_END_POINT = process.env.URL_API;
export const API_CHAT_END_POINT = process.env.URL_CHAT_API;
export const API_UPLOAD_FILE_PROJECT = `${API_END_POINT}/v2/bas_project/upload_attachment_file`;
export const API_FORGOT = `${API_END_POINT}/user/reset_password`;
export const API_COMMENT_PROJECT = `${API_END_POINT}/v2/bas_project/get_comment_project`;
export const API_UPDATE_ACTIVE_WORKFLOW = `${API_END_POINT}/v2/workflow/update`;
//dashboard
export const API_GET_AMOUNT_OF_WORK = `${API_END_POINT}/v1/home_info`;
// export const API_GET_CONFIG_INFO = `${API_END_POINT}/v1/get_config_info`;
export const API_GET_LIST_RECEIVE_WORK = `${API_END_POINT}/v1/received_request_management`;
export const API_GET_WORK_STATISTICAL = `${API_END_POINT}/v1/statistical_all_rate_request`;
export const API_GET_LIST_EMPLOYEE = `${API_END_POINT}/v1/get_employee_in_department`;
export const API_GET_STATISTICAL_QUALITY_RATING_DETAIL = `${API_END_POINT}/v1/statistical_quality_rating_detail`;
export const API_GET_STATISTICAL_ATTITUDE_RATING_DETAIL = `${API_END_POINT}/v1/statistical_attitude_rating_detail`;
export const API_GET_STATISTICAL_PROCESS_RATING_DETAIL = `${API_END_POINT}/v1/statistical_progress_rating_detail `;
export const API_V2_REQUEST = `${API_END_POINT}/v2/request_request`;
// export const API_REQUEST_REQUEST_FILE = `${API_END_POINT}/v2/download_request_request_file`
// personnel
export const API_GET_LIST_PERSONNEL = `${API_END_POINT}/v1/get_user_info`;
export const API_LIST_ATTITUDE_RATING = `${API_END_POINT}/v1/statistical_attitude_rating_detail`;
// work
export const API_CREATE_WORK = `${API_END_POINT}/v1/create_request`;
export const API_CREATE_FREQUENCE_WORK = `${API_END_POINT}/v2/request_schedule/create`;
export const API_CLONE_WORK = `${API_END_POINT}/v1/clone_request`;
export const API_LIST_WORK_CREATED = `${API_END_POINT}/v1/created_request_management`;
export const API_LIST_WORK_RECEIVE = `${API_END_POINT}/v1/received_request_management`;
export const API_GET_WORK_DETAIL = `${API_END_POINT}/v1/detail_request_info`;
export const API_GET_WORK_EVALUATE = `${API_END_POINT}/v1/apply_rate`;
export const API_GET_WORK_DETAIL_CONTENT = `${API_END_POINT}/v1/get_request_detail_extend`;
export const API_GET_WORK_START = `${API_END_POINT}/v1/start_request`;
export const API_GET_WORK_REASSIGN = `${API_END_POINT}/v1/action_reasign`;
export const API_GET_WORK_CANCEL = `${API_END_POINT}/v1/action_cancel`;
export const API_UPDATE_WORK_RESULT = `${API_END_POINT}/v1/update_deliverables`;
export const API_UPLOAD_FILE_WORK_RESULT = `${API_END_POINT}/v1/upload_attachment_file_deliverables`;
export const API_WORK_REFUSE = `${API_END_POINT}/v1/action_refuse`;
export const API_UPDATE_WORK_LIST = `${API_END_POINT}/v1/update_complete_worklist`;
export const API_WAIT_RATE = `${API_END_POINT}/v2/common/request.request/api_action_wait_done`;
export const API_WAIT_RATE_WF_PRIVATE = `${API_END_POINT}/v2/common/request.request/api_action_wait_done`;
export const API_GET_LIST_WAITING_RATE = `${API_END_POINT}/v1/wait_done_request_management`;
export const API_STATISTICAL_RATING_DETAIL = `${API_END_POINT}/v1/statistical_rating_detail`;
export const API_INVITE_RATE_TASK = `${API_END_POINT}/v1/action_rate_invitation_task `;
export const API_ACTION_DONE = `${API_END_POINT}/v2/common/request.request/api_action_done`;
export const API_ACTION_DONE_WF_PRIVATE = `${API_END_POINT}/v2/common/request.request/api_action_done`;
export const API_ACTION_CONTINUE = `${API_END_POINT}/v1/action_continue`;
export const API_ACTION_ACTIVE = `${API_END_POINT}/v1/action_active`;
export const API_ACTION_VALIDATION = `${API_END_POINT}/v1/action_validation`;
export const API_ACTION_REFUSE_DONE = `${API_END_POINT}/v2/common/request.request/api_action_refuse_done`;
export const API_SLA_REQUEST_MANAGEMENT = `${API_END_POINT}/v1/sla_request_management`;
export const API_GET_DETAIL_SLA = `${API_END_POINT}/v1/get_log_sla_info`;
export const API_HANDLE_PROPOSE_SLA = `${API_END_POINT}/v1/approve_or_refuse_change_sla`;
export const API_DETAIL_APPROVED_INFO = `${API_END_POINT}/v1/detail_approved_info`;

//import excel create work
export const API_IMPORT_EXCEL_WORK = `${API_END_POINT}/v2/import_request_request`;

// config
export const API_GET_CONFIG_INFO = `${API_END_POINT}/v1/get_config_info`;
export const API_FETCH_GET_IMPACT_URGENCY_ATTRIBUTE_CONFIG = `${API_END_POINT}/v1/get_impact_urgency_attribute_config`;
// category
export const API_GET_LIST_CATEGORY = `${API_END_POINT}/v1/get_request_category_info`;
// theme
export const API_GET_LIST_THEME = `${API_END_POINT}/v1/get_request_type_info`;
// upload file
export const API_UPLOAD_FILE = `${API_END_POINT}/v1/upload_attachment_file`;
//upload file = approve
export const API_UPLOAD_FILE_APPROVE = `${API_END_POINT}/v2/upload_request_action_attachments`;
export const API_UPLOAD_FILE_APPROVE_WF_PRIVATE = `${API_END_POINT}/v2/common/import/request.request/action_public_comment`;
export const API_UPDATE_REQUEST_PROGRESS = `${API_END_POINT}/v2/common/import/request.request/update_request_progress`;
// SLA
export const API_CREATE_SLA = `${API_END_POINT}/v1/propose_sla_time`;
export const API_INFO_SLA = `${API_END_POINT}/v1/get_log_sla_info`;
export const API_APPROVE_SLA = `${API_END_POINT}/v1/approve_or_refuse_change_sla`;
export const API_CHANGE_DEADLINE_SLA = `${API_END_POINT}/v2/action_offer_change_deadline`;
// task
export const API_CREATE_TASK = `${API_END_POINT}/v1/create_sub_request`;
export const API_GET_LIST_TASK = `${API_END_POINT}/v1/list_sub_task`;
export const API_GET_LIST_SUB_TASK = `${API_END_POINT}/v1/subtask_from_request_extend`;
export const API_LIST_SUB_TASK_BY_REQUEST_ID = `${API_END_POINT}/v1/detail_request_list_subtask`;
// department
export const API_GET_LIST_DEPARTMENT = `${API_END_POINT}/v1/get_department_info`;
export const API_GET_ASSIGN_DEPARTMENT_INFO = `${API_END_POINT}/v1/get_assign_department_info`;
export const API_GET_USER_DEPARTMENT = `${API_END_POINT}/v1/get_s_user_info`;
export const API_GET_USER_DEPARTMENT_2 = `${API_END_POINT}/v2/common/request.request/get_s_user_info`;
export const API_DEPARTMENT_FOR_ASSIGNMENT = `${API_END_POINT}/v2/common/request.request/get_department_for_assignment`;
export const API_USER_FOR_ASSIGNMENT = `${API_END_POINT}/v2/common/request.request/get_user_for_assignment`;

export const API_GET_RECEIVED_WORK_DEPARTMENT = `${API_END_POINT}/v1/received_department_request_management`;
export const API_GET_CREATED_WORK_DEPARTMENT = `${API_END_POINT}/v1/created_department_request_management`;

// project
export const API_GET_LIST_PROJECT = `${API_END_POINT}/v1/get_project_info`;
export const API_GET_LIST_EMPLOYEE_IN_PROJECT = `${API_END_POINT}/v1/get_employee_in_project`;
export const API_GET_LIST_PROJECT_TASK = `${API_END_POINT}/v1/get_list_project_task`;

//category project
export const API_GET_LIST_PROJECT_CATEGORY = `${API_END_POINT}/v2/common/bas.project.management/list_project_from_api`;
//project type
export const API_GET_LIST_PROJECT_TYPE = `${API_END_POINT}/v2/common/project.type/search`;
//list user project
export const API_GET_LIST_PROJECT_USER = `${API_END_POINT}/v2/common/res.users/search`;
//list department project
export const API_GET_LIST_PROJECT_DEPARTMENT = `${API_END_POINT}/v2/common/hr.department/search`;
//import file project
export const API_IMPORT_FILE_PROJECT = `${API_END_POINT}/v2/bas_project/import_file`;
export const API_EXPORT_PROJECT = `${API_END_POINT}/v2/export_project_file`;
export const API_DOWNLOAD_PROJECT = `${API_END_POINT}/v2/download_project_file`;
export const API_DELETE_PROJECT = `${API_END_POINT}/v2/common/bas.project.management/delete_project_from_api`;
// reason
export const API_GET_LIST_REASON = `${API_END_POINT}/v1/get_reason_info`;
// commitment
export const API_GET_LIST_COMMITMENT = `${API_END_POINT}/v1/get_commitment_info`;
// fundCenter
export const API_GET_LIST_FUN_CENTER = `${API_END_POINT}/v1/get_fund_center_info`;
//comment
export const API_CREATE_COMMENT = `${API_END_POINT}/v1/create_comment_request`;
export const API_GET_PROCESS_INFO = `${API_END_POINT}/v1/get_progress_rate_info`;
// user
export const API_CHANGE_PASSWORD = `${API_END_POINT}/v1/user/change_password`;
export const API_GET_ASSIGN_USER = `${API_END_POINT}/v1/get_assign_user_info`;
export const API_GET_USER_INFO = `${API_END_POINT}/v1/get_user_profile`;
export const API_UPDATE_USER_AVATAR = `${API_END_POINT}/v1/update_user_avatar`;
export const API_LOGIN = `${API_END_POINT}/v1/res_users/get_token`;
export const API_FORGOT_PASSWORD = `${API_END_POINT}/v1/user/reset_password`;
export const API_GET_USER_INFO_AZURE = `${API_END_POINT}/v1/res_users/get_token_from_azure`;
export const API_GET_USER_MENU = `${API_END_POINT}/v2/common/access.menu/get_user_menus`;
// service
export const API_GET_SERVICE_INFO = `${API_END_POINT}/v1/get_service_info`;

// chat
export const API_LIST_CHAT_CHANNEL = `${API_END_POINT}/v1/list_chat_channel`;
export const API_CREATE_CHAT_CHANNEL = `${API_END_POINT}/v1/create_chat_channel`;
export const API_LIST_CHAT_MEMBER = `${API_END_POINT}/v1/list_chat_member`;
export const API_MESSAGE_RECEIVE = `${API_END_POINT}/v1/message_fetch`;
export const API_MESSAGE_SEND = `${API_END_POINT}/v1/message_post`;
export const API_LIST_FILE_CHANNEL = `${API_END_POINT}/v1/list_file_in_channel`;
export const API_INVITE_MEMBER_CHANNEL = `${API_END_POINT}/v1/invite_user`;
export const API_DOWNLOAD_FILE_CHAT = `${API_END_POINT}/v1/download_file_in_chat`;

//rocket chat
//channels rocket chat
// export const API_LIST_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.list`;
// export const API_LIST_CHANNEL_JOINED_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.list.joined`;
// export const API_FETCH_MESSAGE_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.messages`;
// export const API_CREATE_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.create`;
// export const API_SET_DESCRIPTION_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.setDescription`;
// export const API_SET_TOPIC_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.setTopic`;
// export const API_INVITE_MEMBERS_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.invite`;
// export const API_GET_FILES_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.files`;
// export const API_GET_MEMBERS_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.members`;
export const API_REQUEST_REQUEST_FILE = `${API_END_POINT}/v2/download_request_request_file`;
export const API_REQUEST_REQUEST_FILE_JOB_RECURRENT = `${API_END_POINT}/v2/common/download/request.schedule/export_request_schedule`;
//group rocket chat
export const API_LIST_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.listQuery`;
export const API_LIST_CHANNEL_JOINED_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.listQuery`;
export const API_FETCH_MESSAGE_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.messages`;
export const API_CREATE_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.create`;
export const API_CREATE_DIRECT_ROCKET = `${API_CHAT_END_POINT}/api/v1/im.create`;
export const API_LIST_DIRECT_ROCKET = `${API_CHAT_END_POINT}/api/v1/im.list`;
export const API_SET_DESCRIPTION_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.setDescription`;
export const API_SET_TOPIC_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.setTopic`;
export const API_INVITE_MEMBERS_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.invite`;
export const API_GET_FILES_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.files`;
export const API_GET_MEMBERS_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.members`;
export const API_LIST_CHANNEL_WORK_ROCKET = `${API_CHAT_END_POINT}/api/v1/groups.listQuery`;
export const API_MARK_CHANNEL_AS_READ = `${API_CHAT_END_POINT}/api/v1/subscriptions.read`;
export const API_GET_REQUEST_TYPE_CODE = `${API_END_POINT}/v1/get_request_type_code`;
//
export const API_GET_AVATAR_USER_ROCKET = `${API_CHAT_END_POINT}/api/v1/users.getAvatar`;
export const API_LOGIN_ROCKET = `${API_CHAT_END_POINT}/api/v1/login`;
export const API_GET_ALL_MEMBERS_ROCKET = `${API_CHAT_END_POINT}/api/v1/users.list`;
export const API_SEARCH_MEMBERS_ROCKET = `${API_CHAT_END_POINT}/api/v1/users.autocomplete`;
export const API_GET_PRIVATE_CHANNEL_JOINED = `${API_CHAT_END_POINT}/api/v1/groups.list`;
export const API_GET_UNREAD_CHANNEL_ROCKET = `${API_CHAT_END_POINT}/api/v1/channels.counters`;
//logout rocket chat
export const API_LOGOUT_ROCKET = `${API_CHAT_END_POINT}/api/v1/logout`;

//
//api get auth token rocket
export const API_LOGIN_ROCKET_BY_AZURE_TOKEN = `${API_CHAT_END_POINT}/api/v1/loginByAzureAdToken`;
export const API_PUSH_TOKEN_CHAT = `${API_CHAT_END_POINT}/api/v1/push.token`;

// firebase
export const API_FIRE_BASE_ODDO = `${API_END_POINT}/v1/demo_push_noti`;
//search
export const API_SEARCH = `${API_END_POINT}/v1/search`;
export const API_SEARCH_STAFF = `${API_END_POINT}/v1/search`;
// noti
export const API_LIST_NOTI = `${API_END_POINT}/v1/list_notification`;
export const API_READ_NOTI = `${API_END_POINT}/v1/read_notification`;
// get deadline
export const API_GET_DEADLINE = `${API_END_POINT}/v1/get_request_deadline_date`;

//report
export const API_GET_REPORT_INFO = `${API_END_POINT}/v1/get_reports_info`;

export const API_DELETE_DEVICE = `${API_END_POINT}/v1/delete_device_token`;
// select position
export const API_GET_CONCURRENTLY_DEPARTMENT = `${API_END_POINT}/v1/get_concurrently_department`;
export const API_POST_CONCURRENTLY_DEPARTMENT = `${API_END_POINT}/v1/post_concurrently_department`;

//loai ho so
export const API_GET_DOCUDMENT_TYPE_LIST = `${API_END_POINT}/v2/common/bas.document.type/get_document_type_list_data`;
//api download file
export const API_DOWNLOAD_ATTACH_FILE = `${API_END_POINT}/v1/download_file_in_request`;

//
export const API_GET_DEFAULT_ASSIGN_USER = `${API_END_POINT}/v1/default_assign_user`;

export const API_DELETE_TOKEN = `${API_END_POINT}/user/delete_token`;
// unit code
export const API_GET_LIST_UNIT_CODE = `${API_END_POINT}/v1/get_list_unit_code`;

// configuration topic
export const API_IMPORT_EXCEL_CONFIGURATION_TOPIC = `${API_END_POINT}/v2/import_request_type`;
export const API_GET_LIST_REQUEST_TYPES = `${API_END_POINT}/v2/request_types/list`;
export const API_UPDATE_LIST_REQUEST_TYPES = `${API_END_POINT}/v2/request_types/update`;
export const API_All_LIST_ATTRIBUTES = `${API_END_POINT}/v2/get_attribute`;

// mapping
export const API_IMPORT_EXCEL_MAPPING = `${API_END_POINT}/v2/import/generic_assign_policy`;
export const API_GET_LIST_MAPPING = `${API_END_POINT}/v2/generic_assign_policy/list`;
export const API_DOWNLOAD_IMPORT_EXCEL = `${API_END_POINT}/v2/download_file_import_error`;
export const API_UPDATE_ACTIVE_MAPPING = `${API_END_POINT}/v2/generic_assign_policy/update`;
export const API_DELETE_MAPPING = `${API_END_POINT}/v2/generic_assign_policy/delete`;
// work flow
export const API_GET_LIST_WORKFLOW = `${API_END_POINT}/v2/get_workflow`;
export const API_CRETAE_WORKFLOW = `${API_END_POINT}/v2/create_update_workflow`;
export const API_DELETE_WORKFLOW = `${API_END_POINT}/v2/delete_workflow
`;
export const API_GET_LIST_STAGE = `${API_END_POINT}/v2/request_stage/list`;

// assgin code
export const API_GET_LIST_DEPARTMENTV2 = `${API_END_POINT}/v2/get_department`;
export const API_GET_LIST_EMPLOYEEV2 = `${API_END_POINT}/v2/hr_employees/list`;
export const API_GET_LIST_CODE = `${API_END_POINT}/v2/assignment_rule_codes/list`;

export const API_DELETE_ASSIGN_CODE = `${API_END_POINT}/v2/assignment_rule_code/delete`;
export const API_DOWNLOAD_ERROR_FILE = `${API_END_POINT}/v2/download_file_import_error`;

export const API_GET_CATEGORY_LIST_V2 = `${API_END_POINT}/v2/request_category/list`;
export const API_GET_ATTRIBUTE_BY_REQUEST_TYPE = `${API_END_POINT}/v2/get_attribute_by_request_type`;

export const API_GET_WORK_LIST_SUB_TASK_VERSION2 = `${API_END_POINT}/v2/request_requests/list`;
// reject work api
export const API_REJECT_WORK = `${API_END_POINT}/v2/action_reject`;

//api request request v2
export const API_REQUEST_REQUEST = `${API_END_POINT}/v2/request_requests/list`;
export const API_REQUEST_DEPARTMENT = `${API_END_POINT}/v2/get_request_department`;
export const API_GET_LIST_UPLOAD_FILE = `${API_END_POINT}/v2/get_done_approve_attachment_from_request`;

export const API_GET_LIST_FUND_CODE = `${API_END_POINT}/v2/request_fund/list`;
export const API_UPDATE_PROFILE = `${API_END_POINT}/v2/request_requests/update`;
// work đánh giá
export const API_GET_EVALUATION_OF_DEPARTMENT = `${API_END_POINT}/v2/get_evaluation_of_departments`;
export const API_GET_EVALUATION_OF_WORK = `${API_END_POINT}/v2/get_request_evaluation_work`;

export const API_CREATE_DONE_ATTCHMENT_FILES = `${API_END_POINT}/v2/create_done_attachment`;
export const API_GET_DONE_ATTCHMENT_FILES = `${API_END_POINT}/v2/get_done_approve_attachment_from_request`;

export const API_BYPASS_REJECTION = `${API_END_POINT}/v2/request_request/bypass_rejection`;

export const API_GET_LIST_FUND_REASON = `${API_END_POINT}/v2/fund_reason/list`;

export const API_ACTION_APPROVED_ALL = `${API_END_POINT}/v2/request_request/force_validation`;

//export file
//page chức năng nhiệm vụ
export const API_EXPORT_REQUEST_TYPE = `${API_END_POINT}/v2/export_request_type`;
export const API_DOWNLOAD_REQUEST_TYPE = `${API_END_POINT}/v2/download_assignment_code_file`;

//page quy tac giao viec va sla
export const API_EXPORT_ASSIGN_POLICY = `${API_END_POINT}/v2/export_generic_assign_policy`;
export const API_DOWNLOAD_ASSIGN_POLICY = `${API_END_POINT}/v2/download_generic_assign_policy_file`;

//page ma giao viec
export const API_EXPORT_ASSIGMENT_CODE = `${API_END_POINT}/v2/export_assignment_code`;
export const API_DOWNLOAD_ASSIGNMENET_CODE = `${API_END_POINT}/v2/download_assignment_code_file`;

//page công việc định kỳ
export const API_GET_LIST_SCHEDULE_REQUEST = `${API_END_POINT}/v2/request_schedule/list`;
export const API_GET_REQUEST_CATEGORY = `${API_END_POINT}/v2/request_category/list`;
export const API_GET_DETAIL_SCHEDULE = `${API_END_POINT}/v2/request_schedule/detail`;
export const API_UPDATE_SCHEDULE_REQUEST = `${API_END_POINT}/v2/request_schedule/edit`;
export const API_COMMON = `${API_END_POINT}/v2/common`;

//page help online
export const API_GET_MENU_HELP = `${API_END_POINT}/v2/common/document.page/get_documents`;
export const API_GET_GET_CONTENT_HELP = `${API_END_POINT}/v2/helper`;
export const API_SEARCH_MENU = `${API_END_POINT}/v2/common/document.page/search_content`;

//theme group by
export const API_GET_LIST_THEME_GROUP_BY = `${API_END_POINT}/v2/get_request_types_group_by`;
export const API_UPLOAD_FILE_SCHEDLUE = `${API_END_POINT}/v2/request_schedule/upload_attachment_file`;
//project dashboard
export const API_GET_ALL_DEPARTMENT = `${API_END_POINT}/v2/common/hr.department/search`;
export const API_GET_ALL_DASHBOARD = `${API_END_POINT}/v2/common/bas.project.management/get_general_dashboard`;

// new request api
export const API_REQUEST_REQUEST_NEW = `${API_END_POINT}/v2/common/request.request/get_data_for_list_api`;
export const API_REQUEST_REQUEST_DETAIL_NEW = `${API_END_POINT}/v2/common/request.request/get_data_for_detail_api`;
export const API_REQUEST_REQUEST_DETAIL_INSPECTING = `${API_END_POINT}/v2/common/request.request/get_data_for_detail_api_inspecting`;
// danh ba
export const API_GET_CONTACT_DIAGRAM = `${API_END_POINT}/v2/common/hr.employee/get_organizational_chart_v2`;
export const API_GET_DATA_TABLE = `${API_END_POINT}/v2/common/bas.project.management/get_statistical_table`;
// new api call detail request rating
export const API_DEATAIL_REQUEST_RATING = `${API_END_POINT}/v2/common/request.request/get_data_for_waiting_rate_detail_api`;
export const API_UPDATE_ASSIGNMENT_CODE = `${API_END_POINT}/v2/assignment_rule_codes/update`;
export const API_UPLOAD_URL_IMAGE_CONTENT = `${API_END_POINT}/v2/azure_blob/upload_files`;

//
export const API_GET_REQUEST_GENERAL_INFO = `${API_END_POINT}/v2/common/request.request/get_request_general_info`;
export const API_DETAIL_REQUEST_V2 = `${API_END_POINT}/v2/common/request.request/get_data_for_detail_api_v2`;
export const API_GET_REQUEST_CHILD_DETAIL = `${API_END_POINT}/v2/common/request.request/get_request_child_details`;
export const API_GET_VIEW_DETAIL = `${API_END_POINT}/v2/common/request.request/get_views_for_detail_api`;
export const API_GET_REQUEST_REFUND_INFO = `${API_END_POINT}/v2/common/request.request/get_request_fund_info`;
export const API_GET_REQUEST_ATTACHMENT = `${API_END_POINT}/v2/common/request.request/get_request_attachment`;
export const API_GET_REQUEST_MESSAGES = `${API_END_POINT}/v2/common/request.request/get_request_messages`;
export const API_GET_REQUEST_SUBTASK = `${API_END_POINT}/v2/common/request.request/get_request_subtasks`;
export const API_GET_REQUEST_ADDITIONAL_REQUESTS = `${API_END_POINT}/v2/common/request.request/get_request_additional_requests`;
export const API_GET_REQUEST_SUBTASK_DETAIL = `${API_END_POINT}/v2/common/request.request/get_request_subtask_detail`;
export const API_GET_REQUEST_OFFER_CHANGES = `${API_END_POINT}/v2/common/request.request/get_request_offer_changes`;

//home-page
export const API_GET_REQUEST_HOT_NEWS = `${API_END_POINT}/v2/common/insider.news/get_news_list_data`;
export const API_GET_REQUEST_CATEGORIES = `${API_END_POINT}/v2/common/insider.news/get_kind_of_news`;
export const API_GET_REQUEST_BIRTHDAY = `${API_END_POINT}/v2/common/hr.employee/get_contact_list_by_birthday`;
export const API_GET_REQUEST_TASK = `${API_END_POINT}/v2/common/request.request/get_data_for_homepage`;

export const API_GET_NEWS_HOMEPAGE_DATA = `${API_END_POINT}/v2/common/insider.news/get_news_homepage_data`;
export const API_GET_NEWS_DETAIL_DATA = `${API_END_POINT}/v2/common/insider.news/get_insider_news_detail`;
export const API_GET_NEWS_RELATE_DETAIL_DATA = `${API_END_POINT}/v2/common/insider.news/get_new_insider_depend`;
export const API_GET_SEARCH_NEWS = `${API_END_POINT}/v2/common/insider.news/search_insider_news`;
export const API_GET_NEWS_LIST_DATA = `${API_END_POINT}/v2/common/insider.news/get_news_list_data`;

//target list
export const API_GET_UNIT_LIST = `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`;
export const API_GET_TARGET_LIST = `${API_END_POINT}/v2/common/kpi.objective.year.main/get_list`;
export const API_ADD_TARGET_TREE = `${API_END_POINT}/v2/common/kpi.objective.year.main/create_update_objective_year_item`;
export const API_GET_DETAIL_TARGET_LIST = `${API_END_POINT}/v2/common/kpi.objective.year.main/get_detail`;
export const API_DELETE_TARGET_LIST = `${API_END_POINT}/v2/common/kpi.objective.year.main/delete_objective`;
export const API_APPLY_WITH_MONTH = `${API_END_POINT}/v2/common/kpi.objective.year.main/apply_objective_year_for_month`;
export const API_GET_TARGET_YEAR_BY_REQUEST_TYPE = `${API_END_POINT}/v2/common/kpi.objective.year.main/get_request_types_for_objective`;
export const API_GET_CHILD_TARGET = `${API_END_POINT}/v2/common/kpi.objective.year.main/get_objective_year_by_request_type`;
export const API_GET_TARGET_MONTH = `${API_END_POINT}/v2/common/kpi.objective.year.main/get_objective_month_by_objective_year`;
export const API_GET_MONTHLY_PERIOD_LIST = `${API_END_POINT}/v2/common/kpi.masterdata.monthly.period/get_list`;
export const API_GET_YEARLY_PERIOD_LIST = `${API_END_POINT}/v2/common/kpi.masterdata.yearly.period/get_list`;
export const API_ADD_TARGET_FOR_MONTH = `${API_END_POINT}/v2/common/kpi.objective.year.main/create_update_objective_month_item`;
export const API_GET_CLONE_TARGET = `${API_END_POINT}/v2/common/kpi.objective.year.main/clone_objective`;
export const API_EXPORT_EXCEL_TARGET = `${API_END_POINT}/v2/common/kpi.objective.year.main/export_objective`;
export const API_SEARCH_TARGET_YEAR = `${API_END_POINT}/v2/common/kpi.objective.year.main/get_objective_year_item_list`;
export const API_CREATE_REQUEST_TARGET = `${API_END_POINT}/v2/common/kpi.objective.year.main/create_request`;

export const API_GET_POSSITION_LIST = `${API_END_POINT}/v2/common/bas.document.type/get_document_type_list_data`;
export const API_SEARCH_TARGET_TREE = `${API_END_POINT}/v2/common/bas.document.type/get_document_type_list_data`;
export const API_SUBMIT_TARGET = `${API_END_POINT}/v2/common/bas.document.type/get_document_type_list_data`;
export const API_CREATE_OBJECTIVE = `${API_END_POINT}/v2/common/kpi.objective.year.main/create_objective`;
export const API_UPDATE_OBJECTIVE = `${API_END_POINT}/v2/common/kpi.objective.year.main/update_objective`;
export const API_CREATE_NEW_VERSION = `${API_END_POINT}/v2/common/kpi.objective.year.main/create_new_version`;
export const API_CHECK_CREATE_OBJECTIVE = `${API_END_POINT}/v2/common/kpi.objective.year.main/check_create`;
export const API_SUBMIT_OBJECTIVE_REQUEST = `${API_END_POINT}/v2/common/kpi.objective.year.main/create_request`;

// plan list
export const API_GET_PLAN_LIST = `${API_END_POINT}/v2/common/kpi.plan.month.main/get_list`;
export const API_EXPORT_EXCEL_PLAN = `${API_END_POINT}/v2/common/kpi.plan.month.main/export_plan`;
export const API_GET_DETAIL_PLAN_LIST = `${API_END_POINT}/v2/common/kpi.plan.month.main/get_detail`;
export const API_GET_DELETE_PLAN_LIST = `${API_END_POINT}/v2/common/kpi.plan.month.main/delete_plan`;
export const API_GET_KPI_LIST_PLAN = `${API_END_POINT}/v2/common/kpi.masterdata.kpi/get_kpi_list_data`;
export const API_KPI_FOLLOW_PLAN = `${API_END_POINT}/v2/common/kpi.masterdata.kpi.criteria/get_kpi_criteria_list_data`;
export const API_GET_WORK_LIST = `${API_END_POINT}/v2/common/kpi.plan.month.main/get_request_for_plan`;
export const API_UPDATE_REQUEST = `${API_END_POINT}/v2/common/kpi.plan.month.main/update_request_kpi_for_plan`;
export const API_DELETE_JOBS = `${API_END_POINT}/v2/common/kpi.plan.month.main/delete_plan_item`;
export const API_CREATE_REQUEST = `${API_END_POINT}/v2/common/kpi.plan.month.main/create_request`;

//Chi tiết mục tiêu trong tháng
export const API_GET_OBJECTIVE_MONTH_ITEM_DETAIL = `${API_END_POINT}/v2/common/kpi.plan.month.main/get_objective_month_item_detail`;

export const API_ADD_PLAN = `${API_END_POINT}/v2/common/kpi.plan.month.main/create_plan`;
export const API_UPDATE_PLAN = `${API_END_POINT}/v2/common/kpi.plan.month.main/update_plan`;
export const API_CREATE_NEW_VERSION_PLAN = `${API_END_POINT}/v2/common/kpi.plan.month.main/create_new_version`;
export const API_TREE_LIST_PLAN = `${API_END_POINT}/v2/common/kpi.plan.month.main/get_objective_month_item`;
export const API_GET_ALL_OBJECTIVE = `${API_END_POINT}/v2/common/kpi.plan.month.main/get_all_objective`;
export const API_CLONE_PLAN = `${API_END_POINT}/v2/common/kpi.plan.month.main/clone_plan`;
export const API_CHECK_CREATE_PLAN = `${API_END_POINT}/v2/common/kpi.plan.month.main/check_create`;

// employee assign config
export const API_GET_EMPLOYEE_ASSIGN_LIST = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/get_list`;
export const API_GET_EMPLOYEE_ASSIGN_DETAIL = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/get_detail`;
export const API_GET_EMPLOYEE_LIST_DATA = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/get_employee_list_data`;
export const API_GET_EMPLOYEE_ASSIGN_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/get_kpi_list`;
export const API_CREATE_EMPLOYEE_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/action_create`;
export const API_UPDATE_EMPLOYEE_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/action_update`;
export const API_CONFIRM_EMPLOYEE_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/action_confirm`;
export const API_CHECK_BEFORE_CONFIRM = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/check_before_confirm`;
export const API_DELETE_EMPLOYEE_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/action_delete`;
export const API_CHECK_CREATE_EMPLOYEE_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/check_create`;

export const API_GET_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_list`;
export const API_EXPORT_EXCEL_KPI = `${API_END_POINT}/v2/common/kpi.assign.month.main/export_assign`;
export const API_GET_DETAIL_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_employee_assign_detail`;
export const API_GET_CLONE_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.month.main/clone_assign`;
export const API_GET_DELETE_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.month.main/delete_assign`;
export const API_GET_GROUP_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_master_data_kpi`;
export const API_CREATE_ASSIGNMENT_TABLE = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_employee_assign_data_for_create`;
export const API_CREATE_ASSIGNED_TARGET = `${API_END_POINT}/v2/common/kpi.assign.month.main/create_employee_assign`;
export const API_UPDATE_ASSIGNED_TARGET = `${API_END_POINT}/v2/common/kpi.assign.month.main/update_employee_assign`;
export const API_SUBMIT_ASSIGNED_TARGET = `${API_END_POINT}/v2/common/kpi.assign.month.main/confirm_employee_assign`;
export const API_MEMBER_GROUP_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_employee_list_data`;
export const API_DEPARTMENT_GROUP_KPI_LIST = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_department_list_data`;
export const API_DETAIL_KPI = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_assign_detail`;
export const API_DELETE_KPI = `${API_END_POINT}/v2/common/kpi.assign.month.main/unassign_kpi`;
export const API_SUBMIT_PROFILE_KPI = `${API_END_POINT}/v2/common/kpi.assign.month.main/create_request`;
// division assign detail
export const API_GET_DIVISION_ASSIGN_DETAIL = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_division_assign_detail`;
export const API_GET_DIVISION_ASSIGN_DATA_FOR_CREATE = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_division_assign_data_for_create`;
export const API_CREATE_DIVISION_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.month.main/create_division_assign`;
export const API_UPDATE_DIVISION_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.month.main/update_division_assign`;

// Check case tạo bảng giao
export const API_CHECK_CREATE_KPI_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.month.main/check_create`;

// Danh sách KPI
export const API_GET_LIST_KPI = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_kpi_list`;

// Tạo bảng giao
export const API_CREATE_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.month.main/create_assign`;

// Chi tiết bảng giao
export const API_GET_ASSIGN_DETAIL = `${API_END_POINT}/v2/common/kpi.assign.month.main/get_detail`;

// Cập nhật bảng giao
export const API_UPDATE_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.month.main/update_assign`;

// Tạo tờ trình
export const API_ASINGN_CREATE_REQUEST = `${API_END_POINT}/v2/common/kpi.assign.month.main/create_request`;


// Tạo version mới
export const API_ASIGN_CREATE_NEW_VERSION = `${API_END_POINT}/v2/common/kpi.assign.month.main/create_new_version`;

// Xóa bảng giao
export const API_ASIGN_DELETE = `${API_END_POINT}/v2/common/kpi.assign.month.main/delete_assign`;

// Danh sách công việc
export const API_GET_REQUEST_LIST = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/get_request_list`;

// Danh sách nhân viên
export const API_GET_EMPLOYEE_LIST = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/get_employee_list`;

// Danh sách chỉ tiêu giao cho công việc
export const API_GET_KPI_EMPLOYEE_LIST = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/get_kpi_employee_list`;

// Tạo bảng giao việc
export const API_KPI_ACTION_CREATE = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/action_create`;

// Cập nhật bảng giao việc
export const API_KPI_ACTION_UPDATE = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/action_update`;

// Xác nhận bảng giao việc
export const API_KPI_ACTION_CONFIRM = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/action_confirm`;

// Danh sách bảng giao việc
export const API_GET_REQUEST_ASSIGN_LIST = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/get_list`;
export const API_CHECK_CREATE_REQUEST_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/check_create`;
export const API_GET_REQUEST_ASSIGN_DETAIL = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/get_detail`;
export const API_DELETE_REQUEST_ASSIGN = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/action_delete`;

export const API_UPDATE_LATEST_KPI_EMPLOYEE = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/update_lastest_kpi_employee`;
export const API_FORCE_UPDATE_LATEST_KPI_EMPLOYEE = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/force_update_lastest_kpi_employee`;

// Báo cáo công việc
export const API_GET_REPORT_PERIOD_LIST = `${API_END_POINT}/v2/common/kpi.masterdata.report.period/get_list`;
export const API_UPDATE_REQUEST_KPI = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/update_request_kpi`;
export const API_GET_REPORT_LIST = `${API_END_POINT}/v2/common/kpi.report.month.main/get_list`;
export const API_GET_REPORT_DETAIL = `${API_END_POINT}/v2/common/kpi.report.month.main/get_detail`;
export const API_UPDATE_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/action_update`;
export const API_DELETE_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/action_delete`;

// Đánh giá chỉ tiêu
export const API_GET_PERFORMANCE_LIST = `${API_END_POINT}/v2/common/kpi.assessment.month.main/get_list`;
export const API_DELETE_PERFORMANCE = `${API_END_POINT}/v2/common/kpi.assessment.month.main/action_delete`;
export const API_CHECK_CREATE_PERFORMANCE = `${API_END_POINT}/v2/common/kpi.assessment.month.main/check_create`;
export const API_GET_CHILD_DEPARTMENT = `${API_END_POINT}/v2/common/kpi.assessment.month.main/get_child_department`;
export const API_GET_DETAIL_PERFORMANCE = `${API_END_POINT}/v2/common/kpi.assessment.month.main/get_detail`;
export const API_GET_PERSONAL_PERFORMANCE = `${API_END_POINT}/v2/common/kpi.assessment.month.main/get_employee_assessment`;
export const API_GET_DEPARTMENT_REPORT_SUMMARY = `${API_END_POINT}/v2/common/kpi.assessment.month.main/get_department_report_summary`;
export const API_APPLY_DEPARTMENT_REPORTS = `${API_END_POINT}/v2/common/kpi.assessment.month.main/apply_department_reports`;

export const API_ACTION_SUBMIT = `${API_END_POINT}/v2/common/kpi.assessment.month.main/action_submit`;
export const API_GET_DETAIL = `${API_END_POINT}/v2/common/kpi.assessment.month.main/get_detail`;
export const API_ACTION_APPROVE = `${API_END_POINT}/v2/common/kpi.assessment.month.main/action_approve`;
export const API_CHECK_CREATE_DEPARTMENT_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/check_create_department_report`;
export const API_CHECK_CREATE_EMPLOYEE_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/check_create_employee_report`;
export const API_UPDATE_LATEST_EMPLOYEE_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/update_lastest_kpi_assign_target`;
export const API_UPDATE_LATEST_EMPLOYEE_MONTH_MAIN = `${API_END_POINT}/v2/common/kpi.assign.employee.month.main/update_lastest_kpi_assign`;
export const API_GET_LASTEST_KPI_ASSIGN_TARGET = `${API_END_POINT}/v2/common/kpi.report.month.main/get_lastest_kpi_assign_target`;
export const API_CREATE_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/create_report`;
export const API_APPROVE_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/action_approve`;
export const API_SUBMIT_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/action_submit`;
export const API_DENY_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/action_reject`;
export const API_CANCEL_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/action_cancel`;
export const API_DOWNLOAD_WORK_REPORT = `${API_END_POINT}/v2/common/kpi.report.month.main/export_report_detail`;

export const API_UPDATE_KPI_INFO = `${API_END_POINT}/v2/common/request.request/update_kpi_info`;

// Lấy thông tin chi tiết công việc của nhân viên
export const API_GET_EMPLOYEE_WORK_DETAIL = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/get_employee_work_detail`;

// Lấy thông tin chi tiết công việc (total_job_standard và standard_percent)
export const API_GET_WORK_DETAIL_KPI = `${API_END_POINT}/v2/common/kpi.assign.target.month.main/get_work_detail`;
