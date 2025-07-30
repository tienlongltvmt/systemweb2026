import * as userType from '@services/types/user';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isChangePass:false,
        isGetAssignUser: false,
        isUserInfo:false,
        isUserInfoAruze: false,
        isLogin: false,
        isLogout:false,
        isDeleteToken:false,
        isForgotPassword: false,
        isGetInfoAruze:false,
        isGetUserMenu:false,
        isRefreshToken: false,
        isGetListApplication:false,
        loading:false,
    },
    dataAssignUser:[],
    dataInfoAruze:null,
    userMenu:[],
    dataUserInfo:[],
    dataListApplication:[],
};
const statusDefault = {
    isChangePass: false,
    isGetAssignUser: false,
    isUserInfo:false,
    isUserInfoAruze: false,
    isLogin: false,
    isLogout:false,
    isDeleteToken:false,
    isForgotPassword: false,
    isGetInfoAruze: false,
    isRefreshToken: false,
    isGetListApplication:false,
    loading:false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    case userType.FETCH_CHANGE_PASSWORD: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case userType.FETCH_CHANGE_PASSWORD_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            status:{
                isChangePass:true
            }
        };
    }
    case userType.FETCH_CHANGE_PASSWORD_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // lấy người thực hiện
    case userType.FETCH_GET_ASSIGN_USER: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case userType.FETCH_GET_ASSIGN_USER_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataAssignUser:data.list_user,
            status:{
                isGetAssignUser:true
            }
        };
    }
    case userType.FETCH_GET_ASSIGN_USER_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // lấy thông tin cá nhân
    case userType.FETCH_USER_INFO: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case userType.FETCH_USER_INFO_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataUserInfo: data.profile,
            status:{
                isUserInfo:true
            }
        };
    }
    case userType.FETCH_USER_INFO_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // login
    case userType.FETCH_LOGIN: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLogin: false,
            },
        };
    }
    case userType.FETCH_LOGIN_SUCCESS: {
        const { data } = action.payload;
        // toastSuccess('Đăng Nhập Thành Công !');
        return {
            ...state,
            infoLogin: data,
            status:{
                isLogin:true
            }
        };
    }
    case userType.FETCH_LOGIN_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status:{
                isLogin:false, 
            }
        };
    }
    // forgot Password
    case userType.FETCH_FORGOT_PASSWORD: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case userType.FETCH_FORGOT_PASSWORD_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataForgotPassword:data,
            status:{
                isForgotPassword:true
            }
        };
    }
    case userType.FETCH_FORGOT_PASSWORD_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case userType.FETCH_USER_INFO_ARUZE: {
        return {
            ...state,
            status: {...statusDefault, isRefreshToken: true,loading:true}
        };
    }
    case userType.FETCH_USER_INFO_ARUZE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataInfoAruze: data,
            status: {
                ...statusDefault,
                isGetInfoAruze: true
            }
        };
    }
    case userType.FETCH_USER_INFO_ARUZE_FAILED: {
        const { error } = action.payload;
        toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case userType.FETCH_USER_MENU_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            userMenu: data,
            status: {
                ...statusDefault,
                isGetUserMenu: true
            }
        };
    }
    case userType.FETCH_USER_MENU_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // reset nguoi thuc hien
    case userType.FETCH_RESET_ASSIGN_USER: {
        return {
            ...state,
            status: statusDefault,
            dataAssignUser:[]
        };
    }
    case userType.LOGOUT: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case userType.LOGOUT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            status: {
                isLogout:true,
            }
        };
    }
    case userType.LOGOUT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //delete token
    case userType.DELETE_TOKEN_AZURE: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case userType.DELETE_TOKEN_AZURE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            status: {
                isDeleteToken:true,
            }
        };
    }
    case userType.DELETE_TOKEN_AZURE_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // get application reducer
    case userType.FETCH_GET_APPLICATION: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case userType.FETCH_GET_APPLICATION_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            status: {
                ...statusDefault,
                isGetListApplication:true,
            },
            dataListApplication:data,

        };
    }
    case userType.FETCH_GET_APPLICATION_FAILED: {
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
