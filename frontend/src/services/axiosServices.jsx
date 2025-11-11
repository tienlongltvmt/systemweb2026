import axios from 'axios';
import { refreshToken } from './../hook/refreshToken';

import {
    getToken,
    getTokenAzure,
    getUserInfoAruze,
    clearToken,
    getTokenRocket,
    clearSession,
} from '@commons/storage';
import { useHistory } from 'react-router-dom';
import { PATH_ROUTE } from '@constants/pathRoute';
import { toastFail } from '@commons/utils';
import { useMsal } from '@azure/msal-react';
import { API_GET_DETAIL_PLAN_LIST, API_GET_DETAIL_TARGET_LIST, API_NEW_GET_DETAIL_KPI } from './types/apiEndPoint';

const name = 'name';
const pass = 'name';

const credentials = window.btoa(`${name}:${pass}`);
//
export const axiosBodyToAPI = async (method, uri, body, json = true, isLogged = false) => {
    try {
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const username = getUserInfoAruze() ? getUserInfoAruze() : '';
        if (!isLogged) {
            body.login = username?.login;
        }
        const headerConfig = {
            headers: {
                Authorization: `Bearer ${xAccessToken}`,
                'Content-Type': 'application/json',
            },
        };
        let result;
        if (method === 'POST') {
            result = await axios.post(uri, body, headerConfig);
        } else if (method === 'PUT') {
            result = await axios.put(uri, body, headerConfig);
        } else if (method === 'DELETE') {
            const config = {
                ...headerConfig,
                data: body,
            };
            result = await axios.delete(uri, config);
        } else if (method === 'GET') {
            result = await axios.get(uri, {
                ...headerConfig,
                params: body,
            });
        } else {
            result = await axios.post(uri, body, headerConfig);
        }
        if (result?.data?.result?.RESULT === 'ERROR') {
            const { STATUS_CODE, MESSAGE } = result?.data?.result;
            if (String(STATUS_CODE) === '01') {
                const { instance, inProgress } = useMsal();
                clearToken();
                clearSession();

                if (inProgress === InteractionStatus.None) {
                    instance.loginRedirect({
                        state: window.location.pathname,
                    });
                }
                toastFail('Phiên làm việc của bạn đã hết hạn. Vui lòng đăng nhập lại');
            }
            
            if (String(STATUS_CODE) === '04' && !uri.includes('hr.employee/get_contact_list')) {
                toastFail(MESSAGE);
                // tạm thời sẽ check trong 3 api detail ở kế hoạch- mục tiêu- kpi
                const arrUrl = [API_GET_DETAIL_TARGET_LIST, API_GET_DETAIL_PLAN_LIST, API_NEW_GET_DETAIL_KPI ]
                if(uri){
                    const splitUrl = uri.split('/v2/common');
                    const found = arrUrl.some(url => url.includes(splitUrl[1]));
                    if(found){
                        window.location.href = '/not-found';
                    }
                }
            }
        }
        return result;
    } catch (error) {
        return error;
    }
};
//delete
export const axiosBodyToAPIAruze = async (method, uri, body) => {
    try {
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const headerConfig = {
            headers: {
                Authorization: `Bearer ${xAccessToken}`,
                'Content-Type': 'application/json',
            },
        };
        let result;
        if (method === 'POST') {
            result = await axios.post(uri, body, headerConfig);
        } else if (method === 'PUT') {
            result = await axios.put(uri, body, headerConfig);
        } else if (method === 'DELETE') {
            const config = {
                ...headerConfig,
                data: body,
            };
            result = await axios.delete(uri, config);
        } else {
            result = await axios.post(uri, body, headerConfig);
        }
        return result;
    } catch (error) {
        return error;
    }
};
//delete
export const axiosInstance = async (method, uri, body, json = true) => {
    try {
        const xAccessToken = getToken() ? getToken() : '';
        const username = getUserInfoAruze() ? getUserInfoAruze() : '';
        const headerConfig = {
            headers: {
                // Authorization: basicAuth,
                // 'x-access-token': xAccessToken,
                Authorization: `Bearer ${xAccessToken}`,
                'Content-Type': 'application/json',
            },
        };
        let result;
        if (method === 'POST') {
            result = await axios.post(uri, body, headerConfig);
        } else if (method === 'PUT') {
            result = await axios.put(uri, body, headerConfig);
        } else if (method === 'DELETE') {
            const config = {
                ...headerConfig,
                data: body,
            };
            result = await axios.delete(uri, config);
        } else {
            result = await axios.post(uri, body, headerConfig);
        }
        return result;
    } catch (error) {
        return error;
    }
};

export const sendQueryToAPI = async (uri) => {
    try {
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const basicAuth = `Bearer ${xAccessToken}`;
        const headerConfig = {
            headers: {
                Authorization: basicAuth,
                // 'x-access-token': xAccessToken,
            },
        };
        const result = await axios.get(uri, headerConfig);
        return result;
    } catch (error) {
        return error;
    }
};
//delete
export const axiosFormDataBodyToAPI = async (method, uri, body, responseType) => {
    try {
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const headerConfig = {
            headers: {
                Authorization: `Bearer ${xAccessToken}`,
                'Content-Type': 'multipart/form-data',
            },
            responseType: responseType ?? undefined,
        };
        let result;
        if (method === 'POST') {
            result = await axios.post(uri, body, headerConfig);
        } else if (method === 'PUT') {
            result = await axios.put(uri, body, headerConfig);
        } else if (method === 'DELETE') {
            const config = {
                ...headerConfig,
                data: body,
            };
            result = await axios.delete(uri, config);
        } else {
            result = await axios.post(uri, body, headerConfig);
        }
        return result;
    } catch (error) {
        return error;
    }
};

export const sendQueryChatToAPI = async (method, uri, body, query) => {
    try {
        const localRocket = getTokenRocket();
        const xAccessToken = localRocket?.authToken;
        const XUserId = localRocket?.userId;

        const headerConfig = {
            headers: {
                'Content-Type': 'application/json',
                'X-Auth-Token': `${xAccessToken}`,
                'X-User-Id': `${XUserId}`,
            },
        };
        let result;
        switch (method) {
            case 'GET':
                headerConfig.params = query;
                result = await axios.get(uri, headerConfig);
                return result;

            case 'POST':
                result = await axios.post(uri, body, headerConfig);
                return result;

            case 'PUT':
                result = await axios.put(uri, body, headerConfig);
                return result;

            case 'DELETE':
                headerConfig.params = query;
                result = await axios.delete(uri, headerConfig);
                return result;
            default:
                break;
        }
    } catch (error) {
        return error;
    }
};

export const sendQuerySupportAPI = async (uri) => {
    try {
        const result = await axios.get(uri);
        return result;
    } catch (error) {
        return error;
    }
};

export const getTokenRocketAPI = async (uri, body) => {
    try {
        const headerConfig = {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
        };
        const result = await axios.post(uri, body, headerConfig);
        return result;
    } catch (error) {
        return error;
    }
};

export const deleteTokenAzureAPI = async (uri, query) => {
    try {
        const headerConfig = {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${query?.access_token}`,
            },
        };
        const result = await axios.get(uri, headerConfig);
        return result;
    } catch (error) {
        return error;
    }
};

const handleThrowError = (STATUS_CODE) => {
    switch (STATUS_CODE) {
        case '00':
            return 'Thành công';
        case '01':
            return 'Hết hạn token';
        case '02':
            return 'Bản ghi không được tìm thấy';
        case '03':
            return 'Sai tham số của API';
        case '04':
            return 'Không có quyền thực hiện hành động hoặc truy cập tài nguyên';
        case '05':
            return 'Sai dữ liệu hoặc vi phạm cá ràng buộc về dữ liệu';
        default:
            break;
    }
};
