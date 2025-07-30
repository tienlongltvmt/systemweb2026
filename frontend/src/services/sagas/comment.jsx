import { fetchError } from '@actions/common';
import { actionGetListDataCommentFail, actionGetListDataCommentSuccess, createCommentFailed, createCommentSuccess } from '@services/actions/comment';
import { createCommentApi } from '@services/apis/comment';
import { getWorkDetailNewApiV2 } from '@services/apis/work';
import { FETCH_CREATE_COMMENT, FETCH_DATA_COMMENT_DETAIL } from '@services/types/comment';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionCreateComment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(createCommentApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(createCommentSuccess(data.result));
            } else {
                yield put(createCommentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(createCommentFailed(data.result));
        }
    } catch (error) {
        yield put(createCommentFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListDataComment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getWorkDetailNewApiV2, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(actionGetListDataCommentSuccess(data.result));
            } else {
                yield put(actionGetListDataCommentFail(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(actionGetListDataCommentFail(data.result));
        }
    } catch (error) {
        yield put(actionGetListDataCommentFail(error));
        yield put(fetchError(error));
    }
}


export function* watchComment() {
    yield takeLatest(FETCH_CREATE_COMMENT, actionCreateComment);
    yield takeLatest(FETCH_DATA_COMMENT_DETAIL, actionGetListDataComment);

}
