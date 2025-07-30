
import * as fundCenterTypes from '@types/fundCenter';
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
  
    case fundCenterTypes.FETCH_GET_LIST_FUND_CENTER: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case fundCenterTypes.FETCH_GET_LIST_FUND_CENTER_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListFundCenter: data.list_fund_center,
            status:{
                isGetList:true
            }
        };
    }
    case fundCenterTypes.FETCH_GET_LIST_FUND_CENTER_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case fundCenterTypes.FETCH_RESET_FUND_CENTER:{
        return{
            ...state,
            status: statusDefault,
            dataListFundCenter:[],
        }
    }
    default:
        return state;
    }
};

export default reducer;
