import { call, put, takeLatest } from "@redux-saga/core/effects";
import { fetchError } from "@services/actions/common";
import { toastFail, toastSuccess } from "@commons/utils";
import { MESSAGE_DFFAULT } from "@constants/mesage";
import {
  createListWorkFlowActionFailed,
  createListWorkFlowActionSuccess,
  deleteWorkFlowActionFailed,
  deleteWorkFlowActionSuccess,
  getListStageAction,
  getListStageActionFailed,
  getListStageActionSuccess,
  getListWorkFlowActionFailed,
  getListWorkFlowActionSuccess,
  getListCategoryV2Success,
  getListCategoryV2Failed,
  getListAttributeByTypeSuccess,
  getListAttributeByTypeFailed,
  actionUpdateActiveWorkFlowSuccess,
  actionUpdateActiveWorkFlowFailed,
} from "@services/actions/workflow";
import {
  createWorkFlowApi,
  deleteWorkFlow,
  getListStage,
  getListWorkFlowApi,
  getListCategoryV2,
  getListAttributeByType,
  updateActiveWorkflowApi
} from "@services/apis/workflow";
import {
  FETCH_CREATE_WORKFLOW,
  FETCH_DELETE_WORKFLOW,
  FETCH_GET_LIST_STAGE,
  FETCH_GET_LIST_WORKFLOW,
  FETCH_GET_LIST_CATEGORY_V2,
  FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE,
  FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW,
} from "@services/types/workflow";

function* actionGetListWorkFlow(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListWorkFlowApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(getListWorkFlowActionSuccess(data.result));
      } else {
        yield put(getListWorkFlowActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListWorkFlowActionFailed(data.result));
    }
  } catch (error) {
    yield put(getListWorkFlowActionFailed(error));
    yield put(fetchError(error));
  }
}

function* actionGetListStage(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListStage, params);
    const { status, data } = response;
    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(getListStageActionSuccess(data.result));
      } else {
        yield put(getListStageActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListStageActionFailed(data.result));
    }
  } catch (error) {
    yield put(getListStageActionFailed(error));
    yield put(fetchError(error));
  }
}

function* actionGetListCategoryV2(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListCategoryV2, params);
    const { status, data } = response;
    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(getListCategoryV2Success(data.result));
      } else {
        yield put(getListCategoryV2Failed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListCategoryV2Failed(data.result));
    }
  } catch (error) {
    yield put(getListCategoryV2Failed(error));
    yield put(fetchError(error));
  }
}

function* actionCreateWorkFlow(action) {
  try {
    const { payload, history } = action;

    const { params } = payload;
    const response = yield call(createWorkFlowApi, params);

    const { status, data } = response;


    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        toastSuccess(
          data?.result?.MESSAGE ? data?.result?.MESSAGE :
          !params?.workflow_data?.id
            ? "Tạo mới thành công"
            : "Lưu thành công"
        );
        yield put(createListWorkFlowActionSuccess(data.result));
      } else {
        toastFail( data?.result?.MESSAGE ? data?.result?.MESSAGE :
          !params?.workflow_data?.id
            ? "Tạo mới không thành công"
            : "Lưu không thành công"
        );
        yield put(createListWorkFlowActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    }else{
      toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE :
        !params?.workflow_data?.id
          ? "Tạo mới không thành công"
          : "Lưu không thành công");
      yield put(createListWorkFlowActionFailed(data?.result || 'error'));
    }
  } catch (error) { 
    toastFail(
      error?.error?.data?.message 
        ?  error?.error?.data?.message  : " Đã có lỗi xảy ra"
    );
    yield put(createListWorkFlowActionFailed(error));
    yield put(fetchError(error));
  }
}

function* actionDeleteWorkFlow(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(deleteWorkFlow, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        toastSuccess(data?.result?.MESSAGE || "Xóa thành công");
        yield put(deleteWorkFlowActionSuccess(data.result));
      } else {
        toastFail(data?.result?.MESSAGE || "Xóa không thành công");

        yield put(deleteWorkFlowActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      toastFail(data?.result?.MESSAGE || "Xóa không thành công");

      yield put(deleteWorkFlowActionFailed(data.result));
    }
  } catch (error) {
    toastFail(data?.result?.MESSAGE || "Xóa không thành công");

    yield put(deleteWorkFlowActionFailed(error));
    yield put(fetchError(error));
  }
}

function* actionGetAttributeByType(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListAttributeByType, params);
    const { status, data } = response;
    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        yield put(getListAttributeByTypeSuccess(data.result));
      } else {
        yield put(getListAttributeByTypeFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListAttributeByTypeFailed(data.result));
    }
  } catch (error) {
    yield put(getListAttributeByTypeFailed(error));
    yield put(fetchError(error));
  }
}

function* actionUpdateActiveWorkFlow(action) {
  try {
    const { payload, history } = action;

    const { params } = payload;
    const response = yield call(updateActiveWorkflowApi, params);

    const { status, data } = response;


    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        toastSuccess(data?.result?.MESSAGE ? data?.result?.MESSAGE  : "Lưu thành công");
    
           
        yield put(actionUpdateActiveWorkFlowSuccess(data.result));
      } else {
        toastFail( data?.result?.MESSAGE ? data?.result?.MESSAGE   : "Lưu không thành công");
     
        yield put(actionUpdateActiveWorkFlowFailed(data?.result || 'error'));
        yield put(fetchError(data?.result || 'error'));
      }
    }else{
      toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE : "Lưu không thành công");
      yield put(actionUpdateActiveWorkFlowFailed(data?.result || 'error'));
    }
  } catch (error) { 
    toastFail(
      error?.data?.message || "Đã có lỗi xảy ra"
    );
    yield put(actionUpdateActiveWorkFlowFailed(error));
    yield put(fetchError(error));
  }
}
export function* watchWorkFlow() {
  yield takeLatest(FETCH_GET_LIST_WORKFLOW, actionGetListWorkFlow);
  yield takeLatest(FETCH_CREATE_WORKFLOW, actionCreateWorkFlow);
  yield takeLatest(FETCH_DELETE_WORKFLOW, actionDeleteWorkFlow);
  yield takeLatest(FETCH_GET_LIST_STAGE, actionGetListStage);
  yield takeLatest(FETCH_GET_LIST_CATEGORY_V2, actionGetListCategoryV2);
  yield takeLatest(
    FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE,
    actionGetAttributeByType
  );
  yield takeLatest(
    FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW,
    actionUpdateActiveWorkFlow
  );
}
