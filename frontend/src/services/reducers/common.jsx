
import * as commonTypes from '@types/common';

const initialState = {
    errors: null,
    status:{
        isLoading:false,
        isGetCommon:false,
        isGetSearch:false,
        isGetUser:false,
        isGetDepartment:false,
        isGetDetail:false,
        isAction:false,
    },
    dataCommon:[],
    dataSearch:[],
    dataUser:[],
    dataDepartment:[],
    dataNewWaitingRate: [],
    dataDetail:{},
    dataAction:{},
    // dataRequestCategory: [],
    dataOpenRating: [],
    dataSearchApplication: [],
    statusMenu: false
};
const statusDefault = {
    isLoading:false,
    isGetCommon: false,
    isGetSearch:false,
    isGetUser:false,
    isGetDepartment:false,
    isGetDetail:false,
    isAction:false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case commonTypes.FETCH_COMMON_REQUEST: {
            return {
                ...state,
                status:{
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case commonTypes.FETCH_COMMON_REQUEST_SUCCESS: {
        const { data } = action.payload;
            return {
                ...state,dataStatus:data.DATA,
                dataCommon:data.DATA.records,
                dataNewWaitingRate:data,
                status:{
                    ...statusDefault,
                    isLoading:false,
                    isGetCommon:true,
                    isList: true,
                }
            };
        }
        case commonTypes.FETCH_COMMON_REQUEST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }

        case commonTypes.FETCH_COMMON_SEARCH_REQUEST:{
            return {
                ...state,
                status:{
                    ...statusDefault,
                    // isLoading:true
                }
            };
        }
        case commonTypes.FETCH_COMMON_SEARCH_REQUEST_SUCCESS:{
            const { data } = action.payload;
            return {
                ...state,
                dataSearch:data.DATA.records,
                dataSearchApplication:data.DATA,
                status:{
                    ...statusDefault,
                    // isLoading:false,
                    isGetSearch:true
                }
            };
        }
        case commonTypes.FETCH_COMMON_SEARCH_REQUEST_FAILED:{
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        case commonTypes.FETCH_RESET_DATA:{
            return {
                ...state,
                dataSearch: [],
                status: statusDefault
            };
        }
        
        case commonTypes.FETCH_COMMON_GET_USER: {
            return {
                ...state,
                status:{
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case commonTypes.FETCH_COMMON_GET_USER_SUCCESS: {
        const { data } = action.payload;
            return {
                ...state,
                dataUser:data.DATA.records,
                status:{
                    ...statusDefault,
                    isLoading:false,
                    isGetCommon:true
                }
            };
        }
        case commonTypes.FETCH_COMMON_GET_USER_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        case commonTypes.FETCH_COMMON_GET_DEPARTMENT: {
            return {
                ...state,
                status:{
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case commonTypes.FETCH_COMMON_GET_DEPARTMENT_SUCCESS: {
        const { data } = action.payload;
            return {
                ...state,
                dataDepartment:data.DATA.records,
                status:{
                    ...statusDefault,
                    isLoading:false,
                    isGetDepartment:true
                }
            };
        }
        case commonTypes.FETCH_COMMON_GET_DEPARTMENT_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        case commonTypes.FETCH_RESET_LIST_DATA_COMMOM:{
            return {
                ...state,
                dataCommon: [],
                status: statusDefault
            };
        }
        case commonTypes.FETCH_GET_DETAIL_INFO_PROJECT: {
            return {
                ...state,
                status:{
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case commonTypes.FETCH_GET_DETAIL_INFO_PROJECT_SUCCESS: {
        const { data } = action.payload;
            return {
                ...state,
                dataDetail:data.DATA,
                status:{
                    ...statusDefault,
                    isLoading:false,
                    isGetDetail:true
                }
            };
        }
        case commonTypes.FETCH_GET_DETAIL_INFO_PROJECT_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        case commonTypes.FETCH_REQUEST_CRUD_COMMON: {
            return {
                ...state,
                status:{
                    ...statusDefault,
                    isLoading:true
                }
            };
        }
        case commonTypes.FETCH_REQUEST_CRUD_COMMON_SUCCESS: {
        const { data } = action.payload;
            return {
                ...state,
                dataAction:data,
                status:{
                    ...statusDefault,
                    isLoading:false,
                    isAction:true
                }
            };
        }
        case commonTypes.FETCH_REQUEST_CRUD_COMMON_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        case commonTypes.FETCH_RESET_DATA_DETAIL_COMMON:{
            return {
                ...state,
                dataDetail:{},
                status: statusDefault
            };
        }
        case commonTypes.FETCH_STATUS_MENU_EXPAND_COLLAPSE_COMMON: {
            const { params } = action.payload;
                return {
                    ...state,
                    statusMenu: params.status
                };
            }

    default:
        return state;
    }
};

export default reducer;
