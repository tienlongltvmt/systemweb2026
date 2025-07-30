
import * as SLATypes from '@types/SLA';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isCreatSLA:false,
        isInfoSLA: false,
        isApproveSLA: false,
        isLoading:false,
        isReloadDetail:false,
        isChangeDeadline: false
    },
    dataInfoSLA:{}
};
const statusDefault = {
    isCreatSLA: false,
    isInfoSLA: false,
    isApproveSLA: false,
    isLoading:false,
    isReloadDetail:false,
    isChangeDeadline: false
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case SLATypes.FETCH_CREATE_SLA: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case SLATypes.FETCH_CREATE_SLA_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataCreateSLA: data,
            status:{
                ...statusDefault,
                isCreatSLA:true
            }
        };
    }
    case SLATypes.FETCH_CREATE_SLA_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // thông tin thay đổi SLA
    case SLATypes.FETCH_INFO_SLA: {
        return {
            ...state,
            dataInfoSLA:{},
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case SLATypes.FETCH_INFO_SLA_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataInfoSLA: data.clone_request,
            status:{
                ...statusDefault,
                isInfoSLA:true
            }
        };
    }
    case SLATypes.FETCH_INFO_SLA_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // phê duyệt SLA
    case SLATypes.FETCH_APPROVE_SLA: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case SLATypes.FETCH_APPROVE_SLA_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataApproveSLA: data,
            status:{
                ...statusDefault,
                isApproveSLA:true,
                isReloadDetail:true,
            }
        };
    }
    case SLATypes.FETCH_APPROVE_SLA_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //change deadline
    case SLATypes.CHANGE_DEADLINE_REQUEST: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true
            }
        };
    }
    case SLATypes.CHANGE_DEADLINE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataCreateSLA: data,
            status:{
                ...statusDefault,
                isChangeDeadline:true
            }
        };
    }
    case SLATypes.CHANGE_DEADLINE_FAILD: {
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
