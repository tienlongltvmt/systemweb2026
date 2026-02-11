import { toastSuccess, toastFail } from '@commons/utils';
import { fetchError } from '@services/actions/common';
import {
    getPlanListFailed,
    getPlanListSuccess,
    getUnitListSuccess,
    getUnitListFailed,
    exportExcelPlanActionSuccess,
    exportExcelPlanActionFailed,
    getDetailPlanActionSuccess,
    getDetailPlanActionFailed,
    getObjectiveMonthItemDetailSuccess,
    getObjectiveMonthItemDetailFailed,
    addPlanActionSuccess,
    addPlanActionFailed,
    treeListPlanActionSuccess,
    treeListPlanActionFailed,
    clonePlanActionFailed,
    clonePlanActionSuccess,
    kpiListPlanActionSuccess,
    kpiListPlanActionFailed,
    kpiFollowActionSuccess,
    kpiFollowActionFailed,
    getWorkListActionSuccess,
    getWorkListActionFailed,
    updateRequestActionSuccess,
    updateRequestActionFailed,
    getDetailAfterAddActionFailed,
    getDetailAfterAddActionSuccess,
    deleteJobsActionActionSuccess,
    deleteJobsActionActionFailed,
} from '@services/actions/planList';
import {
    getPlanListApi,
    getListUnitApi,
    exportExcelApi,
    getDetailPlanApi,
    deletePlanApi,
    fetchObjectiveMonthItemDetail,
    addPlanApi,
    treeListPlanApi,
    clonePlanApi,
    getKpiListPlanApi,
    getKpiFollowApi,
    getWorkListApi,
    updateRequestApi,
    deleteJobsApi,
    createRequestApi,
    getYearlyPeriodListApi,
    getMonthlyPeriodListApi,
} from '@services/apis/planListApi';
import {
    FETCH_PLAN_LIST,
    FETCH_UNIT_LIST,
    EXPORT_EXCEL,
    GET_DETAIL_PLAN,
    DELETE_PLAN,
    GET_OBJECTIVE_MONTH_ITEM_DETAIL,
    ADD_PLAN,
    TREE_LIST_PLAN,
    CLONE_PLAN,
    KPI_LIST_PLAN,
    KPI_FOLLOW,
    GET_WORK_LIST,
    UPDATE_REQUEST,
    GET_DETAIL_AFTER_ADD,
    DELETE_JOBS,
    CREATE_REQUEST,
    GET_NEXT_PERIOD,
} from '@services/types/planList';
import { call, put, takeLatest } from 'redux-saga/effects';

//TargetList
function* actionGetPlanList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getPlanListApi, params);
        
        // Check xem response có phải là error object không (từ axios catch)
        if (!response || response instanceof Error || !response.status) {
            yield put(getPlanListFailed(response || { error: 'Network error' }));
            yield put(fetchError(response || { error: 'Network error' }));
            return;
        }
        
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getPlanListSuccess(data.result));
            } else {
                yield put(getPlanListFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            // Status khác 200 → cũng phải reset loading
            yield put(getPlanListFailed({ error: `HTTP ${status}` }));
            yield put(fetchError({ error: `HTTP ${status}` }));
        }
    } catch (error) {
        yield put(getPlanListFailed(error));
        yield put(fetchError(error));
    }
}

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

const base64ToBlob = (
    base64,
    mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
) => {
    const b64 = base64.includes(',') ? base64.split(',')[1] : base64;
    const byteChars = atob(b64);
    const sliceSize = 1024;
    const byteArrays = [];
    for (let offset = 0; offset < byteChars.length; offset += sliceSize) {
        const slice = byteChars.slice(offset, offset + sliceSize);
        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) byteNumbers[i] = slice.charCodeAt(i);
        byteArrays.push(new Uint8Array(byteNumbers));
    }
    return new Blob(byteArrays, { type: mime });
};

function* actionExport(action) {
    try {
        const { params, fileName } = action.payload.params;

        const response = yield call(exportExcelApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                const { file } = data.result.DATA;
                const blob = base64ToBlob(file);
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                yield put(exportExcelPlanActionSuccess(data.result));
            } else {
                yield put(exportExcelPlanActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetDetailPlan(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getDetailPlanApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                yield put(getDetailPlanActionSuccess(data.result));
            } else {
                yield put(getDetailPlanActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionDeletePlan(action) {
    try {
        const { params, callback } = action.payload.params;

        const response = yield call(deletePlanApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Xóa kế hoạch thành công');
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

// Chi tiết mục tiêu trong tháng
function* actionGetObjectiveMonthItemDetail(action) {
    try {
        const { params } = action.payload;
        const response = yield call(fetchObjectiveMonthItemDetail, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getObjectiveMonthItemDetailSuccess(data.result));
            } else {
                yield put(getObjectiveMonthItemDetailFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionAddPlanSaga(action) {
    const { params, callback, errorCallback } = action.payload.params;
    try {
        const response = yield call(addPlanApi, params);
        const { status, data } = response;
        const id = data?.result?.DATA?.record?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // toastSuccess('Thêm kế hoạch thành công!');
                callback && callback(id);
                yield put(addPlanActionSuccess(data.result));
            } else {
                // Handle error case
                const errorMessage = data.result.MESSAGE || 'Lưu kế hoạch thất bại!';
                toastFail(errorMessage);
                errorCallback && errorCallback();
                yield put(addPlanActionFailed(data.result));
            }
        }
    } catch (error) {
        toastFail('Có lỗi xảy ra khi lưu kế hoạch!');
        errorCallback && errorCallback();
        yield put(fetchError(error));
    }
}

//tree
function* actionTreeListPlanSaga(action) {
    try {
        const { params } = action.payload.params;
        const response = yield call(treeListPlanApi, params);
        const { status, data } = response;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(treeListPlanActionSuccess(data.result));
            } else {
                yield put(fetchError(data.result));
                yield put(treeListPlanActionFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//clone
function* actionClonePlanSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(clonePlanApi, params);
        const { status, data } = response;
        const id = data?.result?.DATA?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(id);
                yield put(clonePlanActionSuccess(data.result));
            } else {
                yield put(fetchError(data.result));
                yield put(clonePlanActionFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//kpi
function* actionKpiListPlanSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(getKpiListPlanApi, params);
        const { status, data } = response;
        // const id = data?.result?.DATA?.id;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // callback && callback(id);
                yield put(kpiListPlanActionSuccess(data.result));
            } else {
                yield put(fetchError(data.result));
                yield put(kpiListPlanActionFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//kpi follow
function* actionKpiFollowSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(getKpiFollowApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(kpiFollowActionSuccess(data.result));
            } else {
                yield put(fetchError(data.result));
                yield put(kpiFollowActionFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//kpi follow
function* actionGetWorkListSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(getWorkListApi, params);
        const { status, data } = response;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // Merge request params (page, limit) vào success để reducer cập nhật đúng workListPagination.page
                const requestParams = action.payload.params?.params || {};
                yield put(getWorkListActionSuccess({
                    ...data.result,
                    params: { params: requestParams },
                }));
            } else {
                yield put(fetchError(data.result));
                yield put(getWorkListActionFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//Update Request
function* actionUpdateRequestSaga(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(updateRequestApi, params);
        const { status, data } = response;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                yield put(updateRequestActionSuccess(data.result));
            } else {
                yield put(fetchError(data.result));
                yield put(updateRequestActionFailed(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//GET DETAIL AFTER ADD
function* actionGetDetailAfterAddPlan(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getDetailPlanApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                yield put(getDetailAfterAddActionSuccess(data.result));
            } else {
                yield put(getDetailAfterAddActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//actionDeleteJobs
function* actionDeleteJobs(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(deleteJobsApi, params);
        const { status, data } = response;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                toastSuccess('Xóa công việc thành công!');
                yield put(deleteJobsActionActionSuccess());
            } else {
                yield put(deleteJobsActionActionFailed());
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//action
function* actionCreateRequestSaga(action) {
    const { params, callback, errorCallback } = action.payload.params;
    try {
        const response = yield call(createRequestApi, params);
        const { status, data } = response;

        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Trình hiệu lực thành công!');
                callback && callback(data.result.DATA);
            } else {
                // Handle error case
                const errorMessage = data.result.MESSAGE || 'Trình hiệu lực thất bại!';
                toastFail(errorMessage);
                errorCallback && errorCallback();
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        toastFail('Có lỗi xảy ra khi trình hiệu lực!');
        errorCallback && errorCallback();
        yield put(fetchError(error));
    }
}

//get next period
function* actionGetNextPeriodSaga(action) {
    const { params, callback, errorCallback } = action.payload.params;
    try {
        const { login, yearly_period_id, monthly_period_id, limit = 1000, page = 1 } = params;

        // 1. Get yearly period list
        const yearlyResponse = yield call(getYearlyPeriodListApi, {
            login,
            params: {
                limit,
                page,
                filter_conditions: {
                    keyword: '',
                    get_past: false,
                }
            }
        });
        if (yearlyResponse?.status !== 200 || yearlyResponse?.data?.result?.RESULT !== 'SUCCESS') {
            throw new Error('Không đủ điều kiện tạo báo cáo kỳ sau');
        }

        const yearlyRecords = yearlyResponse?.data?.result?.DATA?.records || [];
        const yearlyIndex = yearlyRecords.findIndex(item => item.id === yearly_period_id);
        
        if (yearlyIndex === -1) {
            throw new Error('Không đủ điều kiện tạo báo cáo kỳ sau');
        }

        // 2. Get monthly period list for current yearly period
        const monthlyResponse = yield call(getMonthlyPeriodListApi, {
            login,
            params: { yearly_period_id }
        });
        
        if (monthlyResponse?.status !== 200 || monthlyResponse?.data?.result?.RESULT !== 'SUCCESS') {
            throw new Error('Không đủ điều kiện tạo báo cáo kỳ sau');
        }

        const monthlyRecords = monthlyResponse?.data?.result?.DATA?.records || [];
        const monthlyIndex = monthlyRecords.findIndex(item => item.id === monthly_period_id);
        
        if (monthlyIndex === -1) {
            throw new Error('Không đủ điều kiện tạo báo cáo kỳ sau');
        }

        let nextMonthlyPeriod = null;
        let yearlyPeriod = null;

        // 3. Check if not last monthly period in current year
        if (monthlyIndex < monthlyRecords.length - 1) {
            nextMonthlyPeriod = monthlyRecords[monthlyIndex + 1];
            yearlyPeriod = yearlyRecords[yearlyIndex];
        } else {
            // 4. If last monthly period, check next yearly period
            if (yearlyIndex >= yearlyRecords.length - 1) {
                errorCallback && errorCallback('Không đủ điều kiện tạo báo cáo kỳ sau');
                return;
            }

            yearlyPeriod = yearlyRecords[yearlyIndex + 1];
            
            // 5. Get monthly periods for next yearly period
            const nextMonthlyResponse = yield call(getMonthlyPeriodListApi, {
                login,
                params: { yearly_period_id: yearlyPeriod?.id }
            });
            
            if (nextMonthlyResponse?.status !== 200 || nextMonthlyResponse?.data?.result?.RESULT !== 'SUCCESS') {
                throw new Error('Không đủ điều kiện tạo báo cáo kỳ sau');
            }

            const nextMonthlyRecords = nextMonthlyResponse?.data?.result?.DATA?.records || [];
            if (nextMonthlyRecords.length === 0) {
                errorCallback && errorCallback('Không đủ điều kiện tạo báo cáo kỳ sau');
                return;
            }

            nextMonthlyPeriod = nextMonthlyRecords[0];
        }

        callback && callback(nextMonthlyPeriod, yearlyPeriod);
    } catch (error) {
        console.error('Get next period error:', error);
        errorCallback && errorCallback(error.message || 'Có lỗi xảy ra');
    }
}

export function* watchPlanList() {
    yield takeLatest(FETCH_PLAN_LIST, actionGetPlanList);
    yield takeLatest(FETCH_UNIT_LIST, actionGetUnitList);
    yield takeLatest(EXPORT_EXCEL, actionExport);
    yield takeLatest(GET_DETAIL_PLAN, actionGetDetailPlan);
    yield takeLatest(DELETE_PLAN, actionDeletePlan);
    yield takeLatest(GET_OBJECTIVE_MONTH_ITEM_DETAIL, actionGetObjectiveMonthItemDetail);
    yield takeLatest(ADD_PLAN, actionAddPlanSaga);
    yield takeLatest(CLONE_PLAN, actionClonePlanSaga);
    yield takeLatest(TREE_LIST_PLAN, actionTreeListPlanSaga);
    yield takeLatest(KPI_LIST_PLAN, actionKpiListPlanSaga);
    yield takeLatest(KPI_FOLLOW, actionKpiFollowSaga);
    yield takeLatest(GET_WORK_LIST, actionGetWorkListSaga);
    yield takeLatest(UPDATE_REQUEST, actionUpdateRequestSaga);
    yield takeLatest(GET_DETAIL_AFTER_ADD, actionGetDetailAfterAddPlan);
    yield takeLatest(DELETE_JOBS, actionDeleteJobs);
    yield takeLatest(CREATE_REQUEST, actionCreateRequestSaga);
    yield takeLatest(GET_NEXT_PERIOD, actionGetNextPeriodSaga);
}
