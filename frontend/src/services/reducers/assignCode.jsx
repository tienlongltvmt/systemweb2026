import * as assignCodeType from "@services/types/assignCode";

const initialState = {
  errors: null,
  status: {
    isGetListDepartment: false,
    isGetListEmployee: false,
    isGetListCode: false,
    isDeleteAssignCode: false,
    isLoadingGetListDepartment: false,
    isLoadingGetListCode: false,
    isLoadingGetListEmployee: false,
    isLoading: false,
    isLoadingSearch: false,
    isComplete: false,
    isSearchCode:false,
    isSearchDepartment:false,
    
  },
  ListDepartment: [],
  ListEmployee: [],
  listCode:[],
  dataSearchCode:[],
  dataSearchDepartment:[],
  dataDepartmentInStage:[],
};
const statusDefault = {
  isSearchCode:false,
  isLoadingSearch:false,
  isGetListDepartment: false,
  isGetListEmployee: false,
  isGetListCode: false,
  isLoadingGetListCode: false,
  isLoadingGetListDepartment: false,
  isLoadingGetListEmployee: false,
  isLoading: false,
  isComplete: false,
  isDeleteAssignCode: false,
  isSearchDepartment:false,
};
const reducer = (state = initialState, action) => {
  switch (action.type) {
    case assignCodeType.FETCH_GET_LIST_DEPARTMENTV2: {
      return {
        ...state,
        status: {
          isLoadingGetListDepartment: true,
        },
      };
    }
    case assignCodeType.FETCH_GET_LIST_DEPARTMENTV2_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,

        ListDepartment: data,

        status: {
          isGetListDepartment: true,
          isLoadingGetListDepartment: false,
        },
      };
    }
    case assignCodeType.FETCH_GET_LIST_DEPARTMENTV2_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }

    // EMPLOYEE
    case assignCodeType.FETCH_GET_LIST_EMPLOYEEV2: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case assignCodeType.FETCH_GET_LIST_EMPLOYEEV2_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        ListEmployee:data,
        status: {
          isGetListEmployee: true,
          isLoading: false,
        },
      };
    }
    case assignCodeType.FETCH_GET_LIST_EMPLOYEEV2_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }


    //Code

    case assignCodeType.FETCH_GET_LIST_CODE: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case assignCodeType.FETCH_GET_LIST_CODE_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        listCode:data,
        status: {
          isGetListCode: true,
          isLoading: false,
        },
      };
    }
    case assignCodeType.FETCH_GET_LIST_CODE_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }



    case assignCodeType.FETCH_DELETE_ASSIGN_CODE: {
      return {
        ...state,
        status: { ...statusDefault, isLoading: true },
        errors: null,
      };
    }
    case assignCodeType.FETCH_DELETE_ASSIGN_CODE_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        status: {
          isDeleteAssignCode: true,
          isLoading: false,
        },
      };
    }
    case assignCodeType.FETCH_DELETE_ASSIGN_CODE_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_CODE: {
      return {
        ...state,
        status: { ...statusDefault, isLoadingSearch: true },
        errors: null,
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_CODE_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataSearchCode : data,
        status: {
          isSearchCode: true,
          isLoadingSearch: false,
        },
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_CODE_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }

    case assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT: {
      return {
        ...state,
        status: { ...statusDefault, isLoadingSearch: true },
        errors: null,
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataSearchDepartment : data,
        status: {
          isSearchDepartment: true,
          isLoadingSearch: false,
        },
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE:{
      return {
        ...state,
        status: { ...statusDefault, isLoading: true },
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE_SUCCESS:{
      const { data }= action.payload
      return {
        ...state,
        dataDepartmentInStage:data,
        status: { ...statusDefault,
           isLoading: false 
          },
      };
    }
    case assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE_FAILED:{
      return {
        ...state,
        dataSearchCode: [],
        status: statusDefault
    };
    }
    case assignCodeType.FETCH_RESET_SEARCH_DEPARTMENT_V2:{
      return {
        ...state,
        dataSearchDepartment: [],
        status: statusDefault
    };
    }
    default:
      return state;
  }
};
export default reducer;
