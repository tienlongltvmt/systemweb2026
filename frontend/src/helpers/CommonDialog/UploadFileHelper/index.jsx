import React, { forwardRef, useCallback, useEffect , useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { useSelector } from 'react-redux';
import iconClose from '@assets/icon/iconClose.svg';
import useStyles from './styles';
import { Box, Grid } from '@material-ui/core';
import { acceptFileUpload } from '@constants/defaultValue';
import * as _ from 'lodash';
import { toastFail } from '../../../commons/utils';
import { useDispatch } from 'react-redux';
import * as  uploadAction from '@services/actions/uploadFile'
import PropTypes from 'prop-types';

export const fileExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'txt', 'rtf', 'doc', 'docx', 'xls', 'xlsx', 'ppt',
'pptx', 'pdf', 'mp3', 'wav', 'm4a', 'wma', 'mp4', 'mov', 'wmv', 'flv', 'avi', 'json', 'msg',
'zip', 'rar', '7z', 'gz', 'csv', 'epub', 'ods', 'ico', 'odp'
]
const UploadFileHelper = (props,ref) => {
    const classes = useStyles();
    const dispatch = useDispatch()
    const { handleChangeFile,multiple = true,
        createSuccess,
        listFileDefault,
        typeFileAccept,
        hasError,
        setHasError,
        listAllowType, 
        styleInputUploadFile,
        buttonCustomElement,
        handleGetFile,
        renderListFileUploaded,
        id,
        handleGetDeleteFiles
         } = props;
    const { gridCustomMD } = props;
    const uploadFileRef = useRef(null)
    const [listFile, setListFile] = React.useState([]);
    const [listErrorsFile, setListErrorsFile] = React.useState([]);
    const [totalSize, setTotalSize] = React.useState(0);
    const uploadStatus = useSelector(state => state.uploadFile.status)
    const statusWorkUpdate = useSelector(state => state.work.status);
    const { isUploadFile } = uploadStatus
    const { isUpdateWorkResult } = statusWorkUpdate

    const { getRootProps, getInputProps } = useDropzone({
        maxFiles: 100,
        accept: listAllowType ?? listAllowType,
        multiple: multiple,
        onDrop: acceptedFiles => {
            const listAcceptFiles = [];
            const errorsFiles = [];
            const listErrorType = [];
            if (!_.isEmpty(acceptedFiles)) {
                acceptedFiles.map(item => {
                  const extension = item?.path?.split('.')?.at(-1);
                    if (item.size > 104857600 || !fileExtensions.includes(extension?.toLowerCase())) {
                      errorsFiles.push(item);
                    } else {
                        listAcceptFiles.push(item);
                    }
                    if (typeFileAccept && item.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
                        setHasError(true);
                    }
                })
                setListErrorsFile([...listErrorsFile,...errorsFiles])
                setListFile(!multiple ? acceptedFiles : listFile.concat(listAcceptFiles))
                addId;
                if(!multiple){
                  handleChangeFile(acceptedFiles)
                }else{
                  handleChangeFile(listFile.concat(listAcceptFiles));
                }
                if(handleGetFile){
                  handleGetFile({
                        errors: [...listErrorsFile,...errorsFiles],
                        filesAccept: listAcceptFiles,
                        filesUpload: listFile.concat(listAcceptFiles),
                      });
                }
            }
        }
    });

    const addId = () => {
        const newArr = listFile.map((item, i) => {
            const newItem = { id: i, ...item };
            return newItem;
        });
        setListFile(newArr);
    };
    
    const deleteFile = (data,files,postion) => {
        addId;
        const listFilesDelete = Array.isArray(files) && files?.length > 0 ?  files : Array.isArray(listFile) && listFile?.length > 0 ? listFile : [];        
        const filesFilter =listFilesDelete.filter((item,index) => {
          if(data?.id) return item?.id !== data?.id;
          else if (postion) { return index !== postion || data?.id}
          else return item.lastModified !== data.lastModified || data?.id
        });
        setListFile(filesFilter);
        handleGetDeleteFiles && handleGetDeleteFiles(filesFilter,data?.id,postion);
    };
    const deleteFileWrongType = (file) => {
        setListFileErrorType(listFileErrorType.filter((item) => item.name !== file.name))
        deleteFile(file);
    }
    const deleteFileEror = (data,files = []) => {

          const filesFilter = files?.length > 0 ? files  : listErrorsFile
    
          const filesErrorShow = filesFilter?.length > 0 ? filesFilter.filter((item) => item.name !== data.name) : []

          setListErrorsFile(filesErrorShow);
          
          handleGetFile({
            errors:filesErrorShow,
            filesAccept: [],
            filesUpload: listFile,
          });
    };

    useEffect(() => {
        if (isUploadFile || isUpdateWorkResult) {
            setListFile([]);
            handleChangeFile([])
            setTotalSize(0)
            dispatch(uploadAction.resetUploadFile())
        }
    }, [uploadStatus, statusWorkUpdate]);

    useEffect(() => {
        if (_.isEmpty(listFile)) {
            setTotalSize(0)
            uploadFileRef.current.value = ''
        } else {
            const countSize = listFile.reduce((n, { size }) => n + size, 0)
            setTotalSize(countSize)
            uploadFileRef.current.value = ''
            if (countSize > 101088640) {
                toastFail('Tổng dung lượng file không quá 100MB')
                setTimeout(() => {
                    setListFile([]);
                    handleChangeFile([])
                    setTotalSize(0)
                }, 2000);
            }
        };
    }, [listFile]);

    const onClearFile = () =>{
      setListFile([])
      setListErrorsFile([])
    }
  React.useImperativeHandle(
      ref,
      () => ({
        onClearFile,
        deleteFile,
        deleteFileEror
      }),
      []
  );
    const customStyleName = {
        fontSize: 14
    }
  
    return (
        <>
            <Grid item container>
                <Grid item md={gridCustomMD || 6} xs={12}>
                <input
                type="file"
                id={`raised-button-file${id ? id :''}`}
                hidden
                {...getInputProps()}
                accept={typeFileAccept ? typeFileAccept : '*'}
                ref={uploadFileRef}
                // fix hard code
                style={styleInputUploadFile}
              />
              <label htmlFor={`raised-button-file${id ? id :''}`}>
                {
                  //    fix hard code
                  buttonCustomElement ? (
                    buttonCustomElement
                  ) : (
                    <Box className={classes.boxFile}>
                      <fieldset className={classes.fieldsetCustom}>
                        <Box className={classes.boxAttachment}>
                          <Box className={classes.titleChooseFile}>Chọn file</Box>
                        </Box>
                      </fieldset>
                    </Box>
                  )
                }
              </label>
            </Grid>
          </Grid>
          {
            //  fix hard code render list
            renderListFileUploaded ? (
                renderListFileUploaded(deleteFile,deleteFileEror,listFile)
            ) : (
              <Box style={{ marginTop: 22, marginLeft: 27 }}>
                {listErrorsFile && listErrorsFile.length > 0 && (
                  <div style={{ marginBottom: 5 }}>
                    {listErrorsFile.map((file, index) => (
                      <Box className={classes.groupFile} key={index}>
                        <Box
                          className={classes.nameFileError}
                          style={customStyleName}
                        >
                          {file?.name} &nbsp; {'=> file vuot qua 100MB'}
                        </Box>
                        {
                            timeline &&   <Box className={classes.groupInfo}>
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
                  listFile.map((file, index) => (
                    <div style={{ display: 'block' }}>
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
                  ))}
              </Box>
            )
          }
        </>
      );
    };
    
    export default forwardRef(UploadFileHelper)
    
    UploadFileHelper.propTypes = {
      buttonCustomElement: PropTypes.node,
      handleGetFile: PropTypes.func,
    };