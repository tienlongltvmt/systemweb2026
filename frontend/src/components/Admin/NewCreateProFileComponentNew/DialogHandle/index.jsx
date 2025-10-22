import {
  ApproveSLADialog,
  ChangeTimeWorkComplete,
  InviteRatingDialog,
  WorkRateDialog,
} from "@helpers/CommonDialog";
import React, { memo } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import { getUserInfoAruze } from "@commons/storage";
import { checkUserCreateCanChangeDeadlineTask } from "@commons/utils";
import { stateTask } from "@constants/utils";
import CancelDialogComponent from "./CancelDialogComponent";
import WarningDialogSLA from "./WarningDialogSLA";
import ApproveWorkDialogComponent from "./ApproveWorkDialogComponent";
import RejectDoneDialogComponent from "./RejectDoneDialogComponent";
import ReassignDialogComponent from "./ReassignDialogComponent";
import ConfirmApprovedDiaLog from "@components/Admin/DetailBusinessApproved/ConfirmApprovedDiaLog";
import ConfirmDoneDiaLogComponent from './ConfirmDoneDiaLogComponent';
import DoneWorkDialogComponent from "./DoneWorkDialogComponent";
import RefuseWorkDialogComponent from "./RefuseWorkDialogComponent";
import RejectDialogComponent from "./RejectDialogComponent";
import WaitDoneDialogComponent from "./WaitDoneDialogComponent";
import ApproveAllDiaLogComponent from "./ApproveAllDiaLogComponent";
import RejectApproveDialogComponent from "./RejectApproveDialogComponent";
import ApprovedChangeSLAComponent from "./ApprovedChangeSLAComponent";
import ChangeSLADialogComponent from "./ChangeSLADialogComponent";
import RejectChangeSLAComponent from "./RejectChangeSLAComponent";
import InviteRatingDialogComponent from "./InviteRatingDialogComponent";
import NotiSuccessSendRequest from "./NotiSuccessSendRequest";
const DiaLogHandle = (props) => {
  const {
    handleActionsWork,
    visibleDialog,
    typeDialog,
    closeDialog,
    onClickWorkRate,
    submitChangeSLA,
    InfoSLA,
    setDepartment,
    department,
    convertDepartmentList,
    idSLA
  } = props;
  const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
  const {DATA = {}} = dataWorkDetailNewV2;
  const { DATA : dataNew ={} } = DATA;
  const { id } = useParams();
  const userInfo = getUserInfoAruze();
  return (
    <div>
      {
        typeDialog === 'confirm_start_request' &&
        <WarningDialogSLA
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
          dataNew={dataNew}
        />
      }
      {(typeDialog == "personal_reviews" ||
        typeDialog == "department_reviews") && (
        <WorkRateDialog // danh gia
          openDialog={visibleDialog}
          onClickWorkRate={onClickWorkRate}
          onCloseDialog={closeDialog}
          request_id={id}
          onClickLeft={() => handleActionsWork("invite_reviews")}
          convertDepartmentList={convertDepartmentList}
          setDepartment={setDepartment}
          department={department}
          typeDialog={typeDialog}
        />
      )}

      {dataNew?.created_by_id === userInfo?.uid ? (
        dataNew?.subtask.length < 1 &&
        checkUserCreateCanChangeDeadlineTask(dataNew?.type) &&
        dataNew?.state !== stateTask[0] ? (
          <ChangeTimeWorkComplete // thay doi thoi gian hoan thanh
            titleDialog="Điều chỉnh SLA"
            openDialog={visibleDialog && typeDialog == "approveSLA"}
            onCloseDialog={closeDialog}
            dataWork={dataNew}
            request_id={id}
            InfoSLA={{
              old_deadline_date: dataNew?.deadline_date,
            }}
            type="update"
          />
        ) : (
          <ApproveSLADialog // duyet SLA cong viec
            openDialog={visibleDialog && typeDialog == "approveSLA"}
            submitChangeSLA={submitChangeSLA}
            onCloseDialog={closeDialog}
            InfoSLA={InfoSLA}
          />
        )
      ) : (
        <ChangeTimeWorkComplete // de xuat thay doi thoi gian hoan thanh
          titleDialog="Thay đổi thời gian hoàn thành"
          openDialog={visibleDialog && typeDialog === "changeTimeComplete"}
          onCloseDialog={closeDialog}
          dataWork={dataNew}
          request_id={id}
          InfoSLA={{
            old_deadline_date: dataNew?.deadline_date,
          }}
          type="propose"
        />
      )}
      {typeDialog == "invite_rating" && (
        <InviteRatingDialogComponent // moi danh giá
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
          dataNew={dataNew}
        />
      )}
      {typeDialog == "action_cancel" && (
        <CancelDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
          dataNew={dataNew}
        />
      )}

      {typeDialog == "action_done" &&
          <ApproveWorkDialogComponent
            openDialog={visibleDialog}
            closeDialog={closeDialog}
            typeDialog={typeDialog}
            id={+id}
          />
      }
      {(typeDialog == "action_refuse") && (
        <RefuseWorkDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
        />
      )}
      {typeDialog == "action_reassign" && (
        <ReassignDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          dataNew={dataNew}
          id={+id}
        />
      )}
      {typeDialog == "confirm_done" && (
        <ConfirmDoneDiaLogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
        />
      )}

      {typeDialog == "action_execute_done" && (
        <DoneWorkDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
        />
      )}
      {typeDialog == "reject_done" && (
        <RejectDoneDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
        />
      )}

      {typeDialog == "action_reject" && (
        <RejectDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
        />
      )}
      {typeDialog == "action_reject_approve" && (
        <RejectApproveDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
        />
      )}
      {typeDialog == "action_wait_done" && (
        <WaitDoneDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
        />
      )}
      {typeDialog == "action_change_approve_SLA" && (
        <ApprovedChangeSLAComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
          dataNew={dataNew}
          idSLA={idSLA}
          />
      )}

      {typeDialog == "action_change_reject_SLA" && (
        <RejectChangeSLAComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
          dataNew={dataNew}
          idSLA={idSLA}
        />
      )}

      {typeDialog == "adjust_sla" && (
        <ChangeSLADialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          dataNew={dataNew}
          id={+id}
        />
      )}
      {/* {typeDialog == "action_done" &&
        dataNew?.last_approval_request === true && (
          <ApproveAllDiaLogComponent
            openDialog={visibleDialog}
            closeDialog={closeDialog}
            typeDialog={typeDialog}
            id={+id}
          />
        )} */}
        {/* {
          typeDialog === 'not_workflow_start_request' && 
          <NotiSuccessSendRequest
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          dataNew={dataNew}
          id={+id}
          />
        } */}
        
    </div>
  );
};

export default memo(DiaLogHandle);
