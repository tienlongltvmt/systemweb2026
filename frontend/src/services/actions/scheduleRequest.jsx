import * as getListScheduleRequest from '@types/scheduleRequest';
export const getListScheduleRequestAction = (params, history) => ({
    type: getListScheduleRequest.FETCH_GET_LIST_SCHEDULE_REQUEST,
    payload: {
        params,
    },
    history,
});

export const getListScheduleRequestActionSuccess = (params) => ({
    type: getListScheduleRequest.FETCH_GET_LIST_SCHEDULE_REQUEST_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListScheduleRequestActionFail = (params) => ({
    type: getListScheduleRequest.FETCH_GET_LIST_SCHEDULE_REQUEST_FAILED,
    payload: {
        data: params,
    },
});

//
export const getListRequestCategoryAction = (params, history) => ({
    type: getListScheduleRequest.FETCH_GET_LIST_REQUEST_CATEGORY,
    payload: {
        params,
    },
    history,
});

export const getListRequestCategoryActionSuccess = (params) => ({
    type: getListScheduleRequest.FETCH_GET_LIST_REQUEST_CATEGORY_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListRequestCategoryActionFail = (params) => ({
    type: getListScheduleRequest.FETCH_GET_LIST_REQUEST_CATEGORY_FAILED,
    payload: {
        data: params,
    },
});


//GET DETAIL SCHEDULT
export const getDetailScheduleRequest = (params, history) => ({
    type: getListScheduleRequest.FETCH_GET_DETAIL_SCHEDULE_REQUEST,
    payload: {
        params,
    },
    history,
});

export const getDetailScheduleSuccess = (params) => ({
    type: getListScheduleRequest.FETCH_GET_DETAIL_SCHEDULE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getDetailScheduleFailed = (params) => ({
    type: getListScheduleRequest.FETCH_GET_DETAIL_SCHEDULE_FAILED,
    payload: {
        data: params,
    },
});

export const updateScheduleRequest = (params, history) => ({
    type: getListScheduleRequest.UPDATE_SCHEDULE_REQUEST,
    payload: {
        params,
    },
    history,
});

export const updateScheduleSuccess = (params) => ({
    type: getListScheduleRequest.UPDATE_SCHEDULE_SUCCESS,
    payload: {
        data: params,
    },
});

export const updateScheduleFailed = (error) => ({
    type: getListScheduleRequest.UPDATE_SCHEDULE_FAILED,
    payload: {
        error
    },
});

export const uploadFileScheduleRequest = (params, history) => ({
    type: getListScheduleRequest.UPLOAD_FILE_SCHEDULE_REQUEST,
    payload: {
        params,
    },
    history,
});

export const uploadFileScheduleSuccess = (params) => ({
    type: getListScheduleRequest.UPLOAD_FILE_SCHEDULE_SUCCESS,
    payload: {
        data: params,
    },
});

export const uploadFileScheduleFailed = (error) => ({
    type: getListScheduleRequest.UPLOAD_FILE_SCHEDULE_FAILED,
    payload: {
        error
    },
});



export const resetScheduleDetail = (params) => ({
    type: getListScheduleRequest.FETCH_RESET_SCHEDULE_REQUEST,
    payload:{
        params
    }
})


export const cloneSchedule = (params) => ({
    type: getListScheduleRequest.FETCH_CLONE_SCHEDULE_REQUEST,
    payload:{
        params
    }
})

export const cloneScheduleSuccess = (params) => ({
    type: getListScheduleRequest.FETCH_CLONE_SCHEDULE_REQUEST_SUCCESS,
    payload:{
        data:params
    }
})

export const cloneScheduleFailed = (error) => ({
    type: getListScheduleRequest.FETCH_CLONE_SCHEDULE_REQUEST_FAILED,
    payload:{
        error
    }
})