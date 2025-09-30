import { fetchError } from '@services/actions/common';
import { actionShowVideosListFailed, actionShowVideosListSuccess } from '@services/actions/videos';
import { getVideosListApi } from '@services/apis/videosAPI';
import { VIDEOS_LIST } from '@services/types/videos';
import { call, put, takeLatest } from 'redux-saga/effects';

function* sagaVideosList(action) {
    try {
        const response = yield call(getVideosListApi, action.payload.params.data);
        yield put(actionShowVideosListSuccess(response?.data.result));
    } catch (error) {
        yield put(actionShowVideosListFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchVideos() {
    yield takeLatest(VIDEOS_LIST, sagaVideosList);
}
