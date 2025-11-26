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
} from '@services/apis/employeeAssignConfigApi';
import {
    FETCH_EMPLOYEE_ASSIGN_LIST,
    FETCH_UNIT_LIST_EMPLOYEE_ASSIGN,
    DELETE_EMPLOYEE_ASSIGN,
} from '@services/types/employeeAssignConfig';
import { call, put, takeLatest } from 'redux-saga/effects';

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
        const { params, callback } = action.payload;
        const response = yield call(deleteEmployeeAssignApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Xóa bảng phân bổ chỉ tiêu cá nhân thành công');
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

export function* watchEmployeeAssignConfig() {
    yield takeLatest(FETCH_EMPLOYEE_ASSIGN_LIST, actionGetEmployeeAssignList);
    yield takeLatest(FETCH_UNIT_LIST_EMPLOYEE_ASSIGN, actionGetUnitList);
    yield takeLatest(DELETE_EMPLOYEE_ASSIGN, actionDeleteEmployeeAssign);
}

