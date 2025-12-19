import icons from '@assets/icon';
import images from '@assets/images';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import { Box, Typography } from '@material-ui/core';
import React,{memo, useEffect, useState} from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import useStyles from './styles';
import {getUserInfoAruze} from '@commons/storage';
import * as workActions from '@services/actions/work';
import { convertDatetimeToDateMinutes } from '@commons/utils';
import DialogComponent from '@helpers/DialogComponent';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import { handleDownLoadFile ,convertTimeStampUTCToLocal} from '@constants/shared';
import DialogListFile from '@helpers/DialogListFile';
import moment from 'moment';
import ItemRichText from './ItemRichText';

const ResultDoneComponent = (props) => {
    const { generalInfo,processWork,isParent ,userAvatar} = props
    const classes = useStyles();
    const [isVisble,setIsVisible] = useState(false)
    const dispatch = useDispatch()
    const { id } = useParams();
    const files = useSelector(state=>state?.work?.listFileDone);
    const [isLoading,setIsLoading] = useState(false)
    const statusGetFiles = useSelector(state=>state?.work?.status.isGetListFile);
    const dataDetail = useSelector(s=>s.work.dataWorkDetail)
    useEffect(()=>{
        if(statusGetFiles){
            const timeOutId = setTimeout(()=>{
                setIsLoading(false)
            },1000)
            return () => clearTimeout(timeOutId)
        }
    },[statusGetFiles])
    const onClose  = () =>{
        setIsVisible(false)
        dispatch(workActions.actionResetFile())
    }

    const handleGetFileAttchment = (payload) =>{
        setIsLoading(true)
        const data = {
            login :getUserInfoAruze().login,
            request_id:payload
        }
        dispatch(workActions.actionGetListFileAttchmentDone(data))
    }

   const onClickShowListFile = () =>{
     
       handleGetFileAttchment(isParent? +processWork?.id : +id)
       setIsVisible(true)
   }
 
    const handleClickFile = (item)=>{
        handleDownLoadFile(item)
    }



 const data = isParent ? processWork  : dataDetail

 const request_rich_text =  data?.closed && data?.waiting_done ?  data?.wait_done_reason : data?.done_reason 

 const isFileParent = processWork && processWork.done_approve_attachment_ids && processWork?.done_approve_attachment_ids.length > 0 ? true : false;
 const isFileLastApprove =  dataDetail  && dataDetail?.list_attachment_url  && dataDetail?.list_attachment_url.length > 0 ? true : false
 const isHaveFile = isParent ?  isFileParent : isFileLastApprove

 const nameAprroved = dataDetail.user_name ? dataDetail.user_name : ''
 const nameLastApprovedInParent  = processWork && processWork?.user &&  processWork?.user?.name ? processWork?.user?.name : ''
 const userName = isParent ? nameLastApprovedInParent : nameAprroved
 return (
        <Box className={classes.boxExpertise}>
            <Typography className={classes.headingExpertise}>
                <img src={icons.iconEditApprove}/>
            {
                processWork.type !== 'cms' && processWork.workflow === true ? 'y_kien_thuc_hien':'Nội dung phê duyệt'
            }
            </Typography>
                <Box className={classes.boxUserInfo}>
                <Box  className={classes.boxDetail} >
                    <img
                    style={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                    }}
                    src={
                        userAvatar
                        ? `data:image/jpeg;base64,${userAvatar}`
                        : images?.avatarDefault
                    }
                    />
                    <Typography>{userName}</Typography>
                    <Typography className={`text-time ${classes.textTime}`}>{ processWork && processWork?.actual_completion_date ? convertTimeStampUTCToLocal(processWork.actual_completion_date) : ''}</Typography>
                </Box>
                <ItemRichText text={request_rich_text}/>
                {
                  isHaveFile &&
                  <Box  className={classes.boxDetail} style={{justifyContent:'flex-end'}}>
                    <img src={icons.iconFileModal} alt ="" className={classes.uploadFileImage}/>
                    <Typography className={classes.textFile} onClick={onClickShowListFile}>
                        Xem Tệp đính kèm
                    </Typography>
                    </Box>
                }
                       <DialogListFile
                        openDialog={isVisble}
                        onCloseDialog={onClose}
                        loading={isLoading}
                        handleClickFile={handleClickFile}
                        files={files}
                        isPreview={true}
                    />
                </Box>
        </Box>
    )
}

export default memo(ResultDoneComponent)
