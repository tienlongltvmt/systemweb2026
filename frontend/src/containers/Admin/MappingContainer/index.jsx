import React, { useState, useEffect } from 'react';
import Mapping from '@components/Admin/MappingComponent';
import { useHistory, useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as workActions from '@actions/work';
import * as searchActions from '@actions/search';
import * as personnelActions from '@actions/personnel';
import * as uploadFileMappingAction from '@services/actions/uploadMapping';
import * as getListMappingAction from '@services/actions/mapping';
import * as downloadImportExcelAction from '@services/actions/uploadMapping';
import * as getListDepartment from '@services/actions/department';
import * as getListCategory from '@services/actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as workFlowAction from '@actions/workflow';
import axios from 'axios';
import { API_DOWNLOAD_ERROR_FILE } from '@types/apiEndPoint';
import * as uploadFileAction from '@actions/uploadFile';

import { withRouter } from 'react-router';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import { bindActionCreators, compose } from 'redux';
import { connect, useSelector } from 'react-redux';
import * as getListRequestTypes from '@actions/configurationTopic';
import {
  defaultTabWork,
  defaultFilterReportProfile,
} from '@constants/defaultValue';
import moment from 'moment';

const MappingContainer = (props) => {
  const {
    workActionCreators,
    searchActionCreators,
    personnelActionsCreators,
    UploadFileImportActionCreators,
    dataSearch,
    getListMappingActionCreators,
    getListDepartmentActionCreators,
    topicActionsCreators,
    getConfigInfoActionCreators,
    workFlowActionCreators,
    statusMappping,
    UploadFileActionCreators
  } = props;
  const location = useLocation();

  const [filterWork, setFilterWork] = useState(
    location.state  ? location.state : {
    filter_condition: {
      active:true,
      assignment_code:'',
    },
    value: {
      ...defaultFilterReportProfile,
      report_type: 'cms',
      type_ids: '',
      department_id: '',
      category_id: '',
      assignment_code:'',
    },
    limit: 20,
    page: 1,
    department_id: userInfo?.department_id,
    flag_position: userInfo?.flag_position,
    login: userInfo?.login,
  });
  const [tabWork, setTabWork] = useState(defaultTabWork[0]?.key);
  const [fileUpload, setFileUpload] = useState([]);
  const statusWork = useSelector((state) => state.work.status);
  const errorWork = useSelector((state) => state.work.errors);
  const error_id = useSelector((state) => state.mapping.error_id);
  const dataDownloadImport = useSelector(
    (state) => state?.mapping?.dataDownloadFile
  );
  const [createSuccess, setCreateSuccess] = useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [loadingDownload, setLoadingDownload] = React.useState(false);
  const [openImportSucess, setOpenImportSucess] = useState(false);
  const [isDisable, setIsDisable] = useState(true);
  const [open, setOpen] = useState(false);
  const [listCategory, setListCategory] = React.useState([]);
  const [listAttribute, setListAttribute] = React.useState([]);

  const [typeId, setTypeIdId] = React.useState(null);
  const statusGetCategory = useSelector((state) => state.category.status);
  const listNewCategory = useSelector(
    (state) => state.category.dataListCategory
  );
  const statusConfig = useSelector((state) => state.config.status);
  const [dataItem, setDataItem] = React.useState();
  const listDepartmentByServiceId =
    useSelector((state) => state.department.dataListDepartmentByServiceId) ||
    [];
  const listDepartment =
    useSelector((state) => state.department.dataListDepartment) || [];
  const [partnerDepartment, setPartnerDepartment] = useState(null);

  const userInfo = getUserInfoAruze();

  let history = useHistory();


  useEffect(() => {
    getConfigInfo();
    getListDepartment();
    getListRequestType();
    getListStaff();
    // getListCategory();
    getListCategoryCreate({ 
      login: userInfo?.login,
       type_menu: 'cms',
       filter_condition:{
        active:"all"
       },
       limit:100,
       page:1});
  }, []);

  const getConfigInfo = () => {
    const { getConfigInfo } = getConfigInfoActionCreators;
    getConfigInfo({
      config_type: 'service',
      limit: 100,
      page: 1,
    });
  };
  // get list lcv by typeId

  useEffect(() => {
    if (typeId) {
      const data = {
        typeId: typeId,
      };
      getListCategory(data);
    }
  }, [typeId]);
  const getListCategory = (data) => {
    const payload = {
      login: userInfo?.login,
      filter_condition: {
        active:"all"
      },
      type_menu: 'cms',
    }
    if(data){
      payload.filter_condition = {type_id: parseInt(data?.typeId)}
    }
    getListCategoryCreate(payload);
  };

  const getListCategoryCreate = (payload) => {
    const { getListCategoryV2 } = workFlowActionCreators;
    getListCategoryV2(payload);
  };

  useEffect(() => {
    getListMappingFlow(filterWork);
  }, []);

  const actionSearchListMapping = () => {
    getListMappingFlow(filterWork)
  }
  const getListMappingFlow = (payLoad) => {
    const { getListMappingAction } = getListMappingActionCreators;

    if (payLoad) {
      const { filter_condition } = payLoad;
      const key = Object.keys(filter_condition);
      if (Array.isArray(key) && key.length > 0) {
        const filterEmpty = key.filter((item) => {
          return filter_condition[item] === '';
        });
        if (filterEmpty.length > 0) {
          filterEmpty.forEach((element) => {
            delete filter_condition[element];
          });
          const filter = {
            filter_condition: filter_condition,
            limit: 20,
            page: 1,
            login: userInfo?.info,
          };
          getListMappingAction(filter);
        } else {
          getListMappingAction(payLoad);
        }
      } else {
        getListMappingAction(payLoad);
      }
    }
  };

  const getListDepartment = () => {
    const { getListDepartment } = getListDepartmentActionCreators;
    const emailLogin = userInfo?.login;
    getListDepartment({
      login: emailLogin,
      limit: 100,
      page: 1,
    });
  };

  const onChangeTheme = (data) => {
    console.log('data-->190', data);
  };

  useEffect(() => {
    if (statusGetCategory?.isGetList) {
      setListCategory(listNewCategory);
    }
  }, [statusGetCategory]);

  useEffect(() => {
    if (statusConfig?.isGetAttributeConfig) {
      setListAttribute(convertAttr(listNewAttribute));
      setDataItem({ ...dataItem, attributes: convertAttr(listNewAttribute) });
    }
  }, [statusConfig?.isGetAttributeConfig]);

  const getListStaff = () => {
    const { getListPersonnel } = personnelActionsCreators;
    getListPersonnel({
      limit: 20,
      page: 1,
    });
  };

  const onCloseDialog = () => {
    setOpen(false);
    setOpenImportSucess(false);
    setFileUpload([]);
    setIsDisable(true);
  };

  const handleClickImport = () => {
    setOpen(true);
  };

  const handleChangeFile = (listFile) => {
    setFileUpload(listFile);
    if (listFile.length > 0 && listFile) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  };

  const submitFile = () => {
    const { isCreateWork } = statusWork;
    if (errorWork && !isCreateWork) {
      setIsLoading(false);
    }
    if (fileUpload && fileUpload.length > 0) {
      setIsLoading(true);
      const emailLogin = userInfo?.login;
      const formDataUpload = new FormData();
      for (let i = 0; i < fileUpload.length; i++) {
        formDataUpload.append('file', fileUpload[i]);
      }
      formDataUpload.append('login', emailLogin);
      formDataUpload.append('active_from', String(moment(Date().now).format("YYYY/DD/MM")));
      formDataUpload.append('active_to', null);

      UploadFileImportActionCreators.upLoadFileImport(formDataUpload);
      setOpen(false);
      setOpenImportSucess(true);
    } else {
      setIsLoading(false);
    }
  };

  const downloadFile = () => {
    if (error_id) {
        setLoadingDownload(true);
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
          setLoadingDownload(false);
        });
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleGetSubTask = async (dataCMS) => { };

  const handleFilterData = (dataFilter) => {
    console.log(dataFilter);
  };

  const handleChangeFilterWork = (key, value) => {
    if (key === 'perPage') {
      const payload = {
        ...filterWork,
        limit: value,
        page: 1
      }
      getListMappingFlow(payload)
    }
    if (key === 'page') {
      const payload = {
        ...filterWork,
        page: value
      }
      getListMappingFlow(payload)
    }
    if (
      key == 'date_created' ||
      key == 'actual_completion_date' ||
      key == 'approved_date'
    ) {
      return setFilterWork({
        ...filterWork,
        page: 1,
        // value: {
        //     ...filterWork?.value,
        //     [`${key}_from`]: value?.[0]?.format("YYYY-MM-DD") || false,
        //     [`${key}_to`]: value?.[1]?.format("YYYY-MM-DD") || false,
        // },
      });
    }
    if (key == 'category_id') {
      return setFilterWork({
        ...filterWork,
        page: 1,
        filter_condition: {
          ...filterWork.filter_condition,
          request_categ_id: value?.value ? value?.value : '',
        },
        value: {
          ...filterWork?.value,
          category_id: value?.value ? [value?.value] : [],
        },
      });
    }
    if (key === 'active') {
      return setFilterWork({
        ...filterWork,
        page: 1,
        filter_condition: {
          ...filterWork.filter_condition,
          active: value?.value === 'true' ? true : value?.value === "false" ? false : 'all'
        },

      });
    }
    if (key == 'type_ids') {
      if(!value?.value) {
        getListCategory(null)
      } 
      setTypeIdId(value?.value);
      return setFilterWork({
        ...filterWork,
        page: 1,
        filter_condition: {
          ...filterWork.filter_condition,
          request_type_id: value?.value ? value?.value : '',
        },
        value: {
          ...filterWork?.value,
          type_ids: value?.value ? [value?.value] : [],
        },
      });
    } else if (key == 'department_id') {
      return setFilterWork({
        ...filterWork,
        page: 1,
        filter_condition: {
          ...filterWork.filter_condition,
          department_id: value?.value ? value?.value : '',
        },
        value: {
          ...filterWork?.value,
          department_id: value?.value ? [value?.value] : [],
        },
      });
    } else if (key == 'assignment_code') {
      return setFilterWork({
        ...filterWork,
        page: 1,
        filter_condition: {
          ...filterWork.filter_condition,
          assignment_code: value?.value ? value?.value : '',
        },
        value: {
          ...filterWork?.value,
          assignment_code: value?.value ? [value?.value] : [],
        },
      });
    } else if (key) {
      setFilterWork({
        ...filterWork,
        page: 1,
        value: {
          ...filterWork?.value,
          [key]: value?.value ? [value?.value] : [],
        },
      });
    }
  };
  const onClickImport = () => { };

  const handleSearchDataStaff = (data) => {
    const { searchStaff } = searchActionCreators;
    searchStaff({
      limit: 10,
      page: 1,
      key_word: data?.key_word,
      model: data?.model,
    });
  };

  const handleChangeAssignDepartment = (event) => {
    setPartnerDepartment(event);
  };

  const handleCloneWork = (event) => {
    const request_id = event?.id;
    const { cloneWork } = workActionCreators;
    cloneWork({ request_id });
    const request_type = _.get(event, 'request_type', '');
    request_type === 'task' && history.push(PATH_ROUTE.createBusiness);
    request_type === 'cms' && history.push(PATH_ROUTE.createProfile);
    request_type === 'service_desk' && history.push(PATH_ROUTE.createServices);
  };

  const ChangeDetail = (requestID, flag_approved) => {
    if (requestID) {
      if (!flag_approved) {
        return history.push({
          pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
        });
      } else {
        return history.push({
          pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
        });
      }
    }
  };

  const getListRequestType = () => {
    const { getListRequestTypes } = topicActionsCreators;
    const emailLogin = userInfo?.login;
    getListRequestTypes({
      login: emailLogin,
      limit: 100,
      active: true,

    });
  };

  const ChangePageDetail = (requestID, flag_approved) => {
    if (requestID) {
      if (!flag_approved) {
        return history.push({
          pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
        });
      } else {
        return history.push({
          pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
        });
      }
    }
  };

  useEffect(() => {
    getListAttributes();
  }, []);

  const getListAttributes = () => {
    const { getAllListAttributes } = topicActionsCreators;

    const payload = {
      login:userInfo?.login,
    };
    getAllListAttributes(payload);
  };
// effect call action reset file upload;
  useEffect(() => {
    const isSuccessUploaded = statusMappping?.isUploadFile;
    if(isSuccessUploaded === 'success'){
      UploadFileActionCreators.resetUploadFile();
      setIsLoading(false)
    }
    if(isSuccessUploaded === 'error'){
      setIsLoading(false)
    }
  },[statusMappping])
  return (
    <Mapping
      ChangePageDetail={ChangePageDetail}
      handleChangePagination={null}
      isLoading={isLoading}
      // onClickSave={onClickSave}
      onClickImport={onClickImport}
      paginationReceived={null}
      paginationCreated={null}
      handleChangeFile={handleChangeFile}
      submitFile={submitFile}
      tabWork={tabWork}
      dataSearch={dataSearch}
      filterWork={filterWork}
      handleChangeFilterWork={handleChangeFilterWork}
      handleCloneWork={handleCloneWork}
      handleSearchDataStaff={handleSearchDataStaff}
      // handleClickImport={handleClickImport}
      handleClose={handleClose}
      fileUpload={fileUpload}
      createSuccess={createSuccess}
      openImportSucess={openImportSucess}
      open={open}
      handleClickImport={handleClickImport}
      onCloseDialog={onCloseDialog}
      downloadFile={downloadFile}
      handleFilterData={handleFilterData}
      listDepartmentByServiceId={listDepartmentByServiceId}
      listDepartment={listDepartment}
      handleChangeAssignDepartment={handleChangeAssignDepartment}
      onChangeTheme={onChangeTheme}
      loadingDownload={loadingDownload}
      isDisable={isDisable}
      actionSearchListMapping={actionSearchListMapping}
      initFilter={filterWork}
    />
  );
};

const mapStateToProps = (state) => ({
  dataListCreatedWork: state?.work?.dataListCreated,
  dataSearch: state?.search?.dataSearch,
  statusMappping: state?.mapping?.status,
});
const mapDispatchToProps = (dispatch) => ({
  workActionCreators: bindActionCreators(workActions, dispatch),
  searchActionCreators: bindActionCreators(searchActions, dispatch),
  personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
  UploadFileImportActionCreators: bindActionCreators(
    uploadFileMappingAction,
    dispatch
  ),
  getListMappingActionCreators: bindActionCreators(
    getListMappingAction,
    dispatch
  ),
  getListDepartmentActionCreators: bindActionCreators(
    getListDepartment,
    dispatch
  ),
  topicActionsCreators: bindActionCreators(getListRequestTypes, dispatch),
  getListCategoryActionCreators: bindActionCreators(getListCategory, dispatch),
  getConfigInfoActionCreators: bindActionCreators(
    getConfigInfoAction,
    dispatch
  ),
  downloadMappingActionCreators: bindActionCreators(
    downloadImportExcelAction,
    dispatch
  ),
  workFlowActionCreators: bindActionCreators(workFlowAction, dispatch),
  UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(MappingContainer);
