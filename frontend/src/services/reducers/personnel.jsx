import * as personnelTypes from '@types/personnel';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isListPersonnel:false,
        isListAttitudeRating: false,
        isGetDefaultAssign: false
    },
    dataListPersonnel :[]
};
const statusDefault = {
    isGetDefaultAssign: false,
    isListPersonnel: false,
    isListAttitudeRating: false
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    case personnelTypes.FETCH_GET_LIST_PERSONNEL: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case personnelTypes.FETCH_GET_LIST_PERSONNEL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListPersonnel: data.list_user,
            status:{
                isListPersonnel:true
            }
        };
    }
    case personnelTypes.FETCH_GET_LIST_PERSONNEL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Lấy danh sách đánh giá thái độ nhân sự
    case personnelTypes.FETCH_LIST_ATTITUDE_RATING: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case personnelTypes.FETCH_LIST_ATTITUDE_RATING_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListAttitudeRating: data.list_rate_rq,
            status:{
                isListAttitudeRating:true
            }
        };
    }
    case personnelTypes.FETCH_LIST_ATTITUDE_RATING_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Lấy thông tin người thực hiện
    case personnelTypes.FETCH_GET_DEFAULT_ASSIGN_USER: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case personnelTypes.FETCH_GET_DEFAULT_ASSIGN_USER_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataAssignUser: data,
            status:{
                ...statusDefault,
                isGetDefaultAssign:true
            }
        };
    }
    case personnelTypes.FETCH_GET_DEFAULT_ASSIGN_USER_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    case personnelTypes.FETCH_RESET_DEAULT_ASSIGN_USER: {
        return {
            ...state,
            status: statusDefault,
            dataAssignUser:null,
        };
    }
    default:
        return state;
    }
};

export default reducer;
