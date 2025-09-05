import * as searchTypes from '@types/search';
import { toastSuccess, toastFail } from '@commons/utils';

const initialState = {
    errors: null,
    status: {
        isSearch: false,
        isLoading: false,
        isSearchUser: false,
        iSearchService: false,
        iSearchTheme: false,
        iSearchCategory: false,
        iSearchDepartment: false,
        isSearchWork: false,
        isLoadingStaff: false,
    },
    dataSearch: [],
    dataStaffSearch: [],
    dataRequest: [],
    dataItem: [],
};
const statusDefault = {
    isSearch: false,
    isLoading: false,
    isLoadingStaff: false,
    isSearchUser: false,
    iSearchService: false,
    iSearchTheme: false,
    iSearchCategory: false,
    iSearchDepartment: false,
    isSearchWork: false,
};

const getStatus = (modelName) => {
    return {
        isSearchUser: modelName === 'user',
        iSearchService: modelName === 'service',
        iSearchTheme: modelName === 'topic',
        iSearchCategory: modelName === 'typeWork',
        iSearchDepartment: modelName === 'department',
        isSearchWork: modelName === 'work',
        isSearchFund: modelName === 'fund',
        isSearchCommitment: modelName === 'commitment',
    };
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case searchTypes.DATA_ITEM_REQUEST: {
            console.log('DATA_ITEM_REQUEST, ', action.payload);
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }

        case searchTypes.FETCH_SEARCH: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case searchTypes.FETCH_SEARCH_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataSearch: data?.list_result,
                status: {
                    isSearch: true,
                    isLoading: false,
                    ...getStatus(data.modelSearch),
                },
            };
        }
        case searchTypes.FETCH_SEARCH_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        //staff search
        case searchTypes.FETCH_SEARCH_STAFF: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingStaff: true,
                },
            };
        }
        case searchTypes.FETCH_SEARCH_STAFF_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataStaffSearch: data?.list_result,
                status: {
                    isSearchUser: true,
                    isLoadingStaff: false,
                },
            };
        }
        case searchTypes.FETCH_SEARCH_STAFF_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        case searchTypes.REQUEST_REQUEST_NEW: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case searchTypes.REQUEST_SUCCESS: {
            const { data } = action.payload;

            return {
                ...state,
                dataRequest: data,
                status: {
                    isSearch: true,
                    isLoading: false,
                    ...getStatus(data.modelSearch),
                },
            };
        }
        case searchTypes.REQUEST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        // reset
        case searchTypes.FETCH_RESET_SEARCH: {
            return {
                ...state,
                dataSearch: [],
                dataStaffSearch: [],
                status: statusDefault,
            };
        }
        default:
            return state;
    }
};

export default reducer;
