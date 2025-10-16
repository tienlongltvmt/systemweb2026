import * as teamLeadKpiTypes from '@types/teamLeader';

const initialState = {
    errors: null,
    status: {
        isLoadingList: false,
    },
    totalData: 0,
    teamLeadList: [],
};
const statusDefault = {
    isLoadingList: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        // list
        case teamLeadKpiTypes.FETCH_LIST_KPI_DASHBOARD: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingList: true,
                },
            };
        }
        case teamLeadKpiTypes.FETCH_LIST_KPI_DASHBOARD_SUCCESS: {
            console.log('FETCH_LIST_KPI_DASHBOARD_SUCCESS, ', action.payload.params);
            return {
                ...state,
                status: statusDefault,
                teamLeadList: [],
                totalData: action.payload.params.DATA.total_record,
            };
        }
        case teamLeadKpiTypes.FETCH_LIST_KPI_DASHBOARD_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                totalData: 0,
                teamLeadList: [],
            };
        }


        case 'RESET_KPI_TEAM_LEAD': {
            return {
                state: initialState,
                status: statusDefault,
            };
        }

        default:
            return state;
    }
};

export default reducer;
