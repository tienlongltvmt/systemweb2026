import { getListSocket, getListRoomSocket } from '@services/actions/socket';
import {
    FETCH_LIST_MESSAGE_SOCKET,
    FETCH_ROOM_LIST_SOCKET,
} from '@services/types/socket';
import { call, put, takeLatest } from 'redux-saga/effects';
import { listenMessageRocketChat, listenRoomRocketChat, } from '@services/socket';
import { fetchError } from '@actions/common';
import { useDispatch, useSelector } from "react-redux";

function* actionSocket() {
    try {
        const dispatch = useDispatch();
        const newMessages = useSelector(state => state?.socket?.dataListSocket.list);
        const response = yield call(listenMessageRocketChat(dispatch,true,newMessages));
        if (response)
            yield put(getListSocket(response));
    }
    catch (error) {
        yield put(fetchError(error));
    }
}
function* actionRoomSocket() {
    try {
        const dispatch = useDispatch();
        const newMessages = useSelector(state => state?.socket?.dataListSocket.list);
        const response = yield call(listenRoomRocketChat(dispatch,true,newMessages));
        if (response) {
            yield put(getListRoomSocket(response));
        }
    }
    catch (error) {
        yield put(fetchError(error));
    }
}

export function* watchSocket() {
    yield takeLatest(FETCH_ROOM_LIST_SOCKET, actionRoomSocket);
    yield takeLatest(FETCH_LIST_MESSAGE_SOCKET, actionSocket);

}
