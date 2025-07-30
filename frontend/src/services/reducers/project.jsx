
import * as projectTypes from '@types/project';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isGetList:false,
        isListEmployee: false,
        isGetListProjectTask: false,
        isGetListProjectInfo: false,
        isLoading: false,
        isGetingList: false,
        isUploadFile: false,
        isLoadingProject: false,
        isDeleteProject:false,
        isLoadingSearch: false,
    },
    dataListProjectDepartment:[],
    dataListProjectType: [],
    dataListProjectUser: [],
};
const statusDefault = {
    isLoading: false,
    isGetList: false,
    isListEmployee: false,
    isGetListProjectTask: false,
    isGetListProjectInfo: false,
    isGetingList: false,
    isUploadFile: false,
    isLoadingProject: false,
    isDeleteProject:false,
    isLoadingSearch: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case projectTypes.FETCH_GET_LIST_PROJECT: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
                isGetingList: true,
                isGetList:true,

            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListProject: data,
            status:{
                ...statusDefault,
                isGetList:false,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Lấy danh sách thành viên trong dự án
    case projectTypes.FETCH_GET_LIST_EMPLOYEE: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case projectTypes.FETCH_GET_LIST_EMPLOYEE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListEmployee: data,
            status:{
                isListEmployee:true
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_EMPLOYEE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Lấy danh sách task trong dự án
    case projectTypes.FETCH_GET_LIST_PROJECT_TASK: {
        return {
            ...state,
            status:{
                ...statusDefault,
                isLoading: true,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_TASK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListProjectTask: data.list_task,
            dataProjectTask: data,
            totalListProjectTask: data.total_record,
            status:{
                ...statusDefault,
                isGetListProjectTask: true
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_TASK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // 
    case projectTypes.FETCH_GET_LIST_PROJECT_INFO: {
        return {
            ...state,
            listProjectInfo: [],
            totalProject: 0,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_INFO_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            listProjectInfo: data,
            totalProject: data.total_record,
            status:{
                ...statusDefault,
                isGetListProjectInfo:true
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_INFO_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // reset 
    case projectTypes.FETCH_RESET_PROJECT: {
        return {
            ...state,
            dataListProject:[],
            listProjectInfo: [],
            status: statusDefault
        };
    }
    // lấy danh mục dự án
    case projectTypes.FETCH_GET_LIST_PROJECT_CATEGORY: {
        return {
            ...state,
            dataListProjectCategory: [],
            status: {
                ...statusDefault,
                isLoading: true,
                isGetingList: true,
                isGetList:true,
                isLoadingProject: true,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_CATEGORY_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListProjectCategory: data.DATA,
            totalRecord: data.DATA.total_record,
            status:{
                ...statusDefault,
                isGetList:false,
                isLoadingProject: false,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_CATEGORY_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // lấy danh sách loại dự án
    case projectTypes.FETCH_GET_LIST_PROJECT_TYPE: {
        return {
            ...state,
            dataListProjectType: [],
            status: {
                ...statusDefault,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_TYPE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListProjectType: data.DATA,
            status:{
                ...statusDefault,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_TYPE_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //lấy danh sách giám đốc, quản lý dự án
    case projectTypes.FETCH_GET_LIST_PROJECT_USER: {
        return {
            ...state,
            dataListProjectUser: [],
            status: {
                ...statusDefault,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_USER_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListProjectUser: data.DATA,
            status:{
                ...statusDefault,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_USER_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //lấy danh sách phòng ban dự án 
    case projectTypes.FETCH_GET_LIST_PROJECT_DEPARTMENT: {
        return {
            ...state,
            dataListProjectDepartment: [],
            status: {
                ...statusDefault,
                isLoadingSearch: true,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_DEPARTMENT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListProjectDepartment: data.DATA,
            status:{
                ...statusDefault,
                isLoadingSearch: false,
            }
        };
    }
    case projectTypes.FETCH_GET_LIST_PROJECT_DEPARTMENT_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //import file project
    case projectTypes.FETCH_IMPORT_FILE_PROJECT: {
        return {
          ...state,
          status: {
            ...statusDefault,
            isUploading: true,
          },
        };
      }
      case projectTypes.FETCH_IMPORT_FILE_PROJECT_SUCCESS: {
        const { data } = action.payload;
        return {
          ...state,
          dataUploadFile: data,
          status: {
            ...statusDefault,
            isComplete: true,
            isUploadFile: "success",
          },
        };
      }
      case projectTypes.FETCH_IMPORT_FILE_PROJECT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
          ...state,
          errors: error,
          message: error.MESSAGE,
          reason: error?.reason,
          error_id: error.error_id,
          illegal_records: error?.illegal_records,
          legal_records: error?.legal_records,
          total_records: error?.total_records,
          status: { ...statusDefault, isComplete: true, isUploadFile: "error" },
        };
      }
    //xóa dự án
    case projectTypes.FETCH_DELETE_PROJECT: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingProject: true,
            }
        };
    }
    case projectTypes.FETCH_DELETE_PROJECT_SUCCESS: {
        const { data } = action.payload;
        toastSuccess('Bạn đã xóa thành công');
        return {
            ...state,
            status:{
                ...statusDefault,
                isLoadingProject: false,
                isDeleteProject: true,
            }
        };
    }
    case projectTypes.FETCH_DELETE_PROJECT_FAILED: {
        const { error } = action.payload;
         toastFail(error.MESSAGE[0]);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //reset search
    case projectTypes.FETCH_RESET_PROJECT_SEARCH: {
        return {
            ...state,
            dataListProjectDepartment:[],
            dataListProjectType: [],
            dataListProjectUser: [],
            status: statusDefault
        };
    }
    default:
        return state;
    }
};

export default reducer;
