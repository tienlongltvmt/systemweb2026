import * as requestAssignTypes from '@types/requestAssign';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    totalData: 0,
    childData: [],
    unitData: [],
    type: '',
    updateDetail: {},
    requestListData: [],
    requestAssignList: [],
    requestAssignDetail: null,
    reviewDetails: {},
    requestAssignState: null,
    workDetail: null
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
                    isLoading: true,
                },
            };
        }
        case requestAssignTypes.FETCH_REQUEST_ASSIGN_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                requestAssignList: action.payload.params.DATA?.records || [],
                totalData: action.payload.params.DATA?.total_record || 0,
            };
        }
        case requestAssignTypes.FETCH_REQUEST_ASSIGN_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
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

        case requestAssignTypes.CREATE_REQUEST_ASSIGN_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: false,
                },
                requestAssignDetail: action.payload?.data || action.payload,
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
        case requestAssignTypes.CREATE_REVIEW_DETAIL:
        case requestAssignTypes.UPDATE_REVIEW_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case requestAssignTypes.CREATE_REVIEW_DETAIL_SUCCESS:
        case requestAssignTypes.UPDATE_REVIEW_DETAIL_SUCCESS: {
            const params = action.payload.params;
            const { request_id } = params.data;
            return {
                ...state,
                status: statusDefault,
                reviewDetails: {
                    ...state.reviewDetails,
                    [request_id]: params,
                },
            };
        }
        case requestAssignTypes.CREATE_REVIEW_DETAIL_FAILED:
        case requestAssignTypes.UPDATE_REVIEW_DETAIL_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        case requestAssignTypes.RESET_REQUEST_ASSIGN_DETAIL: {
            return {
                ...state,
                requestAssignDetail: null,
                reviewDetails: {},
            };
        }
        case requestAssignTypes.SET_REQUEST_ASSIGN_STATE: {
            return {
                ...statusDefault,
            };
        }
        case requestAssignTypes.SET_REQUEST_ASSIGN_STATE_SUCCESS: {
            const params = action.payload.params;
            return {
                ...state,
                requestAssignState: params
            };
        }
        case requestAssignTypes.SET_REQUEST_ASSIGN_STATE_FAILED: {
            return {
                ...state,
                requestAssignState: null
            };
        }
        case requestAssignTypes.UPDATE_TASK_DIALOG: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case requestAssignTypes.UPDATE_TASK_DIALOG_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case requestAssignTypes.UPDATE_TASK_DIALOG_FAILED: {
            return {
                ...state,
                status: statusDefault,
                errors: action.payload.error,
            };
        }
        case requestAssignTypes.GET_WORK_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case requestAssignTypes.GET_WORK_DETAIL_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                workDetail: action.payload.data,
            };
        }
        case requestAssignTypes.GET_WORK_DETAIL_FAILED: {
            return {
                ...state,
                status: statusDefault,
                errors: action.payload.error,
            };
        }
        default:
            return state;
    }
};

export default reducer;
