import * as reportTypes from '@types/report';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isLoading:false,
    },
    dataReport:[],
    totalRecord:false
};
const statusDefault = {
    isLoading:false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    //list report info
    case reportTypes.FETCH_GET_REPORT_INFO: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case reportTypes.FETCH_GET_REPORT_INFO_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataReport: data?.data,
            totalRecord:data?.total_record,
            status:{
                isLoading:false,
            }
        };
    }
    case reportTypes.FETCH_GET_REPORT_INFO_FAILED: {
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