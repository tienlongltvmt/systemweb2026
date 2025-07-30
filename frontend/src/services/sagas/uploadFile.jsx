import { fetchError } from '@actions/common';
import { upLoadFileApproveFailed, upLoadFileApproveSuccess, upLoadFileFailed, upLoadFileSuccess } from '@services/actions/uploadFile';
import { uploadFileApi, uploadFileApproveApi } from '@services/apis/uploadFile';
import { FETCH_UPLOAD_FILE, FETCH_UPLOAD_FILE_APPROVE } from '@services/types/uploadFile';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';
import { toastFail, toastSuccess } from '@commons/utils';

function* actionUploadFile(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(uploadFileApi, params);
        const {status, data} = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(data?.result?.MESSAGE || 'Tải tệp đính kèm thành công');
                yield put(upLoadFileSuccess(data.result));
            } else {
                toastFail(data?.result?.MESSAGE || 'Tải tệp đính kèm thất bại');
                yield put(upLoadFileFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(data?.error?.message || 'Tải tệp đính kèm thất bại');
            yield put(upLoadFileFailed(data.result));
        }
    } catch (error) {
        toastFail('Tải tệp đính kèm thất bại');
        yield put(upLoadFileFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUploadFileApprove(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(uploadFileApproveApi, params);
        const {status, data} = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data.RESULT === 'SUCCESS') {
                yield put(upLoadFileApproveSuccess(data));
            } else {
                toastFail(data?.MESSAGE || 'Tải tệp đính kèm thất bại');
                yield put(upLoadFileApproveFailed(data));
                yield put(fetchError(data));
            }
        } else {
            toastFail(data?.error?.message || 'Tải tệp đính kèm thất bại');
            yield put(upLoadFileApproveFailed(data));
        }
    } catch (error) {
        toastFail('Tải tệp đính kèm thất bại');
        yield put(upLoadFileApproveFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchUploadFile() {
    yield takeLatest(FETCH_UPLOAD_FILE, actionUploadFile);
    yield takeLatest(FETCH_UPLOAD_FILE_APPROVE, actionUploadFileApprove);
}
