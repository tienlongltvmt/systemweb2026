import * as unitCodeTypes from '@types/unitCode';

const initialState = {
    errors: null,
    status:{
        isGetListUnitCode:false,
        isLoading: false
    },
    dataListUnitCode:[]
};
const statusDefault = {
    isGetListUnitCode: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case unitCodeTypes.FETCH_GET_LIST_UNIT_CODE: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            },
        };
    }
    case unitCodeTypes.FETCH_GET_LIST_UNIT_CODE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListUnitCode: data.list_unit_code,
            status:{
                ...statusDefault,
                isGetListUnitCode:true
            }
        };
    }
    case unitCodeTypes.FETCH_GET_LIST_UNIT_CODE_FAILED: {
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
