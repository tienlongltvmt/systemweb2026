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
import { handleDownLoadFile } from '@constants/shared';
import DialogListFile from '@helpers/DialogListFile';
import DOMPurify from 'dompurify';

const ResultDoneComponent = (props) => {
    const { generalInfo,processWork } = props
    const classes = useStyles();
    const [isVisble,setIsVisible] = useState(false)
    const [isLoadMore,setIsLoadMore] = useState(false)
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
     
       handleGetFileAttchment(+id)
       setIsVisible(true)
   }
   useEffect(() => {
    const isButtonView = document.getElementById('loadMore');
    isButtonView.addEventListener('click', () => 
    {
        setIsLoadMore(!isLoadMore)
    });
})
 
    const handleClickFile = (item)=>{
        handleDownLoadFile(item)
    }

   const concatStringByTags = (string,tags)=>{
    const tagLowCase = tags.toLowerCase()
    switch (tagLowCase) {
        case 'p':
        case 'strong':
        case 'em':
        case 'li':
        case 'ul':
        case 'p':
        case 'pre':
            return `${string}</${tagLowCase}>`
    
        default:
            return string;
    }
}

const createMarkup=(string, buttonShow)=> {
    if(string && typeof string === 'string' && string.length>200){
        let stringTmp = string.toString().slice(0,200) + '...' + buttonShow
        var temp = document.createElement("div");
        temp.innerHTML = stringTmp;
        let all = temp.getElementsByTagName("*");
        let tags = [];
        for (var i = 0, max = all.length; i < max; i++) {       
            let tagName = all[i].tagName;
            const indexTags =tags.findIndex(item=>item?.tags==tagName)
            if (indexTags == -1) {
                tags.unshift({
                tags:tagName,
                count:1
                });
            }else{
                tags[indexTags].count +=1 
            }
        }
        tags && tags.length>0 && 
        tags.map(item=>{
        if(Math.floor(item?.count%2)!==0){
           return stringTmp= concatStringByTags(stringTmp,item?.tags)
        }
        })
        return stringTmp   
    }
    return string    
  
 };

 const createMarkupLess = (content) => {
    let stringTmp = content.toString() + 
    '<span id="loadMore" style=\"color:#4c91e1; cursor: pointer\">Thu gọn</span>';
    return stringTmp;

 }

 const request_rich_text = dataDetail?.closed && dataDetail?.waiting_done ?  dataDetail?.wait_done_reason : dataDetail?.done_reason 
   return (
        <Box className={classes.boxExpertise}>
            <Typography className={classes.headingExpertise}>
                Nội dung ý kiến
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
                        generalInfo?.user_avatar_url
                        ? `data:image/jpeg;base64,${generalInfo?.user_avatar_url}`
                        : images?.avatarDefault
                    }
                    />
                    <Typography>{dataDetail.user_name ? dataDetail.user_name : ''}</Typography>
                    <Typography className={classes.textTime}>{convertDatetimeToDateMinutes(dataDetail?.history[0]?.write_date)}</Typography>
                </Box>
                {/* fix bug xss */}
                <Box  className={classes.boxDetail} >
                    <Typography className={classes.textWrap}>
                    {
                    String(request_rich_text) &&    request_rich_text?.length > 200 && !isLoadMore ? 
                        <div>  
                         <div 
                            className={classes?.richText}
                            dangerouslySetInnerHTML={{__html: createMarkup(DOMPurify.sanitize(request_rich_text),
                                 '<span id="loadMore" style=\"color:#4c91e1; cursor: pointer\">Xem thêm</span>')}}
                        />
                          
                        </div>
                        : isLoadMore && request_rich_text?.length > 200? (
                            <Typography className={classes.subText}>
                           
                             <div  
                             className={classes?.richText}
                             dangerouslySetInnerHTML={
                                 {__html: DOMPurify.sanitize(request_rich_text)}} 
                                 style={{marginBottom:10}}
                                 >
                            </div>
                               
                            </Typography>
                          ) : String(request_rich_text) !== '' ? 
                            <div  className={classes?.richText} dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(request_rich_text)}} style={{marginBottom:10}}/>
                             : ''
                    }
                    </Typography>
                </Box>
                {
                  dataDetail  && dataDetail?.list_attachment_url  && dataDetail?.list_attachment_url.length > 0 &&
                    <Box  className={classes.boxDetail} >
                    <img src={icons.iconFileModal} alt ="" className={classes.uploadFileImage}/>
                    <Typography className={classes.textFile} onClick={onClickShowListFile}>
                        Xem file đính kèm
                    </Typography>
                    </Box>
                }
                       <DialogListFile
                        openDialog={isVisble}
                        onCloseDialog={onClose}
                        loading={isLoading}
                        handleClickFile={handleClickFile}
                        files={files}
                    />
                </Box>
        </Box>
    )
}

export default memo(ResultDoneComponent)
