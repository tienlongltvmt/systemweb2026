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
import ViewFlowProcess from "@components/Jobs/Detail/DialogHandle/ViewFlowProcess";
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
    dataPayload,
    closeDialogProcess
  } = props;
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const { id } = useParams();
  const userInfo = getUserInfoAruze();

  return (
    <div>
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

      {processWork?.created_by_id === userInfo?.uid ? (
        processWork?.subtask.length < 1 &&
        checkUserCreateCanChangeDeadlineTask(processWork?.type) &&
        processWork?.state !== stateTask[0] ? (
          <ChangeTimeWorkComplete // thay doi thoi gian hoan thanh
            titleDialog="Điều chỉnh SLA"
            openDialog={visibleDialog && typeDialog == "approveSLA"}
            onCloseDialog={closeDialog}
            dataWork={processWork}
            request_id={id}
            InfoSLA={{
              old_deadline_date: processWork?.deadline_date,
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
          dataWork={processWork}
          request_id={id}
          InfoSLA={{
            old_deadline_date: processWork?.deadline_date,
          }}
          type="propose"
        />
      )}
      {typeDialog == "invite_rating" && (
        <InviteRatingDialog // moi danh giá
          openDialog={visibleDialog}
          onCloseDialog={closeDialog}
          request_id={+id}
        />
      )}
      {typeDialog == "action_cancel" && (
        <CancelDialogComponent
          openDialog={visibleDialog}
          closeDialog={closeDialog}
          typeDialog={typeDialog}
          id={+id}
          processWork={processWork}
        />
      )}

      {typeDialog == "action_done" &&
        (processWork.last_approval_request === false || processWork.active_to_noti) && (
          <ApproveWorkDialogComponent
            openDialog={visibleDialog}
            closeDialog={closeDialog}
            typeDialog={typeDialog}
            id={+id}
          />
        )}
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
          processWork={processWork}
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
      {typeDialog == "action_done" &&
        processWork.last_approval_request === true && !processWork.active_to_noti && (
          <ApproveAllDiaLogComponent
            openDialog={visibleDialog}
            closeDialog={closeDialog}
            typeDialog={typeDialog}
            id={+id}
          />
      )}
      {typeDialog == "viewFlow" && (
          <ViewFlowProcess
            openDialog={visibleDialog}
            closeDialog={closeDialogProcess}
            typeDialog={typeDialog}
            dataPayload={dataPayload}
          />
      )}
    </div>
  );
};

export default memo(DiaLogHandle);
