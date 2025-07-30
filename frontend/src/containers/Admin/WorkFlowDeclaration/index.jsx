import React, { useState, useEffect } from 'react';
import * as searchActions from '@actions/search';
import * as getConfigInfoAction from '@actions/config';
import * as workFlowAction from '@actions/workflow';
import * as departmentAction from '@actions/department';
import * as themeAction from '@actions/theme';
import { useLocation, withRouter } from 'react-router';
import * as getListRequestAction from '@actions/configurationTopic';
import { bindActionCreators, compose } from 'redux';
import { connect, useSelector } from 'react-redux';
import { defaultFilterReportProfile } from '@constants/defaultValue';
import { getUserInfoAruze } from '@commons/storage';
import WorkflowDeclarationComponent from '@components/Admin/WorkflowDeclarationComponent';
const WorkFlowDeclaration = (props) => {
  const {
    topicActionsCreators,
    searchActionCreators,
    getConfigInfoActionCreators,
    departmentActionCreators,
    themeActionCreators,
    dataSearch,
    workFlowActionCreators,
  } = props;
  const userInfo = getUserInfoAruze();
  const location = useLocation();
  const [filterListWorkFlow, setFilterListWorkFlow] = useState(
    location.state  ? location.state :{
    value: {
      ...defaultFilterReportProfile,
      report_type: 'cms',
    },
    login: userInfo?.login,
    limit: 20,
    page: 1,
    filter_condition: {
      active: true,
      request_type_id: '',
      service_id: '',
      department_id: '',
    },
    sort: '',
  });
  const [serviceId, setServiceId] = useState(false);
  const { getListWorkFlowAction } = workFlowActionCreators;
  useEffect(() => {
    getConfigInfo();
    getDepartmentInfo();
  }, []);

  useEffect(() => {
    getListWorkFlow(filterListWorkFlow);
  }, []);

  useEffect(() => {
    actionSearchWorkFlow();
  }, [filterListWorkFlow?.sort]);

  const actionSearchWorkFlow = () => {
    getListWorkFlow(filterListWorkFlow);
  };
  const getListWorkFlow = (payload) => {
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

          getListWorkFlowAction(filter);
        } else {
          getListWorkFlowAction(payload);
        }
      } else {
        getListWorkFlowAction(payload);
      }
    }
  };

  const getConfigInfo = () => {
    const { getConfigInfo } = getConfigInfoActionCreators;
    getConfigInfo({
      config_type: 'service',
      limit: 100,
      page: 1,
    });
  };
  const getDepartmentInfo = () => {
    const { getListDepartment } = departmentActionCreators;
    getListDepartment({
      limit: 100,
      page: 1,
    });
  };

  const handleChangeFilterWork = (key, value) => {
    if (key === 'perPage') {
      const payload = {
        ...filterListWorkFlow,
        limit:value,
        page:1
      }
      getListWorkFlow(payload)
    }
    if (key === 'page') {
      const payload = {
        ...filterListWorkFlow,
        page:value
      }
      getListWorkFlow(payload)
    }
    if (key === 'active') {
      return setFilterListWorkFlow({
        ...filterListWorkFlow,
        page: 1,
        filter_condition: {
          ...filterListWorkFlow.filter_condition,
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
    }
    if (key == 'service_ids') {
      setServiceId(value?.value);
      getCategory(value?.value);
      return setFilterListWorkFlow({
        ...filterListWorkFlow,
        page: 1,
        filter_condition: {
          ...filterListWorkFlow.filter_condition,
          service_id: value?.value ? value?.value : '',
        },
        value: {
          ...filterListWorkFlow?.value,
          type_ids: [],
          category_ids: [],
          service_ids: value?.value ? [value?.value] : [],
        },
      });
    }
    if (key == 'type_ids') {
      return setFilterListWorkFlow({
        ...filterListWorkFlow,
        page: 1,
        filter_condition: {
          ...filterListWorkFlow.filter_condition,
          request_type_id: value?.value ? value?.value : '',
        },
        value: {
          ...filterListWorkFlow?.value,
          category_ids: [],
          type_ids: value?.value ? [value?.value] : [],
        },
      });
    } else if (key == 'assign_department_ids') {
      return setFilterListWorkFlow({
        ...filterListWorkFlow,
        page: 1,
        filter_condition: {
          ...filterListWorkFlow.filter_condition,
          department_id: value?.value ? value?.value : '',
        },
        value: {
          ...filterListWorkFlow?.value,
          assign_department_ids: value?.value ? [value?.value] : [],
        },
      });
    }
  };
  const handleSearch = (dataKey) => {
    const { search } = searchActionCreators;
    search({
      limit: 10,
      page: 1,
      key_word: dataKey?.key_word,
      model: dataKey?.model,
    });
  };

  // get list type
  useEffect(() => {
    getCategory();
  }, []);

  const getCategory = (data) => {
    let payload;
    if (typeof data === 'object') {
      console.log(data);
    } else {
      payload = {
        login: userInfo?.login,
        type_menu: 'cms',
        service_ids: data ? [data] : [],
        limit: 100,  // optional,
      	page: 1, // optional
      };
    }

    topicActionsCreators.getListRequestTypes(payload);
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

  return (
    <>
      <WorkflowDeclarationComponent
        dataSearch={dataSearch}
        handleChangeFilterWork={handleChangeFilterWork}
        handleSearch={handleSearch}
        filterListWorkFlow={filterListWorkFlow}
        workFlowActionCreators={workFlowActionCreators}
        setFilterListWorkFlow={setFilterListWorkFlow}
        actionSearchWorkFlow={actionSearchWorkFlow}
      />
    </>
  );
};

const mapStateToProps = (state) => ({
  dataSearch: state?.search?.dataSearch,
});
const mapDispatchToProps = (dispatch) => ({
  searchActionCreators: bindActionCreators(searchActions, dispatch),
  topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
  getConfigInfoActionCreators: bindActionCreators(
    getConfigInfoAction,
    dispatch
  ),
  workFlowActionCreators: bindActionCreators(workFlowAction, dispatch),
  departmentActionCreators: bindActionCreators(departmentAction, dispatch),
  themeActionCreators: bindActionCreators(themeAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(WorkFlowDeclaration);
