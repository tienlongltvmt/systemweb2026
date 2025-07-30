import { Box, Button, FormHelperText, Typography } from '@material-ui/core';
import React, { memo, useState,useEffect, useCallback ,useRef} from 'react';
import { UploadFileHelper } from '@helpers/';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import {  useParams } from 'react-router';
import {downloadFileRequest }from '@services/apis/work';
import { useSelector } from 'react-redux';
import { convertDateStringToLocal , handlePreviewFile } from '@constants/shared';
import iconFile from '@assets/icon/typeFiles/file.png';
import iconExcelFile from '@assets/icon/typeFiles/excel.svg';
import iconDocxFile from '@assets/icon/typeFiles/docx.svg';
import iconPdfFile from '@assets/icon/typeFiles/pdf.svg';
import iconPPFile from '@assets/icon/typeFiles/powerpoint.svg';
import { ItemFileError } from '@components/Admin/NewCreateProject/ListInfoProject/UploadFile';

const UploadFileCustom = (props) => {
  const { setChangeDataCustom, isDisabled, listAttachments, setListAttachments,data,setDataForEdit,dataForEdit ,errors , setValue } = props;
  const {attachments = []} = dataForEdit;
  const userInfo = getUserInfoAruze();
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const uploadFile = useSelector((state) => state?.uploadFile);
  const classes = useStyles();
  // const userInfo = getUserInfoAruze();
  // const [files, setFiles] = useState([]);
  const [fileErrors, setFileErrors] = useState([]);
  // const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  // const dataParent = useSelector((state) => state?.work?.dataParentDetail);
  // const API_END_POINT = process.env.URL_API.substring(
  //   0,
  //   process.env.URL_API.length - 3
  // );
  const { id : requestId } = useParams()
  const uploadFileRef = useRef();

  useEffect(()=>{
    // handle reset exist file when upload err
    if(uploadFile.errors || (isDisabled && listAttachments && listAttachments.length === 0)){
      uploadFileRef.current?.onClearFile();
    }
  },[uploadFile,isDisabled,listAttachments])

  const renderButtonUploadFile = () => {
    return (<>
    {
        !requestId || (requestId && isDisabled) ?
        <div className={classes.divUpload}>
          <Button style={styleCustom} component="span" >
                  Tải file lên
           </Button> 
          <Typography className={classes.warningText}>
          *(.docx, xlsx, ppt, pdf, png, jpeg, gif, msg - tối đa 10mb)
          </Typography>
        </div>
       : null
    }
    </>
      
    );
  };
  
  async function handleDownloadFile(attachmentID){
    const data =await downloadFileRequest({
        request_id:+requestId,
        attachment_ids:[+attachmentID]
    });
    const result = data?.data?.result;
    if(result?.RESULT == 'SUCCESS' && result?.list_file &&
        result?.list_file.length>0){
        result?.list_file.map(item=> {
            // eslint-disable-next-line no-undef
            var a = window.document.createElement('a');
            a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
            a.download = `${item?.file_name}`;
            a.click();  
        });
    }
  
  };

  const checkTypeFile = (nameFile) => {
    const splitFile = nameFile.split('.');
    const endingFile = splitFile[splitFile.length - 1];
    return endingFile;
}
  
const renderListFileUploaded = (deleteFile,deleteFileError) => {
  const listAttachmentsRender= attachments?.length ? [...listAttachments, ...attachments]: listAttachments;
  
    return (
      <>
        {fileErrors && fileErrors.length > 0 && (
          <ItemFileError data={fileErrors} userInfo={userInfo} deleteFileError ={deleteFileError} />
        )}
        {Array.isArray(listAttachmentsRender) &&
          listAttachmentsRender?.length > 0 ?
          listAttachmentsRender.map((item) => {
            const isExistUploaded = attachments.length > 0 && attachments?.map((i)=>i.id)?.indexOf(item.id) !== -1;
            const isShowDelete = !requestId || ( requestId && isDisabled )
            const { id, name, create_uid ={}, url,create_date } = item;
            const {name: nameUser} = create_uid;
            const typeFile = checkTypeFile(item?.name)
            const accpetPreview = ['jpg','jpge','png','pdf'];
            const isAccpetPreView = accpetPreview.includes(typeFile)
            return (
              <Box className={classes.rootFileUpload}>
                <Box className={classes.Icon}>
                  <div>
                          {(typeFile === 'xlsx' || typeFile === 'xls') && <img src={iconExcelFile} className={classes.iconFile} width={24} height={24} />}
                          {(typeFile === 'docx' || typeFile === 'doc') && <img src={iconDocxFile} className={classes.iconFile} />}
                          {typeFile === 'pdf' && <img src={iconPdfFile} className={classes.iconFile} />}
                          {(typeFile === 'pptx' || typeFile === 'ppt') && <img src={iconPPFile} className={classes.iconFile} />}
                          {!['xlsx', 'docx', 'pdf', 'pptx', 'xls', 'doc', 'ppt'].includes(typeFile) &&
                            <img src={iconFile} className={classes.iconFile} />}
                  </div>
                </Box>
                <Box className={classes.groupName}>
                  <Typography className={classes.titleFileName}>
                    {item.name}
                  </Typography>
                  <Box className={classes.groupInfo}>
                    <Typography className={classes.name}>
                      {item?.user? item.user : userInfo.name}
                    </Typography>
                    <Typography className={classes.time}>
                      {item?.date && id ? convertTimeUTCToLocalOld(item?.date) : moment(Date.now()).format('DD/MM/YYYY HH:mm')}
                    </Typography>
                  </Box>
                </Box>
                <Box className={classes.GroupAction}>
                {
                  id && (isExistUploaded) && isAccpetPreView && 
                  <Typography className={classes.titleDowndload} onClick={()=>handlePreviewFile(id, typeFile, requestId)} style={{cursor:'pointer'}}>
                    Preview
                  </Typography>
                }
                {
                  id && (isExistUploaded) &&
                  <Typography className={classes.titleDowndload}   onClick={()=>handleDownloadFile(id)} style={{cursor:'pointer'}}>
                  Tải file
                  </Typography>
                }
                {
                  isShowDelete &&
                  <Typography className={classes.titleDelete} onClick={()=>{
                    deleteFile(item);
                    handleDeleteFile(item);
                    }} style={{cursor:'pointer'}}>
                    Xóa file
                  </Typography>
                }  
                </Box>
              </Box>
            );
          })
          : <div style={{display:'flex',justifyContent:'center',width:'100%'}}>
            Không có file đính kèm
          </div>
          }
      </>
    );
  };

  const handleDeleteFile = (data)=>{
  if(data.id){
    const attachmentsFilter = attachments.filter((e)=>e.id != data.id) || [];
    setDataForEdit({...dataForEdit,attachments:attachmentsFilter})
  }else{
    const attachmentsFilter = listAttachments.filter((e)=>e.path != data.path) || [];
    setListAttachments(attachmentsFilter);
  }
  }

  const handleGetFile =(data)=>{
    setListAttachments(data.filesUpload);
    setFileErrors(data.errors)
    setValue('errorsFile',data.errors)
  };
  const handleChangeFile = (files) => {
      // dùng setChangeDataCustom cho logic xóa file phuc cmt
      // setChangeDataCustom('files', files);
  };
    return (
      <Box>
        <UploadFileHelper
          styleInputUploadFile={{ display: 'none' }}
          buttonCustomElement={renderButtonUploadFile()}
          handleChangeFile={handleChangeFile}
          handleGetFile={handleGetFile}
          renderListFileUploaded={renderListFileUploaded}
          isDisabled={isDisabled}
          ref={uploadFileRef}
        />
      <FormHelperText className={classes.textErrorForm}>
            {_.get(errors,'filesError',false) && _.get(errors,'filesError',false).message}
      </FormHelperText>
      </Box>
    );
  };
  const checkTypeFile = (nameFile) => {
    const splitFile = nameFile.split('.');
    const endingFile = splitFile[splitFile.length - 1];
    return endingFile;
}

  

  

export default UploadFileCustom

const styleCustom = {
  background: '#007FFF',
  borderRadius: '4px',
  width: '93px',
  height: '36px',
  margin: '20px 0',

  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',

  fontSize: 14,
  lineHeight: '17px',
  fontWeight: 500,
  color: '#FFFFFF',
  fontFamily: 'Noto Sans,sans-serif',
};