import React,{useEffect,useState} from 'react';
import PageComponent from '@helpers/PageComponent';
import InformationDetail from './InformationDetail';
import CommentComponent from './CommentAndAttachment';
import { Box,Button} from '@material-ui/core';
import { useForm } from 'react-hook-form';
import KeepFileDetail from './KeepFileDetail';
import useStyles from './styles';
import {getUserInfoAruze} from '../../../commons/storage';
import GeneralInformation from './GeneralInfo';
import RefuseApprovedDialog from './RefuseApprovedDialog';
import ConfirmApprovedDialog from './ConfirmApprovedDiaLog';
import {convertModule} from '@commons/utils';
import DetailInformationWork from './DetailInformationWork';
import ValidationProcess from './ValidationProcessComponent';
import {useSelector} from 'react-redux';
import ExportPdfComponent from './ExportPdf';
import { useHistory,useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

function DetailBusinessApproved(props) {
    const {
        onClickSave,processWork,handleActionsWork,
        statusWork,closeDialog, visibleDialog,typeDialog,  
        handleDataComment,onClickUploadComment,
        dataListTask,handleDoneWork,handleCancelWork,handleRejectWork, openDialog
        ,request_id
        
    }= props;
    const {values, errors, handleSubmit,control,
        register,reset, methods, // setValue,
    } = useForm();
    const dataDetailWork = useSelector(state=>state?.work?.dataWorkDetailContent);
    const { id } = useParams()
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const handleEdit = () =>{
        history.push({pathname:PATH_ROUTE.newCreateProfile,state:{id}})
    }
    const dataDetailV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
    const dataParent = useSelector(state=>state?.work?.dataParentDetail);

    function arrayMin(arr) {
        let max_val = arr.reduce(function (p, v) {
          return ( p?.step < v?.step ? p : v );
        });
        return max_val?.step
      }

    const listChildren =  dataParent?.DATA?.children?.length > 0 ? dataParent?.DATA?.children : []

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
            {/* <div style={{width: '98.5%',height:'90vh',display:'flex',justifyContent:'center',flexDirection:'column',margin:15}}>
            <ExportPdfComponent/>
            </div> */}
            <div style={{width: '98.5%',display:'flex',justifyContent:'center',flexDirection:'column',margin:15}}>
                <div className={classes.BoxBodyDetail}>
                    <div style={{display:'flex',flexDirection:'column',width:'68%'}}>
                        <div className={classes.BoxInformationBody}>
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
                            dataDetailV2 && dataDetailV2?.children?.length === 0 && 
                            <div className={classes.BoxInformationBodyNoBorder} >
                            <ValidationProcess
                                handleActionsWork={handleActionsWork}
                                listSubTaskSort={listSubTaskSort}
                                openDialog={openDialog}
                                request_id={request_id}
                            />
                        </div>
                        }
                       
                        <div className={classes.BoxInformationBodyNoBorder} >
                            <GeneralInformation
                            //process : isGetWorkDetail
                                statusWork={statusWork}
                                processWork={processWork}
                            />
                        </div>
                        <div className={classes.BoxInformationBodyNoBorder} >
                            <DetailInformationWork
                            //process : isGetWorkDetail
                            //detail :isWorkDetailContent
                                processWork={processWork}
                                dataDetailWork={dataDetailWork}
                                statusWork={statusWork}
                                dataListTask={_.isEmpty(dataListTask) ? [] : convertModule(dataListTask, 'state')}
                                propsStatus
                            />
                        </div>
                        
                    </div>
                    <Box display='flex' flexDirection='column' width={'30.5%'}>
                        <div className={classes.BoxReceiveBody} style={{marginBottom: 20}}>
                            <KeepFileDetail
                                //process : isGetWorkDetail
                                listFile = {processWork?.list_attachment_url}
                            />
                        </div>
                    </Box>
                </div>
                <div className={classes.BoxBottomDetail}>
                    <CommentComponent
                        dataComment ={processWork?.history || []}
                        handleDataComment={handleDataComment}
                        onClickUploadComment={onClickUploadComment}
                    /> 
                </div>
            </div>
            <RefuseApprovedDialog
                openDialog={visibleDialog && typeDialog=='refuseApproved'}
                onCloseDialog={closeDialog}
                handleCancelWork={handleCancelWork}
                handleRejectWork={handleRejectWork}
            />
            <ConfirmApprovedDialog
                openDialog={visibleDialog && typeDialog=='confirmApproved'}
                onCloseDialog={closeDialog}
                handleDoneWork={handleDoneWork}
            />
           
        </PageComponent> 
    );  
}  

export default DetailBusinessApproved;