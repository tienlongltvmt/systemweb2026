import * as requestType from '@services/types/commonJob';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    listRequest: [],
    status:{
        isLoading:false
    }, 
    error: false
};
const statusDefault = {
    isLoading: false,
};



const reducer = (state = initialState, action) => {
    switch (action.type) {
    case requestType.REQUEST_REQUEST: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case requestType.REQUEST_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            listRequest: data.result.data,
            status:{
                isLoading:false,
            }
        };
    }
    case requestType.REQUEST_FAILED: {
        const { error } = action.payload;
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
