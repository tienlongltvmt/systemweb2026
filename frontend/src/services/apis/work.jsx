import { axiosBodyToAPI, axiosFormDataBodyToAPI } from '@services/axiosServices';
import {
    API_CLONE_WORK,
    API_CREATE_WORK,
    API_GET_LIST_WAITING_RATE,
    API_GET_WORK_CANCEL,
    API_GET_WORK_DETAIL,
    API_GET_WORK_DETAIL_CONTENT,
    API_GET_WORK_EVALUATE,
    API_GET_WORK_REASSIGN,
    API_GET_WORK_START,
    API_INVITE_RATE_TASK,
    API_LIST_WORK_CREATED,
    API_LIST_WORK_RECEIVE,
    API_DEATAIL_REQUEST_RATING,
    API_REQUEST_REQUEST_FILE,
    API_STATISTICAL_RATING_DETAIL,
    API_UPDATE_WORK_LIST,
    API_UPDATE_WORK_RESULT,
    API_UPLOAD_FILE_WORK_RESULT,
    API_ACTION_ACTIVE,
    API_WAIT_RATE,
    API_ACTION_DONE,
    API_ACTION_CONTINUE,
    API_WORK_REFUSE,
    API_ACTION_VALIDATION,
    API_ACTION_REFUSE_DONE,
    API_SLA_REQUEST_MANAGEMENT,
    API_GET_DETAIL_SLA,
    API_HANDLE_PROPOSE_SLA,
    API_GET_PROCESS_INFO,
    API_DETAIL_APPROVED_INFO,
    API_DOWNLOAD_ATTACH_FILE,
    API_REJECT_WORK,
    API_REQUEST_REQUEST,
    API_REQUEST_REQUEST_NEW,
    API_REQUEST_REQUEST_DETAIL_NEW,
    API_REQUEST_REQUEST_DETAIL_INSPECTING,
    API_REQUEST_DEPARTMENT,
    API_GET_WORK_LIST_SUB_TASK_VERSION2,
    API_GET_LIST_FUND_CODE,
    API_GET_LIST_UPLOAD_FILE,
    API_UPDATE_PROFILE,
    API_GET_EVALUATION_OF_DEPARTMENT,
    API_GET_EVALUATION_OF_WORK,
    API_CREATE_DONE_ATTCHMENT_FILES,
    API_GET_DONE_ATTCHMENT_FILES,
    API_BYPASS_REJECTION,
    API_GET_LIST_FUND_REASON,
    API_ACTION_APPROVED_ALL,
    API_CREATE_FREQUENCE_WORK,
    API_WAIT_RATE_WF_PRIVATE,
    API_ACTION_DONE_WF_PRIVATE,
    API_GET_REQUEST_GENERAL_INFO,
    API_DETAIL_REQUEST_V2,
    API_GET_VIEW_DETAIL,
    API_GET_REQUEST_CHILD_DETAIL,
    API_GET_REQUEST_REFUND_INFO,
    API_GET_REQUEST_ATTACHMENT,
    API_GET_REQUEST_MESSAGES,
    API_GET_REQUEST_SUBTASK,
    API_GET_REQUEST_ADDITIONAL_REQUESTS,
    API_GET_REQUEST_SUBTASK_DETAIL,
    API_GET_REQUEST_OFFER_CHANGES,
    API_UPDATE_KPI_INFO
} from '@types/apiEndPoint';

export const createWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_WORK, data);
};

export const createWorkFrequenceApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_FREQUENCE_WORK, data);
};
export const cloneWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_CLONE_WORK, data);
};
export const listWorkCreatedApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_WORK_CREATED, data);
};
export const listWorkReceiveApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_WORK_RECEIVE, data);
};
export const getWorkDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_DETAIL, data);
};
export const getWorkEvaluateApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_EVALUATE, data);
};
export const getWorkDetailContentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_DETAIL_CONTENT, data);
};
export const getWorkStartApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_START, data);
};
export const getWorkAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_REASSIGN, data);
};
export const getWorkCancelApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_CANCEL, data);
};
export const updateWorkResultApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_WORK_RESULT, data);
};
export const uploadFileWorkResultApi = (data) => {
    return axiosFormDataBodyToAPI('POST', API_UPLOAD_FILE_WORK_RESULT, data);
};
export const workRefuseApi = (data) => {
    return axiosBodyToAPI('POST', API_WORK_REFUSE, data);
};
export const updateWorkListApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_WORK_LIST, data);
};
export const waitRateApi = (data) => {
    return axiosBodyToAPI('POST', API_WAIT_RATE, data);
};
export const waitRateWFPrivateApi = (data) => {
    return axiosBodyToAPI('POST', API_WAIT_RATE_WF_PRIVATE, data);
};
export const inviteRateTaskApi = (data) => {
    return axiosBodyToAPI('POST', API_INVITE_RATE_TASK, data);
};
export const getListWaitingRateApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_WAITING_RATE, data);
};
export const getStatisticalRatingDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_STATISTICAL_RATING_DETAIL, data);
};

//actions done
export const actionDoneWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_DONE, data);
};
export const actionDoneWorkWFPrivateApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_DONE_WF_PRIVATE, data);
};

//action continue
export const actionContinueWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_CONTINUE, data);
};

//actions active
export const actionActiveWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_ACTIVE, data);
};

//actions validation
export const actionValidationWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_VALIDATION, data);
};

//action refuse done
export const actionRefuseDoneWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_REFUSE_DONE, data);
};

//list sla
export const actionSlaRequestManagementApi = (data) => {
    return axiosBodyToAPI('POST', API_SLA_REQUEST_MANAGEMENT, data);
};

//detail propose sla
export const getDetailProposeSlaApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL_SLA, data);
};

//handle propose sla
export const handleProposeSlaApi = (data) => {
    return axiosBodyToAPI('POST', API_HANDLE_PROPOSE_SLA, data);
};

//handle propose sla
export const getProcessInfoApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_PROCESS_INFO, data);
};

//detail approved info
export const getDetailApprovedInfoApi = (data) => {
    return axiosBodyToAPI('POST', API_DETAIL_APPROVED_INFO, data);
};

//download file
export const downloadFileRequest = (data) => {
    return axiosBodyToAPI('POST', API_DOWNLOAD_ATTACH_FILE, data);
};

//list new subtask list

export const getListSubTaskV2 = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_LIST_SUB_TASK_VERSION2, data);
};

export const getListSubTaskNewV2 = (data) => {
    return axiosBodyToAPI('POST', API_REQUEST_REQUEST_NEW, data);
};

export const rejectWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_REJECT_WORK, data);
};

export const getRequestListDeparmentApi = (data) => {
    return axiosBodyToAPI('POST', API_REQUEST_DEPARTMENT, data);
};
export const downloadFileRequestList = (data) =>
    axiosBodyToAPI('POST', API_REQUEST_REQUEST_FILE, data);
//get work detail v2
export const getWorkDetailApiV2 = (data) => {
    return axiosBodyToAPI('POST', API_REQUEST_REQUEST, data);
};

//get work detail new v2
export const getWorkDetailNewApiV2 = (data, isCheckProfilePage) => {
    return axiosBodyToAPI(
        'POST',
        data.type === 'rating'
            ? API_DEATAIL_REQUEST_RATING
            : isCheckProfilePage
            ? API_REQUEST_REQUEST_DETAIL_INSPECTING
            : API_REQUEST_REQUEST_DETAIL_NEW,
        data
    );
};

export const getListFile = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_UPLOAD_FILE, data);
};

export const getListFundCode = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_FUND_CODE, data);
};

export const updateProfileApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_PROFILE, data);
};
export const getEvaluationByDepartment = (data) => {
    return axiosBodyToAPI('POST', API_GET_EVALUATION_OF_DEPARTMENT, data);
};
export const getListEvaluationByRequestId = (data) => {
    return axiosBodyToAPI('POST', API_GET_EVALUATION_OF_WORK, data);
};

export const createAttchmentFileDone = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_DONE_ATTCHMENT_FILES, data);
};
export const getFileDoneAttchment = (data) => {
    return axiosBodyToAPI('POST', API_GET_DONE_ATTCHMENT_FILES, data);
};
export const bypassRejectionApi = (data) => {
    return axiosBodyToAPI('POST', API_BYPASS_REJECTION, data);
};

export const getListFundReason = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_FUND_REASON, data);
};

export const apiApprovedAll = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_APPROVED_ALL, data);
};

export const apiGetRequestGeneralInfo = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_GENERAL_INFO, data);
};
export const apiGetDetailRequestV2 = (data) => {
    return axiosBodyToAPI('POST', API_DETAIL_REQUEST_V2, data);
};

export const apiGetViewDetail = (data) => {
    return axiosBodyToAPI('POST', API_GET_VIEW_DETAIL, data);
};
export const apiGetRequestChildDetail = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_CHILD_DETAIL, data);
};
export const apiGetRequestRefundInfo = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_REFUND_INFO, data);
};
export const apiGetRequestAttachment = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_ATTACHMENT, data);
};
export const apiGetRequestMessages = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_MESSAGES, data);
};

export const apiGetRequestSubTask = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_SUBTASK, data);
};

export const apiGetRequestAdditionalRequest = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_ADDITIONAL_REQUESTS, data);
};

export const apiGetRequestSubTaskDetail = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_SUBTASK_DETAIL, data);
};

export const apiGetRequestOfferChanges = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_OFFER_CHANGES, data);
};


export const apiUpdateKpiInfo = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_KPI_INFO, data);
};
