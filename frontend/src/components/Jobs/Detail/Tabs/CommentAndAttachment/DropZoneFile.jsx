import * as React from 'react';
import Dropzone from 'react-dropzone';
// import iconUpload from '@assets/icons/iconUpload.svg';
// import iconLoading from '@assets/icons/iconLoading.svg';
import { Box, Typography, IconButton } from '@material-ui/core';
import * as _ from 'lodash';
import { icons } from '@assets/index';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';

const DropZoneFile = (props) => {
    const {
        handleFile,
        fileUpload,
        getRootProps,
        getInputProps,
        isResetData,
        status,
        initialValues,
        maxFiles,
        isLoading,
        fileRejections,
        ...otherProps
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    return (
        <Box
            style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                marginTop: 8,
            }}
        >
            {isLoading ? (
                <Box display="flex" flexDirection="column" alignItems="center">
                    {/* <img
                        className={classes.imageShow}
                        src={iconLoading}
                        alt="icon"
                        width={160}
                        height={200}
                    /> */}
                    <h4>{t('he_thong_dang_upload_du_lieu_vui_long_cho_trong_giay_lat')}</h4>
                </Box>
            ) : (
                <section
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                    }}
                >
                    <div
                        {...getRootProps()}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <input {...getInputProps()} />
                        <IconButton className={classes?.btnAttach}>
                            <img className={classes?.iconAttach} src={icons?.attachIcon} />
                            <Typography className={classes?.txtAttach}>
                                {t('tep_dinh_kem_keo_tha_file_tai_day')}
                            </Typography>
                        </IconButton>
                    </div>
                </section>
            )}
        </Box>
    );
};

export default DropZoneFile;
