import { fetchError } from '@actions/common';
import {getTokenFireBase, setUserProfileLogin} from '@commons/storage';
import { clearToken,clearSession, setDepartment, setToken, setUserInfo ,setUserInfoAruze,setUserMenu} from '@commons/storage';
import { changePasswordFailed, changePasswordSuccess, forgotPasswordFailed,
    forgotPasswordSuccess, getAssignUserFailed, getAssignUserSuccess,logOutUserSuccess,logOutUserFailed,
    getUserInfoFailed, getUserInfoSuccess, loginFailed, loginSuccess, getUserInfoAruzeFailed,getUserInfoAruzeSuccess,
    getUserMenuSuccess,getUserMenuFailed, getListApplicationSuccess, getListApplicationFailed
} from '@services/actions/user';
import { changePasswordApi, forgotPasswordApi, getAssignUserApi, getUserInfoApi,logOutApi,
    loginApi,getUserInfoAruzeApi ,deleteTokenApi,getUserMenuApi} from '@services/apis/user';

import {logoutRocketApi} from '@services/apis/chat';

import { FETCH_CHANGE_PASSWORD, FETCH_FORGOT_PASSWORD, FETCH_GET_ASSIGN_USER,
    FETCH_LOGIN, FETCH_USER_INFO,FETCH_USER_INFO_ARUZE,LOGOUT,DELETE_TOKEN_AZURE,FETCH_USER_MENU, FETCH_GET_APPLICATION
} from '@services/types/user';
import {
    call, put,
    takeEvery,
    takeLatest
} from 'redux-saga/effects';
import { commonApi } from '@services/apis/common';

function* actionChangePassword(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(changePasswordApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield call(logoutRocketApi, {})
                yield clearToken();
                yield clearSession()
                yield put(changePasswordSuccess(data.result));
            } else {
                yield put(changePasswordFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(changePasswordFailed(data.result));
        }
    } catch (error) {
        yield put(changePasswordFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetAssignUser(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getAssignUserApi, params);

        const {status, data} = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getAssignUserSuccess(data.result));
            } else {
                toastFail(data?.result?.MESSAGE || 'Lỗi lấy thành viên phòng ban');
                yield put(getAssignUserFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(data?.error?.message || 'Lỗi lấy thành viên phòng ban');
            yield put(getAssignUserFailed(data.result));
        }
    } catch (error) {
        yield put(getAssignUserFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetUserInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getUserInfoApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(setUserProfileLogin(data?.result?.profile))
                yield put(getUserInfoSuccess(data.result));
            } else {
                yield put(getUserInfoFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getUserInfoFailed(data.result));
        }
    } catch (error) {
        yield put(getUserInfoFailed(error));
        yield put(fetchError(error));
    }
}

function* actionLogin(action) {
    try {
        // yield clearToken();
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(loginApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield setDepartment(data.result.department_name);
                yield setToken(data.result.token);
                yield setUserInfo(data.result);
                yield put(loginSuccess(data.result));
            } else {
                yield put(loginFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(loginFailed(data.result));
        }
    } catch (error) {
        yield put(loginFailed(error));
        yield put(fetchError(error));
    }
}
function* actionForgotPassword(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(forgotPasswordApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(forgotPasswordSuccess(data.result));
            } else {
                yield put(forgotPasswordFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(forgotPasswordFailed(data.result));
        }
    } catch (error) {
        yield put(forgotPasswordFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetUserInfoAruze(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getUserInfoAruzeApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield setUserInfoAruze(data.result);
                yield put (getUserInfoAruzeSuccess(data.result));

            } else {
                yield put(getUserInfoAruzeFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getUserInfoAruzeFailed(data.result));
        }
    } catch (error) {
        yield put(getUserInfoAruzeFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetUserMenu(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getUserMenuApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield setUserMenu(data.result?.DATA,params);
                yield put (getUserMenuSuccess(data.result?.DATA));

            } else {
                yield put(getUserMenuFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getUserMenuFailed(data.result));
        }
    } catch (error) {
        yield put(getUserMenuFailed(error));
        yield put(fetchError(error));
    }
}

function* actionLogOut(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(logOutApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put (logOutUserSuccess(data.result));

            } else {
                yield put(logOutUserFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(logOutUserFailed(data.result));
        }
    } catch (error) {
        yield put(logOutUserFailed(error));
        yield put(fetchError(error));
    }
}

//delete token 
function* actionDeleteTokenAzure(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(deleteTokenApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put (deleteTokenAzureSuccess(data.result));

            } else {
                yield put(deleteTokenAzureFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(deleteTokenAzureFailed(data.result));
        }
    } catch (error) {
        yield put(deleteTokenAzureFailed(error));
        yield put(fetchError(error));
    }
}
//get list application 


function* actionGetListApplication(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListApplicationSuccess(data.result?.DATA));
            } else {
                yield put(getListApplicationFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListApplicationFailed(data.result));
        }
    } catch (error) {
        yield put(getListApplicationFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchUser() {
    yield takeLatest(FETCH_CHANGE_PASSWORD, actionChangePassword);
    yield takeLatest(FETCH_GET_APPLICATION, actionGetListApplication);
    yield takeLatest(FETCH_GET_ASSIGN_USER, actionGetAssignUser);
    yield takeLatest(FETCH_USER_INFO, actionGetUserInfo);
    yield takeLatest(FETCH_LOGIN, actionLogin);
    yield takeLatest(FETCH_FORGOT_PASSWORD, actionForgotPassword);
    yield takeLatest(FETCH_USER_INFO_ARUZE, actionGetUserInfoAruze);
    yield takeLatest(FETCH_USER_MENU, actionGetUserMenu);
    yield takeLatest(LOGOUT, actionLogOut);
    yield takeLatest(DELETE_TOKEN_AZURE, actionDeleteTokenAzure);
    
}
