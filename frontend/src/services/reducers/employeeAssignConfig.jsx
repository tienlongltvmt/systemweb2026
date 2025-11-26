import { convertDataList } from '@constants/shared';
import * as employeeAssignConfigTypes from '@types/employeeAssignConfig';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    totalData: 0,
    employeeAssignList: [],
    unitData: [],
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

        default:
            return state;
    }
};

export default reducer;

