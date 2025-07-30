import * as assginCodeAction from '@actions/assignCode';
import * as personnelActions from "@actions/personnel";
import * as requestActions from "@actions/search";
import * as workActions from "@actions/work";
import { getUserInfoAruze } from "@commons/storage";
import { toastFail } from '@commons/utils';
import CommonJobsComponent from "@components/Admin/CommonJobsComponent";
import {
  defaultTabWork
} from "@constants/defaultValue";
import { PATH_ROUTE } from "@constants/pathRoute";
import ReAssignmentHelper from "@helpers/CommonDialog/ReAssignWork";
import ReAssignButton from "@helpers/GroupButton/ReAssignButton";
import { Box } from "@material-ui/core";
import React, { useEffect, useState } from "react";
import { connect, useSelector } from "react-redux";
import { useHistory, withRouter } from "react-router";
import { bindActionCreators, compose } from "redux";

const CommonJobs = (props) => {
  const {
    workActionCreators,
    searchActionCreators,
    assginCodeActionCreators
  } = props;
  const [openEdit, setOpenEdit] = useState(false);
  const [selected, setSelected] = useState([]);
  const [listChoose, setListChoose] = useState([]);
  const [isClickReassign, setIsClickReassign] = useState(false);
  const userInfoAruze = getUserInfoAruze();
  const isReassignSuccess = useSelector(state => state.work.status.isWorkReassign);
  const dataRequest = useSelector((state) => state.search.dataRequest.DATA);
  const [hasWorkToReassign, setHasWorkToReassign] = useState(true);

  const [filterWork, setFilterWork] = useState({
    login: userInfoAruze?.login,
    limit: 20,
    page: 1,
    sort: "create_date desc",
    filter_conditions: {
      public: true,
      group_parent: false,
      assign_department: [userInfoAruze?.department_id]
    },
    value: {
    }
  });
  let history = useHistory();
  
  useEffect(() => {
    if(isClickReassign && isReassignSuccess){
      setSelected([]);
      handleSearch(filterWork);
    }
  }, [isClickReassign, isReassignSuccess])

  useEffect(() => {
    getListStaff();
  }, []);
  useEffect(() => {
    handleSearch(filterWork);
  }, []);

  const getListStaff = () => {
    const { getListEmployeeAction } = assginCodeActionCreators;
    getListEmployeeAction({
      limit: 100,
      page: 1
    });
  };

  const handleChangeFilterWork = (key, value) => {
 
    switch (key) {
      case 'page':
        setFilterWork({
          ...filterWork,
          page: value,
        });
        handleSearch({
          ...filterWork,
          page: value,
        });
        break;
      case 'perPage':
        const payload = {
          ...filterWork,
          limit: value,
          page:1,
        };
        handleSearch(payload);
        setFilterWork(payload);
        break;
      case 'key_word':
        setFilterWork({
          ...filterWork,
          page: 1,
          filter_conditions:{
              ...filterWork.filter_conditions,
              keyword:value
          }
      });
        break;
      case 'rangeDate':
        setFilterWork({
          ...filterWork,
          page: 1,
          deadline_from_date: value?.[0]?.format("YYYY-MM-DD") || false,
          deadline_to_date: value?.[1]?.format("YYYY-MM-DD") || false,
        });
        break;
      case 'filter_domain_user_id':
        setFilterWork({
          ...filterWork,
                page:1,
          filter_conditions: {
            ...filterWork.filter_conditions,
            user_id: value && value?.value ? [+value?.value] :''
          }, value: {
            ...filterWork.value,
            [key]: value?.value ? value?.value : '',
          }
        });
        break;
      case 'filter_domain_created_by_id':
        setFilterWork({
          ...filterWork,
                page:1,
          filter_conditions: {
            ...filterWork.filter_conditions,
            create_uid: value && value?.value ? [+value?.value] : ''
          }, value: {
            ...filterWork.value,
            [key]: value?.value ? value?.value : '',
          }
        });
        break;
      case "filter_domain_status": 
        return setFilterWork({
            ...filterWork,
                page:1,
            filter_conditions:{
                ...filterWork.filter_conditions,
                closed:  value?.value
            },
            value:{
                ...filterWork.value,
                [key]:value?.value,
            }
        });
        break;
      default:
        break;
    }
  };

  const handleSearchDataStaff = (data) => {
    const { searchStaff } = searchActionCreators;
    searchStaff({
      limit: 100,
      page: 1,
      key_word: data?.key_word,
      model: data?.model,
    });
  };

  const handleSearch = (filterWork) => {
    const { request } = searchActionCreators;
    request(filterWork);
  };
  const isSuccess  = useSelector(state => state.fundCenter.isSuccess);
  useEffect(()=>{
    searchActionCreators.resetSearch();
},[isSuccess]);

  const handleCloneWork = (event) => {
    const request_id = event?.id;
    const { cloneWork } = workActionCreators;
    cloneWork({ request_id });
    const request_type = _.get(event, "request_type", "");
    request_type === "task" && history.push(PATH_ROUTE.createBusiness);
    request_type === "cms" && history.push(PATH_ROUTE.createProfile);
    request_type === "service_desk" && history.push(PATH_ROUTE.createServices);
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
  const onClickSave = (event) => {
    // todo
  };
  const listAction = <div style={{ display: "flex", gap: 8 }}>
        <ReAssignButton
          title="Nhận việc"
          styleProps={{ height: 32 }}
          onClick={() => handleClickReAssignButton()}
        />
      </div>


  const handleCloseReAssignButton = () => {
    setOpenEdit(false);
  };
  const handleClickReAssignButton = () => {
    var dataList = [];
    var numberOfMessages = 0;
    if(selected.length <= 0 ) return toastFail('Vui lòng chọn ít nhất 1 công việc để nhận việc');
    setHasWorkToReassign(true);
    selected.length > 1 ? dataRequest.map((x) => {
      if(selected.filter(y => x.id === y && x.user.id === userInfoAruze?.uid).length > 0) {
        numberOfMessages++;
        selected.forEach((item) => {
        if(item === x.id && x.user.id === userInfoAruze?.uid){
          dataList.push(item);
          }
        })
        if(dataList.length === selected.length) {
          setHasWorkToReassign(false);
        }
        if(numberOfMessages === 1) return toastFail('Các công việc đã chọn có công việc đã được gán cho tài khoản này');
      }
    }) : dataRequest.map((x) => {
      if(x.id === selected[0] && x.user.id === userInfoAruze?.uid)
      {
        setHasWorkToReassign(false);
         return toastFail('Công việc đã được gán cho tài khoản này');
      }
    });
    setOpenEdit(true);
  };
  const onClickSaveReAssignment = (data) => {
    setIsClickReassign(true);
    if(hasWorkToReassign === true){
    workActionCreators.workReassign({
      login: userInfoAruze?.login,
      user_id: userInfoAruze?.uid,
      request_id: selected,
      assign_department: userInfoAruze?.department_id,
      comment: data.comment,
    });
  }

  
  };

  const onClickSearch = () => {
    handleGetListTask(filterWork)
  }

  const handleGetListTask = (payload) =>{
    const { request } = searchActionCreators;
   
    if (payload) {
     const { filter_conditions } = payload;

     const key = Object.keys(filter_conditions);

     if (Array.isArray(key) && key.length > 0) {
       const filterEmpty = key.filter((item) => {
         return filter_conditions[item] === '';
       });

       if (filterEmpty.length > 0) {
         filterEmpty.forEach((element) => {
           delete filter_conditions[element];
         });
         const filter = {
           filter_conditions: filter_conditions,
           limit: 20,
           page: payload.page,
           login: userInfoAruze?.info,
           value:payload.value,
         };

         request(filter);
       } else {
        request(payload);
       }
     } else {
      request(payload);
     }
   }
 }

  return (
    <>
      <CommonJobsComponent
        handleChangePagination={null}
        onClickSave={onClickSave}
        paginationReceived={null}
        paginationCreated={null}
        // dataSearch={dataRequest}
        filterWork={filterWork}
        handleChangeFilterWork={handleChangeFilterWork}
        handleCloneWork={handleCloneWork}
        handleSearchDataStaff={handleSearchDataStaff}
        hasAction={true}
        listAction={listAction}
        selected={selected}
        setSelected={setSelected}
        ChangePageDetail={ChangePageDetail}
        onClickSearch={onClickSearch}
      />
      <ReAssignmentHelper
        openDialog={openEdit}
        onCloseDialog={handleCloseReAssignButton}
        onClickSaveReAssignment={onClickSaveReAssignment}
      />
    </>
  );
};

const mapStateToProps = (state) => ({
  dataListReceiveWork: state.work.dataListReceive,
  dataListCreatedWork: state?.work?.dataListCreated,
  dataRequest: state?.search?.dataRequest
});
const mapDispatchToProps = (dispatch) => ({
  workActionCreators: bindActionCreators(workActions, dispatch),
  searchActionCreators: bindActionCreators(requestActions, dispatch),
  personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
  assginCodeActionCreators: bindActionCreators(assginCodeAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(CommonJobs);
