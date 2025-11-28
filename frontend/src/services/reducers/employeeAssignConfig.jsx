import { convertDataList } from '@constants/shared';
import * as employeeAssignConfigTypes from '@types/employeeAssignConfig';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
        isLoadingDetail: false,
        isLoadingEmployeeList: false,
        isLoadingKpiList: false,
        isLoadingCreate: false,
        isLoadingUpdate: false,
        isLoadingConfirm: false,
    },
    totalData: 0,
    employeeAssignList: [],
    unitData: [],
    employeeAssignDetail: null,
    employeeListData: [],
    kpiListData: [],
};

const statusDefault = {
    isLoading: false,
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_LIST_SUCCESS: {
            const records = action.payload.params.DATA?.records || [];
            return {
                ...state,
                status: statusDefault,
                employeeAssignList: records,
                totalData: action.payload.params.DATA?.total_record || 0,
            };
        }
        case employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                employeeAssignList: [],
            };
        }

        case employeeAssignConfigTypes.FETCH_UNIT_LIST_EMPLOYEE_ASSIGN: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case employeeAssignConfigTypes.FETCH_UNIT_LIST_EMPLOYEE_ASSIGN_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                unitData: convertDataList(action.payload.params.DATA.records),
            };
        }
        case employeeAssignConfigTypes.FETCH_UNIT_LIST_EMPLOYEE_ASSIGN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                unitData: [],
            };
        }

        case employeeAssignConfigTypes.DELETE_EMPLOYEE_ASSIGN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case employeeAssignConfigTypes.DELETE_EMPLOYEE_ASSIGN_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case employeeAssignConfigTypes.DELETE_EMPLOYEE_ASSIGN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: true,
                },
            };
        }
        case employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_DETAIL_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: false,
                },
                employeeAssignDetail: action.payload.params.DATA || null,
            };
        }
        case employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_DETAIL_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                    isLoadingDetail: false,
                },
                employeeAssignDetail: null,
            };
        }

        case employeeAssignConfigTypes.FETCH_EMPLOYEE_LIST_DATA: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingEmployeeList: true,
                },
            };
        }
        case employeeAssignConfigTypes.FETCH_EMPLOYEE_LIST_DATA_SUCCESS: {
            const records = action.payload.params.DATA?.records || [];
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingEmployeeList: false,
                },
                employeeListData: records,
            };
        }
        case employeeAssignConfigTypes.FETCH_EMPLOYEE_LIST_DATA_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                    isLoadingEmployeeList: false,
                },
                employeeListData: [],
            };
        }

        case employeeAssignConfigTypes.FETCH_KPI_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingKpiList: true,
                },
            };
        }
        case employeeAssignConfigTypes.FETCH_KPI_LIST_SUCCESS: {
            const records = action.payload.params.DATA || [];
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingKpiList: false,
                },
                kpiListData: records,
            };
        }
        case employeeAssignConfigTypes.FETCH_KPI_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                    isLoadingKpiList: false,
                },
                kpiListData: [],
            };
        }

        case employeeAssignConfigTypes.CREATE_EMPLOYEE_ASSIGN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingCreate: true,
                },
            };
        }
        case employeeAssignConfigTypes.CREATE_EMPLOYEE_ASSIGN_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingCreate: false,
                },
            };
        }
        case employeeAssignConfigTypes.CREATE_EMPLOYEE_ASSIGN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                    isLoadingCreate: false,
                },
            };
        }

        case employeeAssignConfigTypes.UPDATE_EMPLOYEE_ASSIGN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingUpdate: true,
                },
            };
        }
        case employeeAssignConfigTypes.UPDATE_EMPLOYEE_ASSIGN_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingUpdate: false,
                },
            };
        }
        case employeeAssignConfigTypes.UPDATE_EMPLOYEE_ASSIGN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                    isLoadingUpdate: false,
                },
            };
        }

        case employeeAssignConfigTypes.CONFIRM_EMPLOYEE_ASSIGN: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingConfirm: true,
                },
            };
        }
        case employeeAssignConfigTypes.CONFIRM_EMPLOYEE_ASSIGN_SUCCESS: {
            return {
                ...state,
                confirmSuccessData: action.payload.params,
                status: {
                    ...statusDefault,
                    isLoadingConfirm: false,
                },
            };
        }
        case employeeAssignConfigTypes.CONFIRM_EMPLOYEE_ASSIGN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: {
                    ...statusDefault,
                    isLoadingConfirm: false,
                },
            };
        }

        default:
            return state;
    }
};

export default reducer;

