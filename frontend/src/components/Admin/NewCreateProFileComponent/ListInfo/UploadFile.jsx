import { Box, Button, FormHelperText, LinearProgress, Typography } from '@material-ui/core';
import React, { useState, useRef } from 'react';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import { useParams, useLocation } from 'react-router';
import { downloadFileRequest } from '@services/apis/work';
import { useSelector } from 'react-redux';
import { convertTimeStampUTCToLocal, convertTimeUTCToLocalOld, handlePreviewFile, handleShowTypeFile } from '@constants/shared';
import ItemFileError from '@components/Jobs/Detail/Tabs/UploadFileRequestComponent/ItemFileError';
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import { IconButton } from '@mui/material';
import CloseIcon from '@material-ui/icons/Close';
import * as _ from 'lodash';

const UploadFileCustom = (props) => {
    const {
        handleChangeFilterProfile,
        dataCreateProfile,
        isDisabled,
        typePage,
        setValue,
        errors,
        errorElementId,
        appendStyle,
    } = props;
    const { t } = useTranslation();
    // const classes = useStyles();
    const userInfo = getUserInfoAruze();
    //max

    const [fileErrors, setFileErrors] = useState([]);
    const processWork = useSelector((state) => state?.work?.dataWorkDetail);
    const dataParent = useSelector((state) => state?.work?.dataParentDetail);
    const API_END_POINT = process.env.URL_API.substring(0, process.env.URL_API.length - 3);
    const { id: idFromParams } = useParams();
    const location = useLocation();
    const { state } = location;
    // Lấy id từ nhiều nguồn: URL params, location.state, hoặc processWork.id
    const id = idFromParams || state?.id || processWork?.id;
    const fileInputRef = useRef(null);

    const style = makeStyles((theme) => ({
        button: {
            width: '120px',
            height: '36px',
            padding: '0px',
            borderRadius: '5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'rgb(255, 194, 14)',
            color: 'rgb(255, 255, 255) !important',
            textTransform: 'none !important',
            fontFamily: 'Noto Sans,sans-serif',
            fontWeight: '300 !important',
        },
        label: {
            borderRadius: '5px',
            paddingTop: '2px',
            backgroundColor: '#007FFF',
        },
        required: {
            color: colors.pink,
        },
        textErrorForm: {
            color: colors.redC1,
            fontSize: 12,
            marginTop: 0,
            lineHeight: '150%',
            fontWeight: 500,
        },
        imageContainer: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginTop: '13px',
        },
        imageItem: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#fff',
            gap: '12px',
        },
        thumbnail: {
            width: '30px',
            height: '30px',
            borderRadius: '8px',
            objectFit: 'cover',
            flexShrink: 0,
        },
        imageInfo: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
        },
        fileName: {
            color: '#1C2D44',
            margin: 0,
            fontWeight: 500,
            fontSize: 14,
            lineHeight: '150%',
            letterSpacing: 0,
        },
        fileSize: {
            marginLeft: 16,
            color: '#7C8694',
            margin: 0,
            fontWeight: 400,
            fontSize: 14,
        },
        progressContainer: {
            width: '100%',
        },
        progressBar: {
            height: '4px',
            borderRadius: '3px',
            backgroundColor: '#e0e0e0',
            '& .MuiLinearProgress-bar': {
                backgroundColor: '#1976d2',
            },
        },
        closeButton: {
            padding: '4px',
            color: '#666',
            width: 16,
            height: 16,
            '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
        },
        uploadArea: {
            width: '100%',
            backgroundColor: colors.brandThirdC100,
            border: `1px solid ${colors.otherBorderC1}`,
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            padding: '40px 0',
            cursor: 'pointer',
            '&:hover': {
                backgroundColor: colors.brandThirdC200,
            },
        },
        labelText: {
            display: 'flex',
            gap: 4,
            marginBottom: 6,
        },
        labelText1: {
            fontSize: 16,
            fontWeight: 600,
            lineHeight: '150%',
            letterSpacing: 0,
            textAlign: 'center',
            color: colors.systemBlack,
        },
        labelText2: {
            fontSize: 16,
            fontWeight: 600,
            lineHeight: '150%',
            letterSpacing: 0,
            textAlign: 'center',
            color: colors.brandSecondC1000,
        },
        labelInfoImg: {
            display: 'flex',
            gap: 14,
        },
        labelTypeImg: {
            fontSize: 14,
            fontWeight: 400,
            lineHeight: '150%',
            letterSpacing: 0,
            color: colors.brandMainC600,
        },
        labelCapaImg: {
            fontSize: 14,
            fontWeight: 400,
            lineHeight: '150%',
            letterSpacing: 0,
            color: colors.brandMainC600,
        },
        imageContainerIsView: {
            display: 'flex',
            gap: 20,
            flexWrap: 'wrap',
            width: '100%',
        },
        imageItemIsView: {
            width: 'calc(50% - 10px)',
            height: 'auto',
        },
        thumbnailIsView: {
            width: '100%',
            height: 'auto',
            objectFit: 'cover',
            borderRadius: 12,
        },
    }));

    const classes = style();

    const renderButtonUploadFile = () => {
        return (
            <>
                <div className={classes.divUpload}>
                    <Typography className={classes.titleListFile}>{t('danh_sach_file')}</Typography>
                    <Button className={classes.buttonUpload} component='span'>
                        {t('tai_file_len')}
                    </Button>
                </div>

                <input
                    style={{ display: 'none' }}
                    accept='*'
                    type='file'
                    multiple
                    // onChange={handleChangeFile}
                    id='icon-button-photo'
                />
                <div style={{ display: 'flex', flexDirection: 'column' }} component='span'>
                    <label htmlFor='icon-button-photo' className={classes.uploadArea}>
                        <img src={icons.uploadImg} alt='uploadImg' />
                        <div className={classes.labelText}>
                            <p className={classes.labelText1}>Kéo thả hình ảnh hoặc</p>
                            <p className={classes.labelText2}>Tải lên</p>
                        </div>
                        <div className={classes.labelInfoImg}>
                                <p className={classes.labelTypeImg}>Hỗ trợ: JPG, PNG, PDF, XLS, DOC, PPT</p>
                                <svg width="1" height="21" viewBox="0 0 1 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <line x1="0.5" y1="2.18557e-08" x2="0.499999" y2="21" stroke="#E3E3E3"/>
                                </svg>
                                <p className={classes.labelCapaImg}>Dung lượng tối đa: 100MB</p>
                            </div>
                    </label>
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
                            // Cho phép xóa file khi:
                            // 1. Create mode (!id)
                            // 2. Edit mode nhưng file chưa upload (!isExistUploaded)
                            // 3. Edit mode và file đã upload (isExistUploaded) - cho phép xóa để gọi API
                            const isShowDelete = !id
                                ? true
                                : id && !isExistUploaded
                                ? true
                                : id && isExistUploaded && !isDisabled
                                ? true
                                : false;

                            const typeFile = checkTypeFile(
                                item && item.file_name ? item.file_name : item.name ? item.name : ''
                            );
                            const accpetPreview = ['jpg', 'jpeg', 'png', 'pdf', 'ppt', 'doc', 'docx', 'xls'];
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

    const handleChangeFile = async (e) => {
        const files = Array.from(e.target.files);
        handleChangeFilterProfile('files', [...dataCreateProfile.files, ...files]);
        //
        e.target.value = null;
    };

    const handleRemove = (indexToRemove) => {
        // setFilesData((prev) => {
        //     const newList = [...prev];
        //     const fileToRemove = newList[indexToRemove];

        //     // Hủy URL để tránh rò rỉ bộ nhớ
        //     URL.revokeObjectURL(fileToRemove.preview);

        //     newList.splice(indexToRemove, 1);
        //     return newList;
        // });

        const fileToRemove = dataCreateProfile.files[indexToRemove];
        
        // Chỉ xóa khỏi local state, không gọi API ngay
        // API xóa sẽ được gọi khi click "Cập nhật"
        const newList = [...dataCreateProfile.files];
        if (fileToRemove?.preview) {
            URL.revokeObjectURL(fileToRemove.preview);
        }
        newList.splice(indexToRemove, 1);
        handleChangeFilterProfile('files', newList);

        if (fileInputRef.current) {
            fileInputRef.current.value = null;
        }
    };

    const handleGetDeleteFiles = (files) => {
        handleChangeFilterProfile('files', files);
    };

    function formatFileSize(bytes) {
        if (bytes === 0) return '0B';

        const units = ['B', 'KB', 'MB', 'GB', 'TB'];
        const k = 1024;
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        const size = bytes / Math.pow(k, i);

        const formatted = size.toFixed(2);
        return `${formatted}${units[i]}`;
    }

    const handleDropSimple = (e) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length === 0) return;

        const file = files[0]; // chỉ 1 file
        
        handleChangeFilterProfile('files', [...dataCreateProfile.files, file]);
    };

    return (
        <Box style={{ width: '100%', ...appendStyle }}>
            {/* <UploadFileHelper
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
            /> */}

            {
                <>
                    <input
                        style={{ display: 'none' }}
                        accept='*'
                        type='file'
                        multiple
                        onChange={handleChangeFile}
                        id='icon-button-photo'
                        ref={fileInputRef}
                    />
                    <div onDrop={handleDropSimple} onDragOver={(e) => e.preventDefault()} style={{ display: 'flex', flexDirection: 'column' }}>
                        <label htmlFor='icon-button-photo' className={classes.uploadArea}>
                            <img src={icons.uploadImg} alt='uploadImg' />
                            <div className={classes.labelText}>
                                <p className={classes.labelText1}>Kéo thả hình ảnh hoặc</p>
                                <p className={classes.labelText2}>Tải lên</p>
                            </div>
                            <div className={classes.labelInfoImg}>
                                <p className={classes.labelTypeImg}>Hỗ trợ: JPG, PNG, PDF, XLS, DOC, PPT</p>
                                <svg width="1" height="21" viewBox="0 0 1 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <line x1="0.5" y1="2.18557e-08" x2="0.499999" y2="21" stroke="#E3E3E3"/>
                                </svg>
                                <p className={classes.labelCapaImg}>Dung lượng tối đa: 100MB</p>
                            </div>
                        </label>
                    </div>
                </>
            }

            {dataCreateProfile.files?.length > 0 ? (
                <div className={classes.imageContainer}>
                    {dataCreateProfile.files?.map((image, index) => {
                        // Check xem image có phải là File/Blob object không (từ upload) hay là object từ API
                        const isFileObject = image instanceof File || image instanceof Blob;
                        const fileName = image?.name || image?.file_name || '';
                        const fileType = checkTypeFile(fileName);
                        
                        // Chỉ tạo object URL cho File objects (từ upload), không phải cho objects từ API
                        let imageSrc = null;
                        if (isFileObject) {
                            try {
                                imageSrc = URL.createObjectURL(image);
                            } catch (err) {
                                console.error('Error creating object URL:', err);
                                imageSrc = null;
                            }
                        }
                        
                        // handleShowTypeFile trả về icon, không phải preview image
                        // Nếu là image file và có imageSrc (từ File object), có thể hiển thị preview
                        // Nếu không, chỉ hiển thị icon
                        const isImageFile = ['jpg', 'jpeg', 'png', 'gif'].includes(fileType.toLowerCase());
                        const displaySrc = (isImageFile && imageSrc) ? imageSrc : handleShowTypeFile(fileType);
                        
                        return (
                        <div key={index} className={classes.imageItem}>
                            <div
                                style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: '50%',
                                    backgroundColor: '#e3e3e3',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <img
                                    src={displaySrc}
                                    alt={fileName}
                                    className={classes.thumbnail}
                                    onError={(e) => {
                                        // Nếu preview image lỗi, fallback về icon
                                        e.target.src = handleShowTypeFile(fileType);
                                    }}
                                />
                            </div>
                            <div className={classes.imageInfo}>
                                <div style={{ display: 'flex', flexDirection: 'row' }}>
                                    <Typography className={classes.fileName}>
                                        {image?.name || image?.file_name || ''}
                                    </Typography>
                                    {image?.size && (
                                        <Typography className={classes.fileSize}>
                                            {formatFileSize(image.size)}
                                        </Typography>
                                    )}
                                </div>

                                <div className={classes.progressContainer}>
                                    <LinearProgress
                                        variant='determinate'
                                        value={100}
                                        className={classes.progressBar}
                                    />
                                </div>
                            </div>
                            <IconButton
                                className={`close-button ${classes.closeButton}`}
                                onClick={() => handleRemove(index)}
                            >
                                <CloseIcon />
                            </IconButton>
                        </div>
                        );
                    })}
                </div>
            ) : (
                <></>
            )}
            <FormHelperText className={classes.textErrorForm}>
                {_.get(errors, 'filesError', false) && _.get(errors, 'filesError', false).message}
            </FormHelperText>
        </Box>
    );
};

export default UploadFileCustom;
