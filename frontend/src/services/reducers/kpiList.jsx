import { convertDataList } from '@constants/shared';
import * as kpiListTypes from '@types/kpiList';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    totalData: 0,
    kpiList: [],
    childData: [],
    planId: null,
    file: null,
    detailData: null
};
const statusDefault = {
    isLoading: false,
    isLoadingDetail: false,
    isLoadingChild: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        //target list
        case kpiListTypes.FETCH_KPI_LIST: {
            
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case kpiListTypes.FETCH_KPI_LIST_SUCCESS: {
            console.log(action.payload.params.DATA);
            
            return {
                ...state,
                status: statusDefault,
                kpiList: action.payload.params.DATA?.records?.map((item) => ({
                    ...item,
                    children:
                        item.details.length > 0
                            ? item.details.map((child) => ({
                                  ...child,
                              }))
                            : [],
                })),
                totalData: action.payload.params.DATA.total_record,
            };
        }
        case kpiListTypes.FETCH_KPI_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                possitionData: [],
            };
        }

        case kpiListTypes.FETCH_UNIT_LIST: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case kpiListTypes.FETCH_UNIT_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                unitData: convertDataList(action.payload.params.DATA.records),
            };
        }
        case kpiListTypes.FETCH_UNIT_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                unitData: [],
            };
        }


        case kpiListTypes.EXPORT_EXCEL: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case kpiListTypes.EXPORT_EXCEL_SUCCESS: {
            console.log(action.payload.params.DATA, 'action.payload.params.DATA');

            return {
                ...state,
                status: statusDefault,
                file: action.payload.params.DATA.file,
            };
        }
        case kpiListTypes.EXPORT_EXCEL_FAILED: {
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
        case kpiListTypes.GET_DETAIL_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: true,
                },
            };
        }

        case kpiListTypes.GET_DETAIL_KPI_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailData: action.payload.params.DATA,
            };
        }

        case kpiListTypes.GET_DETAIL_KPI_FAILED: {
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
