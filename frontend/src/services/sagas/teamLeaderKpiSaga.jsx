
import { toastSuccess } from '@commons/utils';
import { fetchError } from '@services/actions/common';
import { createKpiForEmployeeFailed, createKpiForEmployeeSuccess, createKpiListDashboardFailed, createKpiListDashboardSuccess, createRecordForKpiLeadFailed, createRecordForKpiLeadSuccess, getDetailKpiRecordFailed, getDetailKpiRecordSuccess, getKpiListDashboardFailed, getKpiListDashboardSuccess, getKpiListEmployeeFailed, getKpiListEmployeeSuccess, getListKpiMainLeftFailed, getListKpiMainLeftSuccess, detailRecordForKpiLeadSuccess, detailRecordForKpiLeadFailed } from '@services/actions/teamLeaderKpiAction';
import { createKpiDashboardApi, createKpiForEmployeeApi, createRecordForKpiLeadApi, fetchListKpiDashboardApi, fetchListKpiEmployeeApi, getDetailRecordApi, getListMainLeftApi, updateRatioApi, detailRecordForKpiLeadApi } from '@services/apis/teamLeaderKpiApi';
import { CREATE_KPI_DASHBOARD, CREATE_KPI_FOR_EMPLOYEE, CREATE_RECORD_FOR_KPI, UPDATE_RATIO_KPI, FETCH_LIST_EMPLOYEE_KPI, FETCH_LIST_KPI_DASHBOARD, FETCH_LIST_KPI_MAINLEFT, GET_DETAIL_KPI_DASHBOARD, DETAIL_RECORD_FOR_KPI } from '@services/types/teamLeader';
import { call, put, takeLatest } from 'redux-saga/effects';


function* actionGetKpiListDashboardSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(fetchListKpiDashboardApi, params);
        const { status, data } = response;
        // const id = data?.result?.DATA?.record?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // callback && callback(id);
                yield put(getKpiListDashboardSuccess(data.result));
            } else {
                yield put(getKpiListDashboardFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}


function* actionCreateKpiDashboardSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(createKpiDashboardApi, params);
        const { status, data } = response;
        const dataRecord = data?.result?.DATA;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(dataRecord);
                yield put(createKpiListDashboardSuccess(data.result));
            } else {
                yield put(createKpiListDashboardFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionFetchEmployeeListSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(fetchListKpiEmployeeApi, params);
        const { status, data } = response;
        // const id = data?.result?.DATA?.record?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // callback && callback(id);
                yield put(getKpiListEmployeeSuccess(data.result));
            } else {
                yield put(getKpiListEmployeeFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetDetailRecordSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(getDetailRecordApi, params);
        const { status, data } = response;
        // const id = data?.result?.DATA?.record?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // callback && callback(id);
                yield put(getDetailKpiRecordSuccess(data.result));
            } else {
                yield put(getDetailKpiRecordFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetMainLeftSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(getListMainLeftApi, params);
        const { status, data } = response;
        // const id = data?.result?.DATA?.record?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // callback && callback(id);
                yield put(getListKpiMainLeftSuccess(data.result));
            } else {
                yield put(getListKpiMainLeftFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCreateKpiForEmployeeSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(createKpiForEmployeeApi, params);
        const { status, data } = response;
        // const id = data?.result?.DATA?.record?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                yield put(createKpiForEmployeeSuccess(data.result));
                toastSuccess('Cập nhật bảng giao KPI thành công!');
            } else {
                yield put(createKpiForEmployeeFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCreateRecordForKpiSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(createRecordForKpiLeadApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(createRecordForKpiLeadSuccess(data.result));
                yield call(callback(data.result.DATA));
                toastSuccess('Trình hiệu lực thành công!');
            } else {
                yield put(createRecordForKpiLeadFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}


function* actionUpdateRatioKpiSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(updateRatioApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Cập nhật trọng số thành công!');
                callback && callback();
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionDetailKpiSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(detailRecordForKpiLeadApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(detailRecordForKpiLeadSuccess(data.result));
                callback && callback(data.result.DATA);
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}


export function* watchTeamLeaderKpi() {
    yield takeLatest(FETCH_LIST_KPI_DASHBOARD, actionGetKpiListDashboardSaga);
    yield takeLatest(CREATE_KPI_DASHBOARD, actionCreateKpiDashboardSaga);
    yield takeLatest(FETCH_LIST_EMPLOYEE_KPI, actionFetchEmployeeListSaga);
    yield takeLatest(GET_DETAIL_KPI_DASHBOARD, actionGetDetailRecordSaga);
    yield takeLatest(FETCH_LIST_KPI_MAINLEFT, actionGetMainLeftSaga);
    yield takeLatest(CREATE_KPI_FOR_EMPLOYEE, actionCreateKpiForEmployeeSaga);
    yield takeLatest(CREATE_RECORD_FOR_KPI, actionCreateRecordForKpiSaga);
    yield takeLatest(UPDATE_RATIO_KPI, actionUpdateRatioKpiSaga);
    yield takeLatest(DETAIL_RECORD_FOR_KPI, actionDetailKpiSaga);
    
}