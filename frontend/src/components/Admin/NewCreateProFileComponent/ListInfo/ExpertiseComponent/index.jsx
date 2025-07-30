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
import DOMPurify from 'dompurify';

const ExpertiseComponent = (props) => {
    const { generalInfo } = props
    const classes = useStyles();
    const [isVisble,setIsVisible] = useState(false)
    const [isLoadMore,setIsLoadMore] = useState(false)
    const dispatch = useDispatch()
    const { id } = useParams();
    const files = useSelector(state=>state?.work?.listFiles);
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
        dispatch(workActions.getAttchmentFiles(data))
    }


   const onClickShowListFile = () =>{
     
       handleGetFileAttchment(+id)
       setIsVisible(true)
   }
   const handleToggle = () =>{
        setIsLoadMore(!isLoadMore)
     };
    const handleClickFile = (item)=>{
        handleDownLoadFile(item)
    }
   const renderContent = () =>{
       return (
        <>
            <div className={classes.listFileModal}>
                {
                 Array.isArray(files) && files.length > 0 ? files.map((e)=>{
                        return(
                            <div className={classes.list}>
                          <div className={classes.groupList}>
                          <img src={iconAttachActive} className={classes.iconFile}/>
                          <Typography noWrap className={classes.textFileModal}>{e?.file_name ? e.file_name : ''}</Typography>
                          </div>
                          <div className={classes.groupList}>
                            <img src={iconDownloadFile} className={classes.iconFile} onClick={()=>handleClickFile(e)}/>
                          </div>
                            </div>
                        )
                    }): <div style={{marginTop:24,display:'flex',justifyContent:'center',alignItems:'center'}}>
                        Không có file đính kèm
                        </div>
                }
            </div>       
        </>
       )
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

const createMarkup=(string)=> {
    if(string && typeof string === 'string' && string.length>200){
        let stringTmp = string.toString().slice(0,200) + '...'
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
        return {
            __html: stringTmp   
     };
    }
    return {
           __html: string    
    };
 };

 const contentText = DOMPurify.sanitize(dataDetail?.reason);

   return (
       <>
          {
      !dataDetail?.flag_refuse && dataDetail?.flag_validation ?   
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
                <Box  className={classes.boxDetail} >
                    <Typography className={classes.textWrap}>
                    {
                    String(dataDetail?.reason) &&    dataDetail?.reason?.length > 200 && !isLoadMore ? 
                        <>
                         <div 
                            className={classes?.richText}
                            dangerouslySetInnerHTML={createMarkup(DOMPurify.sanitize(contentText))}
                        />
                            <span className={classes.oneMore} onClick={() => handleToggle()}>
                            Xem Thêm
                            </span> 
                        </>
                        : isLoadMore && dataDetail?.reason?.length > 200? (
                            <Typography className={classes.subText}>
                           
                             <div  className={classes?.richText} dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(contentText)}} style={{marginBottom:10}}></div>
                              <span className={classes.oneMore} onClick={() => handleToggle()}>
                                Thu gọn
                              </span>
                            </Typography>
                          ) : String(dataDetail?.reason) !== '' ? 
                            <div  className={classes?.richText} dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(contentText)}} style={{marginBottom:10}}/>
                             : null
                    }
                    </Typography>
                </Box>
                <Box  className={classes.boxDetail} >
                    <img src={icons.iconFileModal} alt ="" className={classes.uploadFileImage}/>
                    <Typography className={classes.textFile} onClick={onClickShowListFile}>
                        Xem file đính kèm
                    </Typography>
                </Box>
                    <DialogComponent
                    openDialog={isVisble}
                    onCloseDialog={onClose}
                    dialogTitle="Danh sách File đính kèm"
                    children={renderContent()}
                    actionBottom={false}
                    width={445}
                    height={300}
                    loading={isLoading}
                    />
                </Box>
        </Box>
        : null 
    }
       </>
    )
}

export default memo(ExpertiseComponent)

const listfile = [ "anhtudeptrai.png","anhthaideptrai.xls","anhbaodeptrai.pdf"]
