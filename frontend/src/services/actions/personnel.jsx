import * as personnelTypes from '@types/personnel';
// 
export const getListPersonnel = (params, history) => ({
    type: personnelTypes.FETCH_GET_LIST_PERSONNEL,
    payload: {
        params,
    },
    history,
});

export const getListPersonnelSuccess = (params) => ({
    type: personnelTypes.FETCH_GET_LIST_PERSONNEL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListPersonnelFailed = (error) => ({
    type: personnelTypes.FETCH_GET_LIST_PERSONNEL_FAILED,
    payload: {
        error,
    },
});
// Lấy danh sách đánh giá thái độ nhân sự
export const getListAttitudeRating = (params, history) => ({
    type: personnelTypes.FETCH_LIST_ATTITUDE_RATING,
    payload: {
        params,
    },
    history,
});

export const getListAttitudeRatingSuccess = (params) => ({
    type: personnelTypes.FETCH_LIST_ATTITUDE_RATING_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListAttitudeRatingFailed = (error) => ({
    type: personnelTypes.FETCH_LIST_ATTITUDE_RATING_FAILED,
    payload: {
        error,
    },
});

// Lấy thông tin người thực hiện
export const getDefaultAssignUser = (params, history) => ({
    type: personnelTypes.FETCH_GET_DEFAULT_ASSIGN_USER,
    payload: {
        params,
    },
    history,
});

export const getDefaultAssignUserSuccess = (params) => ({
    type: personnelTypes.FETCH_GET_DEFAULT_ASSIGN_USER_SUCCESS,
    payload: {
        data: params,
    },
});

export const getDefaultAssignUserFailed = (error) => ({
    type: personnelTypes.FETCH_GET_DEFAULT_ASSIGN_USER_FAILED,
    payload: {
        error,
    },
});
export const actionResetAssignUser = () => ({
    type: personnelTypes.FETCH_RESET_DEAULT_ASSIGN_USER,
    payload: {},
});