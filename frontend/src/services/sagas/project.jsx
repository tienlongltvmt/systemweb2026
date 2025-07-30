import { fetchError } from '@actions/common';
import { getListEmployeeFailed, getListEmployeeSuccess } from '@services/actions/dashboard';
import { getListProjectFailed, getListProjectSuccess,
    getListProjectInfoFailed, getListProjectInfoSuccess,
    getListProjectTaskSuccess, getListProjectTaskFailed,
    getListProjectCategorySuccess, getListProjectCategoryFailed,
    getListProjectTypeSuccess,getListProjectTypeFailed,
    getListProjectUserSuccess, getListProjectUserFailed,
    getListProjectDepartmentSuccess, getListProjectDepartmentFailed,
    importFileProjectSuccess, importFileProjectFailed,
    deleteProjectSuccess, deleteProjectFailed } from '@services/actions/project';
import { getListEmployeeApi, getListProjectApi, getListProjectTaskApi, getListProjectCategoryApi,
         getListProjectTypeApi, getListProjectUserApi, getListProjectDepartmentApi, importFileProjectApi,
         deleteProjectApi } from '@services/apis/project';
import { FETCH_GET_LIST_EMPLOYEE } from '@services/types/project';
import { FETCH_GET_LIST_PROJECT, FETCH_GET_LIST_PROJECT_TASK,
    FETCH_GET_LIST_PROJECT_INFO, FETCH_GET_LIST_PROJECT_CATEGORY, FETCH_GET_LIST_PROJECT_TYPE,
    FETCH_GET_LIST_PROJECT_USER, FETCH_GET_LIST_PROJECT_DEPARTMENT, FETCH_IMPORT_FILE_PROJECT, FETCH_DELETE_PROJECT } from '@services/types/project';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';
import {setListMenu,getListMenu} from '@commons/storage';

function* actionGetListProject(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListProjectApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                if (data?.result?.list_project.length > 0 ) {
                    setListMenu(data?.result?.list_project);
                }
                yield put(getListProjectSuccess(data.result));
            } else {
                yield put(getListProjectFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListProjectFailed(data.result));
        }
    } catch (error) {
        yield put(getListProjectFailed(error));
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
function* actionGetListProjectTask(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListProjectTaskApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListProjectTaskSuccess(data.result));
            } else {
                yield put(getListProjectTaskFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListProjectTaskFailed(data.result));
        }
    } catch (error) {
        yield put(getListProjectTaskFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListProjectInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListProjectApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListProjectInfoSuccess(data.result));
            } else {
                yield put(getListProjectInfoFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListProjectInfoFailed(data.result));
        }
    } catch (error) {
        yield put(getListProjectInfoFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListProjectCategory(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListProjectCategoryApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListProjectCategorySuccess(data.result));
            } else {
                yield put(getListProjectCategoryFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListProjectCategoryFailed(data.result));
        }
    } catch (error) {
        yield put(getListProjectCategoryFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListProjectType(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListProjectTypeApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListProjectTypeSuccess(data.result));
            } else {
                yield put(getListProjectTypeFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListProjectTypeFailed(data.result));
        }
    } catch (error) {
        yield put(getListProjectTypeFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListProjectUser(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListProjectUserApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListProjectUserSuccess(data.result));
            } else {
                yield put(getListProjectUserFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListProjectUserFailed(data.result));
        }
    } catch (error) {
        yield put(getListProjectUserFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListProjectDepartment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListProjectDepartmentApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListProjectDepartmentSuccess(data.result));
            } else {
                yield put(getListProjectDepartmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListProjectDepartmentFailed(data.result));
        }
    } catch (error) {
        yield put(getListProjectDepartmentFailed(error));
        yield put(fetchError(error));
    }
}

function* importFileProject(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(importFileProjectApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.RESULT === 'SUCCESS') {
                yield put(importFileProjectSuccess(data));
            } else {
                yield put(importFileProjectFailed(data));
                yield put(fetchError(data));
            }
        } else {
            yield put(importFileProjectFailed(data));
        }
    } catch (error) {
        yield put(importFileProjectFailed(error));
        yield put(fetchError(error));
    }
}

function* deleteProject(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(deleteProjectApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(deleteProjectSuccess(data.result));
            } else {
                yield put(deleteProjectFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(deleteProjectFailed(data.result));
        }
    } catch (error) {
        yield put(deleteProjectFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchProject() {
    yield takeLatest(FETCH_GET_LIST_PROJECT, actionGetListProject);
    yield takeLatest(FETCH_GET_LIST_EMPLOYEE, actionGetListEmployee);
    yield takeLatest(FETCH_GET_LIST_PROJECT_TASK, actionGetListProjectTask);
    yield takeLatest(FETCH_GET_LIST_PROJECT_INFO,actionGetListProjectInfo );
    yield takeLatest(FETCH_GET_LIST_PROJECT_CATEGORY,actionGetListProjectCategory );
    yield takeLatest(FETCH_GET_LIST_PROJECT_TYPE,actionGetListProjectType );
    yield takeLatest(FETCH_GET_LIST_PROJECT_USER,actionGetListProjectUser );
    yield takeLatest(FETCH_GET_LIST_PROJECT_DEPARTMENT,actionGetListProjectDepartment );
    yield takeLatest(FETCH_IMPORT_FILE_PROJECT,importFileProject );
    yield takeLatest(FETCH_DELETE_PROJECT,deleteProject );

}
