import * as userActions from '@actions/user';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import {
    getSessionVariable,
    getTokenAzure,
    getTokenFireBase,
    getUserInfoAruze,
    removeSessionVariable,
    setExpAzure,
    setListApplication,
    setListApplicationDefault,
    setTokenAzure,
    setTokenRocket,
} from '@commons/storage';
import { toastFail } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    convertDateStringToLocal,
    getListMenuLeft,
    handleAssignNewTab,
    handleTransLang,
} from '@constants/shared';
import { callMsGraph } from '@containers/Default/Login/graph';
import { actionGetUnreadNoti } from '@services/actions/notification';
import { getLoginRocketByTokenApi, pushTokenRocketApi } from '@services/apis/chat';
import { commonApi } from '@services/apis/common';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Redirect, useHistory } from 'react-router';
import { loginRequest } from '../../../authConfig';

export const logicLogin = () => {
    const dispatch = useDispatch();
    const history = useHistory();
    const { instance, accounts } = useMsal();
    const isAuthenticated = useIsAuthenticated();
    // value storage
    const tokenAzure = getTokenAzure();
    const returnUrl = getSessionVariable('ReturnURL');
    const statusUserAzure = useSelector((state) => state.user.status);
    const userInfoAzure = getUserInfoAruze();
    const [loading, setLoading] = useState(false);

    const handleLoginAzure = () => {
        instance.loginRedirect(loginRequest);
    };
    useEffect(() => {
        if (isAuthenticated) {
            checkProfileData();
        }
    }, [isAuthenticated]);

    useEffect(() => {
        if (statusUserAzure.isGetInfoAruze) {
            onInit();
        }
        if (statusUserAzure.loading) {
            setLoading(true);
        }
    }, [statusUserAzure]);

    const checkProfileData = async () => {
        const account = await instance.getActiveAccount();
        const request = {
            ...loginRequest,
            account: account,
        };
        //  await call instance get token azure
        const resInstance = await instance.acquireTokenSilent(request);
        // set bear token
        const resGraph = await callMsGraph(resInstance.accessToken);

        if (resGraph) {
            const expireTime = convertDateStringToLocal(resInstance.expiresOn);
            // get user and register token info aruze
            dispatch(
                userActions.getUserInfoAruze({
                    db: process.env.DB_NAME,
                    device_token: getTokenFireBase(),
                })
            );
            // set expire time
            setExpAzure(expireTime);
        } else {
            toastFail('Đăng nhập thất bại');
        }
    };

    const onInit = async () => {
        setLoading(true);
        // set lang user
        handleTransLang(userInfoAzure.current_language);
        // connect to rocket chat
        loginRocketChat();
        // get user profile
        dispatch(userActions.getUserInfo({ db: process.env.DB_NAME }));
        // get default number noti
        getCountUnreadMessage();
        // get list Application
        const resApplication = await getListApplication();
        // fetch menu;
        if (resApplication) {
            const { code = '', default_menu_path: url = '' } = resApplication;
            await fetchGetMenu(code, url);
        }
        if (returnUrl) {
            //
            window.location.href = returnUrl;
            removeSessionVariable('ReturnURL');
        }
        setLoading(false);
    };
    // register chat
    const loginRocketChat = async () => {
        const tokenFCM = getTokenFireBase();
        const resRocket = await getLoginRocketByTokenApi({
            access_token: tokenAzure,
        });
        if (resRocket?.data?.status == 'success') {
            setTokenRocket(resRocket?.data?.data);
            pushTokenRocketApi({
                type: 'gcm',
                value: tokenFCM,
                appName: 'com.sz.systemz',
            });
        }
    };
    // get default number noti bell
    const getCountUnreadMessage = () => {
        const payload = {
            data: {
                login: userInfoAzure.login,
                param: {},
            },
            key: 'systemz.notification.service',
            method: 'get_count_unread_notifications',
        };
        dispatch(actionGetUnreadNoti(payload));
    };
    //
    const getListApplication = async () => {
        const payload = {
            data: { login: userInfoAzure.login },
            key: 'access.menu',
            method: 'get_menu_applications',
        };

        const response = await commonApi(payload);

        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = response?.data?.result?.DATA;
            const defaultApp = data?.length > 0 ? data.find((i) => i.default) : [];
            setListApplication(defaultApp);
            setListApplicationDefault(data);
            return defaultApp;
        } else {
            history.push(PATH_ROUTE.permissionLogin);
        }
    };

    const fetchGetMenu = async (application = '', url) => {
        await getListMenuLeft(application);

        const urlRedirect = localStorage.getItem('REDIRECT_UNLOGIN');
        if (urlRedirect) {
            const pathInSource = Object.values(PATH_ROUTE).includes(urlRedirect);
            localStorage.removeItem('REDIRECT_UNLOGIN');
            if (pathInSource) {
                history.push(urlRedirect);
            } else {
                handleAssignNewTab(urlRedirect);
            }
        } else {
            history.push(url);
        }
    };

    const closeLoading = () => setLoading(false);

    return {
        handleLoginAzure,
        loading,
        closeLoading,
        statusUserAzure,
    };
};
