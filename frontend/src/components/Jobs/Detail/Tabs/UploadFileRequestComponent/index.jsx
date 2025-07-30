import {
    Box,
    Button,
    Divider,
    Typography,
    FormHelperText,
    CircularProgress,
} from '@material-ui/core';
import React, { memo, useState, useEffect, useRef, useMemo } from 'react';
import { UploadFileHelper } from '@helpers/';
import useStyles from './styles';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import { useHistory, useParams } from 'react-router';
import { downloadFileRequest } from '@services/apis/work';
import { useSelector } from 'react-redux';
import {
    checkTypeFile,
    convertDateStringToLocal,
    handlePreviewFile,
    handleShowTypeFile,
} from '@constants/shared';
import * as _ from 'lodash';
import ItemFileError from './ItemFileError';
import iconFile from '@assets/icon/typeFilesDetail/file.svg';
import iconExcelFile from '@assets/icon/typeFilesDetail/excel.svg';
import iconDocxFile from '@assets/icon/typeFilesDetail/docx.svg';
import iconPdfFile from '@assets/icon/typeFilesDetail/pdf.svg';
import iconPPFile from '@assets/icon/typeFilesDetail/powerpoint.svg';
import iconGIF from '@assets/icon/typeFilesDetail/gif.svg';
import { PATH_ROUTE } from '@constants/pathRoute';
import LockIcon from '@material-ui/icons/Lock';
import { useTranslation } from 'react-i18next';
// note : lưu ý convert data list attachments về dạng (ở dưới) trước khi set vào props
// data =[{
// name,---> tên file
// url, --> link preview
// user, ---> thông tin người tạo
// date, ---> ngày tạo
// id,  ---> id file
// },{},{},...]

const UploadFileRequestComponent = (props) => {
    const {
        handleChangeFile,
        disabled = true,
        errors,
        attachments = [],
        dataFiles = [],
        dataSource = {},
        progessFiles = [],
        deleteFileIds = [],
        setReload,
        loadingAttachment,
    } = props;
    const { t } = useTranslation();
    const uploadRef = useRef();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    // khởi tạo 1 list default làm giá trị mặc định cho những files đã uploaded
    const [fileUpload, setFileUpload] = useState(dataFiles);
    const [fileDefault, setFileDefault] = useState([]);
    const [fileErrors, setFileErrors] = useState([]);
    const history = useHistory();
    // handler files uploaded to show client
    useEffect(() => {
        if (Array.isArray(fileUpload) && fileUpload?.length > 0) {
            handleChangeFile({ fileDefault: fileUpload });
        }
    }, [fileUpload]);
    const fileView =
        (deleteFileIds?.length > 0 && fileUpload) || fileUpload?.length > 0
            ? fileUpload
            : attachments;
    const renderButtonUploadFile = () => {
        return (
            <>
                {disabled && (
                    <div className={classes.divUpload}>
                        <Typography className={classes.titleListFile}>
                            {t('danh_sach_file')}
                        </Typography>
                        <Button className={classes.buttonUpload} component='span'>
                            {t('tai_file_len')}
                        </Button>
                    </div>
                )}
            </>
        );
    };

    const changePageSubTask = (request_id) => {
        history.push({
            pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`,
        });
        setReload(true);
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

    const handleShowTypeFile = (type) => {
        switch (type) {
            case 'xlsx' || 'xls':
                return iconExcelFile;
            case 'docx' || 'doc':
                return iconDocxFile;
            case 'pdf':
                return iconPdfFile;
            case 'pptx' || 'ppt':
                return iconPPFile;
            case 'gif':
                return iconGIF;
            default:
                return iconFile;
        }
    };

    const handleShowName = (code) => {
        switch (code) {
            case 'cms':
                return t('ho_so_goc');
            case 'task':
                return t('giao_viec');
            case 'service_desk':
                return t('dich_vu_ho_tro');
        }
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
                    style={{ marginTop: fileErrors?.length > 0 && 24, marginBottom: 20 }}
                >
                    <Typography className={classes.titleBoxFile}>
                        {handleShowName(dataSource?.type?.code)}
                    </Typography>
                    {Array.isArray(fileView) && fileView?.length > 0 ? (
                        fileView.map((item) => {
                            const isExistUploaded =
                                attachments?.length > 0 &&
                                attachments?.map((i) => i.id)?.includes(item.id);
                            const typeFile = checkTypeFile(item?.name);
                            const accpetPreview = ['jpg', 'jpge', 'png', 'pdf'];
                            const isAccpetPreView = accpetPreview.includes(typeFile);
                            return (
                                <Box className={classes.rootFileUpload}>
                                    <Box className={classes.Icon}>
                                        <div
                                            stlye={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <img
                                                src={handleShowTypeFile(typeFile)}
                                                className={classes.iconFile}
                                            />
                                        </div>
                                    </Box>
                                    <Box className={classes.groupName}>
                                        <div style={{ display: 'flex' }}>
                                            <Typography
                                                className={classes.titleFileName}
                                                style={{ paddingTop: '2px' }}
                                            >
                                                {item?.name ? item?.name : ''}
                                            </Typography>
                                            {item?.protected && (
                                                <LockIcon style={{ width: '18px' }}></LockIcon>
                                            )}
                                        </div>
                                        <Box className={classes.groupInfo}>
                                            <Typography
                                                style={{
                                                    display: 'flex',
                                                    gap: '4px',
                                                }}
                                            >
                                                <Typography className={classes.requestType}>
                                                    {t('nguon')}:
                                                </Typography>
                                                <Typography className={classes.requestName}>
                                                    {item?.source}
                                                </Typography>
                                            </Typography>
                                        </Box>
                                        <Box className={classes.groupInfo}>
                                            <Typography
                                                className={classes.name}
                                                style={{
                                                    display: 'flex',
                                                    gap: '4px',
                                                }}
                                            >
                                                <Typography className={classes.requestType}>
                                                    {t('ma_hs_cv')}:
                                                </Typography>
                                                <Typography
                                                    className={classes.requestName}
                                                    onClick={() =>
                                                        changePageSubTask(item?.request_id?.id)
                                                    }
                                                >
                                                    {item?.request_id?.name}
                                                </Typography>
                                            </Typography>
                                            <Typography className={classes.name}>
                                                {item?.create_user
                                                    ? item.create_user?.name
                                                    : userInfo.name}
                                            </Typography>
                                            <Typography className={classes.name}>
                                                {item?.department?.name ?? ''}
                                            </Typography>
                                            <Typography className={classes.time}>
                                                {item?.create_date
                                                    ? convertDateStringToLocal(item?.create_date)
                                                    : moment(Date.now()).format('DD/MM/YYYY hh:mm')}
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
                                                style={{ cursor: 'pointer', background: '#D8D8D8' }}
                                            >
                                                {t('preview')}
                                            </Typography>
                                        )}
                                        {disabled && (
                                            <Typography
                                                className={classes.titleDelete}
                                                onClick={() => deleteFile(item, fileUpload)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {t('xoa_file')}
                                            </Typography>
                                        )}
                                        {id && isExistUploaded && (
                                            <Typography
                                                className={classes.titleDowndload}
                                                onClick={() => handleDownloadFile(item?.id)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {t('tai_file_xuong')}
                                            </Typography>
                                        )}
                                    </Box>
                                </Box>
                            );
                        })
                    ) : (
                        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                            <Typography style={{ fontSize: 14, fontWeight: 500, color: '#222222' }}>
                                {t('khong_co_file_dinh_kem')}
                            </Typography>
                        </div>
                    )}
                </Box>
                {dataSource && dataSource?.state?.code !== 'draft' ? (
                    <Box
                        className={classes.rootItemFile}
                        style={{ marginTop: fileErrors?.length > 0 && 24 }}
                    >
                        <Typography className={classes.titleBoxFile}>
                            {t('xu_ly_cong_viec')}
                        </Typography>
                        {Array.isArray(progessFiles) && progessFiles?.length > 0 ? (
                            progessFiles.map((item) => {
                                const isExistUploaded =
                                    progessFiles?.length > 0 &&
                                    progessFiles?.map((i) => i.id)?.includes(item.id);
                                const typeFile = checkTypeFile(item?.name);
                                const accpetPreview = ['jpg', 'jpge', 'png', 'pdf'];
                                const isAccpetPreView = accpetPreview.includes(typeFile);
                                return (
                                    <Box className={classes.rootFileUpload}>
                                        <Box className={classes.Icon}>
                                            <div
                                                stlye={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <img
                                                    src={handleShowTypeFile(typeFile)}
                                                    className={classes.iconFile}
                                                />
                                            </div>
                                        </Box>
                                        <Box className={classes.groupName}>
                                            <div style={{ display: 'flex' }}>
                                                <Typography
                                                    className={classes.titleFileName}
                                                    style={{ paddingTop: '2px' }}
                                                >
                                                    {item?.name ? item?.name : ''}
                                                </Typography>
                                                {item?.protected && (
                                                    <LockIcon style={{ width: '18px' }}></LockIcon>
                                                )}
                                            </div>
                                            <Box className={classes.groupInfo}>
                                                <Typography
                                                    style={{
                                                        display: 'flex',
                                                        gap: '4px',
                                                    }}
                                                >
                                                    <Typography className={classes.requestType}>
                                                        Nguồn:
                                                    </Typography>
                                                    <Typography className={classes.requestName}>
                                                        {item?.source}
                                                    </Typography>
                                                </Typography>
                                            </Box>
                                            <Box className={classes.groupInfo}>
                                                <Typography
                                                    className={classes.name}
                                                    style={{
                                                        display: 'flex',
                                                        gap: '4px',
                                                    }}
                                                >
                                                    <Typography className={classes.requestType}>
                                                        {t('ma_hs_cv')}:
                                                    </Typography>
                                                    <Typography
                                                        className={classes.requestName}
                                                        onClick={() =>
                                                            changePageSubTask(item?.request_id?.id)
                                                        }
                                                    >
                                                        {item?.request_id?.name}
                                                    </Typography>
                                                </Typography>
                                                <Typography className={classes.name}>
                                                    {item?.create_user
                                                        ? item.create_user?.name
                                                        : userInfo.name}
                                                </Typography>
                                                <Typography className={classes.name}>
                                                    {item?.department?.name ?? ''}
                                                </Typography>
                                                <Typography className={classes.time}>
                                                    {item?.create_date
                                                        ? convertDateStringToLocal(
                                                              item?.create_date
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
                                                        handlePreviewFile(item?.id, typeFile, id)
                                                    }
                                                    style={{
                                                        cursor: 'pointer',
                                                        background: '#D8D8D8',
                                                        color: item?.protected ? '#b7b795' : '',
                                                    }}
                                                >
                                                    {t('preview')}
                                                </Typography>
                                            )}
                                            {disabled && (
                                                <Typography
                                                    className={classes.titleDelete}
                                                    onClick={() => deleteFile(item, fileUpload)}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    {t('xoa_file')}
                                                </Typography>
                                            )}
                                            {id && isExistUploaded && (
                                                <Typography
                                                    className={classes.titleDowndload}
                                                    onClick={() => handleDownloadFile(item?.id)}
                                                    style={{
                                                        cursor: 'pointer',
                                                        background: item?.protected
                                                            ? '#d8d8d8'
                                                            : '',
                                                        color: item?.protected ? '#b7b795' : '',
                                                    }}
                                                >
                                                    {t('tai_file_xuong')}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                );
                            })
                        ) : (
                            <div
                                style={{ display: 'flex', justifyContent: 'center', width: '100%' }}
                            >
                                <Typography
                                    style={{ fontSize: 14, fontWeight: 500, color: '#222222' }}
                                >
                                    {t('khong_co_file_dinh_kem')}
                                </Typography>
                            </div>
                        )}
                    </Box>
                ) : null}
            </>
        );
    };

    const handleChangeFileAction = (files) => {
        handleChangeFile({ files: [...files] });
        // list file default + files upload -->
        const fls =
            fileUpload?.length > 0
                ? fileUpload?.filter((item) => {
                      if (item?.id) return !files.find((val) => val?.id === item?.id);
                      else return !files.find((val) => val?.lastModified === item?.lastModified);
                  })
                : [];
        setFileUpload([...fls, ...files]);
    };
    // handler delete files
    const handleGetDeleteFiles = (files, id) => {
        // sử lí danh sách file mới đẩy lên trên server
        const filesUploadToServer = files.filter((i) => !Object.keys(i).includes('id'));
        // gửi files and id delete to container
        handleChangeFile({ files: filesUploadToServer, id });
        // action xóa file đã upload nếu tồn tại id ....
        let list = [];
        if (id) {
            list = fileDefault.filter((ele) => ele.id !== id);
        }
        // set ngược lại vào state cho 2 file --> case xử lí delete file and show
        setFileDefault(list);
        setFileUpload([...files]);
    };
    // clear all files if create or edit with file success
    const handleGetFile = (data) => {
        const { errors = [] } = data;
        setFileErrors(errors);
        handleChangeFile({ errors });
    };

    return (
        <Box>
            {loadingAttachment ? (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 150,
                    }}
                >
                    <CircularProgress />
                </div>
            ) : (
                <>
                    <UploadFileHelper
                        styleInputUploadFile={{ display: 'none' }}
                        buttonCustomElement={renderButtonUploadFile()}
                        handleChangeFile={handleChangeFileAction}
                        renderListFileUploaded={renderListFileUploaded}
                        ref={uploadRef}
                        handleGetDeleteFiles={handleGetDeleteFiles}
                        handleGetFile={handleGetFile}
                    />
                    <FormHelperText className={classes.textErrorForm}>
                        {_.get(errors, 'filesError', false) &&
                            _.get(errors, 'filesError', false).message}
                    </FormHelperText>
                </>
            )}
        </Box>
    );
};

export default UploadFileRequestComponent;
