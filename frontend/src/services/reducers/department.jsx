import * as departmentTypes from '@types/department';
import { toastSuccess, toastFail } from '@commons/utils';
import { FastfoodOutlined } from '@material-ui/icons';

const initialState = {
    errors: null,
    status: {
        isGetList: false,
        isGetListByServiceId: false,
        isAssignDepartmentInfo: false,
        isListUserDepartment: false,
        isGetConcurrentlyDepartment: false,
        isPostConcurrentlyDepartment: false,
        isLoading: false,
    },
    dataAssignDepartmentInfo: [],
    dataAssignRuleDepartment: false,
    dataListUser: [],
    listWorkReceivedDepartment: [],
    listWorkCreatedDepartment: [],
    getConcurentltDepartment: [],
    listDocumentType: [],
};
const statusDefault = {
    isGetListByServiceId: false,
    isGetList: false,
    isAssignDepartmentInfo: false,
    isListUserDepartment: false,
    isLoading: false,
    isGetConcurrentlyDepartment: false,
    isPostConcurrentlyDepartment: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case departmentTypes.FETCH_GET_LIST_DEPARTMENT: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case departmentTypes.FETCH_GET_LIST_DEPARTMENT_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataListDepartment: data.list_department,
                status: {
                    isGetList: true,
                },
            };
        }
        case departmentTypes.FETCH_GET_LIST_DEPARTMENT_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        // get by service Id
        case departmentTypes.FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case departmentTypes.FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataListDepartmentByServiceId: data.list_department,
                status: {
                    isGetListByServiceId: true,
                    ...statusDefault,
                },
            };
        }
        case departmentTypes.FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        // lấy phòng ban thực hiện
        case departmentTypes.FETCH_GET_ASSIGN_DEPARTMENT_INFO: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case departmentTypes.FETCH_GET_ASSIGN_DEPARTMENT_INFO_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataAssignRuleDepartment: data?.exist_assign_rule,
                dataAssignDepartmentInfo: _.isEmpty(data.assign_department)
                    ? []
                    : [{ ...data.assign_department }],
                dataUserAssign: data?.user_id,
                status: {
                    isAssignDepartmentInfo: true,
                },
            };
        }
        case departmentTypes.FETCH_GET_ASSIGN_DEPARTMENT_INFO_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        // resetAssignDepartment
        case departmentTypes.FETCH_RESET_ASSIGN_DEPARTMENT_INFO: {
            return {
                ...state,
                dataAssignDepartmentInfo: [],
                status: statusDefault,
            };
        }
        // lấy người chủ trình phòng ban
        case departmentTypes.FETCH_GET_USER_DEPARTMENT: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case departmentTypes.FETCH_GET_USER_DEPARTMENT_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataListUser: data.list_user,
                status: {
                    isListUserDepartment: true,
                },
            };
        }
        case departmentTypes.FETCH_GET_USER_DEPARTMENT_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        //list received department
        case departmentTypes.FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case departmentTypes.FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                listWorkReceivedDepartment: data?.list_all,
                status: {
                    isLoading: false,
                },
            };
        }
        case departmentTypes.FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        //list created department
        case departmentTypes.FETCH_GET_LIST_CREATED_WORK_DEPARTMENT: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case departmentTypes.FETCH_GET_LIST_CREATED_WORK_DEPARTMENT_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                listWorkCreatedDepartment: data?.list_all,
                status: {
                    isLoading: false,
                },
            };
        }
        case departmentTypes.FETCH_GET_LIST_CREATED_WORK_DEPARTMENT_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        //
        // lấy phòng ban cua user
        case departmentTypes.FETCH_GET_CONCURRENTLY_DEPARTMENT: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case departmentTypes.FETCH_GET_CONCURRENTLY_DEPARTMENT_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                getConcurentltDepartment: data.list,
                status: {
                    ...statusDefault,
                    isGetConcurrentlyDepartment: true,
                },
            };
        }
        case departmentTypes.FETCH_GET_CONCURRENTLY_DEPARTMENT_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        // post phòng ban user
        case departmentTypes.FETCH_POST_CONCURRENTLY_DEPARTMENT: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case departmentTypes.FETCH_POST_CONCURRENTLY_DEPARTMENT_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                postConcurentltDepartment: data,
                status: {
                    ...statusDefault,
                    isPostConcurrentlyDepartment: true,
                },
            };
        }
        case departmentTypes.FETCH_POST_CONCURRENTLY_DEPARTMENT_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        //loai ho so
        case departmentTypes.FETCH_DOCUMENT_TYPE_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case departmentTypes.FETCH_DOCUMENT_TYPE_LIST_SUCCESS: {
            return {
                ...state,
                listDocumentType: action.payload.params.DATA.records,
                status: {
                    ...statusDefault,
                    isPostConcurrentlyDepartment: true,
                },
            };
        }
        case departmentTypes.FETCH_DOCUMENT_TYPE_LIST_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // resetUserDepartment
        case departmentTypes.FETCH_RESET_RESET_DEPARTMENT: {
            return {
                ...state,
                dataListUser: [],
                status: statusDefault,
            };
        }
        default:
            return state;
    }
};

export default reducer;
