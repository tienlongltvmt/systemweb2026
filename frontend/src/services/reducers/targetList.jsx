import { convertDataList } from '@constants/shared';
import * as targetListTypes from '@types/targetList';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    unitData: [],
    totalData: 0,
    possitionData: [],
    targetList: [],
};
const statusDefault = {
    isLoading: false,
};
const reducer = (state = initialState, action) => {
    console.log('reducer, ', action.type);

    switch (action.type) {
        case targetListTypes.FETCH_UNIT_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case targetListTypes.FETCH_UNIT_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                unitData: convertDataList(action.payload.params.DATA.records),
                totalData: action.payload.params.DATA.total_record,
            };
        }
        case targetListTypes.FETCH_UNIT_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                unitData: [],
                totalData: 0,
            };
        }

        case targetListTypes.FETCH_POSSITION_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case targetListTypes.FETCH_POSSITION_LIST_SUCCESS: {
            console.log('FETCH_POSSITION_LIST_SUCCESS, ', action.payload.params.DATA);

            return {
                ...state,
                status: statusDefault,
                possitionData: convertDataList(action.payload.params.DATA.records),
            };
        }
        case targetListTypes.FETCH_POSSITION_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                possitionData: [],
            };
        }

        //target list
        case targetListTypes.FETCH_TARGET_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case targetListTypes.FETCH_TARGET_LIST_SUCCESS: {
            console.log('FETCH_TARGET_LIST_SUCCESS, ', action.payload.params.DATA);

            return {
                ...state,
                status: statusDefault,
                targetList: convertDataList(action.payload.params.DATA.records),
            };
        }
        case targetListTypes.FETCH_TARGET_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                possitionData: [],
            };
        }

        default:
            return state;
    }
};

export default reducer;
