import * as React from 'react';
import axios from 'axios';
import * as userActions from '@actions/user';
import {
    getTokenFireBase, clearToken, clearSession, setTokenAzure,
    setExpAzure, getTokenAzure, getUserInfoAruze, setUserInfoAruze,
    setTokenRocket,
} from '@commons/storage';
import {
    bindActionCreators,
} from 'redux';
import { msalInstance } from './../index';
import { useMsal } from '@azure/msal-react';
import { loginRequest , msalConfig} from './../authConfig';
import { API_DELETE_TOKEN, API_GET_USER_INFO_AZURE } from '@types/apiEndPoint';
import moment from 'moment';
import { connect,useSelector, useDispatch } from 'react-redux';
import { toastFail, toastSuccess } from '@commons/utils';
import { logoutRocketApi ,getLoginRocketByTokenApi} from '@apis/chat';
import { 
    pushTokenRocketApi
} from '@services/apis/chat';

async function refreshToken() {
    const accounts = await msalInstance.getAllAccounts();
    const request = {
        ...loginRequest,
        forceRefresh: true,
        account: accounts[0]
    };
    const userInfoAruze = getUserInfoAruze();

    
    try {
        const response = await msalInstance.acquireTokenSilent(request);
        if (response?.accessToken) {
            var parmas = JSON.stringify({
                "db": process.env.DB_NAME,
                "device_token": getTokenFireBase()
            });
            //delete old token
            const xAccessTokenOld = getTokenAzure() ? getTokenAzure() : '';
            const headerConfigOld = {
                headers: {
                    'Authorization':`Bearer ${xAccessTokenOld}`,
                    'Content-Type': 'application/json',
                },
            };

            const deleteTokenAxios = await axios.get(`${API_DELETE_TOKEN}`, headerConfigOld);
            if (deleteTokenAxios?.data?.result?.RESULT === 'SUCCESS') {
                // const dataLogout = await logoutRocketApi()
                // const data = await getLoginRocketByTokenApi({
                //     access_token:userInfoAzure?.token
                //     })
                //     if(data?.data?.status=='success'){
                //         setTokenRocket(data?.data?.data)
                //     }
                 // call api ban token ve oodo

                const headerConfig = {
                    headers: {
                        'Authorization':`Bearer ${response.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                };
                pushTokenRocketApi({
                    "type":"gcm",
                    "value":getTokenFireBase(),
                    "appName":"com.sz.systemz"
                 });
                const getTokenAxios = await axios.post(API_GET_USER_INFO_AZURE, parmas, headerConfig);
                if (getTokenAxios?.data?.result?.RESULT === 'SUCCESS') {
                    setExpAzure(moment(response?.expiresOn).format('DD-MM-YYYY HH:mm:ss'));

                    setUserInfoAruze({
                        ...userInfoAruze,
                        token: getTokenAxios?.data?.result.token
                    });
                    setTokenAzure(response.accessToken); // luu lai thong tin user localstorage
                    // toastSuccess('Gia hạn thành công');
                }
            }
        } else {
            // chỗ này kill all action neu ko ton tai
            const xAccessTokenOld = getTokenAzure() ? getTokenAzure() : '';
            const headerConfigOld = {
                headers: {
                    'Authorization':`Bearer ${xAccessTokenOld}`,
                    'Content-Type': 'application/json',
                },
            };
            const deleteTokenAxios = await axios.get(`${API_DELETE_TOKEN}`, headerConfigOld);
            
            clearToken();
            clearSession();
            setTimeout(() => {
                location.reload();
            }, 3000);
            toastFail('Phiên làm việc của bạn đã hết hạn. Vui lòng đăng nhập lại');
        }
    } catch (e) {
        // chỗ này kill all action neu ko ton tai
        const xAccessTokenOld = getTokenAzure() ? getTokenAzure() : '';
        const headerConfigOld = {
            headers: {
                'Authorization':`Bearer ${xAccessTokenOld}`,
                'Content-Type': 'application/json',
            },
        };
        const deleteTokenAxios = await axios.get(`${API_DELETE_TOKEN}`, headerConfigOld);

        clearToken();
        clearSession()
        setTimeout(() => {
            location.reload();
        }, 3000);
        toastFail('Phiên làm việc của bạn đã hết hạn. Vui lòng đăng nhập lại');
    };
    return;
}
export { refreshToken };
