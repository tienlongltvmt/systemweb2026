import * as workTypes from '@types/work';
// create work
export const creatWork = (params, history) => ({
    type: workTypes.FETCH_CREATE_WORK,
    payload: {
        params,
    },
    history,
});

export const creatWorkSuccess = (params) => ({
    type: workTypes.FETCH_CREATE_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const creatWorkFailed = (error) => ({
    type: workTypes.FETCH_CREATE_WORK_FAILED,
    payload: {
        error,
    },
});

// create work FREQUENCE
export const creatWorkFrequence = (params, history) => ({
    type: workTypes.FETCH_CREATE_WORK_FREQUENCE,
    payload: {
        params,
    },
    history,
});

export const creatWorkFrequenceSuccess = (params) => ({
    type: workTypes.FETCH_CREATE_WORK_FREQUENCE_SUCCESS,
    payload: {
        data: params,
    },
});

export const creatWorkFrequenceFailed = (error) => ({
    type: workTypes.FETCH_CREATE_WORK_FREQUENCE_FAILED,
    payload: {
        error,
    },
});
// clone
export const cloneWork = (params, history) => ({
    type: workTypes.FETCH_CLONE_WORK,
    payload: {
        params,
    },
    history,
});

export const cloneWorkSuccess = (params) => ({
    type: workTypes.FETCH_CLONE_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const cloneWorkFailed = (error) => ({
    type: workTypes.FETCH_CLONE_WORK_FAILED,
    payload: {
        error,
    },
});
// danh sách công việc giao
export const listWorkCreated = (params, history) => ({
    type: workTypes.FETCH_LIST_WORK_CREATED,
    payload: {
        params,
    },
    history,
});

export const listWorkCreatedSuccess = (params) => ({
    type: workTypes.FETCH_LIST_WORK_CREATED_SUCCESS,
    payload: {
        data: params,
    },
});

export const listWorkCreatedFailed = (error) => ({
    type: workTypes.FETCH_LIST_WORK_CREATED_FAILED,
    payload: {
        error,
    },
});
// danh sách công việc nhận
export const listWorkReceive = (params, history) => ({
    type: workTypes.FETCH_LIST_WORK_RECEIVE,
    payload: {
        params,
    },
    history,
});

export const listWorkReceiveSuccess = (params) => ({
    type: workTypes.FETCH_LIST_WORK_RECEIVE_SUCCESS,
    payload: {
        data: params,
    },
});

export const listWorkReceiveFailed = (error) => ({
    type: workTypes.FETCH_LIST_WORK_RECEIVE_FAILED,
    payload: {
        error,
    },
});
// chi tiết công việc
export const getWorkDetail = (params, history) => ({
    type: workTypes.FETCH_WORK_DETAIL,
    payload: {
        params,
    },
    history,
});

export const getWorkDetailSuccess = (params) => ({
    type: workTypes.FETCH_WORK_DETAIL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getWorkDetailFailed = (error) => ({
    type: workTypes.FETCH_WORK_DETAIL_FAILED,
    payload: {
        error,
    },
});
// đánh giá công việc
export const workEvaluate = (params, history) => ({
    type: workTypes.FETCH_WORK_EVALUATE,
    payload: {
        params,
    },
    history,
});

export const workEvaluateSuccess = (params) => ({
    type: workTypes.FETCH_WORK_EVALUATE_SUCCESS,
    payload: {
        data: params,
    },
});

export const workEvaluateFailed = (error) => ({
    type: workTypes.FETCH_WORK_EVALUATE_FAILED,
    payload: {
        error,
    },
});
// chi tiết nội dung công việc
export const workDetailContent = (params, history) => ({
    type: workTypes.FETCH_WORK_DETAIL_CONTENT,
    payload: {
        params,
    },
    history,
});

export const workDetailContentSuccess = (params) => ({
    type: workTypes.FETCH_WORK_DETAIL_CONTENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const workDetailContentFailed = (error) => ({
    type: workTypes.FETCH_WORK_DETAIL_CONTENT_FAILED,
    payload: {
        error,
    },
});
// triển khai - tiếp nhận công việc
export const workStart = (params, history) => ({
    type: workTypes.FETCH_WORK_START,
    payload: {
        params,
    },
    history,
});

export const workStartSuccess = (params) => ({
    type: workTypes.FETCH_WORK_START_SUCCESS,
    payload: {
        data: params,
    },
});

export const workStartFailed = (error) => ({
    type: workTypes.FETCH_WORK_START_FAILED,
    payload: {
        error,
    },
});
//start no notification
export const workStartNoNotification = (params, history) => ({
    type: workTypes.FETCH_WORK_START_NO_NOTIFICATION,
    payload: {
        params,
    },
    history,
});

export const workStartNoNotificationSuccess = (params) => ({
    type: workTypes.FETCH_WORK_START_NO_NOTIFICATION_SUCCESS,
    payload: {
        data: params,
    },
});

export const workStartNoNotificationFailed = (error) => ({
    type: workTypes.FETCH_WORK_START_NO_NOTIFICATION_FAILED,
    payload: {
        error,
    },
});

// phân công lại công việc
export const workReassign = (params, history) => ({
    type: workTypes.FETCH_WORK_REASSIGN,
    payload: {
        params,
    },
    history,
});

export const workReassignSuccess = (params) => ({
    type: workTypes.FETCH_WORK_REASSIGN_SUCCESS,
    payload: {
        data: params,
    },
});

export const workReassignFailed = (error) => ({
    type: workTypes.FETCH_WORK_REASSIGN_FAILED,
    payload: {
        error,
    },
});
// hủy công việc
export const workCancel = (params, history) => ({
    type: workTypes.FETCH_WORK_CANCEL,
    payload: {
        params,
    },
    history,
});

export const workCancelSuccess = (params) => ({
    type: workTypes.FETCH_WORK_CANCEL_SUCCESS,
    payload: {
        data: params,
    },
});

export const workCancelFailed = (error) => ({
    type: workTypes.FETCH_WORK_CANCEL_FAILED,
    payload: {
        error,
    },
});
// cập nhật kết quả công việc
export const updateWorkResult = (params, history) => ({
    type: workTypes.FETCH_UPDATE_WORK_RESULT,
    payload: {
        params,
    },
    history,
});

export const updateWorkResultSuccess = (params) => ({
    type: workTypes.FETCH_UPDATE_WORK_RESULT_SUCCESS,
    payload: {
        data: params,
    },
});

export const updateWorkResultFailed = (error) => ({
    type: workTypes.FETCH_UPDATE_WORK_RESULT_FAILED,
    payload: {
        error,
    },
});
// upload file  kết quả công việc
export const uploadFileWorkResult = (params, history) => ({
    type: workTypes.FETCH_UPLOAD_FILE_WORK_RESULT,
    payload: {
        params,
    },
    history,
});

export const uploadFileWorkResultSuccess = (params) => ({
    type: workTypes.FETCH_UPLOAD_FILE_WORK_RESULT_SUCCESS,
    payload: {
        data: params,
    },
});

export const uploadFileWorkResultFailed = (error) => ({
    type: workTypes.FETCH_UPLOAD_FILE_WORK_RESULT_FAILED,
    payload: {
        error,
    },
});
// từ chối công việc
export const workRefuse = (params, history) => ({
    type: workTypes.FETCH_WORK_REFUSE,
    payload: {
        params,
    },
    history,
});

export const workRefuseSuccess = (params) => ({
    type: workTypes.FETCH_WORK_REFUSE_SUCCESS,
    payload: {
        data: params,
    },
});

export const workRefuseFailed = (error) => ({
    type: workTypes.FETCH_WORK_REFUSE_FAILED,
    payload: {
        error,
    },
});
// cập nhật danh sách yêu cầu
export const updateWorkList= (params, history) => ({
    type: workTypes.FETCH_UPDATE_WORK_LIST,
    payload: {
        params,
    },
    history,
});

export const updateWorkListSuccess = (params) => ({
    type: workTypes.FETCH_UPDATE_WORK_LIST_SUCCESS,
    payload: {
        data: params,
    },
});

export const updateWorkListFailed = (error) => ({
    type: workTypes.FETCH_UPDATE_WORK_LIST_FAILED,
    payload: {
        error,
    },
});

// hoàn thành và mời đánh giá
export const waitRate= (params, history) => ({
    type: workTypes.FETCH_WAIT_RATE,
    payload: {
        params,
    },
    history,
});

export const waitRateSuccess = (params) => ({
    type: workTypes.FETCH_WAIT_RATE_SUCCESS,
    payload: {
        data: params,
    },
});

export const waitRateFailed = (error) => ({
    type: workTypes.FETCH_WAIT_RATE_FAILED,
    payload: {
        error,
    },
});
// mời đánh giá
export const inviteRateTask= (params, history) => ({
    type: workTypes.FETCH_INVITE_RATE_TASK,
    payload: {
        params,
    },
    history,
});

export const inviteRateTaskSuccess = (params) => ({
    type: workTypes.FETCH_INVITE_RATE_TASK_SUCCESS,
    payload: {
        data: params,
    },
});

export const inviteRateTaskFailed = (error) => ({
    type: workTypes.FETCH_INVITE_RATE_TASK_FAILED,
    payload: {
        error,
    },
});


// danh sách công việc chờ đánh giá
export const getListWaitingRate= (params, history) => ({
    type: workTypes.FETCH_GET_LIST_WAITING_RATE,
    payload: {
        params,
    },
    history,
});

export const getListWaitingRateSuccess = (params) => ({
    type: workTypes.FETCH_GET_LIST_WAITING_RATE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListWaitingRateFailed = (error) => ({
    type: workTypes.FETCH_GET_LIST_WAITING_RATE_FAILED,
    payload: {
        error,
    },
});
// Lấy danh sách đánh giá chất lượng công việc
export const getStatisticalRatingDetail= (params, history) => ({
    type: workTypes.FETCH_STATISTICAL_RATING_DETAIL,
    payload: {
        params,
    },
    history,
});

export const getStatisticalRatingDetailSuccess = (params) => ({
    type: workTypes.FETCH_STATISTICAL_RATING_DETAIL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getStatisticalRatingDetailFailed = (error) => ({
    type: workTypes.FETCH_STATISTICAL_RATING_DETAIL_FAILED,
    payload: {
        error,
    },
});

//action done work
export const actionDoneWork= (params, history) => ({
    type: workTypes.FETCH_ACTION_DONE_WORK,
    payload: {
        params,
    },
    history,
});

export const actionDoneWorkSuccess = (params) => ({
    type: workTypes.FETCH_ACTION_DONE_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const actionDoneWorkFailed = (error) => ({
    type: workTypes.FETCH_ACTION_DONE_WORK_FAILED,
    payload: {
        error,
    },
});

//action continue work 
export const actionContinueWork= (params, history) => ({
    type: workTypes.FETCH_ACTION_CONTINUE_WORK,
    payload: {
        params,
    },
    history,
});

export const actionContinueWorkSuccess = (params) => ({
    type: workTypes.FETCH_ACTION_CONTINUE_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const actionContinueWorkFailed = (error) => ({
    type: workTypes.FETCH_ACTION_CONTINUE_WORK_FAILED,
    payload: {
        error,
    },
});

//action active work
export const actionActiveWork= (params, history) => ({
    type: workTypes.FETCH_ACTION_ACTIVE_WORK,
    payload: {
        params,
    },
    history,
});

export const actionActiveWorkSuccess = (params) => ({
    type: workTypes.FETCH_ACTION_ACTIVE_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const actionActiveWorkFailed = (error) => ({
    type: workTypes.FETCH_ACTION_ACTIVE_WORK_FAILED,
    payload: {
        error,
    },
});

// action validation
export const actionValidationWork= (params, history) => ({
    type: workTypes.FETCH_ACTION_VALIDATION_WORK,
    payload: {
        params,
    },
    history,
});

export const actionValidationWorkSuccess = (params) => ({
    type: workTypes.FETCH_ACTION_VALIDATION_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const actionValidationWorkFailed = (error) => ({
    type: workTypes.FETCH_ACTION_VALIDATION_WORK_FAILED,
    payload: {
        error,
    },
});

// action refuse done
export const actionRefuseDoneWork= (params, history) => ({
    type: workTypes.FETCH_ACTION_REFUSE_DONE_WORK,
    payload: {
        params,
    },
    history,
});

export const actionRefuseDoneWorkSuccess = (params) => ({
    type: workTypes.FETCH_ACTION_REFUSE_DONE_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const actionRefuseDoneWorkFailed = (error) => ({
    type: workTypes.FETCH_ACTION_REFUSE_DONE_WORK_FAILED,
    payload: {
        error,
    },
});
//list sla
export const actionSlaRequestManagement= (params, history) => ({
    type: workTypes.FETCH_SLA_REQUEST_MANAGEMENT,
    payload: {
        params,
    },
    history,
});

export const actionSlaRequestManagementSuccess = (params) => ({
    type: workTypes.FETCH_SLA_REQUEST_MANAGEMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const actionSlaRequestManagementFailed = (error) => ({
    type: workTypes.FETCH_SLA_REQUEST_MANAGEMENT_FAILED,
    payload: {
        error,
    },
});

//detail propose sla
export const getDetailProposeSla= (params, history) => ({
    type: workTypes.FETCH_DETAIL_PROPOSE_SLA,
    payload: {
        params,
    },
    history,
});

export const getDetailProposeSlaSuccess = (params) => ({
    type: workTypes.FETCH_DETAIL_PROPOSE_SLA_SUCCESS,
    payload: {
        data: params,
    },
});

export const getDetailProposeSlaFailed = (error) => ({
    type: workTypes.FETCH_DETAIL_PROPOSE_SLA_FAILED,
    payload: {
        error,
    },
});

// handle approve or refuse Sla 
export const handleProposeSla= (params, history) => ({
    type: workTypes.FETCH_HANDLE_PROPOSE_SLA,
    payload: {
        params,
    },
    history,
});

export const handleProposeSlaSuccess = (params) => ({
    type: workTypes.FETCH_HANDLE_PROPOSE_SLA_SUCCESS,
    payload: {
        data: params,
    },
});

export const handleProposeSlaFailed = (error) => ({
    type: workTypes.FETCH_HANDLE_PROPOSE_SLA_FAILED,
    payload: {
        error,
    },
});
//update worklisr local 
export const updateWorkListLocal= (params, history) => ({
    type: workTypes.UPDATE_LIST_WORK_LOCAL,
    payload: {
        params,
    },
    history,
});
//
export const getProcessInfo= (params, history) => ({
    type: workTypes.FETCH_GET_PROCESS_INFO,
    payload: {
        params,
    },
    history,
});

export const getProcessInfoSuccess = (params) => ({
    type: workTypes.FETCH_GET_PROCESS_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getProcessInfoFailed = (error) => ({
    type: workTypes.FETCH_GET_PROCESS_INFO_FAILED,
    payload: {
        error,
    },
});

//detail approved info 
export const getDetailApprovedInfo= (params, history) => ({
    type: workTypes.FETCH_DETAIL_APPROVED_INFO,
    payload: {
        params,
    },
    history,
});

export const getDetailApprovedInfoSuccess = (params) => ({
    type: workTypes.FETCH_DETAIL_APPROVED_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getDetailApprovedInfoFailed = (error) => ({
    type: workTypes.FETCH_DETAIL_APPROVED_INFO_FAILED,
    payload: {
        error,
    },
});

// get list subtask new

export const getNewListSubtask= (params, history) => ({
    type: workTypes.FETCH_WORK_LIST_SUBTASK_V2,
    payload: {
        params,
    },
    history,
});

export const getNewListSubtaskSuccess = (params) => ({
    type: workTypes.FETCH_WORK_LIST_SUBTASK_V2_SUCCESS,
    payload: {
        data: params,
    },
});

export const getNewListSubtaskFailed = (error) => ({
    type: workTypes.FETCH_WORK_LIST_SUBTASK_V2_FAILED,
    payload: {
        error,
    },
});
//
export const resetWork = (params, history) => ({
    type: workTypes.FETCH_RESET_WORK,
    payload: {
        params,
    },
    history,
});

// reject action

export const rejectWorkAction = (params) => ({
    type: workTypes.FETCH_REJECT_WORK,
    payload: {
        params,
    },
    history,
})
export const rejectWorkSuccessAction = (params) => ({
    type: workTypes.FETCH_REJECT_WORK_SUCCESS,
    payload: {
        params,
    },
    history,
})
export const rejectWorkFailedAction = (params) => ({
    type: workTypes.FETCH_REJECT_WORK_FAILED,
    payload: {
        params,
    },
    history,
})


//get work detail v2
export const getWorkDetailV2 = (params, history) => ({
    type: workTypes.FETCH_WORK_DETAIL_V2,
    payload: {
        params,
    },
    history,
});

//get work detail v2
export const getWorkDetailNewV2 = (params, history) => ({
    type: workTypes.FETCH_WORK_DETAIL_NEW_V2,
    payload: {
        params,
    },
    history,
});

export const getWorkDetailSuccessV2 = (params) => ({
    type: workTypes.FETCH_WORK_DETAIL_SUCCESS_V2,
    payload: {
        data: params,
    },
});

export const getWorkDetailSuccessNewV2 = (params) => ({
    type: workTypes.FETCH_WORK_DETAIL_SUCCESS_NEW_V2,
    payload: {
        data: params,
    },
});

export const getWorkDetailFailedV2 = (error) => ({
    type: workTypes.FETCH_WORK_DETAIL_FAILED_V2,
    payload: {
        error,
    },
});

export const getWorkDetailFailedNewV2 = (error) => ({
    type: workTypes.FETCH_WORK_DETAIL_FAILED_NEW_V2,
    payload: {
        error,
    },
});

export const getRequestDeparmentAction = (params)=>(
    {
        type: workTypes.FETCH_REQUEST_DEPARTMENT,
        payload: {
            params,
        },
        history,
    }
)
export const getRequestDeparmentActionSuccess = (params)=>(
    {
        type: workTypes.FETCH_REQUEST_DEPARTMENT_SUCCESS,
        payload: {
            params,
        },
        history,
    }
)
export const getRequestDeparmentActionFailed = (params)=>(
    {
        type: workTypes.FETCH_REQUEST_DEPARTMENT_FAILED,
        payload: {
            params,
        },
        history,
    }
)


export const getAttchmentFiles  = (params) =>(
    {
        type: workTypes.FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD,
        payload: {
            params,
        },
        history,
    }
)

export const getAttchmentFilesSuccess  = (params) =>(
    {
        type: workTypes.FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD_SUCCESS,
        payload: {
            data:params,
        },
        history,
    }
)


export const getAttchmentFilesFailed = (params) =>(
    {
        type: workTypes.FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD_FAILED,
        payload: {
            params,
        },
        history,
    }
)

export const actionGetListFundCode = (params) => ({
    type:workTypes.FETCH_ACTION_GET_LIST_FUND,
    payload:{
        params,
    },
    history
})


export const actionGetListFundCodeSuccess = (params) => ({
    type:workTypes.FETCH_ACTION_GET_LIST_FUND_SUCCESS,
    payload:{
        data:params
    },
    history
})

export const actionGetListFundCodeFailed = (error) => ({
    type:workTypes.FETCH_ACTION_GET_LIST_FUND_FAILED,
    payload:{
        error
    },
    history
})


export const actionResetFile = (params) =>({
    type:workTypes.FECTH_RESET_FILES,
    payload:{
        params,
    },
    history,
})


export const actionSearchListFundCode = params =>({
    type:workTypes.FETCH_ACTION_SEARCH_LIST_FUND_CODE,
    payload:{
        params,
    },
    history
})

export const actionSearchListFundCodeSuccess = params => ({
    type:workTypes.FETCH_ACTION_SEARCH_LIST_FUND_CODE_SUCCESS,
    payload:{
        data:params,
    },
    history
})

export const actionSearchListFundCodeFailed = error => ({
    type:workTypes.FETCH_ACTION_SEARCH_LIST_FUND_CODE_FAILED,
    payload:{
        error,
    },
    history
})

export const actionResetListFundCode = (params)=>({
    type:workTypes.FETCH_RESET_LIST_FUND_CODE,
    payload:{
        params,
    },
    history
})


export const actionUpdateProfile = (params) =>({
    type:workTypes.FETCH_UPDATE_PROFILE,
    payload:{
        params,
    }
}) 
export const actionUpdateProfileSuccess = (params) =>({
    type:workTypes.FETCH_UPDATE_PROFILE_SUCCESS,
    payload:{
        data:params,
    }
}) 
export const actionUpdateProfileFailed = (error) =>({
    type:workTypes.FETCH_UPDATE_PROFILE_FAILED,
    payload:{
        error,
    }
}) 

export const actionAddContentProfile = params =>({
    type:workTypes.FETCH_ADD_CONTENT_PROFILE,
    payload:{
        data:params,
    }
})


export const actionResetContentProfile = params =>({
    type:workTypes.FETCH_RESET_CONTENT_PROFILE,
    payload:{
        params
    }
})

export const actionGetEvalutionByDepartment = (params) =>({
    type:workTypes.FETCH_GET_EVALUATION_DEPARTMENT,
    payload:{
        params,
    },
})

export const actionGetEvalutionByDepartmentSuccess = (params) =>({
    type:workTypes.FETCH_GET_EVALUATION_DEPARTMENT_SUCCESS,
    payload:{
        data:params,
    },
})

export const actionGetEvalutionByDepartmentFailed = (error) =>({
    type:workTypes.FETCH_GET_EVALUATION_DEPARTMENT_FAILED,
    payload:{
        error,
    },
})

export const actionGetEvalutionByRequestId = (params) =>({
    type:workTypes.FETCH_GET_EVALUATION_BY_REQUEST_ID,
    payload:{
        params,
    },
})

export const actionGetEvalutionByRequestIdSuccess = (params) =>({
    type:workTypes.FETCH_GET_EVALUATION_BY_REQUEST_ID_SUCCESS,
    payload:{
        data:params,
    },
})

export const actionGetEvalutionByRequestIdFailed = (error) =>({
    type:workTypes.FETCH_GET_EVALUATION_BY_REQUEST_ID_FAILED,
    payload:{
        error,
    },
})



export const actionCreateDoneFileAttachment = (params) =>({
    type:workTypes.FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES,
    payload:{
        params,
    },
})

export const actionCreateDoneFileAttachmentSuccess = (params) =>({
    type:workTypes.FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES_SUCCESS,
    payload:{
        data:params,
    },
})

export const actionCreateDoneFileAttachmentFailed = (error) =>({
    type:workTypes.FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES_FAILED,
    payload:{
        error,
    },
})

export const actionGetListFileAttchmentDone = (params) =>({
    type:workTypes.FETCH_ACTION_GET_DONE_ATTCHMENT_FILES,
    payload:{
        params,
    },
})

export const actionGetListFileAttchmentDoneSuccess = (params) =>({
    type:workTypes.FETCH_ACTION_GET_DONE_ATTCHMENT_FILES_SUCCESS,
    payload:{
        data:params,
    },
})

export const actionGetListFileAttchmentDoneFailed = (error) =>({
    type:workTypes.FETCH_ACTION_GET_DONE_ATTCHMENT_FILES_FAILED,
    payload:{
        error,
    },
})

export const actionGetParent = (params)=>({
    type:workTypes.FETCH_GET_PARENT_DETAIL,
    payload:{
        params,
    },
})
export const actionGetParentSuccess = (params)=>({
    type:workTypes.FETCH_GET_PARENT_DETAIL_SUCCESS,
    payload:{
        data:params,
    },
})
export const actionGetParentFailed = (error)=>({
    type:workTypes.FETCH_GET_PARENT_DETAIL_FAILED,
    payload:{
        error,
    },
})

export const actionBypassRejection = params =>({
    type:workTypes.FETCH_BYPASS_REJECTION,
    payload:{
        params,
    }
});

export const actionBypassRejectionSuccess = params =>({
    type:workTypes.FETCH_BYPASS_REJECTION_SUCCESS,
    payload:{
        data:params,
    }
});

export const actionBypassRejectionFailed = error =>({
    type:workTypes.FETCH_BYPASS_REJECTION_FAILED,
    payload:{
        error:error,
    }
});
export const actionResetListDepartmentEvalution = params =>({
    type:workTypes.FECTH_RESET_REQUEST_DEPARTMENT,
    payload:{
        params,
    }
})

export const actionResetParentDetail = params =>({
    type:workTypes.FETCH_RESET_PARENT_DETAIL,
    payload:{
        params
    }
})

export const actionGetListFundReason = params =>({
    type:workTypes.FETCH_GET_LIST_FUND_REASON,
    payload:{
        params,
    }
})
export const actionGetListFundReasonSuccess = params =>({
    type:workTypes.FETCH_GET_LIST_FUND_REASON_SUCCESS,
    payload:{
        data:params,
    }
})
export const actionGetListFundReasonFailed = error =>({
    type:workTypes.FETCH_GET_LIST_FUND_REASON_FAILED,
    payload:{
        error:error,
    }
})


export const actionSearchingListFundSeason = params =>({
    type:workTypes.FETCH_SEARCHING_LIST_FUND_REASON,
    payload:{
        params,
    }
})

export const actionSearchingListFundSeasonSuccess = params =>({
    type:workTypes.FETCH_SEARCHING_LIST_FUND_REASON_SUCESS,
    payload:{
        data:params,
    }
})

export const actionSearchingListFundSeasonFailed = error =>({
    type:workTypes.FETCH_SEARCHING_LIST_FUND_REASON_FAILED,
    payload:{
        error:error,
    }
})

export const actionResetListFundReasonSearch = params =>({
    type:workTypes.FETCH_RESET_LIST_FUND_REASON,
    payload:{
        params
    }
})

export const actionApprovedAll = params =>({
    type:workTypes.FETCH_ACTION_APPROVED_ALL,
    payload:{
        params
    }
})


export const actionApprovedAllSuccess = params =>({
    type:workTypes.FETCH_ACTION_APPROVED_ALL_SUCCESS,
    payload:{
        data:params,
    }
})

export const actionApprovedAllFailed = error =>({
    type:workTypes.FETCH_ACTION_APPROVED_ALL_FAILED,
    payload:{
        error:error,
    }
})

export const actionResetWorkStart = payload =>({
    type:workTypes.FETCH_RESET_WORK_START,
    payload:{
        payload,
    }
})