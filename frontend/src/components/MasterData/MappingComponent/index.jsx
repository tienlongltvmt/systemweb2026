import PageComponent from "@commons/PageComponent";
import { yupResolver } from '@hookform/resolvers/yup';
import React,{ useState, useEffect } from "react";
import ActionMapping from "./ActionMapping";
import FilterMapping from "./FilterMapping";
import TableMapping from "./TableMapping";
import { getListMapping, updateActiveMapping, uploadFileMappingApi } from "@services/apis/mapping";
import { getListRequestTypesApi } from "@services/apis/configurationTopic";
import { getListCategoryV2 } from "@services/apis/workflow";
import { getListCodeApi } from "@services/apis/assignCode";
import { getListDepartmentApi } from "@services/apis/department";
import { searchApi } from "@services/apis/search";
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import { ExportExcelAction } from '@commons/export';
import { API_DOWNLOAD_ASSIGN_POLICY, API_EXPORT_ASSIGN_POLICY } from '@services/types/apiEndPoint';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import { Box, Button, CircularProgress } from '@material-ui/core';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import { toastSuccess, toastFail } from '@commons/utils';
import moment from 'moment';
import axios from 'axios';
import { API_DOWNLOAD_ERROR_FILE } from '@types/apiEndPoint';
import CustomizePagination from '@commons/CustomizePagination';
import { useLocation } from 'react-router';
import EmployeeChange from './EmployeeChange'
import useStyles from './styles';
import { convertDataList, convertDataListDescription } from '@constants/shared';
import { useSelector, useDispatch } from 'react-redux';
import * as searchActions from '@actions/search';
import { getModelName } from '@constants/shared';
import queryString from "query-string";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import ButtonContainer from "@commons/Button/ButtonContainer";

const MappingComponent = props => {
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const [reloadCreate, setReloadCreate] = useState(false);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    //Filter
    let paramsSearchDefault = {
      login: userInfo?.login,
      modelName: false,
      key_word: '',
      limit: 100,
      type_menu: 'cms',
    };
    const [listDepartment, setListDepartment] = React.useState([])
    const [listType, setListType] = React.useState([])
    const [listCategory, setListCategory] = React.useState([])
    const [listAssignCode, setListAssigncode] = React.useState([])
    const [department, setDepartment] = useState('');
    const [type, setType] = useState('');
    const [category, setCategory] = useState('');
    const [assignCode, setAssignCode] = useState('');
    const [active, setActive] = useState({
      value: 'true',
      label: 'Hiệu lực',
    });
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [dataSearchType, setDataSearchType] = useState();
    const [dataSearchAssignCode, setDataSearchAssignCode] = useState({});
    const [dataSearchCategory, setDataSearchCategory] = useState();
    const [searchKey, setSearchKey] = useState('');
    const [listDataSearchType, setListDataSearchType] = useState([]);
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
    const [dataType, setDataType] = useState([]);
    const [listDataSearchCategory, setListDataSearchCategory] = useState([]);
    const [listDataSearchAssignCode, setListDataSearchAssignCode] = useState([]);

    //selector
    const [dataSearchApi, setDataSearchApi] = useState([]);
    const [isSearchDepartment, setIsSearchDepartment] = useState(false);
    const location = useLocation();

    const params = queryString.parse(location.search);
    const [filterWork, setFilterWork] = useState(location?.state ? location?.state : {
        filter_condition: {
          active:true,
        },
        limit: 20,
        page: 1,
        login: userInfo?.login,
    })

    //action
    const [isLoadingExport, setIsLoadingExport] = useState(false)
    const [isVisible, setIsVisible] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [loadingActive, setLoadingActive] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const [isDisable, setDisable] = useState(true);
    const [openImportSucess, setOpenImportSucess] = useState(false);
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [dataImport, setDataImport] = useState('');
    const[openEmployeeChange,setOpenEmployeeChange] = useState(false)
    const [error,setError] = useState('');
    const [employee, setEmployee] = useState({});
    const [assignCodePopUp,setAssignCodePopUp] = useState(null);

    const getDataMapping = async (param) => {
        setIsLoadingList(true)
        await getListMapping(param).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const list = data?.result;
                const total = list?.DATA?.total_records ? list?.DATA?.total_records
                : list?.DATA?.length;
                setTotal(total)
                if (Array.isArray(list?.DATA?.records)) setDataSource(list?.DATA?.records);
                setIsLoadingList(false)
            }

        });
    }
    useEffect(() => {
       const payload = {
        filter_condition: {
             ...filterWork.filter_condition,
             active: true,
             department_id: params && params?.requestTypeID ? +params?.departmentID : undefined,
             request_categ_id: params && params?.categoryID ? +params?.categoryID : undefined,
             request_type_id: params && params?.requestTypeID ? +params?.requestTypeID : undefined,
        },
       }
       getDataMapping( params && params?.redirectEditWF === 'true' ? { ...filterWork, ...payload, page: page, limit: limit, sort: orderBy ? orderBy + " " + order : '' } 
                       : {...filterWork, page: page, limit: limit, sort: orderBy ? orderBy + " " + order : ''})
    }, [limit, page, order, orderBy])

    useEffect(() => {
       if(location?.state) {
          setActive(location?.state?.value?.active)
          setDepartment(location?.state?.value?.department)
          setType(location?.state?.value?.type)
          setCategory(location?.state?.value?.category)
          setAssignCode(location?.state?.value?.assignCode)
        }
    }, [location?.state])

    useEffect(() => {
        setFilterWork({
          ...filterWork,
          filter_condition: {
            ...filterWork.filter_condition,
            assignment_code: assignCode?.value ,
            active: active?.value === 'true' ? true : active?.value === 'false' ? false : active?.value,
            department_id: department?.value,
            request_categ_id: category?.value,
            request_type_id: type?.value,
          },
          value: {
            department: department,
            type: type,
            category: category,
            assignCode: assignCode,
            active: active,
          }
        })
    }, [department, type, category, assignCode, active])

  //   useEffect(() => {
  //     const listener = (event) => {
  //         if (event.code === 'Enter' || event.code === 'NumpadEnter') {
  //             getDataMapping(filterWork);
  //             event.preventDefault();
  //         }
  //     };
  //     document.addEventListener('keydown', listener);
  //     return () => {
  //         document.removeEventListener('keydown', listener);
  //     };
  // }, [filterWork]);

    //call api data service
    useEffect(() => {
      const paramService = {
        login: userInfo?.login,
        limit: 20,
        page: 1,
    }
      getListDepartmentApi(paramService).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const listDepartment = data?.result;
                if (Array.isArray(listDepartment?.list_department) && listDepartment?.list_department?.length > 0) setListDepartment(listDepartment?.list_department);
            }

        });
    }, [])

    useEffect(() => {
      const paramType = {
        login: userInfo?.login,
        limit: 20,
        page: 1,
    }
    getListRequestTypesApi(paramType).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const listType = data?.result;
                if (Array.isArray(listType?.DATA) && listType?.DATA?.length > 0) setListType(listType?.DATA);
            }

        });
    }, [])

    useEffect(() => {
      const paramCategory = {
        filter_condition: {active: "all"},
        login: userInfo?.login,
        limit: 20,
        page: 1,
        type: 'cms'
    }
    getListCategoryV2(paramCategory).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const listCategory = data?.result;
                if (Array.isArray(listCategory?.DATA) && listCategory?.DATA?.length > 0) setListCategory(listCategory?.DATA);
            }

        });
    }, [])

    useEffect(() => {
      if(department){
        const paramAssignCode = {
          filter_condition: {
            active: "none",
            department_id: department?.id || undefined,
          },
          login: userInfo?.login,
          limit: 20,
          page: 1,
          type: 'cms'
        }
        getListCodeApi(paramAssignCode).then(response => {
              const { status, data } = response;
              if (status === 200 && _.isEmpty(data.error)) {
                  const listAssignCode = data?.result;
                  if (Array.isArray(listAssignCode?.DATA) && listAssignCode?.DATA?.length > 0) setListAssigncode(listAssignCode?.DATA);
              }

          });
      }else{
        setListAssigncode([]);
        setAssignCode('');
      }
    }, [department])

    //search field filter
    const onChangeSearch = (params) => {
      if (
        !_.isEmpty(String(params.inputValue)) &&
        !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
      ) {
        setIsSearching(true);
        let filterSearch = {
          ...paramsSearch,
          modelName: getModelName(params.fieldName),
          key_word: _.trim(params?.inputValue),
        };
        setParamsSearch({ ...filterSearch });
        if (params.fieldName === 'type_ids') {
          const payload = {
            login: userInfo?.login,
            type_menu: 'cms',
            limit: 100,
            page: 1,
            keyword: String(params.inputValue),
          };
  
          return setDataSearchType(payload);
        }
        if (params.fieldName === 'assignment_code') {
          const payload = {
            login: userInfo?.login,
            filter_condition: { 
              keyword: String(params.inputValue),
              department_id: department?.id || undefined,
              active: "none",
             },
            limit: 20,
            page: 1,
          };
          // setIsSearchAssignCode(true)
          if(department){
             return setDataSearchAssignCode(payload);
          }
          setIsSearching(false);
        }
        if(params.fieldName === 'category_id'){
          const payload = {
            login: userInfo?.login,
            filter_condition: {
              keyword:params.inputValue,
            },
            type_menu: 'cms',
          }
          if(type?.value){
            payload.filter_condition.type_id = type.value
          }
          setDataSearchCategory(payload)
          return 
        }
        return setSearchKey(_.trim(String(params.inputValue)));
      }
      if (_.isEmpty(String(params.inputValue))) {
        setIsSearching(false);
        setListDataSearchType([]);
        setListDataSearchCategory([]);
        setListDataSearchAssignCode([]);
        setDataSearchApi([]);
        setIsSearchDepartment(false);
      }
    };
    //data search chức năng nhiệm vụ
    useEffect(() => {
      if (!_.isEmpty(dataSearchType)) {
        const timeOutId = setTimeout(() => {
          handleSearchType(dataSearchType)
        }, 700);
        return () => clearTimeout(timeOutId);
      }
    }, [dataSearchType]);

    const handleSearchType = (data) => {
      getListRequestTypesApi(data)
      .then((response)=>{
        const { data } = response
        const { result } = data
        const { DATA = [],RESULT } = result
        if(RESULT === "SUCCESS"){
          if(Array.isArray(DATA) && DATA.length  > 0){
            const newArr =  convertDataList(DATA)
            setListDataSearchType(_.uniqBy(newArr,'id'))
          }
        }
      })
      .catch(err => {
        console.error(err)
      })
      .finally(()=>{
        setIsSearching(false)
      })
    }
    //data search loại công việc
    useEffect(() => {
      if (!_.isEmpty(dataSearchCategory)) {
        const timeOutId = setTimeout(() => {
          handleSearchCategory(dataSearchCategory)
        }, 700);
        return () => clearTimeout(timeOutId);
      }
    }, [dataSearchCategory]);
  
    const handleSearchCategory = (data) => {
      getListCategoryV2(data)
      .then((response)=>{
        const { data } = response
        const { result } = data
        const { DATA = [],RESULT } = result
        if(RESULT === "SUCCESS"){
          if(Array.isArray(DATA) && DATA.length  > 0){
            const newArr =  convertDataList(DATA)
            setListDataSearchCategory(_.uniqBy(newArr,'id'))
          }
        }
      })
      .catch(err => {
        console.error(err)
      })
      .finally(()=>{
        setIsSearching(false)
      })
    }

    React.useEffect(() => {
      if (!_.isEmpty(dataSearchAssignCode)) {
        const timeOutId = setTimeout(() => {
          handleSearchAssignCode(dataSearchAssignCode)
        }, 700);
        return () => clearTimeout(timeOutId);
      }
    }, [dataSearchAssignCode]);

    const handleSearchAssignCode = (data) => {
      getListCodeApi(data)
      .then((response)=>{
        const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const listAssignCode = data?.result;
                setListDataSearchAssignCode(listAssignCode?.DATA);
            }
      })
      .catch(err => {
        console.error(err)
      })
      .finally(()=>{
        setIsSearching(false)
      })
    }

    useEffect(() => {
      if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
        const timeOutId = setTimeout(() => {
          const data = {...paramsSearch}
          searchApi(data).then((response) => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
              setDataSearchApi(data?.result?.list_result)
            }
          })
          setIsSearching(false);
        }, 700);
        return () => clearTimeout(timeOutId);
      }
    }, [searchKey]);

    const listConvertDepartment = listDepartment && listDepartment?.length > 0 ? convertDataListDescription(listDepartment) : []

    const listConvertSearchDepartment = dataSearchApi && dataSearchApi.length > 0 ? convertDataListDescription(dataSearchApi) : listConvertDepartment

     const listConvertType = listType && listType?.length > 0 ? listType.map(item => {
      return {
          id: item?.id,
          value: item?.id,
          label: `[${item.code}] - ${item.name}` 
      }
     }) : []

     const listConvertSearchType = listDataSearchType && listDataSearchType?.length > 0 ? listDataSearchType : listConvertType

     const listConvertCategory = listCategory && listCategory?.length > 0 ? listCategory.map(item => {
      return {
          id: item?.id,
          value: item?.id,
          label: `[${item.code}] - ${item.name}`
      }
     }) : []

     const listConvertSearchCategory = listDataSearchCategory && listDataSearchCategory?.length > 0 ? listDataSearchCategory : listConvertCategory

     const listConvertAssignCode = listAssignCode && listAssignCode?.length > 0 ? listAssignCode.map(item => {
      return {
          id: item?.id,
          value: item?.code,
          label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`
      }
     }) : []

     const listConvertSearchAssignCode = listDataSearchAssignCode && listDataSearchAssignCode?.length > 0 ? listDataSearchAssignCode.map(item => {
      return {
          id: item?.id,
          value: item?.code,
          label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`
      }}) : listConvertAssignCode

    //search
    const onClickSearch = () => {
        getDataMapping( params && params?.redirectEditWF === 'true' ? {
          ...filterWork,
          filter_condition: {
            ...filterWork.filter_condition,
            active: true,
            department_id: params && params?.requestTypeID ? +params?.departmentID : undefined,
            request_categ_id: params && params?.categoryID ? +params?.categoryID : undefined,
            request_type_id: params && params?.requestTypeID ? +params?.requestTypeID : undefined,
          },
        } : filterWork)
    }

    useEffect(() => {
      if(reloadCreate) {
        setReloadCreate(false);
        getDataMapping( params && params?.redirectEditWF === 'true' ? {
          ...filterWork,
          filter_condition: {
            ...filterWork.filter_condition,
            active: true,
            department_id: params && params?.requestTypeID ? +params?.departmentID : undefined,
            request_categ_id: params && params?.categoryID ? +params?.categoryID : undefined,
            request_type_id: params && params?.requestTypeID ? +params?.requestTypeID : undefined,
            sort: 'create_date desc'
          },
        } : filterWork)
      }
    }, [reloadCreate])

    //action
    const onClickDownload = () => {
        const API_END_POINT = process.env.URL_API.substring(
            0,
            process.env.URL_API.length - 3
          );
        const FILE_DOWNLOAD = API_END_POINT + 'ai_masterdata_importer/static/import_template/quy-tac-giao-viec-sla-template.xlsx';
        window.open(FILE_DOWNLOAD);
    }

    const onClickExportExcel = () => {
      const paramRequest = {
        login: userInfo?.login,
        active: active?.value === 'true' ? true : active?.value === 'false' ? false : active?.value,
        work_type: category?.value,
        department: department?.value,
        request_type: type?.value,
        assignment_code: assignCode?.value,
      }
      setIsLoadingExport(true)
      if (filterWork?.filter_condition?.active && filterWork?.filter_condition?.active === 'all') {
        delete paramRequest.active
      }
      ExportExcelAction(paramRequest, userInfo, API_EXPORT_ASSIGN_POLICY, API_DOWNLOAD_ASSIGN_POLICY, 'Quy tắc giao việc và SLA', setIsLoadingExport);
    }

    const onCloseDialogExport = () => {
        setIsLoadingExport(false)
    }

    const styleCustom = {
        button: {
          background: isActive && !isDelete ? 'rgb(247, 194, 69)' : '#CC3D3D',
        },
        title: {
          color: '#ffffff',
        },
      };
      const styleCustomOutline = {
        button: {
          paddingRight: 4,
        },
      };

    const handlePopupOpenActive = () => {
        if (selected.length > 0) {
            setIsActive(true);
            setIsVisible(true);
          } else {
            toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
          }
    }

    const handlePopupOpenUnActive = () => {
        if (selected.length > 0) {
          setIsActive(false);
          setIsVisible(true);
        } else {
          toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
        }
    };

    const handleSwitchContentPopup = () => {
        if (isActive) {
          return (
            <div
              style={{
                padding: '24px 0',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              Bạn có thực sự muốn mở hiệu lực những quy tắc giao việc này
            </div>
          );
        }
        if (!isActive) {
          return (
            <div
              style={{
                padding: '24px 0',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              {isDelete
                ? 'Bạn có thực sự muốn xóa những quy tắc giao việc đã chọn ?'
                : 'Bạn có thực sự muốn bỏ hiệu lực của những quy tắc giao việc đã chọn ?'}
            </div>
          );
        }
    };

    const handleUpdateActive = () => {
        setLoadingActive(true)
        const params = {
          login: userInfo?.info,
          data: {
            ids: selected?.length > 0 ? selected.map(id => +id) : [],
            active_to: isActive
              ? '9999-12-30'
              : moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
            active: isActive,
              },
        };
        updateActiveMapping(params).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const DATA = data.result
                setLoadingActive(false)
                toastSuccess(DATA?.MESSAGE || 'Cập nhật thành công' )
                getDataMapping(filterWork)
                setIsVisible(false);
                setSelected([])
            }else{
                toastFail('Cập nhật dữ liệu thất bại' )
                setLoadingActive(false)
                setIsVisible(false);
                setSelected([])
            }

        });
    };

    const onClose = () => {
        setIsVisible(false);
    };

    const onCloseDialog = () => {
        setOpen(false);
        setFileUpload([]);
        setOpenImportSucess(false);
        setDataImport([]);
      };
    
      const handleClickImport = () => {
        setOpen(true);
      };
    
      const handleChangeFile = (listFile) => {
        setFileUpload(listFile);
        if (listFile.length > 0) {
          setDisable(false);
        } else {
          setDisable(true);
        }
      };
      const submitFile = () => {
      
        if (fileUpload && fileUpload.length > 0) {
          setIsLoading(true);
          setDisable(true);
          const emailLogin = userInfo?.login;
          const formDataUpload = new FormData();
          for (let i = 0; i < fileUpload.length; i++) {
            formDataUpload.append('file', fileUpload[i]);
          }
          formDataUpload.append('login', emailLogin);
          uploadFileMappingApi(formDataUpload).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                setDataImport(data)
                setOpen(false);
                setOpenImportSucess(true);
                setIsLoading(false);
            }else{
                setOpen(false);
                setOpenImportSucess(true);
            }
          });
        } else {
          setIsLoading(false);
          setDisable(false);
        }
      };
    
      const downloadErrorFile = () => {
        const error_id = dataImport?.error_id;
        if (error_id) {
            setIsLoading(true);
            const emailLogin = userInfo?.login;
            const formDataUpload = new FormData();
            formDataUpload.append('login', emailLogin);
            formDataUpload.append('error_id', error_id);
            const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
            const headers = {
              Authorization: `Bearer ${xAccessToken}`,
              'Content-Type': 'application/json',
            };
            axios({
              url: API_DOWNLOAD_ERROR_FILE,
              method: 'POST',
              data: formDataUpload,
              responseType: 'blob', // important
              headers: headers,
            }).then((response) => {
              const url = window.URL.createObjectURL(new Blob([response.data]));
              const link = document.createElement('a');
              link.href = url;
              link.setAttribute('download', 'error_file.xlsx'); //or any other extension
              document.body.appendChild(link);
              link.click();
              setIsLoading(false);
              setOpen(false);
              setOpenImportSucess(false);
            });
        }
      };

    // handle cập nhật nhân sự
  const onCloseDialogEmployeeChange = ()=>{
    setOpenEmployeeChange(false)
    setEmployee({});
    setAssignCodePopUp(null);
    setError('');
  } 

  const handleUpdate = ()=>{
    if (!assignCodePopUp) {
        setError('Chọn mã giao việc')
        return;
    }
    const payload = {
        login: userInfo?.login,
        data:{
            ids: selected,
            assignment_code_id: assignCodePopUp?.value,
        }
    }
    updateActiveMapping(payload).then(response => {
      const { status, data } = response;
      if (status === 200 && _.isEmpty(data.error)) {
          const DATA = data.result
          toastSuccess(DATA?.MESSAGE || 'Cập nhật thành công' )
          getDataMapping(filterWork)
          setSelected([])
          setError('');
          setAssignCodePopUp(null)
          setEmployee({})
          setOpenEmployeeChange(false)
      }else{
          toastFail('Cập nhật dữ liệu thất bại' )
          setError('');
          setSelected([])
      }
    });
  }

  const handleChooseOptions = (key,value) => {
    if(key === 'assignment_code_employee'){
        if (value) {
            setError('')
        }
        setAssignCodePopUp(value);
        if (value !== null) {
          setEmployee(value?.employee);
        }else {
            setEmployee({});
        }
    }
    if (key === 'type_ids') {
       const paramCategory = {
            filter_condition: {type_id: parseInt(value?.value)},
            login: userInfo?.login,
            type: 'cms'
       }
       const paramdefault = {
        filter_condition: {active: 'all'},
        login: userInfo?.login,
        type: 'cms'
       }
       getListCategoryV2(value ? paramCategory : paramdefault).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const listCategory = data?.result;
                setListCategory(listCategory?.DATA);
            }
  
        });
     }
   }

   return (
        <PageComponent
            showHeader
            headerTitle='Quy tắc giao việc và SLA'
            showFilter
            filter={<FilterMapping 
                    onClickSearch={onClickSearch}
                    department={department}
                    setDepartment={setDepartment}
                    type={type}
                    category={category}
                    assignCode={assignCode}
                    active={active}
                    setCategory={setCategory}
                    setAssignCode={setAssignCode}
                    setActive={setActive}
                    setType={setType}
                    onChangeSearch={onChangeSearch}
                    isSearching={isSearching}
                    listConvertSearchDepartment={listConvertSearchDepartment}
                    listConvertSearchType={listConvertSearchType}
                    listConvertSearchCategory={listConvertSearchCategory}
                    listConvertSearchAssignCode={listConvertSearchAssignCode}
                    handleChooseOptions={handleChooseOptions}
                    />}
            showGroupButtonAction
            groupButtonAction={<ActionMapping
                         onClickDownload={onClickDownload}
                         onClickExportExcel={onClickExportExcel}
                         isLoadingExport={isLoadingExport}
                         onCloseDialogExport={onCloseDialogExport}
                         handlePopupOpenActive={handlePopupOpenActive}
                         handlePopupOpenUnActive={handlePopupOpenUnActive}
                         isDisable={isDisable}
                         handleChangeFile={handleChangeFile}
                         submitFile={submitFile}
                         downloadErrorFile={downloadErrorFile}
                         handleClickImport={handleClickImport}
                         onCloseDialog={onCloseDialog}
                         openImportSucess={openImportSucess}
                         open={open}
                         dataImport={dataImport}
                         selected={selected}
                         setOpenEmployeeChange={setOpenEmployeeChange}
                         isLoading={isLoading}
                         setReloadCreate={setReloadCreate}
                         />}
            showFooter
            footer={<CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={total}/>}
        >
          {
            isVisible &&
            <CustomizedDialogs
                open={isVisible}
                closeDialog={() => onClose()}
                title={
                  isDelete ? 'Xóa quy tắc giao việc và SLA' : isActive ? 'Mở hiệu lực' : 'Hết hiệu lực'
                }
                content={
                    !loadingActive ? (
                      handleSwitchContentPopup()
                    ) : (
                        <div
                            style={{ padding: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 400 }}
                        >
                            <CircularProgress />
                        </div>
                    )
                }
                action={
                    <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'} width="100%">
                        <ButtonContainer
                            onClick={onClose}
                            style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                            title="Hủy"
                        ></ButtonContainer>
                        <ButtonContainer
                            onClick={handleUpdateActive}
                            style={{
                                backgroundColor: '#007FFF',
                                width: 80,
                                color: '#343434',
                                fontWeight: 500,
                                fontSize: '14px',
                                marginLeft: 8,
                                height: 36,
                            }}
                            title="Đồng ý"
                        ></ButtonContainer>
                    </Box>
                }
            />
            }
            {selected?.length > 0 &&   
                <EmployeeChange
                openEmployee={openEmployeeChange}
                onCloseDialog={onCloseDialogEmployeeChange}
                classes={classes}
                dataOption={listAssignCode}
                handleUpdate={handleUpdate}
                selected={selected}
                error={error}
                handleChooseOptions={handleChooseOptions}
                setAssignCodePopUp={setAssignCodePopUp}
                assignCodePopUp={assignCodePopUp}
                employee={employee}
                setEmployee={setEmployee}
                />
            }
            <TableMapping 
                selected={selected} 
                setSelected={setSelected} 
                isHasCheckbox={true} 
                dataSource={dataSource} 
                order={order} 
                orderBy={orderBy} setOrderBy={setOrderBy} 
                setOrder={setOrder} 
                filterWork={filterWork} 
                isLoading={isLoadingList}/>
        </PageComponent>
    )
}

export default MappingComponent;