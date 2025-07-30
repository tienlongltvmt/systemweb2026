// import { UploadFileHelper } from '@helpers/';
import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import iconClose from '@assets/icon/iconClose.svg';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { LoadingHelper } from '@helpers/';
import DialogComponent from '@helpers/DialogComponent';
import { Box, Button, Grid } from '@material-ui/core';
import { axiosBodyToAPI } from '@services/axiosServices';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import useStyles from './styles';

function ImportFile({
  title,
  urlImport,
  urlError,
  setStatusImport,
  statusImport
}) {
  const classes = useStyles();
  const userInfoAruze = getUserInfoAruze();
  const typeFileAccept = '.xls, .xlsx';
  const listAllowTypeFile = [
    'application/excel',
    'application/vnd.ms-excel',
    'application/x-excel',
    'application/x-msexcel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];

  const [listFile, setListFile] = useState([]);
  const [listErrorsFile, setListErrorsFile] = useState([]);
  const [open, setOpen] = useState(false);
  const [openPopupResult, setOpenPopResult] = useState(false);

  const [errorId, setErrorId] = useState('');
  const [hasError, setHasError] = useState(false);
  const [dataImport, setDataImport] = useState(null);
  
  const [isLoading, setIsLoading] = useState(false);

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 100,
    accept: listAllowTypeFile ? listAllowTypeFile : typeFileAccept,
    multiple: false,
    onDrop: acceptedFiles => {
      const listAcceptFiles = [];
      const listErrorFiles = [];
      const listErrorType = [];

      if (!_.isEmpty(acceptedFiles)) {
        acceptedFiles.map(item => {
          if (item.size > 10485760) {
            listErrorFiles.push(item);
          } else {
            listAcceptFiles.push(item);
          }
          if (typeFileAccept &&
            item.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
            setHasError(true);
          }
        });

        setListErrorsFile(listErrorFiles);
        setListFile(acceptedFiles);
      }
    }
  });
  // Close open dialog ////////////////////////////////
  const onCloseDialog = () => {
    //Close dialog
    setOpen(false);
    setOpenPopResult(false);
    //Reset file
    setListFile([]);
    setListErrorsFile([]);
    // Reset status
    setHasError(false);
    setStatusImport('')
  };
  const handleClick = () => {
    setOpen(true);
  };
  //////////////////////////////////////////////////////
  // Handle close loading
  const handleClose = () => {
    setIsLoading(false)
  }
  ///////////////////////////////////////////////////////
  // Delete file, submit file,...
  const deleteFile = (data) => {
    setListFile(listFile.filter((item) => item.lastModified !== data.lastModified));
  };

  const deleteFileEror = (data) => {
    setListErrorsFile(listErrorsFile.filter((item) => item.name !== data.name));
  };

  const submitFile = () => {
    if (listFile.length > 0) {
      setIsLoading(true)
      const paramRequest = new FormData();
      paramRequest.append('login', userInfoAruze.login);
      for (let i = 0; i < listFile.length; i++) {
        paramRequest.append('file', listFile[i]);
      }
      axiosBodyToAPI("POST", urlImport || '', paramRequest).then(response => {
        setDataImport(response.data)
        setErrorId(response.data?.error_id || '')
        if (response.data?.RESULT === 'SUCCESS') {
          setStatusImport('success');
          toastSuccess(response?.data?.result?.MESSAGE || 'nhập dữ liệu thành công')
        } else {
          setStatusImport('error');
        }
      })
      .catch((err) => {
        setStatusImport('error');
        toastFail("Đã có lỗi xảy ra khi import file")
      })
      .finally(() => {
        setOpenPopResult(!openPopupResult);
        setIsLoading(false)
      })
    }
  }

  const downloadErrorFile = () => {
    // add action loading for import error file
    setIsLoading(true)
    if (errorId) {
      if (listFile && listFile.length > 0) {
        const emailLogin = userInfoAruze?.login;
        const formDataUpload = new FormData();
        formDataUpload.append('login', emailLogin);
        formDataUpload.append('error_id', errorId);
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const headers = {
          Authorization: `Bearer ${xAccessToken}`,
          'Content-Type': 'application/json',
        };
        axios({
          url: urlError || '',
          method: 'POST',
          data: formDataUpload,
          headers: headers,
          responseType: 'blob',
        }).then((response) => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', 'error_file.xlsx'); //or any other extension
          document.body.appendChild(link);
          link.click();
          setOpen(false);
          setListFile([])
          // setFileUpload([]);
          setOpenPopResult(false);
        }).finally(() => {
          // break if done promise func
          setIsLoading(false)
        });
      } else {
        // break if error
        setIsLoading(false)
        toastFail('Có lỗi xảy ra trong quá trình download, vui lòng thử lại sau!');
      }
    } else {
      // break if not error
      setIsLoading(false)
    }
  };
  //////////////////////////////////////////////////////
  return (
    <span>
      <Box>
        <ButtonContainer
          style={{ backgroundColor: '#D8D8D8', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginRight: 8 }}
          title='Import excel'
          onClick={handleClick} />
      </Box>
      <DialogComponent
        openDialog={open}
        onCloseDialog={onCloseDialog}
        dialogTitle={title}
        actionBottom={false}
      >
        <LoadingHelper openDialog={isLoading} onCloseDialog={handleClose} />
        <Grid item container className={classes.formImport} spacing={1}>
          <Grid md={12} xs={12} item className={classes.fileSelect}>
            <Grid item container>
              <Grid item md={12} xs={12}>
                <input
                  type="file"
                  id="button-file"
                  hidden
                  {...getInputProps()}
                  accept={typeFileAccept ? typeFileAccept : '*'}
                  multiple={false}
                // ref={uploadFileRef}
                // fix hard code
                // style={styleInputUploadFile}
                />
                <label htmlFor="button-file">
                  {
                    <Box className={classes.boxFile}>
                      <fieldset className={classes.fieldsetCustom}>
                        <Box className={classes.boxAttachment}>
                          <Box className={classes.titleChooseFile}>Chọn file</Box>
                        </Box>
                      </fieldset>
                    </Box>
                  }
                </label>
              </Grid>
            </Grid>
            <Box>
              {listErrorsFile && listErrorsFile.length > 0 && (
                <div style={{ marginBottom: 5 }}>
                  {listErrorsFile.map((file, index) => (
                    <Box className={classes.groupFile} key={index}>
                      <Box
                        className={classes.nameFileError}
                        style={customStyleName}
                      >
                        {file?.name} &nbsp; {'=> file vuot qua 10MB'}
                      </Box>
                      {
                        timeline && <Box className={classes.groupInfo}>
                          <Typography className={classes.name}>
                            {userInfo.name}
                          </Typography>
                          <Typography className={classes.time}>
                            {moment(Date.now()).format('DD/MM/YYYY hh:mm')}
                          </Typography>
                        </Box>
                      }

                      <Box onClick={() => deleteFileEror(file)}>
                        <img
                          src={iconClose}
                          alt=""
                          className={classes.iconClose}
                        />
                      </Box>
                    </Box>
                  ))}
                </div>
              )}
              {listFile &&
                listFile.length > 0 &&
                listFile.map((file, index) => {
                  return <div style={{ display: 'block' }}>
                    <Box className={classes.groupFile} key={index}>
                      <Box className={classes.nameFile} style={customStyleName}>
                        {file?.name}
                      </Box>
                      <Box onClick={() => deleteFile(file)}>
                        <img
                          src={iconClose}
                          alt=""
                          className={classes.iconClose}
                        />
                      </Box>
                    </Box>
                    <div>
                      {!file.name.includes('.xlsx') && typeFileAccept && (
                        <Box
                          className={classes.nameFileError}
                          style={customStyleName}
                        >
                          Bạn đã đã chọn file sai định dạng hoặc không đúng theo
                          mẫu quy định! Vui lòng kiểm tra lại
                        </Box>
                      )}
                    </div>
                  </div>
                })}
            </Box>
            <Button className={classes.cancel} onClick={onCloseDialog}>
              Hủy bỏ
            </Button>
            <Button
              className={classes.submitActionBottom}
              onClick={() => submitFile()}
              disabled={listFile.length > 0 ? false : true | isLoading}
            >
              Import
            </Button>
          </Grid>
        </Grid>
      </DialogComponent>
      <DialogComponent
        className={classes.Modal}
        openDialog={openPopupResult}
        dialogTitle={title}
        onCloseDialog={onCloseDialog}
        actionBottom={false}
      >
        <>
          {statusImport === 'success' ? (
            <Box>
              <Box textAlign='center'>
                <img src={SuccessIcon} />
              </Box>
              <h1 style={{ textAlign: 'center' }}>Import thành công</h1>
              <p className={classes.errorDetail}>
                <h3 className={classes.errorStatistic}>
                  <Grid md={7}>Tổng số bản ghi</Grid>
                  <Grid md={5}>{dataImport?.total_records ? dataImport?.total_records : 0}</Grid>
                </h3>
              </p>
            </Box>
          ) : (
            <Box>
              <Box textAlign='center'>
                <img src={ErrorIcon} />
              </Box>
              <h1 style={{ textAlign: 'center' }}>Import thất bại</h1>
              <p className={classes.errorDetail}>
                <h3 className={classes.errorStatistic}>
                  <Grid md={7}>Tổng số bản ghi</Grid>
                  <Grid md={5}>{dataImport?.total_records ? dataImport?.total_records : 0}</Grid>
                </h3>
                <h3 className={classes.errorStatistic}>
                  <Grid md={7}>Tổng số bản ghi hợp lệ</Grid>
                  <Grid md={5}>{dataImport?.legal_records ? dataImport?.legal_records : 0}</Grid>
                </h3>
                <h3 className={classes.errorStatistic}>
                  <Grid md={7}>Tổng số bản ghi không hợp lệ</Grid>
                  <Grid md={5}>{dataImport?.illegal_records ? dataImport?.illegal_records : 0}</Grid>
                </h3>
              </p>
              <h2 style={{ textAlign: 'left' }}> Chi tiết lỗi</h2>
              <p className={classes.errorDetail}>
                {Array.isArray(dataImport?.reason)  ? (
                  dataImport?.reason?.map((item) => {
                    return (
                      <h4 className={classes.errorLine}>{item}</h4>
                    );
                  })
                ) : (
                  <h4 className={classes.errorLine}>
                  {dataImport?.reason}
                  </h4>
                )}

              </p>
              <div className={classes.errorLine}>Vui lòng sửa dữ liệu và import lại</div>
              <Button
                className={classes.cancel}
                onClick={onCloseDialog}
              >
                Hủy bỏ
              </Button>
              <Button
                className={classes.submitDownloadErrorBottom}
                onClick={downloadErrorFile}
                disabled={dataImport?.error_id === undefined}
              >
                Tải file lỗi
              </Button>
            </Box>
          )}
        </>
      </DialogComponent>
    </span>
  );
}

export default ImportFile;

const customStyleName = {
  fontSize: 14
}