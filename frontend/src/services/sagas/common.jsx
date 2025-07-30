import {
    put,
    takeLatest,
    call,
} from 'redux-saga/effects';
import { actionCommonRequestFailed, actionCommonRequestSuccess, actionCommonSearchRequestFailed, actionCommonSearchRequestSuccess, actionCrudRequestFailed, actionCrudRequestSuccess, actionGetDataDepartmentFailed, actionGetDataDepartmentSuccess, actionGetDataUserFailed, actionGetDataUserSuccess, actionGetDeatailProjectFailed, actionGetDeatailProjectSuccess, fetchError } from '@actions/common';
import { FETCH_COMMON_GET_DEPARTMENT, FETCH_COMMON_GET_USER, FETCH_COMMON_REQUEST, FETCH_COMMON_SEARCH_REQUEST, FETCH_GET_DETAIL_INFO_PROJECT, FETCH_REQUEST_CRUD_COMMON } from '@services/types/common';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from "@commons/utils";
function* acttionCommonRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                if(params.message) {
                    toastSuccess(data.result.MESSAGE ? data?.result.MESSAGE : `${params.message} thành công`)
                }
                yield put(actionCommonRequestSuccess(data.result));
            } else {
                if(params.message) {
                    toastFail(data.result.MESSAGE ? data?.result.MESSAGE : `${params.message} thất bại`)
                }
                yield put(actionCommonRequestFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            if(params.message) {
                toastFail(data.result.MESSAGE ? data?.result.MESSAGE : `${params.message} thất bại`)
            }
            yield put(actionCommonRequestFailed(data.result));
        }
    } catch (error) {
            toastFail(error.result.MESSAGE ? error?.result.MESSAGE : `Đã có lỗi xảy ra từ hệ thống`)
        yield put(actionCommonRequestFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetUser(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(actionGetDataUserSuccess(data.result));
            } else {
                yield put(actionGetDataUserFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(actionGetDataUserFailed(data.result));
        }
    } catch (error) {
        yield put(actionGetDataUserFailed(error));
        yield put(fetchError(error));
    }
}

function* acttionGetDeparment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(actionGetDataDepartmentSuccess(data.result));
            } else {
                yield put(actionGetDataDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(actionGetDataDepartmentFailed(data.result));
        }
    } catch (error) {
        yield put(actionGetDataDepartmentFailed(error));
        yield put(fetchError(error));
    }
}

function* acttionCommonSearchRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(actionCommonSearchRequestSuccess(data.result));
            } else {
                yield put(actionCommonSearchRequestFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(actionCommonSearchRequestFailed(data.result));
        }
    } catch (error) {
        yield put(actionCommonSearchRequestFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetDataDetailProjectSaga(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(actionGetDeatailProjectSuccess(data.result));
            } else {
                yield put(actionGetDeatailProjectFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(actionGetDeatailProjectFailed(data.result));
        }
    } catch (error) {
        yield put(actionGetDeatailProjectFailed(error));
        yield put(fetchError(error));
    }
}

function* actionRequestCrud(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                if(params.message) {
                    toastSuccess(data.result.MESSAGE ? data?.result.MESSAGE : `${params.message} thành công`)
                }
                yield put(actionCrudRequestSuccess(data.result));
            } else {
                    toastFail(data.result.MESSAGE ? data?.result.MESSAGE : `${params.message} thất bại`)
                yield put(actionCrudRequestFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
                toastFail(data.result.MESSAGE ? data?.result.MESSAGE : `${params.message} thất bại`)
            yield put(actionCrudRequestFailed(data.result));
        }
    } catch (error) {
        toastFail(error?.result?.MESSAGE ? error?.result?.MESSAGE : `Đã có lỗi xảy ra từ hệ thống`)
        yield put(actionCrudRequestFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchCommon() {
    yield takeLatest(FETCH_COMMON_REQUEST,acttionCommonRequest );
    yield takeLatest(FETCH_COMMON_SEARCH_REQUEST,acttionCommonSearchRequest );
    yield takeLatest(FETCH_COMMON_GET_DEPARTMENT,acttionGetDeparment );
    yield takeLatest(FETCH_COMMON_GET_USER,actionGetUser );
    yield takeLatest(FETCH_GET_DETAIL_INFO_PROJECT,actionGetDataDetailProjectSaga);
    yield takeLatest(FETCH_REQUEST_CRUD_COMMON,actionRequestCrud);
}
