import { logOutApi } from '@services/apis/user';
import * as teamLeadKpiTypes from '@types/teamLeader';

const initialState = {
    errors: null,
    status: {
        isLoadingList: false,
        isLoadingDetail: false,
        isLoadingMainLeft: false,
        isLoadingListEmployee: false,
        isLoadingTrinhHieuLuc: false,
        isLoadingCreate: false,
    },
    totalData: 0,
    teamLeadList: [],
    detailTeamLead: {},
    mainLeftData: [],
    listEmployee: [],
};
const statusDefault = {
    isLoadingList: false,
    isLoadingMainLeft: false,
    isLoadingTrinhHieuLuc: false,
    isLoadingListEmployee: false,
    isLoadingDetail: false,
    isLoadingCreate: false,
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

         case teamLeadKpiTypes.CREATE_KPI_DASHBOARD: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingCreate: true,
                },
            };
        }
        case teamLeadKpiTypes.CREATE_KPI_DASHBOARD_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case teamLeadKpiTypes.CREATE_KPI_DASHBOARD_FAILED: {
            return {
                ...state,
                status: statusDefault,
            };
        }



        // detail
        case teamLeadKpiTypes.GET_DETAIL_KPI_DASHBOARD: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: true,
                },
            };
        }
        case teamLeadKpiTypes.GET_DETAIL_KPI_DASHBOARD_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailTeamLead: action.payload.params.DATA,
            };
        }
        case teamLeadKpiTypes.GET_DETAIL_KPI_DASHBOARD_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                totalData: 0,
                detailTeamLead: {},
            };
        }

        // main left
        case teamLeadKpiTypes.FETCH_LIST_KPI_MAINLEFT: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingMainLeft: true,
                },
            };
        }
        case teamLeadKpiTypes.FETCH_LIST_KPI_MAINLEFT_SUCCESS: {
            console.log('FETCH_LIST_KPI_MAINLEFT_SUCCESS');

            return {
                ...state,
                status: statusDefault,
                mainLeftData: action.payload.params.DATA.records,
            };
        }
        case teamLeadKpiTypes.FETCH_LIST_KPI_MAINLEFT_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                mainLeftData: [],
            };
        }

        // list employee
        case teamLeadKpiTypes.FETCH_LIST_EMPLOYEE_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingListEmployee: true,
                },
            };
        }
        case teamLeadKpiTypes.FETCH_LIST_EMPLOYEE_KPI_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                listEmployee: action.payload.params.DATA.records,
            };
        }
        case teamLeadKpiTypes.FETCH_LIST_EMPLOYEE_KPI_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                listEmployee: [],
            };
        }

        // trinh hieu luc
        case teamLeadKpiTypes.CREATE_RECORD_FOR_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingTrinhHieuLuc: true,
                },
            };
        }
        case teamLeadKpiTypes.CREATE_RECORD_FOR_KPI_SUCCESS: {
            console.log('CREATE_RECORD_FOR_KPI_SUCCESS');

            return {
                ...state,
                status: statusDefault,
            };
        }
        case teamLeadKpiTypes.CREATE_RECORD_FOR_KPI_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case 'RESET_KPI_TEAM_LEAD': {
            return {
                state: initialState,
                status: statusDefault,
            };
        }

        case teamLeadKpiTypes.DETAIL_RECORD_FOR_KPI: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingTrinhHieuLuc: true,
                },
            };
        }
        case teamLeadKpiTypes.DETAIL_RECORD_FOR_KPI_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case teamLeadKpiTypes.DETAIL_RECORD_FOR_KPI_FAILED: {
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
