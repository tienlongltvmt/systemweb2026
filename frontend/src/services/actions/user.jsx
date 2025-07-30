import * as userTypes from '@services/types/user';
// change-password
export const changePassword = (params, history) => ({
    type: userTypes.FETCH_CHANGE_PASSWORD,
    payload: {
        params,
    },
    history,
});

export const changePasswordSuccess = (params) => ({
    type: userTypes.FETCH_CHANGE_PASSWORD_SUCCESS,
    payload: {
        data: params,
    },
});

export const changePasswordFailed = (error) => ({
    type: userTypes.FETCH_CHANGE_PASSWORD_FAILED,
    payload: {
        error,
    },
});
// lấy người thực hiện
export const getAssignUser = (params, history) => ({
    type: userTypes.FETCH_GET_ASSIGN_USER,
    payload: {
        params,
    },
    history,
});

export const getAssignUserSuccess = (params) => ({
    type: userTypes.FETCH_GET_ASSIGN_USER_SUCCESS,
    payload: {
        data: params,
    },
});

export const getAssignUserFailed = (error) => ({
    type: userTypes.FETCH_GET_ASSIGN_USER_FAILED,
    payload: {
        error,
    },
});
// lấy thông tin cá nhân
export const getUserInfo = (params, history) => ({
    type: userTypes.FETCH_USER_INFO,
    payload: {
        params,
    },
    history,
});

export const getUserInfoSuccess = (params) => ({
    type: userTypes.FETCH_USER_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getUserInfoFailed = (error) => ({
    type: userTypes.FETCH_USER_INFO_FAILED,
    payload: {
        error,
    },
});
// login 
export const postLogin = (params, history) => ({
    type: userTypes.FETCH_LOGIN,
    payload: {
        params,
    },
    history,
});

export const loginSuccess = (params) => ({
    type: userTypes.FETCH_LOGIN_SUCCESS,
    payload: {
        data: params,
    },
});

export const loginFailed = (error) => ({
    type: userTypes.FETCH_LOGIN_FAILED,
    payload: {
        error,
    },
});
// forgot password
export const forgotPassword = (params, history) => ({
    type: userTypes.FETCH_FORGOT_PASSWORD,
    payload: {
        params,
    },
    history,
});

export const forgotPasswordSuccess = (params) => ({
    type: userTypes.FETCH_FORGOT_PASSWORD_SUCCESS,
    payload: {
        data: params,
    },
});

export const forgotPasswordFailed = (error) => ({
    type: userTypes.FETCH_FORGOT_PASSWORD_FAILED,
    payload: {
        error,
    },
});
// reset người thực hiện
export const resetAssignUser = (params, history) => ({
    type: userTypes.FETCH_RESET_ASSIGN_USER,
    payload: {
        params,
    },
    history,
});
// get user info with aruze

export const getUserInfoAruze = (params) => (
    {
        type: userTypes.FETCH_USER_INFO_ARUZE,
        payload: {
            params,
        },
    });

// get user info with aruze
export const getUserMenu = (params) => (
    {
        type: userTypes.FETCH_USER_MENU,
        payload: {
            params,
        },
});

export const getUserInfoAruzeSuccess = (params) => ({
    type: userTypes.FETCH_USER_INFO_ARUZE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getUserMenuSuccess = (params) => ({
    type: userTypes.FETCH_USER_MENU_SUCCESS,
    payload: {
        data: params,
    },
});

export const getUserInfoAruzeFailed = (error) => ({
    type: userTypes.FETCH_USER_INFO_ARUZE_FAILED,
    payload: {
        error,
    },
});

export const getUserMenuFailed = (error) => ({
    type: userTypes.FETCH_USER_MENU_FAILED,
    payload: {
        error,
    },
});
// LOGOUT 
export const logOutUser = (params, history) => ({
    type: userTypes.LOGOUT,
    payload: {
        params,
    },
    
});
export const logOutUserSuccess = (params, history) => ({
    type: userTypes.LOGOUT_SUCCESS,
    payload: {
        params,
    },
    
});
export const logOutUserFailed = (error) => ({
    type: userTypes.LOGOUT_FAILED,
    payload: {
        error,
    },
});

//delete token azure
export const deleteTokenAzure = (params, history) => ({
    type: userTypes.DELETE_TOKEN_AZURE,
    payload: {
        params,
    },
    
});
export const deleteTokenAzureSuccess = (params, history) => ({
    type: userTypes.DELETE_TOKEN_AZURE_SUCCESS,
    payload: {
        params,
    },
    
});
export const deleteTokenAzureFailed = (error) => ({
    type: userTypes.DELETE_TOKEN_AZURE_FAILED,
    payload: {
        error,
    },
});
//
export const cleanReducer = (params, history) => ({
    type: userTypes.CLEAN_REDUCER,
    payload: {
        params,
    },
    
});

export const getListApplicationAction = (params, history) => ({
    type:userTypes.FETCH_GET_APPLICATION,
    payload:{
        params,
    }
})

export const getListApplicationSuccess = (params, history) => ({
    type:userTypes.FETCH_GET_APPLICATION_SUCCESS,
    payload:{
        data:params,
    }
})

export const getListApplicationFailed = (error, history) => ({
    type:userTypes.FETCH_GET_APPLICATION_FAILED,
    payload:{
        error
    }
})