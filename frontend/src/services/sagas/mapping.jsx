import { fetchError } from '@actions/common';
import {
    upLoadFileFailed, upLoadFileSuccess,
} from '@services/actions/uploadMapping';
import {
    getListMappingActionSuccess, getListMappingActionFail, updateActiveMappingSuccess,updateActiveMappingFailed, deleteMappingActionSuccess, deleteMappingActionFailed
} from '@services/actions/mapping';
import { uploadFileMappingApi, getListMapping, updateActiveMapping, deleteMapping } from '@services/apis/mapping';
import { FETCH_UPLOAD_FILE_IMPORT, FETCH_GET_LIST_MAPPING, FETCH_UPDATE_ACTIVE_MAPPING, FETCH_DELETE_MAPPING } from '@services/types/mapping';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';
import { toastFail, toastSuccess } from '@commons/utils';

function* actionUploadFileMapping(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(uploadFileMappingApi, params);
        const { status, data } = response;
        if (status === 200) {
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

function* actionDeleteMapping(action) {
  try {
    const { payload, history } = action;
    const { params } = payload;

    const response = yield call(deleteMapping, params);
    const { status, data } = response;

    if (status === 200) {
      if (data && data.result.RESULT === "SUCCESS") {
        toastSuccess(data?.result?.MESSAGE || "Xóa thành công");
        yield put(deleteMappingActionSuccess(data.result));
      } else {
        toastFail(data?.result?.MESSAGE || "Xóa không thành công");

        yield put(deleteMappingActionFailed(data.result));
        yield put(fetchError(data.result));
      }
    } else {
      toastFail(data?.result?.MESSAGE || "Xóa không thành công");

      yield put(deleteMappingActionFailed(data.result));
    }
  } catch (error) {
    toastFail(data?.result?.MESSAGE || "Xóa không thành công");

    yield put(deleteMappingActionFailed(error));
    yield put(fetchError(error));
  }
}


function* actionGetListMapping(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListMapping, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListMappingActionSuccess(data.result));
            } else {
                yield put(getListMappingActionFail(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListMappingFail(data.result));
        }
    } catch (error) {
        yield put(getListMappingFail(error));
        yield put(fetchError(error));
    }
}

function* actionUpdateActiveMapping(action) {
    try {
      const { payload, history } = action;
      
      const { params } = payload;
      const response = yield call(updateActiveMapping, params);
  
      const { status, data } = response;
  
      if (status === 200) {
        if (data && data.result.RESULT === "SUCCESS") {
          toastSuccess(
            data?.result?.MESSAGE ? data?.result?.MESSAGE :
            "Sửa  quy tắc giao việc và SLA thành công"
          );
          yield put(updateActiveMappingSuccess(data.result));
        } else {
          toastFail( data?.result?.MESSAGE ? data?.result?.MESSAGE :
            "Sửa  quy tắc giao việc và SLA không thành công"
          );
          yield put(updateActiveMappingFailed(data.result));
          yield put(fetchError(data.result));
        }
      }else{
        toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE :
          "Sửa  quy tắc giao việc và SLA không thành công");
        yield put(updateActiveMappingFailed(data?.result || 'error'));
      }
    } catch (error) { 
      toastFail(
        data?.error?.data?.message ? data?.error?.data?.message : "Sửa  quy tắc giao việc và SLA không thành công"
      );
      yield put(updateActiveMappingFailed(error));
      yield put(fetchError(error));
    }
  }


export function* watchMapping() {
    yield takeLatest(FETCH_UPLOAD_FILE_IMPORT, actionUploadFileMapping);
    yield takeLatest(FETCH_GET_LIST_MAPPING, actionGetListMapping);
    yield takeLatest(FETCH_UPDATE_ACTIVE_MAPPING, actionUpdateActiveMapping);
    yield takeLatest(FETCH_DELETE_MAPPING, actionDeleteMapping);
}

