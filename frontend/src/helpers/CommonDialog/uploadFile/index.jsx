import React, { useCallback, useEffect , useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { useSelector } from 'react-redux';
import iconClose from '@assets/icon/iconClose.svg';
import useStyles from './style';
import { Box, Grid } from '@material-ui/core';
import { acceptFileUpload } from '@constants/defaultValue';
import * as _ from 'lodash';
import { toastFail } from '../../../commons/utils';
import { useDispatch } from 'react-redux';
import * as  uploadAction from '@services/actions/uploadFile'
const UploadFile = (props) => {
    const classes = useStyles();
    const dispatch = useDispatch()
    const { handleChangeFile,
        createSuccess,
        listFileDefault,
        typeFileAccept,
        hasError,
        setHasError,listAllowType } = props;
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
        accept: listAllowType ? listAllowType :acceptFileUpload,
        multiple: true,
        onDrop: acceptedFiles => {
            const listAcceptFiles = [];
            const listErrorFiles = [];
            const listErrorType = [];
            if (!_.isEmpty(acceptedFiles)) {
                acceptedFiles.map(item => {
                    if (item.size > 104857600) {
                        listErrorFiles.push(item);
                    } else {
                        listAcceptFiles.push(item);
                    }
                })
                setListErrorsFile(listErrorFiles)
                setListFile(listFile.concat(listAcceptFiles))
                addId;
                handleChangeFile(listFile.concat(listAcceptFiles));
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

    const deleteFile = (data) => {
        addId;
        setListFile(listFile.filter((item) => item.lastModified !== data.lastModified));
        handleChangeFile(listFile.filter((item) => item.lastModified !== data.lastModified));
    };
   
    const deleteFileEror = (data) => {
        setListErrorsFile(listErrorsFile.filter((item) => item.name !== data.name));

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

    const customStyleName = {
        fontSize: 14
    }

    return (
        <>
            <Grid item container>
                <Grid item md={gridCustomMD || 6} xs={12}>
                    <input type='file'
                        id="raised-button-file-upload"
                        hidden {...getInputProps()}
                        accept={typeFileAccept ? typeFileAccept : '*'}
                        ref={uploadFileRef}
                    />

                    <label htmlFor="raised-button-file-upload">
                        <Box className={classes.boxFile}>
                            <fieldset className={classes.fieldsetCustom}>
                                <Box className={classes.boxAttachment}>
                                    <Box className={classes.titleChooseFile}>
                                        Chọn file
                                    </Box>
                                </Box>
                            </fieldset>
                        </Box>
                    </label>
                </Grid>
            </Grid>
            <Box style={{ marginTop: 22, marginLeft: 27 }} >
                {
                    listErrorsFile && listErrorsFile.length > 0 && (
                        <div style={{ marginBottom: 5 }}>
                            {listErrorsFile.map((file, index) => (
                                <Box className={classes.groupFile} key={index}>
                                    <Box className={classes.nameFileError} style={customStyleName}>
                                        {file?.name} &nbsp; {'=> file vuot qua 100MB'}
                                    </Box>
                                    <Box onClick={() => deleteFileEror(file)}>
                                        <img src={iconClose} alt='' className={classes.iconClose} />
                                    </Box>
                                </Box>
                            ))}
                        </div>
                    )
                }
                {
                    listFile && listFile.length > 0 && (
                        listFile.map((file, index) => (
                            <div style={{ display: 'block' }}>

                                <Box className={classes.groupFile} key={index}>
                                    <Box className={classes.nameFile} style={customStyleName}>
                                        {file?.name}
                                    </Box>
                                    <Box onClick={() => deleteFile(file)}>
                                        <img src={iconClose} alt='' className={classes.iconClose} />
                                    </Box>
                                </Box>
                                <div>
                                    {!file.name.includes('.xlsx') && typeFileAccept
                                        && <Box className={classes.nameFileError} style={customStyleName}>
                                            Bạn đã đã chọn file sai định dạng hoặc không đúng theo mẫu quy định! Vui lòng kiểm tra lại
                                        </Box>}
                                </div>
                            </div>
                        )

                        )
                    )
                }


            </Box>
        </>
    );
};

export default UploadFile;