import { fetchError } from '@actions/common';
import {
  upLoadFileFailed,
  upLoadFileSuccess,
  getListRequestTypesSuccess,
  getListRequestTypesFailed,
  searchTopicNameSuccess,
  searchTopicNameFailed,
  downloadErrorFileSuccess,
  downloadErrorFileFailed,
  updateListRequestTypesFailed,
  updateListRequestTypesSuccess,
  getAllListAttributesSuccess,
  getAllListAttributesFailed,
  getDetailRequestTypeSuccess,
  getDetailRequestTypeFailed,
  actionSearchSuccess,
  actionSearchFailed,
} from '@services/actions/configurationTopic';
import {
  uploadFileImportApi,
  getListRequestTypesApi,
  searchApi,
  downloadErrorFileApi,
  updateListRequestType,
  getAllListAttributesApi,
} from '@services/apis/configurationTopic';
import {
  FETCH_UPLOAD_FILE_IMPORT_CONFIG,
  FETCH_GET_LIST_REQUEST_TYPES,
  FETCH_SEARCH_TOPIC_NAME,
  FETCH_DOWNLOAD_ERROR_FILE,
  FETCH_UPDATE_LIST_REQUEST_TYPES,
  FETCH_GET_ALL_LIST_ATTRIBUTES,
  FETCH_GET_DETAIL_REQUEST_TYPES,
  FETCH_SEARCH_REQUEST_TYPE
} from '@services/types/configurationTopic';
import { call, put, takeLatest } from 'redux-saga/effects';
import { toastFail, toastSuccess } from '@commons/utils';

function* actionUploadFile(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(uploadFileImportApi, params);
    const { status, data } = response;
    if (status === 200 && _.isEmpty(data.error)) {
      if (data && data.RESULT === 'SUCCESS') {
        yield put(upLoadFileSuccess(data));
      } else {
        yield put(upLoadFileFailed(data));
        yield put(fetchError(data));
      }
    } else {
      yield put(upLoadFileFailed(data));
    }
  } catch (error) {
    yield put(upLoadFileFailed(error));
    yield put(fetchError(error));
  }
}
function* actionDownloadErrorFile(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(downloadErrorFileApi, params);
    const { status, data } = response;
    if (status === 200) {
      // if (data && data.RESULT === "SUCCESS") {
      yield put(downloadErrorFileSuccess(data));
      // } else {
      // yield put(downloadErrorFileFailed(data));
      // yield put(fetchError(data));
      // }
    } else {
      yield put(downloadErrorFileFailed(data));
    }
  } catch (error) {
    yield put(downloadErrorFileFailed(error));
    yield put(fetchError(error));
  }
}
function* actionGetListRequestType(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListRequestTypesApi, params);
    const { status, data } = response;
    if (status === 200) {
      if (data && data.result.RESULT === 'SUCCESS') {
        yield put(getListRequestTypesSuccess(data.result));
      } else {
        yield put(getListRequestTypesFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getListRequestTypesFailed(data.result));
    }
  } catch (error) {
    yield put(getListRequestTypesFailed(error));
    yield put(fetchError(error));
  }
}
function* actionGetDetailRequestType(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(getListRequestTypesApi, params);
    const { status, data } = response;
    if (status === 200) {
      if (data && data.result.RESULT === 'SUCCESS') {
        yield put(getDetailRequestTypeSuccess(data.result));
      } else {
        yield put(getDetailRequestTypeFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getDetailRequestTypeFailed(data.result));
    }
  } catch (error) {
    yield put(getDetailRequestTypeFailed(error));
    yield put(fetchError(error));
  }
}
function* actionSearchTopicName(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;
    const response = yield call(searchApi, params);
    const { status, data } = response;
    if (status === 200) {
      if (data && data.result.RESULT === 'SUCCESS') {
        yield put(
          searchTopicNameSuccess({
            modelSearch: params.modelName,
            ...data.result,
          })
        );
      } else {
        yield put(
          searchTopicNameFailed({
            modelSearch: params.modelName,
            ...data.result,
          })
        );
        yield put(
          fetchError({ modelSearch: params.modelName, ...data.result })
        );
      }
    } else {
      yield put(
        searchTopicNameFailed({ modelSearch: params.modelName, ...data.result })
      );
    }
  } catch (error) {
    yield put(searchTopicNameFailed(error));
    yield put(fetchError(error));
  }
}

function* actionUpdateListRequestType(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;
    const response = yield call(updateListRequestType, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === 'SUCCESS') {
       toastSuccess(
          data?.result?.MESSAGE
            ? data?.result?.MESSAGE
            : 'Sửa chức năng nhiệm vụ thành công'
        );
        yield put(updateListRequestTypesSuccess(data.result));
      } else {
         toastFail(
          data?.result?.MESSAGE
            ? data?.result?.MESSAGE
            : 'Sửa chức năng nhiệm vụ không thành công'
        );
        yield put(updateListRequestTypesFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      toastFail(
        data?.result?.MESSAGE
          ? data?.result?.MESSAGE
          : 'Sửa chức năng nhiệm vụ không thành công'
      );
      yield put(updateListRequestTypesFailed(data.result || 'error'));
    }
  } catch (error) {
    toastFail(
      data?.error?.data?.message
        ? data?.error?.data?.message
        : 'Sửa  chức năng nhiệm vụ không thành công'
    );
    yield put(updateListRequestTypesFailed(error));
    yield put(fetchError(error));
  }
}

function* actionGetListAllAttribute(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;
    const response = yield call(getAllListAttributesApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === 'SUCCESS') {
        yield put(getAllListAttributesSuccess(data.result));
      } else {
        yield put(getAllListAttributesFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(getAllListAttributesFailed(data.result));
    }
  } catch (error) {
    yield put(getAllListAttributesFailed(error));
    yield put(fetchError(error));
  }
}


function* actionSearchRequestType(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;
    const response = yield call(getListRequestTypesApi, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === 'SUCCESS') {
        yield put(actionSearchSuccess(data.result));
      } else {
        yield put(actionSearchFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      yield put(actionSearchFailed(data.result));
    }
  } catch (error) {
    yield put(actionSearchFailed(error));
    yield put(fetchError(error));
  }
}


export function* watchConfigTopic() {
  yield takeLatest(FETCH_GET_DETAIL_REQUEST_TYPES, actionGetDetailRequestType);
  yield takeLatest(FETCH_UPLOAD_FILE_IMPORT_CONFIG, actionUploadFile);
  yield takeLatest(FETCH_GET_LIST_REQUEST_TYPES, actionGetListRequestType);
  yield takeLatest(FETCH_SEARCH_TOPIC_NAME, actionSearchTopicName);
  yield takeLatest(FETCH_DOWNLOAD_ERROR_FILE, actionDownloadErrorFile);
  yield takeLatest(
    FETCH_UPDATE_LIST_REQUEST_TYPES,
    actionUpdateListRequestType
  );
  yield takeLatest(FETCH_GET_ALL_LIST_ATTRIBUTES, actionGetListAllAttribute);
  yield takeLatest(FETCH_SEARCH_REQUEST_TYPE, actionSearchRequestType);
}
