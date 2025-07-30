import React, { useState, useEffect } from 'react';
import DetailBusinessValidationComponent from '@components/Admin/DetailBusinessValidationComponent';
import { useHistory, useParams, withRouter } from 'react-router';
import { connect, useSelector } from 'react-redux';
import { bindActionCreators, compose } from 'redux';
import * as getThemeAction from '@actions/theme';
import * as getReasonAction from '@actions/reason';
import * as getCategoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as getfundCenterAction from '@actions/fundCenter';
import * as getCommitmentAction from '@actions/commitment';
import * as workAction from '@actions/work';
import * as uploadFileAction from '@actions/uploadFile';
import * as taskAction from '@actions/task';
import { getUserInfoAruze } from '@commons/storage';
import * as personnelActions from '@actions/personnel';
import * as getListRequestAction from '@actions/configurationTopic';
import * as chatActions from '@actions/chat';
import { PATH_ROUTE } from '@constants/pathRoute';

function DetailBusinessValidationContainer(props) {
  const {
    getConfigInfoActionCreators,
    getThemeActionCreators,
    getCategoryActionCreators,
    getReasonActionCreators,
    getfundCenterActionCreators,
    getCommitmentActionCeators,
    departmentActionCreators,
    workActionCreators,
    topicActionsCreators,
    UploadFileActionCreators,
    taskActionCreators,
    personnelActionsCreators,
  } = props;
  const history = useHistory();
  const { id } = useParams();
  const currentUser = getUserInfoAruze()?.login;
  const userInfoAruze = getUserInfoAruze();
  const userProfile = getUserInfoAruze();
  const statusAction = useSelector((state) => state.work.status);
  const isStatusSuccessReject = useSelector((state) => state.work.status.isRejectWork);
  const isReloadWork = useSelector((state) => state?.work?.status?.isReload);
  //
  const [visibleDialog, setVisibleDialog] = useState(false);
  const [typeDialog, setTypeDialog] = useState('');
  const [currentId, setCurrentId] = useState('');
  //
  const dataDetailApprovedInfo = useSelector((state) => state?.work?.dataDetailApprovedInfo);
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  useEffect(() => {
    if (id) {
      getWorkDetail(+id);
    }
  }, [id]);

  useEffect(()=>{
    if(isReloadWork){
      getWorkDetail(+id);
      handleChangePage()
    }
  },[isReloadWork])

  const handleChangePage = () =>{
    history.push(PATH_ROUTE.budget)
  }

  const getWorkDetail = (request_id) => {
    const { workDetailContent, getWorkDetail, getWorkDetailV2, getDetailApprovedInfo } = workActionCreators;
    workDetailContent({ request_id });
    getWorkDetail({ request_id, type_api: 'web' });
    getDetailApprovedInfo({ request_id });
    getWorkDetailV2({
      login: currentUser,
      id: +request_id,
      org_level: 4, // level phòng ban để group
    });
  };
  useEffect(() => {
    getListDataUnConditioned();
    getListReason();
  }, []);
  const getListDataUnConditioned = () => {
    const { getListFundCenter } = getfundCenterActionCreators;
    const { getListDepartment } = departmentActionCreators;
    const { getListReason } = getReasonActionCreators;
    const { getListCommitment } = getCommitmentActionCeators;
    const payload = {
      login: currentUser,
      limit: 100, // todo next page select
      page: 1,
    };
    getListFundCenter(payload);
    getListReason(payload);
    getListCommitment(payload);
    getListDepartment(payload);
  };
  const getListReason = () => {
    const { actionGetListFundReason } = workActionCreators;
    const payload = {
      login: currentUser,
      page: 1,
      limit: 100,
      filter_condition: {},
    };
    actionGetListFundReason(payload);
  };

  const handleDoneWork = (reason) => {
    const { actionApprovedAll } = workActionCreators;
    actionApprovedAll({
      login: currentUser,
      request_id: +id,
      reason: reason,
    });
  };

  const handleRejectWork = (reason) => {
    const { rejectWorkAction } = workActionCreators;

    rejectWorkAction({
      login: userInfoAruze.login,
      request_id: +id,
      comment: reason.comment,
    });
  };
  useEffect(() => {
    if (statusAction.isActionDoneSuccess) {
      setVisibleDialog(false);
    }
  }, [statusAction]);

  useEffect(() => {
    if (id && dataDetailApprovedInfo?.started && processWork?.flag_approved) {
      const { workStart } = workActionCreators;
      workStart({
        login: currentUser,
        request_ids: [+id],
      });
    }
  }, [dataDetailApprovedInfo, processWork]);

  useEffect(() => {
    const { isWorkStart } = statusAction;
    if (isWorkStart) {
      getWorkDetail(+id);
      closeDialog();
    }
  }, [statusAction]);
  useEffect(() => {
    if (isStatusSuccessReject) {
      handleChangePage();
      getWorkDetail(+id);
      closeDialog();
    }
  }, [isStatusSuccessReject]);

  const handleActionsWork = (key, id) => {
    switch (key) {
      case 'confirmApproved':
      case 'expertise':
        return openDialog(key, id);
      default:
        break;
    }
  };
  const openDialog = (key, id) => {
    setVisibleDialog(true);
    setTypeDialog(key);
    setCurrentId(id);
  };

  const closeDialog = () => {
    setVisibleDialog(false);
    setTypeDialog('');
    setCurrentId('');
  };
  return (
    <DetailBusinessValidationComponent
      handleDoneWork={handleDoneWork}
      handleRejectWork={handleRejectWork}
      handleActionsWork={handleActionsWork}
      visibleDialog={visibleDialog}
      typeDialog={typeDialog}
      closeDialog={closeDialog}
    />
  );
}
const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
  getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
  getThemeActionCreators: bindActionCreators(getThemeAction, dispatch),
  getCategoryActionCreators: bindActionCreators(getCategoryAction, dispatch),
  getReasonActionCreators: bindActionCreators(getReasonAction, dispatch),
  getfundCenterActionCreators: bindActionCreators(getfundCenterAction, dispatch),
  getCommitmentActionCeators: bindActionCreators(getCommitmentAction, dispatch),
  departmentActionCreators: bindActionCreators(departmentAction, dispatch),
  workActionCreators: bindActionCreators(workAction, dispatch),
  UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
  taskActionCreators: bindActionCreators(taskAction, dispatch),
  personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
  topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
  chatActionCreators: bindActionCreators(chatActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(DetailBusinessValidationContainer);
