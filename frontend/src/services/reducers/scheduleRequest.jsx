
import * as scheduleRequestTypes from '@types/scheduleRequest';
import { toastSuccess, toastFail } from '@commons/utils';

const initialState = {
    errors: null,
    status: {
        isComplete: false,
        isUpdateActive:false,
        isSearch:false,
        isLoading:false,
        isUpdate: false,
        isUploadFileSuccess: false,
        isGetDetail:false,
        isCloneSchedule:false,
    },
    dataListScheduleRequest: [],
    dataListRequestCategory: [],
    detailSchedule: {}, 
    updateSchedule: {},
    dataCloneSchedule:{},
};
const statusDefault = {
    isUploadFile: false,
    isUploading: false,
    isComplete: false,
    isUpdateActive:false,
    isLoading:false,
    isUpdateSuccess: false,
    isUploadFileSuccess: false,
    isGetDetail:false,
    isCloneSchedule:false,


};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    //upload file schedlue
    case scheduleRequestTypes.UPLOAD_FILE_SCHEDULE_REQUEST: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case scheduleRequestTypes.UPLOAD_FILE_SCHEDULE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            updateSchedule: data,
            status: {
                ...statusDefault,
                isSearch:true,
                isGetList: false,
                isUploadFileSuccess: true
            }
        };
    }
    case scheduleRequestTypes.UPLOAD_FILE_SCHEDULE_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault,
            isUploadFileSuccess: false
        };
    }
    //update schedule 
    case scheduleRequestTypes.UPDATE_SCHEDULE_REQUEST: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true,
            }
        };
    }
    case scheduleRequestTypes.UPDATE_SCHEDULE_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            updateSchedule: data,
            status: {
                ...statusDefault,
                isSearch:true,
                isGetList: false,
                isUpdateSuccess: true
            }
        };
    }
    case scheduleRequestTypes.UPDATE_SCHEDULE_FAILED: {
        const { error } = action.payload.error;
        toastFail(error.data.message);
        return {
            ...state,
            errors: error,
            status: statusDefault,
            isUpdateSuccess: false
        };
    }
    //get detail schedule 
    case scheduleRequestTypes.FETCH_GET_DETAIL_SCHEDULE_REQUEST: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
                isGetingList: true,
                isGetList: true,
            }
        };
    }
    case scheduleRequestTypes.FETCH_GET_DETAIL_SCHEDULE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            detailSchedule: data,
            status: {
                ...statusDefault,
                isSearch:true,
                isLoading:false,
                isGetList: false,
                isGetDetail:true
            }
        };
    }
    case scheduleRequestTypes.FETCH_GET_DETAIL_SCHEDULE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
          // get list gẻneric
          case scheduleRequestTypes.FETCH_GET_LIST_SCHEDULE_REQUEST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                    isGetingList: true,
                    isGetList: true,
                }
            };
        }
        case scheduleRequestTypes.FETCH_GET_LIST_SCHEDULE_REQUEST_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataListScheduleRequest: data,
                status: {
                    ...statusDefault,
                    isSearch:true,
                    isLoading:false,
                    isGetList: false,
                }
            };
        }
        case scheduleRequestTypes.FETCH_GET_LIST_SCHEDULE_REQUEST_FAILED_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        //get request category
        case scheduleRequestTypes.FETCH_GET_LIST_REQUEST_CATEGORY: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                }
            };
        }
        case scheduleRequestTypes.FETCH_GET_LIST_REQUEST_CATEGORY_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataListRequestCategory: data,
                status: {
                }
            };
        }
        case scheduleRequestTypes.FETCH_GET_LIST_REQUEST_CATEGORY_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }

        case scheduleRequestTypes.FETCH_RESET_SCHEDULE_REQUEST: {
            return{
                ...state,
                status:statusDefault,
                detailSchedule:[],
            }
        }

        case scheduleRequestTypes.FETCH_CLONE_SCHEDULE_REQUEST:{
            return {
                ...state,
                status:{
                    ...statusDefault,
                    isLoading:true,
                }
            }
        }

        case scheduleRequestTypes.FETCH_CLONE_SCHEDULE_REQUEST_SUCCESS:{
            const { data } = action.payload
            return {
                ...state,
                dataCloneSchedule:data,
                status:{
                    ...statusDefault,
                    isLoading:true,
                    isCloneSchedule:true,
                }
            }
        }

        case scheduleRequestTypes.FETCH_CLONE_SCHEDULE_REQUEST_FAILED:{
            const { error } = action.payload;

            return {
                ...state,
                errors: error,
                status: statusDefault
            }
        }

        default:
            return state;
    }
};

export default reducer;