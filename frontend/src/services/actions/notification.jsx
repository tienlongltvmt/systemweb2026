import * as notificationTypes from '@types/notification';

export const getListNotificaltion = (params) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION,
    payload: {
        params,
    },
});

export const getListNotificaltionSuccess = (params) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListNotificaltionFailed = (error) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION_FAILED,
    payload: {
        error,
    },
});

export const getListNotificaltion3ItemSuccess = (params) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION_3ITEM_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListNotificaltion3ItemFailed = (error) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION_3ITEM_FAILED,
    payload: {
        error,
    },
});

export const getReadNotificaltion = (params) => ({
    type: notificationTypes.FETCH_READ_NOTIFICATION,
    payload: {
        params,
    },
});

export const getReadNotificaltionSuccess = (params) => ({
    type: notificationTypes.FETCH_READ_NOTIFICATION_SUCCESS,
    payload: {
        data: params,
    },
});

export const getReadNotificaltionFailed = (error) => ({
    type: notificationTypes.FETCH_READ_NOTIFICATION_FAILED,
    payload: {
        error,
    },
});
//get list notification header
export const getListNotificationHead = (params) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION_HEAD,
    payload: {
        params,
    },
});
export const getListNotificaltionHeadSuccess = (params) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION_HEAD_SUCCESS,
    payload: {
        data: params,
    },
});
export const getListNotificaltionHeadFailed = (error) => ({
    type: notificationTypes.FETCH_LIST_NOTIFICATION_HEAD_FAILED,
    payload: {
        error,
    },
});
// action notification unread

export const actionGetUnreadNoti = (params) => ({
    type:notificationTypes.FETCH_LIST_NOTIFICATION_UNREAD_HEAD,
    payload:{
        params
    }
})

export const actionGetUnreadNotiSuccess = (params) => ({
    type:notificationTypes.FETCH_LIST_NOTIFICATION_UNREAD_HEAD_SUCCESS,
    payload:{
        data:params
    }
})

export const actionGetUnreadNotiFailed = (params) => ({
    type:notificationTypes.FETCH_LIST_NOTIFICATION_UNREAD_HEAD_FAILED,
    payload:{
        params
    }
})

// action update noti unread

export const actionUpdateNotiUnread = (params) => ({
    type:notificationTypes.FETCH_UPDATE_NOTIFICATION_UNREAD,
    payload:{
        params
    }
})

export const actionUpdateNotiUnreadSuccess = (params) => ({
    type:notificationTypes.FETCH_UPDATE_NOTIFICATION_UNREAD_SUCCESS,
    payload:{
        data:params
    }
})

export const actionUpdateNotiUnreadFailed = (params) => ({
    type:notificationTypes.FETCH_UPDATE_NOTIFICATION_UNREAD_FAILED,
    payload:{
        params
    }
})