// import { UploadFileHelper } from '@helpers/';
import DialogComponent from '@helpers/DialogComponent';
import { Box, Grid } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import useStyles from './styles';
import ImportExcel from '@helpers/GroupButton/importExcel';
import { useDropzone } from 'react-dropzone';
import iconClose from '@assets/icon/iconClose.svg';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_IMPORT_EXCEL_WORK } from '@services/types/apiEndPoint';
import { LoadingHelper } from '@helpers/';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import { API_DOWNLOAD_ERROR_FILE } from '@types/apiEndPoint';
import axios from 'axios';
import { toastSuccess ,toastFail } from '@commons/utils';
import icons from '@assets/icon';
import { colors } from '@constants/colors';
import Button from '@newCommon/Button';

function PopupImportFile({
    handleSubmit,
    title,
}) {
    const [listFile, setListFile] = useState([]);
    const [open, setOpen] = useState(false);
    const classes = useStyles();
    const [hasError, setHasError] = useState(false);
    const [listErrorsFile, setListErrorsFile] = useState([]);
    const [listFileErrorType, setListFileErrorType] = useState([]);
    const [openPopupResult, setOpenPopResult] = useState(false);
    const [statusImport, setStatusImport] = useState();
    const [resultImport, setResultImport] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const userInfoAruze = getUserInfoAruze();
    const typeFileAccept = '.xls, .xlsx';
    const listAllowTypeFile = [
        'application/excel',
        'application/vnd.ms-excel',
        'application/x-excel',
        'application/x-msexcel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ]; 
    const onCloseDialog = () => {
        setOpen(false);
        setOpenPopResult(false);
        setListFile([]);
        setListErrorsFile([]);
        setStatusImport([]);
        setHasError([]);
    };
    const handleClick = () => {
        setOpen(true);
    };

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

    const deleteFile = (data) => {
        setListFile(listFile.filter((item) => item.lastModified !== data.lastModified));
    };
 
    const deleteFileEror = (data) => {
        setListErrorsFile(listErrorsFile.filter((item) => item.name !== data.name));
    };

   const submitFile = () => {
       setIsLoading(true);
   }
   useEffect(() => {
    if(listFile.length > 0 && isLoading){
      const paramRequest = new FormData();
      paramRequest.append('login', userInfoAruze.login);
      for (let i = 0; i < listFile.length; i++) {
        paramRequest.append('file', listFile[i]);
      }
      axiosBodyToAPI("POST", API_IMPORT_EXCEL_WORK, paramRequest).then(response => {
          let resultImportResponse = response.data;
          if(response.data?.RESULT === 'SUCCESS'){
            setOpenPopResult(!openPopupResult);
            setResultImport(resultImportResponse);
            setStatusImport('success');
            toastSuccess(response?.data?.result?.MESSAGE || 'nhập dữ liệu thành công')
        } else {
            setOpenPopResult(!openPopupResult);
            setStatusImport('error');
            setResultImport(resultImportResponse);
        }
      })
      .catch((err)=>{
        toastFail("Đã có lỗi xảy ra khi import file")
      })
      .finally(() => {
          setIsLoading(false)
      })
    }
   }, [isLoading, listFile])

  
   const downloadErrorFile = () => {
    // add action loading for import error file
    setIsLoading(true)
    const error_id = resultImport?.error_id;
    if (error_id) {
      if (listFile && listFile.length > 0) {
        const emailLogin = userInfoAruze?.login;
        const formDataUpload = new FormData();
        formDataUpload.append('login', emailLogin);
        formDataUpload.append('error_id', error_id);
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const headers = {
          Authorization: `Bearer ${xAccessToken}`,
          'Content-Type': 'application/json',
        };
        axios({
          url: API_DOWNLOAD_ERROR_FILE,
          method: 'POST',
          data: formDataUpload,
          headers: headers,
          responseType:'blob',
        }).then((response) => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', 'Giao-viec-hang-loat-error-file.xlsx'); //or any other extension
          document.body.appendChild(link);
          link.click();
          setOpen(false);
          // setFileUpload([]);
          setOpenPopResult(false);
        }).finally(()=>{
      // break if done promise func
        setIsLoading(false)
        });
      } else {
      // break if error
        setIsLoading(false)
        toastFail('Có lỗi xảy ra trong quá trình download, vui lòng thử lại sau!');  
      }
    }else{
      // break if not error
      setIsLoading(false)
    }
  };
  const handleClose = () => {
    setIsLoading(false)
  }
    return (
        <Box>
            <ImportExcel onClick={handleClick} />
            <DialogComponent
                openDialog={open}
                handleSubmit={handleSubmit}
                onCloseDialog={onCloseDialog}
                dialogTitle={title}
                actionBottom={false}
            >
                <LoadingHelper openDialog={isLoading} onCloseDialog={handleClose} />
                <Grid item container className={classes.formImport} spacing={1}>
                    <Grid md={12} xs={12} item className={classes.fileSelect}>
                        <Grid item container>
                            <Grid item md={12} xs={12}>
                                <div {...getRootProps()}>
                                    <input
                                        type="file"
                                        id="button-file"
                                        hidden
                                        {...getInputProps()}
                                        accept={typeFileAccept ? typeFileAccept : '*'}
                                        multiple={false}
                                    />
                                    <Box className={`txt-label ${classes.txtLabel}`}>Tải lên file đã nhập theo mẫu.</Box>
                                    <Box className={`uploadBox ${classes.uploadBox}`}>
                                        <Box className={classes.uploadIcon}>
                                          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M53.3334 32.0003C53.3334 42.057 53.3334 47.0853 50.2092 50.2095C47.085 53.3337 42.0567 53.3337 32.0001 53.3337C21.9435 53.3337 16.9151 53.3337 13.7909 50.2095C10.6667 47.0853 10.6667 42.057 10.6667 32.0003C10.6667 21.9437 10.6667 16.9154 13.7909 13.7912C16.9151 10.667 21.9435 10.667 32.0001 10.667" stroke="#BAC2CB" stroke-width="3" stroke-linecap="round"/>
                                            <path d="M10.6667 33.0666L14.4035 29.797C16.3475 28.096 19.2775 28.1936 21.104 30.0202L30.2555 39.1716C31.7216 40.6377 34.0294 40.8376 35.7257 39.6454L36.3619 39.1983C38.8029 37.4828 42.1055 37.6815 44.3232 39.6774L51.2001 45.8666" stroke="#BAC2CB" stroke-width="3" stroke-linecap="round"/>
                                            <path d="M42.6666 10.6662V29.8662M42.6666 10.6662L49.0666 17.0662M42.6666 10.6662L36.2666 17.0662" stroke="#BAC2CB" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                                          </svg>

                                        </Box>
                                        <Box className={classes.uploadMainText}>
                                            <span className={classes.uploadLinkText}>Tải file lên</span>
                                        </Box>
                                        <Box className={classes.uploadSubText}>
                                            Hỗ trợ: XLX, XLSX &nbsp;&nbsp; Dung lượng tối đa: 100MB
                                        </Box>
                                    </Box>
                                </div>
                            </Grid>
                        </Grid>
                        <Box className='file-message' mt={2}>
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
                      <div style={{
                        display: 'flex',
                        gap: 10,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginTop: 32
                      }}>
                        <Button className={classes.cancel} onClick={onCloseDialog} variant="outline">
                            Hủy bỏ
                        </Button>
                        <Button
                            className={classes.submitActionBottom}
                            onClick={() => submitFile()}
                            disabled={listFile.length > 0 ? false : true | isLoading}
                        >
                            Đồng ý
                        </Button>
                      </div>
                    </Grid>
                </Grid>
            </DialogComponent>

            <DialogComponent
                className={classes.Modal}
                openDialog={openPopupResult}
                // handleSubmit={handleSubmit}
                dialogTitle="Nhập tệp"
                onCloseDialog={onCloseDialog}
                actionBottom={false}
            >
              <Grid item container className={classes.formImport} spacing={1}>
                <Grid md={12} xs={12} item className={classes.fileSelect}
                    style={{
                        width: statusImport === 'success' ? '' : '100%'
                    }}
                >
                  {statusImport === 'success' ? (
                    <Box>
                      <img src={SuccessIcon} />
                      <h1 style={{ textAlign: 'center' }}>Import thành công</h1>
                      <p className={classes.errorDetail}>
                        <h3 className={classes.errorStatistic}>
                          <p>Tổng số bản ghi</p>
                          <p>{resultImport?.total_records ? resultImport?.total_records : 0}</p>
                        </h3>
                      </p>
                    </Box>
                  ) : (
                    <Box>
                      <img src={icons.errorImport} width={74} height={74}/>
                      <h1 style={{ textAlign: 'center', fontSize: 24, fontWeight: 600, color: colors.black }}>Tải file thất bại</h1>
                      <p className={classes.errorDetail}>
                        <h3 className={classes.errorStatistic}>
                          <p style={{fontWeight: 400}}>Tổng số bản ghi</p>
                          <p style={{fontWeight: 600}}>
                            {resultImport?.total_records ? resultImport?.total_records : 0}
                            </p>
                        </h3>
                        <h3 className={classes.errorStatistic}>
                          <p style={{fontWeight: 400}}>Tổng số bản ghi hợp lệ</p>
                          <p style={{fontWeight: 600}}>
                            {resultImport?.legal_records ? resultImport?.legal_records : 0}
                            </p>
                        </h3>
                        <h3 className={classes.errorStatistic}>
                          <p style={{fontWeight: 400}}>Tổng số bản ghi không hợp lệ</p>
                          <p style={{fontWeight: 600}}>
                            {resultImport?.illegal_records ? resultImport?.illegal_records : 0}
                            </p>
                        </h3>
                      </p>
                      <p className={classes.errorDetailContent}>
                        <p className={classes.errorTitle}>Chi tiết lỗi</p>
                        {Array.isArray(resultImport?.MESSAGE) ? (
                          resultImport?.MESSAGE?.map((item) => {
                            return (
                              <h4 className={classes.errorLine} style={{fontWeight: 400}}>{item}</h4> 
                            );
                          })
                        ) : (
                          <h4 className={classes.errorLine} style={{fontWeight: 400}}>
                            error
                          </h4>
                        )}
                      </p>
                      {/* <div className={classes.errorLine}>Vui lòng sửa dữ liệu và import lại</div> */}
                      <div style={{
                        display: 'flex',
                        gap: 10,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginTop: 32
                      }}>
                        <Button
                            className={classes.cancel}
                            onClick={onCloseDialog}
                            variant="outlined"
                        >
                            Hủy
                        </Button>
                        <Button
                            className={classes.submitDownloadErrorBottom}
                            onClick={downloadErrorFile}
                            disabled={resultImport?.error_id === undefined}
                        >
                            Tải file lỗi
                        </Button>
                      </div>

                    </Box>
                  )}
                </Grid>
              </Grid>
            </DialogComponent>
        </Box>
    );
}

export default PopupImportFile;

const customStyleName = {
    fontSize: 14
}