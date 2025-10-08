import { Box, Button, FormHelperText, LinearProgress, Typography } from '@material-ui/core';
import React, { useState, useRef } from 'react';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import { useParams } from 'react-router';
import { downloadFileRequest } from '@services/apis/work';
import { useSelector } from 'react-redux';
import { checkTypeFile, convertTimeUTCToLocalOld, handlePreviewFile, handleShowTypeFile } from '@constants/shared';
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
        errors,
    } = props;
    const { t } = useTranslation();
    // const classes = useStyles();
    const userInfo = getUserInfoAruze();
    //max

    const { id } = useParams();
    const fileInputRef = useRef(null);

    // const [fileUpload, setFileUpload] = useState([]);
    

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
    const acceptImage = ['.jpg', '.jpeg', '.png', '.pdf', '.ppt', '.doc', '.docx', '.xls'];
    
    
    const handleChangeFile = async (e) => {
        
        const files = Array.from(e.target.files);
        handleChangeFilterProfile([...dataCreateProfile, ...files]);
        //
        // setFileUpload([...fileUpload, ...files])
        e.target.value = null;
    };

    const handleRemove = (indexToRemove) => {
      // copy mảng ban đầu
      const newList = [...dataCreateProfile];
  
      // nếu bạn có tạo objectURL trước thì revoke ở đây
      const fileToRemove = newList[indexToRemove];
      if (fileToRemove?.preview) {
          URL.revokeObjectURL(fileToRemove.preview);
      }
  
      // xóa file tại index
      newList.splice(indexToRemove, 1);
  
      // cập nhật lại state/props cha
      handleChangeFilterProfile(newList);
  
      // reset input file để chọn lại
      if (fileInputRef.current) {
          fileInputRef.current.value = null;
      }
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
        const validExt = acceptImage.some(ext => file.name.toLowerCase().endsWith(ext));
        if (!validExt) return;

        handleChangeFilterProfile([...dataCreateProfile, file]);
    };

    return (
        <Box style={{ width: '100%' }}>
                <>
                    <input
                        style={{ display: 'none' }}
                        accept={acceptImage}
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
                                <p className={classes.labelCapaImg}> | Dung lượng tối đa: 100MB</p>
                            </div>
                        </label>
                    </div>
                </>

            {dataCreateProfile?.length > 0 ? (
                <div className={classes.imageContainer}>
                    {dataCreateProfile.map((image, index) => (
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
                                    src={handleShowTypeFile(checkTypeFile(image?.name), URL.createObjectURL(image))}
                                    alt={image.name}
                                    className={classes.thumbnail}
                                />
                            </div>
                            <div className={classes.imageInfo}>
                                <div style={{ display: 'flex', flexDirection: 'row' }}>
                                    <Typography className={classes.fileName}>
                                        {image.name}
                                    </Typography>
                                    <Typography className={classes.fileSize}>
                                        {formatFileSize(image.size)}
                                    </Typography>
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
                                className={classes.closeButton}
                                onClick={() => handleRemove(index)}
                            >
                                <CloseIcon />
                            </IconButton>
                        </div>
                    ))}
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
