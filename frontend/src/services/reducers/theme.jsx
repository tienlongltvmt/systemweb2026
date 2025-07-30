
import * as themeTypes from '@types/theme';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isGetList:false,
        isGetSearch:false,
        isLoading:false,
    },
    dataListTheme:[],
    dataSearch: [],
};
const statusDefault = {
    isGetList: false,
    isGetSearch:false,
    isLoading:false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case themeTypes.FETCH_GET_LIST_THEME: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case themeTypes.FETCH_GET_LIST_THEME_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListTheme: data.list_type,
            status:{
                isGetList:true
            }
        };
    }
    case themeTypes.FETCH_GET_LIST_THEME_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    case themeTypes.FETCH_GET_LIST_THEME_GROUP_BY: {
        return {
            ...state,
            status:{
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case themeTypes.FETCH_GET_LIST_THEME_GROUP_BY_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListTheme: data.list_type,
            status:{
                ...statusDefault,
                isLoading:false,
                isGetList:false
            }
        };
    }
    case themeTypes.FETCH_GET_LIST_THEME_GROUP_BY_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    case themeTypes.FETCH_RESET_LIST_THEME_GROUP_BY: {
        return {
            ...state,
            dataListTheme:[],
            status: statusDefault
        };
    }

    case themeTypes.FETCH_GET_LIST_SEARCH_THEME_GROUP_BY: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case themeTypes.FETCH_GET_LIST_SEARCH_THEME_GROUP_BY_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataSearch: data.list_type,
            status:{
                isGetList:true,
                isGetSearch:true,
                isLoading:false
            }
        };
    }
    case themeTypes.FETCH_GET_LIST_SEARCH_THEME_GROUP_BY_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // reset
    case themeTypes.FETCH_RESET_LIST_SEARCH_THEME_GROUP_BY: {
        return {
            ...state,
            dataSearch:[],
            status: statusDefault
        };
    }
  
    default:
        return state;
    }
};

export default reducer;
