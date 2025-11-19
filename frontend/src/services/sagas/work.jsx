import { fetchError } from '@actions/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { MESSAGE_DFFAULT } from '@constants/mesage';
import _ from 'lodash';

import {
    cloneWorkFailed,
    cloneWorkSuccess,
    creatWorkFailed,
    creatWorkSuccess,
    getListWaitingRateFailed,
    getListWaitingRateSuccess,
    getStatisticalRatingDetailFailed,
    getStatisticalRatingDetailSuccess,
    getWorkDetailFailed,
    getWorkDetailSuccess,
    listWorkCreatedFailed,
    listWorkCreatedSuccess,
    listWorkReceiveFailed,
    listWorkReceiveSuccess,
    updateWorkListFailed,
    updateWorkListSuccess,
    updateWorkResultFailed,
    updateWorkResultSuccess,
    uploadFileWorkResultFailed,
    uploadFileWorkResultSuccess,
    waitRateFailed,
    waitRateSuccess,
    workCancelFailed,
    workCancelSuccess,
    workDetailContentFailed,
    workDetailContentSuccess,
    workEvaluateFailed,
    workEvaluateSuccess,
    workReassignFailed,
    workReassignSuccess,
    workRefuseFailed,
    workRefuseSuccess,
    workStartFailed,
    workStartSuccess,
    inviteRateTaskFailed,
    inviteRateTaskSuccess,
    actionDoneWorkSuccess,
    actionDoneWorkFailed,
    actionContinueWorkSuccess,
    actionContinueWorkFailed,
    actionActiveWorkSuccess,
    actionActiveWorkFailed,
    actionValidationWorkSuccess,
    actionValidationWorkFailed,
    actionRefuseDoneWorkSuccess,
    actionRefuseDoneWorkFailed,
    actionSlaRequestManagementSuccess,
    actionSlaRequestManagementFailed,
    getDetailProposeSlaSuccess,
    getDetailProposeSlaFailed,
    handleProposeSlaSuccess,
    handleProposeSlaFailed,
    getProcessInfoSuccess,
    getProcessInfoFailed,
    getDetailApprovedInfoSuccess,
    getDetailApprovedInfoFailed,
    workStartNoNotificationSuccess,
    workStartNoNotificationFailed,
    logOutUserSuccess,
    logOutUserFailed,
    deleteTokenAzureSuccess,
    deleteTokenAzureFailed,
    getNewListSubtaskFailed,
    getNewListSubtaskSuccess,
    rejectWorkSuccessAction,
    rejectWorkFailedAction,
    getWorkDetailSuccessV2,
    getWorkDetailFailedV2,
    getWorkDetailSuccessNewV2,
    getWorkDetailFailedNewV2,
    getRequestDeparmentActionSuccess,
    getRequestDeparmentActionFailed,
    getAttchmentFilesSuccess,
    getAttchmentFilesFailed,
    actionGetListFundCodeSuccess,
    actionGetListFundCodeFailed,
    actionSearchListFundCodeFailed,
    actionSearchListFundCodeSuccess,
    actionUpdateProfileSuccess,
    actionUpdateProfileFailed,
    actionGetEvalutionByDepartmentSuccess,
    actionGetEvalutionByDepartmentFailed,
    actionGetEvalutionByRequestIdFailed,
    actionGetEvalutionByRequestIdSuccess,
    actionCreateDoneFileAttachmentSuccess,
    actionCreateDoneFileAttachmentFailed,
    actionGetListFileAttchmentDoneSuccess,
    actionGetListFileAttchmentDoneFailed,
    actionGetParentSuccess,
    actionGetParentFailed,
    actionBypassRejectionSuccess,
    actionBypassRejectionFailed,
    actionGetListFundReasonSuccess,
    actionGetListFundReasonFailed,
    actionSearchingListFundSeasonSuccess,
    actionSearchingListFundSeasonFailed,
    actionApprovedAllSuccess,
    actionApprovedAllFailed,
} from '@services/actions/work';
import {
    cloneWorkApi,
    createWorkApi,
    getWorkDetailApi,
    listWorkCreatedApi,
    listWorkReceiveApi,
    getWorkEvaluateApi,
    getWorkDetailContentApi,
    getWorkStartApi,
    getWorkAssignApi,
    updateWorkResultApi,
    getWorkCancelApi,
    uploadFileWorkResultApi,
    workRefuseApi,
    updateWorkListApi,
    waitRateApi,
    getListWaitingRateApi,
    getDetailProposeSlaApi,
    handleProposeSlaApi,
    inviteRateTaskApi,
    actionDoneWorkApi,
    actionContinueWorkApi,
    actionActiveWorkApi,
    actionValidationWorkApi,
    actionRefuseDoneWorkApi,
    getStatisticalRatingDetailApi,
    actionSlaRequestManagementApi,
    getProcessInfoApi,
    getDetailApprovedInfoApi,
    logOutApi,
    deleteTokenApi,
    rejectWorkApi,
    getWorkDetailApiV2,
    getWorkDetailNewApiV2,
    getListSubTaskV2,
    getListSubTaskNewV2,
    getRequestListDeparmentApi,
    getListFile,
    getListFundCode,
    updateProfileApi,
    getEvaluationByDepartment,
    getListEvaluationByRequestId,
    getFileDoneAttchment,
    createAttchmentFileDone,
    bypassRejectionApi,
    getListFundReason,
    apiApprovedAll,
    createWorkFrequenceApi,
} from '@services/apis/work';
import {
    FETCH_CLONE_WORK,
    FETCH_CREATE_WORK,
    FETCH_GET_LIST_WAITING_RATE,
    FETCH_LIST_WORK_CREATED,
    FETCH_LIST_WORK_RECEIVE,
    FETCH_STATISTICAL_RATING_DETAIL,
    FETCH_UPDATE_WORK_LIST,
    FETCH_UPDATE_WORK_RESULT,
    FETCH_UPLOAD_FILE_WORK_RESULT,
    FETCH_WAIT_RATE,
    FETCH_WORK_CANCEL,
    FETCH_WORK_DETAIL,
    FETCH_WORK_DETAIL_CONTENT,
    FETCH_WORK_EVALUATE,
    FETCH_WORK_REASSIGN,
    FETCH_WORK_REFUSE,
    FETCH_INVITE_RATE_TASK,
    FETCH_ACTION_DONE_WORK,
    FETCH_ACTION_CONTINUE_WORK,
    FETCH_ACTION_ACTIVE_WORK,
    FETCH_WORK_START,
    FETCH_WORK_START_NO_NOTIFICATION,
    FETCH_ACTION_VALIDATION_WORK,
    FETCH_ACTION_REFUSE_DONE_WORK,
    FETCH_SLA_REQUEST_MANAGEMENT,
    FETCH_DETAIL_PROPOSE_SLA,
    FETCH_HANDLE_PROPOSE_SLA,
    FETCH_GET_PROCESS_INFO,
    FETCH_DETAIL_APPROVED_INFO,
    FETCH_REJECT_WORK,
    FETCH_WORK_DETAIL_V2,
    FETCH_WORK_DETAIL_NEW_V2,
    FETCH_ACTION_GET_LIST_FUND,
    FETCH_ACTION_SEARCH_LIST_FUND_CODE,
    FETCH_UPDATE_PROFILE,
    FETCH_REQUEST_DEPARTMENT,
    FETCH_WORK_LIST_SUBTASK_V2,
    FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD,
    FETCH_GET_EVALUATION_DEPARTMENT,
    FETCH_GET_EVALUATION_BY_REQUEST_ID,
    FETCH_ACTION_GET_DONE_ATTCHMENT_FILES,
    FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES,
    FETCH_GET_PARENT_DETAIL,
    FETCH_BYPASS_REJECTION,
    FETCH_GET_LIST_FUND_REASON,
    FETCH_SEARCHING_LIST_FUND_REASON,
    FETCH_ACTION_APPROVED_ALL,
    FETCH_CREATE_WORK_FREQUENCE,
} from '@services/types/work';
import { call, put, takeLatest } from 'redux-saga/effects';

function* actionCreateWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const clonedVal = _.cloneDeep(params);
        if(params.callback){
            delete params.callback;
        }
        
        const callback = clonedVal?.callback;

        const response = yield call(createWorkApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
          if (data && data?.result?.RESULT === 'SUCCESS') {
                //if(params.start !== 'start'){
                callback && callback(data?.result?.request_id);
                // toastSuccess(data?.result?.MESSAGE || 'Tạo mới thành công');
                //}
                yield put(creatWorkSuccess(data?.result));
            } else {
                //if(params.start !== 'start'){
                toastFail(data?.result?.MESSAGE || 'Tạo mới không thành công');
                //}
                yield put(creatWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            if (params.start !== 'start') {
                toastFail(data?.result?.MESSAGE || 'Tạo mới không thành công');
            }
            yield put(creatWorkFailed(data?.error?.message || 'Tạo mới không thành công'));
        }
    } catch (error) {
        toastFail(error);
        yield put(creatWorkFailed(error));
        yield put(fetchError(error));
    }
}

function* actionCreatefrequenceWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(createWorkFrequenceApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE || 'Tạo mới thành công');
                yield put(creatWorkSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE || 'Tạo mới không thành công');
                yield put(creatWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.error?.message || 'Tạo mới không thành công');
            yield put(creatWorkFailed(data?.error?.message || 'Tạo mới không thành công'));
        }
    } catch (error) {
        toastFail(error);
        yield put(creatWorkFailed(error));
        yield put(fetchError(error));
    }
}
function* actionCloneWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(cloneWorkApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Lấy thông tin thành công');
                yield put(cloneWorkSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE || MESSAGE_DFFAULT.FAILED.Work.CloneWork);
                yield put(cloneWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.error?.message || MESSAGE_DFFAULT.FAILED.Work.CloneWork);
            yield put(cloneWorkFailed(data?.error?.message));
        }
    } catch (error) {
        toastFail(error || MESSAGE_DFFAULT.FAILED.Work.CloneWork);
        yield put(cloneWorkFailed(error));
        yield put(fetchError(error));
    }
}
function* actionListWorkCreated(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listWorkCreatedApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(listWorkCreatedSuccess(data?.result));
            } else {
                yield put(listWorkCreatedFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(listWorkCreatedFailed(data?.result));
        }
    } catch (error) {
        yield put(listWorkCreatedFailed(error));
        yield put(fetchError(error));
    }
}
function* actionListWorkReceive(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listWorkReceiveApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(listWorkReceiveSuccess(data?.result));
            } else {
                yield put(listWorkReceiveFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(listWorkReceiveFailed(data?.result));
        }
    } catch (error) {
        yield put(listWorkReceiveFailed(error));
        yield put(fetchError(error));
    }
}
function* actionWorkDetail(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getWorkDetailApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getWorkDetailSuccess(data?.result));
            } else {
                yield put(getWorkDetailFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getWorkDetailFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(getWorkDetailFailed(error));
        yield put(fetchError(error));
    }
}
function* actionWorkDetailV2(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getWorkDetailApiV2, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getWorkDetailSuccessV2(data?.result));
            } else {
                yield put(getWorkDetailFailedV2(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getWorkDetailFailedV2(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(getWorkDetailFailedV2(error));
        yield put(fetchError(error));
    }
}

function* actionWorkDetailNewV2(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getWorkDetailNewApiV2, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getWorkDetailSuccessNewV2(data?.result));
            } else {
                yield put(getWorkDetailFailedNewV2(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            // !!!!! remember to revert.
            yield put(getWorkDetailFailedNewV2(data?.result));
            // yield put(getWorkDetailSuccessNewV2(dataRequestDetailFake?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(getWorkDetailFailedNewV2(error));
        yield put(fetchError(error));
    }
}

function* actionWorkEvaluate(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getWorkEvaluateApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE);
                yield put(workEvaluateSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE);
                yield put(workEvaluateFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.result?.MESSAGE);
            yield put(workEvaluateFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(workEvaluateFailed(error));
        yield put(fetchError(error));
    }
}
function* actionWorkDetailContent(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getWorkDetailContentApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(workDetailContentSuccess(data?.result));
            } else {
                yield put(workDetailContentFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(workDetailContentFailed(data?.result));
        }
    } catch (error) {
        yield put(workDetailContentFailed(error));
        yield put(fetchError(error));
    }
}
function* actionWorkStart(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getWorkStartApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(workStartSuccess(data?.result));
            } else {
                yield put(workStartFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(workStartFailed(data?.result));
        }
    } catch (error) {
        yield put(workStartFailed(error));
        yield put(fetchError(error));
    }
}

//action start work no  notification
function* actionWorkStartNoNotification(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getWorkStartApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(workStartNoNotificationSuccess(data?.result));
            } else {
                yield put(workStartNoNotificationFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(workStartNoNotificationFailed(data?.result));
        }
    } catch (error) {
        yield put(workStartNoNotificationFailed(error));
        yield put(fetchError(error));
    }
}
//

function* actionWorkReassign(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const newParams = _.cloneDeep(params);
        
        if(params.callback){
            delete params.callback;
        }

        const response = yield call(getWorkAssignApi, params);

        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                newParams.callback && newParams.callback();
                toastSuccess(data?.result?.MESSAGE);
                yield put(workReassignSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE || 'Phân công lại không thành công');
                yield put(workReassignFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.result?.MESSAGE || 'Phân công lại không thành công');
            yield put(workReassignFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(workReassignFailed(error));
        yield put(fetchError(error));
    }
}
function* actionWorkCancel(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getWorkCancelApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(workCancelSuccess(data?.result));
            } else {
                yield put(workCancelFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(workCancelFailed(data?.result));
        }
    } catch (error) {
        yield put(workCancelFailed(error));
        yield put(fetchError(error));
    }
}
function* actionUpdateWorkResult(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(updateWorkResultApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE);
                yield put(updateWorkResultSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE);
                yield put(updateWorkResultFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(updateWorkResultFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(updateWorkResultFailed(error));
        yield put(fetchError(error));
    }
}
function* actionUploadFileWorkResult(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(uploadFileWorkResultApi, params);

        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(uploadFileWorkResultSuccess(data?.result));
            } else {
                yield put(uploadFileWorkResultFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(uploadFileWorkResultFailed(data?.result));
        }
    } catch (error) {
        yield put(uploadFileWorkResultFailed(error));
        yield put(fetchError(error));
    }
}
function* actionWorkRefuse(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(workRefuseApi, params);
        const { status, data } = response;

        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE);
                yield put(workRefuseSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE);
                yield put(workRefuseFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.result?.MESSAGE);
            yield put(workRefuseFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(workRefuseFailed(error));
        yield put(fetchError(error));
    }
}
function* actionUpdateWorkList(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(updateWorkListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(updateWorkListSuccess(data?.result));
            } else {
                yield put(updateWorkListFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(updateWorkListFailed(data?.result));
        }
    } catch (error) {
        yield put(updateWorkListFailed(error));
        yield put(fetchError(error));
    }
}
function* actionWaitRate(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(waitRateApi, params);
        const { status, data } = response;

        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(waitRateSuccess(data?.result));
            } else {
                yield put(waitRateFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(waitRateFailed(data?.result));
        }
    } catch (error) {
        yield put(waitRateFailed(error));
        yield put(fetchError(error));
    }
}
function* actionInviteRateTask(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(inviteRateTaskApi, params);
        const { status, data } = response;

        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE);
                yield put(inviteRateTaskSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE);
                yield put(inviteRateTaskFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(inviteRateTaskFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(inviteRateTaskFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetListWaitingRate(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListWaitingRateApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getListWaitingRateSuccess(data?.result));
            } else {
                yield put(getListWaitingRateFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getListWaitingRateFailed(data?.result));
        }
    } catch (error) {
        yield put(getListWaitingRateFailed(error));
        yield put(fetchError(error));
    }
}
function* actionStatisticalRatingDetail(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getStatisticalRatingDetailApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getStatisticalRatingDetailSuccess(data?.result));
            } else {
                yield put(getStatisticalRatingDetailFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getStatisticalRatingDetailFailed(data?.result));
        }
    } catch (error) {
        yield put(getStatisticalRatingDetailFailed(error));
        yield put(fetchError(error));
    }
}

//action done
function* actionDoneWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(actionDoneWorkApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE);
                yield put(actionDoneWorkSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE);
                yield put(actionDoneWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(actionDoneWorkFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(actionDoneWorkFailed(error));
        yield put(fetchError(error));
    }
}

//action continue
function* actionContinueWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(actionContinueWorkApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionContinueWorkSuccess(data?.result));
            } else {
                yield put(actionContinueWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionContinueWorkFailed(data?.result));
        }
    } catch (error) {
        yield put(actionContinueWorkFailed(error));
        yield put(fetchError(error));
    }
}

//action active
function* actionActiveWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(actionActiveWorkApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionActiveWorkSuccess(data?.result));
            } else {
                yield put(actionActiveWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionActiveWorkFailed(data?.result));
        }
    } catch (error) {
        yield put(actionActiveWorkFailed(error));
        yield put(fetchError(error));
    }
}
//action validation
function* actionValidationWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(actionValidationWorkApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionValidationWorkSuccess(data?.result));
            } else {
                yield put(actionValidationWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionValidationWorkFailed(data?.result));
        }
    } catch (error) {
        yield put(actionValidationWorkFailed(error));
        yield put(fetchError(error));
    }
}

// action réue done
function* actionRefuseDoneWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(actionRefuseDoneWorkApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionRefuseDoneWorkSuccess(data?.result));
            } else {
                yield put(actionRefuseDoneWorkFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionRefuseDoneWorkFailed(data?.result));
        }
    } catch (error) {
        yield put(actionRefuseDoneWorkFailed(error));
        yield put(fetchError(error));
    }
}
//list sla
function* actionSlaRequestManagement(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(actionSlaRequestManagementApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionSlaRequestManagementSuccess(data?.result));
            } else {
                yield put(actionSlaRequestManagementFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionSlaRequestManagementFailed(data?.result));
        }
    } catch (error) {
        yield put(actionSlaRequestManagementFailed(error));
        yield put(fetchError(error));
    }
}

//detail propose sla
function* getDetailProposeSla(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getDetailProposeSlaApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getDetailProposeSlaSuccess(data?.result));
            } else {
                yield put(getDetailProposeSlaFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getDetailProposeSlaFailed(data?.result));
        }
    } catch (error) {
        yield put(getDetailProposeSlaFailed(error));
        yield put(fetchError(error));
    }
}

// handle propose sla
function* handleSlaPropose(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(handleProposeSlaApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(handleProposeSlaSuccess(data?.result));
            } else {
                yield put(handleProposeSlaFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(handleProposeSlaFailed(data?.result));
        }
    } catch (error) {
        yield put(handleProposeSlaFailed(error));
        yield put(fetchError(error));
    }
}
//

//lấy thông tin tiến độ
function* actionGetProcessInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getProcessInfoApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                // toastSuccess(data?.result?.MESSAGE);
                yield put(getProcessInfoSuccess(data?.result));
            } else {
                // toastFail(data?.result?.MESSAGE);
                yield put(getProcessInfoFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(getProcessInfoFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(getProcessInfoFailed(error));
        yield put(fetchError(error));
    }
}

//detail approved info
function* actionGetDetailApprovedInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getDetailApprovedInfoApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                // toastSuccess(data?.result?.MESSAGE);
                yield put(getDetailApprovedInfoSuccess(data?.result));
            } else {
                // toastFail(data?.result?.MESSAGE);
                yield put(getDetailApprovedInfoFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            // toastFail(data?.error?.message);
            yield put(getDetailApprovedInfoFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(getDetailApprovedInfoFailed(error));
        yield put(fetchError(error));
    }
}
// action get list new subtask
function* actionGetNewListSubTask(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListSubTaskNewV2, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                // toastSuccess(data?.result?.MESSAGE);
                yield put(getNewListSubtaskSuccess(data?.result));
                // yield put(getNewListSubtaskSuccess(dataFake.result));
            } else {
                // toastFail(data?.result?.MESSAGE);
                yield put(getNewListSubtaskFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            // toastFail(data?.error?.message);
            yield put(getNewListSubtaskFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(getNewListSubtaskFailed(error));
        yield put(fetchError(error));
    }
}

//reject work
function* actionRejectWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(rejectWorkApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Từ chối thành công');
                yield put(rejectWorkSuccessAction(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Từ chối thất bại');
                yield put(rejectWorkFailedAction(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Từ chối thất bại');
            yield put(rejectWorkFailedAction(data?.result));
        }
    } catch (error) {
        toastFail(error ? error : 'Từ chối thất bại');
        yield put(rejectWorkFailedAction(error));
        yield put(fetchError(error));
    }
}

function* actionGetListRequestDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getRequestListDeparmentApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getRequestDeparmentActionSuccess(data?.result));
            } else {
                yield put(getRequestDeparmentActionFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getRequestDeparmentActionFailed(data?.result));
        }
    } catch (error) {
        yield put(getRequestDeparmentActionFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListAttchmentFiles(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListFile, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(getAttchmentFilesSuccess(data?.result));
            } else {
                yield put(getRequestDeparmentActionFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getAttchmentFilesFailed(data?.result));
        }
    } catch (error) {
        yield put(getAttchmentFilesFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListFundCodeSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListFundCode, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionGetListFundCodeSuccess(data?.result));
            } else {
                yield put(actionGetListFundCodeFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionGetListFundCodeFailed(data?.result));
        }
    } catch (error) {
        yield put(actionGetListFundCodeFailed(error));
    }
}
// get đánh giá theo department_id
function* actionGetEvalutionByDepartmentSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getEvaluationByDepartment, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionGetEvalutionByDepartmentSuccess(data?.result));
            } else {
                yield put(actionGetEvalutionByDepartmentFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionGetEvalutionByDepartmentFailed(data?.result));
        }
    } catch (error) {
        yield put(actionGetEvalutionByDepartmentFailed(error));
        yield put(fetchError(error));
    }
}

function* actionSearchListFundCodeSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListFundCode, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionSearchListFundCodeSuccess(data?.result));
            } else {
                yield put(actionSearchListFundCodeFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionSearchListFundCodeFailed(data?.result));
        }
    } catch (error) {
        yield put(actionSearchListFundCodeFailed(error));
    }
}
function* actionGetListEvalutionByRequestIdSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListEvaluationByRequestId, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionGetEvalutionByRequestIdSuccess(data?.result));
            } else {
                yield put(actionGetEvalutionByRequestIdFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionGetEvalutionByRequestIdFailed(data?.result));
        }
    } catch (error) {
        yield put(actionGetEvalutionByRequestIdFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUpdateProfile(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(updateProfileApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(
                    data?.result?.MESSAGE
                        ? data?.result?.MESSAGE
                        : !params?.request_id
                        ? 'Tạo mới thành công'
                        : 'Lưu thành công'
                );
                yield put(actionUpdateProfileSuccess(data.result));
            } else {
                toastFail(
                    data?.result?.MESSAGE
                        ? data?.result?.MESSAGE
                        : !params?.request_id
                        ? 'Tạo mới không thành công'
                        : 'Lưu không thành công'
                );
                yield put(actionUpdateProfileFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(
                data?.result?.MESSAGE
                    ? data?.result?.MESSAGE
                    : !params?.request_id
                    ? 'Tạo mới không thành công'
                    : 'Lưu không thành công'
            );
            yield put(actionUpdateProfileFailed(data?.result || 'error'));
        }
    } catch (error) {
        toastFail(
            data?.error?.data?.message || !params?.request_id
                ? 'Tạo mới không thành công'
                : 'Lưu không thành công'
        );
        yield put(actionUpdateProfileFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListFilesDoneAttchment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getFileDoneAttchment, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionGetListFileAttchmentDoneSuccess(data?.result));
            } else {
                yield put(actionGetListFileAttchmentDoneFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionGetListFileAttchmentDoneFailed(data?.result));
        }
    } catch (error) {
        yield put(actionGetListFileAttchmentDoneFailed(error));
        yield put(fetchError(error));
    }
}
function* actionCreateDoneAttchmentFile(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(createAttchmentFileDone, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(actionCreateDoneFileAttachmentSuccess(data?.result));
            } else {
                yield put(actionCreateDoneFileAttachmentFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(actionCreateDoneFileAttachmentFailed(data?.result));
        }
    } catch (error) {
        yield put(actionCreateDoneFileAttachmentFailed(error));
        yield put(fetchError(error));
    }
}

// get parent detail by id
function* actionGetParentDetailById(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        console.log('actionGetParentDetailById', params);
        const response = yield call(getListSubTaskV2, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                // toastSuccess(data?.result?.MESSAGE);
                yield put(actionGetParentSuccess(data?.result));
            } else {
                // toastFail(data?.result?.MESSAGE);
                yield put(actionGetParentFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            // toastFail(data?.error?.message);
            yield put(actionGetParentFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(actionGetParentFailed(error));
        yield put(fetchError(error));
    }
}

function* actionBypassRejectionSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(bypassRejectionApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(
                    data?.result?.MESSAGE
                        ? data?.result?.MESSAGE
                        : !params?.request_id
                        ? 'Trình vượt cấp thành công'
                        : 'Trình vượt cấp thành công'
                );
                yield put(actionBypassRejectionSuccess(data.result));
            } else {
                toastFail(
                    data?.result?.MESSAGE
                        ? data?.result?.MESSAGE
                        : !params?.request_id
                        ? 'Trình vượt cấp không thành công'
                        : 'Trình vượt cấp không thành công'
                );
                yield put(actionBypassRejectionFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(
                data?.result?.MESSAGE
                    ? data?.result?.MESSAGE
                    : !params?.request_id
                    ? 'Trình vượt cấp không thành công'
                    : 'Trình vượt cấp không thành công'
            );
            yield put(actionBypassRejectionFailed(data?.result || 'error'));
        }
    } catch (error) {
        toastFail(
            data?.error?.data?.message || !params?.request_id
                ? 'Trình vượt cấp không thành công'
                : 'Trình vượt cấp không thành công'
        );
        yield put(actionBypassRejectionFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListFundReasonSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListFundReason, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                // toastSuccess(data?.result?.MESSAGE);
                yield put(actionGetListFundReasonSuccess(data?.result));
            } else {
                // toastFail(data?.result?.MESSAGE);
                yield put(actionGetListFundReasonFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            // toastFail(data?.error?.message);
            yield put(actionGetListFundReasonFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(actionGetListFundReasonFailed(error));
        yield put(fetchError(error));
    }
}

function* actionSearchListFundReasonSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListFundReason, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                // toastSuccess(data?.result?.MESSAGE);
                yield put(actionSearchingListFundSeasonSuccess(data?.result));
            } else {
                // toastFail(data?.result?.MESSAGE);
                yield put(actionSearchingListFundSeasonFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            // toastFail(data?.error?.message);
            yield put(actionSearchingListFundSeasonFailed(data?.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(actionSearchingListFundSeasonFailed(error));
        yield put(fetchError(error));
    }
}

function* actionApprovedAll(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(apiApprovedAll, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE || 'Phê duyệt thành công');
                yield put(actionApprovedAllSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE || 'Phê duyệt không thành công');
                yield put(actionApprovedAllFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.result?.MESSAGE || 'Phê duyệt không thành công');
            yield put(actionApprovedAllFailed(data?.result));
        }
    } catch (error) {
        toastFail(data?.result?.MESSAGE || 'Phê duyệt không thành công');
        yield put(actionApprovedAllFailed(error));
        yield put(fetchError(error));
    }
}
export function* watchWork() {
    yield takeLatest(FETCH_CREATE_WORK, actionCreateWork);
    yield takeLatest(FETCH_CREATE_WORK_FREQUENCE, actionCreatefrequenceWork);
    yield takeLatest(FETCH_ACTION_GET_LIST_FUND, actionGetListFundCodeSaga);
    yield takeLatest(FETCH_CLONE_WORK, actionCloneWork);
    yield takeLatest(FETCH_LIST_WORK_CREATED, actionListWorkCreated);
    yield takeLatest(FETCH_LIST_WORK_RECEIVE, actionListWorkReceive);
    yield takeLatest(FETCH_WORK_DETAIL, actionWorkDetail);
    yield takeLatest(FETCH_WORK_DETAIL_V2, actionWorkDetailV2);
    yield takeLatest(FETCH_WORK_DETAIL_NEW_V2, actionWorkDetailNewV2);
    yield takeLatest(FETCH_WORK_EVALUATE, actionWorkEvaluate);
    yield takeLatest(FETCH_WORK_DETAIL_CONTENT, actionWorkDetailContent);
    yield takeLatest(FETCH_WORK_START, actionWorkStart);
    yield takeLatest(FETCH_WORK_REASSIGN, actionWorkReassign);
    yield takeLatest(FETCH_WORK_CANCEL, actionWorkCancel);
    yield takeLatest(FETCH_UPDATE_WORK_RESULT, actionUpdateWorkResult);
    yield takeLatest(FETCH_UPLOAD_FILE_WORK_RESULT, actionUploadFileWorkResult);
    yield takeLatest(FETCH_WORK_REFUSE, actionWorkRefuse);
    yield takeLatest(FETCH_UPDATE_WORK_LIST, actionUpdateWorkList);
    yield takeLatest(FETCH_WAIT_RATE, actionWaitRate);
    yield takeLatest(FETCH_GET_LIST_WAITING_RATE, actionGetListWaitingRate);
    yield takeLatest(FETCH_STATISTICAL_RATING_DETAIL, actionStatisticalRatingDetail);
    yield takeLatest(FETCH_INVITE_RATE_TASK, actionInviteRateTask);
    yield takeLatest(FETCH_ACTION_DONE_WORK, actionDoneWork);
    yield takeLatest(FETCH_ACTION_CONTINUE_WORK, actionContinueWork);
    yield takeLatest(FETCH_ACTION_ACTIVE_WORK, actionActiveWork);
    yield takeLatest(FETCH_ACTION_VALIDATION_WORK, actionValidationWork);
    yield takeLatest(FETCH_ACTION_REFUSE_DONE_WORK, actionRefuseDoneWork);
    yield takeLatest(FETCH_SLA_REQUEST_MANAGEMENT, actionSlaRequestManagement);
    yield takeLatest(FETCH_DETAIL_PROPOSE_SLA, getDetailProposeSla);
    yield takeLatest(FETCH_HANDLE_PROPOSE_SLA, handleSlaPropose);
    yield takeLatest(FETCH_GET_PROCESS_INFO, actionGetProcessInfo);
    yield takeLatest(FETCH_DETAIL_APPROVED_INFO, actionGetDetailApprovedInfo);
    yield takeLatest(FETCH_WORK_START_NO_NOTIFICATION, actionWorkStartNoNotification);
    yield takeLatest(FETCH_WORK_LIST_SUBTASK_V2, actionGetNewListSubTask);
    yield takeLatest(FETCH_REJECT_WORK, actionRejectWork);
    yield takeLatest(FETCH_REQUEST_DEPARTMENT, actionGetListRequestDepartment);
    yield takeLatest(FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD, actionGetListAttchmentFiles);
    yield takeLatest(FETCH_ACTION_SEARCH_LIST_FUND_CODE, actionSearchListFundCodeSaga);
    yield takeLatest(FETCH_UPDATE_PROFILE, actionUpdateProfile);
    yield takeLatest(FETCH_GET_EVALUATION_DEPARTMENT, actionGetEvalutionByDepartmentSaga);
    yield takeLatest(FETCH_GET_EVALUATION_BY_REQUEST_ID, actionGetListEvalutionByRequestIdSaga);
    yield takeLatest(FETCH_ACTION_GET_DONE_ATTCHMENT_FILES, actionGetListFilesDoneAttchment);
    yield takeLatest(FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES, actionCreateDoneAttchmentFile);
    yield takeLatest(FETCH_GET_PARENT_DETAIL, actionGetParentDetailById);
    yield takeLatest(FETCH_BYPASS_REJECTION, actionBypassRejectionSaga);
    yield takeLatest(FETCH_GET_LIST_FUND_REASON, actionGetListFundReasonSaga);
    yield takeLatest(FETCH_SEARCHING_LIST_FUND_REASON, actionSearchListFundReasonSaga);
    yield takeLatest(FETCH_ACTION_APPROVED_ALL, actionApprovedAll);
}
