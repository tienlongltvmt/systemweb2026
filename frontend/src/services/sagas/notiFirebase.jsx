import { fetchError } from '@actions/common';
import { clearToken} from '@commons/storage';
import { pushNotiFireBaseSuccess, pushNotiFireBaseFailed,
} from '@services/actions/notiFirebase';
import { notiFirebase } from '@services/apis/notiFirebase';
import { FETCH_GET_FIRE_BASE_ODDO } from '@services/types/notiFirebase';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionFecthNotiFireBase(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(notiFirebase, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(pushNotiFireBaseSuccess(data.result));
            } else {
                yield put(pushNotiFireBaseFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(pushNotiFireBaseFailed(data.result));
        }
    } catch (error) {
        yield put(pushNotiFireBaseFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchFireBase() {
    yield takeLatest(FETCH_GET_FIRE_BASE_ODDO, actionFecthNotiFireBase);
}
