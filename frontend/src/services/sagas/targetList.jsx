import { toastSuccess, toastFail } from '@commons/utils';
import { fetchError } from '@services/actions/common';
import {
    addTargetForMonthActionFailed,
    addTargetForMonthActionSuccess,
    addTargetTreeListActionFailed,
    addTargetTreeListActionSuccess,
    applyWithMonthActionFailed,
    applyWithMonthActionSuccess,
    deleteTargetActionFailed,
    deleteTargetActionSuccess,
    getDetailTargetActionFailed,
    getDetailTargetActionSuccess,
    getPossitionListFailed,
    getPossitionListSuccess,
    getSearchTreeListActionFailed,
    getSearchTreeListActionSuccess,
    getTargetListFailed,
    getTargetListSuccess,
    getUnitListFailed,
    getUnitListSuccess,
    submitTargetActionFailed,
    submitTargetActionSuccess,
    getRequestTypesForObjectiveFalse,
    getRequestTypesForObjectiveSuccess,
    getChildTargetActionSuccess,
    getChildTargetActionFailed,
    createObjectiveSuccess,
    createObjectiveFalse,
    updateObjectiveSuccess,
    updateObjectiveFalse,
    createNewVersionSuccess,
    createNewVersionFalse,
    getTargetMonthFalse,
    getTargetMonthSuccess,
    getCloneTargetFalse,
    getCloneTargetSuccess,
    exportExcelTargetSuccess,
    exportExcelTargetFalse,
    checkCreateObjectiveSuccess,
    checkCreateObjectiveFailed,
    getMonthlyPeriodListSuccess,
    getMonthlyPeriodListFailed,
    submitObjectiveRequestSuccess,
    submitObjectiveRequestFailed,
    getYearlyPeriodListTargetSuccess,
    getYearlyPeriodListTargetFailed,
} from '@services/actions/targetList';
import {
    addTargetForMonthApi,
    applyWithMonthApi,
    deleteTargetApi,
    getAddTargetTreeApi,
    getDetailTargetApi,
    submitObjectiveRequestApi,
    getListPossitionApi,
    getListUnitApi,
    getSearchTargetTreeApi,
    getTargetListApi,
    submitTargetApi,
    getObjectiveYearByRequestType,
    getChildTargetApi,
    createObjectiveApi,
    updateObjectiveApi,
    createNewVersionApi,
    getTargetMonthApi,
    getCloneTargetApi,
    
    searchTargetApi,
    craeteRequestTargetApi,
    exportExcelApiTarget,
    checkCreateObjectiveApi,
    getMonthlyPeriodListApi,
    getYearlyPeriodListTargetApi,
} from '@services/apis/targetListApi';
import {
    ADD_TARGET_FOR_MONTH,
    ADD_TARGET_TREE,
    APPLY_WITH_MONTH,
    DELETE_TARGET,
    FETCH_POSSITION_LIST,
    FETCH_TARGET_LIST,
    FETCH_UNIT_LIST_TARGET,
    GET_DETAIL_TARGET,
    SEARCH_TARGET_TREE,
    SUBMIT_TARGET,
    GET_REQUEST_TYPES_FOR_OBJECTTIVE,
    GET_CHILD_TARGET,
    CREATE_OBJECTIVE,
    UPDATE_OBJECTIVE,
    CREATE_NEW_VERSION,
    GET_TARGET_MONTH,
    GET_CLONE_TARGET,
    CREATE_REQUEST_TARGET,
    EXPORT_EXCEL_TARGET,
    CHECK_CREATE_OBJECTIVE,
    GET_MONTHLY_PERIOD_LIST,
    SUBMIT_OBJECTIVE_REQUEST,
    TARGET_GET_YEARLY_PERIOD_LIST,
} from '@services/types/targetList';
import { call, put, takeLatest, takeEvery } from 'redux-saga/effects';
import { downloadBase64Excel } from '@components/GoalManagement/helper';

//Unit
function* actionGetUnitList(action) {
    try {
        const { params } = action.payload;
        console.log('🚀 getUnitListActionTarget CALLED with params:', params);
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

//possition
function* actionGetPossitionList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getListPossitionApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getPossitionListSuccess(data.result));
            } else {
                yield put(getPossitionListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//TargetList
function* actionGetTargetList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getTargetListApi, params);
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

function* actionGetListMissionFunction(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getObjectiveYearByRequestType, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getRequestTypesForObjectiveSuccess(data.result));
            } else {
                yield put(getRequestTypesForObjectiveFalse(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionCreateObjective(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(createObjectiveApi, params);
        const { status, data } = response;
        const idNewTarget = data?.result?.DATA?.record?.id;
        
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // Không hiển thị toast ở đây nữa, để callback tự xử lý
                callback && callback(idNewTarget);
                yield put(createObjectiveSuccess(data.result));
            } else {
                // Hiển thị error message từ API
                const errorMessage = data?.result?.MESSAGE || 'Có lỗi xảy ra khi tạo mục tiêu';
                toastFail(errorMessage);
                yield put(createObjectiveFalse(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        const errorMessage = error?.result?.MESSAGE || error?.message || 'Có lỗi xảy ra khi tạo mục tiêu';
        toastFail(errorMessage);
        yield put(fetchError(error));
    }
}

function* actionUpdateObjective(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(updateObjectiveApi, params);
        const { status, data } = response;
        
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // Không hiển thị toast ở đây nữa, để callback tự xử lý
                callback && callback(data.result.DATA);
                yield put(updateObjectiveSuccess(data.result));
            } else {
                // Hiển thị error message từ API
                const errorMessage = data?.result?.MESSAGE || 'Có lỗi xảy ra khi cập nhật mục tiêu';
                toastFail(errorMessage);
                yield put(updateObjectiveFalse(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        const errorMessage = error?.result?.MESSAGE || error?.message || 'Có lỗi xảy ra khi cập nhật mục tiêu';
        toastFail(errorMessage);
        yield put(fetchError(error));
    }
}

function* actionCreateNewVersion(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(createNewVersionApi, params);
        const { status, data } = response;
        
        console.log('=== CREATE NEW VERSION API RESPONSE ===');
        console.log(JSON.stringify(data?.result, null, 2));
        console.log('=======================================');
        
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess('Tạo phiên bản mới thành công');
                callback && callback(data.result.DATA);
                yield put(createNewVersionSuccess(data.result));
            } else {
                yield put(createNewVersionFalse(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//search SEARCH_TARGET_TREE
function* actionSearchTargetTree(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getSearchTargetTreeApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getSearchTreeListActionSuccess(data.result));
            } else {
                yield put(getSearchTreeListActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//ADD_TARGET_TREE
function* actionAddTargetTree(action) {
    try {
        const { params, callback } = action.payload.params;

        const response = yield call(getAddTargetTreeApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                yield put(addTargetTreeListActionSuccess(data.result));
            } else {
                yield put(addTargetTreeListActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//APPLY_WITH_MONTH
function* actionApplyWithMonth(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(applyWithMonthApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                yield put(applyWithMonthActionSuccess(data.result));
            } else {
                yield put(applyWithMonthActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//ADD_TARGET_FOR_MONTH
function* actionAddTargetForMonth(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(addTargetForMonthApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                yield put(addTargetForMonthActionSuccess(data.result));
            } else {
                yield put(addTargetForMonthActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//SUBMIT_TARGET
function* actionSubmitTarget(action) {
    try {
        const { params } = action.payload;
        const response = yield call(submitTargetApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(submitTargetActionSuccess(data.result));
            } else {
                yield put(submitTargetActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//get detail
function* actionGetDetailTarget(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(getDetailTargetApi, params);
        const { status, data } = response;
        const idNew = data?.result?.DATA?.id;
        
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(idNew);
                yield put(getDetailTargetActionSuccess(data.result));
            } else {
                yield put(getDetailTargetActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//delete
function* actionDeleteTarget(action) {
    try {
        const { params, callback } = action.payload.params;

        const response = yield call(deleteTargetApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback();
                // yield put(deleteTargetActionSuccess(data.result));
            } else {
                // yield put(deleteTargetActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//get child target searchTargetApi
function* actionGetChildTarget(action) {
    try {
        const { params } = action.payload;
        const response = yield call(searchTargetApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getChildTargetActionSuccess(data.result));
            } else {
                yield put(getChildTargetActionFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//get target month
function* actionGetTargetMonth(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getTargetMonthApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getTargetMonthSuccess(data.result));
            } else {
                yield put(getTargetMonthFalse(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//get Get Clone
function* actionGetCloneTarget(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(getCloneTargetApi, params);
        const { status, data } = response;
        const idNewClone = data?.result?.DATA?.id;
        
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(idNewClone);
                yield put(getCloneTargetSuccess(data.result));
            } else {
                yield put(getCloneTargetFalse(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//export excel
function* actionExportExcelTarget(action) {
    try {
        const { params, fileName } = action.payload.params;
        const response = yield call(exportExcelApiTarget, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                downloadBase64Excel(data.result.DATA.file, `${fileName}.xlsx`);
                yield put(exportExcelTargetSuccess(data.result));
            } else {
                yield put(exportExcelTargetFalse(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//Create Request
function* actionCreateRequestTarget(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(craeteRequestTargetApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(data?.result?.DATA);
            } else {
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

//Check Create Objective
function* actionCheckCreateObjective(action) {
    try {
        const { params, callback } = action.payload.params;
        const response = yield call(checkCreateObjectiveApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                callback && callback(data?.result?.DATA);
                yield put(checkCreateObjectiveSuccess(data.result));
            } else {
                const errorMessage = data.result?.MESSAGE || 'Có lỗi xảy ra';
                toastFail(errorMessage);
                yield put(checkCreateObjectiveFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        const errorMessage = error?.result?.MESSAGE || error?.message || 'Có lỗi xảy ra';
        toastFail(errorMessage);
        yield put(checkCreateObjectiveFailed(error));
        yield put(fetchError(error));
    }
}

//Get Monthly Period List
function* actionGetMonthlyPeriodList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getMonthlyPeriodListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getMonthlyPeriodListSuccess(data.result));
            } else {
                yield put(getMonthlyPeriodListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(getMonthlyPeriodListFailed(error));
        yield put(fetchError(error));
    }
}

//Submit Objective Request (Trình hồ sơ)
function* actionSubmitObjectiveRequest(action) {
    try {
        const { params, callback, errorCallback } = action.payload;
        const response = yield call(submitObjectiveRequestApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                console.log('=== API create_request SUCCESS ===');
                console.log('Response:', data.result);
                console.log('callback exists?', !!callback);
                console.log('=== Calling SUCCESS callback with data.result ===');
                toastSuccess('Trình hồ sơ thành công');
                yield put(submitObjectiveRequestSuccess(data.result));
                if (callback) {
                    callback(data.result);
                    console.log('=== SUCCESS callback called ===');
                }
            } else {
                console.log('=== API create_request ERROR ===');
                console.log('Error response:', data.result);
                console.log('errorCallback exists?', !!errorCallback);
                // Hiển thị error message từ API
                const errorMessage = data.result?.MESSAGE || 'Có lỗi xảy ra khi trình hồ sơ';
                toastFail(errorMessage); // ✅ Hiển thị toast lỗi
                yield put(submitObjectiveRequestFailed(data.result));
                yield put(fetchError(data.result));
                // Gọi errorCallback nếu có
                if (errorCallback) {
                    console.log('=== Calling errorCallback ===');
                    errorCallback(data.result);
                }
            }
        }
    } catch (error) {
        console.error('=== API create_request EXCEPTION ===', error);
        const { errorCallback } = action.payload;
        console.log('errorCallback exists in catch?', !!errorCallback);
        toastFail('Có lỗi xảy ra khi trình hồ sơ'); // ✅ Hiển thị toast lỗi
        yield put(submitObjectiveRequestFailed(error));
        yield put(fetchError(error));
        // Gọi errorCallback nếu có
        if (errorCallback) {
            console.log('=== Calling errorCallback in catch ===');
            errorCallback(error);
        }
    }
}

//Get Yearly Period List
function* actionGetYearlyPeriodListTarget(action) {
    try {
        const { params, callback } = action.payload;
        const response = yield call(getYearlyPeriodListTargetApi, params);
        const { status, data } = response;
        if (status === 200 && data?.result?.RESULT === 'SUCCESS') {
            yield put(getYearlyPeriodListTargetSuccess(data.result.DATA));
            callback && callback(data.result.DATA);
        } else {
            yield put(getYearlyPeriodListTargetFailed(data?.result));
        }
    } catch (error) {
        yield put(getYearlyPeriodListTargetFailed(error));
    }
}

export function* watchTargetList() {
    yield takeLatest(FETCH_UNIT_LIST_TARGET, actionGetUnitList);
    yield takeLatest(FETCH_POSSITION_LIST, actionGetPossitionList);
    yield takeLatest(FETCH_TARGET_LIST, actionGetTargetList);
    yield takeLatest(SEARCH_TARGET_TREE, actionSearchTargetTree);
    yield takeLatest(ADD_TARGET_TREE, actionAddTargetTree);
    yield takeLatest(APPLY_WITH_MONTH, actionApplyWithMonth);
    yield takeLatest(ADD_TARGET_FOR_MONTH, actionAddTargetForMonth);
    yield takeLatest(SUBMIT_TARGET, actionSubmitTarget);
    yield takeLatest(GET_DETAIL_TARGET, actionGetDetailTarget);
    yield takeLatest(DELETE_TARGET, actionDeleteTarget);
    yield takeLatest(GET_REQUEST_TYPES_FOR_OBJECTTIVE, actionGetListMissionFunction);
    yield takeLatest(GET_CHILD_TARGET, actionGetChildTarget);
    yield takeLatest(CREATE_OBJECTIVE, actionCreateObjective);
    yield takeLatest(UPDATE_OBJECTIVE, actionUpdateObjective);
    yield takeLatest(CREATE_NEW_VERSION, actionCreateNewVersion);
    yield takeLatest(GET_TARGET_MONTH, actionGetTargetMonth);
    yield takeLatest(GET_CLONE_TARGET, actionGetCloneTarget);
    yield takeLatest(EXPORT_EXCEL_TARGET, actionExportExcelTarget);
    yield takeLatest(CREATE_REQUEST_TARGET, actionCreateRequestTarget);
    yield takeLatest(CHECK_CREATE_OBJECTIVE, actionCheckCreateObjective);
    yield takeLatest(GET_MONTHLY_PERIOD_LIST, actionGetMonthlyPeriodList);
    yield takeLatest(SUBMIT_OBJECTIVE_REQUEST, actionSubmitObjectiveRequest);
    yield takeEvery(TARGET_GET_YEARLY_PERIOD_LIST, actionGetYearlyPeriodListTarget);
}
