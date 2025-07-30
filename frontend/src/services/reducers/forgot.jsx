import * as forgotType from '@types/forgot';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isForgot:false,
    }
};
const statusDefault = {
    isForgot: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    case forgotType.FETCH_FORGOT: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case forgotType.FETCH_FORGOT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            status:{
                isForgot:true
            }
        };
    }
    case forgotType.FETCH_FORGOT_FAILED: {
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
