import { bindActionCreators, compose } from 'redux';
import { connect } from 'react-redux';
import { useHistory, useLocation, withRouter } from 'react-router';
import React, { useState, useEffect } from 'react';
import EditAssginCodeComponent from '@components/Admin/EditAssginCodeComponent';
import * as assginCodeAction from '@actions/assignCode';
import { getUserInfoAruze } from '@commons/storage';
import { axiosBodyToAPI } from '@services/axiosServices';
import { toastSuccess, toastFail } from '@commons/utils';
import { convertDateToSubmit } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';

const EditAssginCodeContainer = () => {
  const  history  = useHistory();
  const location = useLocation();
  const { state } = location;
  const dataUser = getUserInfoAruze();
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [staff, setStaff] = useState([]);
  const [receptionDepartment, setReceptionDepartment] = useState([]);
  const [listStaffDefault, setListStaffDefault] = useState([]);
  const [dataGetStaff, setDataGetStaff] = useState({
    login: dataUser.login,
    pager: 1,
    keyword: '',
    limit: 100,
    department_id: null,
    related_department_flag: true,
  });
  const [dataGetDepartment, setDataGetDepartment] = useState({
    login: dataUser.login,
    pager: 1,
    limit: 100,
    filter_condition: { keyword: '' },
    get_user_department: true,
  });

  useEffect(() => {
    if (state ) {
      const { item = {} } = state
      if (item?.department && item?.department?.id) {
        const newData = {
          ...dataGetStaff,
          department_id: item?.department?.id,
        }
        setDataGetStaff(newData);
        getListStaff(newData);
      }
    }
  }, [state]);
  const getListReceptionDepartment = async (payload) => {
    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/get_department`,
      payload
    );
    setReceptionDepartment(result?.data?.result?.department_list);
    setIsSearching(false);
  };

  const getListStaff = async (payload) => {
    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/hr_employees/list`,
      payload
    );
    setStaff(result?.data?.result?.MESSAGE);
    setIsSearching(false);
  };
  useEffect(() => {
    if (dataGetDepartment) {
      if (isSearching) {
        const timeOutId = setTimeout(() => {
          getListReceptionDepartment(dataGetDepartment);
        }, 700);
        return () => clearTimeout(timeOutId);
      } else {
        getListReceptionDepartment(dataGetDepartment);
      }
    }
  }, [dataGetDepartment]);
  useEffect(() => {
    if (dataGetStaff && dataGetStaff.department_id) {
      if (isSearching) {
        const timeOutId = setTimeout(() => {
          getListStaff(dataGetStaff);
        }, 700);
        return () => clearTimeout(timeOutId);
      } else {
        getListStaff(dataGetStaff);
      }
    }
  }, [dataGetStaff]);

  const handleClickSelected = (key, value) => {
    if (key === 'department_id') {
      if(value && value?.id){
      setDataGetStaff({ ...dataGetStaff, department_id: value?.id ?  value?.id : null});
      }
      else{
        setStaff([])
      }
    }
  };
  const onChangeSearch = (params) => {
    const { fieldName, inputValue } = params;
    if(!_.isEmpty(String(params.inputValue))){
      setIsSearching(true);
      if (fieldName === 'department_id') {
        setDataGetDepartment({
          ...dataGetDepartment,
          filter_condition: {
            ...dataGetDepartment.filter_condition,
            keyword: String(inputValue.trim()),
          },
        });
      }
      if (fieldName === 'employee_id') {
        setDataGetStaff({
          ...dataGetStaff,
          keyword: String(inputValue.trim()),
        });
      }
    }  
  };
  const onClickSave = async (params) => {
  
    

    setIsLoading(true);
    let payload = {
      code: params.code,
      employee_id: params.employee_id.id,
      note: params.note,
      department_id: params.department_id.id,
     
      active: params.active.value === 'true' ? true : false,
      active_from:convertDateToSubmit(params?.active_from),
      active_to:convertDateToSubmit(params?.active_to),
    };
    

    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/assignment_rule_codes/update`,
      { login: dataUser.login, data: payload, ids: [state.item?.id] }
    );
    if (result.data.result.RESULT === 'ERROR') {
      toastFail(result.data.result.MESSAGE);
      setIsLoading(false);
    } else {
      toastSuccess(result.data.result.MESSAGE);
      history.push({
        pathname: PATH_ROUTE.listWorkAssignCode,
        state: state.filterWork
      });
      //
      setIsLoading(false);
    }

  };

  useEffect(() => {
    getListStaffDefault()
  },[])

  const getListStaffDefault = async () => {
    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/hr_employees/list`,
      dataGetStaff
    );
    setListStaffDefault(result?.data?.result?.MESSAGE);
    setIsSearching(false);
  };
  
  const listStaff = staff?.length > 0 ? staff : listStaffDefault;
  return (
    <EditAssginCodeComponent
      // func update/create
      onClickSave={onClickSave}
      handleClickSelected={handleClickSelected}
      onChangeSearch={onChangeSearch}
      isSearching={isSearching}
      staff={listStaff}
      receptionDepartment={receptionDepartment}
      isLoading={isLoading}
      setIsLoading={setIsLoading}
    />
  );
};
const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
  assginCodeActionCreators: bindActionCreators(assginCodeAction, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(EditAssginCodeContainer);
