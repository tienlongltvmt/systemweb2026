import { toastSuccess, toastFail } from '@commons/utils';
import { fetchError } from '@services/actions/common';
import {
    getEmployeeAssignListFailed,
    getEmployeeAssignListSuccess,
    getUnitListSuccess,
    getUnitListFailed,
    deleteEmployeeAssignActionSuccess,
    deleteEmployeeAssignActionFailed,
} from '@services/actions/employeeAssignConfig';
import {
    getEmployeeAssignListApi,
    getListUnitApi,
    deleteEmployeeAssignApi,
    getEmployeeAssignDetailApi,
    getEmployeeListDataApi,
    getKpiListApi,
    createEmployeeAssignApi,
    updateEmployeeAssignApi,
    confirmEmployeeAssignApi,
} from '@services/apis/employeeAssignConfigApi';
import {
    FETCH_EMPLOYEE_ASSIGN_LIST,
    FETCH_UNIT_LIST_EMPLOYEE_ASSIGN,
    DELETE_EMPLOYEE_ASSIGN,
    FETCH_EMPLOYEE_ASSIGN_DETAIL,
    FETCH_EMPLOYEE_LIST_DATA,
    FETCH_KPI_LIST,
    CREATE_EMPLOYEE_ASSIGN,
    UPDATE_EMPLOYEE_ASSIGN,
    CONFIRM_EMPLOYEE_ASSIGN,
    FETCH_YEARLY_PERIOD_LIST,
    FETCH_MONTHLY_PERIOD_LIST,
} from '@services/types/employeeAssignConfig';
import {
    getEmployeeAssignDetailSuccess,
    getEmployeeAssignDetailFailed,
    getEmployeeListDataSuccess,
    getEmployeeListDataFailed,
    getKpiListSuccess,
    getKpiListFailed,
    createEmployeeAssignSuccess,
    createEmployeeAssignFailed,
    updateEmployeeAssignSuccess,
    updateEmployeeAssignFailed,
    confirmEmployeeAssignActionSuccess,
    confirmEmployeeAssignActionFailed,
    getYearlyPeriodListSuccess,
    getYearlyPeriodListFailed,
    getMonthlyPeriodListSuccess,
    getMonthlyPeriodListFailed,
} from '@services/actions/employeeAssignConfig';
import { call, put, takeLatest } from 'redux-saga/effects';
import { getYearlyPeriodListApi, getMonthlyPeriodListApi } from '@services/apis/employeeAssignConfigApi';

// Employee Assign List
function* actionGetEmployeeAssignList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getEmployeeAssignListApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(getEmployeeAssignListFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getEmployeeAssignListSuccess(data.result));
            } else {
                yield put(getEmployeeAssignListFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getEmployeeAssignListFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        yield put(getEmployeeAssignListFailed(error));
        yield put(fetchError(error));
    }
}

// Unit List
function* actionGetUnitList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getListUnitApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getUnitListSuccess(data.result));
            } else {
                yield put(getUnitListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

// Delete Employee Assign
function* actionDeleteEmployeeAssign(action) {
    try {
        const { params, callback, customMessage } = action.payload;
        const response = yield call(deleteEmployeeAssignApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                const successMessage = customMessage || 'Xóa bảng phân bổ chỉ tiêu cá nhân thành công';
                toastSuccess(successMessage);
                yield put(deleteEmployeeAssignActionSuccess(data.result));
                if (callback) {
                    callback();
                }
            } else {
                const errorMessage = data.result?.MESSAGE || 'Xóa bảng phân bổ chỉ tiêu cá nhân thất bại';
                toastFail(errorMessage);
                yield put(deleteEmployeeAssignActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        toastFail('Có lỗi xảy ra khi xóa bảng phân bổ chỉ tiêu cá nhân');
        yield put(deleteEmployeeAssignActionFailed(error));
        yield put(fetchError(error));
    }
}

// Get Employee Assign Detail
function* actionGetEmployeeAssignDetail(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getEmployeeAssignDetailApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(getEmployeeAssignDetailFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getEmployeeAssignDetailSuccess(data.result));
            } else {
                yield put(getEmployeeAssignDetailFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getEmployeeAssignDetailFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        yield put(getEmployeeAssignDetailFailed(error));
        yield put(fetchError(error));
    }
}

// Get Employee List Data
function* actionGetEmployeeListData(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getEmployeeListDataApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(getEmployeeListDataFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getEmployeeListDataSuccess(data.result));
            } else {
                yield put(getEmployeeListDataFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getEmployeeListDataFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        yield put(getEmployeeListDataFailed(error));
        yield put(fetchError(error));
    }
}

// Get KPI List
function* actionGetKpiList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getKpiListApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(getKpiListFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getKpiListSuccess(data.result));
            } else {
                yield put(getKpiListFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getKpiListFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        yield put(getKpiListFailed(error));
        yield put(fetchError(error));
    }
}

// Create Employee Assign
function* actionCreateEmployeeAssign(action) {
    try {
        const { params, history, callback, skipDraftToast } = action.payload;
        const response = yield call(createEmployeeAssignApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(createEmployeeAssignFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // Chỉ hiển thị toast "Lưu nháp thành công" nếu không skip (không ở flow xác nhận)
                if (!skipDraftToast) {
                    toastSuccess('Lưu nháp thành công');
                }
                const recordId = data?.result?.DATA?.record?.id;
                yield put(createEmployeeAssignSuccess(data.result));
                
                // Nếu có callback, gọi callback với recordId
                if (callback) {
                    callback(recordId);
                } else if (recordId && history) {
                    // Nếu không có callback, redirect đến mode view với id
                    history.push(`/request/create-employee-assign-config/${recordId}`);
                }
            } else {
                const errorMsg = data?.result?.MESSAGE || 'Có lỗi xảy ra khi tạo bảng phân bổ chỉ tiêu';
                toastFail(errorMsg);
                yield put(createEmployeeAssignFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail('Có lỗi xảy ra khi tạo bảng phân bổ chỉ tiêu');
            yield put(createEmployeeAssignFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        const errorMsg = error?.result?.MESSAGE || error?.message || 'Có lỗi xảy ra khi tạo bảng phân bổ chỉ tiêu';
        toastFail(errorMsg);
        yield put(createEmployeeAssignFailed(error));
        yield put(fetchError(error));
    }
}

// Update Employee Assign
function* actionUpdateEmployeeAssign(action) {
    try {
        const { params, history, callback, skipUpdateToast } = action.payload;
        const response = yield call(updateEmployeeAssignApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(updateEmployeeAssignFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // Chỉ hiển thị toast "Lưu nháp thành công" nếu không skip (không ở flow xác nhận)
                if (!skipUpdateToast) {
                    toastSuccess('Lưu nháp thành công');
                }
                yield put(updateEmployeeAssignSuccess(data.result));
                
                // Gọi callback nếu có (để chuyển sang mode view)
                if (callback) {
                    callback();
                }
            } else {
                const errorMsg = data?.result?.MESSAGE || 'Có lỗi xảy ra khi cập nhật bảng phân bổ chỉ tiêu';
                toastFail(errorMsg);
                yield put(updateEmployeeAssignFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail('Có lỗi xảy ra khi cập nhật bảng phân bổ chỉ tiêu');
            yield put(updateEmployeeAssignFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        const errorMsg = error?.result?.MESSAGE || error?.message || 'Có lỗi xảy ra khi cập nhật bảng phân bổ chỉ tiêu';
        toastFail(errorMsg);
        yield put(updateEmployeeAssignFailed(error));
        yield put(fetchError(error));
    }
}

// Confirm Employee Assign
function* actionConfirmEmployeeAssign(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(confirmEmployeeAssignApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(confirmEmployeeAssignActionFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Thêm mới bảng giao chỉ tiêu cá nhân thành công');
                yield put(confirmEmployeeAssignActionSuccess(data.result));
                
                if (callback) {
                    callback();
                }
            } else {
                const errorMsg = data?.result?.MESSAGE || 'Có lỗi xảy ra khi xác nhận';
                toastFail(errorMsg);
                yield put(confirmEmployeeAssignActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail('Có lỗi xảy ra khi xác nhận');
            yield put(confirmEmployeeAssignActionFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        const errorMsg = error?.result?.MESSAGE || error?.message || 'Có lỗi xảy ra khi xác nhận';
        toastFail(errorMsg);
        yield put(confirmEmployeeAssignActionFailed(error));
        yield put(fetchError(error));
    }
}

// Get Yearly Period List
function* actionGetYearlyPeriodList(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getYearlyPeriodListApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(getYearlyPeriodListFailed(response || { error: 'Network error' }));
            if (callback) callback(null, response);
            return;
        }
        
        const { status, data } = response;
        if (status === 200 && data && data.result.RESULT === 'SUCCESS') {
            yield put(getYearlyPeriodListSuccess(data.result));
            if (callback) callback(data.result.DATA?.records || [], null);
        } else {
            yield put(getYearlyPeriodListFailed(data.result));
            if (callback) callback(null, data.result);
        }
    } catch (error) {
        yield put(getYearlyPeriodListFailed(error));
        if (action.payload.callback) action.payload.callback(null, error);
    }
}

// Get Monthly Period List
function* actionGetMonthlyPeriodList(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getMonthlyPeriodListApi, params);
        
        if (!response || response instanceof Error || !response.status) {
            yield put(getMonthlyPeriodListFailed(response || { error: 'Network error' }));
            if (callback) callback(null, response);
            return;
        }
        
        const { status, data } = response;
        if (status === 200 && data && data.result.RESULT === 'SUCCESS') {
            yield put(getMonthlyPeriodListSuccess(data.result));
            if (callback) callback(data.result.DATA?.records || [], null);
        } else {
            yield put(getMonthlyPeriodListFailed(data.result));
            if (callback) callback(null, data.result);
        }
    } catch (error) {
        yield put(getMonthlyPeriodListFailed(error));
        if (action.payload.callback) action.payload.callback(null, error);
    }
}

export function* watchEmployeeAssignConfig() {
    yield takeLatest(FETCH_EMPLOYEE_ASSIGN_LIST, actionGetEmployeeAssignList);
    yield takeLatest(FETCH_UNIT_LIST_EMPLOYEE_ASSIGN, actionGetUnitList);
    yield takeLatest(DELETE_EMPLOYEE_ASSIGN, actionDeleteEmployeeAssign);
    yield takeLatest(FETCH_EMPLOYEE_ASSIGN_DETAIL, actionGetEmployeeAssignDetail);
    yield takeLatest(FETCH_EMPLOYEE_LIST_DATA, actionGetEmployeeListData);
    yield takeLatest(FETCH_KPI_LIST, actionGetKpiList);
    yield takeLatest(CREATE_EMPLOYEE_ASSIGN, actionCreateEmployeeAssign);
    yield takeLatest(UPDATE_EMPLOYEE_ASSIGN, actionUpdateEmployeeAssign);
    yield takeLatest(CONFIRM_EMPLOYEE_ASSIGN, actionConfirmEmployeeAssign);
    yield takeLatest(FETCH_YEARLY_PERIOD_LIST, actionGetYearlyPeriodList);
    yield takeLatest(FETCH_MONTHLY_PERIOD_LIST, actionGetMonthlyPeriodList);
}

