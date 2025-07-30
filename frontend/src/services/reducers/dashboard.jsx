import * as dashboardTypes from '@types/dashboard';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isGetAmountOfWork:false,
        isGetConfigInfo: false,
        isListCreated: false,
        isGetListReceiveWork: false,
        isGetWorkStatistical: false,
        isGetListEmployee: false,
        isLoadingEmployee:false,
        isGetWorkDepartment:false,
        isGetStatisticalQuality : false,
        isGetStatisticalAttitude: false,
        isGetStatisticalProcess: false
    },
    dataAmountOfWork :{},
    dataConfigInfo: [],
    dataListCreated:[],
    dataListReceiveWork:[],
    countCreatedWork:false,
    countReceivedWork:false,
    totalStaff:1,
    dataWorkStatistical:{},
    dataWorkDepartment:{},
    dataListEmployee:[],
    dataListWaitingRate: [],
    dataStatisticalQuality: {},
    dataStatisticalAttitude: {},
};
const statusDefault = {
    isGetAmountOfWork: false,
    isGetConfigInfo: false,
    isListCreated: false,
    isGetListReceiveWork:false,
    isGetWorkStatistical: false,
    isGetListEmployee: false,
    isLoadingEmployee:false,
    isGetWorkDepartment:false,
    isGetStatisticalQuality : false,
    isGetStatisticalAttitude: false,
    isGetStatisticalProcess: false
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    case dashboardTypes.FETCH_GET_AMOUNT_OF_WORK: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case dashboardTypes.FETCH_GET_AMOUNT_OF_WORK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataAmountOfWork: data,
            status:{
                isGetAmountOfWork:true
            }
        };
    }
    case dashboardTypes.FETCH_GET_AMOUNT_OF_WORK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // ds công việc giao
    case dashboardTypes.FETCH_LIST_WORK_CREATED: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case dashboardTypes.FETCH_LIST_WORK_CREATED_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListCreated: data.list_normal ||
            data.list_emergency || data.list_over_due ||
            data.list_important ||data.list_usually ||
            data.list_extremely_important || data?.list_all,
            countCreatedWork:data?.count_created,
            status:{
                isListCreated:true
            }
        };
    }
    case dashboardTypes.FETCH_LIST_WORK_CREATED_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // danh sách công việc nhận
    case dashboardTypes.FETCH_GET_LIST_RECEIVE_WORK: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case dashboardTypes.FETCH_GET_LIST_RECEIVE_WORK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListReceiveWork: data.list_normal ||
            data.list_emergency || data.list_over_due ||
            data.list_important ||data.list_usually ||
            data.list_extremely_important|| data?.list_all ,
            countReceivedWork:data?.count_received,
            status:{
                isGetListReceiveWork:true
            }
        };
    }
    case dashboardTypes.FETCH_GET_LIST_RECEIVE_WORK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // danh sách công việc nhận
    case dashboardTypes.FETCH_GET_WORK_STATISTICAL: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case dashboardTypes.FETCH_GET_WORK_STATISTICAL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkStatistical: data,
            status:{
                isGetWorkStatistical:true
            }
        };
    }
    case dashboardTypes.FETCH_GET_WORK_STATISTICAL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case dashboardTypes.FETCH_GET_WORK_DEPARTMENT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkDepartment: data,
            status:{
                isGetWorkDepartment:true
            }
        };
    }
    case dashboardTypes.FETCH_GET_WORK_DEPARTMENT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // danh sách nhân viên trong phòng ban
    case dashboardTypes.FETCH_GET_LIST_EMPLOYEE_DEPARTMENT: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingEmployee:true
            }
        };
    }
    case dashboardTypes.FETCH_GET_LIST_EMPLOYEE_DEPARTMENT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListEmployee: data?.list_employee,
            totalStaff:data?.total_record,
            status:{
                isGetListEmployee:true,
                isLoadingEmployee:false
            }
        };
    }
    case dashboardTypes.FETCH_GET_LIST_EMPLOYEE_DEPARTMENT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // rating detail
    case dashboardTypes.FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case dashboardTypes.FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataStatisticalAttitude: data,
            status:{
                ...statusDefault,
                isGetStatisticalAttitude:true
            }
        };
    }
    case dashboardTypes.FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // 

    case dashboardTypes.FETCH_STATISTICAL_QUALITY_RATING_DETAIL: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case dashboardTypes.FETCH_STATISTICAL_QUALITY_RATING_DETAIL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataStatisticalQuality: data,
            status:{
                ...statusDefault,
                isGetStatisticalQuality:true
            }
        };
    }
    case dashboardTypes.FETCH_STATISTICAL_QUALITY_RATING_DETAIL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // rating process

    case dashboardTypes.FETCH_STATISTICAL_PROCESS_RATING_DETAIL: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case dashboardTypes.FETCH_STATISTICAL_PROCESS_RATING_DETAIL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataStatisticalProcess: data,
            status:{
                ...statusDefault,
                isGetStatisticalProcess:true
            }
        };
    }
    case dashboardTypes.FETCH_STATISTICAL_PROCESS_RATING_DETAIL_FAILED: {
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
