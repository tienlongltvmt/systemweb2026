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
    file: null,
    detailData: null,
    objectiveMonthItemDetail: {}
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

        case planListTypes.FETCH_UNIT_LIST: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case planListTypes.FETCH_UNIT_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                unitData: convertDataList(action.payload.params.DATA.records),
            };
        }
        case planListTypes.FETCH_UNIT_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                unitData: [],
            };
        }


        case planListTypes.EXPORT_EXCEL: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case planListTypes.EXPORT_EXCEL_SUCCESS: {
            console.log(action.payload.params.DATA, 'action.payload.params.DATA');

            return {
                ...state,
                status: statusDefault,
                file: action.payload.params.DATA.file,
            };
        }
        case planListTypes.EXPORT_EXCEL_FAILED: {
            console.log(action.payload);
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                file: null,
            };
        }

        //get detail
        case planListTypes.GET_DETAIL_PLAN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: true,
                },
            };
        }

        case planListTypes.GET_DETAIL_PLAN_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailData: action.payload.params.DATA,
            };
        }

        case planListTypes.GET_DETAIL_PLAN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // Chi tiết mục tiêu trong tháng
        case planListTypes.GET_OBJECTIVE_MONTH_ITEM_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: true,
                },
            };
        }

        case planListTypes.GET_OBJECTIVE_MONTH_ITEM_DETAIL_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                objectiveMonthItemDetail: action.payload.params.DATA,
            };
        }

        case planListTypes.GET_OBJECTIVE_MONTH_ITEM_DETAIL_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        default:
            return state;
    }
};

export default reducer;
