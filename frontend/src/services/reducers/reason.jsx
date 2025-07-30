
import * as reasonTypes from '@types/reason';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isGetList:false,
    }
};
const statusDefault = {
    isGetList: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case reasonTypes.FETCH_GET_LIST_REASON: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case reasonTypes.FETCH_GET_LIST_REASON_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListReason: data.list_reason,
            status:{
                isGetList:true
            }
        };
    }
    case reasonTypes.FETCH_GET_LIST_REASON_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
  
    default:
        return state;
    }
};

export default reducer;
