import { TOKEN } from '@constants/index';

// token
export const setToken = (value) => {
    try {
        return localStorage.setItem('TOKEN', value);
    } catch (error) {
        return false;
    }
};

export const getToken = () => {
    try {
        return localStorage.getItem('TOKEN');
    } catch (error) {
        return false;
    }
};

export const setTokenAzure = (value) => {
    try {
        document.cookie = 'token' + '=' + value + ';path=/';
        return localStorage.setItem('TOKEN_AZURE', value);
    } catch (error) {
        return false;
    }
};

export const getTokenAzure = () => {
    try {
        return localStorage.getItem('TOKEN_AZURE');
    } catch (error) {
        return false;
    }
};

export const setDepartment = (value) => {
    try {
        return localStorage.setItem('DEPARTMENT', value);
    } catch (error) {
        return false;
    }
};

export const getDepartmet = () => {
    try {
        return localStorage.getItem('DEPARTMENT');
    } catch (error) {
        return false;
    }
};

export const deleteToken = () => {
    try {
        document.cookie = 'token' + '=' + ';path=/';
        return localStorage.removeItem('TOKEN');
    } catch (error) {
        return false;
    }
};
export const deleteTokenAzure = () => {
    try {
        return localStorage.removeItem('TOKEN_AZURE');
    } catch (error) {
        return false;
    }
};

export const clearTokenRocket = () => {
    try {
        return localStorage.clear('ROCKET_TOKEN');
    } catch (error) {
        return false;
    }
};

export const clearToken = () => {
    try {
        const defaultColumnChecked = getListColumnSelectedDefault();
        localStorage.clear();
        setListColumnSelectedDefault(defaultColumnChecked);
        return;
    } catch (error) {
        return false;
    }
};

// //user info

export const setUserInfo = (value) => {
    try {
        return localStorage.setItem('USER_INFO', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getUserInfo = () => {
    try {
        const value = localStorage.getItem('USER_INFO');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setUserInfoAruze = (value) => {
    try {
        document.cookie = 'login' + '=' + value.login + ';path=/';
        return localStorage.setItem('USER_INFO_AZURE', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

const handleCheckPath = (p) => {
    switch (p) {
        case 'news-post':
            return 'news';
        case 'contact':
            return 'contact';
        case 'chat':
            return 'news';
        case 'home-page':
            return 'homePage';
        default:
            return p;
    }
};

const getApplicationByUrl = (url) => {
    const urlSplit = url?.split('/')[1];
    const defaultApp = getListApplicationDefault();
    const current =
    defaultApp && getListApplicationDefault()?.find(
            (i) => i.application_path === handleCheckPath(urlSplit)
        ) || {};

    return current;
};
export const getUserMenu = (getAll = false) => {
    const currentApplication = getApplicationByUrl(window.location.pathname);
    const value = JSON.parse(localStorage.getItem('USER_MENU')) || {};
    if (getAll) {
        return value;
    } else {
        return value[currentApplication?.code];
    }
};

export const setUserMenu = async (value, payload) => {
    let menu = {};
    const menuNow = getUserMenu(true);
    
    if(payload?.params?.application != 'employeeInfo' || payload?.params?.application != 'timemanagement' || payload?.params?.application != undefined || payload?.params?.application != 'undefined') {
        menu = {
            ...menuNow,
            [payload?.params?.application]: value,
        };
        return localStorage.setItem('USER_MENU', JSON.stringify(menu));
    }
};

export const deleteUserMenu = () => {
    try {
        document.cookie = 'login' + '=' + ';path=/';
        return localStorage.removeItem('USER_MENU');
    } catch (error) {
        return false;
    }
};

export const getUserInfoAruze = () => {
    try {
        const value = localStorage.getItem('USER_INFO_AZURE');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const getAzureUserInfo = () => {
    try {
        const value = localStorage.getItem('USER_INFO_AZURE');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const deleteUserInfoAruze = () => {
    try {
        return localStorage.removeItem('USER_INFO_AZURE');
    } catch (error) {
        return false;
    }
};
export const setTokenFireBase = (value) => {
    try {
        return localStorage.setItem('TOKEN_FIRE_BASE', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getTokenFireBase = () => {
    try {
        const value = localStorage.getItem('TOKEN_FIRE_BASE');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setNumberNoti = (value) => {
    try {
        return localStorage.setItem('NUMBER_NOTI', value);
    } catch (error) {
        return false;
    }
};

export const getNumberNoti = () => {
    try {
        const value = localStorage.getItem('NUMBER_NOTI');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setListNoti = (value) => {
    try {
        return localStorage.setItem('LIST_NOTI', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getListNoti = () => {
    try {
        const value = localStorage.getItem('LIST_NOTI');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

/* Socket chat list notification */
export const setNumberSocket = (value) => {
    try {
        return localStorage.setItem('NUMBER_UNREAD_SOCKET', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getNumberSocket = () => {
    try {
        const value = localStorage.getItem('NUMBER_UNREAD_SOCKET');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return 0;
    } catch (error) {
        return 0;
    }
};

export const setRoomListSocket = (value) => {
    try {
        return localStorage.setItem('ROOM_LIST_SOCKET', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getRoomListSocket = () => {
    try {
        const value = localStorage.getItem('ROOM_LIST_SOCKET');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setListNotiSocket = (value) => {
    try {
        return localStorage.setItem('LIST_NOTI_SOCKET', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getListNotiSocket = () => {
    try {
        const value = localStorage.getItem('LIST_NOTI_SOCKET');
        if (value) {
            return JSON.parse(value);
        } else {
            return [];
        }
    } catch (error) {
        return [];
    }
};

export const setMenu = (value) => {
    try {
        return localStorage.setItem('MENU', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getMenu = () => {
    try {
        const value = localStorage.getItem('MENU');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const deleteMenu = () => {
    try {
        return localStorage.removeItem('MENU');
    } catch (error) {
        return false;
    }
};

export const getSessionVariable = (varName) => {
    try {
        const value = sessionStorage.getItem(varName);
        return value;
    } catch (error) {
        return '';
    }
};

export const setSessionVariable = (varName, value) => {
    try {
        return sessionStorage.setItem(varName, value);
    } catch (error) {
        return false;
    }
};

export const removeSessionVariable = (varName) => {
    try {
        return sessionStorage.removeItem(varName);
    } catch (error) {
        return false;
    }
};

export const getBubbleChatSession = () => {
    try {
        const value = sessionStorage.getItem('BUBBLE_SESSION');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setBubbleChatSession = (value) => {
    try {
        return sessionStorage.setItem('BUBBLE_SESSION', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const removeBubbleSession = () => {
    try {
        return sessionStorage.removeItem('BUBBLE_SESSION');
    } catch (error) {
        return false;
    }
};

export const clearSession = () => {
    try {
        return window.sessionStorage.clear();
    } catch (error) {
        return false;
    }
};

export const setTemplate = (type, value) => {
    try {
        let arra = [];
        arra = JSON.parse(localStorage.getItem(type)) || [];
        arra.push(value);
        return localStorage.setItem(type, JSON.stringify(arra));
    } catch (error) {
        return false;
    }
};
export const getTemplate = (type) => {
    try {
        return JSON.parse(localStorage.getItem(type));
    } catch (error) {
        return false;
    }
};

export const setListMenu = (value) => {
    try {
        return localStorage.setItem('LIST_DATA_MENU', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};
export const getListMenu = () => {
    try {
        return JSON.parse(localStorage.getItem('LIST_DATA_MENU'));
    } catch (error) {
        return false;
    }
};

export const setTokenRocket = (value) => {
    try {
        return localStorage.setItem('ROCKET_TOKEN', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getTokenRocket = () => {
    try {
        return JSON.parse(localStorage.getItem('ROCKET_TOKEN'));
    } catch (error) {
        return false;
    }
};

export const setExpAzure = (value) => {
    try {
        return localStorage.setItem('EXP_AZURE', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getExpAzure = () => {
    try {
        return JSON.parse(localStorage.getItem('EXP_AZURE'));
    } catch (error) {
        return false;
    }
};

// export const setPermission = (value) => {
//     try {
// 	    return localStorage.setItem('PERMISSION', JSON.stringify(value));
//     } catch (error) {
//         return false;
//     }
// };

// export const getPermission = () => {
//     try {
//         const value = localStorage.getItem('PERMISSION');
// 	    if (typeof value === 'string') {
// 		    return JSON.parse(value);
// 	    }
//         return '';
//     } catch (error) {
//         return '';
//     }
// };

export const setListApplication = (value) => {
    try {
        return localStorage.setItem('LIST_APPLICATION', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const deleteListApplication = () => {
    try {
        return localStorage.removeItem('LIST_APPLICATION');
    } catch (error) {
        return false;
    }
};

export const getListApplication = () => {
    try {
        const value = localStorage.getItem('LIST_APPLICATION');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setListApplicationDefault = (value) => {
    try {
        return localStorage.setItem('LIST_APPLICATION_DEFAULT', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const deleteListApplicationDefault = () => {
    try {
        return localStorage.removeItem('LIST_APPLICATION_DEFAULT');
    } catch (error) {
        return false;
    }
};

export const getListApplicationDefault = () => {
    try {
        const value = localStorage.getItem('LIST_APPLICATION_DEFAULT');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setIdTasksSummary = (value) => {
    try {
        return localStorage.setItem('IDS_SUMMARY', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getIdTasksSummary = () => {
    try {
        const value = localStorage.getItem('IDS_SUMMARY');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return null;
    } catch (error) {
        return false;
    }
};

export const setStatusListSummary = (value) => {
    try {
        return localStorage.setItem('STATUS_LIST_SUMMARY', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getStatusListSummary = () => {
    try {
        const value = localStorage.getItem('STATUS_LIST_SUMMARY');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return null;
    } catch (error) {
        return false;
    }
};
export const getUserProfileLogin = () => {
    try {
        const value = localStorage.getItem('USER_PROFILE_LOGIN');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setUserProfileLogin = (value) => {
    try {
        return localStorage.setItem('USER_PROFILE_LOGIN', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const updateUserProfileLogin = (updates) => {
    try {
        const oldData = JSON.parse(localStorage.getItem('USER_PROFILE_LOGIN')) || {};
        const newData = { ...oldData, ...updates };
        localStorage.setItem('USER_PROFILE_LOGIN', JSON.stringify(newData));
        return newData;
    } catch (error) {
        console.error('Error updating user profile:', error);
        return false;
    }
};

export const setListIconUsedStorage = (value) => {
    try {
        return localStorage.setItem('LIST_ICON_USED', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getListIconUsedStorage = () => {
    try {
        const value = localStorage.getItem('LIST_ICON_USED');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

// set columns selected list

export const setListColumnSelectedDefault = (value) => {
    try {
        return localStorage.setItem('LIST_COLUMN_SELECTED_DEFAULT', JSON.stringify(value));
    } catch (error) {
        return false;
    }
};

export const getListColumnSelectedDefault = () => {
    try {
        const value = localStorage.getItem('LIST_COLUMN_SELECTED_DEFAULT');
        if (typeof value === 'string') {
            return JSON.parse(value);
        }
        return '';
    } catch (error) {
        return '';
    }
};

export const setLanguageStorage = (value) => {
    return localStorage.setItem('LANGUAGE', JSON.stringify(value));
};

export const getLanguageStorage = () => {
    const value = localStorage.getItem('LANGUAGE');
    if (typeof value === 'string') {
        return JSON.parse(value);
    }
    return '';
};

export const convertDataListDescriptionYear = (listData, noneCode = false) => {
  const newData =
      listData.length > 0
          ? listData.map((item) => {
                const data = {
                    id: item.id,
                    value: item.id,
                    label: item.code,
                    data: item,
                };
                return data;
            })
          : [];
  return newData;
};
