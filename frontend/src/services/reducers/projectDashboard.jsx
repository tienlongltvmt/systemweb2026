import * as projectDashboardTypes from '@types/projectDashboard';
const statusDefault= {
    isLoadingListDepartment: false,
    isLoadingDashBoard: false,
};
const initialState= {
    error: null,
    status: { ...statusDefault},
    listDepartment: [],
    dashboard: {}

};
const reducer = (state = initialState, action)=> {
    switch(action.type){

    case projectDashboardTypes.FETCH_GET_ALL_DEPARTMENT: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingListDepartment: true,
            }
        };
    }
    case projectDashboardTypes.FETCH_GET_ALL_DEPARTMENT_SUCCESS: {
        const { data } =action.payload;
        return {
            ...state,
            listDepartment: data,
            status: statusDefault,
        };
    }
    case projectDashboardTypes.FETCH_GET_ALL_DEPARTMENT_FAILED: {
        const { error } =action.payload;
        return {
            ...state,
            error,
            listDepartment: [],
            status: statusDefault,
        };
    }
    case projectDashboardTypes.FETCH_SEARCH_DATA_DASHBOARD: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingDashBoard: true,
            }
        };
    }
    case projectDashboardTypes.FETCH_SEARCH_DATA_DASHBOARD_SUCCESS: {
        const { data } =action.payload;
        return {
            ...state,
            dashboard: data,
            status: statusDefault,
        };
    }
    case projectDashboardTypes.FETCH_SEARCH_DATA_DASHBOARD_FAILED: {
        const { error } =action.payload;
        return {
            ...state,
            error,
            dashboard: [],
            status: statusDefault,
        };
    }
    case projectDashboardTypes.UPDATE_TABLE_PROJECT_DASHBOARD: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingDashBoard: true,
            }
        };
    }
    case projectDashboardTypes.UPDATE_TABLE_PROJECT_DASHBOARD_SUCCESS: {
        const {data,last_page }= action.payload;
        return {
            ...state,
            dashboard: {
                ...state.dashboard,
                statistical_table: {
                    data: [...state.dashboard.statistical_table.data, ...data],
                    last_page,
                }
            },
            status: {
                ...statusDefault, 
            }
        };
    }
    case projectDashboardTypes.UPDATE_TABLE_PROJECT_DASHBOARD_FAILED: {
        const { error }= action.payload;
        return {
            ...state,
            error,
        };
    }
    case projectDashboardTypes.RESET_STATE_PROJECT_DASHBOARD: {
        return {...initialState};
    }
    default:
        return state;
    }
};
export default reducer;