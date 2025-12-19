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
import { handleDownLoadFile ,convertTimeStampUTCToLocal, getAvatarUrl} from '@constants/shared';
import DialogListFile from '@helpers/DialogListFile';
import moment from 'moment';
import ItemRichText from './ItemRichText';
import * as _ from 'lodash';

const ResultDoneComponent = (props) => {
    const { processWork,isParent ,handleDownloadFile } = props
    const classes = useStyles();
    const [isVisble,setIsVisible] = useState(false)
    const dispatch = useDispatch()
    const { id } = useParams();
    const files = useSelector(state=>state?.work?.listFileDone);
    const [isLoading,setIsLoading] = useState(false)
    const statusGetFiles = useSelector(state=>state?.work?.status.isGetListFile);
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
        handleDownloadFile(item.id)
    }
    const { reason = '' , attachments = [] , actual_completion_date = '' , type = {} ,user_id ={}} = processWork
    const { avatar = '' , name = '' ,position = { } }  = user_id
 
 return (
        <Box className={classes.boxExpertise}>
            <Typography className={classes.headingExpertise}>
                <img src={icons.iconEditApprove}/>
            {
                'Nội dung phê duyệt'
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
                        avatar && avatar !== ''
                        ? getAvatarUrl(user_id)
                        : images?.avatarDefault
                    }
                    />
                   <div>
                       <Typography>{name}</Typography>
                       <div className={classes.divDepartmentTime}> 
                         <Typography className={classes.textTime}>{position && position?.name !== ' ' ? position?.name : ''}</Typography>
                         {position &&  actual_completion_date ? '-' : ''}
                         <Typography className={`text-time ${classes.textTime}`}>{ actual_completion_date !== '' ?convertTimeStampUTCToLocal(actual_completion_date) : ''}</Typography>
                       </div>
                   </div>
                </Box>
                <ItemRichText text={reason}/>
                {
                  attachments?.length > 0 &&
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
