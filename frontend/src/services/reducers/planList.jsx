import { convertDataList } from '@constants/shared';
import * as planListTypes from '@types/planList';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    totalData: 0,
    planList: [],
    childData: [],
    planId: null,
};
const statusDefault = {
    isLoading: false,
    isLoadingDetail: false,
    isLoadingChild: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        //target list
        case planListTypes.FETCH_PLAN_LIST: {
            
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case planListTypes.FETCH_PLAN_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                planList: action.payload.params.DATA?.records?.map((item) => ({
                    ...item,
                    children:
                        item.items.length > 0
                            ? item.items.map((child) => ({
                                  ...child,
                                  department_id: item.department_id.name,
                              }))
                            : [],
                })),
                // planList: action.payload.params.DATA.records,
                totalData: action.payload.params.DATA.total_record,
            };
        }
        case planListTypes.FETCH_PLAN_LIST_FAILED: {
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
