import React,{memo, useEffect,useState} from 'react';
import { useForm } from 'react-hook-form';
import { Box,Button} from '@material-ui/core';
import * as workActions from '@actions/work';
import useStyles from './styles';
import PageComponent from '@helpers/PageComponent';
import InformationDetail from './InformationDetail';
import StatusWork from './StatusWork';
import CommentComponent from './CommentAndAttachment';
import GroupChatComponent from './GroupChat';
import ChatComponent from './ChatComponent';
import ActionDetailBusiness from './ActionDetailBusiness';
import RequirementDetailBusiness from './RequimentDetailBusiness';
import ResultDetailBusiness from './ResultDetailBussines';
import KeepFileDetail from './KeepFileDetail';
import GroupChannelRocketComponent from './GroupChannelRocket';
import GeneralInformation from './GeneralInfo';
import DetailSLA from './DetailSLA';
import {
    LoadingHelper,
  } from "@helpers/index";

import { stateTask } from '@constants/utils'

import {getUserInfoAruze} from '../../../commons/storage';
import {checkUserCreateCanChangeDeadlineTask, convertModule,isTop3TimeStamp} from '@commons/utils';
import {
    RefuseWorkDialog,ReAssignmentDialog,
    InviteRatingDialog,
    UpdateWorkDialog,CreateGroupChatDialog,
    WorkRateDialog,ApproveSLADialog,
    ChangeTimeWorkComplete,
    ExpertiseDialog,RefuseConfirmationDialog
} from '@helpers/CommonDialog/index';
import { useDispatch, useSelector } from 'react-redux';
import {images} from '@assets';
import ExpertiseComponent from './ExpertiseComponent';
import { useHistory,useParams } from 'react-router';
import ExportPdfComponent from './ExportPdf';
import DoneDialogComponent from './DoneDialogComponent';
import ResultDoneComponent from './ResultDoneComponent';
import DetailInfo from './DetailInfo';
import ValidationProcessComponent from './ValidationProcessComponent';

function DetailBusiness(props) {
    const {
        handleShowChat,handleCloseChat,
        onClickSave,dataDetailWork, detailWorkV2, processWork,handleActionsWork,
        visibleDialog,typeDialog,closeDialog,onClickSaveRefuse,
        onClickSaveReAssignment,onSearchUser,getDataDeliverable,
        deliverableItem, onClickUpdateWork, handleChangeFileUpdateWork,
        statusWork,onClickWorkRate,submitChangeSLA,InfoSLA,
        handleDataComment,onClickUploadComment,dataComment,handleCheckFileMax,
        handleCheckTypeSupported,handleChangefileRejections,
        onClickSendMessage,fetchListMember,dataListTaskByRequestId,
        fetchListFileShared,listChannelSelected, dataListTask,isReload,
        handleUpdateWorkList,onClickSearchStaff,inviteMember,
        request_id,createGroupChat,handleValidationWork,handleRefuseDoneWork,
        handleChangeDataWorkList,dataRequire,handleChangeCreateSubtask,handleDownloadFile,
        createChannelRocket,typeRocket,searchMemberRocket,txtMaxFile,handleRejectWork,
        setDepartment,department,convertDepartmentList,isVisibleDone,closeDoneDialog,
        handleCompleteWork,handleDoneWork, typeDetail
    }= props;
    const {values, errors, handleSubmit,control,
        register,reset, methods, // setValue,
    } = useForm();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const isCallingStatus = useSelector(state=>state.work.status.isCalling)
    const listChannelsSelected = useSelector(state=>state?.chat?.listChannelsSelected);
    const dataDetail = useSelector(state=>state?.work?.dataWorkDetailV2);

    const dataChild = useSelector(state=>state?.work?.dataWorkDetailV2);
    const dataParent = useSelector(state=>state?.work?.dataParentDetail);
    const dataDetailApprovedInfo =   dataParent?.DATA?.children?.length > 0  ? dataParent.DATA : dataChild

    function arrayMin(arr) {
        let max_val = arr.reduce(function (p, v) {
          return ( p?.step < v?.step ? p : v );
        });
        return max_val?.step
      }

    const listChildren =  dataDetailApprovedInfo?.children?.length > 0 ? dataDetailApprovedInfo?.children : []

    const listSubTask = Array.isArray(listChildren) ? listChildren?.map(item => {
        return { name: item.department_name, listSubTask: item.subtask, step: arrayMin(item.subtask) ,org_level:item?.org_level}
    })
    : listChildren ? Object.keys(listChildren).map((key) => {
           return {name: key, listSubTask: listChildren[key]}
    }) : [];

    const listSubTaskSort = listSubTask.sort((a, b) => a.step - b.step);
    return (
        <PageComponent 
        >   
            <div style={{width: '98.5%',display:'flex',justifyContent:'center',flexDirection:'column',margin:15}}>
                <div className={classes.BoxBodyDetail}>
                    <div className={classes.boxLeft}>
                        <div className={classes.BoxInformationBody}>
                            <LoadingHelper
                            openDialog={isCallingStatus}
                            />
                            <InformationDetail 
                            //process : isGetWorkDetail
                            //detail :isWorkDetailContent
                                processWork={processWork}
                                dataDetailWork={dataDetailWork}
                                statusWork={statusWork}
                                dataListTask={_.isEmpty(dataListTask) ? [] : convertModule(dataListTask, 'state')}
                                propsStatus
                            />
                        </div>
                        {
                            !_.isEmpty(InfoSLA) && processWork?.created_by_id &&
                            <div className={classes.BoxInformationBodyNoBorder} >
                                <DetailSLA
                                    InfoSLA={InfoSLA}
                                    submitChangeSLA={submitChangeSLA}
                                    isShowActions={ processWork?.created_by_id == userInfo?.uid }
                                />
                            </div>
                        }
                        {
                            dataDetail?.parent_id && dataDetail?.parent_id?.id &&
                            <div className={classes.BoxInformationBodyNoBorder} >
                            <ValidationProcessComponent  handleActionsWork={handleActionsWork} listSubTaskSort={listSubTaskSort}/>
                           </div>
                        }
                        <div className={classes.BoxInformationBodyNoBorder} >
                            <GeneralInformation
                            //process : isGetWorkDetail
                                statusWork={statusWork}
                                processWork={processWork}
                                handleActionsWork={handleActionsWork}/>
                        </div>
                        <div className={classes.BoxInformationBodyNoBorder} >
                           <DetailInfo
                           processWork={processWork}
                           dataDetailWork={dataDetailWork}
                           statusWork={statusWork}
                           dataListTask={_.isEmpty(dataListTask) ? [] : convertModule(dataListTask, 'state')}
                           propsStatus
                           />
                        </div>
                       {
                        processWork &&  processWork.flag_validation &&  processWork.done_reason === ''?
                           <div className={classes.BoxInformationBodyNoBorder} style={{paddingTop:0}}>
                            <ExpertiseComponent
                            //process : isGetWorkDetail
                                statusWork={statusWork}
                                processWork={processWork}
                                handleActionsWork={handleActionsWork}
                                generalInfo = {dataDetailWork?.general_info}
                                />
                        </div> : null
                       }
                       {
                         processWork && processWork.parent_info && processWork?.closed &&  processWork.done_reason !== ''?
                           <div className={classes.BoxInformationBodyNoBorder} style={{paddingTop:0}}>
                            <ResultDoneComponent
                            //process : isGetWorkDetail
                                statusWork={statusWork}
                                processWork={processWork}
                                handleActionsWork={handleActionsWork}
                                generalInfo = {dataDetailWork?.general_info}
                        />
                        </div> : null
                       }
                        {
                            dataRequire && Array.isArray(dataRequire) &&
                            dataRequire.length>0 && 
                            
                            <div className={classes.BoxInformationBodyNoBorder} >
                                <RequirementDetailBusiness 
                                    //process : isGetWorkDetail
                                    handleChangeDataWorkList={handleChangeDataWorkList}
                                    dataRequirement = {dataRequire || []}/>
                            </div>
                        }
                        {
                            processWork?.deliverables && Array.isArray(processWork?.deliverables) 
                            && processWork?.deliverables.length>0 &&
                            <div className={classes.BoxInformationBodyNoBorder} >
                                <ResultDetailBusiness
                                    //process : isGetWorkDetail
                                    dataDeliverables={processWork?.deliverables || []}
                                    handleActionsWork={handleActionsWork}
                                    getDataDeliverable={getDataDeliverable}
                                    handleDownloadFile={handleDownloadFile}
                                />
                            </div> 
                        }
                     {
                           dataDetail?.parent_id && !dataDetail?.parent_id?.id && 
                          <div className={classes.BoxInformationBodyNoBorder}>
                          <ActionDetailBusiness 
                          //process : isGetWorkDetail
                              user_id={userInfo?.uid}
                              subTaskWork={processWork?.subtask}
                              handleChangeCreateSubtask={handleChangeCreateSubtask}
                              detailWorkV2={detailWorkV2}
                              listSubTaskSort={listSubTaskSort}
                              />
                              
                          </div> 
                     }
                       
                    {
                        dataDetail.type === 'cms' &&
                        <div className={classes.BoxInformationBodyNoBorder}>
                                    <ExportPdfComponent listSubTaskSort={listSubTaskSort}/>                                
                        </div>
                    }
                       
                    </div>
                    <Box className={classes.boxRight}>
                        <div className={classes.BoxReceiveBody} style={{marginBottom: 20,paddingTop:10}}>
                            <StatusWork 
                                //process : isGetWorkDetail
                                //detail :isWorkDetailContent
                                statusWork={statusWork}
                                generalInfo = {dataDetailWork?.general_info}
                                processWork={processWork}
                                handleActionsWork={handleActionsWork}/>
                        </div>
                        <div className={classes.BoxReceiveBody} style={{marginBottom: 20}}>
                            <KeepFileDetail
                                //process : isGetWorkDetail
                                listFile = {processWork?.list_attachment_url && processWork?.parent_attachment_file ?  processWork?.parent_attachment_file : processWork?.list_attachment_url }
                                handleDownloadFile={handleDownloadFile}
                            />
                        </div>
                        <div className={classes.BoxReceiveBody}>
                            <GroupChannelRocketComponent
                            user_id={userInfo?.uid}
                            handleShowChat={handleShowChat}
                            onClickSearchStaff={onClickSearchStaff}
                            createGroupChat={createGroupChat}
                             />
                        </div>
                    </Box>
                </div>
                <div className={classes.BoxBottomDetail}>
                    <CommentComponent
                        stateComment={dataComment}
                        isReload={isReload}
                        handleCheckFileMax={handleCheckFileMax}
                        handleCheckTypeSupported={handleCheckTypeSupported}
                        txtMaxFile={txtMaxFile}
                        handleChangefileRejections={handleChangefileRejections}
                        dataComment ={processWork?.history || []}
                        handleDataComment={handleDataComment}
                        onClickUploadComment={onClickUploadComment}
                        handleDownloadFile={handleDownloadFile}
                    /> 
                </div>
            </div>
            <div>
            <RefuseWorkDialog // tuchoi cong viec 
                openDialog={visibleDialog && typeDialog=='refuse'}
                onClickSaveRefuse={onClickSaveRefuse}
                onCloseDialog={closeDialog}
                handleRejectWork={handleRejectWork}
            />
            {
                processWork.state !== 'Hủy'&&
                <ReAssignmentDialog // phan cong lại 
                openDialog={visibleDialog && typeDialog=='reassignment'}
                onClickSaveReAssignment={onClickSaveReAssignment}
                onCloseDialog={closeDialog}
                onSearchUser={onSearchUser}
            />
            }
            <WorkRateDialog // danh gia 
                openDialog={visibleDialog && (typeDialog=='rating' || typeDialog=='confirmCompleted')}
                onClickWorkRate={onClickWorkRate}
                onCloseDialog={closeDialog}
                request_id={request_id}
                onClickLeft={()=>handleActionsWork('inviteRate')}
                convertDepartmentList={convertDepartmentList}
                setDepartment={setDepartment}
                department={department}
                typeDialog={typeDialog}
            />
            {
                processWork?.created_by_id === userInfo?.uid ? (
                detailWorkV2?.children?.length < 1 && !detailWorkV2?.parent_id?.id //khong co subtask or wf
                && checkUserCreateCanChangeDeadlineTask(processWork?.type) 
                && processWork?.state !== stateTask[0]? 
                <ChangeTimeWorkComplete // thay doi thoi gian hoan thanh
                    titleDialog="Điều chỉnh SLA"
                    openDialog={visibleDialog && typeDialog=='approveSLA'}
                    onCloseDialog={closeDialog}
                    dataWork={processWork}
                    request_id={request_id}
                    InfoSLA={{
                        old_deadline_date:processWork?.deadline_date
                    }}
                    type="update"
                /> :
                <ChangeTimeWorkComplete // thay doi thoi gian hoan thanh
                    titleDialog="Điều chỉnh SLA"
                    openDialog={visibleDialog && typeDialog=='approveSLA'}
                    onCloseDialog={closeDialog}
                    dataWork={processWork}
                    request_id={request_id}
                    InfoSLA={{
                        old_deadline_date:processWork?.deadline_date
                    }}
                    type="update"
                    isDisable={true}
                />
                ) : (
                    <ChangeTimeWorkComplete // de xuat thay doi thoi gian hoan thanh
                        titleDialog="Thay đổi thời gian hoàn thành"
                        openDialog={visibleDialog && typeDialog=='changeTimeComplete'}
                        onCloseDialog={closeDialog}
                        dataWork={processWork}
                        request_id={request_id}
                        InfoSLA={{
                            old_deadline_date:processWork?.deadline_date
                        }}
                        type="propose"
                    />
                )
            }
            <InviteRatingDialog // moi danh giá 
                openDialog={visibleDialog && typeDialog=='inviteRate'}
                onCloseDialog={closeDialog}
                request_id={request_id}
            />
            <UpdateWorkDialog // cap nhat cong viec
                openDialog={visibleDialog && typeDialog=='updateResult'}
                onCloseDialog={closeDialog}
                deliverabelItem={deliverableItem}
                onClickUpdateWork={onClickUpdateWork}
                handleChangeFileUpdateWork={handleChangeFileUpdateWork}
            />
            <ExpertiseDialog
                openDialog={visibleDialog && typeDialog=='expertise'}
                onCloseDialog={closeDialog}
                handleValidationWork={handleValidationWork}
            />
            <RefuseConfirmationDialog
                openDialog={visibleDialog && typeDialog=='refuseCompleted'}
                onCloseDialog={closeDialog}
                handleRefuseDoneWork={handleRefuseDoneWork}
            />
             <DoneDialogComponent
                openDialog={isVisibleDone}
                onCloseDialog={closeDoneDialog}
                handleCompleteWork={handleCompleteWork}
                typeDialog={typeDialog}
                handleDoneWork={handleDoneWork}
            />
            </div>
        </PageComponent> 
    );  
}  

export default memo(DetailBusiness);