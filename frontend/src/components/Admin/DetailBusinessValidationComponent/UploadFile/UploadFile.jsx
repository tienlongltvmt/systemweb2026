import { Box, Button, Typography } from '@material-ui/core';
import React, { memo, useState } from 'react';
import { UploadFileHelper } from '@helpers/';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import {  useParams } from 'react-router';
import {downloadFileRequest }from '@services/apis/work';
import { useSelector } from 'react-redux';

const UploadFileCustom = (props) => {
  const { } = props;
  const classes = useStyles();
  const userInfo = getUserInfoAruze();
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const { id } = useParams()

  const filesUploaded = processWork?.list_attachment_url?.length > 0 ? processWork?.list_attachment_url : [];
  const renderButtonUploadFile = () => {
    return (
      <>
      </>
    );
  };
  
  async function handleDownloadFile(attachmentID){
    const data =await downloadFileRequest({
        request_id:+id,
        attachment_ids:[attachmentID]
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
  const renderListFileUploaded = (deleteFile,deleteFileError) => {
    return (
      <>
        {Array.isArray(filesUploaded) &&
          filesUploaded.length > 0 &&
          filesUploaded.map((item) => {
            return (
              <Box className={classes.rootFileUpload}>
                <Box className={classes.Icon}>
                  <img src={icons.iconPDF} alt="" />
                </Box>
                <Box className={classes.groupName}>
                  <Typography className={classes.titleFileName}>
                    {item?.file_name ? item?.file_name : ''}
                  </Typography>
                  <Box className={classes.groupInfo}>
                    <Typography className={classes.name}>
                      {item?.user_name? item.user_name : userInfo.name}
                    </Typography>
                    <Typography className={classes.time}>
                      {item?.write_date ? moment(item?.write_date).format('DD/MM/YYYY hh:mm') : moment(Date.now()).format('DD/MM/YYYY hh:mm')}
                    </Typography>
                  </Box>
                </Box>
                <Box className={classes.GroupAction}>
                  <Typography className={classes.titleDowndload}   onClick={()=>handleDownloadFile(item?.attachment_id)} style={{cursor:'pointer'}}>
                  Tải file
                  </Typography>
                </Box>
              </Box>
            );
          })}
      </>
    );
  };

  const handleChangeFile = () =>{}
  return (
    <Box>
      <UploadFileHelper
        styleInputUploadFile={{ display: 'none' }}
        buttonCustomElement={renderButtonUploadFile()}
        // handleGetFile={handleGetFile}
        handleChangeFile={handleChangeFile}
        renderListFileUploaded={renderListFileUploaded}
      />
    </Box>
  );
};

export default memo(UploadFileCustom);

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