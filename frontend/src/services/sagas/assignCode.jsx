import { call, put, takeLatest } from "@redux-saga/core/effects";
import { fetchError } from "@services/actions/common";
import { toastFail, toastSuccess } from "@commons/utils";
import { MESSAGE_DFFAULT } from "@constants/mesage";
import {
  getListDepartmentAction,
  getListDepartmentActionSuccess,
  getListDepartmentActionFailed,
  getListEmployeeAction,
  getListEmployeeActionSuccess,
  getListEmployeeActionFailed,
  deleteAssignCodeAction,
  deleteAssignCodeActionSuccess,
  deleteAssignCodeActionFailed,
  getListCodeAction,
  getListCodeActionSuccess,
  getListCodeActionFailed,
  searchListCodeActionFailed,
  searchListCodeActionSuccess,
  actionSearchListDepartmentSuccess,
  actionSearchListDepartmentFailed,
  actionGetListDepartmentInStageSucess,
  actionGetListDepartmentInStageFailed,
} from "@services/actions/assignCode";
import {
  getListDepartmentApi,
  getListEmployeeApi,
  getListCodeApi,
  deleteAssignCode,
} from "@services/apis/assignCode";
import {
  FETCH_GET_LIST_DEPARTMENTV2,
  FETCH_GET_LIST_EMPLOYEEV2,
  FETCH_DELETE_ASSIGN_CODE,
  FETCH_GET_LIST_CODE,
  FETCH_SEARCH_LIST_CODE,
  FETCH_SEARCH_LIST_DEPARTMENT,
  FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE,
} from "@services/types/assignCode";

function* actionGetListDepartment(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListDepartmentApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(getListDepartmentActionSuccess(data.result));
      } else {
        yield put(getListDepartmentActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListDepartmentActionFailed(data.result));
    }
  } catch (error) {
    yield put(getListDepartmentActionFailed(error));
    yield put(fetchError(error));
  }
}
function* actionGetListDepartmentInStage(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListDepartmentApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(actionGetListDepartmentInStageSucess(data.result));
      } else {
        yield put(actionGetListDepartmentInStageFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(actionGetListDepartmentInStageFailed(data.result));
    }
  } catch (error) {
    yield put(actionGetListDepartmentInStageFailed(error));
    yield put(fetchError(error));
  }
}


function* actionGetListCode(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListCodeApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(getListCodeActionSuccess(data.result));
      } else {
        yield put(getListCodeActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListCodeActionFailed(data.result));
    }
  } catch (error) {
    yield put(getListCodeActionFailed(error));
    yield put(fetchError(error));
  }
}


function* actionGetListEmployee(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListEmployeeApi, params);
    const { status, data } = response;
    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(getListEmployeeActionSuccess(data.result));
      } else {
        yield put(getListEmployeeActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListEmployeeActionFailed(data.result));
    }
  } catch (error) {
    yield put(getListEmployeeActionFailed(error));
    yield put(fetchError(error));
  }
}

function* actionDeleteAssignCode(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(deleteAssignCode, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        toastSuccess(data?.result?.MESSAGE || "Xóa thành công");
        yield put(deleteAssignCodeActionSuccess(data.result));
      } else {
        toastFail(data?.result?.MESSAGE || "Xóa không thành công");

        yield put(deleteAssignCodeActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      toastFail(data?.result?.MESSAGE || "Xóa không thành công");

      yield put(deleteAssignCodeActionFailed(data.result));
    }
  } catch (error) {
    toastFail(data?.result?.MESSAGE || "Xóa không thành công");

    yield put(deleteAssignCodeActionFailed(error));
    yield put(fetchError(error));
  }
}



function* actionSearchListByCode(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListCodeApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(searchListCodeActionSuccess(data.result));
      } else {
        yield put(searchListCodeActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(searchListCodeActionFailed(data.result));
    }
  } catch (error) {
    yield put(searchListCodeActionFailed(error));
    yield put(fetchError(error));
  }
}

function* actionSearchListDepartment(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListDepartmentApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(actionSearchListDepartmentSuccess(data.result));
      } else {
        yield put(actionSearchListDepartmentFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(actionSearchListDepartmentFailed(data.result));
    }
  } catch (error) {
    yield put(actionSearchListDepartmentFailed(error));
    yield put(fetchError(error));
  }
}



export function* watchAssignCode() {
  yield takeLatest(FETCH_GET_LIST_DEPARTMENTV2, actionGetListDepartment);
  yield takeLatest(FETCH_GET_LIST_EMPLOYEEV2, actionGetListEmployee);
  yield takeLatest(FETCH_DELETE_ASSIGN_CODE, actionDeleteAssignCode);
  yield takeLatest(FETCH_GET_LIST_CODE, actionGetListCode);
  yield takeLatest(FETCH_SEARCH_LIST_CODE, actionSearchListByCode);
  yield takeLatest(FETCH_SEARCH_LIST_DEPARTMENT,actionSearchListDepartment);
  yield takeLatest(FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE,actionGetListDepartmentInStage);
}
