import React, { useState, useEffect, memo, useRef } from 'react';
import { Typography, Grid, Box, Button, FormHelperText } from '@material-ui/core';
import { UploadFileHelper } from '@helpers/';
import useStyles from '../ConfigurationTopicComponent/styles';
import { useSelector, useDispatch } from 'react-redux';
import icons from '@assets/icon';
import * as searchActions from '@actions/search';
import SearchButton from '@helpers/GroupButton/SearchButton';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import DialogComponent from '@helpers/DialogComponent';
import { LoadingHelper } from '@helpers/index';
import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, downloadxlsx } from '@constants/shared';
import EnhancedTableToolbar from './Toolbar';
import { convertDataListDescription } from '../../../constants/shared';
import { getModelName } from '@constants/shared';
import GroupButton from '@helpers/GroupButton';
import * as getListRequestAction from '@actions/configurationTopic';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import SelectFieldDefaultHasValue from '@helpers/SelectFieldDefault/selectFieldDefaultHasValue';
import ExportExcel from '@helpers/GroupButton/ButtonExport';
import { ExportExcelAction } from '@commons/export';
import { API_DOWNLOAD_ASSIGN_POLICY, API_EXPORT_ASSIGN_POLICY } from '@services/types/apiEndPoint';
import EmployeeChange from './EmployeeChange'
import { axiosBodyToAPI } from '@services/axiosServices';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { getListCategoryV2 } from '@services/apis/workflow';

const HeaderSearchComponent = (props) => {
  const {
    submitFile,
    handleChangeFile,
    openImportSucess,
    open,
    openEmployeeChange,
    handleClickEmployeeChange,
    onCloseDialogEmployeeChange,
    handleEmployeeChange,
    handleClickImport,
    onCloseDialog,
    handleChangeFilterWork,
    downloadFile,
    filterWork,
    listDepartmentByServiceId,
    listDepartment,
    onChangeTheme,
    loadingDownload,
    isDisable,
    actionSearchListMapping,
    handlePopupOpenActive,
    handlePopupOpenUnActive,
    selected,
    setSelected,
    setIsVisible,
    setIsDelete,
    setDateActive,
    dataActive,
    listOptionAction,
    initFilter,
    setAssignmentCode,
    defaultListCode,
  } = props;
  const classes = useStyles();
  // groupButton
  const { ButtonAccept, ButtonOutLine, ImportExcel, DownloadButton, ReAssignButton } =
    GroupButton;
  // ref import 
  const refUploadImport = useRef();
  //state
  const [dataStaff, setDataStaff] = useState([]);
  const [dataService, setDataService] = useState([]);
  const [dataDepartment, setDataDepartment] = useState([]);
  const [dataType, setDataType] = useState([]);
  const [dataCategory, setDataCategory] = useState([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const statusSearch = useSelector((state) => state.search.status);
  const statusWork = useSelector((state) => state.work.status);
  const [listDataSearch, setListDataSearch] = useState([]);
  const [dataSearchType, setDataSearchType] = useState();
  const [dataSearchCategory, setDataSearchCategory] = useState();
  const [listDataSearchType, setListDataSearchType] = useState([]);
  const [listDataSearchCategory, setListDataSearchCategory] = useState([]);
  const [dataSearchAssignCode, setDataSearchAssignCode] = useState({});

  const dataSearch = useSelector(state => state.assignCode.dataSearchCode)
  const [dataOptionCode, setDataOptionCode] = useState([]);
  const [listSearchAssignCode, setListSearchAssignCode] = useState([]);
  const [filesImport, setFilesImport] = useState([]);
  const [errorMessageImport, setErrorMessageImport] = useState([]);


  useEffect(() => {
    if (defaultListCode && defaultListCode?.length > 0) {
      handleDataOptionCode(defaultListCode);
    }
  }, [defaultListCode]);

  const handleDataOptionCode = (data) => {
    const dataOptionCodeTmp = [];
    data.map((item) => {
      dataOptionCodeTmp.push({
        label: item?.code,
        value: item?.code,
        id: item?.id,
      });
    });
    setDataOptionCode(dataOptionCodeTmp);
  };

  const listConvertCodeSearch = dataSearch.length > 0 ? dataSearch.map(item=>{
    return{
      id:item.id,
      label:item.code,
      value:item.code
    }
  }) : dataOptionCode;

  const dataSearchAssCode = listSearchAssignCode.length > 0 ? listSearchAssignCode.map(item=>{
    return{
      id:item.id,
      label:item.code,
      value:item.code
    }
  }) : dataOptionCode;

  const isUploadFile = useSelector(
    (state) => state?.mapping?.status?.isUploadFile
  );
  const messageError = useSelector((state) => state?.mapping?.message);
  const errors = useSelector((state) => state?.mapping?.errors);
  const dataUploadFile = useSelector((state) => state?.mapping?.dataUploadFile);
  const listStaff = useSelector((state) => state?.personnel?.dataListPersonnel);
  const dataConfigInfo = useSelector((state) => state?.config?.dataConfigInfo);
  const API_END_POINT = process.env.URL_API.substring(
    0,
    process.env.URL_API.length - 3
  );
  const dispatch = useDispatch();
  let paramsSearchDefault = {
    login: userInfo?.login,
    modelName: false,
    key_word: '',
    limit: 100,
    type_menu: 'cms',
  };
  const FILE_DOWNLOAD =
    API_END_POINT +
    'ai_masterdata_importer/static/import_template/quy-tac-giao-viec-sla-template.xlsx';
  const dataListDepartment = useSelector(
    (state) => state?.department?.dataListDepartment
  );

  const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);

  const dataConfigurationTopic = useSelector(
    (state) => state?.configTopic?.listConfigurationTopic
  );

  const dataListCategory = useSelector(
    (state) => state?.category?.dataListCategory
  );
  const dataSearchApi = useSelector((state) => state.search.dataSearch);
  const userInfo = getUserInfoAruze();
  const [searchKey, setSearchKey] = React.useState('');
  const typeFileAccept = '.xls, .xlsx';
  const [hasError, setHasError] = React.useState(false);
  const statusConfigTopic = useSelector((state) => state.configTopic.status);
  const errorId = useSelector((state) => state.mapping.error_id);
  const dataListMapping = useSelector((state) => state.mapping?.dataListMapping);
  const [isLoadingExport, setIsLoadingExport] = useState(false);
  const [isSearchAssignCode, setIsSearchAssignCode] = useState(false);
  
  const dataCategoryRequest = useSelector(
    (state) => state.workFlow.listCategoryVersion2
    );

  const listConvertDataCategoryRequest =
    !_.isEmpty(dataCategoryRequest) && dataCategoryRequest.DATA?.length > 0
      ? dataCategoryRequest.DATA.map((item) => ({
        id: item.id,
        value: item.id,
        label: `[${item.code}] - ${item.name}`,
      }))
      : [];

  const listConvertDataSearchCategoryRequest =
    !_.isEmpty(dataSearchApi) && statusSearch.iSearchCategory
      ? dataSearchApi.map((item) => ({
        id: item.id,
        value: item.id,
        label: `[${item.code}] - ${item.name}`,
      }))
      : listConvertDataCategoryRequest;
  const handleSubmit = () => { };
  const onCloseDialogExport = () => {
    setIsLoadingExport(false)
  }

  useEffect(() => {
    handleDataSearchApi();
  }, [dataSearchApi]);

  useEffect(() => {
    if (listStaff && listStaff.length > 0) {
      handleDataStaff();
    }
  }, [listStaff]);

  useEffect(() => {
    if (dataListDepartment && dataListDepartment.length > 0) {
      handleDataDepartment();
    }
  }, [dataListDepartment]);

  useEffect(() => {
    if (dataConfigInfo && dataConfigInfo?.total_record > 0) {
      handleDataConfigService();
    }
  }, [dataConfigInfo]);

  useEffect(() => {
    if (dataListCategory && Array.isArray(dataListCategory)) {
      handleDataCategory();
    }
  }, [dataListCategory]);

  //search

  const handleDataSearchApi = () => {
    const dataSearchTmp = [];
    !_.isEmpty(dataSearchApi) &&
      dataSearchApi.map((item) => {
        dataSearchTmp.push({
          label: item?.name,
          value: item?.id,
        });
      });
    setListDataSearch(dataSearchTmp);
  };
  const handleDataStaff = () => {
    const dataTmp = [];
    listStaff.map((item) => {
      dataTmp.push({
        label: item?.name,
        value: item?.id,
        id: item?.id,
      });
    });
    setDataStaff(dataTmp);
  };

  const handleDataConfigService = () => {
    const dataServiceTmp = [];
    dataConfigInfo?.list_service.map((item) => {
      dataServiceTmp.push({
        label: `[${item?.code}] - ${item?.name}`,
        value: item?.id,
        id: item?.id,
      });
    });
    setDataService(dataServiceTmp);
  };
  const handleDataCategory = () => {
    const dataCategoryTmp = [];
    dataListCategory.map((item) => {
      dataCategoryTmp.push({
        label: `[${item?.code}] - ${item?.name}`,
        value: item?.id,
        id: item?.id,
      });
    });
    setDataCategory(dataCategoryTmp);
  };

  const handleDataDepartment = () => {
    const dataDepartmentTmp = [];
    dataListDepartment.map((item) => {
      dataDepartmentTmp.push({
        label: item?.name,
        value: item?.id,
        id: item?.id,
      });
    });
    setDataDepartment(dataDepartmentTmp);
  };

  const handleChooseOptions = (key, value) => {
    if (value?.value) {
      if (key == 'created_by_ids' || key == 'user_ids' || key == 's_user_ids') {
        const checkUnique = dataStaff.findIndex(
          (item) => item?.value == value?.value
        );
        if (checkUnique == -1) {
          const dataTmp = dataStaff;
          dataTmp.push(value);
          setDataStaff(dataTmp);
        }
      }
      if (key == 'service_ids') {
        const checkUnique = dataService.findIndex(
          (item) => item?.value == value?.value
        );
        if (checkUnique == -1) {
          const dataTmp = dataService;
          dataTmp.push(value);
          setDataService(dataTmp);
        }
      }
      if (key == 'type_ids') {
        onChangeTheme(value?.value);
        const checkUnique = dataType.findIndex(
          (item) => item?.value == value?.value
        );
        if (checkUnique == -1) {
          const dataTmp = dataType;
          dataTmp.push(value);
          setDataType(dataTmp);
        }
      }
      if (key == 'category_ids') {
        const checkUnique = dataCategory.findIndex(
          (item) => item?.value == value?.value
        );
        if (checkUnique == -1) {
          const dataTmp = dataCategory;
          dataTmp.push(value);
          setDataCategory(dataTmp);
        }
      }
      if (key === 'active') {
        setDateActive(value?.value);
      }
      if (key === 'assignment_code') {
        setAssignmentCode(value?.value)
      }
    }
    return handleChangeFilterWork(key, value);
  };

  const { control, getValues, setValue } = useForm({
    resolver: yupResolver(validate),
  });

  const convertConfigurationTopicOptions =
    (Array.isArray(dataConfigurationTopic) &&
      dataConfigurationTopic.length > 0) ?
      dataConfigurationTopic.map((item) => {
        return {
          id: item.id,
          label: `[${item.code}] - ${item?.name}`,
          value: item.id,
          active: item.active
        };
      }) : []; //just show chu de have active: true

  const convertListCategoryOptions =
    Array.isArray(dataListCategory) &&
    dataListCategory.length > 0 &&
    dataListCategory.map((item) => {
      return {
        id: item.id,
        label: item.name,
        value: item.id,
      };
    });

  const listOptionsCategory = 
  listDataSearchCategory?.length > 0 ? listDataSearchCategory : listConvertDataCategoryRequest
  const styleCustom = {
    button: {
      background: 'rgb(255, 194, 14)',
      width: 118,
      height: 40,
    },
    title: {
      color: '#ffffff',
    },
  };
  const renderFooterPopup = () => {
    return (
      <Box className={classes.footer}>
        <ButtonAccept title="Tìm kiếm" styleCustom={styleCustom} />
      </Box>
    );
  };

  React.useEffect(() => {
    if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
      const timeOutId = setTimeout(() => {
        dispatch(searchActions.search({ ...paramsSearch }));
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [searchKey]);

  React.useEffect(() => {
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

  const getListCodeSearch = async (data) => {
    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/assignment_rule_codes/list`,
       data
    );
    setIsSearchAssignCode(false)
    setListSearchAssignCode(result?.data?.result?.DATA)
  };

  React.useEffect(() => {
    if (!_.isEmpty(dataSearchAssignCode)) {
      const timeOutId = setTimeout(() => {
        getListCodeSearch(dataSearchAssignCode)
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [dataSearchAssignCode]);

  const listConvertDepartment =
    listDepartment && convertDataListDescription(listDepartment);

  const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId)
    ? convertDataListDescription(listDepartmentByServiceId)
    : listConvertDepartment;

  const listConvertDataSearchDepartment =
    !_.isEmpty(dataSearchApi) && statusSearch.iSearchDepartment
      ? dataSearchApi
      : listConvertDepartment;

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
            keyword: String(params.inputValue)
           },
          limit: 20,
          page: 1,
        };
        setIsSearchAssignCode(true)
        return setDataSearchAssignCode(payload);
      }
      if(params.fieldName === 'category_id'){
        const type_id = getValues('type_ids');
        const payload = {
          login: userInfo?.login,
          filter_condition: {
            keyword:params.inputValue,
            active:"all"
          },
          type_menu: 'cms',
        }
        if(type_id){
          payload.filter_condition.type_id = parseInt(type_id)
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
      dispatch(searchActions.resetSearch());
    }
  };

  const handleDownload = () => {
    window.open(FILE_DOWNLOAD);
  };

  useEffect(() => {
    const isSearch = statusSearch?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusSearch]);

  useEffect(() => {
    const isSearch = statusConfigTopic?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusConfigTopic]);

  const styleActive = {
    button: {
      backgroundColor: '#27AE60',
      height: 32,
      width: 150,
      outline: 'none',
      border: 'none',
    },
    title: {
      color: '#FFFFFF',
    },
  };
  const styleUnActive = {
    button: {
      backgroundColor: '#CC3D3D',
      height: 32,
      width: 150,
      outline: 'none',
      border: 'none',
    },
    title: {
      color: '#FFFFFF',
    },
  };

  const styleEmployeeChange = {
    button: {
      backgroundColor: '#484848',
      height: 32,
      width: 150,
      outline: 'none',
      border: 'none',
    },
    title: {
      color: '#FFFFFF',
    },
  }

  // new

  const handleCallPopupDelete = () => {
    setIsVisible(true)
    setIsDelete(true)
  }

  const handleExportExcel = () => {
    const paramRequest = {
      login: userInfo?.login,
      active: filterWork?.filter_condition?.active,
      work_type: filterWork?.filter_condition?.request_categ_id,
      department: filterWork?.filter_condition?.department_id,
      request_type: filterWork?.filter_condition?.request_type_id
    }
    setIsLoadingExport(true)
    if (filterWork?.filter_condition?.active && filterWork?.filter_condition?.active === 'all') {
      delete paramRequest.active
    }
    ExportExcelAction(paramRequest, userInfo, API_EXPORT_ASSIGN_POLICY, API_DOWNLOAD_ASSIGN_POLICY, 'Quy tắc giao việc và SLA', setIsLoadingExport);
  }
  useEffect(() => {
    if(initFilter && dataService?.length > 0){
      setValue('department_id', initFilter?.value?.department_id[0]);
      setValue('type_ids', initFilter?.value?.type_ids[0]);

      setValue('category_id', initFilter?.value?.category_id[0]);
      setValue('active', 
      initFilter?.filter_condition?.active === false ?
       'false' : 
        initFilter?.filter_condition?.active === true ? 'true' : 'all' );
      setValue('assignment_code', initFilter?.filter_condition.assignment_code)
      
    }
  }, [initFilter, dataService]);
  useEffect(() => {
    const listener = event => {
      if (event.code === "Enter" || event.code === "NumpadEnter") {
        actionSearchListMapping();
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", listener);
    return () => {
      document.removeEventListener("keydown", listener);
    };
  }, [filterWork]);

  //  fix bug search category
  React.useEffect(() => {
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

  const onSubmitFile = (files) => {
    if( files?.length <= 0 )  return setErrorMessageImport('Vui lòng chọn file import');
    submitFile()
    onClearDataImport()
  }

  const onChangeFileImport = (files) => {
    handleChangeFile(files)
    setFilesImport(files)
    if(files.length > 0){
      setErrorMessageImport('')
    }
  }
  const handleGetDeleteFiles = (files) => {
    setFilesImport(files)
    handleChangeFile(files)
  }

  const onClearDataImport =()=>{
    refUploadImport.current.onClearFile();
    setErrorMessageImport('')
    setFilesImport([])
    handleChangeFile([])
  }
  useEffect(() => {
    if(open){
      setErrorMessageImport('')
    }
  },[open])
  return (
    <div className={classes.headerContainer}>
      <Box style={{ display: 'flex' }}>
        <Box className={classes.boxHeader}>
          <Typography className={classes.titleHeader}>
            Quy tắc giao việc và SLA
          </Typography>
        </Box>
      </Box>
      <Box className={classes.boxSearchContainer}>
        <Box className={classes.boxContainer}>
          {/* <Typography className={classes?.txtDepartmentName}>{departmentName}</Typography> */}
          <Box style={{ display: 'flex' }}>
            <div style={{ display: 'flex', gap: 16 }}>
              <Box style={{ width: '220px' }} className={classes.boxSearch}>
                <SelectFieldDefaultHasValue
                  // title={<Typography className={classes.label}>Đơn vị</Typography>}
                  name={'department_id'}
                  placeholder="Đơn vị"
                  label="Đơn vị"
                  onChangeSearch={_.debounce(onChangeSearch, 100)}
                  propStyles={{ marginRight: 35, paddingBottom: 10 }}
                  dataOption={
                    _.isEmpty(listConvertDepartmentByServiceId)
                      ? listConvertDataSearchDepartment
                      : listConvertDepartmentByServiceId
                  }
                  isSearching={isSearching}
                  handleChange={(event) =>
                    handleChooseOptions('department_id', event)
                  }
                  defaultValue={filterWork?.value['department_id'][0]}
                  control={control}
                  value={getValues('department_id')}
                />
              </Box>
              <Box style={{ width: '220px' }} className={classes.boxSearch}>
                <SelectFieldDefaultHasValue
                  // title={<Typography className={classes.label}>Chức năng nhiệm vụ</Typography>}
                  name={'type_ids'}
                  placeholder="Chức năng nhiệm vụ"
                  label="Chức năng nhiệm vụ"
                  propStyles={{ marginRight: 35, paddingBottom: 10 }}
                  dataOption={listDataSearchType?.length > 0 ? listDataSearchType :_.uniqBy(convertConfigurationTopicOptions, 'id')}
                  onChangeSearch={_.debounce(onChangeSearch, 100)}
                  handleChange={(event) =>
                    handleChooseOptions('type_ids', event)
                  }
                  isSearching={isSearching}
                  defaultValue={filterWork?.value['type_ids'][0]}
                  control={control}
                  value={getValues('type_ids')}

                />
              </Box>

              <Box style={{ width: '220px' }} className={classes?.boxSearch}>
                <SelectFieldDefaultHasValue
                  control={control}
                  name={'category_id'}
                  label="Loại công việc"
                  widthElement="220px"
                  placeholder="Loại công việc"
                  propStyles={{ marginRight: 35, paddingBottom: 10 }}
                  dataOption={ isSearching ? [] : _.uniqBy(listOptionsCategory,'id') }
                  handleChange={(event) =>
                    handleChooseOptions('category_id', event)
                  }
                  onChangeSearch={_.debounce(onChangeSearch, 100)}
                  defaultValue={filterWork?.value['category_id'][0]}
                  isSearching={isSearching}
                  value={getValues('category_id')}

                />
              </Box>
              <div style={{ width: 220 }}>
                <Box className={classes?.boxSearch}>
                  <SelectFieldDefaultHasValue
                    name={'active'}
                    label="Trạng thái"
                    control={control}
                    placeholder="Trạng thái"
                    dataOption={listOptionAction || []}
                    handleChange={(event) =>
                      handleChooseOptions('active', event)
                    }
                    defaultValue={dataActive}
                    value={getValues('active')}
                    isNoClearable={true}
                  />
                </Box>
              </div>
              <div style={{ width: 220 }}>
                <Box className={classes?.boxSearch}>
                  <SelectFieldDefaultHasValue
                    name={'assignment_code'}
                    label="Mã giao việc"
                    control={control}
                    placeholder="Mã giao việc"
                    dataOption={_.uniqBy(dataSearchAssCode,'id')}
                    handleChange={(event) =>
                      handleChooseOptions('assignment_code', event)
                    }
                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                    defaultValue={filterWork?.value['assignment_code'][0]}
                    isSearching={isSearchAssignCode}
                   value={getValues('assignment_code')}
                  />
                </Box>
              </div>
              <div style={{ marginTop: 24 }}>
                <SearchButton onClick={actionSearchListMapping} />
              </div>
            </div>
          </Box>
          <Box
            style={{
              display: 'flex',
              gap: 16,
              marginTop: 16,
              paddingBottom: 16,
            }}
          >
            <DownloadButton onClick={handleDownload} />
            <ImportExcel onClick={handleClickImport} />
            <ExportExcel onClick={handleExportExcel} />
            <LoadingHelper openDialog={isLoadingExport} onCloseDialog={onCloseDialogExport}/>
            <ButtonOutLine
              title="Mở hiệu lực"
              styleCustom={styleActive}
              onClick={handlePopupOpenActive}
              icon={icons.iconCalendarTick}
            />
            <ButtonOutLine
              title="Hết hiệu lực"
              styleCustom={styleUnActive}
              onClick={handlePopupOpenUnActive}
              icon={icons.iconCalendarTick}
            />
            {selected?.length > 0 && 
              <> 
                <ButtonOutLine
                  title="Cập nhật nhân sự"
                  styleCustom={styleEmployeeChange}
                  onClick={()=>handleClickEmployeeChange(true)}
                />
                <EmployeeChange
                  openEmployee={openEmployeeChange}
                  handleUpdateEmployee={handleEmployeeChange}
                  onCloseDialog={onCloseDialogEmployeeChange}
                  classes={classes}
                  dataOption={listConvertCodeSearch ? _.uniqBy(listConvertCodeSearch,'id') : []}
                  control={control}
                  getValues={getValues}
                  setValue={setValue}
                  selected={selected}
                />
              </>
            }
            {/* {selected.length > 0 && (
              <EnhancedTableToolbar
                numSelected={selected}
                setNumberSelected={setSelected}
                handleCallPopupDelete={handleCallPopupDelete}
                
              />
            )} */}
            {/* <CreateButton /> */}
            <DialogComponent
              className={classes.Modal}
              openDialog={open}
              handleSubmit={handleSubmit}
              onCloseDialog={onCloseDialog}
              dialogTitle="Import Quy tắc giao việc và SLA"
              children="Bạn có thực sự muốn import không?"
              actionBottom={false}
            >
              <Grid item container className={classes.formImport} spacing={1}>
                <Grid md={12} xs={12} item className={classes.fileSelect}>
                  <UploadFileHelper
                    gridCustomMD={12}
                    handleChangeFile={onChangeFileImport}
                    typeFileAccept={typeFileAccept}
                    hasError={hasError}
                    setHasError={setHasError}
                    multiple={false}
                    handleGetDeleteFiles={handleGetDeleteFiles}
                    ref={refUploadImport}
                  />
                  <FormHelperText 
                  style={{
                      fontStyle: 'italic',
                      color: "#F64E60",
                      fontSize: 12,
                      marginTop: 0,
                  }}>
                    { errorMessageImport ? errorMessageImport : '' }
                  </FormHelperText>
                  <Button className={classes.cancel} onClick={onCloseDialog}>
                    Hủy
                  </Button>
                  <Button
                    className={classes.submitActionBottom}
                    onClick={()=>onSubmitFile(filesImport)}
                    disabled={hasError && isDisable}
                  >
                    Import
                  </Button>
                </Grid>
              </Grid>
            </DialogComponent>
            <DialogComponent
              className={classes.Modal}
              openDialog={openImportSucess}
              // handleSubmit={handleSubmit}
              dialogTitle="Import Quy tắc giao việc và SLA"
              onCloseDialog={onCloseDialog}
              actionBottom={false}
            >
              <Grid item container className={classes.formImport} spacing={1}>
                <Grid md={12} xs={12} item className={classes.fileSelect}>
                  {isUploadFile === 'success' ? (
                    <Box>
                      <img src={SuccessIcon} />
                      <h1 style={{ textAlign: 'center' }}>Import thành công</h1>
                      <Box style={{ display: 'flex', textAlign: 'left' }}>
                        <Box style={{ marginRight: '30px' }}>
                          <h2>Tổng số bản ghi</h2>
                        </Box>
                        <Box>
                          <h2>{dataUploadFile.total_records}</h2>
                        </Box>
                      </Box>
                    </Box>
                  ) : isUploadFile === 'error' ? (
                    <Box
                      style={{
                        position: 'relative',
                      }}
                    >
                      <img src={ErrorIcon} />
                      <h1 style={{ textAlign: 'center' }}>Import thất bại</h1>
                      <Box style={{ display: 'flex', textAlign: 'left' }}>
                        <Box style={{ marginRight: '30px' }}>
                          <h2>Tổng số bản ghi</h2>
                          <h2>Số bản ghi thành công</h2>
                          <h2 style={{ marginBottom: '0px' }}>
                            Số bản ghi không thành công
                          </h2>
                        </Box>
                        <Box>
                          <h2>{errors.total_records}</h2>
                          <h2>{errors.legal_records}</h2>
                          <h2 style={{ marginBottom: '0px' }}>
                            {errors.total_records - errors.legal_records}
                          </h2>
                        </Box>
                      </Box>
                      <Box style={{ textAlign: 'left' }}>
                        <h2>Chi tiết lỗi</h2>
                        <p className={classes.errorDetail}>
                          {Array.isArray(messageError) ? (
                            messageError.map((item) => {
                              return (
                                <h4 className={classes.errorLine}>{item}</h4>
                              );
                            })
                          ) : (
                            <h4 className={classes.errorLine}>
                              {messageError}
                            </h4>
                          )}
                        </p>
                        <div className={classes.errorLine}>
                          Vui lòng sửa dữ liệu và import lại
                        </div>
                      </Box>
                      <Box>
                        <Button
                          className={classes.cancel}
                          onClick={onCloseDialog}
                        >
                          Hủy
                        </Button>
                        <Button
                          className={classes.submitActionBottom}
                          onClick={() => downloadFile()}
                          disabled={errorId === undefined}
                        >

                              Tải file lỗi

                          <LoadingHelper openDialog={loadingDownload} />
                        </Button>
                      </Box>
                    </Box>
                  ) : (
                    <LoadingHelper openDialog={true} />
                  )}
                </Grid>
              </Grid>
            </DialogComponent>
          </Box>
        </Box>
      </Box>
    </div>
  );
};

export default memo(HeaderSearchComponent);
