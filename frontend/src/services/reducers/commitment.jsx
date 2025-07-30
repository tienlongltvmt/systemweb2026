
import * as commitmentTypes from '@types/commitment';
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
  
    case commitmentTypes.FETCH_GET_LIST_COMMITMENT: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case commitmentTypes.FETCH_GET_LIST_COMMITMENT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListCommitment: data.list_commitment_group,
            status:{
                isGetList:true
            }
        };
    }
    case commitmentTypes.FETCH_GET_LIST_COMMITMENT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case commitmentTypes.FETCH_RESET_COMMIMENT:{
        return{
            ...state,
            status: statusDefault,
            dataListCommitment:[],
        }
    }
    default:
        return state;
    }
};

export default reducer;
