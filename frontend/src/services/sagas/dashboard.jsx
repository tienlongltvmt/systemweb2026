import { fetchError } from '@actions/common';
import {
    getAmountOfWorkFailed, getAmountOfWorkSuccess, getListEmployeeFailed,
    getListEmployeeSuccess, getListReceiveWorkFailed,getStatisticalQualityRatingSuccess,
    getStatisticalQualityRatingFailed,getStatisticalAttitudeRatingFailed,
    getListReceiveWorkSuccess, getWorkStatisticalFailed, getWorkStatisticalSuccess,getStatisticalAttitudeRatingSuccess,
    listWorkCreatedFailed,listWorkCreatedSuccess,getWorkDerpatmentFailed,getWorkDerpatmentSuccess, 
    getStatisticalProcessRatingSuccess, getStatisticalProcessRatingFailed
} from '@services/actions/dashboard';
import {
    getAmountOfWorkApi, getListEmployeeApi,getStatisticalQualityRatingApi,
    getListReceiveWorkApi, getWorkStatisticalApi,getStatisticalAttitudeRatingApi,
    listWorkCreatedApi, getStatisticalProcessRatingApi
} from '@services/apis/dashboard';
import {
    FETCH_LIST_WORK_CREATED,FETCH_STATISTICAL_QUALITY_RATING_DETAIL,
    FETCH_GET_AMOUNT_OF_WORK, FETCH_GET_LIST_EMPLOYEE_DEPARTMENT,FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL,
    FETCH_GET_LIST_RECEIVE_WORK, FETCH_GET_WORK_STATISTICAL, FETCH_STATISTICAL_PROCESS_RATING_DETAIL
} from '@services/types/dashboard';
import {
    call, put,
    takeEvery,
    takeLatest
} from 'redux-saga/effects';

function* actionGetAmountOfWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getAmountOfWorkApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getAmountOfWorkSuccess(data.result));
            } else {
                yield put(getAmountOfWorkFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getAmountOfWorkFailed(data.result));
        }
    } catch (error) {
        yield put(getAmountOfWorkFailed(error));
        yield put(fetchError(error));
    }
}

function* actionListWorkCreated(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listWorkCreatedApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(listWorkCreatedSuccess(data.result));
            } else {
                yield put(listWorkCreatedFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(listWorkCreatedFailed(data.result));
        }
    } catch (error) {
        yield put(listWorkCreatedFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListReceiveWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListReceiveWorkApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListReceiveWorkSuccess(data.result));
            } else {
                yield put(getListReceiveWorkFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListReceiveWorkFailed(data.result));
        }
    } catch (error) {
        yield put(getListReceiveWorkFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetWorkStatistical(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getWorkStatisticalApi, params);
        const {status, data} = response;
        if (status === 200 && params.user_id) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getWorkStatisticalSuccess(data.result));
            } else {
                yield put(getWorkStatisticalFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getWorkStatisticalFailed(data.result));
        }
        if (status === 200 && params.department_id) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getWorkDerpatmentSuccess(data.result));
            } else {
                yield put(getWorkDerpatmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getWorkDerpatmentFailed(data.result));
        }
    } catch (error) {
        yield put(getWorkStatisticalFailed(error));
        yield put(getWorkDerpatmentFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetListEmployee(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListEmployeeApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListEmployeeSuccess(data.result));
            } else {
                yield put(getListEmployeeFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListEmployeeFailed(data.result));
        }
    } catch (error) {
        yield put(getListEmployeeFailed(error));
        yield put(fetchError(error));
    }
}
// rating detail
function* actionStatisticalQuality(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getStatisticalQualityRatingApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getStatisticalQualityRatingSuccess(data.result));
            } else {
                yield put(getStatisticalQualityRatingFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getStatisticalQualityRatingFailed(data.result));
        }
    } catch (error) {
        yield put(getStatisticalQualityRatingFailed(error));
        yield put(fetchError(error));
    }
}
function* actionStatisticalAttitude(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getStatisticalAttitudeRatingApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getStatisticalAttitudeRatingSuccess(data.result));
            } else {
                yield put(getStatisticalAttitudeRatingFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getStatisticalAttitudeRatingFailed(data.result));
        }
    } catch (error) {
        yield put(getStatisticalAttitudeRatingFailed(error));
        yield put(fetchError(error));
    }
}
// tien do cong viec
function* actionStatisticalProcess(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getStatisticalProcessRatingApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getStatisticalProcessRatingSuccess(data.result));
            } else {
                yield put(getStatisticalProcessRatingFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getStatisticalProcessRatingFailed(data.result));
        }
    } catch (error) {
        yield put(getStatisticalProcessRatingFailed(error));
        yield put(fetchError(error));
    }
}
export function* watchDashBoard() {
    yield takeLatest(FETCH_GET_AMOUNT_OF_WORK, actionGetAmountOfWork);
    yield takeLatest(FETCH_GET_LIST_RECEIVE_WORK, actionGetListReceiveWork);
    yield takeEvery(FETCH_GET_WORK_STATISTICAL, actionGetWorkStatistical);
    yield takeLatest(FETCH_GET_LIST_EMPLOYEE_DEPARTMENT, actionGetListEmployee);
    yield takeLatest(FETCH_LIST_WORK_CREATED, actionListWorkCreated);
    yield takeLatest(FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL, actionStatisticalAttitude);
    yield takeLatest(FETCH_STATISTICAL_PROCESS_RATING_DETAIL, actionStatisticalProcess);
    yield takeLatest(FETCH_STATISTICAL_QUALITY_RATING_DETAIL, actionStatisticalQuality);
}
