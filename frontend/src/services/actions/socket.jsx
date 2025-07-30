import * as socketTypes from '@types/socket';
export const getListSocket = (params) => ({
    type: socketTypes.FETCH_LIST_MESSAGE_SOCKET,
    payload: {
        params
    },
});
export const getListRoomSocket = (params) => ({
    type: socketTypes.FETCH_ROOM_LIST_SOCKET,
    payload: {
        params
    },
});
export const setNumberListSocket = (params) => ({
    type: socketTypes.SET_NUMBER_NOTI_SOCKET,
    payload: {
        params
    },
});
export const setUnreadNoti = (params) => ({
    type: socketTypes.SET_UNREAD_NOTI_SOCKET,
    payload: {
        params
    },
});
export const setNotiNewMess = (params) => ({
    type: socketTypes.SET_NOTI_NEW_MESSAGE,
    payload: {
        params
    },
});



