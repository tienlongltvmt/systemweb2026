import { Box, Button, FormHelperText, Typography } from '@material-ui/core';
import React, { memo, useState, useEffect } from 'react';
import { UploadFileHelper } from '@helpers/';
import useStyles from './styleUpload';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import { useParams } from 'react-router';
import { downloadFileRequest } from '@services/apis/work';
import { useSelector } from 'react-redux';
import { convertTimeUTCToLocalOld, handlePreviewFile, handleShowTypeFile } from '@constants/shared';
import ItemFileError from '@components/Jobs/Detail/Tabs/UploadFileRequestComponent/ItemFileError';
import { useTranslation } from 'react-i18next';

const UploadFileCustom = (props) => {
    const {
        handleChangeFilterProfile,
        dataCreateProfile,
        isDisabled,
        typePage,
        setValue,
        errors,
        errorElementId,
    } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const [files, setFiles] = useState([]);
    const [fileErrors, setFileErrors] = useState([]);
    const processWork = useSelector((state) => state?.work?.dataWorkDetail);
    const dataParent = useSelector((state) => state?.work?.dataParentDetail);
    const API_END_POINT = process.env.URL_API.substring(0, process.env.URL_API.length - 3);
    const { id } = useParams();
    const renderButtonUploadFile = () => {
        return (
            <>
                <div className={classes.divUpload}>
                    <Typography className={classes.titleListFile}>{t('danh_sach_file')}</Typography>
                    <Button className={classes.buttonUpload} component="span">
                        {t('tai_file_len')}
                    </Button>
                </div>
            </>
        );
    };

    async function handleDownloadFile(attachmentID) {
        const data = await downloadFileRequest({
            request_id: +id,
            attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (result?.RESULT == 'SUCCESS' && result?.list_file && result?.list_file.length > 0) {
            result?.list_file.map((item) => {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click();
            });
        }
    }

    const checkTypeFile = (nameFile) => {
        const splitFile = nameFile.split('.');
        const endingFile = splitFile[splitFile.length - 1];
        return endingFile;
    };

    const dataDetailSchedule = useSelector((state) => state.scheduleRequest?.detailSchedule);
    const renderListFileScheduleUploaded = (deleteFile, deleteFileError) => {
        return (
            <>
                {fileErrors && fileErrors.length > 0 && (
                    <ItemFileError
                        data={fileErrors}
                        userInfo={userInfo}
                        deleteFileError={deleteFileError}
                    />
                )}
                <Box
                    className={classes.rootItemFile}
                    style={{ marginTop: fileErrors?.length > 0 && 24 }}
                >
                    {Array.isArray(dataDetailSchedule.attachments) &&
                    dataDetailSchedule.attachments.length > 0 ? (
                        dataDetailSchedule.attachments.map((item) => {
                            const linkDownloadFile = API_END_POINT + item.file;
                            const typeFile = checkTypeFile(item?.file_name);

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
                                        <Typography className={classes.titleFileName}>
                                            {item.file_name}
                                        </Typography>
                                        <Box className={classes.groupInfo}>
                                            <Typography className={classes.name}>
                                                {item?.user ? item?.user : userInfo?.name}
                                            </Typography>
                                            <Typography className={classes.time}>
                                                {item?.date
                                                    ? convertTimeStampUTCToLocal(item?.date)
                                                    : moment(Date.now()).format('DD/MM/YYYY hh:mm')}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box className={classes.GroupAction}>
                                        <Typography
                                            className={classes.titleDowndload}
                                            onClick={() => handleDownloadFile(item?.file)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <a href={item.url} download>
                                                {t('tai_file')}
                                            </a>
                                        </Typography>
                                    </Box>
                                </Box>
                            );
                        })
                    ) : (
                        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                            {t('khong_co_file_dinh_kem')}
                        </div>
                    )}
                </Box>
            </>
        );
    };
    const renderListFileUploaded = (deleteFile, deleteFileError) => {
        return (
            <>
                {fileErrors && fileErrors.length > 0 && (
                    <ItemFileError
                        data={fileErrors}
                        userInfo={userInfo}
                        deleteFileError={deleteFileError}
                    />
                )}
                <Box
                    className={classes.rootItemFile}
                    style={{ marginTop: fileErrors?.length > 0 && 24 }}
                >
                    {Array.isArray(dataCreateProfile.files) &&
                    dataCreateProfile.files.length > 0 ? (
                        dataCreateProfile.files.map((item) => {
                            const isExistUploaded =
                                processWork?.list_attachment_url?.length > 0 &&
                                processWork?.list_attachment_url
                                    ?.map((i) => i.attachment_id)
                                    ?.indexOf(item.id) !== -1;
                            const isShowDelete = !id
                                ? true
                                : id && isDisabled && !isExistUploaded
                                ? true
                                : false;

                            const typeFile = checkTypeFile(
                                item && item.file_name ? item.file_name : item.name ? item.name : ''
                            );
                            const accpetPreview = ['jpg', 'jpge', 'png', 'pdf'];
                            const isAccpetPreView = accpetPreview.includes(typeFile);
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
                                        <Typography className={classes.titleFileName}>
                                            {item.name}
                                        </Typography>
                                        <Box className={classes.groupInfo}>
                                            <Typography className={classes.name}>
                                                {item?.user ? item.user : userInfo.name}
                                            </Typography>
                                            <Typography className={classes.time}>
                                                {item?.date && id
                                                    ? convertTimeUTCToLocalOld(item?.date)
                                                    : moment(Date.now()).format('DD/MM/YYYY HH:mm')}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box className={classes.GroupAction}>
                                        {id && isExistUploaded && isAccpetPreView && (
                                            <Typography
                                                className={classes.titleDowndload}
                                                onClick={() =>
                                                    handlePreviewFile(item?.id, typeFile, id)
                                                }
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {t('preview')}
                                            </Typography>
                                        )}
                                        {id && isExistUploaded && (
                                            <Typography
                                                className={classes.titleDowndload}
                                                onClick={() => handleDownloadFile(item?.id)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {t('tai_file')}
                                            </Typography>
                                        )}
                                        {isShowDelete && (
                                            <Typography
                                                className={classes.titleDelete}
                                                onClick={() => deleteFile(item)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {t('xoa_file')}
                                            </Typography>
                                        )}
                                    </Box>
                                </Box>
                            );
                        })
                    ) : (
                        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                            {t('khong_co_file_dinh_kem')}
                        </div>
                    )}
                </Box>
            </>
        );
    };
    const handleGetFile = (data) => {
        const { errors = [] } = data;
        setFileErrors(errors);
        setValue('errorsFile', errors);
    };

    const handleChangeFile = (files) => {
        handleChangeFilterProfile('files', files);
    };
    const handleGetDeleteFiles = (files) => {
        handleChangeFilterProfile('files', files);
    };
    return (
        <Box>
            <UploadFileHelper
                styleInputUploadFile={{ display: 'none' }}
                buttonCustomElement={renderButtonUploadFile()}
                handleGetFile={handleGetFile}
                handleChangeFile={handleChangeFile}
                renderListFileUploaded={
                    typePage === 'schedule'
                        ? renderListFileScheduleUploaded
                        : renderListFileUploaded
                }
                isDisabled={!isDisabled}
                handleGetDeleteFiles={handleGetDeleteFiles}
            />
            <FormHelperText className={classes.textErrorForm}>
                {_.get(errors, 'filesError', false) && _.get(errors, 'filesError', false).message}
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
