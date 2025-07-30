import React, { useEffect, useState } from 'react';
import ConfigurationTopic from '@components/Admin/ConfigurationTopicComponent';
import axios from 'axios';
import * as getListRequestTypes from '@actions/configurationTopic';
import { useLocation, withRouter } from 'react-router';
import { connect, useSelector } from 'react-redux';
import { bindActionCreators, compose } from 'redux';
import { useHistory } from 'react-router';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import * as uploadFileConfigurationAction from '@actions/configurationTopic';
import * as searchActions from '@actions/configurationTopic';
import * as getConfigInfoAction from '@actions/config';
import { defaultFilterReportProfile } from '@constants/defaultValue';
import * as themeAction from '@actions/theme';
import { defaultTabWork } from '@constants/defaultValue';
import { API_DOWNLOAD_ERROR_FILE } from '@types/apiEndPoint';

const ConfigurationTopicContainer = (props) => {
  const {
    topicActionsCreators,
    searchActionCreators,
    themeActionCreators,
    UploadFileImportActionCreators,
    getConfigInfoActionCreators,
    dataSearch,
  } = props;
  const [tabWork, setTabWork] = useState(defaultTabWork[0]?.key);
  const [fileUpload, setFileUpload] = useState([]);
  const statusWork = useSelector((state) => state.work.status);
  const errorWork = useSelector((state) => state.work.errors);
  const errorId = useSelector((state) => state?.configTopic?.error_id);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [openImportSucess, setOpenImportSucess] = useState(false);
  const [open, setOpen] = useState(false);
  const [isDisable, setDisable] = React.useState(true);
  const userInfo = getUserInfoAruze();
  const listConfig = useSelector((state) => state.config.dataConfigInfo);
  const location = useLocation();
  
  const [filterWork, setFilterWork] = useState(
    location.state  ? location.state : {
    value: {
      ...defaultFilterReportProfile,
      report_type: 'cms',
    },
    type_menu: 'cms',
    filter_condition: {
      service_ids: '',
    },
    active: 'true',
    limit: 20,
    page: 1,
    login: userInfo?.info,
    sort: '',
  });
  useEffect(() => {
    getConfigInfo();
  }, []);
  const getConfigInfo = () => {
    const { getConfigInfo } = getConfigInfoActionCreators;
    getConfigInfo({
      config_type: 'service',
      limit: 100,
      page: 1,
    });
  };
  const handleChangeFilterWork = (key, value) => {
    if(key === 'perPage'){
      const payload = {
        ...filterWork,
        limit:value,
        page:1
      }
      filterWork.limit = value;
      getListRequestType(payload)
    }
    if(key==='key_word'){
      return setFilterWork({
          ...filterWork,
          page:1,
          keyword:value
      });
  }
    if(key==='page'){
      const payload = {
        ...filterWork,
        page:value
      }
      getListRequestType(payload)
    }
    if (key == 'service_ids') {
      return setFilterWork({
        ...filterWork,
        page: 1,
        filter_condition: {
          ...filterWork.filter_condition,
          service_ids: value?.value ? [value?.value] : '',
        },
        service_ids: value?.value ? [value?.value] : '',
        value: {
          ...filterWork?.value,
          type_ids: [],
          category_ids: [],
          service_ids: value?.value ? [value?.value] : [],
        },
      });
    } else if (key === 'active') {
      return setFilterWork({
        ...filterWork,
        page: 1,
        filter_condition: {
          ...filterWork.filter_condition,
        },
        active:
          value?.value === 'none'
            ? String(value?.value)
            : value?.value === 'true'
            ? true
            : value?.value === 'false'
            ? false
            : 'none',
        value: {
          ...filterWork?.value,
          type_ids: [],
          category_ids: [],
          active:
          value?.value === 'none'
            ? String(value?.value)
            : value?.value === 'true'
            ? true
            : value?.value === 'false'
            ? false
            : '',
        },
      });
    } else if (key) {
      return setFilterWork({
        ...filterWork,
        page: 1,
        value: {
          ...filterWork?.value,
          [key]: value?.value ? [value?.value] : [],
        },
      });
    }
  };
  let history = useHistory();

  const onCloseDialog = () => {
    setOpen(false);
    setFileUpload([]);
    setOpenImportSucess(false);
    getListRequestType(filterWork);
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
    const { isCreateWork } = statusWork;
    if (errorWork && !isCreateWork) {
      setIsLoading(false);
      setDisable(false);
    }

    if (fileUpload && fileUpload.length > 0) {
      setIsLoading(true);
      setDisable(true);
      const emailLogin = userInfo?.login;
      const formDataUpload = new FormData();
      for (let i = 0; i < fileUpload.length; i++) {
        formDataUpload.append('file', fileUpload[i]);
      }
      formDataUpload.append('login', emailLogin);
      UploadFileImportActionCreators.upLoadFileImport(formDataUpload);
      setOpen(false);
      setOpenImportSucess(true);
    } else {
      setIsLoading(false);
      setDisable(false);
    }
  };

  const downloadErrorFile = () => {
    const error_id = errorId;
    if (error_id) {
      const { isCreateWork } = statusWork;
      if (errorWork && !isCreateWork) {
        setIsLoading(false);
      }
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

  const handleClose = () => {
    setOpen(false);
  };

  const handleSearchDataTopicName = (data) => {
    const { searchTopicName } = searchActionCreators;
    searchTopicName({
      limit: 10,
      page: 1,
      key_word: data?.key_word,
    });
  };
  const handleSearch = (dataKey) => {
    const { searchTopicName } = searchActionCreators;
    searchTopicName({
      limit: 10,
      page: 1,
      keyword: dataKey?.key_word,
    });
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
    getListRequestType(filterWork);
  }, [filterWork?.sort]);

  const actionSearchListType = () => {
    getListRequestType(filterWork);
  };
  const getListRequestType = (payload) => {
    const { getListRequestTypes } = topicActionsCreators;
    if (payload) {
      const { filter_condition } = payload;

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
            page: payload.page,
            login: userInfo?.info,
          };

          getListRequestTypes(payload);
        } else {
          getListRequestTypes(payload);
        }
      } else {
        getListRequestTypes(payload);
      }
    }
  };
  useEffect(() => {
    const listener = event => {
      if (event.code === "Enter" || event.code === "NumpadEnter") {
            getListRequestType(filterWork);
            event.preventDefault();
       }
      };
      document.addEventListener("keydown", listener);
      return () => {
        document.removeEventListener("keydown", listener);
      };
  }, [filterWork]);

  const handleSerachConfigurationTopic = (event) => {
    setFilterWork({
      ...filterWork,
      keyword: event,
    });
  };
  const handleSearchDate = (from, to) => {
    const { getListRequestTypes } = topicActionsCreators;
    const emailLogin = userInfo?.login;
    getListRequestTypes({
      login: emailLogin,
      from_active: from,
      to_active: to,
    });
  };
  const listService = listConfig?.list_service || [];

  return (
    <ConfigurationTopic
      ChangePageDetail={ChangePageDetail}
      handleChangeFilterWork={handleChangeFilterWork}
      handleChangePagination={null}
      isLoading={isLoading}
      isDisable={isDisable}
      paginationReceived={null}
      paginationCreated={null}
      handleChangeFile={handleChangeFile}
      submitFile={submitFile}
      downloadErrorFile={downloadErrorFile}
      tabWork={tabWork}
      dataSearch={dataSearch}
      filterWork={filterWork}
      setFilterWork={setFilterWork}
      handleCloneWork={handleCloneWork}
      handleSearchDataTopicName={handleSearchDataTopicName}
      handleClose={handleClose}
      createSuccess={createSuccess}
      openImportSucess={openImportSucess}
      open={open}
      handleClickImport={handleClickImport}
      onCloseDialog={onCloseDialog}
      handleSerachConfigurationTopic={handleSerachConfigurationTopic}
      handleSearchDate={handleSearchDate}
      listService={listService}
      topicActionsCreators={topicActionsCreators}
      getConfigInfo={getConfigInfo}
      handleSearch={handleSearch}
      fileUpload={fileUpload}
      actionSearchListType={actionSearchListType}
      initFilter={location.state}
    />
  );
};

const mapStateToProps = (state) => ({
  dataSearch: state?.search?.dataSearch,
});
const mapDispatchToProps = (dispatch) => ({
  topicActionsCreators: bindActionCreators(getListRequestTypes, dispatch),
  UploadFileImportActionCreators: bindActionCreators(
    uploadFileConfigurationAction,
    dispatch
  ),
  searchActionCreators: bindActionCreators(searchActions, dispatch),
  getConfigInfoActionCreators: bindActionCreators(
    getConfigInfoAction,
    dispatch
  ),
  themeActionCreators: bindActionCreators(themeAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(ConfigurationTopicContainer);
