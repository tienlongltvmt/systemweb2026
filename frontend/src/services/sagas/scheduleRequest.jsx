import { fetchError } from '@actions/common';
import { toastSuccess } from '@commons/utils';
import { cloneScheduleFailed, cloneScheduleSuccess, getDetailScheduleFailed, 
    getDetailScheduleSuccess, 
    getListRequestCategoryActionFail,
    getListRequestCategoryActionSuccess,
    getListScheduleRequestActionFail, 
    getListScheduleRequestActionSuccess, 
    updateScheduleFailed, 
    updateScheduleSuccess,
    uploadFileScheduleFailed,
    uploadFileScheduleSuccess
} 
    from '@services/actions/scheduleRequest';
import { getDetailScheduleApi, 
    getListScheduleRequest,
    getRequestCategory, 
    updateScheduleApi, 
    uploadFileScheduleApi} from '@services/apis/scheduleRequest';
import {
    FETCH_CLONE_SCHEDULE_REQUEST,
    FETCH_GET_DETAIL_SCHEDULE_REQUEST, 
    FETCH_GET_LIST_REQUEST_CATEGORY, 
    FETCH_GET_LIST_SCHEDULE_REQUEST,
    UPDATE_SCHEDULE_REQUEST,
    UPLOAD_FILE_SCHEDULE_REQUEST
} from '@services/types/scheduleRequest';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionGetListScheduleRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListScheduleRequest, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListScheduleRequestActionSuccess(data.result));
            } else {
                yield put(getListScheduleRequestActionFail(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListScheduleRequestActionFail(data.result));
        }
    } catch (error) {
        yield put(getListScheduleRequestActionFail(error));
        yield put(fetchError(error));
    }
}

function* actionGetRequestCategory(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getRequestCategory, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListRequestCategoryActionSuccess(data.result));
            } else {
                yield put(getListRequestCategoryActionFail(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListRequestCategoryActionFail(data.result));
        }
    } catch (error) {
        yield put(getListRequestCategoryActionFail(error));
        yield put(fetchError(error));
    }
}


function* actionGetDetailScheduleRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getDetailScheduleApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getDetailScheduleSuccess(data.result.DATA));
            } else {
                yield put(getDetailScheduleFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getDetailScheduleFailed(data.result));
        }
    } catch (error) {
        yield put(getDetailScheduleFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUpdateScheduleRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(updateScheduleApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data?.result?.RESULT === 'SUCCESS') {
                yield put(updateScheduleSuccess(data.result));
            } else {
                yield put(updateScheduleFailed(data));
                yield put(fetchError(data));
            }
        } else {
            yield put(updateScheduleFailed(data));
        }
    } catch (error) {
        yield put(updateScheduleFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUploadFileScheduleRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(uploadFileScheduleApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.RESULT === 'SUCCESS') {
                yield put(uploadFileScheduleSuccess(data));
            } else {
                yield put(uploadFileScheduleFailed(data));
                yield put(fetchError(data));
            }
        } else {
            yield put(uploadFileScheduleFailed(data));
        }
    } catch (error) {
        yield put(uploadFileScheduleFailed(error));
        yield put(fetchError(error));
    }
}



function* actionCloneScheduleWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getDetailScheduleApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSASGE || 'Lấy thông tin chi tiết công việc định kỳ thành công!')
                yield put(cloneScheduleSuccess(data.result.DATA));
            } else {
                yield put(cloneScheduleFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(cloneScheduleFailed(data.result));
        }
    } catch (error) {
        yield put(cloneScheduleFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchScheduleRequest() {
    yield takeLatest(FETCH_GET_LIST_SCHEDULE_REQUEST, actionGetListScheduleRequest);
    yield takeLatest(FETCH_GET_LIST_REQUEST_CATEGORY, actionGetRequestCategory);
    yield takeLatest(FETCH_GET_DETAIL_SCHEDULE_REQUEST, actionGetDetailScheduleRequest);
    yield takeLatest(UPDATE_SCHEDULE_REQUEST, actionUpdateScheduleRequest);
    yield takeLatest(UPLOAD_FILE_SCHEDULE_REQUEST, actionUploadFileScheduleRequest);
    yield takeLatest(FETCH_CLONE_SCHEDULE_REQUEST, actionCloneScheduleWork);
}

