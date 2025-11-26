import { convertDataList } from '@constants/shared';
import * as kpiListTypes from '@types/kpiList';
import { detach } from 'redux-saga';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    totalData: 0,
    kpiList: [],
    childData: [],
    kpiGroupList: [],
    planId: null,
    file: null,
    detailData: null,
    idCreateAssignmentTableObject: {},
    personnel: [],
    unitData: [],
    detailKPI: {},
    type: '',
    updateDetail: {},
};
const statusDefault = {
    isLoading: false,
    isLoadingDetail: false,
    isLoadingChild: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case kpiListTypes.SET_ASSIGN_TYPE: {
            return {
                ...state,
                type: action.payload, // Lưu type từ route vào redux
            };
        }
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
            console.log(action.payload.params.DATA?.records, 'action.payload.params.DATA?.records');

            return {
                ...state,
                status: statusDefault,
                kpiList: action.payload.params.DATA?.records,
                totalData: action.payload.params.DATA.total_record,
                status: {
                    ...statusDefault,
                },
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
            return {
                ...state,
                status: statusDefault,
                file: action.payload.params.DATA.file,
            };
        }
        case kpiListTypes.EXPORT_EXCEL_FAILED: {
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
                    isLoading: true,
                },
            };
        }

        case kpiListTypes.GET_DETAIL_KPI_SUCCESS: {
            return {
                ...state,
                detailData: action.payload.params.DATA,
                idCreateAssignmentTableObject: action.payload.params.DATA,
                status: {
                    ...statusDefault,
                },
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

        case kpiListTypes.FETCH_GROUP_KPI_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                },
            };
        }
        case kpiListTypes.FETCH_GROUP_KPI_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                kpiGroupList: action.payload.params.DATA?.records,
            };
        }
        case kpiListTypes.FETCH_GROUP_KPI_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                kpiGroupList: [],
            };
        }

        case kpiListTypes.CREATE_ASSIGNMENT_TABLE: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case kpiListTypes.CREATE_ASSIGNMENT_TABLE_SUCCESS: {
            return {
                ...state,
                idCreateAssignmentTableObject: action.payload.params.DATA.record,
                status: statusDefault,
            };
        }
        case kpiListTypes.CREATE_ASSIGNMENT_TABLE_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case kpiListTypes.GET_CLONE_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case kpiListTypes.GET_CLONE_KPI_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                },
            };
        }
        case kpiListTypes.GET_CLONE_KPI_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                },
            };
        }

        case kpiListTypes.FETCH_MEMBER_GROUP_KPI_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                },
            };
        }
        case kpiListTypes.FETCH_MEMBER_GROUP_KPI_LIST_SUCCESS: {
            return {
                ...state,
                personnel: action.payload.params.DATA.records,
                status: statusDefault,
            };
        }
        case kpiListTypes.FETCH_MEMBER_GROUP_KPI_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case kpiListTypes.CREATE_ASSIGNMENT_TABLE: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case kpiListTypes.CREATE_ASSIGNMENT_TABLE_SUCCESS: {
            return {
                ...state,
                personnel: action.payload.params.DATA.records,
                status: statusDefault,
            };
        }
        case kpiListTypes.CREATE_ASSIGNMENT_TABLE_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case kpiListTypes.DETAIL_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case kpiListTypes.DETAIL_KPI_SUCCESS: {
            // console.log("action.payload", action.payload.params.DATA);

            return {
                ...state,
                detailKPI: action.payload.params.DATA,
                status: statusDefault,
            };
        }
        case kpiListTypes.DETAIL_KPI_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case kpiListTypes.DELETE_V1_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case kpiListTypes.DELETE_V1_KPI_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case kpiListTypes.DELETE_V1_KPI_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case kpiListTypes.SUBMIT_PROFILE_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case kpiListTypes.SUBMIT_PROFILE_KPI_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case kpiListTypes.SUBMIT_PROFILE_KPI_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case kpiListTypes.SET_DETAIL_DATA: {
            return {
                ...state,
                detailKPI: action.payload.params,
            };
        }

        case kpiListTypes.FETCH_REQUEST_ASSIGN_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingGetList: true,
                },
            };
        }
        default:
            return state;
    }
};

export default reducer;
