import * as requestAssignTypes from '@types/requestAssign';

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
    requestListData: [],
    requestAssignDetail: null,
};
const statusDefault = {
    isLoading: false,
    isLoadingDetail: false,
    isLoadingChild: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case requestAssignTypes.FETCH_REQUEST_ASSIGN_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingGetList: true,
                },
            };
        }
        case requestAssignTypes.GET_REQUEST_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
                requestListData: [],
            };
        }
        case requestAssignTypes.GET_REQUEST_LIST_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: false,
                },
                requestListData: action.payload?.data,
            };
        }
        case requestAssignTypes.GET_REQUEST_LIST_FAILED: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: false,
                },
                errors: action.payload.error,
            };
        }
        case requestAssignTypes.GET_REQUEST_ASSIGN_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
                requestAssignDetail: null,
            };
        }
        case requestAssignTypes.GET_REQUEST_ASSIGN_DETAIL_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: false,
                },
                requestAssignDetail: action.payload?.data || action.payload,
            };
        }
        case requestAssignTypes.GET_REQUEST_ASSIGN_DETAIL_FAILED: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: false,
                },
                errors: action.payload.error,
            };
        }
        default:
            return state;
    }
};

export default reducer;
