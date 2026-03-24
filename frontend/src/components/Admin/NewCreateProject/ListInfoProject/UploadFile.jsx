import { Box, Button, Divider, Typography ,FormHelperText } from '@material-ui/core';
import React, { memo, useState, useEffect, useRef, useMemo } from 'react';
import { UploadFileHelper } from '@helpers/';
import useStyles from './styleUpload';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import { useParams } from 'react-router';
import { downloadFileRequest } from '@services/apis/work';
import { useSelector } from 'react-redux';
import { checkTypeFile, convertDateStringToLocal, handlePreviewFile, handleShowTypeFile } from '@constants/shared';
import * as _ from 'lodash';
import ItemFileError from '@components/Jobs/Detail/Tabs/UploadFileRequestComponent/ItemFileError';
import { useTranslation } from 'react-i18next';

const UploadFileCustom = (props) => {
    const { handleChangeFile, createSuccess, isDisabled ,setValue,errorField,uploadFileId,control} = props;
    const {t} = useTranslation();
    const uploadRef = useRef();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const detailCommon = useSelector((state) => state.common.dataDetail);
    const { id } = useParams();
    // khởi tạo 1 list default làm giá trị mặc định cho những files đã uploaded
    const [fileUpload, setFileUpload] = useState([]);
    const [fileDefault, setFileDefault] = useState([]);
    const [fileErrors, setFileErrors] = useState([]);
    const statusCommon = useSelector((state) => state.common.status);
    // handler files uploaded to show client
    useEffect(() => {
        if (id && detailCommon.DATA) {
            setFileUpload([]);
            uploadRef.current.onClearFile();
            const data = detailCommon.DATA;
            const listFileUploaded =
                data?.attachments && data?.attachments?.length > 0
                    ? data?.attachments?.map((i) => {
                          return {
                              name: i.file_name,
                              url: i.attachment_url || '',
                              user: i.create_uid,
                              date: i.create_date,
                              id: i.id,
                          };
                      })
                    : [];
            setFileUpload(listFileUploaded);
            setFileDefault(listFileUploaded);
        }
    }, [detailCommon]);

    const renderButtonUploadFile = () => {
        return (
            <>
                {(!id || (id && isDisabled)) && (
                    <div className={classes.divUpload}>
                        <Typography className={classes.titleListFile}>{t('danh_sach_file')}</Typography>
                        <Button className={classes.buttonUpload} component="span">
                           {t('tai_file_len')}
                        </Button>
                    </div>
                )}
            </>
        );
    };

    async function handleDownloadFile(attachmentID) {
        const data = await downloadFileRequest({
            request_id: +id,
            attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (
            result?.RESULT == 'SUCCESS' &&
            result?.list_file &&
            result?.list_file.length > 0
        ) {
            result?.list_file.map((item) => {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href =
                    'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click();
            });
        }
    }

    const renderListFileUploaded = (deleteFile, deleteFileError) => {
        return (
            <>
                {/* add new array erros files */}
                {fileErrors && fileErrors.length > 0 && (
                    <ItemFileError data={fileErrors} userInfo={userInfo} deleteFileError ={deleteFileError} />
                )}
                <Box className={classes.rootItemFile} style={{marginTop:fileErrors?.length > 0 && 24}}>
                {Array.isArray(fileUpload) &&
                    fileUpload?.length > 0 &&
                    fileUpload.map((item) => {
                        const { DATA = {} } = detailCommon;
                        const { attachments = [] } = DATA;
                        const isExistUploaded =
                            attachments?.length > 0 &&
                            attachments?.map((i) => i.id)?.includes(item.id);
                        const isShowDelete = !id || (id && isDisabled);
                        const typeFile = checkTypeFile(item?.name);
                        const accpetPreview = ['jpg', 'jpge', 'png', 'pdf'];
                        const isAccpetPreView =
                            accpetPreview.includes(typeFile);
                        return (
                            <Box className={classes.rootFileUpload}>
                                <Box className={classes.Icon}>
                                    <div>
                                        <img
                                            src={handleShowTypeFile(typeFile)}
                                            className={classes.iconFile}
                                        />
                                    </div>
                                </Box>
                                <Box className={classes.groupName}>
                                    <Typography
                                        className={classes.titleFileName}
                                    >
                                        {item?.name ? item?.name : ''}
                                    </Typography>
                                    <Box className={classes.groupInfo}>
                                        <Typography className={classes.name}>
                                            {item?.user
                                                ? item.user?.name
                                                : userInfo.name}
                                        </Typography>
                                        <Typography className={classes.time}>
                                            {item?.date
                                                ? convertDateStringToLocal(
                                                      item?.date
                                                  )
                                                : moment(Date.now()).format(
                                                      'DD/MM/YYYY hh:mm'
                                                  )}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Box className={classes.GroupAction}>
                                    {id && isExistUploaded && isAccpetPreView && (
                                        <Typography
                                            className={classes.titleDowndload}
                                            onClick={() =>
                                                handlePreviewFile(
                                                    item?.id,
                                                    typeFile,
                                                    id
                                                )
                                            }
                                            style={{ cursor: 'pointer' }}
                                        >
                                            Preview
                                        </Typography>
                                    )}
                                    {id && isExistUploaded && (
                                        <Typography
                                            className={classes.titleDowndload}
                                            onClick={() =>
                                                handleDownloadFile(item?.id)
                                            }
                                            style={{ cursor: 'pointer' }}
                                        >
                                            Tải file
                                        </Typography>
                                    )}
                                    {isShowDelete && (
                                        <Typography
                                            className={classes.titleDelete}
                                            onClick={() =>
                                                deleteFile(item, fileUpload)
                                            }
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {t('xoa_file')}
                                        </Typography>
                                    )}
                                </Box>
                               
                            </Box>
                        );
                    })}
                </Box>
            </>
        );
    };

    const handleChangeFileAction = (files) => {
        handleChangeFile(files);
        // list file default + files upload -->
        setFileUpload([...fileDefault, ...files]);
    };
    // handler delete files
    const handleGetDeleteFiles = (files, id) => {
        // sử lí danh sách file mới đẩy lên trên server
        const filesUploadToServer = files.filter(
            (i) => !Object.keys(i).includes('id')
        );
        // gửi files and id delete to container
        handleChangeFile(filesUploadToServer, id);
        // action xóa file đã upload nếu tồn tại id ....
        let list = [];
        if (id) {
            list = fileDefault.filter((ele) => ele.id !== id);
        }
        // set ngược lại vào state cho 2 file --> case xử lí delete file and show
        setFileDefault(list);
        setFileUpload([...list, ...files]);
    };
    // clear all files if create or edit with file success
    useEffect(() => {
        if (statusCommon.isAction) {
            uploadRef.current.onClearFile();
            setFileUpload([]);
        }
    }, [statusCommon]);
    const handleGetFile = (data) => {
        const { errors = [] } = data;
        setFileErrors(errors);
        setValue('errorsFile',errors)
    };
    return (
        <Box>
            <UploadFileHelper
                id={uploadFileId}
                styleInputUploadFile={{ display: 'none' }}
                buttonCustomElement={renderButtonUploadFile()}
                handleChangeFile={handleChangeFileAction}
                renderListFileUploaded={renderListFileUploaded}
                createSuccess={createSuccess}
                ref={uploadRef}
                handleGetDeleteFiles={handleGetDeleteFiles}
                handleGetFile={handleGetFile}
            />
             <FormHelperText className={classes.textErrorForm}>
                 {_.get(errorField,'filesError',false) && _.get(errorField,'filesError',false).message}
            </FormHelperText>
        </Box>
    );
};

export default UploadFileCustom;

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

const customStyleName = {
    fontSize: 14,
};

export const ItemFileErrorPopup = (props) => {
    const classes = useStyles();

    const { data = [], deleteFileError, userInfo} = props;

    return useMemo(() => {
        return (
            <div style={{ marginBottom: 5 }}>
                {data.map((item, index) => {
                    const type = checkTypeFile(item?.name);
                    return (
                        <Box className={classes.rootError}>
                            <Box className={classes.rootFileUploadError}>
                                <Box className={classes.Icon}>
                                    <div>
                                        <img
                                            src={handleShowTypeFile(type)}
                                            className={classes.iconFile}
                                        />
                                    </div>
                                </Box>
                                <div className={classes.groupName}>
                                    <Box className={classes.groupName}>
                                        <Typography
                                            className={
                                                classes.titleFileNameError
                                            }
                                        >
                                            {item?.name ? item?.name : ''}
                                        </Typography>
                                    </Box>
                                </div>
                                <Box className={classes.GroupAction}>
                                    <Typography
                                        className={classes.titleDelete}
                                        onClick={() =>
                                            deleteFileError(item,data)
                                        }
                                        style={{ cursor: 'pointer' }}
                                    >
                                        Xóa file
                                    </Typography>
                                </Box>
                            </Box>
                            <Box className={classes.groupNameErrorText}>
                                <Typography className={classes.textErr}>
                                    Dung lượng file vượt quá 100 Mb hoặc không đúng định dạng file
                                </Typography>
                            </Box>
                        </Box>
                    );
                })}
            </div>
        );
    }, [data]);
};
