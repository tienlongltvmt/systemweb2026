import { convertDataList } from '@constants/shared';
import * as planListTypes from '@types/planList';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
        isLoadingDetail: false,
        isLoadingChild: false,
        isLoadingTree: false,
        isLoadingSecondFloor: false,
        isLoadingWork: false,
        isLoadingAfterAddWork: false,
        isLoadingAddPlan: false,
    },
    totalData: 0,
    planList: [],
    childData: [],
    planId: null,
    file: null,
    objectiveMonthItemDetail: {},
    //max
    detailData: {},
    treeData: [],
    kpiListPlan: [],
    kpiFollow: [],
    workList: [],
    workListPagination: {
        page: 1,
        limit: 20,
        total: 0,
    },
    countUpdateJobs: 0,
};
const statusDefault = {
    isLoading: false,
    isLoadingDetail: false,
    isLoadingChild: false,
    isLoadingTree: false,
    isLoadingSecondFloor: false,
    isLoadingWork: false,
    isLoadingAddPlan: false,
    isLoadingAfterAddWork: false,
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
            const records = action.payload.params.DATA?.records || [];
            return {
                ...state,
                status: statusDefault,
                planList: records.map((item) => ({
                    ...item,
                    children:
                        item.items && item.items.length > 0
                            ? item.items.map((child) => ({
                                ...child,
                                department_id: item.department_id?.name || '',
                            }))
                            : [],
                })),
                totalData: action.payload.params.DATA?.total_record || 0,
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
            return {
                ...state,
                status: statusDefault,
                file: action.payload.params.DATA.file,
            };
        }
        case planListTypes.EXPORT_EXCEL_FAILED: {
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
                status: {
                    ...statusDefault,
                    isLoadingDetail: false,
                },
                detailData: action.payload.params.DATA,
                countUpdateJobs: state.countUpdateJobs,
            };
        }

        case planListTypes.GET_DETAIL_PLAN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                    isLoadingDetail: false,
                },
            };
        }

        // Chi tiết mục tiêu trong tháng
        case planListTypes.GET_OBJECTIVE_MONTH_ITEM_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingSecondFloor: true,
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

        //add plan
        case planListTypes.ADD_PLAN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingAddPlan: true,
                },
            };
        }

        case planListTypes.ADD_PLAN_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailData: action.payload.params.DATA.record,
            };
        }

        case planListTypes.ADD_PLAN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        //TREE_LIST_PLAN
        case planListTypes.TREE_LIST_PLAN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingTree: true,
                },
            };
        }

        case planListTypes.TREE_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                treeData: action.payload.params.DATA.records,
            };
        }

        case planListTypes.TREE_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        //clone
        case planListTypes.CLONE_PLAN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingClone: true,
                },
            };
        }

        case planListTypes.CLONE_PLAN_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailData: action.payload.params.DATA,
            };
        }

        case planListTypes.CLONE_PLAN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        //kpi
        case planListTypes.KPI_LIST_PLAN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingClone: true,
                },
            };
        }

        case planListTypes.KPI_LIST_PLAN_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                kpiListPlan: action.payload.params.DATA.records,
            };
        }

        case planListTypes.KPI_LIST_PLAN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        //kpi follow
        case planListTypes.KPI_FOLLOW: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: true,
                },
            };
        }

        case planListTypes.KPI_FOLLOW_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                kpiFollow: action.payload.params.DATA.records,
            };
        }

        case planListTypes.KPI_FOLLOW_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        // workList
        case planListTypes.GET_WORK_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingWork: true,
                },
            };
        }

        case planListTypes.GET_WORK_LIST_SUCCESS: {
            const data = action.payload.params.DATA || {};
            // Lấy page và limit từ params đã gửi lên API (từ action.payload.params)
            const requestParams = action.payload.params.params || {};
            return {
                ...state,
                status: statusDefault,
                workList: data.data || [],
                workListPagination: {
                    page: requestParams.page || state.workListPagination.page || 1,
                    limit: requestParams.limit || state.workListPagination.limit || 20,
                    total: data.total_record || data.total_records || data.total || 0,
                },
            };
        }

        case planListTypes.GET_WORK_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // GET_DETAIL_AFTER_ADD
        case planListTypes.GET_DETAIL_AFTER_ADD: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingAfterAddWork: true,
                },
            };
        }

        case planListTypes.GET_DETAIL_AFTER_ADD_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailData: action.payload.params.DATA,
            };
        }

        case planListTypes.GET_DETAIL_AFTER_ADD_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        
        //UPDATE_REQUEST
        case planListTypes.UPDATE_REQUEST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingTree: true,
                },
            };
        }

        case planListTypes.UPDATE_REQUEST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                countUpdateJobs: state.countUpdateJobs ? state.countUpdateJobs + 1 : 1,
            };
        }

        case planListTypes.UPDATE_REQUEST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        //delete jobs
        case planListTypes.DELETE_JOBS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingTree: true,
                },
            };
        }

        case planListTypes.DELETE_JOBS_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                countUpdateJobs: state.countUpdateJobs ? state.countUpdateJobs + 1 : 1,
            };
        }

        case planListTypes.DELETE_JOBS_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case 'RESET_PLAN': {
            return {
                ...initialState,
                status: statusDefault,
            };
        }

        default:
            return state;
    }
};

export default reducer;
