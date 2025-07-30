
import * as categoryTypes from '@types/category';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isGetList:false,
        isGetListCategory:false,
    },
    dataListCategory:[]

};
const statusDefault = {
    isGetList: false,
    isGetListCategory:false
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case categoryTypes.FETCH_GET_LIST_CATEGORY: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case categoryTypes.FETCH_GET_LIST_CATEGORY_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListCategory: data.list_category,
            status:{
                isGetList:true,
                isGetListCategory:true,
            }
        };
    }
    case categoryTypes.FETCH_GET_LIST_CATEGORY_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // reset
    case categoryTypes.FETCH_RESET_LIST_CATEGORY: {
        return {
            ...state,
            status: statusDefault,
            dataListCategory:[]
        };
    }
    case categoryTypes.FETCH_SEARCH_LIST_CATEGORY: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case categoryTypes.FETCH_SEARCH_LIST_CATEGORY_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataSearch: data.list_category,
            status:{
                isGetList:true,
                isGetSearch:true,
                isLoading:false
            }
        };
    }
    case categoryTypes.FETCH_SEARCH_LIST_CATEGORY_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case categoryTypes.FETCH_RESET_SEARCH_LIST_CATEGORY: {
        return {
            ...state,
            status: statusDefault,
            dataSearch:[]
        };
    }
    default:
        return state;
    }
};

export default reducer;
