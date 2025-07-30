import * as notiFirebase from '@services/types/notiFirebase';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isPushToken: false,
    },
};
const statusDefault = {
    isPushToken: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    case notiFirebase.FETCH_GET_FIRE_BASE_ODDO: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case notiFirebase.FETCH_GET_FIRE_BASE_ODDO_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            status:{
                isPushToken:true
            }
        };
    }
    case notiFirebase.FETCH_GET_FIRE_BASE_ODDO_FAILED: {
        const { error } = action.payload;
        toastFail(error.MESSAGE);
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
