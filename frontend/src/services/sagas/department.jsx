import { fetchError } from '@actions/common';
import { toastFail, toastSuccess } from '@commons/utils';
import {
    getAssignDepartmentInfoFailed,
    getAssignDepartmentInfoSuccess,
    getListDepartmentFailed,
    getListDepartmentSuccess,
    getUserDepartmentFailed,
    getUserDepartmentSuccess,
    getListDepartmentByServiceIdSuccess,
    getListDepartmentByServiceIdFailed,
    getListReceivedWorkDepartmentSuccess,
    getListReceivedWorkDepartmentFailed,
    getListCreatedWorkDepartmentSuccess,
    getListCreatedWorkDepartmentFailed,
    getConcurrentlyDepartmentSuccess,
    getConcurrentlyDepartmentFailed,
    postConcurrentlyDepartmentSuccess,
    postConcurrentlyDepartmentFailed,
    getDocumentTypeListSuccess,
    getDocumentTypeListFailed,
} from '@services/actions/department';
import {
    assignDepartmentInfoApi,
    getListDepartmentApi,
    userDepartmentApi,
    listReceivedWorkDepartmentApi,
    listCreatedWorkDepartmentApi,
    getConcurrentlyDepartmentApi,
    postConcurrentlyDepartmentApi,
    getDocumentTypeListApi,
} from '@services/apis/department';
import {
    FETCH_GET_ASSIGN_DEPARTMENT_INFO,
    FETCH_GET_LIST_DEPARTMENT,
    FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID,
    FETCH_GET_USER_DEPARTMENT,
    FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT,
    FETCH_GET_LIST_CREATED_WORK_DEPARTMENT,
    FETCH_POST_CONCURRENTLY_DEPARTMENT,
    FETCH_GET_CONCURRENTLY_DEPARTMENT,
    FETCH_DOCUMENT_TYPE_LIST,
} from '@services/types/department';
import { call, put, takeLatest } from 'redux-saga/effects';

function* actionGetListDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListDepartmentApi, params);

        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListDepartmentSuccess(data.result));
            } else {
                yield put(getListDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListDepartmentFailed(data.result));
        }
    } catch (error) {
        yield put(getListDepartmentFailed(error));
        yield put(fetchError(error));
    }
}
function* actionAssignDepartmentInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(assignDepartmentInfoApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getAssignDepartmentInfoSuccess(data.result));
            } else {
                yield put(getAssignDepartmentInfoFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getAssignDepartmentInfoFailed(data.result));
        }
    } catch (error) {
        yield put(getAssignDepartmentInfoFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetListDepartmentByServiceId(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListDepartmentApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListDepartmentByServiceIdSuccess(data.result));
            } else {
                yield put(getListDepartmentByServiceIdFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListDepartmentByServiceIdFailed(data.result));
        }
    } catch (error) {
        yield put(getListDepartmentByServiceIdFailed(error));
        yield put(fetchError(error));
    }
}
function* actionListUserDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(userDepartmentApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getUserDepartmentSuccess(data.result));
            } else {
                yield put(getUserDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getUserDepartmentFailed(data.result));
        }
    } catch (error) {
        yield put(getUserDepartmentFailed(error));
        yield put(fetchError(error));
    }
}

//list received
function* actionListReceivedWorkDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listReceivedWorkDepartmentApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListReceivedWorkDepartmentSuccess(data.result));
            } else {
                yield put(getListReceivedWorkDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListReceivedWorkDepartmentFailed(data.result));
        }
    } catch (error) {
        yield put(getListReceivedWorkDepartmentFailed(error));
        yield put(fetchError(error));
    }
}

//lisy created
function* actionListCreatedWorkDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listReceivedWorkDepartmentApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(listCreatedWorkDepartmentApi(data.result));
            } else {
                yield put(getListCreatedWorkDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListCreatedWorkDepartmentFailed(data.result));
        }
    } catch (error) {
        yield put(getListCreatedWorkDepartmentFailed(error));
        yield put(fetchError(error));
    }
}
//list phong ban user
function* actionGetConcurrentlyDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getConcurrentlyDepartmentApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getConcurrentlyDepartmentSuccess(data.result));
            } else {
                yield put(getConcurrentlyDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getConcurrentlyDepartmentFailed(data.result));
        }
    } catch (error) {
        yield put(getConcurrentlyDepartmentFailed(error));
        yield put(fetchError(error));
    }
}
//lisy created
function* actionPostConcurrentlyDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(postConcurrentlyDepartmentApi, params);
        const { status, data } = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(postConcurrentlyDepartmentSuccess(data.result));
                toastSuccess(data.result.MESSAGE);
            } else {
                toastFail(data.result.MESSAGE);
                yield put(postConcurrentlyDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(postConcurrentlyDepartmentFailed(data.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(postConcurrentlyDepartmentFailed(error));
        yield put(fetchError(error));
    }
}

//LOẠI HỒ SƠ
function* actionGetDocumentList(action) {
    try {
        const { params } = action.payload;

        const response = yield call(getDocumentTypeListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getDocumentTypeListSuccess(data.result));
                toastSuccess(data.result.MESSAGE);
            } else {
                toastFail(data.result.MESSAGE);
                yield put(getDocumentTypeListFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(postConcurrentlyDepartmentFailed(data.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(postConcurrentlyDepartmentFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchDepartment() {
    yield takeLatest(FETCH_GET_LIST_DEPARTMENT, actionGetListDepartment);
    yield takeLatest(FETCH_GET_ASSIGN_DEPARTMENT_INFO, actionAssignDepartmentInfo);
    yield takeLatest(FETCH_GET_USER_DEPARTMENT, actionListUserDepartment);
    yield takeLatest(FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID, actionGetListDepartmentByServiceId);
    yield takeLatest(FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT, actionListReceivedWorkDepartment);
    yield takeLatest(FETCH_GET_LIST_CREATED_WORK_DEPARTMENT, actionListCreatedWorkDepartment);
    yield takeLatest(FETCH_POST_CONCURRENTLY_DEPARTMENT, actionPostConcurrentlyDepartment);
    yield takeLatest(FETCH_GET_CONCURRENTLY_DEPARTMENT, actionGetConcurrentlyDepartment);

    //loai ho so
    yield takeLatest(FETCH_DOCUMENT_TYPE_LIST, actionGetDocumentList);
}
