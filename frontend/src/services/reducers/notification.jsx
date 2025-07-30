
import * as notificationTypes from '@types/notification';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    totalRecorddataListNoti: 0,
    dataListNoti:[],
    dataList3ItemNoti:[],
    dataReadNoti: [],
    dataUnread:0,
    status:{
        isListNotificaltion:false,
        isReadNotificaltion:false,
        isList3ItemNotificaltion: false,
        isLoading:false,
        isLoadingList:false,
        isCountNotification:false,
        isUpdateNoti:false,
    }
};
const statusDefault = {
    isListNotificaltion:false,
    isReadNotificaltion:false,
    isList3ItemNotificaltion:false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case notificationTypes.FETCH_LIST_NOTIFICATION: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingList:true
            }
        };
    }
    case notificationTypes.FETCH_LIST_NOTIFICATION_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListNoti: data?.list_notification,
            totalRecorddataListNoti: data?.total_record,
            status:{
                isListNotificaltion:true,
                isLoadingList:false
            }
        };
    }
    case notificationTypes.FETCH_LIST_NOTIFICATION_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            dataListNoti: [],
            totalRecorddataListNoti: 0,
            status: statusDefault
        };
    }
    case notificationTypes.FETCH_LIST_NOTIFICATION_3ITEM_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataList3ItemNoti: data,
            status:{
                isList3ItemNotificaltion:true
            }
        };
    }
    case notificationTypes.FETCH_LIST_NOTIFICATION_3ITEM_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //
    case notificationTypes.FETCH_READ_NOTIFICATION: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case notificationTypes.FETCH_READ_NOTIFICATION_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataReadNoti:data,
            status:{
                isReadNotificaltion:true
            }
        };
    }
    case notificationTypes.FETCH_READ_NOTIFICATION_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
        //list noti head
        case notificationTypes.FETCH_LIST_NOTIFICATION_HEAD: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case notificationTypes.FETCH_LIST_NOTIFICATION_HEAD_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataList3ItemNoti: data?.list_notification,
                status:{
                    isListNotificaltion:true,
                    isLoading:false
                }
            };
        }
        case notificationTypes.FETCH_LIST_NOTIFICATION_HEAD_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        //list noti unread
         case notificationTypes.FETCH_LIST_NOTIFICATION_UNREAD_HEAD: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case notificationTypes.FETCH_LIST_NOTIFICATION_UNREAD_HEAD_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataUnread: data?.DATA,
                status:{
                    isCountNotification:true,
                    isLoading:false
                }
            };
        }
        case notificationTypes.FETCH_LIST_NOTIFICATION_UNREAD_HEAD_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        //
        //list noti unread
         case notificationTypes.FETCH_UPDATE_NOTIFICATION_UNREAD: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case notificationTypes.FETCH_UPDATE_NOTIFICATION_UNREAD_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataUnread: data,
                status:{
                    isUpdateNoti:true,
                    isLoading:false
                }
            };
        }
        case notificationTypes.FETCH_UPDATE_NOTIFICATION_UNREAD_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        //
    default:
        return state;
    }
};

export default reducer;
