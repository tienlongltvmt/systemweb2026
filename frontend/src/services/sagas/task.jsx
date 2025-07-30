import { fetchError } from '@actions/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { createTaskFailed, createTaskSuccess, getListSubTaskByRequestIdFailed, 
    getListSubTaskByRequestIdSuccess, getListSubTaskFailed, getListSubTaskSuccess, 
    getListTaskFailed, getListTaskSuccess } from '@services/actions/task';
import { createTaskApi, listSubTaskByRequestIdApi, listSubTaskTaskApi, listTaskApi } from '@services/apis/task';
import { FETCH_CREATE_TASK, FETCH_GET_LIST_SUB_TASK, FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID, FETCH_GET_LIST_TASK } from '@services/types/task';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';


function* actionCreateTask(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(createTaskApi, params);
        const {status, data} = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data?.result.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE || 'Tạo mới tác vụ thành công');
                yield put(createTaskSuccess(data?.result));
            } else {
                toastFail(data?.result?.MESSAGE || 'Tạo mới tác vụ thất bại');
                yield put(createTaskFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            toastFail(data?.error?.message || 'Tạo mới tác vụ thất bại');
            yield put(createTaskFailed(data?.result || 'Tạo mới tác vụ thất bại'));
        }
    } catch (error) {
        toastFail(error);
        yield put(createTaskFailed(error));
        yield put(fetchError(error));
    }
}
function* actionListTask(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(listTaskApi, params);
        const {status, data} = response;

        if (status === 200) {
            if (data && data?.result.RESULT === 'SUCCESS') {
                yield put(getListTaskSuccess(data?.result));
            } else {
                yield put(getListTaskFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getListTaskFailed(data?.result));
        }
    } catch (error) {
        yield put(getListTaskFailed(error));
        yield put(fetchError(error));
    }
}
function* actionListSubTask(action) { //subtask_from_request_extend
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listSubTaskTaskApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.result.RESULT === 'SUCCESS') {
                yield put(getListSubTaskSuccess(data?.result));
            } else {
                yield put(getListSubTaskFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getListSubTaskFailed(data?.result));
        }
    } catch (error) {
        yield put(getListSubTaskFailed(error));
        yield put(fetchError(error));
    }
}
function* actionListSubTaskByRequestId(action) { //subtask_from_request_extend
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listSubTaskByRequestIdApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.result.RESULT === 'SUCCESS') {
                yield put(getListSubTaskByRequestIdSuccess(data?.result));
            } else {
                yield put(getListSubTaskByRequestIdFailed(data?.result));
                yield put(fetchError(data?.result));
            }
        } else {
            yield put(getListSubTaskByRequestIdFailed(data?.result));
        }
    } catch (error) {
        yield put(getListSubTaskByRequestIdFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchTask() {
    yield takeLatest(FETCH_CREATE_TASK, actionCreateTask);
    yield takeLatest(FETCH_GET_LIST_TASK, actionListTask);
    yield takeLatest(FETCH_GET_LIST_SUB_TASK, actionListSubTask);
    yield takeLatest(FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID, actionListSubTaskByRequestId);

}
