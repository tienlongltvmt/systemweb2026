import { toastFail, toastSuccess } from '@commons/utils';
import { UNIT_TYPE } from '@components/KPIBoardManagement/constant';
import { fetchError } from '@services/actions/common';
import {
    checkCreateObjectiveFailed,
    checkCreateObjectiveSuccess,
    createAssignedTargetsFailed,
    createAssignedTargetsSuccess,
    createAssignmentTableFailed,
    createAssignmentTableSuccess,
    deleteKPIV1Failed,
    deleteKPIV1Success,
    detailKPIFailed,
    detailKPISuccess,
    exportExcelKpiActionFailed,
    exportExcelKpiActionSuccess,
    getCloneKpiActionFailed,
    getCloneKpiActionSuccess,
    getDetailKpiActionFailed,
    getDetailKpiActionSuccess,
    getGroupKpiListFailed,
    getGroupKpiListSuccess,
    getKpiListFailed,
    getKpiListSuccess,
    getMemberGroupKpiListFailed,
    getMemberGroupKpiListSuccess,
    getUnitListFailed,
    getUnitListSuccess,
    submitProfileFailed,
    submitProfileSuccess,
} from '@services/actions/kpiList';
import { getTargetListFailed, getTargetListSuccess } from '@services/actions/targetList';
import {
    checkCreateObjectiveApi,
    createAssignedTargetsApi,
    createAssignmentTableApi,
    deleteApi,
    deleteKpiApi,
    detailApi,
    exportExcelApi,
    getCloneKpiApi,
    getDepartmentGroupKpiApi,
    getDetailKpiApi,
    getGroupKpiListApi,
    getKpiListApi,
    getListUnitApi,
    getMemberGroupKpiApi,
    getRequestAssignListApi,
    submitAssignedTargetsApi,
    submitProfileApi,
    updateAssignedTargetsApi,
} from '@services/apis/kpiListApi';
import { fetchListKpiDashboardApi } from '@services/apis/teamLeaderKpiApi';
import {
    CHECK_CREATE_OBJECTIVE,
    CREATE_ASSIGNED_TARGETS,
    CREATE_ASSIGNMENT_TABLE,
    DELETE_KPI,
    DELETE_V1_KPI,
    DETAIL_KPI,
    EXPORT_EXCEL,
    FETCH_GROUP_KPI_LIST,
    FETCH_KPI_LIST,
    FETCH_MEMBER_GROUP_KPI_LIST,
    FETCH_REQUEST_ASSIGN_LIST,
    FETCH_UNIT_LIST,
    GET_CLONE_KPI,
    GET_DETAIL_KPI,
    SUBMIT_PROFILE_KPI,
} from '@services/types/kpiList';
import { call, put, select, takeLatest } from 'redux-saga/effects';

//TargetList
function* actionGetKpiList(action) {
    const { params, unitType } = action.payload;
    try {
        switch (unitType) {
            case 'assign-config': {
                const response = yield call(getKpiListApi, params);
                const { status, data } = response;
                if (status === 200) {
                    if (data && data.result.RESULT === 'SUCCESS') {
                        yield put(getKpiListSuccess(data.result));
                    } else {
                        yield put(getKpiListFailed(data.result));
                        yield put(fetchError(data.result));
                    }
                }
                break;
            }

            case UNIT_TYPE.TEAM_LEAD: {
                const response = yield call(fetchListKpiDashboardApi, params);
                const { status: leadStatus, data: leadData } = response;
                if (leadStatus === 200) {
                    if (leadData?.result?.RESULT === 'SUCCESS') {
                        yield put(getKpiListSuccess(leadData.result));
                    } else {
                        yield put(getKpiListFailed(leadData.result));
                        yield put(fetchError(leadData.result));
                    }
                }
                break;
            }

            case 'assign-department-head-config': {
                const response = yield call(fetchListKpiDashboardApi, params);
                const { status: leadStatus, data: leadData } = response;
                if (leadStatus === 200) {
                    if (leadData?.result?.RESULT === 'SUCCESS') {
                        yield put(getKpiListSuccess(leadData.result));
                    } else {
                        yield put(getKpiListFailed(leadData.result));
                        yield put(fetchError(leadData.result));
                    }
                }
                break;
            }

            default:
                break;
        }
    } catch (error) {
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
        const { params } = action.payload;

        const response = yield call(exportExcelApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                const { file } = data.result.DATA;
                const blob = base64ToBlob(file);
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'export.xlsx';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                yield put(exportExcelKpiActionSuccess(data.result));
            } else {
                yield put(exportExcelKpiActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetDetailKpi(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getDetailKpiApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getDetailKpiActionSuccess(data.result));
                if (typeof callback === 'function') {
                    yield call(callback(data.result.DATA));
                }
            } else {
                yield put(getDetailKpiActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetCLoneKpi(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getCloneKpiApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getCloneKpiActionSuccess(data.result));
                toastSuccess('Clone bảng giao KPI thành công!');
                if (typeof callback === 'function') {
                    yield call(callback(data.result.DATA));
                }
            } else {
                yield put(getCloneKpiActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionDeleteKpi(action) {
    try {
        const { params, callback } = action.payload.params;

        const response = yield call(deleteKpiApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Xóa bảng giao KPI thành công!');
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                toastFail('Xóa bảng giao KPI thất bại!');
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetGroupKpiList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getGroupKpiListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getGroupKpiListSuccess(data.result));
            } else {
                yield put(getGroupKpiListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCreateAssignmentTable(action) {
    const { params, unitType, callback } = action.payload;

    try {
        switch (unitType) {
            case 'assign-config':
                const response = yield call(createAssignmentTableApi, params);
                const { status, data } = response;
                if (status === 200) {
                    if (data && data.result.RESULT === 'SUCCESS') {
                        yield put(createAssignmentTableSuccess(data.result));
                        if (typeof callback === 'function') {
                            yield call(callback(data.result.DATA));
                        }
                    } else {
                        yield put(createAssignmentTableFailed(data.result));
                        yield put(fetchError(data.result));
                    }
                }
                break;

            default:
                break;
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetMemberGroupKpiList(action) {
    try {
        const { params, callback } = action.payload;

        // 👇 lấy type từ Redux state thay vì từ payload
        const type = yield select((state) => state.kpiList.type);
        let response;
        if (type === 'employee') {
            response = yield call(getMemberGroupKpiApi, params);
        } else if (type === 'department') {
            response = yield call(getDepartmentGroupKpiApi, params);
        } else {
            throw new Error(`Invalid type in state: ${type}`);
        }

        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getMemberGroupKpiListSuccess(data.result));
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                yield put(getMemberGroupKpiListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCreateAssigned(action) {
    try {
        const { params, id, type, hook, callback } = action.payload;
        const response = yield call(
            type == 'draff'
                ? id
                    ? updateAssignedTargetsApi
                    : createAssignedTargetsApi
                : submitAssignedTargetsApi,
            params
        );
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(
                    type == 'draff'
                        ? hook
                            ? 'Gửi bảng giao KPI thành công!'
                            : 'Lưu nháp bảng giao KPI thành công!'
                        : 'Gửi bảng giao KPI thành công!'
                );
                yield put(createAssignedTargetsSuccess(data.result));
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                yield put(createAssignedTargetsFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionDetailKpi(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(detailApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(detailKPISuccess(data.result));
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                yield put(detailKPIFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionDeleteV1Kpi(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(deleteApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(deleteKPIV1Success(data.result));
                toastSuccess('Bỏ giao KPI thành công!');
                if (typeof callback === 'function') {
                    yield call(callback);
                }
            } else {
                yield put(deleteKPIV1Failed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* asubmitProfileKpi(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(submitProfileApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(submitProfileSuccess(data.result));
                if (typeof callback === 'function') {
                    yield call(callback(data.result.DATA));
                }
            } else {
                yield put(submitProfileFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetRequestAssignList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getRequestAssignListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getTargetListSuccess(data.result));
            } else {
                yield put(getTargetListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCheckCreateObjective(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(checkCreateObjectiveApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'ERROR') {
                toastFail(data?.result.MESSAGE);
                yield put(checkCreateObjectiveFailed(data));
                yield put(fetchError(data));
            } else if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(data?.result?.DATA);
                yield put(checkCreateObjectiveSuccess(data.result));
            } else {
                console.log('Saga - API failed:', data.result);
                yield put(checkCreateObjectiveFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        console.error('Saga - Error:', error);
        yield put(checkCreateObjectiveFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchKpiList() {
    yield takeLatest(FETCH_KPI_LIST, actionGetKpiList);
    yield takeLatest(FETCH_UNIT_LIST, actionGetUnitList);
    yield takeLatest(EXPORT_EXCEL, actionExport);
    yield takeLatest(GET_DETAIL_KPI, actionGetDetailKpi);
    yield takeLatest(GET_CLONE_KPI, actionGetCLoneKpi);
    yield takeLatest(DELETE_KPI, actionDeleteKpi);
    yield takeLatest(FETCH_GROUP_KPI_LIST, actionGetGroupKpiList);
    yield takeLatest(CREATE_ASSIGNMENT_TABLE, actionCreateAssignmentTable);
    yield takeLatest(FETCH_MEMBER_GROUP_KPI_LIST, actionGetMemberGroupKpiList);
    yield takeLatest(CREATE_ASSIGNED_TARGETS, actionCreateAssigned);
    yield takeLatest(DETAIL_KPI, actionDetailKpi);
    yield takeLatest(DELETE_V1_KPI, actionDeleteV1Kpi);
    yield takeLatest(SUBMIT_PROFILE_KPI, asubmitProfileKpi);
    yield takeLatest(FETCH_REQUEST_ASSIGN_LIST, actionGetRequestAssignList);
    yield takeLatest(CHECK_CREATE_OBJECTIVE, actionCheckCreateObjective);
}
