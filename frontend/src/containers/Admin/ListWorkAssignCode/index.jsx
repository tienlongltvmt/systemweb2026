import ListWorkAssignCodeComponent from '@components/Admin/ListWorkAssignCode';
import React, { useState, useEffect } from 'react';
import * as personnelActions from '@actions/personnel';
import * as reportActions from '@actions/report';
import * as categoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as themeAction from '@actions/theme';
import * as uploadFileAction from '@actions/uploadFile';
import * as assginCodeAction from '@actions/assignCode';

import { useLocation, withRouter } from 'react-router';
import { bindActionCreators, compose } from 'redux';
import { connect} from 'react-redux';
import { defaultFilterReportProfile } from '@constants/defaultValue';
import { getUserInfoAruze } from '@commons/storage';
const ListWorkAssignCodeContainer = (props) => {
  const { assginCodeActionCreators } = props;

  const userInfo = getUserInfoAruze();
  const location = useLocation();

  const [filterWork, setFilterWork] = useState(
    location.state  ? location.state : {
    value: {
      ...defaultFilterReportProfile,
      report_type: 'cms',
    },
    filter_condition: {
    active:true
    },
    limit: 20,
    page: 1,
    login: userInfo?.info,
    sort: '',
  });

 
  useEffect(()=>{
    getListCode(filterWork)
  },[]);
  useEffect(()=>{
    actionSearchListAssignCode()
  },[filterWork?.sort]);
  const actionSearchListAssignCode = () => {
    getListCode(filterWork);
  };
  const getListCode = (payLoad) => {
    const { getListCodeAction } = assginCodeActionCreators;

    if (payLoad) {
      const { filter_condition } = payLoad;

      const key = Object.keys(filter_condition);

      if (Array.isArray(key) && key.length > 0) {
        const filterEmpty = key.filter((item) => {
          return filter_condition[item] === '' || filter_condition[item] === 'none';
        });

        if (filterEmpty.length > 0) {
          filterEmpty.forEach((element) => {
            delete filter_condition[element];
          });

          const filter = {
            filter_condition: filter_condition,
            limit: 20,
            page: payLoad && payLoad?.page ? payLoad?.page : 1,
            login: userInfo?.info,
          };

          getListCodeAction(filter);
        } else {
          getListCodeAction(payLoad);
        }
      } else {
        getListCodeAction(payLoad);
      }
    }
  };

  const handleChangeFilterWork = (key, value) => {
    if (key === 'code') {
      return setFilterWork({
        ...filterWork,
        filter_condition: {
          ...filterWork.filter_condition,
          keyword: value && value.label ? value.label : '',
        },
        value: {
          ...filterWork?.value,
          category_ids: [],
          code: value?.value ? [value?.value] : [],
        },
      });
    } else {
      if (key === 'perPage') {
        const payload = {
          ...filterWork,
          limit: value,
          page: 1,
        };
        getListCode(payload);
      }
      if (key === 'page') {
        const payload = {
          ...filterWork,
          page: value,
        };
        getListCode(payload);
      }
      if (
        key == 'date_created' ||
        key == 'actual_completion_date' ||
        key == 'approved_date'
      ) {
        return setFilterWork({
          ...filterWork,
          page: 1,
          value: {
            ...filterWork?.value,
            [`${key}_from`]: value?.[0]?.format('YYYY-MM-DD') || false,
            [`${key}_to`]: value?.[1]?.format('YYYY-MM-DD') || false,
          },
        });
      }
      if (key === 'active') {
        return setFilterWork({
          ...filterWork,
          filter_condition: {
            // fix bug search do chưa clone lại data cũ ---> đã fix
            ...filterWork.filter_condition,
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
        return setFilterWork({
          ...filterWork,
          page: 1,
          value: {
            ...filterWork?.value,
            type_ids: [],
            category_ids: [],
            service_ids: value?.value ? [value?.value] : [],
          },
        });
      }
      if (key == 'type_ids') {
        return setFilterWork({
          ...filterWork,
          page: 1,
          value: {
            ...filterWork?.value,
            category_ids: [],
            type_ids: value?.value ? [value?.value] : '',
          },
        });
      } else if (key == 'employee_id') {
        setFilterWork({
          ...filterWork,
          page: 1,
          filter_condition: {
            ...filterWork.filter_condition,
            employee_id: value?.value ? value?.value : '',
          },
          value: {
            ...filterWork?.value,
            category_ids: [],
            employee_id: value?.value ? [value?.value] : [],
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
            category_ids: [],
            department_id: value?.value ? [value?.value] : [],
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
    }
  };
  return (
    <>
      <ListWorkAssignCodeComponent
        filterWork={filterWork}
        handleChangeFilterWork={handleChangeFilterWork}
        getListCode={getListCode}
        setFilterWork={setFilterWork}
        actionSearchListAssignCode={actionSearchListAssignCode}
      />
    </>
  );
};

const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
  reportActionCreators: bindActionCreators(reportActions, dispatch),
  personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
  getConfigInfoActionCreators: bindActionCreators(
    getConfigInfoAction,
    dispatch
  ),
  categoryActionCreators: bindActionCreators(categoryAction, dispatch),
  departmentActionCreators: bindActionCreators(departmentAction, dispatch),
  themeActionCreators: bindActionCreators(themeAction, dispatch),
  // userActionCreators : bindActionCreators(userAction, dispatch),
  UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
  assginCodeActionCreators: bindActionCreators(assginCodeAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(ListWorkAssignCodeContainer);
