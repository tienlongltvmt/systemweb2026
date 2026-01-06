import { toastFail, toastSuccess } from '@commons/utils';
import { fetchError } from '@services/actions/common';
import {
    getRequestListSuccess,
    getRequestListFailed,
    createRequestAssignSuccess,
    createRequestAssignFailed,
    getRequestAssignDetailSuccess,
    getRequestAssignDetailFailed,
    getRequestAssignListSuccess,
    getRequestAssignListFailed,
    createReviewDetailSuccess,
    createReviewDetailFailed,
    updateReviewDetailSuccess,
    updateReviewDetailFailed, checkCreateRequestAssignFailed, checkCreateRequestAssignSuccess,
    updateRequestAssignSuccess, updateRequestAssignFailed, setRequestAssignStateSuccess, setRequestAssignStateFailed,
    updateTaskDialogSuccess, updateTaskDialogFailed, getYearlyPeriodListSuccess, getYearlyPeriodListFailed,
    getMonthlyPeriodListSuccess, getMonthlyPeriodListFailed, getReportPeriodListSuccess, getReportPeriodListFailed,
    getEmployeeWorkDetailSuccess, getEmployeeWorkDetailFailed, getWorkDetailSuccess, getWorkDetailFailed,
    forceUpdateLatestKpiEmployeeSuccess, forceUpdateLatestKpiEmployeeFailed,
} from '@services/actions/requestAssign';
import {
    getRequestAssignListApi,
    getRequestListApi,
    createRequestAssignApi,
    getRequestAssignDetailApi, deleteRequestAssignApi, confirmRequestAssignApi, checkCreateRequestAssignApi,
    updateRequestAssignApi, updateRequestKpiApi, actionReassignApi, getYearlyPeriodListApi, getMonthlyPeriodListApi,
    getReportPeriodListApi,
    updateLatestKpiEmployeeApi, forceUpdateLatestKpiEmployeeApi, getEmployeeWorkDetailApi, getWorkDetailApi,
} from '@services/apis/requestAssignApi';
import {
    FETCH_REQUEST_ASSIGN_LIST,
    GET_REQUEST_LIST,
    CREATE_REQUEST_ASSIGN,
    GET_REQUEST_ASSIGN_DETAIL,
    DELETE_REQUEST_ASSIGN,
    CREATE_REVIEW_DETAIL,
    UPDATE_REVIEW_DETAIL, CONFIRM_REQUEST_ASSIGN, CHECK_CREATE_REQUEST_ASSIGN, UPDATE_REQUEST_ASSIGN,
    SET_REQUEST_ASSIGN_STATE, UPDATE_TASK_DIALOG, GET_YEARLY_PERIOD_LIST, GET_MONTHLY_PERIOD_LIST,
    REQUEST_ASSIGN_GET_REPORT_PERIOD_LIST,
    UPDATE_LATEST_KPI_EMPLOYEE, FORCE_UPDATE_LATEST_KPI_EMPLOYEE, GET_EMPLOYEE_WORK_DETAIL, GET_WORK_DETAIL,
} from '@services/types/requestAssign';
import { call, put, takeLatest, takeEvery } from 'redux-saga/effects';

function* actionGetRequestAssignList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getRequestAssignListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getRequestAssignListSuccess(data.result));
            } else {
                yield put(getRequestAssignListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCheckCreateRequestAssign(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(checkCreateRequestAssignApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'ERROR') {
                toastFail(data?.result.MESSAGE);
                yield put(checkCreateRequestAssignFailed(data));
                yield put(fetchError(data));
            } else if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(data?.result?.DATA);
                yield put(checkCreateRequestAssignSuccess(data.result));
            } else {
                console.log('Saga - API failed:', data.result);
                yield put(checkCreateRequestAssignFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        console.error('Saga - Error:', error);
        yield put(checkCreateRequestAssignFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetRequestList(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getRequestListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                 callback && callback(data?.result);
                yield put(getRequestListSuccess(data.result.DATA));
            } else {
                yield put(getRequestListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(getRequestListFailed(error));
        yield put(fetchError(error));
    }
}

function* actionCreateRequestAssign(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(createRequestAssignApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(createRequestAssignSuccess(data?.result?.DATA.record));
                callback && callback(data.result);
            } else {
                toastFail(data?.result?.MESSAGE || 'Đã có lỗi khi lưu giao việc chi tiết');
                yield put(createRequestAssignFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        toastFail('Đã có lỗi khi lưu giao việc chi tiết');
        yield put(createRequestAssignFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUpdateRequestAssign(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(updateRequestAssignApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(updateRequestAssignSuccess(data.result));
                callback && callback(data.result);
            } else {
                toastFail(data?.result?.MESSAGE || 'Đã có lỗi khi cập nhật giao việc chi tiết');
                yield put(updateRequestAssignFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        toastFail('Đã có lỗi khi cập nhật giao việc chi tiết');
        yield put(updateRequestAssignFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetRequestAssignDetail(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getRequestAssignDetailApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getRequestAssignDetailSuccess(data.result.DATA));
                callback && callback(data.result.DATA);
            } else {
                toastFail(data?.result?.MESSAGE || 'Đã có lỗi khi lấy chi tiết bảng giao việc');
                yield put(getRequestAssignDetailFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        toastFail('Đã có lỗi khi lấy chi tiết bảng giao việc');
        yield put(getRequestAssignDetailFailed(error));
        yield put(fetchError(error));
    }
}

function* actionDeleteRequestAssign(action) {
    try {
        const { params, callback } = action.payload;

        const response = yield call(deleteRequestAssignApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Xóa bảng giao việc thành công');
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                toastFail(data?.result?.MESSAGE);
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCreateReviewDetail(action) {
    try {
        const { params } = action.payload;
        yield put(createReviewDetailSuccess(params));
    } catch (error) {
        yield put(createReviewDetailFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUpdateReviewDetail(action) {
    try {
        const { params } = action.payload;
        yield put(updateReviewDetailSuccess(params));
    } catch (error) {
        yield put(updateReviewDetailFailed(error));
        yield put(fetchError(error));
    }
}

function* actionConfirmRequestAssign(action) {
    try {
        const { params, callback } = action.payload;

        const response = yield call(confirmRequestAssignApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Xác nhận bảng giao việc thành công');
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionSetRequestAssignState(action) {
    try {
        const { params } = action.payload;
        yield put(setRequestAssignStateSuccess(params));
    } catch (error) {
        yield put(setRequestAssignStateFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUpdateTaskDialog(action) {
    try {
        const { params, callback } = action.payload;
        const { assigneeChanged, kpiOrReportChanged, assigneeParams, kpiParams } = params;

        if (assigneeChanged) {
            const reassignResponse = yield call(actionReassignApi, assigneeParams);
            const { status, data } = reassignResponse;
            if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
                if (kpiOrReportChanged) {
                    const kpiResponse = yield call(updateRequestKpiApi, kpiParams);
                    const { status: kpiStatus, data: kpiData } = kpiResponse;
                    if (kpiStatus === 200 && kpiData?.result?.RESULT === 'SUCCESS') {
                        yield put(updateTaskDialogSuccess(data.result));
                        callback && callback();
                    } else {
                        toastFail(kpiData?.result?.MESSAGE || 'Đã có lỗi khi cập nhật kỳ báo cáo/chỉ tiêu');
                        yield put(updateTaskDialogFailed(kpiData?.result));
                    }
                } else {
                    yield put(updateTaskDialogSuccess(data.result));
                    callback && callback();
                }
            } else {
                toastFail(data?.result?.MESSAGE || 'Đã có lỗi khi cập nhật người thực hiện');
                yield put(updateTaskDialogFailed(data?.result));
            }
        } else if (kpiOrReportChanged) {
            const kpiResponse = yield call(updateRequestKpiApi, kpiParams);
            const { status, data } = kpiResponse;
            if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
                yield put(updateTaskDialogSuccess(data.result));
                callback && callback();
            } else {
                toastFail(data?.result?.MESSAGE || 'Đã có lỗi khi cập nhật kỳ báo cáo/chỉ tiêu');
                yield put(updateTaskDialogFailed(data?.result));
            }
        } else {
            callback && callback();
        }
    } catch (error) {
        toastFail('Đã có lỗi khi cập nhật thông tin');
        yield put(updateTaskDialogFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetYearlyPeriodList(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getYearlyPeriodListApi, params);
        const { status, data } = response;
        if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
            yield put(getYearlyPeriodListSuccess(data.result.DATA));
            callback && callback(data.result.DATA);
        } else {
            yield put(getYearlyPeriodListFailed(data?.result));
        }
    } catch (error) {
        yield put(getYearlyPeriodListFailed(error));
    }
}

function* actionGetMonthlyPeriodList(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getMonthlyPeriodListApi, params);
        const { status, data } = response;
        if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
            yield put(getMonthlyPeriodListSuccess(data.result.DATA));
            callback && callback(data.result.DATA);
        } else {
            yield put(getMonthlyPeriodListFailed(data?.result));
        }
    } catch (error) {
        yield put(getMonthlyPeriodListFailed(error));
    }
}

function* actionGetReportPeriodList(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getReportPeriodListApi, params);
        const { status, data } = response;
        if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
            yield put(getReportPeriodListSuccess(data.result.DATA));
            callback && callback(data.result.DATA);
        } else {
            yield put(getReportPeriodListFailed(data?.result));
        }
    } catch (error) {
        yield put(getReportPeriodListFailed(error));
    }
}

function* actionUpdateLatestKpiEmployee(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(updateLatestKpiEmployeeApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'ERROR') {
                toastFail(data?.result.MESSAGE);
                yield put(fetchError(data));
            } else if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Cập nhật thông tin phân bổ mới nhất thành công');
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionForceUpdateLatestKpiEmployee(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(forceUpdateLatestKpiEmployeeApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'ERROR') {
                toastFail(data?.result.MESSAGE);
                yield put(fetchError(data));
            } else if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Cập nhật thông tin phân bổ mới nhất thành công');
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetEmployeeWorkDetail(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getEmployeeWorkDetailApi, params);
        const { status, data } = response;
        if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
            yield put(getEmployeeWorkDetailSuccess(data.result.DATA));
            callback && callback(data.result.DATA);
        } else {
            toastFail(data?.result?.MESSAGE || 'Đã có lỗi khi lấy thông tin chi tiết công việc của nhân viên');
            yield put(getEmployeeWorkDetailFailed(data?.result));
        }
    } catch (error) {
        toastFail('Đã có lỗi khi lấy thông tin chi tiết công việc của nhân viên');
        yield put(getEmployeeWorkDetailFailed(error));
    }
}

function* actionGetWorkDetail(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getWorkDetailApi, params);
        const { status, data } = response;
        if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
            yield put(getWorkDetailSuccess(data.result.DATA));
            callback && callback(data.result.DATA);
        } else {
            yield put(getWorkDetailFailed(data?.result));
        }
    } catch (error) {
        yield put(getWorkDetailFailed(error));
    }
}

export function* watchRequestAssign() {
    yield takeLatest(FETCH_REQUEST_ASSIGN_LIST, actionGetRequestAssignList);
    yield takeLatest(CHECK_CREATE_REQUEST_ASSIGN, actionCheckCreateRequestAssign);
    yield takeLatest(GET_REQUEST_LIST, actionGetRequestList);
    yield takeLatest(CREATE_REQUEST_ASSIGN, actionCreateRequestAssign);
    yield takeLatest(GET_REQUEST_ASSIGN_DETAIL, actionGetRequestAssignDetail);
    yield takeLatest(DELETE_REQUEST_ASSIGN, actionDeleteRequestAssign);
    yield takeLatest(CREATE_REVIEW_DETAIL, actionCreateReviewDetail);
    yield takeLatest(UPDATE_REVIEW_DETAIL, actionUpdateReviewDetail);
    yield takeLatest(CONFIRM_REQUEST_ASSIGN, actionConfirmRequestAssign);
    yield takeLatest(UPDATE_REQUEST_ASSIGN, actionUpdateRequestAssign);
    yield takeLatest(SET_REQUEST_ASSIGN_STATE, actionSetRequestAssignState);
    yield takeLatest(UPDATE_TASK_DIALOG, actionUpdateTaskDialog);
    yield takeEvery(GET_YEARLY_PERIOD_LIST, actionGetYearlyPeriodList);
    yield takeEvery(GET_MONTHLY_PERIOD_LIST, actionGetMonthlyPeriodList);
    yield takeEvery(REQUEST_ASSIGN_GET_REPORT_PERIOD_LIST, actionGetReportPeriodList);
    yield takeLatest(UPDATE_LATEST_KPI_EMPLOYEE, actionUpdateLatestKpiEmployee);
    yield takeLatest(FORCE_UPDATE_LATEST_KPI_EMPLOYEE, actionForceUpdateLatestKpiEmployee);
    yield takeLatest(GET_EMPLOYEE_WORK_DETAIL, actionGetEmployeeWorkDetail);
    yield takeLatest(GET_WORK_DETAIL, actionGetWorkDetail);
}
