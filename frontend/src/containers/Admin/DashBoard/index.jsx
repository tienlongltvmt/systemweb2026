import * as React from "react";
import { useState, useEffect } from "react";
import { connect } from "react-redux";
import { useHistory } from "react-router";
import { withRouter } from "react-router";
import queryString from "query-string";

import DashBoardComponent from "@components/Admin/DashBoardComponent/index";
import { PATH_ROUTE } from "@constants/pathRoute";
import { bindActionCreators, compose } from "redux";
import * as workActions from "@actions/work";
import * as dashboardActions from "@actions/dashboard";
import * as userAction from "@actions/user";
import * as searchActions from "@actions/search";
import * as personnelActions from "@actions/personnel";
import * as departmentActions from "@actions/department";
import { getUserInfoAruze } from "@commons/storage";
import {
  initialPagination,
  defaultFilterWork,
  defaultTabWork,
  defaultFilterWorkDashboard,
} from "@constants/defaultValue";
import { useIsAuthenticated } from "@azure/msal-react";
import { useSelector } from "react-redux";
import { DateObject } from "react-multi-date-picker";
import * as slaActions from "@actions/SLA";
import { getLoginRocketByTokenApi } from "@services/apis/chat";
// import { initRocketChat } from "@commons/socket";

function DashBoard(props) {
  let history = useHistory();
  const {
    dashboardActionCreators,
    dataListReceiveWork,
    getUserActionCreators,
    searchActionCreators,
    dataListCreatedWork,
    slaActionCreators,
    workActionCreators,
    personnelActionsCreators,
    dataWorkDepartment,
    dataListWaitingRate,
    dataWorkStatistical,
    dataStatisticalAttitude,
    dataInfoAruze,
    dataStatisticalQuality,
    dataUserInfo,
    departmentActionCreators,
    getConcurentltDepartment,
  } = props;

  /* Connect rocket.chat */
    // initRocketChat();

  let params = queryString.parse(props.location.search);
  const [requestSelected, setRequestSelected] = useState(false);
  const [filterWork, setFilterWork] = useState({
    ...defaultFilterWorkDashboard,
    ...initialPagination,
    filter_domain_request: params?.assign === "show" ? "created" : "received",
  });
  const defaultFirstTime = {
    date_type: { label: "Tuần này", value: "current_week" },
    dataDepartmnent: { label: "Tuần này", value: "current_week" },
  };
  const [filterWorkSave, setFilterWorkSave] = useState({
    received: {
      ...defaultFilterWorkDashboard,
      ...initialPagination,
      filter_domain_request: "received",
    },
    created: {
      ...defaultFilterWorkDashboard,
      ...initialPagination,
      filter_domain_request: "created",
    },
  });
  const isApproveSLA = useSelector((state) => state?.SLA?.status?.isApproveSLA);
  const [openDialogReview, setOpenDialogReview] = useState(false);
  const isAuthenticated = useIsAuthenticated();
  const [workId, setWorkId] = React.useState(null);
  const userInfoAzure = getUserInfoAruze();
  const [statisticlaQuality, setStatisticlaQuality] = useState(null);
  const [dateType, setDateType] = useState("current_week");
  const [valueTime, setValueTime] = useState();
  const [idDepartment, setIdDepartment] = useState(null);
  const DateRangeFristSend = [
    new DateObject().subtract(4, "days"),
    new DateObject().add(4, "days"),
  ];

  const [check, setCheck] = useState(false);
  const [filterInfo, setfilterInfo] = useState({
    date_type: "current_week",
    login: userInfoAzure?.login,
  });

  const [filterStaff, setFilterStaff] = useState({
    ...initialPagination,
    department_id: userInfoAzure?.department_id,
    date_type: "current_week",
  });

  const listChannelsSelected = useSelector(
    (state) => state?.chat?.listChannelsSelected
  );

  useEffect(() => {
    if(dataUserInfo.uid){
      localStorage.setItem('avatar_user', dataUserInfo?.avatar_url);
    }
  }, [dataUserInfo])
  useEffect(() => {
    if (filterWork?.login && filterWork.key_word === '') {
      handleSearch();
    }
  }, [filterWork]);

  useEffect(() => {
    if (filterStaff?.login) {
      getDataStaff();
    }
  }, [filterStaff, dataInfoAruze]);

  useEffect(() => {
    if (filterWork?.filter_domain_request == "received") {
      getListSLA();
      getAmountWork();
    }
  }, [filterWork?.filter_domain_request]);

  useEffect(() => {
    if (isApproveSLA) {
      getListSLA();
    }
  }, [isApproveSLA]);

  useEffect(() => {
    if (dataInfoAruze?.login) {
      getListStaff();
    }
  }, [dataInfoAruze]);

  const getInfoSLA = (request_id) => {
    slaActionCreators.infoSLA({
      login: dataInfoAruze?.login,
      request_id,
    });
    setRequestSelected(request_id);
  };
  const submitChangeSLA = (data, reason_reject='') => {
    if (requestSelected) {
      slaActionCreators.approveSLA({
        login: dataInfoAruze?.login,
        request_id: requestSelected,
        flag_action: data, // approve || refuse
        reason_reject: reason_reject
      });
    }
  };

  const getAmountWork = () => {
    const { getAmountOfWork } = dashboardActionCreators;
    getAmountOfWork({
      login: dataInfoAruze?.login,
    });
  };

  const getListStaff = () => {
    const { getListPersonnel } = personnelActionsCreators;
    getListPersonnel({
      limit: 10,
      page: 1,
      login: dataInfoAruze?.login,
    });
  };

  const handleSearch = () => {
    const { search } = searchActionCreators;
    search(filterWork);
  };

  const handleCloneWork = (event) => {
    const request_id = event?.id;
    const { cloneWork } = workActionCreators;
    cloneWork({ request_id });
    const request_type = _.get(event, "request_type", "");
    request_type === "task" && history.push(PATH_ROUTE.createBusiness);
    request_type === "cms" && history.push(PATH_ROUTE.createProfile);
    request_type === "service_desk" && history.push(PATH_ROUTE.createServices);
  };

  const getListWaitingRating = () => {
    const useInfo = userInfoAzure;
    const { getListWaitingRate } = workActionCreators;
    getListWaitingRate({
      limit: 3,
      page: 1,
      hr_rate_id: useInfo?.uid,
      login: dataInfoAruze?.login,
      type: "",
    });
  };

  const handleCloseDialogReview = () => {
    setOpenDialogReview(false);
  };
  const handleClickOpenDialogReview = () => {
    setOpenDialogReview(true);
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
  
  const handleChangeFilterWork = (key, value) => {
    const dataFilter = filterWork;
    delete dataFilter.page;
    if (key === "tabWork") {
      const keyValue = defaultTabWork[value]?.key;
      return setFilterWork({
        ...filterWorkSave[keyValue],
        filter_domain_request: defaultTabWork[value]?.key,
        page: 1,
      });
    }
    if (key === "sortBy") {
      const params = {
        ...dataFilter,
        page: 1,
        ...value,
      };
      setFilterWorkSave({
        ...filterWorkSave,
        [filterWork?.filter_domain_request]: params,
      });
      return setFilterWork(params);
    }
    if (key === "page") {
      const params = {
        ...dataFilter,
        page: value,
      };
      setFilterWorkSave({
        ...filterWorkSave,
        [filterWork?.filter_domain_request]: params,
      });
      return setFilterWork(params);
    }
    if (key == "rangeDate") {
      const params = {
        ...dataFilter,
        page: 1,
        deadline_from_date: value?.[0]?.format("YYYY-MM-DD") || false,
        deadline_to_date: value?.[1]?.format("YYYY-MM-DD") || false,
      };
      setFilterWorkSave({
        ...filterWorkSave,
        [filterWork?.filter_domain_request]: params,
      });
      return setFilterWork(params);
    }
    if (
      key == "filter_domain_urgency_id" ||
      key == "filter_domain_important_id" ||
      key == "type_menu"
    ) {
      const params = {
        ...dataFilter,
        page: 1,
        [key]: value?.value ? [value?.value] : [],
      };
      setFilterWorkSave({
        ...filterWorkSave,
        [filterWork?.filter_domain_request]: params,
      });
      return setFilterWork(params);
    } if (key === "key_word") {
      const params = {
        ...dataFilter,
        page: 1,
        [key]: value ? String(value) : '',
      };
      setFilterWorkSave({
        ...filterWorkSave,
        [filterWork?.filter_domain_request]: params,
      });
      return setFilterWork(params);
    } 
    else {
      const params = {
        ...dataFilter,
        page: 1,
        [key]: value?.value,
      };
      setFilterWorkSave({
        ...filterWorkSave,
        [filterWork?.filter_domain_request]: params,
      });
      return setFilterWork(params);
    }
  };
  const handleFilterStaff = (key, value) => {
    const dataFilter = filterStaff;
    delete dataFilter.page;
    if (key === "key_word") {
      return setFilterStaff({
        ...dataFilter,
        page: 1,
        [key]: value,
      });
    }
    if (key === "page") {
      const params = {
        ...dataFilter,
        page: value,
      };
      return setFilterStaff(params);
    }
    if (key == "rangeDate") {
      const params = {
        ...dataFilter,
        page: 1,
        date_type: value.value,
      };
      return setFilterStaff(params);
    }
  };
  const onClickSave = (event) => {
    // todo
  };
  useEffect(() => {
    const { getUserInfo } = getUserActionCreators;
    const { getConcurrentlyDepartment } = departmentActionCreators;
    const paramSend = {};
    paramSend.login = userInfoAzure.login;
    getUserInfo({ db: process.env.DB_NAME });
    getConcurrentlyDepartment(paramSend);
  }, []);
  //
  useEffect(() => {
    getData({
      ...filterInfo,
      type: "department",
      department_id: userInfoAzure?.department_id,
    });
    getData({
      ...filterInfo,
      type: "user",
      user_id: userInfoAzure?.uid,
    });
    // getStatisticalDetail({
    //     ...filterInfo,
    //     type : 'user',
    //     user_id : userInfoAzure?.uid,
    // });
    // getAttitudeDetail({
    //     ...filterInfo,
    //     type : 'user',
    //     rate : false,
    //     user_id : userInfoAzure?.uid,
    //     limit : 20,
    //     page : 1,
    // });
    // getStatisticalProcessDetail ({
    //     ...filterInfo,
    //     type : 'user',
    //     rate : false,
    //     user_id : userInfoAzure?.uid,
    //     limit : 20,
    //     page : 1,
    // })

    setFilterWork({
      ...filterWork,
      login: userInfoAzure?.login,
    });
    setFilterStaff({
      ...filterStaff,
      login: userInfoAzure?.login,
    });
    setFilterWorkSave({
      received: {
        ...filterWorkSave?.received,
        login: userInfoAzure?.login,
      },
      created: {
        ...filterWorkSave?.created,
        login: userInfoAzure?.login,
      },
    });
    getListWaitingRating();
  }, [check && !check]);
  const getListSLA = () => {
    const { actionSlaRequestManagement } = workActionCreators;
    actionSlaRequestManagement({
      limit: 3,
    });
  };
  const handleSearchData = (data) => {
    const { searchStaff } = searchActionCreators;
    searchStaff({
      limit: 10,
      page: 1,
      key_word: data?.key_word,
      model: data?.model,
    });
  };

  const getDataStaff = () => {
    const { getListEmployee } = dashboardActionCreators;
    getListEmployee(filterStaff);
  };

  const getData = (data) => {
    const { getWorkStatistical } = dashboardActionCreators;
    getWorkStatistical(data);
  };
  // list rating
  // const getStatisticalDetail = (event) => {
  //     const { getStatisticalQualityRating } = dashboardActionCreators;
  //     getStatisticalQualityRating(event);
  // };
  // const getAttitudeDetail = (event) => {
  //     const { getStatisticalAttitudeRating } = dashboardActionCreators;
  //     getStatisticalAttitudeRating(event);
  // };
  // const getStatisticalProcessDetail = (event) => {
  //     const { getStatisticalProcessRating } = dashboardActionCreators;
  //     getStatisticalProcessRating(event)
  // }
  const checkStartRate = React.useCallback((name, value) => {}, []);
  const getValueRangeDate = (event) => {
    setCheck(true);
    setDateType(event.target.value);
    const paramSendDetal = {};
    (paramSendDetal.login = userInfoAzure.login),
      (paramSendDetal.rate = false),
      (paramSendDetal.type = "user"),
      (paramSendDetal.user_id = userInfoAzure.uid),
      (paramSendDetal.limit = 20),
      (paramSendDetal.page = 1);
    const ParamSend = {};
    ParamSend.login = userInfoAzure.login;
    ParamSend.user_id = userInfoAzure.uid;
    ParamSend.type = "user";
    if (event) {
      ParamSend.date_type = event.target.value;
      paramSendDetal.date_type = event.target.value;
      getData(ParamSend);
      // getStatisticalDetail(paramSendDetal);
      // getAttitudeDetail(paramSendDetal);
    }
  };

  const getValueRangeDateBussiness = (name, val) => {
    setCheck(true);
    const ParamSend = {};
    ParamSend.login = userInfoAzure.login;
    ParamSend.department_id = userInfoAzure.department_id;
    ParamSend.type = "department";
    if (val) {
      ParamSend.date_type = val.value;
      getData(ParamSend);
    }
  };

  // danh gia cong viec dash board
  const onClickWorkRate = (data) => {
    workActionCreators.workEvaluate({
      login: userInfoAzure.login,
      request_id: workId,
      quality_of_work: String(data.quality_of_work),
      personal_attitude: String(data.personal_attitude),
      average_progress_rate: String(data.average_progress_rate),
    });
  };
  const getWordRateId = (workRateId) => {
    setWorkId(workRateId);
  };
  const statusWork = useSelector((state) => state?.work?.status);

  useEffect(() => {
    const { isActionDoneSuccess } = statusWork;
    if (isActionDoneSuccess) {
      getListWaitingRating();
    }
  }, [statusWork]);
  const handleSelectDepartment = (name, val) => {
    setIdDepartment(val);
    getData({
      ...filterInfo,
      type: "department",
      department_id: val.value,
    });
    setFilterStaff({
      ...filterStaff,
      department_id: val.value,
    });
  };
  return (
    <DashBoardComponent
      openDialogReview={openDialogReview}
      dataListReceiveWork={dataListReceiveWork}
      dataListCreatedWork={dataListCreatedWork}
      handleChangeFilterWork={handleChangeFilterWork}
      handleCloseDialogReview={handleCloseDialogReview}
      handleClickOpenDialogReview={handleClickOpenDialogReview}
      ChangePageDetail={ChangePageDetail}
      defaultFirstTime={defaultFirstTime}
      onClickSave={onClickSave}
      dataWorkStatistical={dataWorkStatistical}
      getValueRangeDateBussiness={getValueRangeDateBussiness}
      getValueRangeDate={getValueRangeDate}
      handleCloneWork={handleCloneWork}
      filterWork={filterWork}
      filterStaff={filterStaff}
      dataWorkDepartment={dataWorkDepartment}
      onClickWorkRate={onClickWorkRate}
      getWordRateId={getWordRateId}
      // getStatisticalDetail={getStatisticalDetail}
      // getAttitudeDetail={getAttitudeDetail}
      setStatisticlaQuality={setStatisticlaQuality}
      handleFilterStaff={handleFilterStaff}
      getInfoSLA={getInfoSLA}
      submitChangeSLA={submitChangeSLA}
      checkStartRate={checkStartRate}
      dateType={dateType}
      handleSearchData={handleSearchData}
      getConcurentltDepartment={getConcurentltDepartment}
      handleSelectDepartment={handleSelectDepartment}
      handleSearch={handleSearch}
    />
  );
}
// test
const mapStateToProps = (state) => ({
  dataListReceiveWork: state.dashboard.dataListReceiveWork,
  dataListCreatedWork: state?.dashboard?.dataListCreated,
  resultReceivedWork: state?.dashboard?.resultReceivedWork,
  resultCreatedWork: state?.dashboard?.resultCreatedWork,
  dataWorkStatistical: state?.dashboard?.dataWorkStatistical,
  dataWorkDepartment: state?.dashboard?.dataWorkDepartment,
  dataInfoAruze: state.user.dataInfoAruze,
  dataListEmployee: state?.dashboard?.dataListEmployee,
  dataListWaitingRate: state?.work?.dataListWaitingRate,
  dataStatisticalQuality: state?.dashboard?.dataStatisticalQuality,
  dataStatisticalAttitude: state?.dashboard?.dataStatisticalAttitude,
  dataUserInfo: state.user.dataUserInfo,
  getConcurentltDepartment: state.department.getConcurentltDepartment,
});
const mapDispatchToProps = (dispatch) => ({
  dashboardActionCreators: bindActionCreators(dashboardActions, dispatch),
  getUserActionCreators: bindActionCreators(userAction, dispatch),
  workActionCreators: bindActionCreators(workActions, dispatch),
  searchActionCreators: bindActionCreators(searchActions, dispatch),
  personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
  slaActionCreators: bindActionCreators(slaActions, dispatch),
  departmentActionCreators: bindActionCreators(departmentActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(DashBoard);
