import { toastSuccess, toastFail } from '@commons/utils';
import { fetchError } from '@services/actions/common';
import {
    getKpiListFailed,
    getKpiListSuccess,
    getUnitListSuccess,
    getUnitListFailed,
    exportExcelKpiActionSuccess,
    exportExcelKpiActionFailed,
    getDetailKpiActionSuccess,
    getDetailKpiActionFailed
} from '@services/actions/kpiList';
import {
    getKpiListApi,
    getListUnitApi,
    exportExcelApi,
    getDetailKpiApi,
    deleteKpiApi
} from '@services/apis/kpiListApi';
import {
    FETCH_KPI_LIST,
    FETCH_UNIT_LIST,
    EXPORT_EXCEL,
    GET_DETAIL_KPI,
    DELETE_KPI
} from '@services/types/kpiList';
import { call, put, takeLatest } from 'redux-saga/effects';


//TargetList
function* actionGetKpiList(action) {
    try {
        const { params } = action.payload;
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

const base64ToBlob = (base64, mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') => {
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
        const { params } = action.payload;
        const response = yield call(getDetailKpiApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                console.log(data.result, 'data.result');
                
                yield put(getDetailKpiActionSuccess(data.result));
            } else {
                yield put(getDetailKpiActionFailed(data.result));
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


export function* watchKpiList() {
    yield takeLatest(FETCH_KPI_LIST, actionGetKpiList);
    yield takeLatest(FETCH_UNIT_LIST, actionGetUnitList);
    yield takeLatest(EXPORT_EXCEL, actionExport);
    yield takeLatest(GET_DETAIL_KPI, actionGetDetailKpi);
    yield takeLatest(DELETE_KPI, actionDeleteKpi);
    
}
